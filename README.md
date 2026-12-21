# FE Volt

A Duolingo-style study app for the NCEES FE Electrical and Computer exam: a path of 17 units
(one per knowledge area in the current NCEES specification), lessons with randomized problems,
hints and worked solutions, streaks, XP, hearts, gems, daily quests, leagues, adaptive weak-spot
review, and timed practice exams. It runs as a standalone installable web app (PWA) on GitHub Pages, with no-account sync codes (textdb.online) and optional Supabase accounts; see SETUP.md.
The same code also runs as a Claude artifact, where it syncs through the artifact database.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Markup and all CSS |
| `core.js` | Question engine: seeded randomness, number formatting, multiple-choice and type-in building |
| `units1.js` … `units4.js` | The 17 units: skills, tips, Handbook pointers, problem generators, concept checks |
| `app.js` | App shell: progress state, path, sessions, spaced repetition, streaks, leagues, exams, sync |
| `config.js` | Supabase Project URL and anon key for account sync (empty = this device only), and the public key for reminder notifications |
| `roasts.js` | The lines Volt uses in study-reminder notifications |
| `.github/remind.js`, `.github/workflows/reminders.yml` | Hourly GitHub Actions job that sends reminder notifications to devices that haven't studied |
| `manifest.webmanifest`, `sw.js`, `icons/` | Home Screen install and offline support |
| `vendor/supabase.js` | Supabase client 2.49.1 (MIT, see vendor/LICENSE), served locally so it works offline |
| `supabase.sql` | The one table and its row-level security rules |
| `test/supabase.js`, `test/synccode.js` | Two-device sync tests against fake Supabase and textdb backends |
| `test/run.js` | Runs every generator thousands of times and checks each question is well formed |
| `test/dump.js` | Prints one sample of every generator with its answer and solution, for review |
| `test/ui.js`, `test/sync.js` | Click-through tests in jsdom (`npm i jsdom`, then `node test/ui.js .`) |
| `test/remind.js` | Reminder schedule checks and the reminder on/off flow in jsdom |

## Adding or changing problems

Each generator is a function returning `{ p, v | c, w, u, f, h, s }` (see the top of `core.js`).
Use `v` for a numeric answer (distractors in `w` are numbers built from common mistakes) or `c`
for a string answer (give at least four distractors). Always run `node test/run.js` and read
`node test/dump.js <seed> <unitId>` after a change.

## Publishing

The web app deploys from this repo with GitHub Pages (see SETUP.md). Bump `VERSION` in `sw.js` on each release
so phones pick up the new files. The Claude artifact copy is built with `node build.js` (see `CLAUDE.md`). Do not rename `app.js` storage keys
(`fevolt.v1`, the `data/users/<id>/progress` document) without a migration.
