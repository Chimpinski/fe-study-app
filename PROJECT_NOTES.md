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
- **Current version:** v1.0.0
- **Git identity:** commits are authored as the owner ("Ali"), with `Co-Authored-By: Claude <model> <noreply@anthropic.com>` as the last line. See `CLAUDE.md`.
- **Study source the owner uses alongside it:** electricalfereview.com (free program). Its chapters 1–17 match the 17 NCEES knowledge areas one to one.

## Tech stack & structure
No framework and no build step for the web app. Hand-written HTML, CSS and vanilla JS.

- `index.html` — markup and all CSS in one `<style>`, plus a small startup-error guard script.
- `core.js` — question engine (`FE` namespace): seeded RNG (mulberry32), helpers (`si` SI-prefix formatting, `res` E12 resistor values, complex numbers, `Phi`), `FE.build(gen, mode)` turns a generator's output into multiple choice or type-in, `FE.check(q, input)` grades.
- `units1.js` … `units4.js` — the 17 units. Each unit: `{n, id, title, q, mid, ch, industry, skills:[{id, name, ref, tip, g:[generators], cq:[concept items]}]}`.
- `app.js` — the app shell (one IIFE): state, sync, path, sessions, spaced repetition, streaks, quests, leagues, exams, views. `APP_VERSION` sits at the top.
- `config.js` — optional Supabase URL and anon key (empty = no Supabase).
- `sw.js` — service worker. Network-first with `cache: 'no-cache'` for app files, cache-first for fonts. Bump `VERSION` (`fevolt-vX.Y.Z`) on every release and add any new app file to `APP`.
- `manifest.webmanifest`, `icons/` — Home Screen install. `.nojekyll` — Pages serves files as they are.
- `vendor/supabase.js` (+ chunk) — supabase-js 2.49.1, only loaded when `config.js` is filled in.
- `supabase.sql` — the optional `progress` table and its row-level security.
- `build.js` — inlines every script into `dist/index.html` (gitignored) for the Claude artifact.
- `test/` — `run.js` (all generators), `dump.js` (sample printout), `ui.js` (click-through), `sync.js`, `supabase.js`, `synccode.js` (two-device sync against fakes). jsdom tests need `JSDOM_PATH` or a local `npm i jsdom`.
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
- Separate key `fevolt-sync-code` holds the sync code (`FEV-XXXX-XXXX-XXXX`).
- `merge(a, b)` combines two copies: newer settings win, progress takes the best of both. It is used on every pull. Never replace state with a remote copy directly.

## Features
- Path of 17 units, 3 levels per skill (60% needed to advance), test-out per unit (80%, 12 of 15), unit review with a trophy, "Jump here" to skip ahead by testing out.
- Lessons: multiple choice and type-in problems, a hint and one more try on a miss, worked solution, Handbook search terms.
- Adaptive practice: weakness = (1 − m) + 0.35·min(overdue, 2) + 0.05. Practice picks weak skills and weak generators. Spaced repetition interval ×2.2 at ≥80%, ×1.2 at ≥50%, else 1 day, capped at 60.
- Hearts, gems, streak with freezes, daily quests, achievements, weekly leagues.
- Timed exams: mini 20 q / 58 min, half 55 q / 160 min, full 110 q / 320 min (the real CBT pace), with pause and resume, flags, a question grid, and results by topic.
- Profile: readiness estimate, XP chart, streak calendar, shop, achievements, settings, sync, exam-day kit, backup copy and restore.
- Sync: in the Claude artifact it uses the artifact database; on the web it uses a sync code on textdb.online (key `fev` + the 12-character body, lowercased; form-encoded POST to avoid a CORS preflight); Supabase only if `config.js` is filled in. Pull before push, always merge.

## Key decisions & tradeoffs
- **Mirrors Weekly Focus Tracker** (Chimpinski/Weekly-Focus-Tracker) on purpose: public repo, GitHub Pages, no-account sync codes on textdb.online, no accounts. The owner prefers this over Vercel or Supabase. textdb keeps no promise on retention, and the code is the only key, so every device keeps a full copy and re-uploads it.
- **Problems are generated, never stored.** Every answer is computed from its formula, so there is no answer bank to memorize. Distractors come from real mistakes (f vs ω, forgotten √3 or 2π, wrong formula).
- **`[hidden]{display:none!important}` must stay.** Panels such as `#sess` and `#modal` set `display:flex/grid`, which beats the `hidden` attribute. Without the rule an empty full-screen panel covers the app (the v1.0.0 blank-page bug). jsdom tests cannot catch layout bugs like this, so check visual changes in a real browser.
- **Colours use plain CSS variables** with a `prefers-color-scheme` block, not `light-dark()`, which older iOS Safari ignores.
- **Inline `--c` on path nodes** sets the unit colour. `.node.lock` overrides it with `!important`, since inline custom properties otherwise win.
- The artifact build is one self-contained file, because the multi-file version showed a blank page in the Claude iOS app.
- Never commit a Supabase service_role or secret key. The anon key is the only key that ever goes in `config.js`, and the owner pastes it in by hand.

## Known issues / unfinished
- No calculator chosen yet. Problems assume an NCEES-approved scientific calculator (TI-36X Pro or Casio fx-991EX are typical).
- Leagues use computer rivals only.
- No README screenshots yet (Weekly Focus Tracker has a preview table). Add some when a real browser is available.
- Not yet tested on a real iPhone by Claude. The owner confirmed the earlier blank page on iPhone and Windows Edge before v1.0.0.

## Verifying changes
- `node test/run.js 300` must report 0 problems. Read `node test/dump.js <seed> <unitId>` for any unit you touched.
- `node test/ui.js .`, `node test/sync.js .`, `node test/synccode.js .` (jsdom) must end with no errors.
- jsdom has no layout. For anything visual, open the page in a real browser (serve the folder with `python -m http.server` and use headless Edge or Chrome, or check the live Pages site after the deploy finishes). GitHub Pages caches for about 10 minutes, so add `?v=<anything>` to bypass the cache when checking a fresh deploy.

## Releasing & updating GitHub (exact)
1. `git pull --rebase` first. The owner may edit from another Claude Code session or on GitHub directly.
2. Make the change and run the checks above.
3. Bump `APP_VERSION` in `app.js` and `VERSION` in `sw.js` (`fevolt-vX.Y.Z`). Patch for fixes, minor for features.
4. Add a `## [X.Y.Z] - YYYY-MM-DD` section at the top of `CHANGELOG.md` (under _Unreleased_).
5. Update this file (version, structure, data model, decisions) and `README.md` for anything a user would notice.
6. Commit as the owner. Subject `vX.Y.Z: short summary` for releases (or an imperative line for small fixes), a short body, and the `Co-Authored-By` footer.
7. `git push origin main`, then `git tag -a vX.Y.Z -m "..."` and `git push origin vX.Y.Z`. Claude's cloud sessions can't push tags (the push is cut off), so a session there skips the tag; a session on the owner's computer can add missing tags later. No tags exist yet (v1.0.0 is untagged).
   Docs-only commits (notes, README typos) don't need a version bump.
8. Confirm the Pages deploy (`gh api repos/Chimpinski/fe-study-app/actions/runs?per_page=1`) and that the live page renders.
9. Optional: `node build.js` and republish `dist/index.html` to the Claude artifact slug with the current base version.
- The repo must stay **public** for free GitHub Pages. Don't rewrite or force-push history unless the owner asks.
