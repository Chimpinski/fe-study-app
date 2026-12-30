# Changelog

All notable changes to FE Volt are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/), and this
project uses [semantic versioning](https://semver.org/).

> **Releasing:** add the new version's notes under a `## [x.y.z] - YYYY-MM-DD`
> heading at the top (below _Unreleased_), bump `APP_VERSION` in `app.js` and
> `VERSION` in `sw.js` to match, update `PROJECT_NOTES.md`, then push to `main`.
> The **Build iPhone app** workflow then builds the IPA and publishes release `vx.y.z` (with its tag) by itself.

## [Unreleased]

### Added
- **VyseTV in the Flarestore source.** The source now also lists VyseTV, read from the GitLab releases its developer
  publishes (linked from vysetv.cc). Each version points at their own `VyseTV-unsigned.ipa`, so new VyseTV versions show
  up in Flarestore as updates within about 3 hours. Only the newest 3 releases are listed, and nothing is re-hosted.
  If GitLab can't be reached, the last known VyseTV entry is kept. No change to the FE Volt app itself.

## [1.3.0] - 2026-12-22

### Changed
- **Volt got a lot meaner, and a lot more desperate.** All the reminder lines are rewritten: harsher berating and
  all-caps begging ("ALI DO A LESSON PLEASEEEEEEE"). There are now 108 of them, up from 96.
- Reminders use your name (from Settings) in titles and lines, like "Save your streak, Ali!".
- Reminders already scheduled on your phone switch to the new lines the next time the app opens.

## [1.2.1] - 2026-12-21

### Added
- Screenshots in the README.

### Fixed
- The Start or Continue bubble on the path no longer covers the name of the lesson above it.

## [1.2.0] - 2026-12-21

### Added
- **Welcome screen** the first time FE Volt opens: Volt asks your name, a daily goal and your exam date, then starts
  your first lesson. Returning users tap **I already use FE Volt** and enter their sync code instead.
- **Settings page.** A ⚙ button in the top bar (on Profile) opens it: name, exam date, daily goal, hearts, sound,
  theme (match device, light or dark), study reminders, sync and backup. Profile now shows only your progress.
- **Weekly and monthly quests** next to the daily ones: study on 5 days a week (50 gems) and a monthly quest of 30
  lessons or practices (150 gems).
- **Quest progress screen** after every lesson or practice, with bars that fill up to show what you just earned.
- Your name on the Learn tab, Profile and league table, and a countdown to your exam date.

### Fixed
- The tab bar no longer covers the bottom of Practice, Profile and other long pages, so you can scroll to the end.
- Lesson buttons on the path are round again, centred in their progress ring, and the ring and the Start bubble
  are no longer cut off.
- Connecting a sync code on a new device now keeps your daily goal and settings from the other device.

## [1.1.0] - 2026-12-21

### Added
- **FE Volt as an iPhone app.** Every new version is built as an unsigned `.ipa` (Capacitor, bundle ID
  `com.chimpinski.fevolt`) and published as a GitHub release, the same way Weekly Focus Tracker ships. Pushing a new
  `APP_VERSION` to `main` is enough: the workflow makes the release and its tag.
- **Flarestore source** at https://chimpinski.github.io/fe-study-app/source.json listing FE Volt and Weekly Focus
  Tracker. Add it once in Flarestore and new versions of both apps show up as updates. It's rebuilt from both repos'
  releases after each FE Volt release and every 3 hours.
- **Study reminders** (Profile → Study reminders) in the iPhone app. Pick a time, and on any day you haven't studied
  yet Volt sends a notification then, plus a last call at 10 pm while your streak is alive. After ten days away it eases
  off to every third day. They're scheduled on the phone, so they fire while the app is closed, with no server.
- **96 reminder lines.** Volt roasts and berates you, and now also desperately begs. Lines are dealt from a shuffled
  deck per mood, so you don't see a line again until you've seen the rest of that mood.

### Changed
- The reminders first built in a Claude Code session (branch `claude/peaceful-wozniak-5nn2ys`) used web push from an
  hourly GitHub Actions job and a secret key. They now run as on-phone notifications in the iPhone app instead, so
  there's no job, no secret and no reminder list on textdb. The web version explains that reminders come with the
  iPhone app.

## [1.0.0] - 2026-12-20

First release on GitHub Pages: **https://chimpinski.github.io/fe-study-app/**

### Fixed
- **Blank dark page on every device.** The lesson and pop-up panels set their own `display`, which overrode the
  `hidden` attribute, so an empty full-screen panel sat over the whole app. A global `[hidden]{display:none!important}`
  rule fixes it. This was also the likely cause of the blank screen in the Claude app.
- **Locked lessons now look locked** (grey with a lock) instead of the unit's colour.
- **Progress rings** around a lesson node draw around the whole node instead of as a small circle in its corner.
- The **Start / Continue bubble** no longer overlaps the unit banner above it.

### Changed
- The service worker always checks GitHub for a newer copy before using its cache, so fixes reach installed copies on
  the next open instead of after the browser cache expires.
- The app's version shows at the bottom of **Profile**.
- Commits are authored as the repo owner, with Claude as co-author, the same as Weekly Focus Tracker.
- Added `CHANGELOG.md` and `PROJECT_NOTES.md`, and reworked the README in the same style as Weekly Focus Tracker.

## [0.4.0] - 2026-12-20

### Added
- **Sync codes with no account**, the same way Weekly Focus Tracker syncs: create a code under
  **Profile › Sync between devices** and type it on your other devices. Progress is stored on textdb.online under that
  code. Every sync merges both copies, so a stale or empty device can't wipe progress.
- GitHub Pages setup steps in `SETUP.md`, and `.nojekyll` so Pages serves the files as they are.

### Changed
- Supabase email-and-password accounts are now optional and only switch on when `config.js` has a project URL and key.

## [0.3.0] - 2026-12-20

### Added
- **Installable web app (PWA):** manifest, Home Screen icons, and a service worker for offline use.
- Optional Supabase account sync (`supabase.sql`, vendored `supabase-js` 2.49.1) and two-device sync tests.

## [0.2.0] - 2026-12-20

### Fixed
- First attempt at the blank screen in the Claude iPhone app: the app ships as one self-contained file for the
  artifact, colours use plain CSS variables instead of `light-dark()`, the font no longer blocks the first paint, and
  a startup error screen shows what failed.

## [0.1.0] - 2026-12-20

### Added
- **Question engine** (`core.js`): seeded random problems, SI-prefix formatting, multiple choice with distractors
  built from common mistakes, and type-in answers with a 2% tolerance.
- **All 17 units** of the NCEES FE Electrical and Computer specification: 62 skills, 193 problem generators and
  55 concept checks, each skill with a tip, an industry note and a pointer into the FE Reference Handbook.
- **Duolingo-style app shell** (`app.js`): a path of lessons with three levels per skill, test-out and unit reviews,
  hearts, gems, streaks with freezes, daily quests, achievements, leagues, adaptive weak-spot practice with spaced
  repetition, timed practice exams (20, 55 or 110 questions) and an exam-readiness estimate.
- Tests: `test/run.js` (every generator, thousands of runs), `test/dump.js` (sample review) and `test/ui.js`
  (click-through in jsdom).
