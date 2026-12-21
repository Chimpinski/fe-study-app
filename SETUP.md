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

## Study reminders (notifications)

On an iPhone (iOS 16.4 or later) only the Home Screen app can get notifications, not a Safari tab. To turn them on, open
FE Volt from its Home Screen icon, go to **Profile → Study reminders**, pick a time and tap **Turn on reminders**.
If you haven't studied by then, Volt sends a (rude) reminder. While your streak is alive there's also a last call at 10 pm.
Studying on any device that shares your sync code counts.

The reminders are sent by a GitHub Actions job (`.github/workflows/reminders.yml`) that runs every hour. It needs one
secret, set once:

1. On github.com open **fe-study-app → Settings → Secrets and variables → Actions → New repository secret**.
2. Name it `VAPID_PRIVATE_KEY` and paste the private key that pairs with `vapidPublicKey` in `config.js`. Never commit it.
3. The job runs from `main`. To try it right away, open **Actions → Study reminders → Run workflow**.

To use a new key pair, run `npx web-push generate-vapid-keys`, put the public key in `config.js` and the private key in
the secret. Everyone then has to turn reminders on again. The reminder list lives on textdb.online, like sync codes. It
holds each device's notification address, reminder time, time zone, last study day and streak, but no progress.
GitHub pauses scheduled jobs in repos with no commits for 60 days. The job tries to keep itself switched on, but if
reminders stop, check the Actions tab.

## Optional: account sync with Supabase instead of codes

If you ever want email-and-password accounts instead of codes: create a free Supabase project, run
`supabase.sql` in its SQL Editor, set **Authentication → URL Configuration → Site URL** to the app's address,
then paste the Project URL and the anon (publishable) key into `config.js`. The app switches to account sign-in
by itself. Never put a service_role or secret key in this repo.
