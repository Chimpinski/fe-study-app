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

In the app, open **Profile → ⚙ Settings → Sync between devices → Create sync code** on one device. On the other device, tap **I already use FE Volt** on the welcome screen (or **Enter a code** in Settings) and enter it on
the other. Progress from both devices is combined, never overwritten. Like the Weekly Focus Tracker, this uses
textdb.online, a free no-signup store: anyone who has your code can see and change your progress, and the service
doesn't guarantee how long it keeps data (every device keeps its own full copy, which re-uploads if needed).

## Install on iPhone

Open the address in **Safari**, tap **Share**, then **Add to Home Screen**. It works offline after the first load.

## iPhone app (study reminders) and the Flarestore source

The web app can't send reminders on iPhone while it's closed, so FE Volt also ships as an iPhone app (an unsigned
`.ipa`, built by `.github/workflows/build-ipa.yml`). The app schedules Volt's reminders on the phone itself.

- **Releases happen by themselves.** Every push to `main` checks `APP_VERSION` in `app.js`. If there's no GitHub
  release `v<APP_VERSION>` yet, the workflow builds the IPA on a macOS runner and publishes the release with
  `FEVolt-unsigned.ipa` attached (the workflow creates the tag, so no one needs to push tags).
- **Flarestore source:** `https://chimpinski.github.io/fe-study-app/source.json`, in the AltStore source format that
  Flarestore reads. It lists FE Volt and Weekly Focus Tracker with every released version, and the newest 3 VyseTV
  releases from its developer's GitLab (`gitlab.com/ayman707-ux/vysetvdownloads`), linking to their own IPA.
  `.github/workflows/source.yml` rebuilds it from both repos' GitHub releases after each FE Volt release, every 3 hours
  (to pick up new tracker releases) and on demand (**Actions → Update app source → Run workflow**). The script is
  `.github/make-source.py`.
- **Install:** in Flarestore, add the source URL above, then install FE Volt from it. Updates show up there.
- **Reminders:** in the app, **Profile → ⚙ Settings → Study reminders**, pick a time and tap **Turn on reminders**. The next 30 days
  are scheduled on the phone and refreshed every time the app opens or you study.

## Optional: account sync with Supabase instead of codes

If you ever want email-and-password accounts instead of codes: create a free Supabase project, run
`supabase.sql` in its SQL Editor, set **Authentication → URL Configuration → Site URL** to the app's address,
then paste the Project URL and the anon (publishable) key into `config.js`. The app switches to account sign-in
by itself. Never put a service_role or secret key in this repo.
