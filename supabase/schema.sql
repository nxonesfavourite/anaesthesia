-- =========================================================
-- ANSTH Music: artist dashboard database
-- Paste this whole file into Supabase -> SQL Editor -> New query -> Run.
-- Safe to run once on a fresh project.
-- =========================================================

-- ---------- profiles: one row per login ----------
create table public.profiles (
  id           uuid primary key references auth.users on delete cascade,
  display_name text not null default '',
  artist_slug  text,                       -- matches SITE.artists[].slug in script.js (photo + catalogue)
  role         text not null default 'artist' check (role in ('artist', 'admin')),
  currency     text not null default 'EUR',
  balance      numeric(12,2) not null default 0,   -- money the artist can request
  created_at   timestamptz not null default now()
);

-- ---------- releases the label is working on with the artist ----------
create table public.releases (
  id           uuid primary key default gen_random_uuid(),
  artist_id    uuid not null references public.profiles on delete cascade,
  title        text not null,
  type         text not null default 'Single' check (type in ('Single', 'EP', 'Album')),
  status       text not null default 'draft'
               check (status in ('draft', 'in_review', 'awaiting_signature', 'scheduled', 'delivered', 'live')),
  release_date date,
  contract_url text,                       -- link to the contract to sign (DocuSign, Drive, PDF…)
  listen_url   text,                       -- private listen link / store link once live
  catalog_no   text,                       -- e.g. ANSTH042
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------- demos sent by the artist ----------
create table public.demos (
  id         uuid primary key default gen_random_uuid(),
  artist_id  uuid not null default auth.uid() references public.profiles on delete cascade,
  title      text not null check (char_length(title) between 1 and 120),
  link       text not null check (char_length(link) <= 500),
  note       text check (char_length(note) <= 3000),
  status     text not null default 'submitted'
             check (status in ('submitted', 'listening', 'shortlisted', 'accepted', 'declined')),
  label_note text,                         -- feedback from the label, shown to the artist
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- royalty statements ----------
create table public.statements (
  id         uuid primary key default gen_random_uuid(),
  artist_id  uuid not null references public.profiles on delete cascade,
  period     date not null,                -- first day of the month the statement covers
  amount     numeric(12,2) not null default 0,
  pdf_url    text,
  created_at timestamptz not null default now()
);

-- ---------- payout requests ----------
create table public.payout_requests (
  id         uuid primary key default gen_random_uuid(),
  artist_id  uuid not null default auth.uid() references public.profiles on delete cascade,
  amount     numeric(12,2) not null check (amount > 0),
  status     text not null default 'pending' check (status in ('pending', 'paid', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- activity feed ("Recent"), filled by triggers below ----------
create table public.activity (
  id         bigint generated always as identity primary key,
  artist_id  uuid not null references public.profiles on delete cascade,
  message    text not null,
  created_at timestamptz not null default now()
);

create index on public.releases (artist_id);
create index on public.demos (artist_id);
create index on public.statements (artist_id, period desc);
create index on public.payout_requests (artist_id);
create index on public.activity (artist_id, created_at desc);

-- =========================================================
-- helpers
-- =========================================================
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- new login -> profile row (name from invite metadata, else the part before @)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger t_releases_touch before update on public.releases for each row execute function public.touch_updated_at();
create trigger t_demos_touch    before update on public.demos    for each row execute function public.touch_updated_at();
create trigger t_payouts_touch  before update on public.payout_requests for each row execute function public.touch_updated_at();

-- ---------- activity triggers ----------
create or replace function public.log_activity()
returns trigger language plpgsql security definer set search_path = public as $$
declare msg text;
begin
  if tg_table_name = 'demos' then
    if tg_op = 'INSERT' then msg := 'Demo “' || new.title || '” sent to the label.';
    elsif new.status is distinct from old.status then
      msg := 'Demo “' || new.title || '”: ' || case new.status
        when 'listening' then 'the label is listening.'
        when 'shortlisted' then 'shortlisted.'
        when 'accepted' then 'accepted. Welcome aboard.'
        when 'declined' then 'not this time.'
        else new.status end;
    end if;
  elsif tg_table_name = 'releases' then
    if tg_op = 'INSERT' then msg := '“' || new.title || '” added as a release.';
    elsif new.status is distinct from old.status then
      msg := '“' || new.title || '” ' || case new.status
        when 'draft' then 'moved back to draft.'
        when 'in_review' then 'went into review.'
        when 'awaiting_signature' then 'is waiting for your signature.'
        when 'scheduled' then 'is scheduled.'
        when 'delivered' then 'was delivered to stores.'
        when 'live' then 'is live.'
        else new.status end;
    elsif new.release_date is distinct from old.release_date and new.release_date is not null then
      msg := '“' || new.title || '” release date set to ' || to_char(new.release_date, 'DD Mon YYYY') || '.';
    end if;
  elsif tg_table_name = 'statements' and tg_op = 'INSERT' then
    msg := 'New statement for ' || to_char(new.period, 'FMMonth YYYY') || '.';
  elsif tg_table_name = 'payout_requests' then
    if tg_op = 'INSERT' then msg := 'Payout of ' || new.amount || ' requested.';
    elsif new.status is distinct from old.status then
      msg := 'Payout of ' || new.amount || ' ' || case new.status when 'paid' then 'paid.' when 'rejected' then 'rejected.' else new.status end;
    end if;
  end if;
  if msg is not null then
    insert into public.activity (artist_id, message) values (new.artist_id, msg);
  end if;
  return new;
end $$;
create trigger t_demos_log    after insert or update on public.demos           for each row execute function public.log_activity();
create trigger t_releases_log after insert or update on public.releases        for each row execute function public.log_activity();
create trigger t_stmt_log     after insert            on public.statements      for each row execute function public.log_activity();
create trigger t_payout_log   after insert or update on public.payout_requests for each row execute function public.log_activity();

-- =========================================================
-- row level security: artists see only their own rows, admins see everything
-- =========================================================
alter table public.profiles        enable row level security;
alter table public.releases        enable row level security;
alter table public.demos           enable row level security;
alter table public.statements      enable row level security;
alter table public.payout_requests enable row level security;
alter table public.activity        enable row level security;

-- read own rows
create policy "own profile"   on public.profiles        for select using (id = auth.uid());
create policy "own releases"  on public.releases        for select using (artist_id = auth.uid());
create policy "own demos"     on public.demos           for select using (artist_id = auth.uid());
create policy "own statements" on public.statements     for select using (artist_id = auth.uid());
create policy "own payouts"   on public.payout_requests for select using (artist_id = auth.uid());
create policy "own activity"  on public.activity        for select using (artist_id = auth.uid());

-- artists can send demos (always start as "submitted")
create policy "send demo" on public.demos for insert
  with check (artist_id = auth.uid() and status = 'submitted' and label_note is null);

-- artists can request a payout up to their balance, with nothing else pending
create policy "request payout" on public.payout_requests for insert
  with check (
    artist_id = auth.uid() and status = 'pending'
    and amount <= (select balance from public.profiles where id = auth.uid())
    and not exists (select 1 from public.payout_requests p where p.artist_id = auth.uid() and p.status = 'pending')
  );

-- admins: full access everywhere
create policy "admin profiles"   on public.profiles        for all using (public.is_admin()) with check (public.is_admin());
create policy "admin releases"   on public.releases        for all using (public.is_admin()) with check (public.is_admin());
create policy "admin demos"      on public.demos           for all using (public.is_admin()) with check (public.is_admin());
create policy "admin statements" on public.statements      for all using (public.is_admin()) with check (public.is_admin());
create policy "admin payouts"    on public.payout_requests for all using (public.is_admin()) with check (public.is_admin());
create policy "admin activity"   on public.activity        for all using (public.is_admin()) with check (public.is_admin());
