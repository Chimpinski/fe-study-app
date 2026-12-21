/* Sync settings for the standalone web app. Paste your Supabase Project URL and its anon (public) key
   between the quotes; see SETUP.md. The anon key is meant to be public: the database rules in
   supabase.sql make sure each account can only read and write its own progress.
   Leave both empty to keep progress on this device only. */
window.FE_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: '',
};
