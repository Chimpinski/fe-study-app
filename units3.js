/* Units 10–13: Power systems, Electromagnetics, Control systems, Communications */
'use strict';
(function (FE) {
  const { ri, pick, sig, si, deg, rad, sq, lg, ln, PI, cx, m } = FE.h;
  const U = o => FE.units.push(o);
  const ohm = x => si(x, 'Ω');
  const V = x => si(x, 'V');
  const S3 = sq(3), mu0 = 4 * PI * 1e-7, k = 8.99e9, c0 = 3e8;

  U({ n: 10, id: 'power', title: 'Power systems', q: '8–12', mid: 10, ch: 'Chapter 10: Power Systems',
    industry: 'Power factor, three-phase loads, transformers and motors are the bread and butter of utility, industrial and building work.',
    skills: [
      { id: 'cpow', name: 'Complex power and power factor', ref: ['Electrical and Computer Engineering', 'complex power', 'power factor'],
        tip: 'S = V·I* = P + jQ, |S| = V_rms·I_rms, pf = P/|S| = cos θ. For a load Z = R + jX at voltage V: P = V²R/|Z|², Q = V²X/|Z|². Correct a lagging load with a shunt capacitor supplying Q_C = P(tan θ₁ − tan θ₂), and size it with C = Q_C/(ωV²).',
        g: [
          () => { const Vv = pick([120, 240, 480]), Rr = pick([3, 4, 6, 8, 10, 12]), X = pick([2, 4, 5, 6, 8, 9]); const Z2 = Rr * Rr + X * X, P = Vv * Vv * Rr / Z2, Q = Vv * Vv * X / Z2; const ask = ri(0, 1);
            return ask ? { p: `A ${Vv} V rms source feeds a load Z = ${Rr} + j${X} Ω. What real power does the load absorb?`, v: P, u: 'W', w: [Vv * Vv / Rr, Vv * Vv / sq(Z2), Vv * Vv * Rr / (Rr + X) ** 2], h: 'I = V/|Z|, then P = I²R.', s: `|Z| = ${sig(sq(Z2))} Ω, I = ${sig(Vv / sq(Z2))} A\nP = I²R = ${si(P, 'W')}` }
              : { p: `A ${Vv} V rms source feeds a load Z = ${Rr} + j${X} Ω. What reactive power does the load absorb?`, v: Q, u: 'var', w: [Vv * Vv / X, Vv * Vv / sq(Z2), Vv * Vv * X / (Rr + X) ** 2], h: 'I = V/|Z|, then Q = I²X.', s: `|Z| = ${sig(sq(Z2))} Ω, I = ${sig(Vv / sq(Z2))} A\nQ = I²X = ${si(Q, 'var')}` }; },
          () => { const P = pick([50, 100, 150, 250]) * 1e3, pf1 = pick([0.6, 0.7, 0.75, 0.8]), pf2 = pick([0.9, 0.95, 0.98]); const t1 = Math.tan(Math.acos(pf1)), t2 = Math.tan(Math.acos(pf2)), Qc = P * (t1 - t2);
            return { p: `A ${si(P, 'W')} load runs at ${pf1} power factor lagging. How much capacitive reactive power raises the pf to ${pf2} lagging?`, v: Qc, u: 'var', w: [P * t1, P * (Math.sin(Math.acos(pf1)) - Math.sin(Math.acos(pf2))), P * (t1 + t2)], h: 'P stays the same. Q_C = P(tan θ₁ − tan θ₂).', s: `θ₁ = ${sig(deg(Math.acos(pf1)))}°, tan = ${sig(t1)}\nθ₂ = ${sig(deg(Math.acos(pf2)))}°, tan = ${sig(t2)}\nQ_C = ${si(P, 'W')} × ${sig(t1 - t2, 4)} = ${si(Qc, 'var')}` }; },
          () => { const Qc = pick([10, 25, 50, 100]) * 1e3, Vv = pick([240, 480, 4160]), f = 60; const Cc = Qc / (2 * PI * f * Vv * Vv);
            return { p: `What capacitance supplies ${si(Qc, 'var')} at ${Vv} V rms, 60 Hz (single-phase)?`, v: Cc, u: 'F', w: [Cc / 2, Qc / (f * Vv * Vv), Qc / (2 * PI * f * Vv)], h: 'Q_C = V²/X_C = V²ωC, so C = Q_C/(ωV²).', s: `C = ${si(Qc, 'var')}/(377 × ${Vv}²) = ${si(Cc, 'F')}` }; },
          () => { const P = pick([2, 5, 10, 20]) * 1e3, Vv = pick([120, 240, 480]), pf = pick([0.7, 0.8, 0.85, 0.9]); const I = P / (Vv * pf);
            return { p: `A single-phase ${si(P, 'W')} motor runs at ${Vv} V with ${pf} power factor. What line current does it draw?`, v: I, u: 'A', w: [P / Vv, P * pf / Vv, P / (S3 * Vv * pf)], h: '|S| = P/pf, then I = |S|/V.', s: `S = ${si(P / pf, 'VA')}\nI = ${si(P / pf, 'VA')}/${Vv} = ${si(I, 'A')}` }; },
        ] },
      { id: 'three', name: 'Three-phase circuits', ref: ['Electrical and Computer Engineering', 'three-phase', 'line-to-line'],
        tip: 'Wye: V_L = √3·V_phase, I_L = I_phase. Delta: V_L = V_phase, I_L = √3·I_phase. Total balanced power P = √3·V_L·I_L·pf = 3·V_ph·I_ph·pf. A delta load of Z_Δ is equivalent to a wye of Z_Δ/3. Work one phase, then multiply by 3.',
        g: [
          () => { const VL = pick([208, 480, 4160]), Rr = pick([4, 6, 8, 12]), X = pick([3, 4, 6, 8]); const Z = Math.hypot(Rr, X), I = VL / S3 / Z, P = 3 * I * I * Rr;
            return { p: `A balanced wye load of ${Rr} + j${X} Ω per phase is fed at ${VL} V line-to-line. What is the total real power?`, v: P, u: 'W', w: [3 * (VL / Z) ** 2 * Rr, I * I * Rr, S3 * VL * I], h: 'V_phase = V_L/√3. Find I per phase, then P = 3I²R.', s: `V_ph = ${sig(VL / S3)} V, |Z| = ${sig(Z)} Ω\nI = ${sig(I)} A\nP = 3 × ${sig(I)}² × ${Rr} = ${si(P, 'W')}` }; },
          () => { const VL = pick([208, 240, 480]), Z = pick([10, 15, 20, 24, 30]); const Iph = VL / Z, IL = S3 * Iph;
            return { p: `A balanced delta load has |Z| = ${Z} Ω per phase on a ${VL} V line-to-line system. What is the line current?`, v: IL, u: 'A', w: [Iph, Iph / S3, 3 * Iph], h: 'In delta each phase sees the full line voltage, and I_L = √3·I_phase.', s: `I_ph = ${VL}/${Z} = ${sig(Iph)} A\nI_L = √3 × ${sig(Iph)} = ${sig(IL)} A` }; },
          () => { const P = pick([25, 50, 100, 200]) * 1e3, VL = pick([208, 480, 4160]), pf = pick([0.8, 0.85, 0.9]); const IL = P / (S3 * VL * pf);
            return { p: `A balanced three-phase load draws ${si(P, 'W')} at ${pf} pf from a ${VL} V line-to-line supply. What is the line current?`, v: IL, u: 'A', w: [P / (VL * pf), P / (3 * VL * pf), P / (S3 * VL)], h: 'P = √3·V_L·I_L·pf.', s: `I_L = ${si(P, 'W')}/(√3 × ${VL} × ${pf}) = ${si(IL, 'A')}` }; },
          () => { const ZD = pick([12, 15, 30, 45, 60]);
            return { p: `A balanced delta load has ${ZD} Ω per phase. What per-phase wye impedance is equivalent?`, v: ZD / 3, u: 'Ω', w: [3 * ZD, ZD / S3, ZD], h: 'Balanced: Z_Y = Z_Δ/3.', s: `Z_Y = ${ZD}/3 = ${ohm(ZD / 3)}` }; },
        ] },
      { id: 'xfmr', name: 'Transformers', ref: ['Electrical and Computer Engineering', 'transformer', 'turns ratio'],
        tip: 'Ideal transformer with a = N₁/N₂: V₂ = V₁/a, I₂ = a·I₁, and an impedance moved to the primary side is multiplied by a². Rated current = S_rated/V (single-phase). Efficiency at a fraction x of full load: copper loss scales as x², core loss stays constant.',
        g: [
          () => { const a = pick([2, 4, 5, 10]), V1 = pick([240, 480, 2400]), ZL = pick([4, 8, 10, 16, 20]); const V2 = V1 / a, I2 = V2 / ZL, I1 = I2 / a;
            return { p: `An ideal ${a}:1 step-down transformer has ${V1} V on its primary and a ${ZL} Ω load on its secondary. What is the primary current?`, v: I1, u: 'A', w: [I2, I2 * a, V1 / ZL], h: 'V₂ = V₁/a, I₂ = V₂/Z_L, and I₁ = I₂/a.', s: `V₂ = ${sig(V2)} V, I₂ = ${sig(I2)} A\nI₁ = ${sig(I2)}/${a} = ${si(I1, 'A')}` }; },
          () => { const a = pick([2, 3, 5, 10]), ZL = pick([4, 8, 16, 50]);
            return { p: `A ${ZL} Ω load sits on the secondary of an ideal transformer with N₁:N₂ = ${a}:1. What impedance does the primary source see?`, v: a * a * ZL, u: 'Ω', w: [a * ZL, ZL / (a * a), ZL / a], h: 'Referred to the primary: Z′ = a²·Z_L.', s: `Z′ = ${a}² × ${ZL} = ${ohm(a * a * ZL)}` }; },
          () => { const S = pick([10, 25, 50, 75, 100]) * 1e3, Vv = pick([120, 240, 480]);
            return { p: `What is the rated secondary current of a ${si(S, 'VA')}, single-phase transformer with a ${Vv} V secondary?`, v: S / Vv, u: 'A', w: [S / (S3 * Vv), S / (0.8 * Vv), S3 * S / Vv], h: 'I = S/V for single-phase.', s: `I = ${si(S, 'VA')}/${Vv} = ${si(S / Vv, 'A')}` }; },
          () => { const S = pick([50, 100, 250]) * 1e3, pf = pick([0.8, 0.9, 1]), x = pick([0.5, 0.75]), Pc = S * pick([0.004, 0.005, 0.006]), Pcu = S * pick([0.01, 0.012, 0.015]); const Po = x * S * pf, L = Pc + x * x * Pcu, eta = 100 * Po / (Po + L);
            return { p: `A ${si(S, 'VA')} transformer has ${si(Pc, 'W')} core loss and ${si(Pcu, 'W')} full-load copper loss. What is its efficiency at ${x * 100}% load, ${pf} pf?`, v: eta, f: '%', n: 4, w: [100 * Po / (Po + Pc + x * Pcu), 100 * Po / (Po + Pc + Pcu), 100 * (Po - L) / Po - 0.3], h: 'Copper loss scales with the square of the load fraction; core loss does not.', s: `P_out = ${x} × ${si(S, 'VA')} × ${pf} = ${si(Po, 'W')}\nLosses = ${si(Pc, 'W')} + ${x}² × ${si(Pcu, 'W')} = ${si(L, 'W')}\nη = ${sig(eta, 4)}%` }; },
        ] },
      { id: 'mach', name: 'Motors and generators', ref: ['Electrical and Computer Engineering', 'synchronous speed', 'slip'],
        tip: 'Synchronous speed n_s = 120f/P (P = number of poles, not pole pairs). Induction motor slip s = (n_s − n)/n_s, and rotor current frequency is s·f. Torque T = P/ω with ω = 2πn/60. DC motor: E_a = V_t − I_a·R_a, and at constant field the speed is proportional to E_a.',
        g: [
          () => { const f = pick([50, 60]), P = pick([2, 4, 6, 8]), s = pick([0.02, 0.03, 0.04, 0.05]); const ns = 120 * f / P, n = ns * (1 - s);
            return { p: `A ${P}-pole, ${f} Hz induction motor runs at ${s * 100}% slip. What is the rotor speed?`, v: n, u: 'rpm', f: 'p', n: 4, w: [ns, ns * (1 + s), 60 * f / P * (1 - s)], h: 'n_s = 120f/P, then n = n_s(1 − s).', s: `n_s = 120 × ${f}/${P} = ${ns} rpm\nn = ${ns} × ${1 - s} = ${sig(n, 4)} rpm` }; },
          () => { const f = pick([50, 60]), P = pick([4, 6]), n = pick([0.96, 0.97, 0.95]) * 120 * f / P; const ns = 120 * f / P, s = (ns - n) / ns;
            return { p: `A ${P}-pole, ${f} Hz induction motor turns at ${sig(n, 4)} rpm. What is the frequency of the rotor currents?`, v: s * f, u: 'Hz', f: 'p', w: [f, (1 - s) * f, s * ns / 60 * 2], h: 'Rotor frequency = slip × supply frequency.', s: `n_s = ${ns} rpm, s = (${ns} − ${sig(n, 4)})/${ns} = ${sig(s)}\nf_r = ${sig(s)} × ${f} = ${sig(s * f)} Hz` }; },
          () => { const Vt = pick([120, 240, 250]), Ra = pick([0.2, 0.25, 0.5]), Ia1 = pick([20, 30, 40]), Ia2 = Ia1 + pick([10, 20, 30]), n1 = pick([1200, 1500, 1750]); const E1 = Vt - Ia1 * Ra, E2 = Vt - Ia2 * Ra, n2 = n1 * E2 / E1;
            return { p: `A shunt DC motor (V_t = ${Vt} V, R_a = ${Ra} Ω) runs at ${n1} rpm drawing I_a = ${Ia1} A. The load increases until I_a = ${Ia2} A. With constant field, what is the new speed?`, v: n2, u: 'rpm', f: 'p', n: 4, w: [n1, n1 * Ia1 / Ia2, n1 * Vt / E1], h: 'E_a = V_t − I_a·R_a, and speed ∝ E_a at constant flux.', s: `E₁ = ${Vt} − ${Ia1}×${Ra} = ${sig(E1, 4)} V\nE₂ = ${Vt} − ${Ia2}×${Ra} = ${sig(E2, 4)} V\nn₂ = ${n1} × ${sig(E2, 4)}/${sig(E1, 4)} = ${sig(n2, 4)} rpm` }; },
          () => { const P = pick([1, 5, 10, 20]) * 1e3, n = pick([900, 1175, 1750, 3500]); const T = P / (2 * PI * n / 60);
            return { p: `A motor delivers ${si(P, 'W')} of shaft power at ${n} rpm. What is the shaft torque?`, v: T, u: 'N·m', f: 'p', w: [P / n, P / (2 * PI * n), 60 * P / n], h: 'T = P/ω, and ω = 2πn/60 rad/s.', s: `ω = 2π × ${n}/60 = ${sig(2 * PI * n / 60)} rad/s\nT = ${P}/${sig(2 * PI * n / 60)} = ${sig(T)} N·m` }; },
        ] },
      { id: 'trans', name: 'Transmission and per-unit', ref: ['Electrical and Computer Engineering', 'voltage regulation', 'per-unit'],
        tip: 'Voltage regulation = (V_no-load − V_full-load)/V_full-load × 100%. Per-unit: Z_pu,new = Z_pu,old·(V_old/V_new)²·(S_new/S_old). For a short line, V_s = V_r + I·(R + jX), with I lagging V_r by the power-factor angle. A single-phase two-wire run has two conductors carrying the current.',
        g: [
          () => { const Vfl = pick([120, 240, 480]), Vnl = Vfl * pick([1.02, 1.03, 1.05, 1.08]); const VR = (Vnl - Vfl) / Vfl * 100;
            return { p: `A feeder measures ${sig(Vnl, 4)} V at no load and ${Vfl} V at full load. What is the voltage regulation?`, v: VR, f: '%', w: [(Vnl - Vfl) / Vnl * 100, Vnl / Vfl * 100, Vnl - Vfl], h: 'VR = (V_NL − V_FL)/V_FL × 100%.', s: `VR = (${sig(Vnl, 4)} − ${Vfl})/${Vfl} = ${sig(VR)}%` }; },
          () => { const Zo = pick([0.05, 0.08, 0.1, 0.12]), So = pick([10, 25, 50]) * 1e6, Sn = pick([100, 200]) * 1e6, Vo = pick([13.8, 13.2]) * 1e3, Vn = pick([13.8, 13.2]) * 1e3; const Zn = Zo * (Vo / Vn) ** 2 * (Sn / So);
            return { p: `A generator is rated ${si(So, 'VA')}, ${si(Vo, 'V')} with X = ${Zo} pu. What is X on a ${si(Sn, 'VA')}, ${si(Vn, 'V')} system base?`, v: Zn, f: 'p', u: 'pu', n: 3, w: [Zo * (Vn / Vo) ** 2 * (Sn / So), Zo * (Vo / Vn) ** 2 * (So / Sn), Zo * Sn / So, Zo * So / Sn], h: 'Z_new = Z_old·(V_old/V_new)²·(S_new/S_old).', s: `Z = ${Zo} × (${sig(Vo / 1e3)}/${sig(Vn / 1e3)})² × (${sig(Sn / 1e6)}/${sig(So / 1e6)}) = ${sig(Zn)} pu` }; },
          () => { const Vr = pick([240, 480]), I = pick([20, 40, 60]), pf = pick([0.8, 0.85, 0.9]), Rr = pick([0.1, 0.2, 0.3]), X = pick([0.2, 0.4, 0.5]); const th = Math.acos(pf), Ir = I * pf, Ii = -I * Math.sin(th); const re = Vr + Ir * Rr - Ii * X, im = Ir * X + Ii * Rr, Vs = Math.hypot(re, im);
            return { p: `A short line (R = ${Rr} Ω, X = ${X} Ω) delivers ${I} A at ${pf} pf lagging with ${Vr} V at the receiving end (single-phase equivalent). What is the sending-end voltage magnitude?`, v: Vs, u: 'V', n: 4, w: [Vr + I * Math.hypot(Rr, X), Vr + I * Rr, Vr - I * (Rr * pf + X * Math.sin(th))], h: 'V_s = V_r∠0° + I∠−θ·(R + jX). Work in rectangular form.', s: `I = ${I}∠−${sig(deg(th))}° = ${cx(Ir, Ii)} A\nI·Z = ${cx(Ir * Rr - Ii * X, Ir * X + Ii * Rr)}\nV_s = ${cx(re, im)} → |V_s| = ${sig(Vs, 4)} V` }; },
          () => { const I = pick([20, 40, 60]), r = pick([0.2, 0.3, 0.5]), L = pick([0.2, 0.5, 1]); const Rc = r * L, P = I * I * 2 * Rc;
            return { p: `A single-phase two-wire line is ${L} km long. Each conductor has ${r} Ω/km and carries ${I} A. What is the total I²R line loss?`, v: P, u: 'W', w: [I * I * Rc, 2 * I * Rc, I * I * Rc / 2], h: 'Current goes out on one wire and back on the other, so both conductors heat.', s: `R per conductor = ${sig(Rc)} Ω\nP = ${I}² × 2 × ${sig(Rc)} = ${si(P, 'W')}` }; },
        ] },
    ] });

  U({ n: 11, id: 'em', title: 'Electromagnetics', q: '4–6', mid: 5, ch: 'Chapter 11: Electromagnetics',
    industry: 'Signal integrity, EMI, antennas and anything above a few hundred MHz relies on these field and transmission-line ideas.',
    skills: [
      { id: 'estat', name: 'Electrostatics', ref: ['Electrical and Computer Engineering', 'electrostatics', 'Coulomb'],
        tip: 'Coulomb\'s law: F = kq₁q₂/r² with k = 1/(4πε₀) ≈ 8.99 × 10⁹ N·m²/C². A point charge makes E = kq/r² pointing away from positive charge. Fields add as vectors. Between parallel plates E = V/d. Convert cm and μC to SI before plugging in.',
        g: [
          () => { const q1 = pick([1, 2, 5, 10]) * 1e-6, q2 = pick([1, 3, 4, 8]) * 1e-6, r = pick([5, 10, 20, 50]) * 1e-2; const F = k * q1 * q2 / (r * r);
            return { p: `Two point charges of ${si(q1, 'C')} and ${si(q2, 'C')} are ${si(r, 'm')} apart in air. What is the force between them?`, v: F, u: 'N', w: [k * q1 * q2 / r, k * q1 * q2 / (2 * r) ** 2, k * q1 * q2 / (r * r) / 4 / PI], h: 'F = kq₁q₂/r² with r in meters.', s: `F = 8.99×10⁹ × ${si(q1, 'C')} × ${si(q2, 'C')}/(${sig(r)} m)² = ${si(F, 'N')}` }; },
          () => { const q1 = pick([2, 4, 6]) * 1e-9, q2 = pick([1, 3, 5]) * 1e-9 * pick([1, -1]), d = pick([0.1, 0.2, 0.4]); const r = d / 2, E = Math.abs(k * (q1 - q2) / (r * r));
            return { p: `Charges of ${si(q1, 'C')} and ${si(q2, 'C')} sit ${si(d, 'm')} apart. What is the electric field magnitude at the midpoint?`, v: E, u: 'V/m', w: [Math.abs(k * (q1 + q2) / (r * r)), Math.abs(k * (q1 - q2) / (d * d)), k * q1 / (r * r)], h: 'Each charge\'s field points away from it if positive. At the midpoint, fields from like charges oppose.', s: `Each is ${si(r, 'm')} away\nE = k|q₁ − q₂|/r² (vectors along the line) = ${si(E, 'V/m')}` }; },
          () => { const Vv = pick([10, 50, 100, 500]), d = pick([0.5, 1, 2, 5]) * 1e-3; const E = Vv / d;
            return { p: `${Vv} V is applied across parallel plates ${si(d, 'm')} apart. What is the field between them?`, v: E, u: 'V/m', w: [Vv * d, Vv / (d * 1e3), Vv / (2 * d)], h: 'Uniform field: E = V/d, with d in meters.', s: `E = ${Vv}/${sig(d)} = ${si(E, 'V/m')}` }; },
        ] },
      { id: 'mstat', name: 'Magnetics and induction', ref: ['Electrical and Computer Engineering', 'magnetic field', 'Faraday'],
        tip: 'Long straight wire: B = μ₀I/(2πr), μ₀ = 4π × 10⁻⁷ H/m. Parallel wires: F/L = μ₀I₁I₂/(2πd), attracting when the currents flow the same way. Solenoid: B = μ₀μᵣNI/L. Faraday: emf = −N·dΦ/dt; a conductor moving through a field gives emf = BLv.',
        g: [
          () => { const I = pick([1, 5, 10, 50, 100]), r = pick([1, 2, 5, 10, 50]) * 1e-2; const B = mu0 * I / (2 * PI * r);
            return { p: `What is the magnetic flux density ${si(r, 'm')} from a long straight wire carrying ${I} A?`, v: B, u: 'T', w: [mu0 * I / (4 * PI * r), mu0 * I / r, mu0 * I / (2 * PI * r * r)], h: 'B = μ₀I/(2πr).', s: `B = 4π×10⁻⁷ × ${I}/(2π × ${sig(r)}) = ${si(B, 'T')}` }; },
          () => { const I1 = pick([10, 20, 50]), I2 = pick([5, 10, 30]), d = pick([1, 2, 5, 10]) * 1e-2, same = ri(0, 1); const F = mu0 * I1 * I2 / (2 * PI * d); const tag = x => `${si(x, 'N/m')}, ${same ? 'attractive' : 'repulsive'}`, tagx = x => `${si(x, 'N/m')}, ${same ? 'repulsive' : 'attractive'}`;
            return { p: `Two long parallel wires ${si(d, 'm')} apart carry ${I1} A and ${I2} A in ${same ? 'the same direction' : 'opposite directions'}. What is the force per meter?`, c: tag(F), w: [tagx(F), tag(F / 2), tag(F * 2 * PI), tagx(F * 2)], h: 'F/L = μ₀I₁I₂/(2πd). Parallel currents attract; antiparallel repel.', s: `F/L = 4π×10⁻⁷ × ${I1} × ${I2}/(2π × ${sig(d)}) = ${si(F, 'N/m')}\n${same ? 'Same direction → attract' : 'Opposite → repel'}` }; },
          () => { const N = pick([100, 200, 500, 1000]), I = pick([0.5, 1, 2]), L = pick([0.1, 0.2, 0.5]), mr = pick([1, 100, 500]); const B = mu0 * mr * N * I / L;
            return { p: `A solenoid ${L} m long has ${N} turns carrying ${I} A, wound on a core with μᵣ = ${mr}. What is B inside?`, v: B, u: 'T', w: [mr === 1 ? mu0 * N * I / L * 2 : mu0 * N * I / L, mu0 * mr * I / L, mu0 * mr * N * I / (2 * PI * L)], h: 'B = μ₀μᵣNI/L.', s: `B = 4π×10⁻⁷ × ${mr} × ${N} × ${I}/${L} = ${si(B, 'T')}` }; },
          () => { const N = pick([50, 100, 200]), A = pick([10, 25, 50, 100]) * 1e-4, B1 = pick([0, 0.1, 0.2]), B2 = B1 + pick([0.3, 0.5, 0.8]), dt = pick([10, 20, 50, 100]) * 1e-3; const e = N * A * (B2 - B1) / dt;
            return { p: `A ${N}-turn coil of area ${sig(A * 1e4)} cm² sits in a perpendicular field that rises steadily from ${B1} T to ${sig(B2)} T in ${si(dt, 's')}. What emf is induced?`, v: e, u: 'V', w: [A * (B2 - B1) / dt, N * A * (B2 - B1), N * A * (B1 + B2) / dt], h: '|emf| = N·A·ΔB/Δt.', s: `ΔΦ per turn = ${sig(A)} m² × ${sig(B2 - B1)} T = ${sig(A * (B2 - B1))} Wb\nemf = ${N} × ${sig(A * (B2 - B1))}/${sig(dt)} = ${V(e)}` }; },
        ] },
      { id: 'tline', name: 'Transmission lines', ref: ['Electrical and Computer Engineering', 'transmission lines', 'reflection coefficient'],
        tip: 'Reflection coefficient Γ = (Z_L − Z₀)/(Z_L + Z₀); VSWR = (1 + |Γ|)/(1 − |Γ|). Wave speed on a line is c/√εᵣ, so λ = c/(f√εᵣ). A quarter-wave line inverts impedance: Z_in = Z₀²/Z_L, which is why a λ/4 section of Z₀ = √(Z₁Z_L) matches two resistances.',
        g: [
          () => { const Z0 = pick([50, 75]), ZL = pick([25, 100, 150, 30, 200, 10]); const G = (ZL - Z0) / (ZL + Z0), a = Math.abs(G), S = (1 + a) / (1 - a); const ask = ri(0, 1);
            return ask ? { p: `A ${Z0} Ω line ends in a ${ZL} Ω resistive load. What is the VSWR?`, v: S, f: 'p', w: [a, (1 - a) / (1 + a), 1 / a], h: 'Find |Γ| first, then VSWR = (1 + |Γ|)/(1 − |Γ|).', s: `Γ = (${ZL} − ${Z0})/(${ZL} + ${Z0}) = ${sig(G)}\nVSWR = (1 + ${sig(a)})/(1 − ${sig(a)}) = ${sig(S)}` }
              : { p: `A ${Z0} Ω line ends in a ${ZL} Ω resistive load. What is the voltage reflection coefficient?`, v: G, f: 'p', w: [-G, (ZL + Z0) / (ZL - Z0), ZL / Z0], h: 'Γ = (Z_L − Z₀)/(Z_L + Z₀). Its sign matters.', s: `Γ = (${ZL} − ${Z0})/(${ZL} + ${Z0}) = ${sig(G)}` }; },
          () => { const f = pick([100, 300, 900, 2400]) * 1e6, er = pick([2.25, 4, 4.5, 9]); const lam = c0 / (f * sq(er));
            return { p: `What is the wavelength of a ${si(f, 'Hz')} signal on a line with εᵣ = ${er}?`, v: lam, u: 'm', w: [c0 / f, c0 * sq(er) / f, c0 / (f * er)], h: 'Velocity = c/√εᵣ, and λ = v/f.', s: `v = 3×10⁸/√${er} = ${si(c0 / sq(er), 'm/s')}\nλ = v/f = ${si(lam, 'm')}` }; },
          () => { const Z1 = pick([50, 75]), ZL = pick([12.5, 25, 100, 200, 300]);
            return { p: `What characteristic impedance should a quarter-wave section have to match a ${Z1} Ω line to a ${ZL} Ω load?`, v: sq(Z1 * ZL), u: 'Ω', w: [(Z1 + ZL) / 2, Z1 * ZL / (Z1 + ZL), sq(Z1 * Z1 + ZL * ZL)], h: 'Z₀ = √(Z₁·Z_L).', s: `Z₀ = √(${Z1} × ${ZL}) = ${ohm(sq(Z1 * ZL))}` }; },
          () => { const Z0 = pick([50, 75, 100]), ZL = pick([25, 40, 150, 200]);
            return { p: `A lossless λ/4 line with Z₀ = ${Z0} Ω is terminated in ${ZL} Ω. What is its input impedance?`, v: Z0 * Z0 / ZL, u: 'Ω', w: [ZL, Z0, ZL * ZL / Z0], h: 'Quarter-wave inversion: Z_in = Z₀²/Z_L.', s: `Z_in = ${Z0}²/${ZL} = ${ohm(Z0 * Z0 / ZL)}` }; },
        ] },
    ] });

  U({ n: 12, id: 'ctrl', title: 'Control systems', q: '6–9', mid: 7.5, ch: 'Chapter 12: Control Systems',
    industry: 'Motor drives, power supplies, robotics and process plants all depend on loop gain, stability margins and controller tuning.',
    skills: [
      { id: 'block', name: 'Block diagrams and error', ref: ['Instrumentation, Measurement, and Control', 'block diagram', 'steady-state error'],
        tip: 'Negative feedback: T = G/(1 + GH). Steady-state error for a unity-feedback loop: step → 1/(1 + K_p) with K_p = lim G(s) as s → 0; ramp → 1/K_v with K_v = lim s·G(s). Each integrator in G (system type) removes the error for one more input order.',
        g: [
          () => { const K = pick([2, 5, 10, 20, 50]), h = pick([0.1, 0.2, 0.5, 1]); const T = K / (1 + K * h);
            return { p: `A forward gain of ${K} has negative feedback through H = ${h}. What is the closed-loop gain?`, v: T, f: 'p', w: [K / Math.abs(1 - K * h) || K * 2, K * h / (1 + K * h), 1 / (1 + K * h)], h: 'T = G/(1 + GH).', s: `T = ${K}/(1 + ${K}×${h}) = ${sig(T)}` }; },
          () => { const K = pick([10, 20, 50, 100]), a = ri(1, 5), b = ri(2, 8); const Kp = K / (a * b), e = 1 / (1 + Kp);
            return { p: `A unity-feedback loop has G(s) = ${K}/[(s + ${a})(s + ${b})]. What is the steady-state error to a unit step?`, v: e, f: 'p', w: [1 / Kp, Kp / (1 + Kp), e / 2], h: 'K_p = G(0). Type 0 → e_ss = 1/(1 + K_p).', s: `K_p = ${K}/(${a}·${b}) = ${sig(Kp)}\ne_ss = 1/(1 + ${sig(Kp)}) = ${sig(e)}` }; },
          () => { const K = pick([10, 20, 40, 100]), a = pick([2, 4, 5, 10]); const Kv = K / a;
            return { p: `A unity-feedback loop has G(s) = ${K}/[s(s + ${a})]. What is the steady-state error to a unit ramp?`, v: 1 / Kv, f: 'p', w: [1 / (1 + Kv), Kv, 1 / (1 + Kv) / 2], h: 'Type 1: K_v = lim s·G(s) as s → 0, and e_ss = 1/K_v.', s: `K_v = ${K}/${a} = ${sig(Kv)}\ne_ss = 1/${sig(Kv)} = ${sig(1 / Kv)}` }; },
          () => { const K1 = pick([2, 5, 10]), a = ri(1, 4), K2 = pick([3, 4, 8]), b = ri(1, 4), h = pick([0.5, 1, 2]); const G = (K1 / a) * (K2 / b), T = G / (1 + G * h);
            return { p: `G₁(s) = ${K1}/(s + ${a}) and G₂(s) = ${K2}/(s + ${b}) are in series inside a negative-feedback loop with H = ${h}. What is the DC gain of the closed loop?`, v: T, f: 'p', w: [G, G / (1 + G), G / Math.abs(1 - G * h), G * h / (1 + G * h)], h: 'At DC, set s = 0 in each block, multiply the series blocks, then apply G/(1 + GH).', s: `G(0) = (${K1}/${a})(${K2}/${b}) = ${sig(G)}\nT(0) = ${sig(G)}/(1 + ${sig(G)}×${h}) = ${sig(T)}` }; },
        ] },
      { id: 'second', name: 'Second-order response', ref: ['Instrumentation, Measurement, and Control', 'second-order control-system models', 'damping ratio'],
        tip: 'Standard form: ω_n²/(s² + 2ζω_n s + ω_n²). Percent overshoot = 100·e^(−ζπ/√(1−ζ²)); peak time t_p = π/(ω_n√(1−ζ²)); 2% settling time ≈ 4/(ζω_n). Lower ζ means more overshoot and a faster rise.',
        g: [
          () => { const wn = pick([2, 3, 4, 5, 10]), z = pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7]); const b = 2 * z * wn, c = wn * wn; const ask = ri(0, 1);
            return ask ? { p: `A closed loop has characteristic equation s² + ${sig(b)}s + ${c} = 0. What is the damping ratio?`, v: z, f: 'p', w: [b / sq(c), b / (2 * c), sq(c) / b], h: 'Match s² + 2ζω_n s + ω_n². Find ω_n first.', s: `ω_n = √${c} = ${wn}\nζ = ${sig(b)}/(2 × ${wn}) = ${z}` }
              : { p: `A closed loop has characteristic equation s² + ${sig(b)}s + ${c} = 0. What is the undamped natural frequency?`, v: wn, u: 'rad/s', f: 'p', w: [c, b / 2, wn / (2 * PI)], h: 'ω_n² is the constant term.', s: `ω_n = √${c} = ${wn} rad/s` }; },
          () => { const z = pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]); const OS = 100 * Math.exp(-z * PI / sq(1 - z * z));
            return { p: `A second-order system has ζ = ${z}. What is its percent overshoot to a step?`, v: OS, f: '%', w: [100 * Math.exp(-z * PI), 100 * (1 - z), 100 * Math.exp(-PI / (z * 10))], h: '%OS = 100·e^(−ζπ/√(1−ζ²)).', s: `√(1 − ${z}²) = ${sig(sq(1 - z * z))}\n%OS = 100·e^(−${z}π/${sig(sq(1 - z * z))}) = ${sig(OS)}%` }; },
          () => { const wn = pick([2, 4, 5, 10, 20]), z = pick([0.3, 0.4, 0.5, 0.6, 0.8]); const ts = 4 / (z * wn);
            return { p: `A second-order system has ω_n = ${wn} rad/s and ζ = ${z}. Using the 2% criterion, about how long is the settling time?`, v: ts, u: 's', w: [4 / wn, PI / (wn * sq(1 - z * z)), 4 * z / wn], h: 't_s ≈ 4/(ζω_n).', s: `ζω_n = ${sig(z * wn)}\nt_s ≈ 4/${sig(z * wn)} = ${si(ts, 's')}` }; },
          () => { const wn = pick([2, 5, 10, 20]), z = pick([0.2, 0.4, 0.5, 0.6]); const tp = PI / (wn * sq(1 - z * z));
            return { p: `A second-order system has ω_n = ${wn} rad/s and ζ = ${z}. When does the step response peak?`, v: tp, u: 's', w: [PI / wn, 4 / (z * wn), 2 * PI / (wn * sq(1 - z * z))], h: 't_p = π/ω_d, with ω_d = ω_n√(1 − ζ²).', s: `ω_d = ${wn}√(1 − ${z}²) = ${sig(wn * sq(1 - z * z))} rad/s\nt_p = π/ω_d = ${si(tp, 's')}` }; },
        ] },
      { id: 'stab', name: 'Stability and Bode plots', ref: ['Instrumentation, Measurement, and Control', 'Routh test', 'Bode'],
        tip: 'Routh-Hurwitz: no sign changes in the first column means no right-half-plane poles. For s³ + a₂s² + a₁s + a₀ with positive coefficients, it is stable when a₂a₁ > a₀. Bode: each real pole adds −20 dB/decade and −90° past its corner; an integrator is −20 dB/decade everywhere and −90°. Gain margin is how far below 0 dB the gain sits at −180°; phase margin is how far above −180° the phase sits at the 0 dB crossover.',
        g: [
          () => { const p1 = pick([1, 2, 3]), p2 = pick([4, 5, 6, 10]); const a = p1 + p2, b = p1 * p2, Km = a * b;
            return { p: `A unity-feedback loop has G(s) = K/[s(s + ${p1})(s + ${p2})]. Below what value of K is the closed loop stable?`, v: Km, f: 'p', w: [b, a + b, a], h: 'Characteristic equation: s³ + ${a}s² + ${b}s + K = 0. Routh: (a₂a₁ − a₀)/a₂ > 0.'.replace('${a}', a).replace('${b}', b), s: `s³ + ${a}s² + ${b}s + K = 0\nRouth s¹ row: (${a}·${b} − K)/${a} > 0 → K < ${Km}` }; },
          () => { const K = pick([1, 2, 5, 10, 20]), mm = pick([0.5, 1, 2, 3]); const G = 20 * lg(K) - 10 * lg(1 + mm * mm);
            return { p: `G(s) = ${K}/(1 + s/ω_c). What is |G| in dB at ω = ${mm}ω_c?`, v: G, u: 'dB', f: 'p', w: [20 * lg(K) - (mm > 1 ? 20 * lg(mm) : 3), 20 * lg(K) - 3 - (mm === 1 ? 3 : 0), 20 * lg(K / (1 + mm))], h: '20·log₁₀K minus 10·log₁₀(1 + (ω/ω_c)²).', s: `20log(${K}) = ${sig(20 * lg(K))} dB\n−10log(1 + ${sig(mm * mm)}) = ${sig(-10 * lg(1 + mm * mm))} dB\nTotal ${sig(G)} dB` }; },
          () => { const K = pick([10, 50, 100]), p = pick([5, 10, 20]), w = pick([1, 2, 5, 10]); const G = 20 * lg(K / (w * sq(1 + (w / p) ** 2)));
            return { p: `G(s) = ${K}/[s(1 + s/${p})]. What is |G(jω)| in dB at ω = ${w} rad/s?`, v: G, u: 'dB', f: 'p', w: [20 * lg(K / w), 20 * lg(K), 20 * lg(K / (w * (1 + w / p)))], h: '|G| = K/[ω·√(1 + (ω/p)²)]. The integrator contributes 1/ω.', s: `|G| = ${K}/[${w}·√(1 + ${sig((w / p) ** 2)})] = ${sig(10 ** (G / 20))}\n= ${sig(G)} dB` }; },
        ],
        cq: [
          { q: 'Phase margin is measured at the frequency where:', a: 'The open-loop gain is 0 dB', w: ['The open-loop phase is −180°', 'The closed-loop gain peaks', 'The phase is −90°'], s: 'PM = 180° + ∠GH at the gain-crossover frequency (|GH| = 1).' },
          { q: 'A system has a gain margin of −6 dB. What does that mean?', a: 'The closed loop is unstable', w: ['It is stable with 6 dB to spare', 'It is marginally stable', 'It oscillates only at DC'], s: 'A negative gain margin means the loop gain is above 1 when the phase reaches −180°.' },
          { q: 'Each real left-half-plane pole changes the Bode magnitude slope by:', a: '−20 dB per decade', w: ['+20 dB per decade', '−40 dB per decade', '−6 dB per decade'], s: 'One pole adds −20 dB/decade (−6 dB/octave) above its corner frequency.' },
        ] },
      { id: 'pid', name: 'Controller performance', ref: ['Instrumentation, Measurement, and Control', 'PID controller', 'proportional'],
        tip: 'Proportional gain speeds the response and shrinks (but does not remove) a type-0 error. Integral action removes steady-state step error but can add overshoot. Derivative action adds damping and responds to the rate of change. With P control of b/(s + a), the closed-loop pole moves to −(a + Kb): faster, but with a final value of Kb/(a + Kb), not 1.',
        g: [
          () => { const a = pick([1, 2, 4, 5]), b = pick([1, 2, 3]), K = pick([2, 5, 10, 20]); const ask = ri(0, 1); const den = a + K * b;
            return ask ? { p: `A plant b/(s + a) with b = ${b}, a = ${a} is under unity-feedback proportional control with K = ${K}. What is the final output for a unit step command?`, v: K * b / den, f: 'p', w: [1, K * b / a, a / den], h: 'T(s) = Kb/(s + a + Kb). Evaluate at s = 0.', s: `T(0) = ${K * b}/(${a} + ${K * b}) = ${sig(K * b / den)}` }
              : { p: `A plant b/(s + a) with b = ${b}, a = ${a} is under unity-feedback proportional control with K = ${K}. What is the closed-loop time constant?`, v: 1 / den, u: 's', w: [1 / a, 1 / (K * b), a / den], h: 'The closed-loop pole is at s = −(a + Kb); τ = 1/(a + Kb).', s: `Pole at −${den} → τ = 1/${den} = ${si(1 / den, 's')}` }; },
        ],
        cq: [
          { q: 'Which controller action removes steady-state error to a step in a type-0 plant?', a: 'Integral', w: ['Proportional', 'Derivative', 'Feedforward of the error rate'], s: 'An integrator raises the system type by one, driving step error to zero.' },
          { q: 'Adding derivative action to a loop usually:', a: 'Adds damping and reduces overshoot', w: ['Eliminates steady-state error', 'Reduces sensitivity to high-frequency noise', 'Lowers the system type'], s: 'Derivative action adds phase lead (damping) but amplifies high-frequency noise.' },
          { q: 'A lead compensator is mainly used to:', a: 'Add phase margin and speed up the response', w: ['Improve steady-state error at DC', 'Lower the crossover frequency', 'Cancel an integrator'], s: 'Lead adds positive phase near crossover. Lag compensation is the one aimed at steady-state error.' },
          { q: 'Raising proportional gain in a type-0 loop generally:', a: 'Reduces steady-state error but can reduce stability margins', w: ['Removes steady-state error completely', 'Always increases phase margin', 'Has no effect on transient speed'], s: 'e_ss = 1/(1 + K_p) falls with gain, but higher gain pushes the loop toward instability.' },
        ] },
    ] });

  U({ n: 13, id: 'comm', title: 'Communications', q: '5–8', mid: 6.5, ch: 'Chapter 13: Communications',
    industry: 'Radio, Wi-Fi, cellular and wired links all trade bandwidth, power and noise using these relationships.',
    skills: [
      { id: 'mod', name: 'Modulation', ref: ['Electrical and Computer Engineering', 'amplitude modulation', 'Carson'],
        tip: 'AM: total power P_t = P_c(1 + m²/2), so both sidebands together carry P_c·m²/2. Bandwidth = 2f_m. Modulation index from the envelope: m = (V_max − V_min)/(V_max + V_min). FM: β = Δf/f_m, and Carson\'s rule gives bandwidth ≈ 2(Δf + f_m).',
        g: [
          () => { const Pc = pick([100, 500, 1000, 10000]), mm = pick([0.3, 0.5, 0.6, 0.8, 1]); const ask = ri(0, 1); const Pt = Pc * (1 + mm * mm / 2), Ps = Pc * mm * mm / 2;
            return ask ? { p: `An AM transmitter has a ${si(Pc, 'W')} carrier and modulation index ${mm}. What is the total transmitted power?`, v: Pt, u: 'W', w: [Pc * (1 + mm * mm), Pc * (1 + mm / 2), Ps], h: 'P_t = P_c(1 + m²/2).', s: `P_t = ${Pc}(1 + ${mm}²/2) = ${si(Pt, 'W')}` }
              : { p: `An AM transmitter has a ${si(Pc, 'W')} carrier and modulation index ${mm}. How much power is in both sidebands combined?`, v: Ps, u: 'W', w: [Ps / 2, Pc * mm * mm, Pc * mm / 2], h: 'Each sideband carries P_c·m²/4.', s: `P_SB = ${Pc} × ${mm}²/2 = ${si(Ps, 'W')}` }; },
          () => { const fm = pick([3, 5, 10, 15]) * 1e3, df = pick([5, 25, 50, 75]) * 1e3; const fmq = ri(0, 2);
            if (fmq === 0) return { p: `An AM signal is modulated by a ${si(fm, 'Hz')} tone. What bandwidth does it occupy?`, v: 2 * fm, u: 'Hz', w: [fm, 4 * fm, fm / 2], h: 'Double-sideband AM: sidebands at f_c ± f_m.', s: `BW = 2 × ${si(fm, 'Hz')} = ${si(2 * fm, 'Hz')}` };
            return { p: `An FM signal has a peak deviation of ${si(df, 'Hz')} with a ${si(fm, 'Hz')} modulating tone. What bandwidth does Carson's rule give?`, v: 2 * (df + fm), u: 'Hz', w: [2 * df, 2 * fm, df + fm], h: 'Carson: BW ≈ 2(Δf + f_m).', s: `BW = 2(${si(df, 'Hz')} + ${si(fm, 'Hz')}) = ${si(2 * (df + fm), 'Hz')}` }; },
          () => { const Vmax = pick([10, 12, 15, 20]), Vmin = pick([2, 3, 4, 5]); const mm = (Vmax - Vmin) / (Vmax + Vmin);
            return { p: `An AM envelope swings between ${Vmax} V and ${Vmin} V peak. What is the modulation index?`, v: mm, f: 'p', w: [Vmin / Vmax, (Vmax - Vmin) / Vmax, (Vmax - Vmin) / (2 * Vmax)], h: 'm = (V_max − V_min)/(V_max + V_min).', s: `m = (${Vmax} − ${Vmin})/(${Vmax} + ${Vmin}) = ${sig(mm)}` }; },
        ] },
      { id: 'fourier', name: 'Fourier series and transforms', ref: ['Electrical and Computer Engineering', 'Fourier series', 'Fourier transform'],
        tip: 'A ±A square wave has only odd harmonics, with amplitudes 4A/(nπ). A rectangular pulse of width T has a sinc spectrum whose first null is at 1/T. Compressing time by k widens bandwidth by k. Parseval: energy is the same in time and frequency; for Ae^(−at)u(t) it is A²/(2a).',
        g: [
          () => { const A = pick([1, 2, 5, 10]), n = pick([1, 3, 5, 7, 2]); const v = n % 2 ? 4 * A / (n * PI) : 0;
            if (!v) return { p: `A ±${A} V square wave (50% duty, odd symmetry) is expanded in a Fourier series. What is the amplitude of the 2nd harmonic?`, c: '0 V', w: [si(4 * A / (2 * PI), 'V'), si(A / 2, 'V'), si(4 * A / PI, 'V'), si(4 * A / (3 * PI), 'V')], h: 'Think about which harmonics a symmetric square wave contains.', s: 'Half-wave symmetry kills all even harmonics, so the 2nd harmonic amplitude is 0.' };
            return { p: `A ±${A} V square wave (50% duty) is expanded in a Fourier series. What is the amplitude of harmonic n = ${n}?`, v, u: 'V', w: [4 * A / PI, 2 * A / (n * PI), A / n], h: 'Square wave: bₙ = 4A/(nπ) for odd n.', s: `b_${n} = 4(${A})/(${n}π) = ${V(v)}` }; },
          () => { const T = pick([1, 2, 5, 10, 50]) * 1e-6;
            return { p: `A single rectangular pulse is ${si(T, 's')} wide. Where is the first null of its spectrum?`, v: 1 / T, u: 'Hz', w: [2 / T, 1 / (2 * T), 1 / (2 * PI * T)], h: 'The transform is a sinc that first reaches zero at f = 1/T.', s: `f_null = 1/T = ${si(1 / T, 'Hz')}` }; },
          () => { const A = pick([1, 2, 3, 5]), a = pick([1, 2, 5, 10]); const E = A * A / (2 * a);
            return { p: `What is the total energy of x(t) = ${A}e^(−${a}t)u(t)?`, v: E, f: 'p', u: 'J (1 Ω)', w: [A * A / a, A / (2 * a), A * A / (4 * a)], h: 'E = ∫₀^∞ x² dt = A²∫e^(−2at) dt.', s: `E = ${A}²/(2×${a}) = ${sig(E)}` }; },
          () => { const B = pick([4, 5, 10, 20]) * 1e3, kk = pick([2, 3, 4, 0.5]);
            return { p: `x(t) has bandwidth ${si(B, 'Hz')}. What is the bandwidth of y(t) = x(${kk}t)?`, v: kk * B, u: 'Hz', w: [B / kk, B, kk * kk * B], h: 'Time scaling: x(at) ↔ (1/|a|)X(f/a). Faster in time means wider in frequency.', s: `y is x played ${kk}× as fast, so BW = ${kk} × ${si(B, 'Hz')} = ${si(kk * B, 'Hz')}` }; },
        ] },
      { id: 'digcomm', name: 'Digital comms and multiplexing', ref: ['Electrical and Computer Engineering', 'Shannon', 'Nyquist'],
        tip: 'Shannon capacity C = B·log₂(1 + SNR), with SNR as a power ratio (convert dB: 10^(dB/10)). Noiseless Nyquist limit: C = 2B·log₂M for M levels. Symbol rate = bit rate / log₂M. TDM line rate = frames per second × bits per frame (all channels\' samples plus framing).',
        g: [
          () => { const B = pick([3, 4, 1000, 20000]) * 1e3, dB = pick([10, 20, 30, 40]); const snr = 10 ** (dB / 10), Cc = B * Math.log2(1 + snr);
            return { p: `A channel has ${si(B, 'Hz')} of bandwidth and an SNR of ${dB} dB. What is its Shannon capacity?`, v: Cc, u: 'bps', w: [B * Math.log2(1 + dB), B * lg(1 + snr), 2 * Cc], h: 'Convert dB to a ratio first: SNR = 10^(dB/10).', s: `SNR = ${sig(snr)}\nC = ${si(B, 'Hz')} × log₂(1 + ${sig(snr)}) = ${si(Cc, 'bps')}` }; },
          () => { const B = pick([3, 4, 6, 10]) * 1e3, M = pick([2, 4, 8, 16]);
            return { p: `What is the maximum bit rate through a noiseless ${si(B, 'Hz')} channel using ${M}-level signaling?`, v: 2 * B * Math.log2(M), u: 'bps', w: [B * Math.log2(M), 2 * B * M, 2 * B], h: 'Nyquist: C = 2B·log₂M.', s: `C = 2 × ${si(B, 'Hz')} × log₂${M} = ${si(2 * B * Math.log2(M), 'bps')}` }; },
          () => { const N = pick([4, 8, 24, 32]), fs = 8000, n = pick([8, 12]), f = pick([1, 2]); const R = fs * (N * n + f);
            return { p: `${N} voice channels are each sampled at 8 kHz with ${n} bits per sample and time-multiplexed, adding ${f} framing bit${f > 1 ? 's' : ''} per frame. What is the line bit rate?`, v: R, u: 'bps', n: 4, w: [fs * N * n, fs * N * (n + f), N * n * f * 1000], h: 'One frame holds one sample from every channel plus framing; there are 8000 frames per second.', s: `Bits/frame = ${N}×${n} + ${f} = ${N * n + f}\nRate = 8000 × ${N * n + f} = ${si(R, 'bps')}` }; },
          () => { const Rb = pick([9.6, 19.2, 1000, 2400]) * 1e3, M = pick([4, 8, 16, 64]);
            return { p: `A ${si(Rb, 'bps')} stream is sent with ${M}-QAM. What is the symbol rate?`, v: Rb / Math.log2(M), u: 'Bd', w: [Rb * M, Rb / M, Rb * Math.log2(M)], h: 'Each symbol carries log₂M bits.', s: `log₂${M} = ${Math.log2(M)} bits/symbol\n${si(Rb, 'bps')}/${Math.log2(M)} = ${si(Rb / Math.log2(M), 'Bd')}` }; },
        ] },
    ] });
})(FE);
