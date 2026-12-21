# Putting FE Volt online (one-time setup, about 15 minutes)

FE Volt is a plain static web app: no build step. You need two free accounts:

- **Vercel** hosts the app at its own address and redeploys every time the repo changes. The repo stays private.
- **Supabase** stores your progress behind an email and password, so every device stays in sync.

Without Supabase the app still works; progress just stays on each device.

## 1. Host the app on Vercel

1. Go to vercel.com and sign up with **Continue with GitHub** (the free Hobby plan).
2. Choose **Add New → Project**, then import **fe-study-app**. If it isn't listed, use the link to adjust
   the GitHub app's permissions and give Vercel access to that repo.
3. Leave the framework preset as **Other** and leave the build settings empty. Press **Deploy**.
4. Note the address it gives you, something like `https://fe-study-app-xxxx.vercel.app`.

(Cloudflare Pages and Netlify work the same way. GitHub Pages would need the repo to be public on a free plan.)

## 2. Create the sync database on Supabase

1. Go to supabase.com, sign up, and create a **New project** (any name, a strong database password you save,
   the region closest to you).
2. When it finishes, open **SQL Editor → New query**, paste everything from `supabase.sql`, and press **Run**.
   It creates one table that each account can only read and write for itself.
3. Open **Authentication → URL Configuration** and set **Site URL** to your Vercel address from step 1.
   That makes the confirmation email link back to the app.
4. Open the project's **API settings** (Project Settings → API or API Keys) and find the **Project URL** and
   the **anon public** key (newer projects may call it the **publishable** key; either works).

## 3. Connect the two

1. On github.com, open `config.js` in the fe-study-app repo and press the pencil (edit) button.
2. Paste the Project URL and the anon/publishable key between the quotes, then **Commit changes**.
3. Vercel redeploys by itself within a minute.

The anon key is designed to be public: the rules from `supabase.sql` are what keep each account's data private.
Never paste the **service_role** or **secret** key anywhere in this repo.

## 4. Install it on your iPhone

1. Open your Vercel address in **Safari**, tap **Share**, then **Add to Home Screen**.
2. Open FE Volt from the Home Screen, go to **Profile → Account and sync**, and tap **Create account**.
3. Tap the confirmation link in the email, then come back and **Sign in**. Do the same sign-in on any other device.

Note: Supabase pauses free projects after about a week with no activity. If that happens, the app keeps
working on each device, and sync resumes after you press **Restore** on the project in the Supabase dashboard.
