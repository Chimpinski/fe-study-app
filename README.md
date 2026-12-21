# FE Volt

A Duolingo-style study app for the NCEES FE Electrical and Computer exam: a path of 17 units
(one per knowledge area in the current NCEES specification), lessons with randomized problems,
hints and worked solutions, streaks, XP, hearts, gems, daily quests, leagues, adaptive weak-spot
review, and timed practice exams. Progress syncs through the Claude artifact database.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Markup and all CSS |
| `core.js` | Question engine: seeded randomness, number formatting, multiple-choice and type-in building |
| `units1.js` … `units4.js` | The 17 units: skills, tips, Handbook pointers, problem generators, concept checks |
| `app.js` | App shell: progress state, path, sessions, spaced repetition, streaks, leagues, exams, sync |
| `test/run.js` | Runs every generator thousands of times and checks each question is well formed |
| `test/dump.js` | Prints one sample of every generator with its answer and solution, for review |
| `test/ui.js`, `test/sync.js` | Click-through tests in jsdom (`npm i jsdom`, then `node test/ui.js .`) |

## Adding or changing problems

Each generator is a function returning `{ p, v | c, w, u, f, h, s }` (see the top of `core.js`).
Use `v` for a numeric answer (distractors in `w` are numbers built from common mistakes) or `c`
for a string answer (give at least four distractors). Always run `node test/run.js` and read
`node test/dump.js <seed> <unitId>` after a change.

## Publishing

The live app is a Claude artifact published from these files (see `CLAUDE.md` for the slug).
Republish to the same artifact so saved progress carries over. Do not rename `app.js` storage keys
(`fevolt.v1`, the `data/users/<id>/progress` document) without a migration.
