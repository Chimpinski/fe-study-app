/* FE Volt — question engine core.
   Every generator returns a plain object:
     p  prompt text
     v  correct numeric value  (or c: correct string)
     w  distractors (numbers when v is used, strings when c is used)
     u  unit, f format ('si' default when u is set, 'p' plain, '$', '%', 'deg', 'int', 'sci')
     h  hint shown after a first miss
     s  worked solution (newlines allowed)
   build() turns that into a multiple-choice or type-in question. */
'use strict';
var FE = (typeof window !== 'undefined' ? window : globalThis).FE = {};
(function (FE) {
  let R = Math.random;
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  FE.withSeed = (seed, fn) => { const old = R; R = mulberry32(seed); try { return fn(); } finally { R = old; } };
  const rnd = () => R();
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pickn = (a, n) => shuffle(a.slice()).slice(0, n);
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const sci = (x, n = 3) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); let m = Number((x / 10 ** e).toPrecision(n)); let ee = e; if (Math.abs(m) >= 10) { m = Number((m / 10).toPrecision(n)); ee++; } return m + ' × 10' + String(ee).split('').map(c => SUP[c]).join(''); };
  const fixm = s => s.replace(/^-/, '−').replace(/ -/g, ' −');
  const sig = (x, n = 3) => { if (!isFinite(x)) return 'NaN'; if (x === 0) return '0'; const a = Math.abs(x); if (a >= 1e7 || a < 1e-4) return fixm(sci(x, n)); const v = Number(x.toPrecision(n)); return fixm(v.toLocaleString('en-US', { maximumFractionDigits: 10 })); };
  const PFX = [[1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'μ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
  const pfx = x => { const a = Math.abs(x); if (a === 0) return PFX[4]; for (const p of PFX) if (a >= p[0] * 0.9995) return p; return PFX[PFX.length - 1]; };
  const si = (x, u, n = 3) => { if (!isFinite(x)) return 'NaN'; let p = pfx(x); let v = Number((x / p[0]).toPrecision(n)); if (Math.abs(v) >= 1000 && PFX.indexOf(p) > 0) { p = PFX[PFX.indexOf(p) - 1]; v = Number((x / p[0]).toPrecision(n)); } return fixm(String(v)) + ' ' + p[1] + u; };
  const money = x => (x < 0 ? '−$' : '$') + Math.round(Math.abs(x)).toLocaleString('en-US');
  const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const fact = n => n <= 1 ? 1 : n * fact(n - 1);
  const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
  const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
  const deg = r => r * 180 / Math.PI, rad = d => d * Math.PI / 180;
  const normA = t => { t = ((t % 360) + 360) % 360; return t > 180 ? t - 360 : t; };
  const par = (...r) => 1 / r.reduce((s, x) => s + 1 / x, 0);
  const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
  const res = (lo = 100, hi = 47000) => { let r; do { r = pick(E12) * pick([1, 10, 100, 1000, 10000, 100000]); } while (r < lo || r > hi); return Math.round(r); };
  const m = x => fixm(String(x)); // pretty minus for integers in prompts
  const lg = Math.log10, ln = Math.log, sq = Math.sqrt, PI = Math.PI;
  // signed term printer: coef list → "2x² − 3x + 1"
  const SUPN = n => String(n).split('').map(c => SUP[c]).join('');
  const poly = (co, v = 'x') => { const n = co.length - 1; let s = ''; co.forEach((c, i) => { if (c === 0) return; const p = n - i; const a = Math.abs(c); const term = (a === 1 && p > 0 ? '' : a) + (p > 0 ? v : '') + (p > 1 ? SUPN(p) : ''); s += s ? (c < 0 ? ' − ' : ' + ') + term : (c < 0 ? '−' : '') + term; }); return s || '0'; };
  const lin = (pairs) => { let s = ''; pairs.forEach(([c, v]) => { if (c === 0) return; const a = Math.abs(c); const t = (a === 1 ? '' : a) + v; s += s ? (c < 0 ? ' − ' : ' + ') + t : (c < 0 ? '−' : '') + t; }); return s || '0'; };
  const cx = (x, y, n = 3) => sig(x, n) + (y < 0 ? ' − j' : ' + j') + sig(Math.abs(y), n);
  const pol = (r, t, n = 3) => sig(r, n) + '∠' + sig(normA(t), n) + '°';
  FE.h = { rnd, ri, pick, pickn, shuffle, sig, sci, si, money, C, fact, Phi, deg, rad, normA, par, res, E12, m, lg, ln, sq, PI, poly, lin, cx, pol, fixm };

  const fmtOf = g => {
    const f = g.f || (g.u ? 'si' : 'p'); const n = g.n || 3;
    if (typeof f === 'function') return f;
    if (f === 'si') return x => si(x, g.u, n);
    if (f === '$') return money;
    if (f === '%') return x => sig(x, n) + '%';
    if (f === 'deg') return x => sig(x, n) + '°';
    if (f === 'int') return x => fixm((Math.round(x) + 0).toLocaleString('en-US'));
    if (f === 'sci') return x => fixm(sci(x, n)) + (g.u ? ' ' + g.u : '');
    return x => sig(x, n) + (g.u ? ' ' + g.u : '');
  };
  // Turn a generator result into a question. mode: 'mc' | 'num' | 'auto'
  FE.build = function (g, mode) {
    const F = fmtOf(g);
    const isStr = g.c !== undefined;
    const correct = isStr ? g.c : F(g.v);
    const opts = [correct], seen = new Set([correct]);
    const add = s => { if (opts.length < 4 && s && !seen.has(s) && !/NaN|Infinity|undefined/.test(s)) { seen.add(s); opts.push(s); } };
    const far = x => !isFinite(x) || Math.abs(x - g.v) > Math.abs(g.v) * 0.015; // keep numeric distractors clearly distinct
    (g.w || []).forEach(w => { if (isStr) add(w); else if (typeof w === 'number') { if (far(w)) add(F(w)); } else add(w); });
    if (!isStr) { for (const k of shuffle([2, 0.5, 1.5, 0.75, 10, 0.1, 1.25, 0.8, 3, 1 / 3, 4, 0.25])) add(F(g.v * k)); const st = Math.max(Math.abs(g.v) * 0.2, 1); for (const k of [1, -1, 2, -2, 3, -3, 5]) add(F(g.v + k * st)); }
    const order = shuffle(opts.map((o, i) => i));
    const q = { prompt: g.p, hint: g.h || '', sol: g.s || '', kind: 'mc', choices: order.map(i => opts[i]), ans: order.indexOf(0) };
    const f = g.f || (g.u ? 'si' : 'p');
    const canNum = !isStr && g.num !== false && ['si', 'p', '$', '%', 'deg', 'int'].includes(f) && isFinite(g.v) && g.v !== 0;
    if (canNum && (mode === 'num' || (mode === 'auto' && rnd() < 0.3))) {
      q.kind = 'num'; q.val = g.v; q.correctText = correct;
      if (f === 'si') { const p = pfx(g.v); q.scale = p[0]; q.unit = p[1] + g.u; }
      else { q.scale = 1; q.unit = f === '$' ? 'dollars' : f === '%' ? '%' : f === 'deg' ? '°' : (g.u || ''); }
      q.tol = f === 'int' ? 0 : 0.02;
    }
    return q;
  };
  FE.check = (q, input) => { // numeric answer check
    const x = parseFloat(String(input).replace(/[,\s$]/g, '').replace('−', '-'));
    if (!isFinite(x)) return null;
    const v = q.val / q.scale;
    if (q.tol === 0) return Math.round(x) === Math.round(v);
    return Math.abs(x - v) <= Math.max(Math.abs(v) * q.tol, 1e-9);
  };
  // Concept item → generator
  FE.concept = it => () => ({ p: it.q, c: it.a, w: it.w, h: it.h || '', s: it.s || '' });
})(FE);
