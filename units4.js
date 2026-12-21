/* Units 14–17: Computer networks, Digital systems, Computer systems, Software engineering */
'use strict';
(function (FE) {
  const { ri, pick, pickn, shuffle, sig, si, m } = FE.h;
  const U = o => FE.units.push(o);
  const L2 = Math.log2;

  /* ---------- Boolean helpers (3 or 4 variables) ---------- */
  const VN = ['A', 'B', 'C', 'D'];
  // cube: {mask, val} over nv variables; bit (nv-1-i) is variable i (A is the MSB)
  const cubeStr = (c, nv) => { let s = ''; for (let i = 0; i < nv; i++) { const b = 1 << (nv - 1 - i); if (c.mask & b) s += VN[i] + ((c.val & b) ? '' : '′'); } return s || '1'; };
  const sopStr = (cs, nv) => cs.length ? cs.map(c => cubeStr(c, nv)).sort().join(' + ') : '0';
  const covers = (c, x) => (x & c.mask) === c.val;
  const tt = (cs, nv) => { let t = 0; for (let x = 0; x < (1 << nv); x++) if (cs.some(c => covers(c, x))) t |= 1 << x; return t; };
  const lits = c => { let n = 0, mk = c.mask; while (mk) { n += mk & 1; mk >>= 1; } return n; };
  function minSOP(on, nv) { // brute-force exact minimum SOP (few variables)
    const N = 1 << nv, full = N - 1, onT = on.reduce((t, x) => t | (1 << x), 0); const imps = [];
    for (let mask = 0; mask <= full; mask++) for (let val = 0; val <= full; val++) { if (val & ~mask) continue; const c = { mask, val }; let ok = true; for (let x = 0; x < N; x++) if (covers(c, x) && !(onT >> x & 1)) { ok = false; break; } if (ok) imps.push(c); }
    const primes = imps.filter(c => !imps.some(d => d !== c && (d.mask & c.mask) === d.mask && d.mask !== c.mask && (c.val & d.mask) === d.val));
    let best = null;
    const rec = (i, chosen) => { if (tt(chosen, nv) === onT) { const cost = chosen.length * 100 + chosen.reduce((s, c) => s + lits(c), 0); if (!best || cost < best.cost) best = { cost, cs: chosen.slice() }; return; } if (i >= primes.length || (best && chosen.length * 100 >= best.cost)) return; chosen.push(primes[i]); rec(i + 1, chosen); chosen.pop(); rec(i + 1, chosen); };
    rec(0, []); return best.cs;
  }
  // AST for DeMorgan items
  const ev = (e, x) => e.t === 'v' ? ((x >> (2 - e.i)) & 1) ^ (e.n ? 1 : 0) : e.t === 'and' ? e.k.every(k => ev(k, x)) | 0 : e.k.some(k => ev(k, x)) | 0;
  const ttE = e => { let t = 0; for (let x = 0; x < 8; x++) if (ev(e, x)) t |= 1 << x; return t; };
  const pr = (e, top) => { if (e.t === 'v') return VN[e.i] + (e.n ? '′' : ''); if (e.t === 'and') return e.k.map(k => k.t === 'or' ? '(' + pr(k) + ')' : pr(k)).join(''); const s = e.k.map(k => pr(k)).join(' + '); return s; };
  const neg = e => e.t === 'v' ? { t: 'v', i: e.i, n: !e.n } : { t: e.t === 'and' ? 'or' : 'and', k: e.k.map(neg) };
  const litsOnly = e => e.t === 'v' ? { t: 'v', i: e.i, n: !e.n } : { t: e.t, k: e.k.map(litsOnly) };
  const opsOnly = e => e.t === 'v' ? e : { t: e.t === 'and' ? 'or' : 'and', k: e.k.map(opsOnly) };
  const randExpr = () => { const vs = shuffle([0, 1, 2]); const lit = i => ({ t: 'v', i, n: ri(0, 1) === 1 }); const inner = { t: pick(['and', 'or']), k: [lit(vs[1]), lit(vs[2])] }; return { t: inner.t === 'and' ? 'or' : 'and', k: [lit(vs[0]), inner] }; };

  U({ n: 14, id: 'net', title: 'Computer networks', q: '4–6', mid: 5, ch: 'Chapter 14: Computer Networks',
    industry: 'Embedded devices, SCADA, substations and IoT products all sit on IP networks, so addressing and security basics matter in any EE job.',
    skills: [
      { id: 'osi', name: 'Network models and devices', ref: ['Electrical and Computer Engineering', 'OSI', 'TCP/IP'],
        tip: 'OSI layers bottom-up: 1 Physical (hubs, repeaters, cables), 2 Data link (Ethernet frames, MAC addresses, switches), 3 Network (IP, routing, routers), 4 Transport (TCP reliable and connection-oriented; UDP fast and connectionless), 5 Session, 6 Presentation, 7 Application (HTTP, DNS, SMTP). TCP/IP folds these into Link, Internet, Transport and Application.',
        g: [
          () => { const L = ['Layer 1 (Physical)', 'Layer 2 (Data link)', 'Layer 3 (Network)', 'Layer 4 (Transport)', 'Layer 7 (Application)']; const items = [['HTTP', 4], ['DNS', 4], ['SMTP', 4], ['TCP', 3], ['UDP', 3], ['IP', 2], ['ICMP', 2], ['a router forwarding packets', 2], ['an Ethernet switch', 1], ['MAC addressing', 1], ['a hub', 0], ['a repeater', 0], ['line coding on a copper pair', 0]]; const [nm, i] = pick(items);
            return { p: `At which OSI layer does ${nm} operate?`, c: L[i], w: L.filter((x, j) => j !== i), h: 'Physical moves bits, data link moves frames between neighbors, network routes packets, transport handles end-to-end delivery.', s: `${nm} → ${L[i]}` }; },
        ],
        cq: [
          { q: 'Which transport protocol fits live voice where a late packet is useless?', a: 'UDP', w: ['TCP', 'ARP', 'FTP'], s: 'UDP has no retransmission delay; TCP would hold up the stream to resend lost data.' },
          { q: 'Which device separates broadcast domains?', a: 'Router', w: ['Switch', 'Hub', 'Repeater'], s: 'Routers work at layer 3 and do not forward layer-2 broadcasts. Switches separate collision domains, not broadcast domains.' },
          { q: 'What does ARP do?', a: 'Finds the MAC address that goes with an IP address on the local network', w: ['Assigns IP addresses automatically', 'Translates domain names to IP addresses', 'Encrypts traffic between routers'], s: 'ARP maps IPv4 addresses to MAC addresses. DHCP assigns addresses; DNS resolves names.' },
        ] },
      { id: 'addr', name: 'Addressing, topology and delay', ref: ['Electrical and Computer Engineering', 'subnet', 'IPv4'],
        tip: 'An IPv4 /p subnet has 2^(32 − p) addresses and 2^(32 − p) − 2 usable hosts (network and broadcast are reserved). The network address is the IP ANDed with the mask. Delay over one link = transmission (bits/rate) + propagation (distance/speed). A full mesh of n nodes needs n(n − 1)/2 links; a star needs n − 1 (or n to a central hub).',
        g: [
          () => { const p = ri(20, 30); const n = 2 ** (32 - p);
            return { p: `How many usable host addresses does an IPv4 /${p} subnet provide?`, v: n - 2, f: 'int', w: [n, n - 1, 2 ** (p - 16) - 2], h: 'Host bits = 32 − prefix. Subtract the network and broadcast addresses.', s: `2^(32 − ${p}) = ${n}\nUsable = ${n} − 2 = ${n - 2}` }; },
          () => { const p = ri(25, 30), a = ri(10, 192), b = ri(0, 255), c = ri(0, 255), d = ri(1, 254); const blk = 2 ** (32 - p), net = Math.floor(d / blk) * blk, bc = net + blk - 1; const ip = (x) => `${a}.${b}.${c}.${x}`; const blk2 = 2 ** (32 - (p - 1)), net2 = Math.floor(d / blk2) * blk2;
            return { p: `What is the network address of ${ip(d)}/${p}?`, c: ip(net), w: [ip(bc), ip(0), ip(net2 === net ? net + blk : net2), ip(net + 1)], h: `A /${p} has blocks of ${blk} addresses in the last octet. Find the block containing ${d}.`, s: `Block size 2^(32 − ${p}) = ${blk}\n${d} falls in ${net}–${bc}\nNetwork = ${ip(net)}, broadcast = ${ip(bc)}` }; },
          () => { const Lb = pick([1500, 1000, 500]), R = pick([10, 100, 1000]) * 1e6, D = pick([10, 100, 500, 2000]) * 1e3, v = 2e8; const t = 8 * Lb / R + D / v;
            return { p: `A ${Lb}-byte packet crosses one ${si(R, 'bps')} link that is ${si(D, 'm')} long (signal speed 2 × 10⁸ m/s). What is the total delay (transmission + propagation)?`, v: t, u: 's', w: [8 * Lb / R, Lb / R + D / v, D / v + 8 * Lb / R * 2], h: 'Transmission = bits/rate (remember ×8 for bytes). Propagation = distance/speed.', s: `Transmission = ${8 * Lb} bits/${si(R, 'bps')} = ${si(8 * Lb / R, 's')}\nPropagation = ${si(D, 'm')}/2×10⁸ = ${si(D / v, 's')}\nTotal = ${si(t, 's')}` }; },
          () => { const n = ri(5, 20);
            return { p: `How many point-to-point links does a full mesh of ${n} nodes need?`, v: n * (n - 1) / 2, f: 'int', w: [n * (n - 1), n - 1, n * n], h: 'Every pair of nodes gets one link: C(n, 2).', s: `${n}·${n - 1}/2 = ${n * (n - 1) / 2}` }; },
        ] },
      { id: 'sec', name: 'Network security', ref: ['Electrical and Computer Engineering', 'security', 'encryption'],
        tip: 'Symmetric encryption (AES) uses one shared key and is fast; asymmetric (RSA, ECC) uses a public/private pair for key exchange and signatures. Hashes check integrity. A firewall filters by rules; an IDS detects and alerts; an IPS sits inline and blocks. Know the common attacks: DoS/DDoS, man-in-the-middle, phishing, spoofing.',
        cq: [
          { q: 'What separates an intrusion prevention system (IPS) from an intrusion detection system (IDS)?', a: 'An IPS sits inline and can block traffic; an IDS only detects and alerts', w: ['An IDS blocks traffic; an IPS only logs it', 'An IPS only works on wireless networks', 'They are the same thing'], s: 'IDS is passive monitoring; IPS is inline and active.' },
          { q: 'Two devices need to agree on a shared session key over an untrusted network. Which approach fits?', a: 'Use asymmetric cryptography (or Diffie-Hellman) to exchange a symmetric key', w: ['Send the AES key in plaintext once', 'Use a hash function as the key', 'Use the same password on both ends'], s: 'Asymmetric methods solve key distribution; symmetric ciphers then do the bulk encryption efficiently.' },
          { q: 'Flooding a server with traffic from many compromised hosts is called:', a: 'A distributed denial-of-service (DDoS) attack', w: ['A man-in-the-middle attack', 'Phishing', 'SQL injection'], s: 'DDoS uses many sources to exhaust a target\'s resources.' },
          { q: 'What does a cryptographic hash provide when sent alongside a file?', a: 'A way to detect whether the file was changed', w: ['Encryption of the file', 'Compression of the file', 'Proof of who the recipient is'], s: 'Hashes give integrity checking; combined with a private-key signature they also give authenticity.' },
          { q: 'Which is the main purpose of a firewall?', a: 'Allow or block traffic according to configured rules', w: ['Encrypt all traffic on the LAN', 'Assign IP addresses', 'Speed up routing'], s: 'Firewalls enforce access-control rules between network zones.' },
        ] },
    ] });

  U({ n: 15, id: 'dig', title: 'Digital systems', q: '8–12', mid: 10, ch: 'Chapter 15: Digital Systems',
    industry: 'FPGAs, microcontroller peripherals and every timing closure report you will read rest on this unit.',
    skills: [
      { id: 'num', name: 'Number systems', ref: ['Electrical and Computer Engineering', 'number systems', 'two\'s complement'],
        tip: 'Convert by repeated division (decimal → base) or by place values (base → decimal). Hex groups binary in fours. In n-bit two\'s complement, the MSB weighs −2ⁿ⁻¹: 1111 0101 = −128 + 117 = −11. To negate, invert all bits and add 1. Signed overflow happens when two operands with the same sign give a result with the other sign.',
        g: [
          () => { const n = ri(20, 250); const hex = ri(0, 1); const b8 = x => x.toString(2).padStart(8, '0').replace(/(\d{4})(\d{4})/, '$1 $2');
            if (hex) return { p: `Convert ${n} (decimal) to hexadecimal.`, c: '0x' + n.toString(16).toUpperCase(), w: ['0x' + String(n), '0x' + n.toString(16).toUpperCase().split('').reverse().join(''), '0x' + (n + 16).toString(16).toUpperCase(), '0x' + (n - 1).toString(16).toUpperCase()], h: 'Divide by 16: the quotient is the high digit and the remainder the low digit (10–15 are A–F).', s: `${n} = ${Math.floor(n / 16)}×16 + ${n % 16} → 0x${n.toString(16).toUpperCase()}` };
            return { p: `Convert ${n} (decimal) to 8-bit binary.`, c: b8(n), w: [b8(n ^ 0x10), b8(parseInt(n.toString(2).padStart(8, '0').split('').reverse().join(''), 2)), b8((n + 1) & 255), b8((n - 1) & 255)], h: 'Subtract powers of two from 128 down, or divide by 2 repeatedly and read the remainders from the bottom.', s: `${n} = ${[128, 64, 32, 16, 8, 4, 2, 1].filter(p => n & p).join(' + ')}\n→ ${b8(n)}` }; },
          () => { const x = ri(129, 254); const b8 = x.toString(2).replace(/(\d{4})(\d{4})/, '$1 $2');
            return { p: `What decimal value does the 8-bit two's-complement pattern ${b8} represent?`, v: x - 256, f: 'int', w: [x, -(x & 127), -(255 - x)], h: 'MSB weight is −128. Add the rest normally.', s: `−128 + ${x - 128} = ${m(x - 256)}\n(Check: invert and add 1 → ${256 - x})` }; },
          () => { const a = ri(-100, 120), b = ri(-100, 120); const s8 = (a + b) & 255, sv = s8 >= 128 ? s8 - 256 : s8, ov = (a + b) > 127 || (a + b) < -128; const bp = x => (x & 255).toString(2).padStart(8, '0').replace(/(\d{4})(\d{4})/, '$1 $2'); const f = (p, o) => `${bp(p)}, ${o ? 'overflow' : 'no overflow'}`;
            return { p: `Add ${m(a)} and ${m(b)} as 8-bit two's-complement numbers. What is the 8-bit result, and does signed overflow occur?`, c: f(s8, ov), w: [f(s8, !ov), f((a - b) & 255, ov), f(s8 ^ 128, ov), f((s8 + 1) & 255, ov), f(~s8 & 255, !ov), f((s8 + 16) & 255, ov)], h: 'Add the bit patterns and keep 8 bits. Overflow only if both inputs share a sign and the result does not.', s: `True sum ${m(a + b)}; 8-bit result ${bp(s8)} = ${m(sv)}\n${ov ? 'Outside −128…127 → overflow' : 'Fits in −128…127 → no overflow'}` }; },
        ] },
      { id: 'bool', name: 'Boolean logic and minimization', ref: ['Electrical and Computer Engineering', 'Karnaugh map', 'DeMorgan'],
        tip: 'Use a K-map: group 1s in rectangles of 1, 2, 4 or 8 (wrapping at the edges) as large as possible; each group is one product term. DeMorgan: (AB)′ = A′ + B′ and (A + B)′ = A′B′, so complementing flips every literal and swaps AND with OR. Primes mark complements here (A′ = NOT A).',
        g: [
          () => { const nv = pick([3, 3, 4]); const N = 1 << nv; let on; do { on = pickn([...Array(N).keys()], ri(nv === 3 ? 3 : 4, nv === 3 ? 6 : 9)).sort((a, b) => a - b); } while (on.length === N); const best = minSOP(on, nv), target = tt(best, nv), cor = sopStr(best, nv);
            const wrong = new Set(); let guard = 0; const full = N - 1;
            while (wrong.size < 5 && guard++ < 400) { const cs = best.map(c => ({ ...c })); const op = ri(0, 3); const j = ri(0, cs.length - 1);
              if (op === 0) { const bits = []; for (let i = 0; i < nv; i++) if (cs[j].mask & (1 << i)) bits.push(1 << i); if (!bits.length) continue; cs[j].val ^= pick(bits); }
              else if (op === 1) { const bits = []; for (let i = 0; i < nv; i++) if (cs[j].mask & (1 << i)) bits.push(1 << i); if (bits.length < 2) continue; const b = pick(bits); cs[j].mask &= ~b; cs[j].val &= ~b; }
              else if (op === 2) { if (cs.length < 2) continue; cs.splice(j, 1); }
              else { const free = []; for (let i = 0; i < nv; i++) if (!(cs[j].mask & (1 << i))) free.push(1 << i); if (!free.length) continue; const b = pick(free); cs[j].mask |= b; if (ri(0, 1)) cs[j].val |= b; }
              if (tt(cs, nv) !== target) { const s = sopStr(cs, nv); if (s !== cor) wrong.add(s); } }
            return { p: `Which is a minimal sum-of-products form of F(${VN.slice(0, nv).join(',')}) = Σm(${on.join(', ')})?`, c: cor, w: [...wrong], h: 'Draw the K-map (A is the most significant bit). Make the largest possible groups; each one drops the variables that change inside it.', s: `Groups: ${best.map(c => cubeStr(c, nv)).join(', ')}\nF = ${cor}` }; },
          () => { let e, cor, w; for (let tries = 0; tries < 50; tries++) { e = randExpr(); const ne = neg(e), T = ttE(ne); cor = pr(ne); w = [pr(litsOnly(e)), pr(opsOnly(e)), pr({ t: ne.t, k: [ne.k[0], neg(ne.k[1])] }), pr(e)].filter(s => s !== cor); const tts = [litsOnly(e), opsOnly(e), { t: ne.t, k: [ne.k[0], neg(ne.k[1])] }, e].map(ttE); if (tts.every(t => t !== T)) break; }
            return { p: `F = ${pr(e)}. Which expression equals F′?`, c: cor, w, h: 'Apply DeMorgan from the outside in: complement every literal and swap AND ↔ OR, keeping the grouping.', s: `F′ = (${pr(e)})′ = ${cor}` }; },
          () => { const nv = 3; const cs = Array.from({ length: ri(2, 3) }, () => { const mask = pick([3, 5, 6, 7, 1, 2, 4]); return { mask, val: ri(0, 7) & mask }; }); const T = tt(cs, nv); let cnt = 0; for (let x = 0; x < 8; x++) if (T >> x & 1) cnt++;
            return { p: `For how many of the 8 input combinations is F = ${sopStr(cs, nv)} equal to 1?`, v: cnt, f: 'int', w: [8 - cnt, cnt + 1, cs.length, cnt - 1 || cnt + 2], h: 'Each product term with k literals covers 2^(3−k) minterms. Count the union, not the sum.', s: `Minterms: ${[...Array(8).keys()].filter(x => T >> x & 1).join(', ')} → ${cnt}` }; },
        ] },
      { id: 'seq', name: 'Flip-flops and counters', ref: ['Electrical and Computer Engineering', 'flip-flops', 'counters'],
        tip: 'JK: 00 hold, 01 reset, 10 set, 11 toggle. D: Q⁺ = D. T: toggles when T = 1. A mod-N counter needs ⌈log₂N⌉ flip-flops and divides the clock by N. Each stage of a ripple counter divides by 2. In a shift register, data moves one position per clock.',
        g: [
          () => { let seq; do { seq = Array.from({ length: 4 }, () => [ri(0, 1), ri(0, 1)]); } while (!seq.some(([j, k]) => j && k)); const run = (rule) => { let q = 0; return seq.map(([j, k]) => (q = rule(j, k, q))).join(''); };
            const jk = (j, k, q) => j && k ? 1 - q : j ? 1 : k ? 0 : q; const cor = run(jk);
            return { p: `A JK flip-flop starts with Q = 0. The (J, K) inputs on four clock edges are ${seq.map(([j, k]) => `(${j},${k})`).join(', ')}. What is Q after each edge?`, c: cor, w: [run((j, k, q) => j && k ? q : jk(j, k, q)), run((j, k, q) => j && k ? 1 : jk(j, k, q)), '0' + cor.slice(0, 3), cor.split('').map(c => c === '1' ? '0' : '1').join(''), cor.slice(1) + cor[0], '1111', '0000', '0101', '1010'], h: 'JK table: 00 hold, 01 reset, 10 set, 11 toggle.', s: seq.map(([j, k], i) => `edge ${i + 1}: (${j},${k}) → Q = ${cor[i]}`).join('\n') }; },
          () => { const N = pick([5, 6, 10, 12, 20, 24, 60, 100]), f = pick([1, 10, 12]) * 1e6; const ask = ri(0, 1);
            return ask ? { p: `What is the fewest flip-flops a mod-${N} binary counter needs?`, v: Math.ceil(L2(N)), f: 'int', w: [N, Math.floor(L2(N)), Math.ceil(N / 2)], h: 'n flip-flops count 2ⁿ states; you need 2ⁿ ≥ N.', s: `2^${Math.ceil(L2(N))} = ${2 ** Math.ceil(L2(N))} ≥ ${N} → ${Math.ceil(L2(N))} flip-flops` }
              : { p: `A ${si(f, 'Hz')} clock drives a mod-${N} counter. What is the frequency of its terminal-count (or MSB) output?`, v: f / N, u: 'Hz', w: [f / 2 ** Math.ceil(L2(N)), f / (2 * N), f * N], h: 'A mod-N counter completes one cycle every N clocks.', s: `f_out = ${si(f, 'Hz')}/${N} = ${si(f / N, 'Hz')}` }; },
          () => { const init = ri(1, 14), bits = [ri(0, 1), 1, ri(0, 1)], k = ri(2, 3); const b4 = x => x.toString(2).padStart(4, '0'); let r = init, l = init, rv = init; for (let i = 0; i < k; i++) { r = (bits[i] << 3) | (r >> 1); l = ((l << 1) & 15) | bits[i]; rv = (bits[k - 1 - i] << 3) | (rv >> 1); }
            return { p: `A 4-bit right-shift register (serial input enters the leftmost bit) holds ${b4(init)}. The serial inputs on the next ${k} clocks are ${bits.slice(0, k).join(', ')}. What does it hold afterward?`, c: b4(r), w: [b4(l), b4(rv), b4(init >> k), b4(r ^ 1), b4(r ^ 8), b4(init), b4((r << 1) & 15), b4(15 - r), b4(r ^ 4), b4(r ^ 2)], h: 'Each clock: every bit moves one place right, the rightmost bit falls off, and the new input enters on the left.', s: `${b4(init)}` + bits.slice(0, k).map((b, i) => { let t = init; for (let j = 0; j <= i; j++) t = (bits[j] << 3) | (t >> 1); return ` → ${b4(t)}`; }).join('') }; },
        ] },
      { id: 'fsm', name: 'State machines and timing', ref: ['Electrical and Computer Engineering', 'state machine', 'setup time'],
        tip: 'Moore outputs depend only on the state; Mealy outputs depend on the state and the input. Binary encoding of S states needs ⌈log₂S⌉ flip-flops; one-hot needs S. Max clock frequency: f_max = 1/(t_clk→Q + t_comb,max + t_setup). Hold time limits the shortest path, not the clock rate.',
        g: [
          () => { const tcq = pick([1, 2, 3]) * 1e-9, tc = pick([4, 6, 8, 12, 15]) * 1e-9, ts = pick([0.5, 1, 2]) * 1e-9, th = pick([0.5, 1]) * 1e-9; const f = 1 / (tcq + tc + ts);
            return { p: `A register-to-register path has t_clk→Q = ${si(tcq, 's')}, combinational delay ${si(tc, 's')}, setup ${si(ts, 's')} and hold ${si(th, 's')}. What is the maximum clock frequency?`, v: f, u: 'Hz', w: [1 / (tcq + tc + ts + th), 1 / (tc + ts), 1 / (tcq + tc)], h: 'Period ≥ clock-to-Q + logic + setup. Hold does not belong in this sum.', s: `T_min = ${si(tcq + tc + ts, 's')}\nf_max = ${si(f, 'Hz')}` }; },
          () => { const S = ri(5, 40), one = ri(0, 1);
            return one ? { p: `How many flip-flops does a one-hot encoding of a ${S}-state machine use?`, v: S, f: 'int', w: [Math.ceil(L2(S)), S - 1, 2 * S], h: 'One-hot uses one flip-flop per state.', s: `${S} states → ${S} flip-flops` }
              : { p: `How many flip-flops does a binary-encoded ${S}-state machine need?`, v: Math.ceil(L2(S)), f: 'int', w: [S, Math.floor(L2(S)), Math.ceil(S / 2)], h: '⌈log₂S⌉.', s: `2^${Math.ceil(L2(S))} = ${2 ** Math.ceil(L2(S))} ≥ ${S} → ${Math.ceil(L2(S))}` }; },
          () => { const St = ['A', 'B', 'C', 'D']; const T = St.map(() => [pick(St), pick(St)]); const ins = Array.from({ length: 4 }, () => ri(0, 1)); let s = 'A'; const path = ['A']; for (const x of ins) { s = T[St.indexOf(s)][x]; path.push(s); }
            return { p: `Next-state table (input 0 / input 1): ${St.map((st, i) => `${st}→${T[i][0]}/${T[i][1]}`).join('; ')}. Starting in A, the inputs are ${ins.join(', ')}. What is the final state?`, c: s, w: St.filter(x => x !== s), h: 'Step through one input at a time; write the state down after each.', s: path.join(' → ') }; },
        ],
        cq: [
          { q: 'In a Mealy machine, the outputs depend on:', a: 'The current state and the current inputs', w: ['The current state only', 'The inputs only', 'The previous output only'], s: 'Moore = state only; Mealy = state and inputs, so Mealy outputs can change between clock edges.' },
          { q: 'A hold-time violation is fixed by:', a: 'Adding delay to the short data path', w: ['Lowering the clock frequency', 'Raising the clock frequency', 'Removing the setup margin'], s: 'Hold depends on the shortest path relative to the clock edge, not the period, so slowing the clock does not help.' },
        ] },
      { id: 'pld', name: 'Programmable logic', ref: ['Electrical and Computer Engineering', 'programmable logic', 'ROM'],
        tip: 'A ROM with n address lines and m data bits stores 2ⁿ × m bits and can implement any m functions of n inputs. A 2ⁿ:1 multiplexer implements any n-input function; with one variable fed to the data inputs, a 2ⁿ⁻¹:1 mux does it. PAL: programmable AND, fixed OR; PLA: both programmable; FPGAs use lookup tables (LUTs) plus flip-flops and routing.',
        g: [
          () => { const n = ri(4, 12), mm = pick([4, 8, 16]); const bits = 2 ** n * mm;
            return { p: `A ROM has ${n} address lines and ${mm} data outputs. How many bits does it store?`, v: bits, f: 'int', w: [n * mm, 2 ** mm * n, 2 ** (n + 1) * mm], h: 'Words = 2ⁿ; bits = words × width.', s: `2^${n} = ${2 ** n} words × ${mm} = ${bits.toLocaleString('en-US')} bits` }; },
          () => { const n = ri(3, 6);
            return { p: `What is the smallest multiplexer that can implement any ${n}-variable Boolean function if one variable (or its complement, or 0/1) may drive the data inputs?`, c: `${2 ** (n - 1)}:1`, w: [`${2 ** n}:1`, `${n}:1`, `${2 ** (n - 2)}:1`, `${2 ** (n + 1)}:1`, `${n - 1}:1`], h: 'Use n − 1 variables on the select lines.', s: `Select lines: ${n - 1} → ${2 ** (n - 1)}:1 mux` }; },
        ],
        cq: [
          { q: 'Which device has a programmable AND array feeding a fixed OR array?', a: 'PAL', w: ['PLA', 'ROM', 'FPGA'], s: 'PAL: programmable AND, fixed OR. PLA: both programmable. ROM: fixed AND (full decoder), programmable OR.' },
          { q: 'The basic logic element in most FPGAs is:', a: 'A lookup table (LUT) paired with a flip-flop', w: ['A fixed NAND array', 'A programmable OR plane only', 'An EPROM cell'], s: 'An LUT is a small RAM that realizes any function of its inputs.' },
        ] },
    ] });

  U({ n: 16, id: 'cpu', title: 'Computer systems', q: '5–8', mid: 6.5, ch: 'Chapter 16: Computer Systems',
    industry: 'Choosing a microcontroller, sizing memory and estimating firmware timing all use these quick calculations.',
    skills: [
      { id: 'mem', name: 'Memory and caches', ref: ['Electrical and Computer Engineering', 'memory', 'cache'],
        tip: 'A memory of 2ⁿ words needs n address lines (word width does not matter). Chips needed = (total words/chip words) × (total width/chip width). Average memory access time = hit time + miss rate × miss penalty. Direct-mapped cache address = tag | index | offset, with offset = log₂(block size) and index = log₂(number of lines).',
        g: [
          () => { const n = ri(10, 24), w = pick([8, 16, 32]); const sz = 2 ** n; const fmt = x => x >= 2 ** 20 ? `${x / 2 ** 20}M` : x >= 1024 ? `${x / 1024}K` : String(x);
            return { p: `A ${fmt(sz)} × ${w} memory is word-addressed. How many address lines does it need?`, v: n, f: 'int', w: [n + L2(w), n - 1, n + 3], h: 'Address lines count words: 2ⁿ = number of words.', s: `${fmt(sz)} = 2^${n} → ${n} lines` }; },
          () => { const h = pick([1, 2, 5]) * 1e-9, mr = pick([0.02, 0.05, 0.1]), pen = pick([50, 100, 200]) * 1e-9; const a = h + mr * pen;
            return { p: `A cache hits in ${si(h, 's')}, misses ${mr * 100}% of the time, and a miss costs ${si(pen, 's')} extra. What is the average access time?`, v: a, u: 's', w: [h + pen, mr * pen, (1 - mr) * h + mr * pen], h: 'AMAT = hit time + miss rate × miss penalty.', s: `${si(h, 's')} + ${mr} × ${si(pen, 's')} = ${si(a, 's')}` }; },
          () => { const T = pick([64, 128, 256, 512]), Tw = pick([16, 32]), c = pick([16, 32, 64]), cw = pick([4, 8]); if (c > T || cw > Tw) return FE.units[15].skills[0].g[0](); const n = (T / c) * (Tw / cw);
            return { p: `How many ${c}K × ${cw} chips build a ${T}K × ${Tw} memory?`, v: n, f: 'int', w: [T / c, Tw / cw, T * Tw / c], h: 'Chips in depth × chips in width.', s: `(${T}/${c}) × (${Tw}/${cw}) = ${T / c} × ${Tw / cw} = ${n}` }; },
          () => { const A = pick([16, 24, 32]), C = pick([1024, 4096, 16384, 32768]), B = pick([16, 32, 64]); const off = L2(B), idx = L2(C / B), tag = A - idx - off;
            return { p: `A direct-mapped cache holds ${C / 1024} KB in ${B}-byte blocks on a ${A}-bit byte-addressed machine. How many tag bits are there?`, v: tag, f: 'int', w: [A - off, A - idx, idx], h: 'Offset = log₂(block bytes); index = log₂(number of blocks); tag = the rest.', s: `Offset = ${off}, lines = ${C / B} → index = ${idx}\nTag = ${A} − ${idx} − ${off} = ${tag}` }; },
        ] },
      { id: 'proc', name: 'Processor performance', ref: ['Electrical and Computer Engineering', 'microprocessors', 'pipeline'],
        tip: 'CPU time = instruction count × CPI / clock rate. Average CPI = Σ (fraction × CPI) over instruction types. A k-stage pipeline finishes n instructions in k + n − 1 cycles. Amdahl\'s law: speedup = 1/[(1 − p) + p/s] when a fraction p is sped up by s.',
        g: [
          () => { const IC = pick([1, 2, 5, 10]) * 1e9, CPI = pick([1.2, 1.5, 2, 2.5]), f = pick([1, 2, 2.5, 3]) * 1e9; const t = IC * CPI / f;
            return { p: `A program runs ${sig(IC / 1e9)} billion instructions at an average CPI of ${CPI} on a ${si(f, 'Hz')} processor. How long does it take?`, v: t, u: 's', w: [IC / f, IC * f / CPI / 1e18, IC * CPI * f / 1e18], h: 'Time = IC × CPI × (1/f).', s: `t = ${sig(IC)} × ${CPI}/${sig(f)} = ${si(t, 's')}` }; },
          () => { const fr = pick([[0.5, 0.3, 0.2], [0.4, 0.4, 0.2], [0.6, 0.25, 0.15]]), cp = pick([[1, 2, 4], [1, 3, 5], [2, 4, 6]]); const c = fr.reduce((s, x, i) => s + x * cp[i], 0);
            return { p: `Instruction mix: ${fr[0] * 100}% ALU (CPI ${cp[0]}), ${fr[1] * 100}% load/store (CPI ${cp[1]}), ${fr[2] * 100}% branch (CPI ${cp[2]}). What is the average CPI?`, v: c, f: 'p', w: [(cp[0] + cp[1] + cp[2]) / 3, cp[2], fr[2] * cp[0] + fr[1] * cp[1] + fr[0] * cp[2]], h: 'Weight each CPI by its fraction.', s: fr.map((x, i) => `${x}×${cp[i]}`).join(' + ') + ` = ${sig(c)}` }; },
          () => { const k = pick([4, 5, 6, 8]), n = pick([10, 20, 100, 1000]); const ask = ri(0, 1); const cyc = k + n - 1, sp = n * k / cyc;
            return ask ? { p: `How many clock cycles does an ideal ${k}-stage pipeline take to finish ${n} instructions?`, v: cyc, f: 'int', w: [n * k, n, n + k], h: 'The first instruction takes k cycles; each later one finishes one cycle after the previous.', s: `${k} + ${n} − 1 = ${cyc}` }
              : { p: `An ideal ${k}-stage pipeline runs ${n} instructions. What is its speedup over the same design without pipelining?`, v: sp, f: 'p', w: [k, n / k, cyc / k], h: 'Unpipelined: n·k cycles. Pipelined: k + n − 1.', s: `${n * k}/${cyc} = ${sig(sp)}` }; },
          () => { const p = pick([0.4, 0.5, 0.6, 0.8, 0.9]), s = pick([2, 4, 5, 10]); const S = 1 / ((1 - p) + p / s);
            return { p: `${p * 100}% of a program's runtime is sped up ${s}×. What is the overall speedup?`, v: S, f: 'p', w: [s, p * s, 1 / (1 - p)], h: 'Amdahl: 1/[(1 − p) + p/s].', s: `1/(${sig(1 - p)} + ${p}/${s}) = ${sig(S)}` }; },
        ] },
      { id: 'io', name: 'Interfacing', ref: ['Electrical and Computer Engineering', 'interfacing', 'serial'],
        tip: 'Asynchronous serial (8N1) sends 10 bits per byte: start, 8 data, stop. Bus bandwidth = width in bytes × clock × transfers per clock. Polling wastes CPU time checking devices; interrupts let the device signal the CPU; DMA moves blocks of data without the CPU touching each byte.',
        g: [
          () => { const baud = pick([9600, 19200, 115200]), N = pick([100, 512, 1000, 4096]); const t = 10 * N / baud;
            return { p: `How long does it take to send ${N} bytes over a UART at ${baud.toLocaleString('en-US')} baud, 8N1?`, v: t, u: 's', w: [8 * N / baud, 9 * N / baud, 11 * N / baud], h: '8N1 frames each byte as 10 bits.', s: `${N} × 10 bits/${baud} = ${si(t, 's')}` }; },
          () => { const w = pick([16, 32, 64]), f = pick([33, 66, 100, 200]) * 1e6, t = pick([1, 2]); const bw = w / 8 * f * t;
            return { p: `A ${w}-bit bus runs at ${si(f, 'Hz')} with ${t} transfer${t > 1 ? 's' : ''} per clock. What is its peak bandwidth?`, v: bw, u: 'B/s', w: [w * f * t, w / 8 * f, w / 8 * f * t / 2 + 1], h: 'Bytes per transfer × transfers per second.', s: `${w / 8} B × ${si(f, 'Hz')} × ${t} = ${si(bw, 'B/s')}` }; },
        ],
        cq: [
          { q: 'Which technique moves a large block of ADC samples into RAM with the least CPU involvement?', a: 'Direct memory access (DMA)', w: ['Polling the ADC in a loop', 'An interrupt for every sample', 'Bit-banging the bus'], s: 'DMA transfers data directly; the CPU only sets it up and handles the completion interrupt.' },
          { q: 'Compared with polling, interrupt-driven I/O mainly:', a: 'Frees the CPU until the device needs service', w: ['Guarantees lower latency in every case', 'Removes the need for device drivers', 'Uses no extra hardware lines'], s: 'Interrupts avoid wasted polling cycles; they do add context-switch overhead.' },
          { q: 'I²C differs from SPI mainly because I²C:', a: 'Uses two shared wires with device addresses', w: ['Uses a separate chip-select line per device', 'Is full-duplex', 'Has no clock line'], s: 'I²C uses SDA and SCL with addressed devices; SPI uses MOSI, MISO, SCK and a chip-select per device.' },
        ] },
    ] });

  U({ n: 17, id: 'sw', title: 'Software engineering', q: '4–6', mid: 5, ch: 'Chapter 17: Software Engineering',
    industry: 'Firmware, test automation and data analysis are part of most EE jobs now, and they use these basics.',
    skills: [
      { id: 'algo', name: 'Algorithms and complexity', ref: ['Electrical and Computer Engineering', 'algorithms', 'Big-O'],
        tip: 'Big-O describes growth: O(1) constant, O(log n) binary search, O(n) one pass, O(n log n) good sorts (merge, heap; quick on average), O(n²) nested loops and simple sorts. Binary search on n sorted items needs at most ⌊log₂n⌋ + 1 comparisons. If an O(n²) run takes t, doubling n takes about 4t.',
        g: [
          () => { const n = pick([100, 500, 1000, 4096, 10000, 1000000]); const c = Math.floor(L2(n)) + 1;
            return { p: `What is the maximum number of comparisons a binary search needs on ${n.toLocaleString('en-US')} sorted items?`, v: c, f: 'int', w: [Math.ceil(n / 2), c + 1 === Math.ceil(L2(n)) ? c - 1 : c + 1, n], h: 'Each comparison halves what is left.', s: `⌊log₂ ${n}⌋ + 1 = ${c}` }; },
          () => { const t = pick([1, 2, 5]), n = pick([1000, 2000]), k = pick([2, 3, 4, 10]); const kind = pick(['n²', 'n', 'n³']); const f = kind === 'n²' ? k * k : kind === 'n' ? k : k ** 3;
            return { p: `An O(${kind}) routine takes ${t} s for n = ${n}. About how long for n = ${n * k}?`, v: t * f, u: 's', f: 'p', w: [t * k, t * k * k * k === t * f ? t * k * k : t * k ** 3, t * k * L2(k * n) / L2(n)], h: 'Scale by the growth function: time ∝ f(n).', s: `Ratio = f(${k}n)/f(n) = ${f}\nt ≈ ${t} × ${f} = ${t * f} s` }; },
        ],
        cq: [
          { q: 'What is the average time complexity of merge sort?', a: 'O(n log n)', w: ['O(n²)', 'O(n)', 'O(log n)'], s: 'Merge sort splits in half (log n levels) and merges each level in O(n).' },
          { q: 'Two nested loops each running n times have complexity:', a: 'O(n²)', w: ['O(2n)', 'O(n log n)', 'O(n)'], s: 'The inner body runs n × n times.' },
          { q: 'Which search requires the data to be sorted?', a: 'Binary search', w: ['Linear search', 'Hash table lookup', 'Breadth-first search'], s: 'Binary search compares against the middle and discards half, which only works on sorted data.' },
        ] },
      { id: 'ds', name: 'Data structures', ref: ['Electrical and Computer Engineering', 'data structures', 'stack'],
        tip: 'Stack: last in, first out (push/pop). Queue: first in, first out (enqueue/dequeue). A binary search tree keeps smaller keys left and larger right, so an in-order traversal lists keys sorted. Pre-order visits root, left, right; post-order visits left, right, root. A full binary tree with L levels has 2ᴸ − 1 nodes.',
        g: [
          () => { const ops = []; let st = [], out = [], q = [], qo = []; let v = ri(1, 9); for (let i = 0; i < 8; i++) { if (st.length && (ri(0, 2) === 0 || st.length > 3)) { ops.push('pop'); out.push(st.pop()); qo.push(q.shift()); } else { v = (v + ri(1, 7)) % 10; ops.push(`push ${v}`); st.push(v); q.push(v); } } if (out.length < 2) { ops.push('pop'); out.push(st.pop()); qo.push(q.shift()); }
            const S = a => a.join(', ');
            return { p: `Starting from an empty stack: ${ops.join('; ')}. In what order are values popped?`, c: S(out), w: [S(qo), S(out.slice().reverse()), S(out.map(x => (x + 1) % 10)), S(out.slice(1).concat(out[0])), S(out.map(x => (x + 2) % 10)), S(out.slice().sort())], h: 'Last in, first out: each pop takes the most recent push still on the stack.', s: `Popped: ${S(out)}${st.length ? `\nLeft on stack (bottom→top): ${S(st)}` : ''}` }; },
          () => { const keys = pickn([10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70], 6); const ins = (t, k) => !t ? { k, l: null, r: null } : (k < t.k ? (t.l = ins(t.l, k), t) : (t.r = ins(t.r, k), t)); let root = null; keys.forEach(k => { root = ins(root, k); });
            const pre = t => t ? [t.k, ...pre(t.l), ...pre(t.r)] : [], post = t => t ? [...post(t.l), ...post(t.r), t.k] : [], ino = t => t ? [...ino(t.l), t.k, ...ino(t.r)] : []; const lvl = () => { const o = [], qq = [root]; while (qq.length) { const t = qq.shift(); o.push(t.k); if (t.l) qq.push(t.l); if (t.r) qq.push(t.r); } return o; }; const S = a => a.join(', ');
            return { p: `Insert ${keys.join(', ')} (in that order) into an empty binary search tree. What is its pre-order traversal?`, c: S(pre(root)), w: [S(ino(root)), S(post(root)), S(lvl()), S(keys), S(pre(root).reverse()), S(ino(root).reverse()), S(post(root).reverse())], h: 'Build the tree first. Pre-order: visit the node, then its whole left subtree, then its right subtree.', s: `Root ${keys[0]}\nPre-order: ${S(pre(root))}\nIn-order (sorted): ${S(ino(root))}` }; },
          () => { const Lv = ri(3, 10);
            return { p: `How many nodes does a full binary tree with ${Lv} levels contain?`, v: 2 ** Lv - 1, f: 'int', w: [2 ** Lv, 2 ** (Lv - 1), 2 * Lv], h: 'Level i holds 2^(i−1) nodes; sum them.', s: `2^${Lv} − 1 = ${2 ** Lv - 1}` }; },
        ] },
      { id: 'impl', name: 'Software implementation', ref: ['Electrical and Computer Engineering', 'software', 'pseudocode'],
        tip: 'Trace code by hand with a table of variable values per iteration, watching loop bounds (off-by-one errors are the classic trap). Recursion needs a base case. Good practice: version control, code review, unit tests for small pieces, integration tests for the whole, and regression tests after every change.',
        g: [
          () => { const s0 = ri(0, 10), n = ri(4, 7), k = ri(2, 4); const run = (lo, hi, sw) => { let s = s0; for (let i = lo; i <= hi; i++) { const ev = i % 2 === 0; if (ev !== sw) s += i * k; else s -= i; } return s; };
            return { p: `s = ${s0}\nfor i = 1 to ${n} (inclusive):\n   if i is even: s = s + ${k}·i\n   else: s = s − i\nprint s\nWhat is printed?`, v: run(1, n, false), f: 'int', w: [run(1, n - 1, false), run(1, n, true), run(0, n, false) === run(1, n, false) ? run(2, n, false) : run(0, n, false), run(1, n + 1, false)], h: 'Make a table of i and s. Include both endpoints.', s: Array.from({ length: n }, (_, j) => `i=${j + 1}: s = ${m(run(1, j + 1, false))}`).join('\n') }; },
          () => { const a = ri(0, 3), b = ri(1, 4), c = pick([1, 2, 3]), K = ri(5, 7); const f = n => { const v = [a, b]; for (let i = 2; i <= n; i++) v.push(v[i - 1] + c * v[i - 2]); return v[n]; }; const g1 = n => { const v = [a, b]; for (let i = 2; i <= n; i++) v.push(v[i - 1] + v[i - 2]); return v[n]; };
            return { p: `f(0) = ${a}, f(1) = ${b}, and f(n) = f(n−1) + ${c}·f(n−2) for n ≥ 2. What is f(${K})?`, v: f(K), f: 'int', w: [f(K - 1), f(K + 1), c === 1 ? f(K) + 1 : g1(K)], h: 'Build up from the base cases in a table rather than expanding the recursion.', s: Array.from({ length: K + 1 }, (_, i) => `f(${i}) = ${f(i)}`).join('\n') }; },
        ],
        cq: [
          { q: 'After fixing a bug, which tests confirm that nothing else broke?', a: 'Regression tests', w: ['Unit tests of the new code only', 'Acceptance tests by the customer only', 'Smoke tests of the installer'], s: 'Regression testing reruns existing tests after a change.' },
          { q: 'A recursive function with no reachable base case will:', a: 'Recurse until it overflows the stack', w: ['Return 0', 'Run once and stop', 'Be optimized away by the compiler'], s: 'Without a base case, each call makes another call until stack memory runs out.' },
          { q: 'Encapsulation in object-oriented design means:', a: 'Hiding an object\'s internal data behind a defined interface', w: ['Inheriting methods from a parent class', 'Using the same method name for different types', 'Compiling code into a library'], s: 'Inheritance and polymorphism are the other two answers; encapsulation is information hiding.' },
          { q: 'What does version control such as Git mainly give a team?', a: 'A history of changes that can be compared, merged and rolled back', w: ['Automatic bug fixes', 'Faster compiled code', 'Encrypted storage of source code'], s: 'Version control tracks every change and lets developers work in parallel safely.' },
        ] },
    ] });
})(FE);
