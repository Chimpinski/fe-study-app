/* Units 1–5: Mathematics, Probability & statistics, Ethics, Engineering economics, Electrical materials */
'use strict';
(function (FE) {
  const { ri, pick, pickn, shuffle, sig, si, money, C, fact, Phi, deg, rad, normA, sq, lg, ln, PI, poly, lin, cx, pol, m } = FE.h;
  FE.units = FE.units || [];
  const U = o => FE.units.push(o);

  U({ n: 1, id: 'math', title: 'Mathematics', q: '11–17', mid: 14, ch: 'Chapter 1: Mathematics',
    industry: 'Phasors, matrices and differential equations are the working language of every circuit simulator and control design tool you will use.',
    skills: [
      { id: 'alg', name: 'Algebra and trig', ref: ['Mathematics', 'quadratic equation', 'law of cosines'],
        tip: 'Most FE algebra is a means to an end: solve a quadratic, undo an exponential with ln, or close a triangle with the law of cosines (c² = a² + b² − 2ab·cos C). Keep your calculator in degree mode unless the problem is in radians, and convert gains to dB with 20·log₁₀ for voltage or current and 10·log₁₀ for power.',
        g: [
          () => { const a = pick([1, 1, 2, 3]); let r1 = ri(-6, 6), r2 = ri(-6, 6); while (r2 === r1) r2 = ri(-6, 6); const b = -a * (r1 + r2), c = a * r1 * r2, hi = Math.max(r1, r2), lo = Math.min(r1, r2), D = b * b - 4 * a * c;
            return { p: `Find the larger root of ${poly([a, b, c])} = 0.`, v: hi, w: [lo, -lo, (-b + sq(D)) / a], h: 'Use x = [−b ± √(b² − 4ac)] / (2a), or factor. Watch the 2 in the denominator.',
              s: `a = ${m(a)}, b = ${m(b)}, c = ${m(c)}\nb² − 4ac = ${m(D)}, √ = ${sig(sq(D))}\nx = (${m(-b)} ± ${sig(sq(D))}) / ${2 * a} → ${m(lo)} or ${m(hi)}\nLarger root: ${m(hi)}` }; },
          () => { const V0 = pick([10, 12, 24, 48, 100]), fr = pick([0.5, 0.25, 0.2, 0.1, 0.05, 0.01]), tau = pick([2, 5, 10, 20, 47, 100]); const t = tau * ln(1 / fr) * 1e-3;
            return { p: `A capacitor voltage decays as v(t) = ${V0}·e^(−t/τ) V with τ = ${tau} ms. How long until v = ${sig(V0 * fr)} V?`, v: t, u: 's', w: [tau * lg(1 / fr) * 1e-3, tau * (1 - fr) * 1e-3, tau * fr * 1e-3],
              h: 'Isolate the exponential, then take the natural log of both sides.', s: `e^(−t/τ) = ${sig(V0 * fr)}/${V0} = ${fr}\n−t/τ = ln(${fr})\nt = τ·ln(${sig(1 / fr)}) = ${tau} ms × ${sig(ln(1 / fr), 4)} = ${si(t, 's')}\nUsing log₁₀ instead of ln is the classic trap.` }; },
          () => { const a = ri(3, 15), b = ri(3, 15), Cg = pick([30, 45, 60, 75, 100, 120, 135]); const c = sq(a * a + b * b - 2 * a * b * Math.cos(rad(Cg)));
            return { p: `Two sides of a triangle are ${a} m and ${b} m, with ${Cg}° between them. How long is the third side?`, v: c, u: 'm', f: 'p', w: [sq(a * a + b * b + 2 * a * b * Math.cos(rad(Cg))), sq(a * a + b * b), sq(a * a + b * b - 2 * a * b * Math.cos(Cg))],
              h: 'Law of cosines: c² = a² + b² − 2ab·cos C, with C the included angle. Check degree mode.', s: `c² = ${a}² + ${b}² − 2(${a})(${b})cos ${Cg}° = ${sig(c * c, 4)}\nc = ${sig(c)} m` }; },
          () => { const k = pick([2, 3, 4, 5, 8, 10, 20, 50, 100, 0.5, 0.25, 0.1]), vt = pick(['voltage', 'power']); const v = (vt === 'voltage' ? 20 : 10) * lg(k);
            return { p: `A signal's ${vt} is multiplied by ${k}. What is the change in decibels?`, v, u: 'dB', f: 'p', w: vt === 'voltage' ? [10 * lg(k), 20 * ln(k), 20 * k] : [20 * lg(k), 10 * ln(k), 10 * k],
              h: 'Power ratio → 10·log₁₀. Voltage or current ratio → 20·log₁₀ (because P ∝ V²).', s: `${vt === 'voltage' ? '20' : '10'}·log₁₀(${k}) = ${sig(v)} dB` }; },
        ] },
      { id: 'cplx', name: 'Complex numbers', ref: ['Mathematics', 'complex numbers', 'polar coordinate'],
        tip: 'Rectangular a + jb is best for adding; polar r∠θ is best for multiplying and dividing (multiply magnitudes, add angles). r = √(a² + b²) and θ = atan2(b, a): when a < 0, add or subtract 180° from the calculator\'s arctan. Every AC circuit problem on the exam runs on this.',
        g: [
          () => { let a = 0, b = 0; while (!a || !b) { a = ri(-12, 12); b = ri(-12, 12); } const r = Math.hypot(a, b), th = deg(Math.atan2(b, a));
            return { p: `Convert z = ${cx(a, b)} to polar form.`, c: pol(r, th), w: [pol(r, deg(Math.atan(b / a))), pol(r, deg(Math.atan(a / b))), pol(Math.abs(a) + Math.abs(b), th), pol(r, -th), pol(r, th + 180), pol(r * r, th)],
              h: 'r = √(a² + b²). For the angle, check the quadrant: a negative real part puts z in quadrant II or III.', s: `r = √((${m(a)})² + (${m(b)})²) = ${sig(r)}\nθ = atan2(${m(b)}, ${m(a)}) = ${sig(th)}°${a < 0 ? '\nThe real part is negative, so a plain arctan is off by 180°.' : ''}\nz = ${pol(r, th)}` }; },
          () => { const r1 = pick([10, 20, 50, 100, 120, 240]), t1 = pick([-80, -60, -50, -30, -20, 20, 30, 40, 60, 70]), r2 = pick([2, 4, 5, 8, 10]), t2 = pick([-75, -45, -25, -15, 15, 35, 45, 65]); const div = ri(0, 1) === 1;
            if (div) return { p: `Compute (${pol(r1, t1)}) ÷ (${pol(r2, t2)}).`, c: pol(r1 / r2, t1 - t2), w: [pol(r1 / r2, t1 + t2), pol(r1 * r2, t1 - t2), pol(r2 / r1, t2 - t1), pol(r1 - r2, t1 - t2), pol(r1 / r2, t2 - t1)], h: 'Divide the magnitudes and subtract the angles.', s: `|z| = ${r1}/${r2} = ${sig(r1 / r2)}\n∠ = ${m(t1)}° − (${m(t2)}°) = ${m(normA(t1 - t2))}°` };
            return { p: `Compute (${pol(r1, t1)}) × (${pol(r2, t2)}).`, c: pol(r1 * r2, t1 + t2), w: [pol(r1 * r2, t1 - t2), pol(r1 + r2, t1 + t2), pol(r1 / r2, t1 + t2), pol(r1 * r2, -t1 - t2), pol(r1 * r2, t1 * t2 / 10)], h: 'Multiply the magnitudes and add the angles.', s: `|z| = ${r1}×${r2} = ${r1 * r2}\n∠ = ${m(t1)}° + ${m(t2)}° = ${m(normA(t1 + t2))}°` }; },
          () => { let a = ri(-9, 9), b = ri(-9, 9), c = 0, d = 0; while (!c || !d) { c = ri(-6, 6); d = ri(-6, 6); } if (!a) a = 3; const D = c * c + d * d, x = (a * c + b * d) / D, y = (b * c - a * d) / D;
            return { p: `Compute (${cx(a, b)}) / (${cx(c, d)}) in rectangular form.`, c: cx(x, y), w: [cx(a / c, b / d), cx(x, -y), cx((a * c - b * d) / D, (b * c + a * d) / D), cx(y, x), cx(-x, y), cx(x * 2, y * 2), cx(x + 1, y - 1)],
              h: 'Multiply top and bottom by the conjugate of the denominator, (c − jd).', s: `Denominator × conjugate = (${m(c)})² + (${m(d)})² = ${D}\nNumerator = (${cx(a, b)})(${cx(c, -d)}) = ${cx(a * c + b * d, b * c - a * d)}\nResult = ${cx(x, y)}` }; },
          () => { const r = pick([5, 10, 20, 50, 100]), t = pick([30, 45, 60, 120, 135, 150, -30, -45, -60, -120, -150]); const x = r * Math.cos(rad(t)), y = r * Math.sin(rad(t));
            return { p: `Convert ${pol(r, t)} to rectangular form.`, c: cx(x, y), w: [cx(y, x), cx(x, -y), cx(r * Math.cos(t), r * Math.sin(t)), cx(-x, y), cx(-x, -y), cx(r, t)], h: 'a = r·cos θ, b = r·sin θ. Degree mode!', s: `a = ${r}·cos(${t}°) = ${sig(x)}\nb = ${r}·sin(${t}°) = ${sig(y)}\nz = ${cx(x, y)}` }; },
        ] },
      { id: 'calc', name: 'Calculus', ref: ['Mathematics', 'derivative', 'integral'],
        tip: 'Expect quick derivatives and integrals of polynomials, exponentials and sinusoids, plus optimization (set f\'(x) = 0) and average value: f_avg = (1/T)∫f dt over the interval. In circuits: i = C·dv/dt, v = L·di/dt, and energy is the integral of power.',
        g: [
          () => { const a = ri(1, 4) * pick([1, -1]), b = ri(-6, 6), c = ri(-9, 9), d = ri(-9, 9), x0 = pick([-3, -2, -1, 1, 2, 3]); const fp = 3 * a * x0 * x0 + 2 * b * x0 + c, f0 = a * x0 ** 3 + b * x0 * x0 + c * x0 + d;
            return { p: `f(x) = ${poly([a, b, c, d])}. Find f′(${m(x0)}).`, v: fp, w: [f0, 3 * a * x0 * x0 + b * x0 + c, a * x0 * x0 + b * x0 + c, 3 * a * x0 * x0 + 2 * b * x0, -fp], h: 'Power rule: d/dx(xⁿ) = n·xⁿ⁻¹. Constants vanish.', s: `f′(x) = ${poly([3 * a, 2 * b, c])}\nf′(${m(x0)}) = ${m(fp)}` }; },
          () => { const a = ri(1, 6), b = ri(-5, 10), T = ri(1, 4); const v = a * T ** 3 / 3 + b * T;
            return { p: `Evaluate ∫₀^${T} (${poly([a, 0, b])}) dx.`, v, w: [a * T ** 3 + b * T, 2 * a * T, a * T * T / 2 + b * T], h: '∫xⁿ dx = xⁿ⁺¹/(n+1). Evaluate at the upper limit and subtract the lower.', s: `Antiderivative: ${a}x³/3 ${b < 0 ? '−' : '+'} ${Math.abs(b)}x\nAt ${T}: ${sig(a * T ** 3 / 3)} ${b < 0 ? '−' : '+'} ${Math.abs(b * T)} = ${sig(v)}` }; },
          () => { const a = ri(1, 5), b = ri(-6, 6) * 2 || 4, c = ri(-10, 10); const xv = -b / (2 * a), v = c - b * b / (4 * a);
            return { p: `What is the minimum value of f(x) = ${poly([a, b, c])}?`, v, w: [c, xv, c - b * b / (2 * a)], h: 'Set f′(x) = 0 to find where the minimum is, then plug that x back into f.', s: `f′(x) = ${poly([2 * a, b])} = 0 → x = ${sig(xv)}\nf(${sig(xv)}) = ${sig(v)}` }; },
          () => { const k = ri(2, 9), T = ri(2, 6); const v = k * T * T / 3;
            return { p: `Find the average value of f(t) = ${k}t² over 0 ≤ t ≤ ${T}.`, v, w: [k * T * T / 2, k * T ** 3 / 3, k * T * T], h: 'Average = (1/T)·∫₀ᵀ f(t) dt. Do not forget to divide by the interval length.', s: `∫₀^${T} ${k}t² dt = ${k}·${T}³/3 = ${sig(k * T ** 3 / 3)}\nDivide by ${T}: ${sig(v)}` }; },
        ] },
      { id: 'de', name: 'Differential equations', ref: ['Mathematics', 'differential equations', 'characteristic equation'],
        tip: 'First-order linear: dy/dt + a·y = b has y(t) = b/a + [y(0) − b/a]·e^(−at), the same shape as every RC and RL transient. Second-order: the roots of s² + bs + c decide the response: real and distinct is overdamped, repeated is critically damped, complex is underdamped (oscillates at ω_d = √(ω₀² − α²)).',
        g: [
          () => { const a = pick([0.5, 1, 2, 4, 5, 10]); let b = ri(-10, 10) || 6, y0 = ri(-8, 8) || 2; if (y0 === b / a) y0 += 3; const at = pick([0.5, 1, 2]), t1 = at / a; const y = b / a + (y0 - b / a) * Math.exp(-at);
            return { p: `Solve dy/dt + ${a}y = ${m(b)} with y(0) = ${m(y0)}. What is y(${sig(t1)})?`, v: y, w: [b / a, y0 * Math.exp(-at), (b / a) * (1 - Math.exp(-at))], h: 'Steady state is b/a. The difference between the start and steady state decays as e^(−at).',
              s: `y(∞) = ${m(b)}/${a} = ${sig(b / a)}\ny(t) = ${sig(b / a)} + (${m(y0)} − ${sig(b / a)})e^(−${a}t)\ny(${sig(t1)}) = ${sig(y)}` }; },
          () => { const kind = pick(['Overdamped', 'Critically damped', 'Underdamped', 'Undamped (pure oscillation)']); let b, c;
            if (kind === 'Overdamped') { b = ri(4, 10); c = ri(1, Math.floor(b * b / 4) - 1); } else if (kind === 'Critically damped') { const k = ri(1, 6); b = 2 * k; c = k * k; } else if (kind === 'Underdamped') { b = ri(1, 6); c = Math.ceil(b * b / 4) + ri(1, 15); } else { b = 0; c = ri(2, 25); }
            const D = b * b - 4 * c; const roots = D > 0 ? `s = ${sig((-b + sq(D)) / 2)}, ${sig((-b - sq(D)) / 2)}` : D === 0 ? `s = ${m(-b / 2)} (repeated)` : `s = ${sig(-b / 2)} ± j${sig(sq(-D) / 2)}`;
            return { p: `The system obeys ${b ? `y″ + ${b}y′ + ${c}y` : `y″ + ${c}y`} = 0. How does it respond?`, c: kind, w: ['Overdamped', 'Critically damped', 'Underdamped', 'Undamped (pure oscillation)'].filter(x => x !== kind), h: 'Look at the discriminant b² − 4c of s² + bs + c = 0.', s: `b² − 4c = ${b * b} − ${4 * c} = ${m(D)}\n${roots}\n→ ${kind}` }; },
          () => { const w0 = pick([10, 20, 50, 100, 1000]), al = w0 * pick([0.1, 0.2, 0.3, 0.5, 0.6, 0.8]); const wd = sq(w0 * w0 - al * al);
            return { p: `The characteristic equation is s² + ${sig(2 * al)}s + ${sig(w0 * w0)} = 0. What is the damped frequency of oscillation?`, v: wd, u: 'rad/s', f: 'p', w: [w0, al, sq(w0 * w0 + al * al)], h: 'Match to s² + 2αs + ω₀². Then ω_d = √(ω₀² − α²).', s: `α = ${sig(2 * al)}/2 = ${sig(al)}, ω₀ = √${sig(w0 * w0)} = ${w0}\nω_d = √(${w0}² − ${sig(al)}²) = ${sig(wd)} rad/s` }; },
        ] },
      { id: 'linalg', name: 'Linear algebra', ref: ['Mathematics', 'determinant', 'eigenvalue'],
        tip: 'Determinants by cofactor expansion (watch the alternating signs), Cramer\'s rule for small systems (x = det Aₓ / det A), and eigenvalues from det(A − λI) = 0. For a 2×2, λ₁ + λ₂ = trace and λ₁λ₂ = determinant, a fast check. Nodal analysis is just a linear system, so practice using your calculator\'s matrix or equation solver.',
        g: [
          () => { let M, det; do { M = [0, 1, 2].map(() => [0, 1, 2].map(() => ri(-5, 5))); const [[a, b, c], [d, e, f], [g, h, i]] = M; det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g); } while (det === 0);
            const [[a, b, c], [d, e, f], [g, h, i]] = M;
            return { p: `Find the determinant of the matrix with rows [${M[0].map(m).join(', ')}], [${M[1].map(m).join(', ')}], [${M[2].map(m).join(', ')}].`, v: det, f: 'int', w: [-det, a * (e * i - f * h) + b * (d * i - f * g) + c * (d * h - e * g), a * e * i + b * f * g + c * d * h], h: 'Expand along the first row with signs + − +.',
              s: `det = ${m(a)}(${m(e)}·${m(i)} − ${m(f)}·${m(h)}) − ${m(b)}(${m(d)}·${m(i)} − ${m(f)}·${m(g)}) + ${m(c)}(${m(d)}·${m(h)} − ${m(e)}·${m(g)})\n= ${m(det)}` }; },
          () => { let a, b, c, d; const x = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), y = ri(-5, 5); do { a = ri(-6, 6); b = ri(-6, 6); c = ri(-6, 6); d = ri(-6, 6); } while (a * d - b * c === 0 || !a || !d); const e = a * x + b * y, f = c * x + d * y, D = a * d - b * c;
            return { p: `Solve ${lin([[a, 'x'], [b, 'y']])} = ${m(e)} and ${lin([[c, 'x'], [d, 'y']])} = ${m(f)}. What is x?`, v: x, f: 'int', w: [y, -x, (e * d + b * f) / D], h: 'Cramer: x = (e·d − b·f)/(a·d − b·c). Or use your calculator\'s 2×2 solver.', s: `det = ${m(a)}·${m(d)} − ${m(b)}·${m(c)} = ${m(D)}\nx = (${m(e)}·${m(d)} − ${m(b)}·${m(f)})/${m(D)} = ${m(x)}\n(y = ${m(y)})` }; },
          () => { let l1 = ri(-4, 6), l2 = ri(-4, 6); while (l2 === l1) l2 = ri(-4, 6); const a = ri(-3, 6), d = l1 + l2 - a, N = a * d - l1 * l2; let b, c; if (N === 0) { b = ri(1, 4); c = 0; } else { const divs = []; for (let k = 1; k <= Math.abs(N); k++) if (N % k === 0) divs.push(k); b = pick(divs) * pick([1, -1]); c = N / b; }
            const L = (p, q) => `λ = ${m(Math.min(p, q))} and ${m(Math.max(p, q))}`;
            return { p: `Find the eigenvalues of A = [[${m(a)}, ${m(b)}], [${m(c)}, ${m(d)}]].`, c: L(l1, l2), w: [L(a, d), L(-l1, -l2), L(l1 + l2, l1 * l2), L(l1 + 1, l2 - 1), L(l1 - 1, l2 + 1), L(l1 + 2, l2 + 2), L(a + d, a * d)], h: 'Solve det(A − λI) = λ² − (trace)λ + det = 0.', s: `trace = ${m(a + d)}, det = ${m(a * d - b * c)}\n${poly([1, -(a + d), a * d - b * c], 'λ')} = 0\n→ ${L(l1, l2)}` }; },
        ] },
      { id: 'vec', name: 'Vectors and discrete math', ref: ['Mathematics', 'vectors', 'dot product'],
        tip: 'A·B = |A||B|cos θ gives the angle between vectors; A×B is perpendicular to both (i, −j, k cofactor pattern). Discrete math shows up as counting: combinations C(n,k) = n!/[k!(n−k)!] when order does not matter, permutations when it does, and set unions |A∪B| = |A| + |B| − |A∩B|.',
        g: [
          () => { let A, B, dot, ma, mb; do { A = [ri(-5, 5), ri(-5, 5), ri(-5, 5)]; B = [ri(-5, 5), ri(-5, 5), ri(-5, 5)]; dot = A[0] * B[0] + A[1] * B[1] + A[2] * B[2]; ma = Math.hypot(...A); mb = Math.hypot(...B); } while (!ma || !mb || Math.abs(dot) === ma * mb);
            const th = deg(Math.acos(dot / (ma * mb))); const V = v => `(${v.map(m).join(', ')})`;
            return { p: `Find the angle between A = ${V(A)} and B = ${V(B)}.`, v: th, f: 'deg', w: [180 - th, Math.abs(90 - th), Math.acos(dot / (ma * mb))], h: 'cos θ = A·B / (|A||B|).', s: `A·B = ${m(dot)}, |A| = ${sig(ma)}, |B| = ${sig(mb)}\ncos θ = ${sig(dot / (ma * mb))}\nθ = ${sig(th)}°` }; },
          () => { const nz = () => pick([-4, -3, -2, -1, 1, 2, 3, 4]); const A = [nz(), nz(), nz()], B = [nz(), nz(), nz()]; const X = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const V = v => `(${v.map(m).join(', ')})`;
            if (X.every(x => x === 0)) { A[0] += 1; X[1] = A[2] * B[0] - A[0] * B[2]; X[2] = A[0] * B[1] - A[1] * B[0]; }
            return { p: `A = ${V(A)}, B = ${V(B)}. Find A × B.`, c: V(X), w: [V(X.map(x => -x)), V([X[0], -X[1], X[2]]), V([A[0] * B[0], A[1] * B[1], A[2] * B[2]]), V([-X[0], X[1], X[2]]), V([X[0], X[1], -X[2]]), V([X[1], X[0], X[2]]), V(X.map(x => 2 * x)), V(X.map(x => x + 1))], h: 'Use the determinant with i, j, k in the top row. The j term carries a minus sign.', s: `i: ${m(A[1])}·${m(B[2])} − ${m(A[2])}·${m(B[1])} = ${m(X[0])}\nj: ${m(A[2])}·${m(B[0])} − ${m(A[0])}·${m(B[2])} = ${m(X[1])}\nk: ${m(A[0])}·${m(B[1])} − ${m(A[1])}·${m(B[0])} = ${m(X[2])}` }; },
          () => { const n = ri(6, 14), k = ri(2, 5); const v = C(n, k);
            return { p: `How many different ${k}-person review teams can be chosen from ${n} engineers?`, v, f: 'int', w: [C(n, k) * fact(k), n ** k, C(n, k - 1)], h: 'Order does not matter on a team, so use combinations.', s: `C(${n},${k}) = ${n}!/(${k}!·${n - k}!) = ${v}` }; },
          () => { const a = ri(20, 60), b = ri(20, 60), ab = ri(5, Math.min(a, b) - 2);
            return { p: `In a test run, ${a} boards failed the voltage check, ${b} failed the timing check, and ${ab} failed both. How many boards failed at least one check?`, v: a + b - ab, f: 'int', w: [a + b, a + b + ab, a + b - 2 * ab], h: '|A ∪ B| = |A| + |B| − |A ∩ B|. Boards that failed both were counted twice.', s: `${a} + ${b} − ${ab} = ${a + b - ab}` }; },
        ] },
    ] });

  U({ n: 2, id: 'prob', title: 'Probability and statistics', q: '4–6', mid: 5, ch: 'Chapter 2: Probability and Statistics',
    industry: 'Tolerance stack-ups, yield, reliability and test data all come down to these few distributions.',
    skills: [
      { id: 'desc', name: 'Mean, median and spread', ref: ['Engineering Probability and Statistics', 'standard deviation', 'median'],
        tip: 'Sample standard deviation divides by n − 1; population divides by n. The FE often lists both, so read which one is asked. The median is the middle of the sorted data (average the two middle values for an even count) and resists outliers better than the mean.',
        g: [
          () => { const n = ri(5, 7), d = Array.from({ length: n }, () => ri(10, 40)); const mean = d.reduce((s, x) => s + x, 0) / n, ss = d.reduce((s, x) => s + (x - mean) ** 2, 0), s = sq(ss / (n - 1)), sp = sq(ss / n), mad = d.reduce((t, x) => t + Math.abs(x - mean), 0) / n;
            return { p: `Measured values: ${d.join(', ')}. What is the sample standard deviation?`, v: s, w: [sp, ss / (n - 1), mad], h: 'Sample: divide the sum of squared deviations by n − 1, then take the square root.', s: `mean = ${sig(mean, 4)}\nΣ(x − mean)² = ${sig(ss, 4)}\ns = √(${sig(ss, 4)}/${n - 1}) = ${sig(s)}` }; },
          () => { let d; do { d = Array.from({ length: 5 }, () => ri(5, 60)); d.push(d[ri(0, 4)]); } while (new Set(d).size < 5); const sd = d.slice().sort((a, b) => a - b), med = (sd[2] + sd[3]) / 2, mean = d.reduce((s, x) => s + x, 0) / 6; const mode = d[5];
            return { p: `Data: ${d.join(', ')}. What is the median?`, v: med, w: [mean, (d[2] + d[3]) / 2, mode], h: 'Sort first. With an even count, average the two middle values.', s: `Sorted: ${sd.join(', ')}\nMiddle two: ${sd[2]} and ${sd[3]} → median = ${sig(med)}` }; },
        ],
        cq: [
          { q: 'One measurement in a data set is a large outlier. Which statistic changes least?', a: 'The median', w: ['The mean', 'The standard deviation', 'The range'], s: 'The median depends only on the middle of the sorted data, so a single extreme value barely moves it.' },
          { q: 'When should you divide by n − 1 instead of n for the variance?', a: 'When estimating the spread of a population from a sample', w: ['When the data set is the entire population', 'Whenever n is larger than 30', 'Only for normally distributed data'], s: 'Dividing by n − 1 (Bessel\'s correction) removes the bias of estimating a population variance from a sample.' },
        ] },
      { id: 'dist', name: 'Probability distributions', ref: ['Engineering Probability and Statistics', 'binomial distribution', 'unit normal distribution'],
        tip: 'Binomial: P(X = k) = C(n,k)pᵏ(1 − p)ⁿ⁻ᵏ for k successes in n independent trials. Normal: convert to z = (x − μ)/σ and use the unit normal table; read carefully whether the table gives the left tail, the right tail, or the middle. Poisson: P(X = k) = λᵏe^(−λ)/k! for counts per interval. Series reliability multiplies; parallel redundancy is 1 − Π(1 − Rᵢ).',
        g: [
          () => { const n = ri(4, 10), k = ri(1, 3), p = pick([0.05, 0.1, 0.2, 0.25, 0.3]); const P = C(n, k) * p ** k * (1 - p) ** (n - k); let cum = 0; for (let j = 0; j <= k; j++) cum += C(n, j) * p ** j * (1 - p) ** (n - j);
            return { p: `Each resistor in a batch is defective with probability ${p}. In a sample of ${n}, what is the probability that exactly ${k} are defective?`, v: P, f: 'p', n: 3, w: [p ** k * (1 - p) ** (n - k), C(n, k) * p ** k, cum], h: 'Binomial: C(n,k)·pᵏ·(1−p)ⁿ⁻ᵏ. The C(n,k) counts which ones fail.', s: `C(${n},${k}) = ${C(n, k)}\nP = ${C(n, k)} × ${p}^${k} × ${sig(1 - p)}^${n - k} = ${sig(P)}` }; },
          () => { const mu = pick([1000, 500, 100, 50]), sd = mu * pick([0.01, 0.02, 0.05]), z = pick([0.5, 1, 1.25, 1.5, 2, 2.5]) * pick([1, -1]); const x = mu + z * sd, P = 1 - Phi(z);
            return { p: `Resistor values are normally distributed with mean ${mu} Ω and standard deviation ${sig(sd)} Ω. What fraction exceed ${sig(x, 4)} Ω?`, v: P, f: 'p', n: 3, w: [Phi(z), 2 * (1 - Phi(Math.abs(z))), Math.abs(Phi(z) - 0.5)], h: 'Compute z = (x − μ)/σ, then find the area to the right of z.', s: `z = (${sig(x, 4)} − ${mu})/${sig(sd)} = ${m(z)}\nP(Z > ${m(z)}) = 1 − Φ(${m(z)}) = ${sig(P)}` }; },
          () => { const lam = pick([0.5, 1, 2, 3, 4]), k = ri(0, 4); const P = lam ** k * Math.exp(-lam) / fact(k); let cum = 0; for (let j = 0; j <= k; j++) cum += lam ** j * Math.exp(-lam) / fact(j);
            return { p: `Packets arrive at a router at an average of ${lam} per millisecond (Poisson). What is the probability of exactly ${k} arrivals in a millisecond?`, v: P, f: 'p', n: 3, w: [lam ** k * Math.exp(-lam), k ? cum : 1 - P, 1 - P], h: 'Poisson: λᵏe^(−λ)/k!.', s: `P = ${lam}^${k}·e^(−${lam})/${k}! = ${sig(P)}` }; },
          () => { const RA = pick([0.95, 0.98, 0.99]), RB = pick([0.9, 0.95, 0.97]), RC = pick([0.8, 0.85, 0.9]); const Rs = RA * RB * (1 - (1 - RC) ** 2);
            return { p: `Unit A (reliability ${RA}) and unit B (${RB}) are in series with a redundant pair of identical C units in parallel (each ${RC}). What is the system reliability?`, v: Rs, f: 'p', n: 4, w: [RA * RB * RC * RC, RA * RB * RC, 1 - (1 - RA) * (1 - RB) * (1 - RC) ** 2], h: 'Series: multiply reliabilities. Parallel pair: 1 − (1 − R)².', s: `Parallel pair: 1 − (1 − ${RC})² = ${sig(1 - (1 - RC) ** 2, 4)}\nSystem: ${RA} × ${RB} × ${sig(1 - (1 - RC) ** 2, 4)} = ${sig(Rs, 4)}` }; },
        ] },
      { id: 'ev', name: 'Expected value', ref: ['Engineering Probability and Statistics', 'expected value'],
        tip: 'E[X] = Σ xᵢ·P(xᵢ), and Var(X) = E[X²] − (E[X])². Expected value is how engineers compare risky options: a cheaper part with a higher failure cost can lose on expected cost.',
        g: [
          () => { const xs = pickn([0, 1, 2, 3, 4, 5, 6, 8, 10], 4).sort((a, b) => a - b); let ps; do { const r = [ri(1, 8), ri(1, 8), ri(1, 8), ri(1, 8)]; const t = r.reduce((s, x) => s + x, 0); ps = r.map(x => Math.round(x / t * 20) / 20); } while (Math.abs(ps.reduce((s, x) => s + x, 0) - 1) > 1e-9 || ps.some(p => p === 0) || new Set(ps).size < 3);
            const E = xs.reduce((s, x, i) => s + x * ps[i], 0), mx = xs[ps.indexOf(Math.max(...ps))];
            return { p: `A board has X defects with P(X) as follows: ${xs.map((x, i) => `P(${x}) = ${ps[i]}`).join(', ')}. What is E[X]?`, v: E, w: [xs.reduce((s, x) => s + x, 0) / 4, mx, E + ps[0]], h: 'Multiply each value by its probability and add.', s: xs.map((x, i) => `${x}×${ps[i]}`).join(' + ') + ` = ${sig(E)}` }; },
          () => { const xs = [0, 1, 2], ps = pick([[0.5, 0.3, 0.2], [0.2, 0.5, 0.3], [0.6, 0.1, 0.3], [0.3, 0.3, 0.4]]); const E = xs.reduce((s, x, i) => s + x * ps[i], 0), E2 = xs.reduce((s, x, i) => s + x * x * ps[i], 0), V = E2 - E * E;
            return { p: `X takes 0, 1, 2 with probabilities ${ps.join(', ')}. What is Var(X)?`, v: V, w: [E2, E * E, sq(V)], h: 'Var(X) = E[X²] − (E[X])².', s: `E[X] = ${sig(E)}\nE[X²] = ${sig(E2)}\nVar = ${sig(E2)} − ${sig(E)}² = ${sig(V)}` }; },
        ] },
    ] });

  U({ n: 3, id: 'ethics', title: 'Ethics and professional practice', q: '4–6', mid: 5, ch: 'Chapter 3: Ethics and Professional Practice',
    industry: 'Licensure, sealing drawings, conflicts of interest and IP decide what you are allowed to sign and own once you work.',
    skills: [
      { id: 'codes', name: 'Codes and licensure', ref: ['Ethics and Professional Practice', 'Model Rules'],
        tip: 'The NCEES Model Rules boil down to: the public\'s safety, health and welfare come first; work only within your competence; seal only work done under your responsible charge; disclose conflicts of interest; keep client information confidential unless law requires otherwise; report violations to the licensing board. Licensure is by state boards: FE → EI/EIT, then experience + PE exam → PE.',
        cq: [
          { q: 'Your employer overrules your judgment on a design that you believe endangers public safety. What do the Model Rules require?', a: 'Notify the employer or client and other proper authority as appropriate', w: ['Follow the decision, since the employer is responsible', 'Resign without explanation', 'Post the concern publicly on social media'], s: 'If overruled when life or property is endangered, a licensee shall notify the employer or client and such other authority as may be appropriate.' },
          { q: 'A PE is asked to seal drawings prepared by an outside firm that the PE did not supervise. What should the PE do?', a: 'Refuse, because the work was not prepared under their responsible charge', w: ['Seal them after a quick review', 'Seal them if the other firm is licensed', 'Seal them if the client accepts the risk in writing'], s: 'Licensees may only seal work prepared under their direct control and personal supervision.' },
          { q: 'A supplier offers you a paid vacation if your design specifies its product. What is the correct response?', a: 'Decline the gift', w: ['Accept if the product is technically adequate', 'Accept and disclose it later', 'Accept only if the value is under $500'], s: 'Licensees shall not accept gifts or valuable consideration from suppliers in exchange for specifying their products.' },
          { q: 'You are offered payment by both the contractor and the owner on the same project. When is that acceptable?', a: 'Only if fully disclosed to and agreed by all interested parties', w: ['Never under any circumstances', 'Whenever the payments are equal', 'If the contract is under a set dollar amount'], s: 'Compensation from more than one party for the same project requires full disclosure and agreement of all parties.' },
          { q: 'You learn that another licensed engineer is falsifying test reports. What do the Model Rules expect?', a: 'Report the violation to the appropriate licensing board', w: ['Confront them privately and let it go', 'Ignore it unless you are their supervisor', 'Report only if the client is harmed'], s: 'Licensees with knowledge of a possible violation of the rules shall report it to the board.' },
          { q: 'You are asked to design a high-voltage substation, but your experience is only in digital electronics. What should you do?', a: 'Decline or bring in qualified help, since you should practice only within your competence', w: ['Accept, since your PE license covers all electrical work', 'Accept and learn as you go', 'Accept if the fee is high enough'], s: 'Licensees shall undertake assignments only when qualified by education or experience in the specific technical fields involved.' },
          { q: 'Which step normally follows passing the FE exam on the path to a PE license?', a: 'Gaining qualifying engineering experience, then passing the PE exam', w: ['Receiving a PE license immediately', 'Retaking the FE in a second discipline', 'Completing a master\'s degree'], s: 'Passing the FE earns EI/EIT status; most boards then require about four years of qualifying experience and the PE exam.' },
          { q: 'Information a client shared in confidence is requested by a competitor. When may you reveal it?', a: 'Only with the client\'s consent or when required by law', w: ['Whenever the project has ended', 'If it is older than five years', 'If the competitor pays for it'], s: 'Licensees shall not reveal facts or data obtained in a professional capacity without prior consent, except as authorized or required by law.' },
        ] },
      { id: 'ip', name: 'Intellectual property and safety', ref: ['Ethics and Professional Practice', 'intellectual property'],
        tip: 'Patents protect inventions (US utility patent: 20 years from filing). Copyright protects the expression of a work, not the idea. Trademarks protect brand names and logos and can last as long as they are used. Trade secrets last as long as they stay secret. Work done for an employer usually belongs to the employer. For safety: lockout/tagout before servicing, and NFPA 70E for arc flash.',
        cq: [
          { q: 'Which protection fits a circuit-board layout technique that your company wants to keep indefinitely without public disclosure?', a: 'Trade secret', w: ['Patent', 'Copyright', 'Trademark'], s: 'A patent requires public disclosure and expires; a trade secret lasts as long as it remains secret.' },
          { q: 'How long does a US utility patent generally last?', a: '20 years from the filing date', w: ['17 years from the issue date', 'Life of the inventor plus 70 years', 'Indefinitely while maintenance fees are paid'], s: 'Utility patents filed since 1995 run 20 years from the earliest filing date.' },
          { q: 'What does copyright protect in a piece of firmware?', a: 'The written code as expressed', w: ['The algorithm itself', 'The product name', 'The underlying hardware design'], s: 'Copyright protects expression, not ideas or methods; methods may be patentable.' },
          { q: 'Before servicing a motor control center, what is the standard practice?', a: 'De-energize, apply lockout/tagout, and verify zero energy', w: ['Work quickly with insulated gloves while energized', 'Switch off the breaker and begin', 'Ask a coworker to watch the breaker'], s: 'Lockout/tagout plus verification of the absence of voltage protects against unexpected re-energizing.' },
          { q: 'Which standard addresses electrical safety in the workplace, including arc-flash protection?', a: 'NFPA 70E', w: ['IEEE 802.3', 'ISO 9001', 'NEMA 4X'], s: 'NFPA 70E covers electrical safety work practices, including arc-flash risk assessment and PPE.' },
          { q: 'A design you created on the job, using company resources, is usually owned by whom?', a: 'Your employer', w: ['You personally', 'You and the employer equally', 'The public domain'], s: 'Work made for hire within the scope of employment generally belongs to the employer.' },
        ] },
    ] });

  U({ n: 4, id: 'econ', title: 'Engineering economics', q: '5–8', mid: 6.5, ch: 'Chapter 4: Engineering Economics',
    industry: 'Every capital project, equipment upgrade or energy-efficiency retrofit is justified with exactly these calculations.',
    skills: [
      { id: 'tvm', name: 'Time value of money', ref: ['Engineering Economics', 'factor table', 'P/A'],
        tip: 'Use the Handbook\'s factor table: F = P(F/P,i,n) = P(1+i)ⁿ; P = A(P/A,i,n) with (P/A) = [(1+i)ⁿ − 1]/[i(1+i)ⁿ]; A = F(A/F,i,n) with (A/F) = i/[(1+i)ⁿ − 1]. Effective annual rate from a nominal rate r compounded m times a year: (1 + r/m)ᵐ − 1. Draw the cash-flow diagram first.',
        g: [
          () => { const P = pick([5000, 10000, 25000, 50000]), i = pick([3, 4, 5, 6, 8, 10]), n = pick([5, 8, 10, 15, 20]); const F = P * (1 + i / 100) ** n;
            return { p: `You invest ${money(P)} at ${i}% per year, compounded annually. What is it worth after ${n} years?`, v: F, f: '$', w: [P * (1 + n * i / 100), P * (1 + i / 100) ** (n - 1), F - P], h: 'F = P(1 + i)ⁿ.', s: `F = ${money(P)} × (1.${String(i).padStart(2, '0')})^${n} = ${money(F)}` }; },
          () => { const A = pick([1000, 2000, 5000, 12000]), i = pick([4, 5, 6, 8, 10]), n = pick([5, 10, 15, 20]); const r = i / 100, PA = ((1 + r) ** n - 1) / (r * (1 + r) ** n), P = A * PA;
            return { p: `An upgrade saves ${money(A)} per year for ${n} years. At ${i}% interest, what is the present worth of the savings?`, v: P, f: '$', w: [A * n, A * n / (1 + r) ** n, A * ((1 + r) ** n - 1) / r], h: 'P = A(P/A, i, n). Look it up in the factor table or compute [(1+i)ⁿ − 1]/[i(1+i)ⁿ].', s: `(P/A, ${i}%, ${n}) = ${sig(PA, 4)}\nP = ${money(A)} × ${sig(PA, 4)} = ${money(P)}` }; },
          () => { const F = pick([20000, 50000, 100000]), i = pick([4, 5, 6, 8]), n = pick([5, 8, 10]); const r = i / 100, AF = r / ((1 + r) ** n - 1), A = F * AF;
            return { p: `How much must be deposited at the end of each year, at ${i}%, to have ${money(F)} for a transformer replacement in ${n} years?`, v: A, f: '$', w: [F / n, F * r * (1 + r) ** n / ((1 + r) ** n - 1), F / (1 + r) ** n], h: 'Sinking fund: A = F(A/F, i, n) = F·i/[(1+i)ⁿ − 1].', s: `(A/F, ${i}%, ${n}) = ${sig(AF, 4)}\nA = ${money(F)} × ${sig(AF, 4)} = ${money(A)}` }; },
          () => { const r = pick([6, 8, 10, 12, 18]), mth = pick([4, 12]); const e = ((1 + r / 100 / mth) ** mth - 1) * 100;
            return { p: `A loan carries ${r}% nominal annual interest compounded ${mth === 12 ? 'monthly' : 'quarterly'}. What is the effective annual rate?`, v: e, f: '%', w: [r, r / mth, ((1 + r / 100) ** mth - 1) * 100], h: 'i_eff = (1 + r/m)ᵐ − 1.', s: `(1 + ${r / 100}/${mth})^${mth} − 1 = ${sig(e / 100, 4)} → ${sig(e)}%` }; },
        ] },
      { id: 'decide', name: 'Comparing alternatives', ref: ['Engineering Economics', 'depreciation', 'break-even'],
        tip: 'Compare alternatives on the same basis: present worth of all costs, or annual worth. Include salvage value as a negative cost at the end (P/F). Straight-line depreciation is (cost − salvage)/n per year. Break-even quantity = fixed cost / (price − variable cost per unit).',
        g: [
          () => { const v = pick([4, 6, 8, 12]), p = v + pick([4, 6, 10, 15]), N = pick([500, 800, 1200, 2500]), F = N * (p - v);
            return { p: `A product line has fixed costs of ${money(F)}, a variable cost of ${money(v)} per unit, and sells for ${money(p)} per unit. What is the break-even quantity?`, v: N, f: 'int', w: [F / p, F / v, F / (p + v)], h: 'Each unit contributes (price − variable cost) toward fixed costs.', s: `N = ${money(F)}/(${money(p)} − ${money(v)}) = ${N.toLocaleString('en-US')} units` }; },
          () => { const B = pick([50000, 80000, 120000]), S = pick([5000, 10000, 20000]), n = pick([5, 8, 10]), k = ri(2, n - 1); const BV = B - k * (B - S) / n;
            return { p: `Test equipment costs ${money(B)}, has a ${n}-year life and a ${money(S)} salvage value. What is its straight-line book value after ${k} years?`, v: BV, f: '$', w: [B - k * B / n, (B - S) / n, B - (k + 1) * (B - S) / n], h: 'Annual depreciation = (cost − salvage)/life.', s: `D = (${money(B)} − ${money(S)})/${n} = ${money((B - S) / n)} per year\nBV = ${money(B)} − ${k} × ${money((B - S) / n)} = ${money(BV)}` }; },
          () => { const I = pick([40000, 60000, 90000]), A = pick([3000, 5000, 8000]), S = pick([5000, 10000]), i = pick([5, 6, 8, 10]), n = pick([8, 10, 12]); const r = i / 100, PA = ((1 + r) ** n - 1) / (r * (1 + r) ** n), PF = 1 / (1 + r) ** n, PW = I + A * PA - S * PF;
            return { p: `A motor costs ${money(I)} now, ${money(A)} per year to maintain for ${n} years, and sells for ${money(S)} at the end. At ${i}%, what is the present worth of its costs?`, v: PW, f: '$', w: [I + A * n - S, I + A * PA, I + A * PA + S * PF], h: 'PW = first cost + A(P/A) − salvage(P/F). Salvage reduces cost.', s: `(P/A) = ${sig(PA, 4)}, (P/F) = ${sig(PF, 4)}\nPW = ${money(I)} + ${money(A)}×${sig(PA, 4)} − ${money(S)}×${sig(PF, 4)} = ${money(PW)}` }; },
        ] },
    ] });

  U({ n: 5, id: 'mat', title: 'Properties of electrical materials', q: '4–6', mid: 5, ch: 'Chapter 5: Properties of Electrical Materials',
    industry: 'Wire sizing, PCB trace heating, semiconductor doping and capacitor selection all start from material properties.',
    skills: [
      { id: 'cond', name: 'Conductors and resistance', ref: ['Electrical and Computer Engineering', 'resistivity', 'temperature coefficient'],
        tip: 'R = ρL/A, with A = πd²/4 for a round wire. Copper ρ ≈ 1.72 × 10⁻⁸ Ω·m, aluminum ≈ 2.82 × 10⁻⁸ Ω·m. Metals get more resistive when hot: R₂ = R₁[1 + α(T₂ − T₁)], α_Cu ≈ 0.00393 /°C. Halving a wire\'s diameter quadruples its resistance.',
        g: [
          () => { const mat = pick([['copper', 1.72e-8], ['aluminum', 2.82e-8]]), L = pick([10, 25, 50, 100, 250]), d = pick([0.5, 0.8, 1, 1.6, 2, 2.5]); const A = PI * (d * 1e-3) ** 2 / 4, Rr = mat[1] * L / A, other = (mat[0] === 'copper' ? 2.82e-8 : 1.72e-8) * L / A;
            return { p: `What is the resistance of ${L} m of ${mat[0]} wire (ρ = ${sig(mat[1])} Ω·m) with a diameter of ${d} mm?`, v: Rr, u: 'Ω', w: [Rr / 4, Rr * 2, other], h: 'A = πd²/4, and convert mm to m before squaring.', s: `A = π(${d}×10⁻³)²/4 = ${sig(A)} m²\nR = ${sig(mat[1])} × ${L}/${sig(A)} = ${si(Rr, 'Ω')}` }; },
          () => { const R1 = pick([10, 25, 50, 100, 120]), T2 = pick([50, 75, 100, 150]), a = 0.00393; const R2 = R1 * (1 + a * (T2 - 20));
            return { p: `A copper winding measures ${R1} Ω at 20 °C. What is its resistance at ${T2} °C? (α = 0.00393 /°C)`, v: R2, u: 'Ω', w: [R1 * a * (T2 - 20), R1 * (1 + a * T2), R1 * (1 - a * (T2 - 20))], h: 'R₂ = R₁[1 + α(T₂ − T₁)].', s: `R₂ = ${R1}[1 + 0.00393(${T2} − 20)] = ${sig(R2)} Ω` }; },
          () => { const R1 = pick([2, 5, 10, 20]), kL = pick([2, 3, 0.5]), kd = pick([2, 0.5, 1.5]); const R2 = R1 * kL / kd ** 2;
            return { p: `A wire has ${R1} Ω. A second wire of the same metal is ${kL}× as long with ${kd}× the diameter. What is its resistance?`, v: R2, u: 'Ω', w: [R1 * kL / kd, R1 * kL * kd * kd, R1 * kd * kd / kL], h: 'R ∝ L/A and A ∝ d².', s: `R₂ = ${R1} × ${kL}/${kd}² = ${sig(R2)} Ω` }; },
        ] },
      { id: 'semi', name: 'Semiconductors', ref: ['Electrical and Computer Engineering', 'semiconductor', 'mobility'],
        tip: 'Donors (P, As, Sb from group V) make n-type; acceptors (B, Ga from group III) make p-type. With donor doping N_D ≫ nᵢ: n ≈ N_D and p = nᵢ²/N_D (mass-action law). Conductivity σ = q(nμₙ + pμₚ) and ρ = 1/σ. Raising temperature increases intrinsic carriers, so a semiconductor\'s resistance falls while a metal\'s rises.',
        g: [
          () => { const Nd = pick([1e14, 1e15, 5e15, 1e16, 1e17]), ni = 1e10, p = ni * ni / Nd;
            return { p: `Silicon is doped with N_D = ${FE.h.fixm(FE.h.sci(Nd, 2))} cm⁻³ donors. Using nᵢ = 1.0 × 10¹⁰ cm⁻³, what is the hole concentration?`, v: p, f: 'sci', u: 'cm⁻³', w: [ni / Nd * 1e10, ni, Nd / ni], h: 'Mass-action law: n·p = nᵢ². Electrons ≈ N_D.', s: `n ≈ N_D = ${FE.h.sci(Nd, 2)}\np = nᵢ²/n = 10²⁰/${FE.h.sci(Nd, 2)} = ${FE.h.sci(p)} cm⁻³` }; },
          () => { const Nd = pick([1e14, 1e15, 1e16]), q = 1.602e-19, mn = 1350, mp = 480; const rho = 1 / (q * Nd * mn);
            return { p: `n-type silicon has N_D = ${FE.h.sci(Nd, 1)} cm⁻³, μₙ = 1350 cm²/V·s and μₚ = 480 cm²/V·s. What is its resistivity?`, v: rho, f: 'p', u: 'Ω·cm', w: [1 / (q * Nd * mp), q * Nd * mn, 1 / (q * Nd * (mn + mp))], h: 'σ ≈ q·n·μₙ for n-type (holes are negligible), and ρ = 1/σ.', s: `σ = 1.602×10⁻¹⁹ × ${FE.h.sci(Nd, 1)} × 1350 = ${sig(q * Nd * mn)} S/cm\nρ = 1/σ = ${sig(rho)} Ω·cm` }; },
        ],
        cq: [
          { q: 'Which dopant makes silicon n-type?', a: 'Phosphorus', w: ['Boron', 'Gallium', 'Aluminum'], s: 'Phosphorus (group V) has five valence electrons and donates the extra one.' },
          { q: 'As temperature rises, what happens to the resistance of intrinsic silicon?', a: 'It decreases', w: ['It increases', 'It stays constant', 'It drops to zero at 100 °C'], s: 'More electron-hole pairs are thermally generated, so conductivity rises.' },
          { q: 'Roughly what is the band gap of silicon at room temperature?', a: '1.1 eV', w: ['0.67 eV', '3.4 eV', '5.5 eV'], s: 'Si ≈ 1.12 eV; Ge ≈ 0.67 eV; GaN ≈ 3.4 eV.' },
        ] },
      { id: 'diel', name: 'Dielectrics and thermal', ref: ['Electrical and Computer Engineering', 'capacitance', 'permittivity'],
        tip: 'Parallel-plate capacitance C = ε₀εᵣA/d with ε₀ = 8.854 × 10⁻¹² F/m; stored energy W = ½CV². Thermal design uses an Ohm\'s-law analogy: temperature rise = power × thermal resistance (°C/W), so T_j = T_a + P·θ_JA.',
        g: [
          () => { const er = pick([1, 2.2, 4, 4.5, 10]), A = pick([1, 2, 5, 10, 25]), d = pick([0.1, 0.2, 0.5, 1]); const Cc = 8.854e-12 * er * A * 1e-4 / (d * 1e-3);
            return { p: `A parallel-plate capacitor has ${A} cm² plates, ${d} mm apart, with a dielectric of εᵣ = ${er}. What is its capacitance?`, v: Cc, u: 'F', w: [er === 1 ? Cc * 2.2 : Cc / er, Cc * 10, 8.854e-12 * er * d * 1e-3 / (A * 1e-4)], h: 'C = ε₀εᵣA/d. Convert cm² to m² (×10⁻⁴) and mm to m (×10⁻³).', s: `C = 8.854×10⁻¹² × ${er} × ${A}×10⁻⁴ / ${d}×10⁻³ = ${si(Cc, 'F')}` }; },
          () => { const Cu = pick([10, 47, 100, 470, 1000, 2200]), V = pick([5, 12, 25, 50, 100]); const W = 0.5 * Cu * 1e-6 * V * V;
            return { p: `How much energy is stored in a ${Cu} μF capacitor charged to ${V} V?`, v: W, u: 'J', w: [Cu * 1e-6 * V * V, 0.5 * Cu * 1e-6 * V, Cu * 1e-6 * V], h: 'W = ½CV².', s: `W = ½ × ${Cu}×10⁻⁶ × ${V}² = ${si(W, 'J')}` }; },
          () => { const I = pick([1, 2, 3, 5]), Rr = pick([0.5, 1, 2, 4]), th = pick([10, 20, 35, 50]), Ta = pick([25, 40]); const P = I * I * Rr, Tj = Ta + P * th;
            return { p: `A power resistor of ${Rr} Ω carries ${I} A. Its thermal resistance to ambient is ${th} °C/W and ambient is ${Ta} °C. What is its temperature?`, v: Tj, u: '°C', f: 'p', w: [P * th, Ta + P / th, Ta + I * Rr * th], h: 'P = I²R, then ΔT = P·θ, and add the ambient temperature.', s: `P = ${I}² × ${Rr} = ${sig(P)} W\nΔT = ${sig(P)} × ${th} = ${sig(P * th)} °C\nT = ${Ta} + ${sig(P * th)} = ${sig(Tj)} °C` }; },
        ] },
    ] });
})(FE);
