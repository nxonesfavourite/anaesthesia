/* =========================================================
   ANSTH Music — artist login (Supabase)
   Paste the two values from Supabase -> Project Settings -> API.
   The anon key is meant to be public: the database rules (supabase/schema.sql)
   make sure every artist only ever sees their own data.
   While these are empty, the dashboard runs in PREVIEW mode with sample data.
   ========================================================= */
window.ANSTH_AUTH = {
  url: "",        // e.g. "https://abcdefghijklm.supabase.co"
  anonKey: "",    // the long "anon public" key
};
