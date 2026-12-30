<img src="icons/icon-512.png" alt="FE Volt app icon" width="112" align="right">
<br />

# FE Volt

A Duolingo-style study app for the NCEES **FE Electrical and Computer** exam: short daily lessons, randomized
engineering problems, streaks and XP, and an adaptive review that keeps drilling the topics you're weakest in.

## Live app

**▶ [chimpinski.github.io/fe-study-app](https://chimpinski.github.io/fe-study-app/)**

Open it in any modern browser. No account, no build step, no dependencies.

See [CHANGELOG.md](CHANGELOG.md) for what's new in each version.

## Preview

<table>
<tr>
<td align="center" width="33%"><img src="screenshots/welcome.png" alt="Welcome" width="240"><br><sub><b>Welcome</b></sub></td>
<td align="center" width="33%"><img src="screenshots/path.png" alt="Learning path" width="240"><br><sub><b>Learning path</b></sub></td>
<td align="center" width="33%"><img src="screenshots/lesson.png" alt="Lesson" width="240"><br><sub><b>Lesson</b></sub></td>
</tr>
<tr>
<td align="center" width="33%"><img src="screenshots/quests.png" alt="Quest progress" width="240"><br><sub><b>Quest progress</b></sub></td>
<td align="center" width="33%"><img src="screenshots/practice.png" alt="Practice" width="240"><br><sub><b>Practice</b></sub></td>
<td align="center" width="33%"><img src="screenshots/league.png" alt="Leagues" width="240"><br><sub><b>Leagues</b></sub></td>
</tr>
<tr>
<td align="center" width="33%"><img src="screenshots/profile.png" alt="Profile and quests" width="240"><br><sub><b>Profile and quests</b></sub></td>
<td align="center" width="33%"><img src="screenshots/settings.png" alt="Settings" width="240"><br><sub><b>Settings</b></sub></td>
<td align="center" width="33%"><img src="screenshots/path-dark.png" alt="Dark mode" width="240"><br><sub><b>Dark mode</b></sub></td>
</tr>
</table>

## Features

- **A path through the whole exam** — 17 units, one per knowledge area in the current NCEES specification, in exam
  order: math, probability, ethics, economics, materials, circuits, linear systems, signals, electronics, power,
  electromagnetics, controls, communications, networks, digital systems, computer systems and software. Each unit
  shows how many exam questions it's worth.
- **Lessons that teach the method** — every problem is generated fresh from its formula, so you learn how to solve
  it, not the answer. Mix of calculations and concept checks, multiple choice and type-in (with SI prefixes).
- **Hint and one more try** — miss a question and you get a hint and a second attempt, then a worked solution and
  the search terms to find it in the FE Reference Handbook.
- **Three levels per skill**, plus **test-out** for units you already know and a **unit review** at the end of each.
- **Adaptive practice** — the app tracks your mastery of every skill and problem type, schedules reviews with
  spaced repetition, and builds practice sessions from your weakest spots.
- **Timed practice exams** — 20, 55 or the full 110 questions at real exam pace, with flags, a question grid,
  pause and resume, and results by topic.
- **Exam readiness** — an estimate weighted by how many questions NCEES puts on each topic.
- **Streaks, XP, gems and hearts** — a daily XP goal, streak freezes, achievements and weekly leagues.
- **Quests** — three daily quests, a weekly challenge and a monthly quest, each paying gems. After every lesson a
  progress screen shows how far you've come.
- **A proper welcome** — Volt asks your name, daily goal and exam date the first time, and counts down to exam day.
  Returning users sign in with their sync code instead.
- **Settings** — the ⚙ on Profile: name, exam date, goal, hearts, sound, light or dark theme, reminders, sync and backup.
- **Industry notes** — each unit says where the topic shows up in real EE work.
- **Cross-device sync, no account** — create a sync code under **Profile › ⚙ Settings › Sync between devices** and type it on
  your other devices. Both copies are merged, so one device can't wipe the other's progress. The code is the only
  key to your progress, so treat it like a password.
- **Study reminders from Volt** (iPhone app) — pick a time, and on days you haven't studied Volt roasts you, berates
  you, and when that fails, begs. A last call at 10 pm saves your streak. 108 lines, by name, dealt so you rarely see a repeat.
- **Works offline** and installs to your Home Screen.

## Install the iPhone app (Flarestore)

The iPhone app is the web app plus study reminders that fire while it's closed.

1. In Flarestore, add this source: `https://chimpinski.github.io/fe-study-app/source.json`
2. Install **FE Volt** from it. The same source also has **Weekly Focus Tracker**, and **VyseTV** (not my app; it links to the developer's own IPA from their GitLab releases).
3. New versions show up in Flarestore as updates. Each one is also on the [releases page](https://github.com/Chimpinski/fe-study-app/releases) as `FEVolt-unsigned.ipa`.

## Or add the web app to your Home Screen

1. Open the [live app](https://chimpinski.github.io/fe-study-app/) in **Safari** on your iPhone (Chrome on Android).
2. Tap **Share**, then **Add to Home Screen**.
3. Launch it from your Home Screen. It runs full screen with its own icon and works offline.

To use it on more than one device, create a sync code on one and enter it on the others.

## Content and sources

- Topics, order and weights follow the NCEES FE Electrical and Computer exam specification (exams from July 2020 on).
- Handbook pointers refer to the NCEES FE Reference Handbook, the only reference allowed in the exam.
- The units line up one to one with the chapters of the free course at electricalfereview.com, so the two work well
  side by side.

## Development

Plain HTML, CSS and JavaScript, served as static files by GitHub Pages from `main`. See
[PROJECT_NOTES.md](PROJECT_NOTES.md) for how the app is built, the data model, design decisions and the release
steps, and [SETUP.md](SETUP.md) for hosting and the optional Supabase accounts.

```bash
node test/run.js 300          # every problem generator, thousands of runs
node test/dump.js 1 circ      # print sample problems for one unit
python -m http.server 8000    # then open http://localhost:8000
```

| File | What it holds |
| --- | --- |
| `index.html` | Markup and all CSS |
| `core.js` | Question engine: seeded randomness, formatting, multiple choice and type-in |
| `units1.js` … `units4.js` | The 17 units: skills, tips, Handbook pointers, problem generators, concept checks |
| `app.js` | App shell: progress, path, lessons, spaced repetition, streaks, leagues, exams, sync |
| `roasts.js` | Volt's 108 reminder lines (berating and desperate begging, with your name) and the no-repeat picker |
| `reminders.js` | Works out the next 30 days of reminders for the iPhone app |
| `package.json`, `capacitor.config.json` | iPhone app build only (Capacitor) |
| `.github/workflows/` | `build-ipa.yml` builds and releases the IPA; `source.yml` + `make-source.py` keep `source.json` (the Flarestore source) current from GitHub and GitLab releases |
| `sw.js`, `manifest.webmanifest`, `icons/` | Home Screen install and offline support |
| `config.js`, `supabase.sql`, `vendor/` | Optional Supabase account sync |
| `build.js` | Single-file build for the Claude artifact copy |
| `test/` | Generator, click-through, two-device sync and reminder tests |
