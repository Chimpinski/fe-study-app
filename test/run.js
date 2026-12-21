// node test/run.js — runs every generator many times and checks the question is well formed.
const path = require('path');
const dir = path.join(__dirname, '..');
for (const f of ['core.js', 'units1.js', 'units2.js', 'units3.js', 'units4.js']) { try { require(path.join(dir, f)); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } }
const FE = globalThis.FE;
let bad = 0, total = 0, gens = 0, cqs = 0;
const N = +process.argv[2] || 300;
for (const u of FE.units) for (const s of u.skills) {
  const list = (s.g || []).map((g, i) => ['g' + i, g]).concat((s.cq || []).map((c, i) => ['c' + i, FE.concept(c)]));
  gens += (s.g || []).length; cqs += (s.cq || []).length;
  if (!list.length) { console.log('EMPTY', u.id, s.id); bad++; }
  for (const [id, g] of list) for (let k = 0; k < (id[0] === 'c' ? 20 : N); k++) {
    total++;
    let q, raw;
    try { raw = FE.withSeed(k * 7919 + 13, g); q = FE.withSeed(k * 31 + 1, () => FE.build(raw, k % 3 === 0 ? 'num' : 'mc')); } catch (e) { console.log('THROW', u.id, s.id, id, e.message); bad++; break; }
    const errs = [];
    if (!q.prompt || /NaN|undefined|Infinity/.test(q.prompt)) errs.push('prompt');
    if (/NaN|undefined|Infinity/.test(q.sol)) errs.push('sol');
    if (q.kind === 'mc') {
      if (q.choices.length !== 4) errs.push('choices=' + q.choices.length + ' ' + JSON.stringify(q.choices));
      if (new Set(q.choices).size !== q.choices.length) errs.push('dupe');
      if (!(q.ans >= 0 && q.ans < q.choices.length)) errs.push('ans');
    } else if (!isFinite(q.val)) errs.push('val');
    if (raw.v !== undefined && !isFinite(raw.v)) errs.push('v');
    if (errs.length) { bad++; if (bad < 40) console.log('BAD', u.id, s.id, id, errs.join(','), '|', q.prompt.slice(0, 90)); break; }
  }
}
console.log(`units ${FE.units.length}, skills ${FE.units.reduce((a, u) => a + u.skills.length, 0)}, generators ${gens}, concept items ${cqs}, runs ${total}, problems ${bad}`);
process.exit(bad ? 1 : 0);
