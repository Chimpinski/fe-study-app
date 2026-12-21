/* Units 6–9: Circuit analysis, Linear systems, Signal processing, Electronics */
'use strict';
(function (FE) {
  const { ri, pick, sig, si, deg, rad, normA, sq, lg, ln, PI, par, res, cx, pol, m } = FE.h;
  const U = o => FE.units.push(o);
  const ohm = x => si(x, 'Ω');
  const V = x => si(x, 'V');
  const r3 = x => Number(x.toPrecision(3));

  U({ n: 6, id: 'circ', title: 'Circuit analysis', q: '11–17', mid: 14, ch: 'Chapter 6: Circuit Analysis (DC and AC Steady State)',
    industry: 'Thevenin models, phasors and power calculations are how you size anything from a sensor interface to a utility feeder.',
    skills: [
      { id: 'series', name: 'Series, parallel and dividers', ref: ['Electrical and Computer Engineering', 'voltage divider', 'current divider'],
        tip: 'Series resistors add; parallel ones combine as 1/R = Σ1/Rᵢ (two in parallel: R₁R₂/(R₁+R₂)). Voltage divider: V₂ = V·R₂/(R₁+R₂), but only if nothing loads the output. A load in parallel with R₂ must be combined first. Current divider: I₁ = I·R₂/(R₁+R₂): the current through one branch uses the other branch\'s resistance.',
        g: [
          () => { const R1 = res(), R2 = res(), R3 = res(); const t = ri(0, 1); const Req = t ? R1 + par(R2, R3) : par(R1 + R2, R3);
            return { p: t ? `R₁ = ${ohm(R1)} is in series with the parallel pair R₂ = ${ohm(R2)} and R₃ = ${ohm(R3)}. What is the equivalent resistance?` : `R₁ = ${ohm(R1)} and R₂ = ${ohm(R2)} are in series, and that string is in parallel with R₃ = ${ohm(R3)}. What is the equivalent resistance?`,
              v: Req, u: 'Ω', w: [R1 + R2 + R3, t ? par(R1 + R2, R3) : R1 + par(R2, R3), par(R1, R2, R3)], h: 'Combine the innermost group first, then work outward.', s: t ? `R₂∥R₃ = ${ohm(par(R2, R3))}\nReq = ${ohm(R1)} + ${ohm(par(R2, R3))} = ${ohm(Req)}` : `R₁ + R₂ = ${ohm(R1 + R2)}\nReq = ${ohm(R1 + R2)} ∥ ${ohm(R3)} = ${ohm(Req)}` }; },
          () => { const Vs = pick([5, 9, 12, 15, 24]), R1 = res(), R2 = res(), RL = res(); const Rp = par(R2, RL), Vo = Vs * Rp / (R1 + Rp);
            return { p: `A ${Vs} V source drives R₁ = ${ohm(R1)} in series with R₂ = ${ohm(R2)} to ground. A load R_L = ${ohm(RL)} is connected across R₂. What is the voltage across the load?`, v: Vo, u: 'V', w: [Vs * R2 / (R1 + R2), Vs * R1 / (R1 + Rp), Vs * RL / (R1 + RL)], h: 'The load is in parallel with R₂. Combine them, then use the divider.', s: `R₂∥R_L = ${ohm(Rp)}\nV = ${Vs} × ${ohm(Rp)}/(${ohm(R1)} + ${ohm(Rp)}) = ${V(Vo)}` }; },
          () => { const I = pick([10, 20, 50, 100]) * 1e-3, R1 = res(), R2 = res(); const I1 = I * R2 / (R1 + R2);
            return { p: `A ${si(I, 'A')} current splits between R₁ = ${ohm(R1)} and R₂ = ${ohm(R2)} in parallel. How much flows through R₁?`, v: I1, u: 'A', w: [I * R1 / (R1 + R2), I / 2, I * R1 / R2], h: 'Current divider: I₁ = I·R₂/(R₁ + R₂). The smaller resistor takes more current.', s: `I₁ = ${si(I, 'A')} × ${ohm(R2)}/(${ohm(R1)} + ${ohm(R2)}) = ${si(I1, 'A')}` }; },
        ] },
      { id: 'nodal', name: 'Nodal and mesh analysis', ref: ['Electrical and Computer Engineering', 'nodal analysis', 'superposition'],
        tip: 'Nodal: pick a ground, write KCL at each unknown node as Σ(V_node − V_neighbor)/R = injected current, and solve. Mesh: KVL around each loop with mesh currents. Superposition: turn off all but one source (voltage sources become shorts, current sources become opens), solve, and add. These are the core of the circuits section, so practice until they are fast.',
        g: [
          () => { const V1 = pick([5, 9, 12, 15, 24]), V2 = pick([-12, -5, 3, 5, 9, 12]), R1 = res(), R2 = res(), R3 = res(); const G = 1 / R1 + 1 / R2 + 1 / R3, VA = (V1 / R1 + V2 / R2) / G;
            return { p: `Node A connects to a ${m(V1)} V source through R₁ = ${ohm(R1)}, to a ${m(V2)} V source through R₂ = ${ohm(R2)}, and to ground through R₃ = ${ohm(R3)}. Both sources are referenced to ground. What is V_A?`, v: VA, u: 'V', w: [(V1 + V2) / 2, (V1 / R1 + V2 / R2) / (1 / R1 + 1 / R2), V1 * R3 / (R1 + R3) + V2 * R3 / (R2 + R3)], h: 'KCL at A: (V_A − V₁)/R₁ + (V_A − V₂)/R₂ + V_A/R₃ = 0.', s: `V_A(1/R₁ + 1/R₂ + 1/R₃) = V₁/R₁ + V₂/R₂\nV_A = ${sig(V1 / R1 + V2 / R2)} / ${sig(G)} = ${V(VA)}` }; },
          () => { const Is = pick([0.5, 1, 2, 5]) * 1e-3, Vs = pick([5, 10, 12]), R1 = res(100, 4700), R2 = res(100, 4700); const VA = (Is + Vs / R2) / (1 / R1 + 1 / R2);
            return { p: `A ${si(Is, 'A')} current source pushes current into node A. Node A has R₁ = ${ohm(R1)} to ground and R₂ = ${ohm(R2)} to a ${Vs} V source (referenced to ground). What is V_A?`, v: VA, u: 'V', w: [Is * R1 + Vs, Is * par(R1, R2), (-Is + Vs / R2) / (1 / R1 + 1 / R2)], h: 'KCL: current in from the source = V_A/R₁ + (V_A − V_s)/R₂.', s: `I_s + V_s/R₂ = V_A(1/R₁ + 1/R₂)\nV_A = (${si(Is, 'A')} + ${si(Vs / R2, 'A')})/${sig(1 / R1 + 1 / R2)} S = ${V(VA)}` }; },
          () => { const V1 = pick([9, 12, 15, 24]), V2 = pick([3, 5, 6, 9]), R1 = res(), R2 = res(), R3 = res(); const G = 1 / R1 + 1 / R2 + 1 / R3, VA = (V1 / R1 + V2 / R2) / G, I3 = VA / R3, VA0 = (V1 / R1 + V2 / R2) / (1 / R1 + 1 / R2);
            return { p: `Node A connects to ${V1} V through R₁ = ${ohm(R1)}, to ${V2} V through R₂ = ${ohm(R2)}, and to ground through R₃ = ${ohm(R3)}. What current flows down through R₃?`, v: I3, u: 'A', w: [V1 / R1, (V1 - V2) / (R1 + R2), V1 / R3, VA0 / R3], h: 'Find V_A with KCL first, then I₃ = V_A/R₃.', s: `V_A = ${V(VA)}\nI₃ = ${V(VA)}/${ohm(R3)} = ${si(I3, 'A')}` }; },
        ] },
      { id: 'thev', name: 'Thevenin, Norton and max power', ref: ['Electrical and Computer Engineering', 'Thevenin', 'maximum power transfer'],
        tip: 'V_th is the open-circuit voltage at the terminals. R_th is the resistance seen looking back in with independent sources turned off. Norton: I_N = V_th/R_th. Maximum power reaches the load when R_L = R_th, and then P_max = V_th²/(4R_th).',
        g: [
          () => { const Vs = pick([10, 12, 20, 24]), R1 = res(), R2 = res(), R4 = res(); const ask = ri(0, 1); const Vth = Vs * R2 / (R1 + R2), Rth = par(R1, R2) + R4;
            const p = `A ${Vs} V source in series with R₁ = ${ohm(R1)} drives R₂ = ${ohm(R2)} to ground. The terminals a–b are taken across R₂ through a series resistor R₄ = ${ohm(R4)}. `;
            return ask ? { p: p + 'What is R_th at a–b?', v: Rth, u: 'Ω', w: [R1 + R2 + R4, par(R1, R2), par(R2, R1 + R4)], h: 'Short the voltage source, then look back from a–b.', s: `Source shorted: R₁∥R₂ = ${ohm(par(R1, R2))}\nR_th = ${ohm(par(R1, R2))} + ${ohm(R4)} = ${ohm(Rth)}` }
              : { p: p + 'What is V_th at a–b?', v: Vth, u: 'V', w: [Vs * R1 / (R1 + R2), Vs * R2 / (R1 + R2 + R4), Vs], h: 'Open circuit: no current flows in R₄, so it drops nothing.', s: `V_th = ${Vs} × ${ohm(R2)}/(${ohm(R1)} + ${ohm(R2)}) = ${V(Vth)}` }; },
          () => { const Vth = pick([5, 10, 12, 20, 48]), Rth = res(10, 4700); const P = Vth * Vth / (4 * Rth);
            return { p: `A source has V_th = ${Vth} V and R_th = ${ohm(Rth)}. What is the most power it can deliver to a resistive load?`, v: P, u: 'W', w: [Vth * Vth / Rth, Vth * Vth / (2 * Rth), Vth * Vth / (8 * Rth)], h: 'Match the load: R_L = R_th. Then half of V_th appears across the load.', s: `R_L = ${ohm(Rth)}, V_L = ${Vth / 2} V\nP = (${Vth / 2})²/${ohm(Rth)} = ${si(P, 'W')}` }; },
          () => { const Vth = pick([5, 9, 12, 24]), Rth = res(), RL = res(); const I = Vth / (Rth + RL);
            return { p: `A circuit's Thevenin equivalent is ${Vth} V behind ${ohm(Rth)}. What current flows into a ${ohm(RL)} load?`, v: I, u: 'A', w: [Vth / RL, Vth / Rth, Vth / par(Rth, RL)], h: 'The load and R_th are in series with V_th.', s: `I = ${Vth}/(${ohm(Rth)} + ${ohm(RL)}) = ${si(I, 'A')}` }; },
        ] },
      { id: 'wave', name: 'Waveforms, average and RMS', ref: ['Electrical and Computer Engineering', 'average value', 'effective or rms'],
        tip: 'Average = (1/T)∫v dt; RMS = √[(1/T)∫v² dt]. Sine: V_rms = V_p/√2. Sine plus DC: V_rms = √(V_dc² + V_ac,rms²). A 0-to-V_p square wave at duty cycle D: average V_p·D, RMS V_p·√D. Half-wave rectified sine averages V_p/π; full-wave 2V_p/π. Average power in a resistor is V_rms²/R.',
        g: [
          () => { const Vdc = pick([2, 3, 5, 10]), Vp = pick([4, 6, 10, 12, 20]); const r = sq(Vdc * Vdc + Vp * Vp / 2);
            return { p: `v(t) = ${Vdc} + ${Vp}·sin(ωt) V. What is its RMS value?`, v: r, u: 'V', w: [Vdc + Vp / sq(2), Vp / sq(2), sq(Vdc * Vdc + Vp * Vp)], h: 'RMS values of orthogonal parts add in squares: √(V_dc² + V_ac,rms²).', s: `AC rms = ${Vp}/√2 = ${sig(Vp / sq(2))} V\nV_rms = √(${Vdc}² + ${sig(Vp / sq(2))}²) = ${V(r)}` }; },
          () => { const Vp = pick([5, 10, 12, 24]), D = pick([0.2, 0.25, 0.4, 0.6, 0.75]); const r = Vp * sq(D);
            return { p: `A pulse train switches between 0 and ${Vp} V with a ${D * 100}% duty cycle. What is its RMS value?`, v: r, u: 'V', w: [Vp * D, Vp / sq(2), Vp * sq(1 - D)], h: 'v² is V_p² for a fraction D of the period and 0 otherwise.', s: `V_rms = √(D·V_p²) = ${Vp}·√${D} = ${V(r)}` }; },
          () => { const Vp = pick([10, 20, 100, 170]), Rr = pick([10, 50, 100, 1000]); const P = Vp * Vp / (2 * Rr);
            return { p: `v(t) = ${Vp}·cos(377t) V is applied to a ${ohm(Rr)} resistor. What is the average power?`, v: P, u: 'W', w: [Vp * Vp / Rr, Vp * Vp / (sq(2) * Rr), Vp * Vp / (4 * Rr)], h: 'P = V_rms²/R, and V_rms = V_p/√2.', s: `V_rms = ${sig(Vp / sq(2))} V\nP = ${sig(Vp / sq(2))}²/${Rr} = ${si(P, 'W')}` }; },
          () => { const Vp = pick([10, 12, 17, 24, 170]), full = ri(0, 1); const a = full ? 2 * Vp / PI : Vp / PI;
            return { p: `What is the average value of a ${full ? 'full' : 'half'}-wave rectified sine with a ${Vp} V peak?`, v: a, u: 'V', w: [Vp / sq(2), full ? Vp / PI : 2 * Vp / PI, Vp / 2], h: 'Average of one positive sine hump over its own half cycle is 2V_p/π.', s: full ? `V_avg = 2V_p/π = ${V(a)}` : `Each period has one hump and one zero half, so V_avg = V_p/π = ${V(a)}` }; },
        ] },
      { id: 'phasor', name: 'Phasors and impedance', ref: ['Electrical and Computer Engineering', 'impedance', 'phasor'],
        tip: 'Z_R = R, Z_L = jωL, Z_C = 1/(jωC) = −j/(ωC), with ω = 2πf. Series impedances add; parallel combine like resistors. A positive angle means inductive (current lags voltage). The most common exam mistake is using f where ω belongs.',
        g: [
          () => { const Rr = res(10, 1000), f = pick([60, 100, 500, 1000, 5000]), w = 2 * PI * f; const L = r3(Rr * pick([0.5, 1, 2, 3]) / w), Cc = r3(1 / (w * Rr * pick([0.3, 0.8, 1.5, 2.5]))), Vs = pick([10, 24, 120]); const XL = w * L, XC = 1 / (w * Cc), Z = Math.hypot(Rr, XL - XC);
            return { p: `A ${Vs} V rms, ${f} Hz source drives R = ${ohm(Rr)}, L = ${si(L, 'H')} and C = ${si(Cc, 'F')} in series. What is the rms current?`, v: Vs / Z, u: 'A', w: [Vs / Rr, Vs / (Rr + XL + XC), Vs / Math.hypot(Rr, f * L - 1 / (f * Cc))], h: 'X_L = ωL, X_C = 1/(ωC), |Z| = √(R² + (X_L − X_C)²).', s: `ω = ${sig(w)} rad/s\nX_L = ${ohm(XL)}, X_C = ${ohm(XC)}\n|Z| = √(${sig(Rr)}² + ${sig(XL - XC)}²) = ${ohm(Z)}\nI = ${Vs}/${ohm(Z)} = ${si(Vs / Z, 'A')}` }; },
          () => { const Rr = res(10, 1000), f = pick([60, 400, 1000]), w = 2 * PI * f; const L = r3(Rr * pick([0.5, 1.2, 2]) / w), Cc = r3(1 / (w * Rr * pick([0.3, 0.7, 3]))); const X = w * L - 1 / (w * Cc), th = deg(Math.atan2(X, Rr));
            return { p: `R = ${ohm(Rr)}, L = ${si(L, 'H')} and C = ${si(Cc, 'F')} are in series at ${f} Hz. What is the angle of the impedance?`, v: th, f: 'deg', w: [deg(Math.atan2(Rr, X)), -th, deg(Math.atan2(f * L - 1 / (f * Cc), Rr))], h: 'θ = arctan(X/R) with X = X_L − X_C. Positive means inductive.', s: `X = ${ohm(w * L)} − ${ohm(1 / (w * Cc))} = ${ohm(X)}\nθ = arctan(${sig(X)}/${sig(Rr)}) = ${sig(th)}° (${X > 0 ? 'inductive' : 'capacitive'})` }; },
          () => { const Rr = res(100, 10000), f = pick([100, 1000, 10000]), w = 2 * PI * f; const Cc = r3(1 / (w * Rr * pick([0.5, 1, 2, 4]))); const Xc = 1 / (w * Cc), Z = Rr / sq(1 + (Rr / Xc) ** 2);
            return { p: `R = ${ohm(Rr)} is in parallel with C = ${si(Cc, 'F')} at ${si(f, 'Hz')}. What is the magnitude of the impedance?`, v: Z, u: 'Ω', w: [Rr + Xc, Math.hypot(Rr, Xc), Rr * Xc / (Rr + Xc)], h: 'Z = R·(−jX_C)/(R − jX_C). Magnitudes: |Z| = R·X_C/√(R² + X_C²).', s: `X_C = ${ohm(Xc)}\n|Z| = ${sig(Rr)}·${sig(Xc)}/√(${sig(Rr)}² + ${sig(Xc)}²) = ${ohm(Z)}` }; },
          () => { const A = pick([3, 5, 8, 10]), B = pick([4, 6, 10, 12]), t1 = pick([0, 30, 60]), t2 = pick([-60, -30, 90, 120]); const x = A * Math.cos(rad(t1)) + B * Math.cos(rad(t2)), y = A * Math.sin(rad(t1)) + B * Math.sin(rad(t2)), Am = Math.hypot(x, y);
            return { p: `v(t) = ${A}cos(ωt ${t1 < 0 ? '−' : '+'} ${Math.abs(t1)}°) + ${B}cos(ωt ${t2 < 0 ? '−' : '+'} ${Math.abs(t2)}°). What is the amplitude of the sum?`, v: Am, u: 'V', w: [A + B, sq(A * A + B * B), Math.abs(A - B)], h: 'Convert each to a phasor, add in rectangular form, then take the magnitude.', s: `${pol(A, t1)} + ${pol(B, t2)} = ${cx(x, y)}\n|sum| = ${sig(Am)} V (angle ${sig(deg(Math.atan2(y, x)))}°)` }; },
        ] },
    ] });

  U({ n: 7, id: 'lin', title: 'Linear systems', q: '5–8', mid: 6.5, ch: 'Chapter 7: Linear Systems',
    industry: 'Switching transients, filter design and any time-domain response come straight from this unit.',
    skills: [
      { id: 'trans', name: 'RC and RL transients', ref: ['Electrical and Computer Engineering', 'RC and RL transients', 'time constant'],
        tip: 'Every first-order response is x(t) = x(∞) + [x(0⁺) − x(∞)]e^(−t/τ). τ = RC or L/R, where R is the Thevenin resistance seen by the C or L. Capacitor voltage and inductor current cannot jump. At t = 0⁺ an uncharged C acts as a short; at steady state DC it is an open (an L is the reverse).',
        g: [
          () => { const Vs = pick([5, 10, 12, 24]), Rr = res(1000, 47000), Cu = pick([1, 2.2, 4.7, 10, 22]) * 1e-6, k = pick([0.5, 1, 2, 3]); const tau = Rr * Cu, t = k * tau, v = Vs * (1 - Math.exp(-k));
            return { p: `An uncharged ${si(Cu, 'F')} capacitor charges from ${Vs} V through ${ohm(Rr)}. What is its voltage ${si(t, 's')} after the switch closes?`, v, u: 'V', w: [Vs * Math.exp(-k), Vs * (1 - Math.exp(-1)), Vs * Math.min(k, 0.9)], h: 'τ = RC. v(t) = V_s(1 − e^(−t/τ)).', s: `τ = ${ohm(Rr)} × ${si(Cu, 'F')} = ${si(tau, 's')}\nt/τ = ${k}\nv = ${Vs}(1 − e^(−${k})) = ${V(v)}` }; },
          () => { const Vs = pick([12, 24, 48]), Rr = pick([10, 20, 50, 100]), L = pick([10, 50, 100, 200]) * 1e-3, x = pick([0.5, 0.75, 0.9, 0.95]); const tau = L / Rr, t = tau * ln(1 / (1 - x));
            return { p: `A ${Vs} V source is switched across R = ${Rr} Ω in series with L = ${si(L, 'H')}. How long until the current reaches ${x * 100}% of its final value?`, v: t, u: 's', w: [tau * x, tau * ln(1 / x), 5 * tau], h: 'i(t) = I_f(1 − e^(−t/τ)), τ = L/R. Solve 1 − e^(−t/τ) = fraction.', s: `τ = L/R = ${si(tau, 's')}\ne^(−t/τ) = ${sig(1 - x)}\nt = τ·ln(1/${sig(1 - x)}) = ${si(t, 's')}` }; },
          () => { const Vs = pick([10, 12, 24]), R1 = res(), R2 = res(); const ask = ri(0, 2);
            const p = `At t = 0 a switch connects ${Vs} V through R₁ = ${ohm(R1)} to node X. From X to ground are R₂ = ${ohm(R2)} and an uncharged capacitor C, in parallel. `;
            if (ask === 0) return { p: p + 'What is the source current at t = 0⁺?', v: Vs / R1, u: 'A', w: [Vs / (R1 + R2), Vs / R2, 0.5 * Vs / R1], h: 'An uncharged capacitor acts as a short circuit at t = 0⁺.', s: `C shorts X to ground at 0⁺, bypassing R₂\nI = ${Vs}/${ohm(R1)} = ${si(Vs / R1, 'A')}` };
            if (ask === 1) return { p: p + 'What is the source current after a long time?', v: Vs / (R1 + R2), u: 'A', w: [Vs / R1, Vs / R2, Vs / par(R1, R2)], h: 'In DC steady state a capacitor carries no current.', s: `C is open: I = ${Vs}/(${ohm(R1)} + ${ohm(R2)}) = ${si(Vs / (R1 + R2), 'A')}` };
            return { p: p + 'What is the capacitor voltage after a long time?', v: Vs * R2 / (R1 + R2), u: 'V', w: [Vs, Vs * R1 / (R1 + R2), 0.632 * Vs], h: 'C is open in steady state, so R₁ and R₂ form a divider.', s: `v_C(∞) = ${Vs} × ${ohm(R2)}/(${ohm(R1)} + ${ohm(R2)}) = ${V(Vs * R2 / (R1 + R2))}` }; },
          () => { const R1 = res(), R2 = res(), Cc = pick([0.1, 0.47, 1, 2.2, 10]) * 1e-6; const tau = par(R1, R2) * Cc;
            return { p: `A source V_s feeds R₁ = ${ohm(R1)} to node X; R₂ = ${ohm(R2)} and C = ${si(Cc, 'F')} both run from X to ground. What is the time constant of the capacitor voltage?`, v: tau, u: 's', w: [(R1 + R2) * Cc, R1 * Cc, R2 * Cc], h: 'τ = R_th·C, where R_th is what C sees with the source shorted.', s: `R_th = R₁∥R₂ = ${ohm(par(R1, R2))}\nτ = ${ohm(par(R1, R2))} × ${si(Cc, 'F')} = ${si(tau, 's')}` }; },
        ] },
      { id: 'reson', name: 'Resonance', ref: ['Electrical and Computer Engineering', 'resonance', 'quality factor'],
        tip: 'Resonance happens when X_L = X_C: ω₀ = 1/√(LC), f₀ = 1/(2π√(LC)). A series RLC at resonance has its minimum impedance (just R) and maximum current; a parallel RLC has its maximum impedance. Series: Q = ω₀L/R = (1/R)√(L/C) and bandwidth = f₀/Q = R/(2πL).',
        g: [
          () => { const L = pick([1, 2.2, 10, 47, 100]) * 1e-3, Cc = pick([1, 10, 47, 100, 220]) * 1e-9; const f0 = 1 / (2 * PI * sq(L * Cc));
            return { p: `What is the resonant frequency of L = ${si(L, 'H')} and C = ${si(Cc, 'F')}?`, v: f0, u: 'Hz', w: [1 / sq(L * Cc), 1 / (2 * PI * L * Cc), 2 * PI / sq(L * Cc)], h: 'f₀ = 1/(2π√(LC)). 1/√(LC) is in rad/s.', s: `√(LC) = ${sig(sq(L * Cc))} s\nf₀ = 1/(2π × ${sig(sq(L * Cc))}) = ${si(f0, 'Hz')}` }; },
          () => { const Rr = pick([5, 10, 20, 50]), L = pick([1, 10, 47, 100]) * 1e-3, Cc = pick([10, 47, 100, 470]) * 1e-9; const Q = sq(L / Cc) / Rr, f0 = 1 / (2 * PI * sq(L * Cc)), BW = Rr / (2 * PI * L); const ask = ri(0, 1);
            const p = `A series RLC has R = ${Rr} Ω, L = ${si(L, 'H')} and C = ${si(Cc, 'F')}. `;
            return ask ? { p: p + 'What is its quality factor Q?', v: Q, f: 'p', w: [Rr * sq(Cc / L), sq(L / Cc), 1 / (Rr * sq(L * Cc))], h: 'Series: Q = (1/R)√(L/C) = ω₀L/R.', s: `√(L/C) = ${sig(sq(L / Cc))} Ω\nQ = ${sig(sq(L / Cc))}/${Rr} = ${sig(Q)}` }
              : { p: p + 'What is its bandwidth in hertz?', v: BW, u: 'Hz', w: [Rr / L, f0 * Q, f0 / (2 * Q)], h: 'BW = f₀/Q = R/(2πL).', s: `BW = ${Rr}/(2π × ${si(L, 'H')}) = ${si(BW, 'Hz')}` }; },
        ],
        cq: [
          { q: 'At resonance, the impedance of a series RLC circuit is:', a: 'Purely resistive and at its minimum', w: ['Purely resistive and at its maximum', 'Purely inductive', 'Zero'], s: 'X_L and X_C cancel, leaving only R, which is the smallest |Z| gets.' },
          { q: 'At resonance, a parallel LC tank fed by a current source has:', a: 'Maximum impedance', w: ['Minimum impedance', 'Zero voltage across it', 'Current in phase only in the inductor'], s: 'The inductor and capacitor currents cancel, so the source sees a (theoretically infinite) high impedance.' },
          { q: 'Doubling the resistance of a series RLC circuit does what to its bandwidth?', a: 'Doubles it', w: ['Halves it', 'Leaves it unchanged', 'Quadruples it'], s: 'BW = R/(2πL), proportional to R. Lower Q means a wider bandwidth.' },
        ] },
      { id: 'laplace', name: 'Laplace and transfer functions', ref: ['Electrical and Computer Engineering', 'Laplace transform', 'final value theorem'],
        tip: 'Transfer function H(s) = Y(s)/X(s). Poles (roots of the denominator) set the natural response: left-half-plane poles decay. Final value theorem: f(∞) = lim s→0 of s·F(s), valid only if the poles of sF(s) are in the left half-plane. Inverse transforms come from partial fractions and the table: 1/(s + a) ↔ e^(−at).',
        g: [
          () => { const K = ri(2, 20), a = ri(1, 6), b = ri(1, 8), c = ri(2, 9); const v = K * a / (b * c);
            return { p: `F(s) = ${K}(s + ${a}) / [s(s + ${b})(s + ${c})]. What is f(∞)?`, v, f: 'p', w: [K / (b * c), K * a, K * a / (b + c)], h: 'f(∞) = lim s→0 of s·F(s).', s: `s·F(s) = ${K}(s + ${a})/[(s + ${b})(s + ${c})]\nAt s = 0: ${K}·${a}/(${b}·${c}) = ${sig(v)}` }; },
          () => { const a = ri(1, 4), b = a + ri(1, 5), K = pick([2, 4, 6, 10, 12]), t = pick([0.1, 0.2, 0.5, 1]); const f = K / (b - a) * (Math.exp(-a * t) - Math.exp(-b * t));
            return { p: `F(s) = ${K} / [(s + ${a})(s + ${b})]. What is f(t) at t = ${t} s?`, v: f, f: 'p', w: [K * (Math.exp(-a * t) - Math.exp(-b * t)), K * Math.exp(-(a + b) * t), K / (b - a) * (Math.exp(-a * t) + Math.exp(-b * t))], h: 'Partial fractions: A/(s + a) + B/(s + b), then each term becomes an exponential.', s: `A = ${K}/(${b} − ${a}) = ${sig(K / (b - a))}, B = −A\nf(t) = ${sig(K / (b - a))}(e^(−${a}t) − e^(−${b}t))\nf(${t}) = ${sig(f)}` }; },
          () => { const K = pick([2, 5, 10]), tau = pick([0.1, 0.5, 2]), U = pick([1, 2, 5]), n = pick([1, 2, 3]); const y = K * U * (1 - Math.exp(-n));
            return { p: `H(s) = ${K}/(${tau}s + 1) receives a step of height ${U} at t = 0. What is the output at t = ${sig(n * tau)} s?`, v: y, f: 'p', w: [K * U, K * U * Math.exp(-n), U * (1 - Math.exp(-n))], h: 'First-order step response: y(t) = K·U(1 − e^(−t/τ)).', s: `τ = ${tau} s, so t = ${n}τ\ny = ${K}·${U}(1 − e^(−${n})) = ${sig(y)}` }; },
          () => { const cplx = ri(0, 1); const z = ri(1, 9); if (cplx) { const sg = ri(1, 5), wd = ri(1, 8); const b = 2 * sg, c = sg * sg + wd * wd;
              return { p: `Find the poles of H(s) = (s + ${z}) / (s² + ${b}s + ${c}).`, c: `s = −${sg} ± j${wd}`, w: [`s = ${sg} ± j${wd}`, `s = −${z}`, `s = −${b} ± j${c}`, `s = −${sg} ± j${sg + wd}`], h: 'Poles are the roots of the denominator. Use the quadratic formula.', s: `s = [−${b} ± √(${b * b} − ${4 * c})]/2 = −${sg} ± j${wd}` }; }
            const p1 = ri(1, 6); let p2 = ri(1, 9); while (p2 === p1) p2 = ri(1, 9); const b = p1 + p2, c = p1 * p2; const lo = Math.min(p1, p2), hi = Math.max(p1, p2);
            return { p: `Find the poles of H(s) = (s + ${z}) / (s² + ${b}s + ${c}).`, c: `s = −${lo}, −${hi}`, w: [`s = ${lo}, ${hi}`, `s = −${z}`, `s = −${b}, −${c}`, `s = −${lo + 1}, −${hi - 1}`], h: 'Poles are the roots of the denominator. Factor it.', s: `s² + ${b}s + ${c} = (s + ${p1})(s + ${p2})\nPoles: s = −${lo}, −${hi}. The zero at s = −${z} is not a pole.` }; },
        ] },
    ] });

  U({ n: 8, id: 'sig', title: 'Signal processing', q: '5–8', mid: 6.5, ch: 'Chapter 8: Signal Processing',
    industry: 'Every ADC front end, audio path and sensor filter is built on sampling theory and these filter basics.',
    skills: [
      { id: 'samp', name: 'Sampling and aliasing', ref: ['Electrical and Computer Engineering', 'sampling', 'Nyquist'],
        tip: 'Sample at more than twice the highest frequency present (the Nyquist rate is 2f_max). Multiplying two tones creates sum and difference frequencies, so the highest one is f₁ + f₂. A tone above fs/2 folds back: its apparent frequency is |f − k·fs| for the k that lands it in 0 to fs/2. An N-point DFT has bin spacing fs/N.',
        g: [
          () => { const f1 = pick([1, 2, 3, 5, 8]) * 1e3, f2 = pick([200, 400, 500, 700]); const prod = ri(0, 1); const fmax = prod ? f1 + f2 : Math.max(f1, f2);
            return { p: prod ? `What is the Nyquist rate for x(t) = cos(2π·${f1}t)·cos(2π·${f2}t)?` : `What is the Nyquist rate for x(t) = cos(2π·${f1}t) + cos(2π·${f2}t)?`, v: 2 * fmax, u: 'Hz', w: prod ? [2 * Math.max(f1, f2), 2 * (f1 - f2), f1 + f2] : [2 * (f1 + f2), Math.max(f1, f2), 4 * Math.max(f1, f2)], h: prod ? 'A product of cosines equals half the sum of cosines at f₁ + f₂ and f₁ − f₂.' : 'A sum of tones contains only those tones.', s: prod ? `Components at ${si(f1 - f2, 'Hz')} and ${si(f1 + f2, 'Hz')}\nNyquist rate = 2 × ${si(f1 + f2, 'Hz')} = ${si(2 * fmax, 'Hz')}` : `Highest tone ${si(fmax, 'Hz')} → Nyquist rate ${si(2 * fmax, 'Hz')}` }; },
          () => { const fs = pick([8, 10, 20, 44.1, 48]) * 1e3; let f; do { f = Math.round(fs * (0.55 + FE.h.rnd() * 0.9) / 100) * 100; } while (Math.abs(f - fs) < 200); const k = Math.round(f / fs), fa = Math.abs(f - k * fs);
            return { p: `A ${si(f, 'Hz')} tone is sampled at ${si(fs, 'Hz')} with no anti-alias filter. At what frequency does it appear?`, v: fa, u: 'Hz', w: [f, f + fs, fs / 2, 2 * fs - f], h: 'Fold it back: find the multiple of fs nearest the tone and take the difference.', s: `Nearest multiple of fs: ${k}×${si(fs, 'Hz')}\n|${si(f, 'Hz')} − ${si(k * fs, 'Hz')}| = ${si(fa, 'Hz')}` }; },
          () => { const fs = pick([1000, 8000, 10000, 48000]), N = pick([256, 512, 1000, 1024, 2048]); const df = fs / N;
            return { p: `A ${N}-point DFT is taken of data sampled at ${si(fs, 'Hz')}. What is the frequency spacing between bins?`, v: df, u: 'Hz', w: [fs / (2 * N), 2 * fs / N, N / fs], h: 'Δf = fs/N, the reciprocal of the record length.', s: `Δf = ${fs}/${N} = ${si(df, 'Hz')}` }; },
        ] },
      { id: 'afilt', name: 'Analog filters', ref: ['Electrical and Computer Engineering', 'first-order low-pass', 'cutoff frequency'],
        tip: 'A first-order RC low-pass has f_c = 1/(2πRC) and |H| = 1/√(1 + (f/f_c)²): it is −3 dB at f_c and falls 20 dB per decade above it. Swap R and C for a high-pass. Read the filter type from H(s): a constant numerator is low-pass, s or s² up top is high-pass, s over a quadratic is band-pass, and s² + ω₀² on top is band-stop (notch).',
        g: [
          () => { const Rr = res(100, 47000), Cc = pick([1, 10, 47, 100]) * 1e-9 * pick([1, 10, 100]); const fc = 1 / (2 * PI * Rr * Cc);
            return { p: `What is the cutoff frequency of an RC low-pass filter with R = ${ohm(Rr)} and C = ${si(Cc, 'F')}?`, v: fc, u: 'Hz', w: [1 / (Rr * Cc), 1 / (4 * PI * Rr * Cc), 2 * PI / (Rr * Cc)], h: 'f_c = 1/(2πRC). 1/(RC) is the corner in rad/s.', s: `RC = ${si(Rr * Cc, 's')}\nf_c = 1/(2π·RC) = ${si(fc, 'Hz')}` }; },
          () => { const mm = pick([0.5, 1.5, 2, 3, 4]), hp = ri(0, 1); const G = hp ? -10 * lg(1 + 1 / (mm * mm)) : -10 * lg(1 + mm * mm);
            return { p: `A first-order ${hp ? 'high' : 'low'}-pass filter has a cutoff of f_c. What is its gain at f = ${mm}·f_c?`, v: G, u: 'dB', f: 'p', w: [hp ? 20 * lg(Math.min(mm, 1)) - 3 : -20 * lg(mm), -3, 20 * lg(1 / (1 + mm)), hp ? -10 * lg(1 + mm * mm) : -10 * lg(1 + 1 / (mm * mm))], h: hp ? '|H| = (f/f_c)/√(1 + (f/f_c)²).' : '|H| = 1/√(1 + (f/f_c)²); in dB that is −10·log₁₀(1 + (f/f_c)²).', s: hp ? `|H| = ${mm}/√(1 + ${sig(mm * mm)}) = ${sig(10 ** (G / 20))}\n= ${sig(G)} dB` : `|H| = 1/√(1 + ${sig(mm * mm)}) = ${sig(10 ** (G / 20))}\n= ${sig(G)} dB` }; },
        ],
        cq: [
          { q: 'H(s) = s/(s + ω_c) is what kind of filter?', a: 'First-order high-pass', w: ['First-order low-pass', 'Band-pass', 'All-pass'], s: 'At s = 0 the output is zero and at high frequency H → 1: high-pass.' },
          { q: 'H(s) = (s² + ω₀²)/(s² + (ω₀/Q)s + ω₀²) is what kind of filter?', a: 'Band-stop (notch)', w: ['Band-pass', 'Low-pass', 'High-pass'], s: 'The numerator is zero at s = jω₀, so that one frequency is rejected while DC and high frequencies pass.' },
          { q: 'H(s) = (ω₀/Q)s/(s² + (ω₀/Q)s + ω₀²) is what kind of filter?', a: 'Band-pass', w: ['Band-stop', 'Low-pass', 'High-pass'], s: 'Zero at DC (the s on top), rolls off at high frequency, and peaks at ω₀.' },
          { q: 'Above its cutoff, a second-order low-pass filter rolls off at about:', a: '−40 dB per decade', w: ['−20 dB per decade', '−6 dB per decade', '−3 dB per decade'], s: 'Each pole contributes −20 dB/decade, and second order has two poles.' },
        ] },
      { id: 'dfilt', name: 'Digital filters', ref: ['Electrical and Computer Engineering', 'difference equation', 'z-transform'],
        tip: 'A difference equation computes y[n] from current and past inputs (FIR) and also past outputs (IIR). Work sample by sample and keep a table. In H(z), a causal system is stable when every pole is strictly inside the unit circle |z| = 1. y[n] = x[n] + a·y[n−1] has impulse response aⁿ.',
        g: [
          () => { const b = [ri(1, 3), ri(-2, 3), ri(-2, 2)], x = [ri(-3, 4), ri(-3, 4), ri(-3, 4), ri(-3, 4)], n = pick([2, 3]); const y = k => b[0] * (x[k] ?? 0) + b[1] * (x[k - 1] ?? 0) + b[2] * (x[k - 2] ?? 0);
            return { p: `y[n] = ${b[0]}x[n] ${b[1] < 0 ? '−' : '+'} ${Math.abs(b[1])}x[n−1] ${b[2] < 0 ? '−' : '+'} ${Math.abs(b[2])}x[n−2]. Input x[0..3] = ${x.map(m).join(', ')} (zero before n = 0). What is y[${n}]?`, v: y(n), f: 'int', w: [b[0] * x[n - 2] + b[1] * x[n - 1] + b[2] * x[n], y(n - 1), b[0] * x[n] + b[1] * x[n] + b[2] * x[n], y(n) + b[2]], h: 'Line up the coefficients with x[n], x[n−1], x[n−2] for that n.', s: `y[${n}] = ${b[0]}(${m(x[n])}) + ${m(b[1])}(${m(x[n - 1])}) + ${m(b[2])}(${m(x[n - 2])}) = ${m(y(n))}` }; },
          () => { const a = pick([0.5, 0.8, -0.5, 0.25, 0.9]), N = ri(2, 5); const y = (1 - a ** (N + 1)) / (1 - a);
            return { p: `y[n] = x[n] + ${a}·y[n−1], starting at rest. The input is a unit step. What is y[${N}]?`, v: y, f: 'p', n: 4, w: [a ** N, (1 - a ** N) / (1 - a), 1 / (1 - a)], h: 'Iterate from y[0] = 1. Each step: y = 1 + a·(previous y).', s: Array.from({ length: N + 1 }, (_, k) => `y[${k}] = ${sig((1 - a ** (k + 1)) / (1 - a), 4)}`).join('\n') }; },
          () => { const kind = pick(['s', 's', 'u', 'm']); let p1, p2; if (kind === 's') { p1 = pick([0.2, 0.5, -0.4, 0.8, -0.9]); p2 = pick([0.1, -0.3, 0.6, 0.9]); } else if (kind === 'u') { p1 = pick([1.2, -1.5, 2]); p2 = pick([0.5, -0.2]); } else { p1 = pick([1, -1]); p2 = pick([0.5, -0.4]); }
            const a1 = -(p1 + p2), a2 = p1 * p2; const fx = x => (x < 0 ? '− ' : '+ ') + sig(Math.abs(x));
            const ans = { s: 'Stable: both poles are inside the unit circle', u: 'Unstable: a pole is outside the unit circle', m: 'Marginally stable: a pole is on the unit circle' }[kind];
            return { p: `A causal filter has H(z) = 1 / (1 ${fx(a1)}z⁻¹ ${fx(a2)}z⁻²). Is it stable?`, c: ans, w: ['Stable: both poles are inside the unit circle', 'Unstable: a pole is outside the unit circle', 'Marginally stable: a pole is on the unit circle', 'Stability depends on the input signal'].filter(x => x !== ans), h: 'Multiply through by z² and find the roots of z² + a₁z + a₂.', s: `z² ${fx(a1)}z ${fx(a2)} = (z ${fx(-p1)})(z ${fx(-p2)})\nPoles at ${sig(p1)} and ${sig(p2)}` }; },
        ] },
    ] });

  U({ n: 9, id: 'elec', title: 'Electronics', q: '7–11', mid: 9, ch: 'Chapter 9: Electronics',
    industry: 'Biasing, op-amp stages, converters and sensor bridges are the daily work of hardware design jobs.',
    skills: [
      { id: 'diode', name: 'Diodes and rectifiers', ref: ['Electrical and Computer Engineering', 'diode', 'Zener'],
        tip: 'Model a forward-biased silicon diode as a 0.7 V drop. A Zener regulator holds V_Z; the series resistor carries (V_s − V_Z)/R_s, the load takes V_Z/R_L, and the Zener takes the rest. With a capacitor filter, ripple ≈ I_load/(f·C) for half-wave and I_load/(2f·C) for full-wave.',
        g: [
          () => { const Vs = pick([5, 9, 12, 15]), n = pick([1, 2]), Rr = res(220, 4700); const I = (Vs - 0.7 * n) / Rr;
            return { p: `A ${Vs} V source drives ${n === 1 ? 'one silicon diode' : 'two silicon diodes in series'} (forward biased, 0.7 V each) and a ${ohm(Rr)} resistor. What is the current?`, v: I, u: 'A', w: [Vs / Rr, n === 2 ? (Vs - 0.7) / Rr : (Vs + 0.7) / Rr, n === 2 ? (Vs + 1.4) / Rr : (Vs - 1.4) / Rr], h: 'Subtract every diode drop from the source before dividing by R.', s: `I = (${Vs} − ${sig(0.7 * n)})/${ohm(Rr)} = ${si(I, 'A')}` }; },
          () => { let Vs, Vz, Rs, RL, Iz; do { Vs = pick([12, 15, 18, 24]); Vz = pick([5.1, 6.2, 9.1]); Rs = pick([100, 150, 220, 330, 470]); RL = res(470, 4700); Iz = (Vs - Vz) / Rs - Vz / RL; } while (Iz <= 0.002);
            return { p: `A Zener regulator has V_s = ${Vs} V, R_s = ${Rs} Ω, V_Z = ${Vz} V and a ${ohm(RL)} load. What is the Zener current?`, v: Iz, u: 'A', w: [(Vs - Vz) / Rs, Vz / RL, Vs / Rs - Vz / RL], h: 'I_Rs = (V_s − V_Z)/R_s. The load takes V_Z/R_L. The Zener takes the difference.', s: `I_Rs = (${Vs} − ${Vz})/${Rs} = ${si((Vs - Vz) / Rs, 'A')}\nI_L = ${Vz}/${ohm(RL)} = ${si(Vz / RL, 'A')}\nI_Z = ${si(Iz, 'A')}` }; },
          () => { const I = pick([0.1, 0.25, 0.5, 1, 2]), Cc = pick([470, 1000, 2200, 4700]) * 1e-6, full = ri(0, 1), f = 60; const dv = I / ((full ? 2 : 1) * f * Cc);
            return { p: `A ${full ? 'full' : 'half'}-wave rectifier on 60 Hz mains feeds ${si(I, 'A')} into a load through a ${si(Cc, 'F')} filter capacitor. About how much peak-to-peak ripple is there?`, v: dv, u: 'V', w: [I / ((full ? 1 : 2) * f * Cc), I / (2 * PI * f * Cc), I / (4 * f * Cc)], h: 'Between charging peaks the capacitor alone supplies the load: ΔV ≈ I·Δt/C.', s: `Recharge every ${full ? '1/120' : '1/60'} s\nΔV ≈ ${si(I, 'A')}/(${full ? 120 : 60} × ${si(Cc, 'F')}) = ${V(dv)}` }; },
        ] },
      { id: 'bjt', name: 'BJT amplifiers', ref: ['Electrical and Computer Engineering', 'bipolar junction transistor', 'transconductance'],
        tip: 'In the active region: I_C = βI_B, I_E = (β + 1)I_B, V_BE ≈ 0.7 V. Find the DC operating point first, and check V_CE > V_CE,sat (≈0.2 V), otherwise the transistor is saturated. Small signal: g_m = I_C/V_T (V_T ≈ 26 mV at room temperature), r_π = β/g_m, and a common-emitter gain ≈ −g_m·R_C (or −R_C/(r_e + R_E) with an emitter resistor).',
        g: [
          () => { const IB = pick([10, 20, 25, 40, 50]) * 1e-6, b = pick([50, 80, 100, 150, 200]); const IE = (b + 1) * IB;
            return { p: `A BJT in the active region has I_B = ${si(IB, 'A')} and β = ${b}. What is I_E?`, v: IE, u: 'A', w: [b * IB, (b - 1) * IB, IB * b / (b + 1)], h: 'I_E = I_B + I_C = (β + 1)I_B.', s: `I_C = ${b} × ${si(IB, 'A')} = ${si(b * IB, 'A')}\nI_E = ${si(IE, 'A')}` }; },
          () => { let VCC, RB, RC, b, IB, IC, VCE; do { VCC = pick([9, 12, 15]); RB = res(100000, 1000000); RC = res(1000, 4700); b = pick([50, 100, 150, 200]); IB = (VCC - 0.7) / RB; IC = b * IB; VCE = VCC - IC * RC; } while (VCE < 1 || VCE > VCC - 1);
            return { p: `Fixed bias: V_CC = ${VCC} V, R_B = ${ohm(RB)} from V_CC to the base, R_C = ${ohm(RC)}, emitter grounded, β = ${b}. What is V_CE?`, v: VCE, u: 'V', w: [VCC - IB * RC, VCC - VCC / RB * b * RC, IC * RC], h: 'I_B = (V_CC − 0.7)/R_B → I_C = βI_B → V_CE = V_CC − I_C·R_C.', s: `I_B = ${sig(VCC - 0.7)}/${ohm(RB)} = ${si(IB, 'A')}\nI_C = ${si(IC, 'A')}\nV_CE = ${VCC} − ${si(IC, 'A')} × ${ohm(RC)} = ${V(VCE)} (active)` }; },
          () => { const IC = pick([0.5, 1, 2, 5]) * 1e-3, RC = res(1000, 10000); const gm = IC / 0.026, Av = gm * RC;
            return { p: `A common-emitter stage (emitter bypassed) has I_C = ${si(IC, 'A')} and R_C = ${ohm(RC)}. Ignoring r_o, what is the magnitude of its voltage gain? (V_T = 26 mV)`, v: Av, u: 'V/V', f: 'p', w: [IC * RC / 0.7, IC * RC, Av / 100], h: 'g_m = I_C/V_T, then |A_v| = g_m·R_C.', s: `g_m = ${si(IC, 'A')}/26 mV = ${si(gm, 'S')}\n|A_v| = ${si(gm, 'S')} × ${ohm(RC)} = ${sig(Av)} V/V` }; },
          () => { const IC = pick([1, 2, 5]) * 1e-3, RC = res(2200, 10000), RE = pick([100, 220, 470, 1000]); const re = 0.026 / IC, Av = RC / (re + RE);
            return { p: `A common-emitter stage has I_C = ${si(IC, 'A')}, R_C = ${ohm(RC)} and an unbypassed R_E = ${ohm(RE)}. What is the magnitude of its voltage gain? (V_T = 26 mV)`, v: Av, u: 'V/V', f: 'p', w: [RC / re, RC / RE * 2, RC * IC / 0.026 / (1 + RE)], h: '|A_v| ≈ R_C/(r_e + R_E), with r_e = V_T/I_E ≈ V_T/I_C.', s: `r_e = 26 mV/${si(IC, 'A')} = ${ohm(re)}\n|A_v| = ${ohm(RC)}/(${ohm(re)} + ${ohm(RE)}) = ${sig(Av)} V/V` }; },
        ] },
      { id: 'mos', name: 'MOSFETs', ref: ['Electrical and Computer Engineering', 'MOSFET', 'saturation region'],
        tip: 'For an n-channel enhancement MOSFET: cutoff when V_GS < V_t; triode when V_DS < V_GS − V_t; saturation when V_DS ≥ V_GS − V_t. In saturation, with the Handbook form, i_D = K(V_GS − V_t)², and g_m = 2K(V_GS − V_t) = 2√(K·I_D). Check the region before you use a formula.',
        g: [
          () => { const K = pick([0.25, 0.5, 1, 2]) * 1e-3, Vt = pick([0.5, 0.8, 1, 1.5]), VGS = Vt + pick([0.5, 1, 1.5, 2, 3]); const ID = K * (VGS - Vt) ** 2;
            return { p: `An NMOS in saturation has K = ${si(K, 'A/V²')}, V_t = ${Vt} V and V_GS = ${sig(VGS)} V, with i_D = K(V_GS − V_t)². What is I_D?`, v: ID, u: 'A', w: [K * VGS * VGS, K * (VGS - Vt), K / 2 * (VGS - Vt) ** 2], h: 'Overdrive first: V_ov = V_GS − V_t. Then square it.', s: `V_ov = ${sig(VGS - Vt)} V\nI_D = ${si(K, 'A/V²')} × ${sig(VGS - Vt)}² = ${si(ID, 'A')}` }; },
          () => { const Vt = pick([0.7, 1, 1.5]); const kind = pick(['Cutoff', 'Triode (ohmic)', 'Saturation (active)']); let VGS, VDS; if (kind === 'Cutoff') { VGS = Vt - pick([0.2, 0.4, 0.5]); VDS = pick([2, 5, 10]); } else if (kind === 'Triode (ohmic)') { VGS = Vt + pick([2, 3, 4]); VDS = pick([0.2, 0.5, 1]); } else { VGS = Vt + pick([0.5, 1, 1.5]); VDS = pick([3, 5, 8]); }
            return { p: `An n-channel enhancement MOSFET has V_t = ${Vt} V, V_GS = ${sig(VGS)} V and V_DS = ${VDS} V. Which region is it in?`, c: kind, w: ['Cutoff', 'Triode (ohmic)', 'Saturation (active)', 'Breakdown'].filter(x => x !== kind), h: 'Compare V_GS with V_t, then V_DS with V_GS − V_t.', s: `V_GS − V_t = ${sig(VGS - Vt)} V\n${kind === 'Cutoff' ? 'V_GS < V_t → no channel' : kind.startsWith('Triode') ? `V_DS = ${VDS} V < ${sig(VGS - Vt)} V → triode` : `V_DS = ${VDS} V ≥ ${sig(VGS - Vt)} V → saturation`}` }; },
          () => { const K = pick([0.5, 1, 2]) * 1e-3, Vov = pick([0.25, 0.5, 1, 1.5]); const ID = K * Vov * Vov, gm = 2 * K * Vov;
            return { p: `An NMOS in saturation carries I_D = ${si(ID, 'A')} with an overdrive V_GS − V_t = ${Vov} V. What is g_m?`, v: gm, u: 'S', w: [ID / Vov, 2 * ID / (Vov + 1), K * Vov * Vov], h: 'g_m = ∂i_D/∂v_GS = 2K(V_GS − V_t) = 2I_D/(V_GS − V_t).', s: `g_m = 2 × ${si(ID, 'A')}/${Vov} V = ${si(gm, 'S')}` }; },
        ] },
      { id: 'opamp', name: 'Op amps', ref: ['Electrical and Computer Engineering', 'operational amplifier', 'inverting'],
        tip: 'Ideal op amp with negative feedback: no input current, and V₊ = V₋. Inverting: A = −R_f/R_in. Non-inverting: A = 1 + R_f/R_g. Summing: V_o = −R_f(V₁/R₁ + V₂/R₂). Integrator: V_o = −(1/RC)∫v_in dt. When in doubt, write KCL at the inverting node.',
        g: [
          () => { const Rin = res(1000, 10000), Rf = res(10000, 100000), Vin = pick([0.05, 0.1, 0.2, 0.5, -0.1, -0.25]); const G = Rf / Rin; if (Math.abs(G * Vin) > 14) return FE.units[8].skills[3].g[1](); const Vo = -G * Vin;
            return { p: `An inverting amplifier has R_in = ${ohm(Rin)} and R_f = ${ohm(Rf)}. What is V_out for V_in = ${V(Vin)}?`, v: Vo, u: 'V', w: [G * Vin, -Vin * Rin / Rf, (1 + G) * Vin], h: 'A = −R_f/R_in.', s: `A = −${ohm(Rf)}/${ohm(Rin)} = ${sig(-G)}\nV_out = ${sig(-G)} × ${V(Vin)} = ${V(Vo)}` }; },
          () => { const Rg = res(1000, 10000), Rf = res(1000, 47000), Vin = pick([0.1, 0.2, 0.5, 1]); const Vo = (1 + Rf / Rg) * Vin;
            return { p: `A non-inverting amplifier has R_g = ${ohm(Rg)} to ground and R_f = ${ohm(Rf)} in feedback. What is V_out for V_in = ${V(Vin)}?`, v: Vo, u: 'V', w: [Rf / Rg * Vin, -Rf / Rg * Vin, Vin * Rg / (Rf + Rg)], h: 'A = 1 + R_f/R_g.', s: `A = 1 + ${ohm(Rf)}/${ohm(Rg)} = ${sig(1 + Rf / Rg)}\nV_out = ${V(Vo)}` }; },
          () => { const Rf = pick([10, 20, 47, 100]) * 1e3, R1 = pick([10, 20, 47, 100]) * 1e3, R2 = pick([10, 22, 33, 100]) * 1e3, V1 = pick([0.1, 0.2, 0.5, -0.3]), V2 = pick([0.1, 0.3, -0.2, 0.4]); const Vo = -Rf * (V1 / R1 + V2 / R2);
            return { p: `A summing amplifier has R_f = ${ohm(Rf)}, with V₁ = ${V(V1)} through R₁ = ${ohm(R1)} and V₂ = ${V(V2)} through R₂ = ${ohm(R2)}. What is V_out?`, v: Vo, u: 'V', w: [-Vo, -Rf * (V1 + V2) / (R1 + R2), -(V1 + V2)], h: 'The inverting node is a virtual ground: each input contributes current Vᵢ/Rᵢ.', s: `V_out = −${ohm(Rf)}(${V(V1)}/${ohm(R1)} + ${V(V2)}/${ohm(R2)}) = ${V(Vo)}` }; },
          () => { const R1 = res(1000, 10000), R2 = res(10000, 100000), V1 = pick([1, 1.5, 2]), V2 = V1 + pick([0.05, 0.1, -0.1, 0.2]); const Vo = R2 / R1 * (V2 - V1);
            return { p: `A difference amplifier uses R₁ = ${ohm(R1)} at both inputs and R₂ = ${ohm(R2)} for both the feedback and the ground leg. With V₁ = ${sig(V1)} V on the inverting side and V₂ = ${sig(V2)} V on the non-inverting side, what is V_out?`, v: Vo, u: 'V', w: [-Vo, (1 + R2 / R1) * (V2 - V1), V2 - V1], h: 'With matched ratios, V_out = (R₂/R₁)(V₂ − V₁).', s: `V_out = ${sig(R2 / R1)} × (${sig(V2)} − ${sig(V1)}) = ${V(Vo)}` }; },
          () => { const Rr = res(10000, 100000), Cc = pick([0.1, 0.47, 1]) * 1e-6, Vin = pick([0.1, 0.2, 0.5, 1]), t = pick([1, 2, 5, 10]) * 1e-3; const Vo = -Vin * t / (Rr * Cc); if (Math.abs(Vo) > 14) return FE.units[8].skills[3].g[0]();
            return { p: `An ideal integrator has R = ${ohm(Rr)} and C = ${si(Cc, 'F')}, starting at 0 V. A constant ${V(Vin)} is applied. What is V_out after ${si(t, 's')}?`, v: Vo, u: 'V', w: [-Vo, -Vin * Rr * Cc / t, -Vin * t * Rr * Cc * 1e6], h: 'V_out = −(1/RC)∫V_in dt = −V_in·t/(RC) for a constant input.', s: `RC = ${si(Rr * Cc, 's')}\nV_out = −${V(Vin)} × ${si(t, 's')}/${si(Rr * Cc, 's')} = ${V(Vo)}` }; },
        ] },
      { id: 'pwr', name: 'Power electronics', ref: ['Electrical and Computer Engineering', 'buck converter', 'boost'],
        tip: 'Ideal DC-DC converters in continuous conduction: buck V_o = D·V_in; boost V_o = V_in/(1 − D); buck-boost |V_o| = V_in·D/(1 − D) (inverted). A bridge rectifier averages 2V_m/π ≈ 0.9·V_rms. Real converters lose a little to switch and diode drops, but the exam uses the ideal forms.',
        g: [
          () => { const Vin = pick([12, 24, 48]), D = pick([0.25, 0.4, 0.5, 0.6, 0.75]); const ask = ri(0, 1); const Vo = D * Vin;
            return ask ? { p: `A buck converter steps ${Vin} V down to ${sig(Vo)} V. What duty cycle is needed?`, v: D, f: 'p', w: [1 - D, Vo / (Vin + Vo), Vin / Vo / 10], h: 'Buck: V_o = D·V_in.', s: `D = ${sig(Vo)}/${Vin} = ${D}` }
              : { p: `An ideal buck converter runs from ${Vin} V at D = ${D}. What is V_out?`, v: Vo, u: 'V', w: [Vin / (1 - D), Vin * (1 - D), Vin * D / (1 - D)], h: 'Buck: V_o = D·V_in.', s: `V_o = ${D} × ${Vin} = ${V(Vo)}` }; },
          () => { const Vin = pick([5, 12, 24]), D = pick([0.2, 0.4, 0.5, 0.6, 0.75]); const Vo = Vin / (1 - D);
            return { p: `An ideal boost converter runs from ${Vin} V at D = ${D}. What is V_out?`, v: Vo, u: 'V', w: [D * Vin, Vin * D / (1 - D), Vin * (1 + D)], h: 'Boost: V_o = V_in/(1 − D).', s: `V_o = ${Vin}/(1 − ${D}) = ${V(Vo)}` }; },
          () => { const Vin = pick([12, 24, 48]), D = pick([0.25, 0.4, 0.6, 0.7]); const Vo = Vin * D / (1 - D);
            return { p: `An ideal buck-boost converter runs from ${Vin} V at D = ${D}. What is the magnitude of V_out?`, v: Vo, u: 'V', w: [D * Vin, Vin / (1 - D), Vin * (1 - D) / D], h: '|V_o| = V_in·D/(1 − D). The output polarity is inverted.', s: `|V_o| = ${Vin} × ${D}/${sig(1 - D)} = ${V(Vo)}` }; },
          () => { const Vr = pick([12, 24, 120, 240]); const Vm = sq(2) * Vr, a = 2 * Vm / PI;
            return { p: `An ideal full-wave bridge rectifier is fed ${Vr} V rms. What is the average output voltage into a resistive load?`, v: a, u: 'V', w: [Vm, Vr, Vm / PI], h: 'V_m = √2·V_rms, and the full-wave average is 2V_m/π.', s: `V_m = ${sig(Vm)} V\nV_avg = 2(${sig(Vm)})/π = ${V(a)}` }; },
        ] },
      { id: 'inst', name: 'Instrumentation', ref: ['Instrumentation, Measurement, and Control', 'Wheatstone bridge', 'strain gauge'],
        tip: 'An n-bit ADC over a span V_H − V_L has resolution (V_H − V_L)/2ⁿ (the Handbook form; some courses use 2ⁿ − 1). A Wheatstone bridge output is the difference of two dividers. A strain gauge changes resistance by ΔR = GF·ε·R. When multiplying measured quantities, relative errors add, weighted by each exponent.',
        g: [
          () => { const n = pick([8, 10, 12, 16]), span = pick([5, 10, 3.3]); const lsb = span / 2 ** n;
            return { p: `${n === 8 ? 'An' : 'A'} ${n}-bit ADC spans 0 to ${span} V. What is its resolution, using the Handbook form (V_H − V_L)/2ⁿ?`, v: lsb, u: 'V', w: [span / n, span / 2 ** (n - 1), span / (2 * n)], h: 'Divide the span by the number of codes, 2ⁿ.', s: `2^${n} = ${2 ** n}\n${span}/${2 ** n} = ${V(lsb)}` }; },
          () => { const Vs = pick([5, 10, 12]), R = pick([120, 350, 1000]), d = pick([0.5, 1, 2, 5]) / 100; const R1 = R, R2 = R * (1 + d), R3 = R, R4 = R; const Vo = Vs * (R2 / (R1 + R2) - R4 / (R3 + R4));
            return { p: `A bridge from ${Vs} V has a left leg of R₁ = ${R} Ω (top) and R₂ = ${sig(R2, 5)} Ω (bottom), and a right leg of two ${R} Ω resistors. What is the output between the two midpoints?`, v: Vo, u: 'V', w: [-Vo, Vs * d, Vs * d / 2], h: 'Each leg is a divider. Subtract the right midpoint from the left.', s: `Left: ${Vs} × ${sig(R2, 5)}/${sig(R1 + R2, 5)} = ${sig(Vs * R2 / (R1 + R2), 5)} V\nRight: ${Vs / 2} V\nV_out = ${V(Vo)} (≈ V_s·ΔR/4R)` }; },
          () => { const GF = pick([2, 2.1, 2.05]), R = pick([120, 350]), ue = pick([100, 250, 500, 1000, 1500]); const dR = GF * ue * 1e-6 * R;
            return { p: `A ${R} Ω strain gauge with gauge factor ${GF} sees ${ue} με. What is its change in resistance?`, v: dR, u: 'Ω', w: [ue * 1e-6 * R, GF * ue * 1e-6, GF * ue * 1e-3 * R], h: 'ΔR = GF·ε·R, and 1 με = 10⁻⁶.', s: `ΔR = ${GF} × ${ue}×10⁻⁶ × ${R} = ${ohm(dR)}` }; },
          () => { const a = pick([1, 2, 0.5]), b = pick([1, 2, 3]); const t = pick([['P = V²/R', 2 * a + b, 'V', 'R'], ['P = I²R', 2 * a + b, 'I', 'R'], ['P = V·I', a + b, 'V', 'I']]);
            return { p: `${t[0]} is computed from ${t[2]} measured to ±${a}% and ${t[3]} to ±${b}%. What is the worst-case uncertainty in P?`, v: t[1], f: '%', w: [a + b === t[1] ? 2 * a + b : a + b, Math.abs(2 * a - b) || a * b + 1, a * a + b], h: 'For products and quotients, relative errors add, multiplied by each exponent.', s: `±(${t[0].includes('²') ? `2×${a}` : a} + ${b})% = ±${t[1]}%` }; },
        ] },
    ] });
})(FE);
