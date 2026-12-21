/* Sync settings for the standalone web app. Paste your Supabase Project URL and its anon (public) key
   between the quotes; see SETUP.md. The anon key is meant to be public: the database rules in
   supabase.sql make sure each account can only read and write its own progress.
   Leave both empty to keep progress on this device only. */
window.FE_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: '',
  // Public half of the key that signs study-reminder notifications (safe to publish). The private half is the
  // VAPID_PRIVATE_KEY secret in GitHub → Settings → Secrets and variables → Actions; see SETUP.md.
  vapidPublicKey: 'BGFAZs7h_2QNwRXLdW5lWS-n6DkOmmZmHDhyUiOra9_ZPfF4p6Kbam1jIln1azsOiiu0NwfVwmJZn1FRx54fJ_s',
};
