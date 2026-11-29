# Logowanie artystów (Supabase) — konfiguracja

Dopóki `auth-config.js` jest pusty, `dashboard.html` działa w trybie **podglądu** z przykładowymi danymi.

## 1. Projekt
1. Załóż konto na https://supabase.com → **New project** (region: Frankfurt / EU Central).
2. **SQL Editor → New query** → wklej całą zawartość `supabase/schema.sql` → **Run**.
3. **Project Settings → API**: skopiuj **Project URL** i klucz **anon public** do `auth-config.js`.
   (Klucz anon jest publiczny z założenia. Klucza `service_role` NIGDY nie wklejaj na stronę.)

## 2. Adresy logowania
**Authentication → URL Configuration**
- **Site URL:** adres strony + `/login.html`, np. `https://nxonesfavourite.github.io/anaesthesia/login.html`
- **Redirect URLs:** dodaj ten sam adres (i później adres na własnej domenie, np. `https://ansthmusic.com/login.html`).

**Authentication → Sign In / Providers → Email:** wyłącz **Allow new users to sign up**. Konta zakłada tylko label.

## 3. Twoje konto admina
1. **Authentication → Users → Add user → Send invitation** na swój e-mail.
2. Kliknij link z maila, ustaw hasło (otworzy się `login.html`).
3. **Table Editor → profiles** → w swoim wierszu ustaw `role` = `admin`.
   Admin widzi u góry dashboardu listę „View as” i może podglądać każdego artystę.

## 4. Dodanie artysty
1. **Authentication → Users → Add user → Send invitation** na e-mail artysty.
2. **Table Editor → profiles** → wiersz artysty:
   - `display_name`: nazwa wyświetlana („Hello, VNXIOUS.”)
   - `artist_slug`: slug z `script.js` (`vnxious`, `nakedleisure`, `nxones-favourite`, `angeltears`) → zdjęcie i katalog z Apple Music
   - `currency`: `EUR` / `PLN` / `USD`

## 5. Codzienna obsługa (Table Editor)
| Co | Tabela | Uwagi |
|---|---|---|
| Nowe demo od artysty | `demos` | Zmieniaj `status`: submitted → listening → shortlisted → accepted / declined. `label_note` = feedback widoczny dla artysty. Dodatkowo przychodzi mail przez FormSubmit. |
| Wydanie | `releases` | `artist_id` = id artysty z `profiles`. `status`: draft, in_review, awaiting_signature (podaj `contract_url`), scheduled, delivered, live. `release_date` włącza odliczanie. |
| Rozliczenie | `statements` | `period` = pierwszy dzień miesiąca, `amount`, opcjonalnie `pdf_url`. |
| Saldo do wypłaty | `profiles.balance` | Kwota, którą artysta może zlecić do wypłaty. |
| Wypłata | `payout_requests` | Artysta zleca, Ty zmieniasz `status` na paid / rejected i zmniejszasz `balance`. |

Wpisy w „Recent” (`activity`) tworzą się same przy każdej zmianie statusu.
