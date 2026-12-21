# FE Volt — notes for Claude

- Live app: Claude artifact slug `f9fd15ee-d6b5-4dbc-998b-84d4e0e4c5c8` (https://claude.ai/artifact/XsSY7WLqM9T5q8BUfstN23), owned by the repo owner.
- Publish with `publish_files` (files must sit under the session's working folder; copy them there first),
  sending index.html, core.js, units1–4.js and app.js. Always republish to this slug with the current
  base_version so saved progress (db document `data/users/<id>/progress`, localStorage `fevolt.v1`) carries over.
- Declared capabilities: `{ db: {}, user: {}, ui: { claims: "all" } }`. Re-declare only if that changes.
- Before publishing: `node test/run.js` must report 0 problems; skim `node test/dump.js <seed> <unitId>`
  for any unit you touched; run `test/ui.js` and `test/sync.js` with jsdom.
- Every generated answer must be computed from the formula, never typed in. Distractors should come from
  real mistakes (wrong formula, f vs ω, forgotten factor), and core.js drops numeric ones within 1.5% of the answer.
- Topic order and weights follow the NCEES FE Electrical and Computer specification effective July 2020
  (still current as of Dec 2026). Check ncees.org for a newer spec before large content changes.
