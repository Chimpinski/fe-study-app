# Putting FE Volt online

FE Volt is a plain static web app with no build step, set up the same way as the Weekly Focus Tracker.

## Hosting: GitHub Pages (no new accounts)

GitHub Pages on a free GitHub plan only serves **public** repositories.

1. On github.com open **fe-study-app → Settings → General**, scroll to the **Danger Zone**, choose
   **Change visibility → Make public**, and confirm. (The repo holds only the app's code: no personal data.)
2. Open **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**,
   **Branch** to `main` and the folder to `/ (root)`, then **Save**.
3. After a minute the app is live at **https://chimpinski.github.io/fe-study-app/**. Every push redeploys it.

## Sync: sync codes (no account)

In the app, open **Profile → Sync between devices → Create sync code** on one device, then **Enter a code** on
the other. Progress from both devices is combined, never overwritten. Like the Weekly Focus Tracker, this uses
textdb.online, a free no-signup store: anyone who has your code can see and change your progress, and the service
doesn't guarantee how long it keeps data (every device keeps its own full copy, which re-uploads if needed).

## Install on iPhone

Open the address in **Safari**, tap **Share**, then **Add to Home Screen**. It works offline after the first load.

## Optional: account sync with Supabase instead of codes

If you ever want email-and-password accounts instead of codes: create a free Supabase project, run
`supabase.sql` in its SQL Editor, set **Authentication → URL Configuration → Site URL** to the app's address,
then paste the Project URL and the anon (publishable) key into `config.js`. The app switches to account sign-in
by itself. Never put a service_role or secret key in this repo.
