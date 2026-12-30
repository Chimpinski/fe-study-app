# FE Volt — Handoff

Read this first in any new session. It holds what a fresh Claude Code session needs to keep working on the app.
Keep it current: update it in the same commit as any change it describes.

## What it is
A Duolingo-style study app for the **NCEES FE Electrical and Computer** exam, built for the repo owner (exam planned
for late spring or summer 2027). You climb a path of short lessons through all 17 exam topics, answer randomized
engineering problems with a hint and one retry, read worked solutions, and keep a streak. An adaptive review drills
weak topics, and timed practice exams mirror the real CBT.

- **Repo:** https://github.com/Chimpinski/fe-study-app (public, default branch `main`)
- **Live PWA:** https://chimpinski.github.io/fe-study-app/ (GitHub Pages, serves `main` root, redeploys on every push)
- **Secondary copy:** a Claude artifact, slug `f9fd15ee-d6b5-4dbc-998b-84d4e0e4c5c8`, built with `node build.js`
- **Current version:** v1.3.0
- **iPhone app:** unsigned IPA built by `.github/workflows/build-ipa.yml` and published as GitHub release `vX.Y.Z` on every new `APP_VERSION` pushed to `main`. Bundle ID `com.chimpinski.fevolt`.
- **Flarestore source:** https://chimpinski.github.io/fe-study-app/source.json (AltStore source format), listing FE Volt, Weekly Focus Tracker and VyseTV (a third-party app Ali uses; see Key decisions).
- **Git identity:** commits are authored as the owner ("Ali"), with `Co-Authored-By: Claude <model> <noreply@anthropic.com>` as the last line. See `CLAUDE.md`.
- **Study source the owner uses alongside it:** electricalfereview.com (free program). Its chapters 1–17 match the 17 NCEES knowledge areas one to one.

## Tech stack & structure
No framework and no build step for the web app. Hand-written HTML, CSS and vanilla JS.

- `index.html` — markup and all CSS in one `<style>`, plus a small startup-error guard script.
- `core.js` — question engine (`FE` namespace): seeded RNG (mulberry32), helpers (`si` SI-prefix formatting, `res` E12 resistor values, complex numbers, `Phi`), `FE.build(gen, mode)` turns a generator's output into multiple choice or type-in, `FE.check(q, input)` grades.
- `units1.js` … `units4.js` — the 17 units. Each unit: `{n, id, title, q, mid, ch, industry, skills:[{id, name, ref, tip, g:[generators], cq:[concept items]}]}`.
- `app.js` — the app shell (one IIFE): state, sync, path, sessions, spaced repetition, streaks, quests, leagues, exams, views. `APP_VERSION` sits at the top.
- `config.js` — optional Supabase URL and anon key (empty = no Supabase).
- `roasts.js` — Volt's reminder lines (`FE_ROASTS`), six moods: `risk`, `late`, `miss1`, `miss3`, `miss7`, `fresh`, each with berating and desperate begging lines (108 bodies, owner asked for Duolingo-level guilt: caps, PLEASEEEE, name-calling the habit). `{name}`/`{NAME}` fill with `S.name` (fallback 'engineer'). `next(kind, n, d, decks, rnd, name)` deals from a shuffled deck per mood, so no line repeats until the mood's deck is used up, and a new deck puts the last half used at the back. Bump `VERSION` in roasts.js whenever the lines change: reminders.js keys the lines it already gave to future slots by it (and by the name), so phones pick up the new lines instead of keeping 30 days of old ones.
- `reminders.js` — `FE_REMIND.plan()` works out the next 30 days of reminder slots (local time) and `schedule()` attaches lines, keeping the line already given to a slot. Rules: chosen hour on days not yet studied; 10 pm last call while the streak is alive; after 10 missed days only every third day. Ids 1000+k (main) and 2000+k (last call), 3000 = test.
- `package.json`, `capacitor.config.json` — only for the iPhone build (Capacitor 6 + `@capacitor/local-notifications`). Not used by the web app.
- `.github/workflows/build-ipa.yml` — on push to `main`, if release `v<APP_VERSION>` doesn't exist: builds the IPA on macOS, publishes the release (the action creates the tag), then starts `source.yml`. Manual runs rebuild the current version.
- `.github/workflows/source.yml` + `.github/make-source.py` — rebuild `source.json` from the apps' releases: GitHub releases for FE Volt and the tracker, GitLab releases of `ayman707-ux/vysetvdownloads` for VyseTV (`APPS` in the script; a GitLab app uses `"gitlab"` instead of `"repo"`). It reads version, build, bundle ID and min iOS from each IPA's Info.plist; IPAs already listed aren't downloaded again; VyseTV lists only its newest 3. If an app's releases can't be read (GitLab rate-limits shared IPs, including Claude's cloud sessions), its last entry is kept. Runs after each release, every 3 hours and by hand; commits as github-actions[bot] only when it changed.
- `source.json` — the generated Flarestore source. Don't edit by hand.
- `sw.js` — service worker. Network-first with `cache: 'no-cache'` for app files, cache-first for fonts. Bump `VERSION` (`fevolt-vX.Y.Z`) on every release and add any new app file to `APP`.
- `manifest.webmanifest`, `icons/` — Home Screen install. `.nojekyll` — Pages serves files as they are.
- `vendor/supabase.js` (+ chunk) — supabase-js 2.49.1, only loaded when `config.js` is filled in.
- `supabase.sql` — the optional `progress` table and its row-level security.
- `build.js` — inlines every script into `dist/index.html` (gitignored) for the Claude artifact.
- `test/` — `run.js` (all generators), `dump.js` (sample printout), `ui.js` (click-through), `sync.js`, `supabase.js`, `synccode.js` (two-device sync against fakes). jsdom tests need `JSDOM_PATH` or a local `npm i jsdom`.
- `screenshots/` — README preview images (iPhone 13 size, 2×), taken with Playwright from a fresh run (name "Sam", a few lessons done). Retake them when a screen changes visibly; they aren't app files, so they're not in `sw.js` or the IPA.
- `SETUP.md` — hosting and sync setup for the owner. `README.md`, `CHANGELOG.md`, this file.

### Content
- 17 units, 62 skills, 193 generators, 55 concept items (v1.0.0). Order and weights follow the NCEES spec effective July 2020, still current in Dec 2026. Unit `q` is the spec's question range, and `mid` its midpoint, used as the weight for readiness and exams.
- Generator contract: returns `{p, v | c, w, u, f, n, h, s, num}`. `p` prompt, `v` numeric answer or `c` string answer, `w` wrong answers built from real mistakes, `u` unit, `f` format (`si`, `p`, `$`, `%`, `deg`, `int`, `sci`), `h` hint, `s` worked solution, `num:false` forces multiple choice.
- `FE.build` needs 4 distinct choices. It fills gaps with scaled or offset copies of the answer and drops numeric distractors within 1.5% of it. Type-in accepts 2% error and SI prefixes.

### Data model (`localStorage` key `fevolt.v1`, one object `S`)
- `v`, `upd` (ms, last change; drives sync), `created`, `goal` (daily XP goal: 15/30/50/80)
- `sk: {"unit.skill": {l, m, n, t, iv, due}}` — level 0–3, mastery EWMA `m` (m += 0.22·(score − m)), attempts, last time, review interval in days, next due day
- `gn: {generatorId: {a, n, t}}` — per-generator accuracy EWMA
- `xp: {day: xp}`, `sec: {day: seconds}` — per-day XP and study time; the streak is derived from these plus `frzDays`
- `gems`, `hearts`, `hT` (heart regen clock, +1 per 4 h, max 5), `heartsOn`, `sound`
- `frz` (freezes held, max 2), `frzDays` (days covered by a freeze), `frzChk`
- `tested: {unitId: true}` — units passed by test-out; `miss` — recent misses for review
- `q` — today's 3 quests `{day, ids, p, got}`; `ach` — achievements; `lg` — league `{wk, tier, hist}` (10 tiers, 19 computer rivals, top 5 move up, bottom 5 down)
- `lessons`, `perfect`, `firsts`, `exam` (paused exam in progress), `exams` (last 20 results), `seen`
- `name` (shown on Learn, Profile and the league table), `exD` (exam date, YYYY-MM-DD, for the countdown), `onb` (welcome done; merge ORs it)
- `ns: {day: sessions}` — finished lessons, practices and exams per day (merge takes the max), for the monthly quest; `claim: {'w:<week start>' | 'm:<YYYY-MM>': time}` — weekly and monthly rewards already paid
- Per-device key `fevolt-theme` (`light`/`dark`, absent = match device), applied by a tiny script in `<head>` before first paint.
- Separate key `fevolt-sync-code` holds the sync code (`FEV-XXXX-XXXX-XXXX`).
- Per-device keys outside `S` (not synced): `fevolt-remind` `{on, hour}` and `fevolt-remind-lines` `{decks, given}` (line decks and the lines given to scheduled slots).
- `merge(a, b)` combines two copies: newer settings win, progress takes the best of both. It is used on every pull. Never replace state with a remote copy directly.

## Features
- Path of 17 units, 3 levels per skill (60% needed to advance), test-out per unit (80%, 12 of 15), unit review with a trophy, "Jump here" to skip ahead by testing out.
- Lessons: multiple choice and type-in problems, a hint and one more try on a miss, worked solution, Handbook search terms.
- Adaptive practice: weakness = (1 − m) + 0.35·min(overdue, 2) + 0.05. Practice picks weak skills and weak generators. Spaced repetition interval ×2.2 at ≥80%, ×1.2 at ≥50%, else 1 day, capped at 60.
- Hearts, gems, streak with freezes, daily quests, achievements, weekly leagues.
- Quests: three daily quests (10 gems each, +20 for all three), a weekly challenge (study on 5 days, 50 gems) and a monthly quest (30 lessons or practices, 150 gems). After each lesson or practice a **Quest progress** screen shows the quests that moved, with bars filling from where they were when the session started (`SESS.qb`). Rewards are paid by `claimBig()` inside `checkAch()`.
- Welcome screen on first launch (`maybeWelcome()`): name, daily goal, exam date, then the first lesson; or **I already use FE Volt** to enter a sync code. Skipped when the device already has progress or a sync code. In the Claude artifact it waits for the account copy to load and has no sync-code option. Connecting a code on an empty device sets `S.upd = 0` first, so the other device's settings win the merge.
- Profile holds progress only (readiness, quests, charts, shop, achievements, exam-day kit). The ⚙ in the top bar (Profile and Settings only) opens **Settings**: name, exam date, daily goal, hearts, sound, theme, reminders, sync, backup.
- Timed exams: mini 20 q / 58 min, half 55 q / 160 min, full 110 q / 320 min (the real CBT pace), with pause and resume, flags, a question grid, and results by topic.
- Profile: readiness estimate, XP chart, streak calendar, shop, achievements, settings, sync, exam-day kit, backup copy and restore.
- Study reminders (iPhone app only): Profile → Settings → Study reminders. `remApply()` cancels all reminder ids and schedules the new plan whenever progress is saved, the app opens or comes back to the front. Studying on another device only counts once the phone's app has been opened and synced. The web and artifact versions show an explanation instead (web) or nothing (artifact).
- Sync: in the Claude artifact it uses the artifact database; on the web it uses a sync code on textdb.online (key `fev` + the 12-character body, lowercased; form-encoded POST to avoid a CORS preflight); Supabase only if `config.js` is filled in. Pull before push, always merge.

## Key decisions & tradeoffs
- **Mirrors Weekly Focus Tracker** (Chimpinski/Weekly-Focus-Tracker) on purpose: public repo, GitHub Pages, no-account sync codes on textdb.online, no accounts. The owner prefers this over Vercel or Supabase. textdb keeps no promise on retention, and the code is the only key, so every device keeps a full copy and re-uploads it.
- **Problems are generated, never stored.** Every answer is computed from its formula, so there is no answer bank to memorize. Distractors come from real mistakes (f vs ω, forgotten √3 or 2π, wrong formula).
- **The bottom padding lives on `#view`, not `main`.** `.wrap` sets `padding:0 16px`, which beat `main{padding-bottom}` and let the tab bar cover the end of Practice and Profile (fixed in v1.2.0). Full-screen panels centre their content with `margin:auto` on an inner box rather than `justify-content:center`, which clips the top when the content is taller than the screen.
- **Path nodes are 70×70 circles with a 96px ring** (radius 42 in a 94 viewBox, so the stroke isn't clipped) and the Start bubble sits above the ring (`top:-60px`, `z-index:2`). The current node's wrapper gets `.cur`, which adds 44px above it (unless it's first in the unit) so the bubble clears the label of the node before it.
- **`[hidden]{display:none!important}` must stay.** Panels such as `#sess` and `#modal` set `display:flex/grid`, which beats the `hidden` attribute. Without the rule an empty full-screen panel covers the app (the v1.0.0 blank-page bug). jsdom tests cannot catch layout bugs like this, so check visual changes in a real browser.
- **Colours use plain CSS variables** with a `prefers-color-scheme` block, not `light-dark()`, which older iOS Safari ignores.
- **Inline `--c` on path nodes** sets the unit colour. `.node.lock` overrides it with `!important`, since inline custom properties otherwise win.
- The artifact build is one self-contained file, because the multi-file version showed a blank page in the Claude iOS app.
- Never commit a Supabase service_role or secret key. The anon key is the only key that ever goes in `config.js`, and the owner pastes it in by hand.

- **Reminders are local notifications in the iPhone app, not web push.** iOS can't schedule a notification from a closed web app. A Claude Code session first built web push (hourly GitHub Actions job, VAPID key, device list on textdb, branch `claude/peaceful-wozniak-5nn2ys`); the owner chose the IPA route instead, so that job was dropped. The branch is left as it is for reference.
- **Releases come from the workflow, not tags pushed by hand**, because cloud sessions can't push tags. The workflow's GITHUB_TOKEN creates the tag with the release.

- **VyseTV is listed by Ali's request (Dec 30 2026)** so its updates reach him in Flarestore. It isn't Ali's app: the source only points to the developer's own IPA for each GitLab release (official site vysetv.cc links that GitLab project), nothing is re-hosted, and its icon is the GitLab project avatar (or the site's share image). The source is public, so the listing is too.

## Known issues / unfinished
- No calculator chosen yet. Problems assume an NCEES-approved scientific calculator (TI-36X Pro or Casio fx-991EX are typical).
- Leagues use computer rivals only.
- The iPhone build and reminders are untested on a real phone by Claude: check that notifications arrive, and that sync codes work in the app (textdb requests come from the `capacitor://localhost` origin, the same as Weekly Focus Tracker's IPA).
- Not yet tested on a real iPhone by Claude. The owner confirmed the earlier blank page on iPhone and Windows Edge before v1.0.0.

## Verifying changes
- `node test/run.js 300` must report 0 problems. Read `node test/dump.js <seed> <unitId>` for any unit you touched.
- `node test/ui.js .`, `node test/sync.js .`, `node test/synccode.js .` `node test/remind.js .` and `node test/welcome.js .` (jsdom) must end with no errors.
- `python3 .github/make-source.py /tmp/source.json` should list all three apps (GitLab may answer 429 from a cloud session; the Actions runner can reach it).
- jsdom has no layout. For anything visual, open the page in a real browser (serve the folder with `python -m http.server` and use headless Edge or Chrome, or check the live Pages site after the deploy finishes). GitHub Pages caches for about 10 minutes, so add `?v=<anything>` to bypass the cache when checking a fresh deploy.

## Releasing & updating GitHub (exact)
1. `git pull --rebase` first. The owner may edit from another Claude Code session or on GitHub directly.
2. Make the change and run the checks above.
3. Bump `APP_VERSION` in `app.js` and `VERSION` in `sw.js` (`fevolt-vX.Y.Z`). Patch for fixes, minor for features.
4. Add a `## [X.Y.Z] - YYYY-MM-DD` section at the top of `CHANGELOG.md` (under _Unreleased_).
5. Update this file (version, structure, data model, decisions) and `README.md` for anything a user would notice.
6. Commit as the owner. Subject `vX.Y.Z: short summary` for releases (or an imperative line for small fixes), a short body, and the `Co-Authored-By` footer.
7. `git push origin main`. Don't push tags: the **Build iPhone app** workflow sees the new `APP_VERSION`, builds the IPA, publishes release `vX.Y.Z` (creating the tag) and refreshes the Flarestore source. v1.0.0 has no tag or release; v1.1.0 is the first release.
   Docs-only commits (notes, README typos) don't need a version bump.
8. Confirm the build (`gh api repos/Chimpinski/fe-study-app/actions/runs?per_page=5`), the release, the Pages deploy (`gh api repos/Chimpinski/fe-study-app/actions/runs?per_page=1`) and that the live page renders.
9. Optional: `node build.js` and republish `dist/index.html` to the Claude artifact slug with the current base version.
- The repo must stay **public** for free GitHub Pages. Don't rewrite or force-push history unless the owner asks.
