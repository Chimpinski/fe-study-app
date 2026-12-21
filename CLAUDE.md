# FE Volt — notes for Claude

**Start here:** read `PROJECT_NOTES.md` (full handoff: structure, data model, decisions, release steps) and the top of
`CHANGELOG.md` before changing anything.

## On every change (the owner asked for this, same as Weekly Focus Tracker)
- `git pull --rebase` before you start and again before you push; the owner may also work from other sessions.
- Bump `APP_VERSION` in `app.js` and `VERSION` in `sw.js` (`fevolt-vX.Y.Z`): patch for fixes, minor for features.
- Add a dated entry for that version at the top of `CHANGELOG.md`.
- Update `PROJECT_NOTES.md` so a fresh session has the whole picture (version, files, data model, decisions, known issues).
- Update `README.md` whenever a user would notice the change (features, install, sync).
- Commit as the owner (see Commits below), push to `main`, tag `vX.Y.Z` for releases (cloud sessions can't push tags; skip it there), and confirm the Pages deploy and
  that the live page renders in a real browser (jsdom can't see layout bugs).

## Details
- Primary form: a standalone static PWA on GitHub Pages (SETUP.md), mirroring Chimpinski/Weekly-Focus-Tracker. Default sync
  is a no-account sync code stored on textdb.online (key `fev` + code body); sync always merges with `merge()`, never
  replaces, so a stale or empty copy can't wipe progress. Supabase is used instead only when `config.js` has a URL and anon key. Never ask for or commit a service_role/secret key. Bump `VERSION` in `sw.js`
  whenever app files change, and add any new app file to its APP list.
- Study reminders: push notifications for the Home Screen app (Profile → Study reminders). Devices register on textdb key
  `fevoltremind`. `.github/workflows/reminders.yml` runs `.github/remind.js` hourly with the `VAPID_PRIVATE_KEY` secret.
  `vapidPublicKey` is in `config.js`. Lines are in `roasts.js`. Hidden in the Claude artifact. Test with `node test/remind.js .`.
- The same code also runs as a Claude artifact (secondary):

- Artifact copy: Claude artifact slug `f9fd15ee-d6b5-4dbc-998b-84d4e0e4c5c8` (https://claude.ai/artifact/XsSY7WLqM9T5q8BUfstN23), owned by the repo owner.
- Publish a single file: run `node build.js`, copy `dist/index.html` into the session's working folder, and
  `publish_files` it as `index.html` with mode "replace". (The multi-file version showed a blank page in the
  Claude iOS app, so the app ships as one self-contained file.)
- Colors use plain CSS variables with a prefers-color-scheme block, not `light-dark()`, which older iOS Safari
  ignores (that left black text on a dark background). Always republish to this slug with the current
  base_version so saved progress (db document `data/users/<id>/progress`, localStorage `fevolt.v1`) carries over.
- Declared capabilities: `{ db: {}, user: {}, ui: { claims: "all" } }`. Re-declare only if that changes.
- Before publishing: `node test/run.js` must report 0 problems; skim `node test/dump.js <seed> <unitId>`
  for any unit you touched; run `test/ui.js`, `test/sync.js` and `test/remind.js` with jsdom.
- Every generated answer must be computed from the formula, never typed in. Distractors should come from
  real mistakes (wrong formula, f vs ω, forgotten factor), and core.js drops numeric ones within 1.5% of the answer.
- Topic order and weights follow the NCEES FE Electrical and Computer specification effective July 2020
  (still current as of Dec 2026). Check ncees.org for a newer spec before large content changes.

## Commits
- Commit as the owner, like the Weekly Focus Tracker: author `Ali <alialsharah@outlook.com>` (set in this clone's git config), with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` as the last line.
- Never rewrite or force-push history unless Ali asks for it.
