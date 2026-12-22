/* FE Volt — app shell: progress, path, sessions, adaptive review, streaks, leagues, exams and sync. */
'use strict';
{
  const FE = window.FE, H = FE.h;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COURSE = 'https://courses.electricalfereview.com/courses/electrical-and-computer-fe-exam';
  const COLORS = [['#2f6bff', '#1d4fd1'], ['#12a594', '#0b7c6f'], ['#f07d19', '#c25f08'], ['#7c5cff', '#5a3ad6'], ['#e54d8a', '#bb2f68'], ['#2a9d4b', '#1c7636'], ['#d39b00', '#a87b00'], ['#0d97c7', '#0a7399']];
  const APP_VERSION = '1.3.0'; // keep in step with CHANGELOG.md and sw.js VERSION
  const HOUR = 3600e3, HEART_MS = 4 * HOUR, MAXH = 5;

  /* ---------- icons ---------- */
  const I = {
    fire: '<svg viewBox="0 0 24 24"><path fill="#ff7a1a" d="M12 2c1 3.5 5 5.6 5 10.2A5.6 5.6 0 0 1 11.4 18 5 5 0 0 1 7 13c0-2.2 1.1-3.6 2.3-4.6-.1 1.6.4 2.9 1.6 3.3C10.6 8.1 11.2 4.6 12 2z"/><path fill="#ffc53d" d="M11.7 11.5c1.6 1.4 2.8 2.6 2.8 4.3A2.6 2.6 0 0 1 11.9 18 2.6 2.6 0 0 1 9.4 15.6c0-1.6 1.2-2.6 2.3-4.1z"/></svg>',
    fireOff: '<svg viewBox="0 0 24 24"><path fill="#b9c1cd" d="M12 2c1 3.5 5 5.6 5 10.2A5.6 5.6 0 0 1 11.4 18 5 5 0 0 1 7 13c0-2.2 1.1-3.6 2.3-4.6-.1 1.6.4 2.9 1.6 3.3C10.6 8.1 11.2 4.6 12 2z"/></svg>',
    gem: '<svg viewBox="0 0 24 24"><path fill="#18b4e8" d="M7 3h10l4 6-9 12L3 9z"/><path fill="#7fdcff" d="M7 3l2 6h6l2-6zM3 9h18l-9 12z" opacity=".55"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path fill="#ff4b5c" d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/><path fill="#fff" opacity=".45" d="M7.5 7.5a2 2 0 0 1 2-1.3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path fill="#f5b301" d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="m12 2.5 2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    trophy: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zm-1 4v1a2 2 0 0 0 1.3 1.9A5 5 0 0 1 7 8V7zm11 0v1a5 5 0 0 1-.3 1.9A2 2 0 0 0 18 8V7z"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 3h11a3 3 0 0 1 3 3v15H7a2 2 0 0 1-2-2zm2 14v2h10v-2zm2-10v2h6V7z"/></svg>',
    jump: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 3 5 10h4v5h6v-5h4zM6 18h12v3H6z"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/></svg>',
    learn: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 3 2 8l10 5 8-4v6h2V8zM6 12.2V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.8l-6 3z"/></svg>',
    practice: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 13h4v8H3zm7-6h4v14h-4zm7-4h4v18h-4z"/></svg>',
    league: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5zm0 4.5 1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z"/></svg>',
    me: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z"/></svg>',
    cog: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7 7 0 0 0-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.47.47 0 0 0-.47.41l-.36 2.54a7.3 7.3 0 0 0-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87a.47.47 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54a7 7 0 0 0 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.48.48 0 0 0-.12-.61zM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M15 5l-7 7 7 7"/></svg>',
    chest: '<svg viewBox="0 0 24 24"><path fill="#c98a2b" d="M3 10h18v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path fill="#e0a43a" d="M5 4h14a2 2 0 0 1 2 2v4H3V6a2 2 0 0 1 2-2z"/><rect x="10" y="8" width="4" height="5" rx="1" fill="#f5d36b"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 2h2v20H5zm3 1h11l-2.5 4.5L19 12H8z"/></svg>',
  };
  const volt = `<svg viewBox="0 0 100 100"><circle cx="50" cy="54" r="40" fill="#2f6bff"/><circle cx="50" cy="54" r="40" fill="none" stroke="#1d4fd1" stroke-width="6"/><path fill="#ffd43b" d="M55 22 33 58h15l-5 24 24-38H52z"/><circle cx="37" cy="46" r="4" fill="#fff"/><circle cx="63" cy="46" r="4" fill="#fff"/></svg>`;

  /* ---------- catalog ---------- */
  const SK = {}, ORDER = [], GEN = {};
  FE.units.forEach((u, ui) => u.skills.forEach((s, si) => {
    const key = u.id + '.' + s.id, items = [];
    (s.g || []).forEach((g, i) => items.push({ k: key + '.g' + i, fn: g }));
    (s.cq || []).forEach((c, i) => items.push({ k: key + '.c' + i, fn: FE.concept(c), c: 1 }));
    SK[key] = { key, u, ui, s, si, items }; ORDER.push(key); items.forEach(it => { GEN[it.k] = { ...it, sk: key }; });
  }));
  const unitKeys = u => u.skills.map(s => u.id + '.' + s.id);
  const color = ui => COLORS[ui % COLORS.length];

  /* ---------- dates ---------- */
  const pad = n => String(n).padStart(2, '0');
  const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dstr(new Date());
  const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return dstr(d); };
  const diff = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5); // b − a in days
  const weekStart = s => { const d = parseD(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return dstr(d); };

  /* ---------- state ---------- */
  const LS = 'fevolt.v1';
  const fresh = () => ({ v: 1, upd: 0, created: today(), goal: 30, sk: {}, gn: {}, xp: {}, sec: {}, gems: 100, hearts: MAXH, hT: Date.now(), heartsOn: true, sound: true, frz: 1, frzDays: [], frzChk: '', tested: {}, miss: [], q: null, ach: {}, lg: { wk: '', tier: 0, hist: [] }, lessons: 0, perfect: 0, firsts: 0, exam: null, exams: [], seen: {}, name: '', onb: false, exD: '', ns: {}, claim: {} });
  let S = fresh();
  try { const raw = localStorage.getItem(LS); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) { /* private mode */ }

  /* ---------- sync (db per-viewer document) ---------- */
  const sync = { backend: null, ref: null, sb: null, uid: null, email: '', state: 'connecting', saving: false, again: false, timer: 0, loaded: false };
  function merge(a, b) { // combine two progress records; newer settings win, progress takes the best of both
    const [old, neu] = (a.upd || 0) >= (b.upd || 0) ? [b, a] : [a, b];
    const out = JSON.parse(JSON.stringify(neu));
    for (const k in old.sk) if (!out.sk[k] || (old.sk[k].t || 0) > (out.sk[k].t || 0)) out.sk[k] = old.sk[k];
    for (const k in old.gn) if (!out.gn[k] || (old.gn[k].t || 0) > (out.gn[k].t || 0)) out.gn[k] = old.gn[k];
    for (const k in old.xp) out.xp[k] = Math.max(out.xp[k] || 0, old.xp[k]);
    for (const k in old.sec) out.sec[k] = Math.max(out.sec[k] || 0, old.sec[k]);
    out.frzDays = [...new Set([...(out.frzDays || []), ...(old.frzDays || [])])];
    out.tested = { ...old.tested, ...out.tested }; out.ach = { ...old.ach, ...out.ach }; out.seen = { ...old.seen, ...out.seen };
    out.lessons = Math.max(out.lessons || 0, old.lessons || 0); out.perfect = Math.max(out.perfect || 0, old.perfect || 0); out.firsts = Math.max(out.firsts || 0, old.firsts || 0);
    const ex = new Map(); [...(old.exams || []), ...(out.exams || [])].forEach(e => ex.set(e.t, e)); out.exams = [...ex.values()].sort((x, y) => x.t - y.t).slice(-20);
    out.ns = { ...(old.ns || {}) }; for (const k in (neu.ns || {})) out.ns[k] = Math.max(out.ns[k] || 0, neu.ns[k]); // sessions per day
    out.claim = { ...(old.claim || {}), ...(out.claim || {}) }; out.onb = !!(out.onb || old.onb);
    if (!out.name && old.name) out.name = old.name; if (!out.exD && old.exD) out.exD = old.exD;
    if (old.q && out.q && old.q.day === out.q.day) { for (const k in old.q.p) out.q.p[k] = Math.max(out.q.p[k] || 0, old.q.p[k]); out.q.got = [...new Set([...(out.q.got || []), ...(old.q.got || [])])]; }
    return out;
  }
  function save() {
    S.upd = Date.now();
    try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { }
    if (sync.backend && sync.loaded) { clearTimeout(sync.timer); sync.timer = setTimeout(push, 1500); }
    remSoon();
  }
  async function push() {
    if (sync.saving) { sync.again = true; return; }
    sync.saving = true; setSync('saving');
    try {
      if (sync.backend === 'claude') await sync.ref.set({ s: JSON.stringify(S), upd: S.upd });
      else if (sync.backend === 'code') { const body = new URLSearchParams(); body.append('key', codeKey(getCode())); body.append('value', JSON.stringify(S)); const r = await fetch(CODE_BASE + 'update', { method: 'POST', body }); if (!r.ok) throw new Error('push ' + r.status); }
      else if (sync.backend === 'supabase') { const { error } = await sync.sb.from('progress').upsert({ user_id: sync.uid, data: JSON.stringify(S), upd: S.upd }); if (error) throw error; }
      setSync('synced');
    } catch (e) { setSync(e && e.code === 'quota_exceeded' ? 'full' : 'error'); }
    sync.saving = false; if (sync.again) { sync.again = false; push(); }
  }
  function setSync(s) { sync.state = s; const el = $('#syncnote'); if (el) el.textContent = syncText(); }
  const syncText = () => ({ nocode: 'Sync is off, so progress stays on this device. Create a sync code to use FE Volt on more than one device.', connecting: 'Connecting to sync…', synced: sync.backend === 'code' ? 'Synced with your code. Progress follows you to every device that uses it.' : sync.backend === 'supabase' ? `Synced to your FE Volt account${sync.email ? ' (' + sync.email + ')' : ''}, so it follows you to any device.` : 'Synced to your Claude account, so it follows you to any device.', signedout: 'Sign in to sync your progress across devices. Until then it stays on this device.', nocfg: 'Sync isn\'t set up yet, so progress is saved on this device only.', offline: 'You\'re offline. Progress is saved on this device and will sync when you reconnect.', saving: 'Saving…', local: 'Sync is off in this view, so progress is saved on this device only. Open the page while signed in to Claude to sync.', error: 'The last save to your account did not go through. Progress is safe on this device and will sync on your next answer.', full: 'Your account storage for this page is full, so progress is saved on this device only.', slow: 'Still reaching your account. Progress is saved on this device in the meantime.' }[sync.state]);
  async function initSync() {
    try {
      const cl = window.claude; if (!cl || !cl.use) return hasCfg() ? initSupabase() : initCode();
      const [db, user] = await Promise.all([cl.use('db'), cl.use('user')]);
      if (!db || !user) return setSync('local');
      const uid = await user.id(); if (!uid) return setSync('local');
      sync.backend = 'claude';
      sync.ref = db.doc('data/users/' + uid + '/progress');
      const slow = setTimeout(() => { if (!sync.loaded) setSync('slow'); }, 10000);
      sync.ref.onSnapshot(snap => {
        if (snap.metadata.fromCache && !sync.loaded) return;
        clearTimeout(slow);
        const d = snap.exists ? snap.data() : null;
        if (!sync.loaded) {
          sync.loaded = true;
          if (d && d.s) { try { S = merge(S, Object.assign(fresh(), JSON.parse(d.s))); } catch (e) { } }
          setSync('synced'); daily(); if (!SESS) render(); if (!d || d.upd !== S.upd) save();
        } else if (d && d.upd > S.upd && !SESS && !snap.metadata.hasPendingWrites) {
          try { S = merge(S, Object.assign(fresh(), JSON.parse(d.s))); try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } render(); } catch (e) { }
        }
      }, () => { clearTimeout(slow); if (!sync.loaded) setSync('local'); });
    } catch (e) { setSync('local'); }
  }


  /* ---------- standalone web app: Supabase account sync ---------- */
  const CFG = window.FE_CONFIG || {};
  const hasCfg = () => !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  async function initSupabase() {
    if (!hasCfg()) return setSync('nocfg');
    try {
      if (!window.supabase) await loadScript('vendor/supabase.js');
      sync.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'fevolt-auth' } });
      sync.backend = 'supabase';
      const { data } = await sync.sb.auth.getSession();
      if (data && data.session) await onSignedIn(data.session); else { setSync('signedout'); if (VIEW === 'settings' && !SESS) render(); }
      sync.sb.auth.onAuthStateChange((ev, session) => { if (ev === 'SIGNED_IN' && session && session.user.id !== sync.uid) onSignedIn(session); if (ev === 'SIGNED_OUT') { sync.uid = null; sync.loaded = false; sync.email = ''; setSync('signedout'); if (!SESS) render(); } });
      document.addEventListener('visibilitychange', () => { if (!document.hidden && sync.uid && !SESS) pull(); });
      window.addEventListener('online', () => { if (sync.uid) pull(); });
      window.addEventListener('offline', () => setSync('offline'));
    } catch (e) { setSync(navigator.onLine === false ? 'offline' : 'error'); }
  }
  async function onSignedIn(session) { sync.uid = session.user.id; sync.email = session.user.email || ''; await pull(); }
  async function pull() {
    try {
      const { data, error } = await sync.sb.from('progress').select('data,upd').eq('user_id', sync.uid).maybeSingle();
      if (error) throw error;
      const first = !sync.loaded; sync.loaded = true;
      if (data && data.data && (first || data.upd > S.upd)) { S = merge(S, Object.assign(fresh(), JSON.parse(data.data))); try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } }
      setSync('synced'); daily(); if (!SESS) render();
      if (!data || data.upd !== S.upd) save();
    } catch (e) { setSync(navigator.onLine === false ? 'offline' : 'error'); }
  }
  function accountCard() {
    if (sync.backend === 'claude') return '';
    if (!hasCfg()) return codeCard();
    if (sync.uid) return `<div class="card"><h3>Account and sync</h3><p class="small" style="margin:0 0 10px">Signed in as <b>${esc(sync.email)}</b>.</p><button class="btn ghost" id="so-out">Sign out</button></div>`;
    return `<div class="card"><h3>Account and sync</h3><p class="small muted">Sign in to keep your progress in sync on every device.</p><form id="authf" style="display:grid;gap:10px"><input class="inp" id="au-email" type="email" autocomplete="email" placeholder="Email" required><input class="inp" id="au-pass" type="password" autocomplete="current-password" placeholder="Password (8+ characters)" minlength="8" required><div class="row"><button class="btn" type="submit" id="au-in">Sign in</button><button class="btn ghost" type="button" id="au-up">Create account</button></div><p class="small" id="au-msg" style="margin:0"></p></form></div>`;
  }
  function bindAccount() {
    bindCode();
    const out = $('#so-out'); if (out) out.onclick = async () => { await sync.sb.auth.signOut(); toast('Signed out. Progress stays on this device.'); };
    const f = $('#authf'); if (!f) return;
    const msg = t => { $('#au-msg').textContent = t; };
    const creds = () => ({ email: $('#au-email').value.trim(), password: $('#au-pass').value });
    f.onsubmit = async e => { e.preventDefault(); if (!sync.sb) return msg('Sync is still loading. Try again in a moment.'); msg('Signing in…'); const { error } = await sync.sb.auth.signInWithPassword(creds()); if (error) msg(error.message); };
    $('#au-up').onclick = async () => { if (!f.reportValidity()) return; if (!sync.sb) return msg('Sync is still loading. Try again in a moment.'); msg('Creating your account…'); const { data, error } = await sync.sb.auth.signUp(creds()); if (error) return msg(error.message); if (!data.session) msg('Check your email and tap the confirmation link, then come back here and sign in.'); };
  }


  /* ---------- standalone web app: no-account sync code (same approach as the Weekly Focus Tracker) ---------- */
  const CODE_BASE = 'https://textdb.online/', CODE_LS = 'fevolt-sync-code';
  const getCode = () => { try { return localStorage.getItem(CODE_LS) || ''; } catch (e) { return ''; } };
  const setCode = c => { try { c ? localStorage.setItem(CODE_LS, c) : localStorage.removeItem(CODE_LS); } catch (e) { } };
  const codeKey = c => 'fev' + canonCode(c).slice(4).replace(/-/g, '').toLowerCase();
  const canonCode = v => { let r = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (r.startsWith('FEV') && r.length > 12) r = r.slice(3); r = r.slice(0, 12); return 'FEV-' + (r.match(/.{1,4}/g) || []).join('-'); };
  function genCode() { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = new Uint8Array(12); if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b); else for (let i = 0; i < 12; i++) b[i] = Math.floor(Math.random() * 256); return canonCode([...b].map(x => a[x % a.length]).join('')); }
  async function fetchRemote(code) { const r = await fetch(CODE_BASE + codeKey(code), { cache: 'no-store' }); if (!r.ok) throw new Error('pull ' + r.status); const t = (await r.text() || '').trim(); if (!t) return null; try { const o = JSON.parse(t); return o && typeof o === 'object' && o.sk ? o : null; } catch (e) { return null; } }
  let codeBound = false;
  function initCode() {
    if (!getCode()) { sync.backend = null; return setSync('nocode'); }
    sync.backend = 'code'; sync.loaded = false; setSync('connecting');
    if (!codeBound) { codeBound = true; document.addEventListener('visibilitychange', () => { if (!document.hidden && sync.backend === 'code' && !SESS) codePull(); }); window.addEventListener('online', () => { if (sync.backend === 'code') codePull(); }); window.addEventListener('offline', () => { if (sync.backend === 'code') setSync('offline'); }); }
    codePull();
  }
  async function codePull() { // pull first, merge, then push only if something differs
    try {
      const remote = await fetchRemote(getCode());
      sync.loaded = true;
      if (remote) { S = merge(S, Object.assign(fresh(), remote)); try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } }
      setSync('synced'); daily(); if (!SESS) render();
      if (!remote || remote.upd !== S.upd) save();
    } catch (e) { setSync(navigator.onLine === false ? 'offline' : 'error'); }
  }
  async function connectCode(raw) {
    const code = canonCode(raw); if (code.replace(/[^A-Z0-9]/g, '').length < 15) return 'That doesn\'t look like a full sync code.';
    try { const remote = await fetchRemote(code); if (!remote) return 'Code not found. Create it on your other device first, then try again.'; if (!hasProgress()) S.upd = 0; /* a fresh device takes the other device's settings too */ setCode(code); initCode(); return null; }
    catch (e) { return 'Couldn\'t reach the sync server. Check your connection and try again.'; }
  }
  function codeCard() {
    const c = getCode();
    if (c) return `<div class="card"><h3>Sync between devices</h3><div class="row"><code class="pill" style="font-size:17px;letter-spacing:1px">${esc(c)}</code><button class="btn ghost" id="sc-copy">Copy</button></div><p class="small muted">Enter this code on your other devices to share progress. Anyone with the code can see and change your progress, so keep it to yourself.</p><button class="btn ghost" id="sc-stop">Stop syncing on this device</button></div>`;
    return `<div class="card"><h3>Sync between devices</h3><p class="small muted">Use FE Volt on your phone and computer with no account: create a code here, then enter it on your other device.</p><div class="row"><button class="btn" id="sc-new">Create sync code</button><button class="btn ghost" id="sc-enter">Enter a code</button></div><form id="sc-form" hidden style="margin-top:12px;display:grid;gap:10px"><input class="inp" id="sc-in" placeholder="FEV-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn" type="submit">Connect</button><p class="small" id="sc-msg" style="margin:0"></p></form></div>`;
  }
  function bindCode() {
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
    on('#sc-new', () => { setCode(genCode()); sync.backend = 'code'; sync.loaded = true; save(); push(); render(); toast('Sync code created. Enter it on your other device.'); });
    on('#sc-enter', () => { const f = $('#sc-form'); f.hidden = !f.hidden; if (!f.hidden) $('#sc-in').focus(); });
    on('#sc-copy', async () => { try { await navigator.clipboard.writeText(getCode()); toast('Code copied.'); } catch (e) { toast('Select the code and copy it.'); } });
    on('#sc-stop', () => { setCode(''); sync.backend = null; sync.loaded = false; setSync('nocode'); render(); toast('This device stopped syncing. Its progress stays here.'); });
    const f = $('#sc-form'); if (f) f.onsubmit = async e => { e.preventDefault(); $('#sc-msg').textContent = 'Connecting…'; const err = await connectCode($('#sc-in').value); if (err) $('#sc-msg').textContent = err; else toast('Connected. Progress from both devices is combined.'); };
  }

  /* ---------- study reminders: notifications scheduled on the phone by the iPhone app ----------
     In the iPhone app (Capacitor build, see .github/workflows/build-ipa.yml) Capacitor's LocalNotifications plugin is
     at window.Capacitor.Plugins. reminders.js works out the next 30 days of reminders from the last study day and the
     streak, and remApply() cancels the old set and schedules the new one whenever progress changes or the app opens.
     They fire while the app is closed, with no server. A web page can't do that on iPhone, so the web version only
     explains where reminders live. Settings are per device (localStorage), outside the synced progress. */
  const REM_LS = 'fevolt-remind', REM_LINES = 'fevolt-remind-lines', REM_TEST = 3000;
  const remLocal = () => { try { return JSON.parse(localStorage.getItem(REM_LS) || '{}') || {}; } catch (e) { return {}; } };
  const remStore = o => { try { localStorage.setItem(REM_LS, JSON.stringify(o)); } catch (e) { } };
  const remLines = () => { try { return JSON.parse(localStorage.getItem(REM_LINES) || '{}') || {}; } catch (e) { return {}; } };
  const remLinesSave = o => { try { localStorage.setItem(REM_LINES, JSON.stringify(o)); } catch (e) { } };
  function native() { // the LocalNotifications plugin when running as the iPhone app, else null
    const C = window.Capacitor;
    if (!C || !C.Plugins || !C.Plugins.LocalNotifications) return null;
    if (typeof C.isNativePlatform === 'function' && !C.isNativePlatform()) return null;
    return C.Plugins.LocalNotifications;
  }
  let remPerm = '';  // 'granted', 'denied' or 'prompt' once checked
  function remStatus() {
    if (window.claude) return 'claude';
    if (!native()) return 'web';
    if (remPerm === 'denied') return 'denied';
    return remLocal().on ? 'on' : 'off';
  }
  const lastStudy = () => Object.keys(S.xp).filter(d => S.xp[d] > 0).sort().pop() || '';
  let remT = 0, remSig = '';
  function remSoon() { if (native()) { clearTimeout(remT); remT = setTimeout(() => remApply(), 1500); } }
  async function remApply(force) {
    const N = native(), R = window.FE_REMIND; if (!N || !R) return;
    const me = remLocal(), sig = [today(), lastStudy(), streak(), me.on && remPerm !== 'denied' ? me.hour : '-', S.name || ''].join('|');
    if (!force && sig === remSig) return;
    remSig = sig;
    let list = [];
    if (me.on && remPerm !== 'denied') { const st = remLines(); list = R.schedule({ now: new Date(), hour: me.hour, last: lastStudy(), n: streak(), name: S.name }, st); remLinesSave(st); }
    try { await N.cancel({ notifications: R.ALL_IDS.map(id => ({ id })) }); } catch (e) { }
    if (list.length) {
      try { await N.schedule({ notifications: list.map(x => ({ id: x.id, title: x.title, body: x.body, schedule: { at: x.at, allowWhileIdle: true } })) }); }
      catch (e) { remSig = ''; }
    }
  }
  async function remCheck() { // on launch: read the permission and refresh what's scheduled
    const N = native(); if (!N) return;
    try { const p = await N.checkPermissions(); remPerm = (p && p.display) || ''; } catch (e) { }
    if (VIEW === 'settings' && !SESS) render();
    remApply(true);
  }
  async function remEnable(hour) {
    const N = native(); if (!N) return 'Reminders only work in the FE Volt iPhone app.';
    let p; try { p = await N.requestPermissions(); } catch (e) { return 'Couldn\'t ask for permission: ' + (e && e.message || e); }
    remPerm = (p && p.display) || '';
    if (remPerm !== 'granted') return remPerm === 'denied' ? 'Notifications are blocked. Turn them on in iPhone Settings → Notifications → FE Volt, then try again.' : 'Volt needs permission to send notifications. Tap the button again and choose Allow.';
    const me = remLocal(); me.on = true; me.hour = hour; remStore(me);
    await remApply(true);
    return null;
  }
  async function remDisable() { const me = remLocal(); me.on = false; remStore(me); await remApply(true); }
  async function remTest() {
    const N = native(), RO = window.FE_ROASTS; if (!N) return;
    const st = remLines(); st.decks = st.decks || {};
    const n = streak(), m = RO ? RO.next(n ? 'risk' : 'fresh', n, 0, st.decks, undefined, S.name) : { title: 'FE Volt', body: 'Time to study.' }; remLinesSave(st);
    try { await N.schedule({ notifications: [{ id: REM_TEST, title: m.title, body: m.body, schedule: { at: new Date(Date.now() + 5000) } }] }); toast('Test coming in 5 seconds. Lock your phone to see it like a real one.'); }
    catch (e) { toast('Couldn\'t schedule a notification: ' + (e && e.message || e)); }
  }
  const hourName = h => (h % 12 || 12) + (h < 12 ? ' am' : ' pm');
  function remCard() {
    const st = remStatus(), me = remLocal(), hour = Number.isInteger(me.hour) ? me.hour : 19;
    if (st === 'claude') return '';
    const pickHour = `<div class="toggle"><label for="rm-h">Remind me at</label><select id="rm-h">${Array.from({ length: 17 }, (_, i) => i + 6).map(h => `<option value="${h}" ${h === hour ? 'selected' : ''}>${hourName(h)}</option>`).join('')}</select></div>`;
    const body = {
      web: '<p class="small muted">Study reminders come with the FE Volt iPhone app, which schedules them on your phone. A web page can\'t send them while it\'s closed.</p>',
      denied: '<p class="small">Notifications are blocked for FE Volt. Turn them on in iPhone <b>Settings → Notifications → FE Volt</b>, then come back here.</p>',
      off: `<p class="small muted">If you haven't studied by your chosen time, Volt sends you a notification. If your streak is on the line, there's a last call at 10 pm. Volt will berate you. Then it will beg. Loudly.</p>${pickHour}<button class="btn wide" id="rm-on" style="margin-top:10px">Turn on reminders</button><p class="small" id="rm-msg" style="margin:8px 0 0"></p>`,
      on: `<p class="small muted">Volt checks in at your chosen time on any day you haven't studied yet, with a last call at 10 pm while your streak is alive. If you study on another device, open FE Volt here once so it knows.</p>${pickHour}<div class="row" style="margin-top:10px"><button class="btn ghost" id="rm-test">Send a test</button><button class="btn ghost" id="rm-off">Turn off</button></div><p class="small" id="rm-msg" style="margin:8px 0 0"></p>`,
    }[st];
    return `<div class="card"><h3>Study reminders</h3>${body}</div>`;
  }
  function bindRem() {
    const msg = t => { const el = $('#rm-msg'); if (el) el.textContent = t; };
    const on = $('#rm-on'); if (on) on.onclick = async () => { on.disabled = true; msg('Asking for permission…'); const err = await remEnable(+$('#rm-h').value); if (err) { msg(err); on.disabled = false; } else { render(); toast('Reminders on. Volt will be watching.'); } };
    const off = $('#rm-off'); if (off) off.onclick = async () => { off.disabled = true; await remDisable(); render(); toast('Reminders off. Volt is sulking.'); };
    const te = $('#rm-test'); if (te) te.onclick = remTest;
    const h = $('#rm-h'); if (h && remLocal().on) h.onchange = () => { const me = remLocal(); me.hour = +h.value; remStore(me); remApply(true); toast('Reminder time set to ' + hourName(me.hour) + '.'); };
  }

  /* ---------- derived ---------- */
  const skl = k => S.sk[k] || (S.sk[k] = { l: 0, m: 0, n: 0, iv: 0, due: '', t: 0 });
  const peek = k => S.sk[k];
  const learned = k => { const s = peek(k); return !!s && (s.l > 0 || S.tested[SK[k].u.id]); };
  const unitDone = u => unitKeys(u).every(k => (peek(k) || {}).l >= 3) || !!S.tested[u.id];
  const unitOpen = ui => ui === 0 || unitDone(FE.units[ui - 1]) || FE.units.slice(ui).some(unitDone);
  function skillOpen(key) { const sk = SK[key]; if (!unitOpen(sk.ui)) return false; if (sk.si === 0) return true; const prev = sk.u.id + '.' + sk.u.skills[sk.si - 1].id; return (peek(prev) || {}).l >= 3 || !!S.tested[sk.u.id] || (peek(key) || {}).l > 0; }
  const active = d => (S.xp[d] || 0) > 0 || S.frzDays.includes(d);
  function streak() { let d = today(); if (!active(d)) d = addDays(d, -1); let n = 0; while (active(d) && n < 5000) { n++; d = addDays(d, -1); } return n; }
  const doneToday = () => (S.xp[today()] || 0) > 0;
  function hearts() { if (S.hearts < MAXH) { const g = Math.floor((Date.now() - S.hT) / HEART_MS); if (g > 0) { S.hearts = Math.min(MAXH, S.hearts + g); S.hT += g * HEART_MS; if (S.hearts >= MAXH) S.hT = Date.now(); } } return S.hearts; }
  function loseHeart() { if (!S.heartsOn) return; hearts(); if (S.hearts >= MAXH) S.hT = Date.now(); S.hearts = Math.max(0, S.hearts - 1); }
  const totalXP = () => Object.values(S.xp).reduce((a, b) => a + b, 0);
  function weak(k) { const s = peek(k); if (!s) return 0; const od = s.due ? Math.max(0, diff(s.due, today())) / Math.max(1, s.iv) : 0; return (1 - s.m) + Math.min(od, 2) * 0.35 + 0.05; }
  const areaMastery = u => unitKeys(u).reduce((a, k) => a + ((peek(k) || {}).m || 0), 0) / u.skills.length;
  const readiness = () => { const W = FE.units.reduce((a, u) => a + u.mid, 0); return FE.units.reduce((a, u) => a + u.mid * areaMastery(u), 0) / W; };

  /* ---------- daily upkeep: freezes, quests, league ---------- */
  const QUESTS = [
    { id: 'xp', t: n => `Earn ${n} XP`, n: () => S.goal },
    { id: 'first', t: n => `Get ${n} answers right on the first try`, n: () => 12 },
    { id: 'lessons', t: n => `Complete ${n} lessons`, n: () => 2 },
    { id: 'weak', t: () => 'Finish a weak-spots practice', n: () => 1 },
    { id: 'perfect', t: () => 'Finish a lesson with no misses', n: () => 1 },
    { id: 'min', t: n => `Study for ${n} minutes`, n: () => 15 },
    { id: 'combo', t: n => `Get ${n} correct in a row`, n: () => 8 },
  ];
  // Bigger goals on top of the daily three: a weekly challenge and a monthly quest, each with a gem reward.
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const WEEK_N = 5, WEEK_GEMS = 50, MONTH_N = 30, MONTH_GEMS = 150;
  const weekDays = () => { const w = weekStart(today()); let n = 0; for (let i = 0; i < 7; i++) if ((S.xp[addDays(w, i)] || 0) > 0) n++; return n; };
  const monthSessions = () => { const m = today().slice(0, 7); return Object.keys(S.ns || {}).filter(d => d.startsWith(m)).reduce((a, d) => a + S.ns[d], 0); };
  const bigQuests = () => [
    { id: 'w:' + weekStart(today()), kind: 'Weekly challenge', t: `Study on ${WEEK_N} days this week`, p: weekDays(), n: WEEK_N, gems: WEEK_GEMS },
    { id: 'm:' + today().slice(0, 7), kind: MONTHS[+today().slice(5, 7) - 1] + ' quest', t: `Finish ${MONTH_N} lessons or practices`, p: monthSessions(), n: MONTH_N, gems: MONTH_GEMS },
  ];
  function claimBig() { bigQuests().forEach(q => { if (q.p >= q.n && !S.claim[q.id]) { S.claim[q.id] = Date.now(); S.gems += q.gems; notes.push(`${q.kind} complete: ${q.t}. +${q.gems} gems`); } }); }
  // Every quest with its progress, for the profile card and the after-session progress screen.
  function questList() {
    daily(); const q = S.q;
    return q.ids.map(id => { const d = QUESTS.find(x => x.id === id), n = d.n(); return { id: 'd:' + id, kind: 'Daily quest', t: d.t(n), p: Math.min(n, q.p[id] || 0), n, gems: 10, got: q.got.includes(id) }; })
      .concat(bigQuests().map(b => ({ ...b, p: Math.min(b.n, b.p), got: !!S.claim[b.id] })));
  }
  const questRow = (x, from) => `<div class="qrow ${x.got ? 'got' : ''}"><small>${esc(x.kind)}</small><b>${esc(x.t)}</b><span class="n">${x.p}/${x.n}</span><div class="bar" style="grid-column:1/3"><i style="width:${100 * (from ? from.p : x.p) / x.n}%" data-to="${100 * x.p / x.n}"></i></div>${x.got ? `<span class="rw">${from && !from.got ? 'Done! ' : 'Done · '}+${x.gems} gems</span>` : `<span class="rw" style="color:var(--ink2)">${I.chest.replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} ${x.gems} gems</span>`}</div>`;
  let notes = [];
  function daily() {
    const t = today(), before = JSON.stringify([S.frzChk, S.q && S.q.day, S.lg.wk]);
    if (S.frzChk !== t) {
      S.frzChk = t; const y = addDays(t, -1);
      if (!active(y)) { let L = null; for (let i = 2; i < 400; i++) { const d = addDays(t, -i); if (active(d)) { L = d; break; } } if (L) { const gap = diff(L, y); if (gap > 0 && gap <= S.frz) { for (let i = 1; i <= gap; i++) S.frzDays.push(addDays(L, i)); S.frz -= gap; notes.push(`A streak freeze covered ${gap === 1 ? 'yesterday' : gap + ' missed days'}. Your streak is safe.`); } else if (gap > 0 && Object.keys(S.xp).length) notes.push('Your streak reset. Today is a fresh start, so one lesson begins a new one.'); } }
    }
    if (!S.q || S.q.day !== t) { const seed = Number(t.replace(/-/g, '')); const ids = FE.withSeed(seed, () => H.pickn(QUESTS, 3)).map(q => q.id); S.q = { day: t, ids, p: {}, got: [] }; }
    const wk = weekStart(t);
    if (S.lg.wk !== wk) { if (S.lg.wk) finishLeague(S.lg.wk); S.lg.wk = wk; }
    if (JSON.stringify([S.frzChk, S.q.day, S.lg.wk]) !== before) save();
  }
  function track(id, n = 1, set) {
    daily(); const q = S.q; if (!q.ids.includes(id)) return; q.p[id] = set ? Math.max(q.p[id] || 0, n) : (q.p[id] || 0) + n;
    const def = QUESTS.find(x => x.id === id); if (q.p[id] >= def.n() && !q.got.includes(id)) { q.got.push(id); S.gems += 10; notes.push(`Quest done: ${def.t(def.n())}. +10 gems`); if (q.got.length === 3) { S.gems += 20; notes.push('All three daily quests done. +20 bonus gems'); } }
  }

  /* ---------- leagues (computer rivals) ---------- */
  const TIERS = ['Bronze', 'Silver', 'Gold', 'Sapphire', 'Ruby', 'Emerald', 'Amethyst', 'Pearl', 'Obsidian', 'Diamond'];
  const TCOL = ['#c07a3e', '#8f9bb0', '#e0a800', '#2f6bff', '#e5484d', '#2a9d4b', '#8e5cff', '#d48aa6', '#3d4454', '#18b4e8'];
  const BASE = [90, 140, 200, 260, 330, 400, 480, 560, 650, 750];
  const NAMES = ['Kirchhoff Fan', 'PhasorPhil', 'Zener Zen', 'Ohm Sweet Ohm', 'Bode Runner', 'Laplace Lane', 'Nyquist Nate', 'Volta Vic', 'Tesla Tess', 'Faraday Fay', 'Gauss Gabi', 'Maxwell Max', 'Boolean Bea', 'Mesh Mira', 'Norton Ned', 'Thevenin Theo', 'Diode Dee', 'MOSFET Mo', 'Op-Amp Ola', 'Henry H.', 'Coulomb Cal', 'Ampère Amy', 'Fourier Finn', 'Shannon Sam', 'Kelvin Kai', 'Joule Jo', 'Watt Walt', 'Siemens Sia', 'Weber Wes', 'Hertz Harper'];
  function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rivals(wk, tier) {
    return FE.withSeed(hashStr(wk) + tier * 977, () => H.pickn(NAMES, 19).map(name => { const f = H.pick([0, 0, 0.15, 0.3, 0.5, 0.7, 0.9, 1, 1.1, 1.3, 1.6, 2, 2.6]); const prof = Array.from({ length: 7 }, () => H.rnd() < 0.2 ? 0 : 0.3 + H.rnd()); const s = prof.reduce((a, b) => a + b, 0) || 1; return { name, total: Math.round(BASE[tier] * f), prof: prof.map(p => p / s) }; }));
  }
  function rivalXP(r, wk, atTime) { const st = parseD(wk).getTime(); const days = Math.max(0, Math.min(7, (atTime - st) / 864e5)); let x = 0; for (let i = 0; i < 7; i++) x += r.prof[i] * Math.max(0, Math.min(1, days - i)); return Math.round(r.total * x); }
  const weekXP = wk => { let x = 0; for (let i = 0; i < 7; i++) x += S.xp[addDays(wk, i)] || 0; return x; };
  function standings(wk, tier, atTime) { const me = { name: S.name ? S.name + ' (you)' : 'You', me: 1, xp: weekXP(wk) }; const list = rivals(wk, tier).map(r => ({ name: r.name, xp: rivalXP(r, wk, atTime) })); list.push(me); list.sort((a, b) => b.xp - a.xp || (a.me ? -1 : b.me ? 1 : 0)); return list; }
  function finishLeague(wk) {
    const my = weekXP(wk); if (!my) return;
    const end = parseD(addDays(wk, 7)).getTime(); const st = standings(wk, S.lg.tier, end); const rank = st.findIndex(x => x.me) + 1; let res = 'stayed';
    if (rank <= 5 && S.lg.tier < 9) { S.lg.tier++; res = 'promoted'; } else if (rank >= 16 && S.lg.tier > 0) { S.lg.tier--; res = 'demoted'; }
    S.lg.hist.push({ wk, rank, res, tier: S.lg.tier }); S.lg.hist = S.lg.hist.slice(-20);
    notes.push(res === 'promoted' ? `You finished #${rank} last week and moved up to the ${TIERS[S.lg.tier]} league.` : res === 'demoted' ? `You finished #${rank} last week and moved down to ${TIERS[S.lg.tier]}.` : `You finished #${rank} last week and stayed in ${TIERS[S.lg.tier]}.`);
    if (rank <= 3) S.gems += [0, 30, 20, 10][rank];
  }

  /* ---------- achievements ---------- */
  const ACH = [
    ['streak3', '3-day streak', () => streak() >= 3], ['streak7', 'Week streak', () => streak() >= 7], ['streak30', '30-day streak', () => streak() >= 30], ['streak100', '100-day streak', () => streak() >= 100],
    ['xp500', '500 XP', () => totalXP() >= 500], ['xp2000', '2,000 XP', () => totalXP() >= 2000], ['xp10000', '10,000 XP', () => totalXP() >= 10000],
    ['unit1', 'First unit done', () => FE.units.some(unitDone)], ['unit5', 'Five units done', () => FE.units.filter(unitDone).length >= 5], ['unitall', 'Whole path done', () => FE.units.every(unitDone)],
    ['perfect10', '10 perfect lessons', () => S.perfect >= 10], ['exam1', 'First timed exam', () => S.exams.length > 0], ['ready70', '70% readiness', () => readiness() >= 0.7],
  ];
  function checkAch() { claimBig(); ACH.forEach(([id, name, f]) => { if (!S.ach[id] && f()) { S.ach[id] = Date.now(); S.gems += 15; notes.push(`Achievement: ${name}. +15 gems`); } }); }

  /* ---------- sound ---------- */
  let AC = null;
  function beep(ok) { if (!S.sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime; (ok ? [660, 880] : [220, 160]).forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = ok ? 'sine' : 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + i * 0.09); g.gain.exponentialRampToValueAtTime(ok ? 0.18 : 0.06, t + i * 0.09 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.16); o.connect(g).connect(AC.destination); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.18); }); } catch (e) { } }

  /* ---------- item selection (adaptive) ---------- */
  const seed = () => Math.floor(Math.random() * 2147483647);
  function wpick(ws) { const t = ws.reduce((a, b) => a + b, 0); let r = Math.random() * t; for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r <= 0) return i; } return ws.length - 1; }
  function pickItem(key, used) {
    const its = SK[key].items; const ws = its.map(it => { const g = S.gn[it.k]; let w = 1.3 - (g ? g.c : 0.5); if (it.c) w *= 0.75; if (used && used.has(it.k)) w *= it.c ? 0.02 : 0.25; return Math.max(w, 0.02); });
    return its[wpick(ws)];
  }
  const modeFor = d => { const r = Math.random(); return d >= 3 ? (r < 0.35 ? 'num' : 'mc') : d === 2 ? (r < 0.15 ? 'num' : 'mc') : 'mc'; };
  function mk(key, d, used) { const it = pickItem(key, used); used && used.add(it.k); return { k: it.k, seed: seed(), mode: modeFor(d) }; }
  function weakKeys(n, exclude) { const pool = ORDER.filter(k => learned(k) && k !== exclude); const out = []; const ws = pool.map(weak); for (let i = 0; i < n && pool.length; i++) { const j = wpick(ws.map(w => w + 0.01)); out.push(pool[j]); ws[j] *= 0.35; } return out; }
  function questionOf(item) { const g = GEN[item.k]; return FE.withSeed(item.seed, () => FE.build(g.fn(), item.mode)); }

  /* ---------- sessions ---------- */
  let SESS = null;
  const TYPES = { lesson: 'Lesson', weak: 'Weak spots', due: 'Review', mistakes: 'Mistakes', skill: 'Skill practice', test: 'Test out', unitrev: 'Unit review' };
  function startSession(type, opt = {}) {
    if (type === 'lesson' && S.heartsOn && hearts() <= 0) return outOfHearts();
    const items = []; const used = new Set();
    if (type === 'lesson') { const key = opt.key, s = skl(key), d = Math.min(3, s.l + 1); const others = weakKeys(2, key); const nMain = others.length ? 6 : 8; for (let i = 0; i < nMain; i++) items.push(mk(key, d, used)); others.forEach((k, i) => items.splice(2 + i * 3, 0, mk(k, 2, used))); }
    else if (type === 'skill') { for (let i = 0; i < 8; i++) items.push(mk(opt.key, 3, used)); }
    else if (type === 'weak') { weakKeys(10).forEach(k => items.push(mk(k, (peek(k) || {}).m > 0.7 ? 3 : 2, used))); }
    else if (type === 'due') { ORDER.filter(k => learned(k) && peek(k).due && peek(k).due <= today()).sort((a, b) => peek(a).due.localeCompare(peek(b).due)).slice(0, 10).forEach(k => items.push(mk(k, 2, used))); while (items.length && items.length < 6) items.push(mk(weakKeys(1)[0], 2, used)); }
    else if (type === 'mistakes') { [...new Set(S.miss.map(x => x.k))].reverse().slice(0, 10).forEach(k => { if (GEN[k]) items.push({ k, seed: seed(), mode: Math.random() < 0.25 ? 'num' : 'mc' }); }); }
    else if (type === 'test' || type === 'unitrev') { const ks = unitKeys(opt.unit); const n = type === 'test' ? (ks.length <= 3 ? 12 : 15) : 10; for (let i = 0; i < n; i++) items.push(mk(ks[i % ks.length], 3, used)); }
    if (!items.length) return toast('Nothing to practice here yet. Finish a lesson first.');
    if (type !== 'lesson') for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    SESS = { type, key: opt.key, unit: opt.unit && opt.unit.id, items, i: 0, tries: 0, res: [], xp: 0, combo: 0, best: 0, rq: 0, t0: Date.now(), noHints: type === 'test', sel: null, phase: 'ask', removed: [], qb: questList().map(({ id, p, got }) => ({ id, p, got })) };
    snapshotHot(); drawSession();
  }
  const curQ = () => { const it = SESS.items[SESS.i]; if (!it.q) it.q = questionOf(it); return it.q; };

  function drawSession() {
    const el = $('#sess'); el.hidden = false; document.body.style.overflow = 'hidden';
    const it = SESS.items[SESS.i], q = curQ(), g = GEN[it.k], sk = SK[g.sk];
    const pct = Math.round(100 * SESS.i / SESS.items.length);
    const ref = sk.s.ref; const refT = ref ? `Handbook: ${esc(ref[0])} · search “${ref.slice(1).map(esc).join('”, “')}”` : '';
    const heartBox = (SESS.type === 'lesson' && S.heartsOn) ? `<span class="stat" aria-label="${hearts()} hearts">${I.heart}${hearts()}</span>` : '';
    const label = it.rq ? 'Try a new version' : (g.c ? 'Concept check' : (q.kind === 'num' ? 'Type the answer' : sk.s.name));
    let body = `<div class="qtag">${esc(label)}${SESS.combo >= 3 ? `<span class="combo">${SESS.combo} in a row</span>` : ''}</div><div class="prompt" id="qp">${esc(q.prompt)}</div>`;
    if (q.kind === 'mc') body += `<div class="choices">${q.choices.map((c, i) => `<button class="choice${SESS.removed.includes(i) ? ' gone' : ''}" data-i="${i}" aria-pressed="${SESS.sel === i}"><span class="k">${i + 1}</span><span>${esc(c)}</span></button>`).join('')}</div>`;
    else body += `<label class="numin"><input id="numans" inputmode="decimal" autocomplete="off" placeholder="Your answer" aria-label="Your answer in ${esc(q.unit)}"><span>${esc(q.unit)}</span></label><p class="small muted">Within 2% counts. Use a minus sign for negative values.</p>`;
    if (refT && !SESS.noHints) body += `<div class="ref">${refT}</div>`;
    el.innerHTML = `<div class="shead"><button class="x" id="sx" aria-label="Quit">${I.x}</button><div class="prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>${heartBox}</div>
      <div class="sbody" id="sbody">${body}</div><div class="sfoot" id="sfoot"><div class="in"><button class="btn wide" id="chk" disabled>Check</button></div></div>`;
    el.querySelectorAll('.choice').forEach(b => b.onclick = () => { if (SESS.phase !== 'ask') return; SESS.sel = +b.dataset.i; el.querySelectorAll('.choice').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#chk').disabled = false; });
    const ni = $('#numans'); if (ni) { ni.oninput = () => { $('#chk').disabled = !ni.value.trim(); }; ni.onkeydown = e => { if (e.key === 'Enter' && ni.value.trim()) check(); }; setTimeout(() => ni.focus(), 50); }
    $('#chk').onclick = check; $('#sx').onclick = quitSession;
  }
  function check() {
    const q = curQ(); let ok;
    if (q.kind === 'mc') { if (SESS.sel == null) return; ok = SESS.sel === q.ans; }
    else { ok = FE.check(q, $('#numans').value); if (ok === null) { const i = $('#numans'); i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); return; } }
    if (!SESS.noHints) beep(ok);
    if (ok) return finishItem(SESS.tries === 0 ? 1 : 0.5);
    SESS.tries++;
    if (SESS.tries === 1 && !SESS.noHints) { SESS.phase = 'retry'; if (q.kind === 'mc') { SESS.removed.push(SESS.sel); SESS.sel = null; } showRetry(q); return; }
    finishItem(0);
  }
  function showRetry(q) {
    if (q.kind === 'mc') { const b = document.querySelector(`.choice[data-i="${SESS.removed[SESS.removed.length - 1]}"]`); if (b) { b.classList.add('gone'); b.setAttribute('aria-pressed', 'false'); } }
    const f = $('#sfoot'); f.className = 'sfoot bad';
    f.innerHTML = `<div class="in"><div class="fb"><h3>Not quite. One more try.</h3><p><b>Hint:</b> ${esc(q.hint || 'Recheck each step and your units.')}</p></div><button class="btn bad wide" id="again">Try again</button></div>`;
    $('#again').onclick = () => { SESS.phase = 'ask'; const ff = $('#sfoot'); ff.className = 'sfoot'; ff.innerHTML = '<div class="in"><button class="btn wide" id="chk" disabled>Check</button></div>'; $('#chk').onclick = check; const ni = $('#numans'); if (ni) { ni.value = ''; ni.focus(); } };
  }
  function updateStats(k, score) {
    const g = GEN[k], s = skl(g.sk), now = Date.now();
    s.m = s.m + 0.22 * (score - s.m); s.n++; s.t = now;
    const gs = S.gn[k] || (S.gn[k] = { a: 0, c: 0.5, t: 0 }); gs.a++; gs.c = gs.c + 0.3 * ((score === 1 ? 1 : 0) - gs.c); gs.t = now;
    if (score < 1) { S.miss = S.miss.filter(x => x.k !== k); S.miss.push({ k, t: now }); S.miss = S.miss.slice(-40); }
    else if (SESS && SESS.type === 'mistakes') S.miss = S.miss.filter(x => x.k !== k);
  }
  function finishItem(score) {
    const it = SESS.items[SESS.i], q = curQ(); SESS.phase = 'done';
    SESS.res.push({ k: it.k, score, rq: !!it.rq });
    const xp = score === 1 ? 2 : score > 0 ? 1 : 0; SESS.xp += xp;
    if (score === 1) { SESS.combo++; SESS.best = Math.max(SESS.best, SESS.combo); S.firsts++; track('first'); track('combo', SESS.combo, true); } else SESS.combo = 0;
    updateStats(it.k, score);
    if (score === 0 && SESS.type !== 'test') {
      if (SESS.type === 'lesson') loseHeart();
      if (SESS.rq < 3) { SESS.items.push({ k: it.k, seed: seed(), mode: it.mode, rq: 1 }); SESS.rq++; }
    }
    save();
    const el = $('#sess');
    if (q.kind === 'mc') el.querySelectorAll('.choice').forEach(b => { const i = +b.dataset.i; if (!SESS.noHints) { if (i === q.ans) b.classList.add('right'); else if (i === SESS.sel && score === 0) b.classList.add('wrong'); } b.disabled = true; });
    const f = $('#sfoot');
    const praise = score === 1 ? H.pick(['Nice work!', 'Correct!', 'Exactly right.', 'Spot on.', 'You got it.']) : 'Correct on the second try.';
    const showSol = SESS.noHints ? '' : (score === 0 ? `<div class="sol">${esc(q.sol)}</div>` : `<button class="linkish" id="solbtn">See the worked solution</button><div class="sol" id="sol" hidden>${esc(q.sol)}</div>`);
    if (SESS.noHints) f.className = 'sfoot';
    else f.className = 'sfoot ' + (score > 0 ? 'ok' : 'bad');
    const head = SESS.noHints ? '<h3 style="color:var(--ink2)">Answer saved</h3>' : score > 0 ? `<h3>${praise}</h3>` : `<h3>Correct answer: ${esc(q.kind === 'mc' ? q.choices[q.ans] : q.correctText)}</h3><p>You'll get a fresh version of this one before the lesson ends.</p>`;
    f.innerHTML = `<div class="in"><div class="fb">${head}${showSol}</div><button class="btn ${SESS.noHints ? '' : score > 0 ? 'ok' : 'bad'} wide" id="cont">Continue</button></div>`;
    const sb = $('#solbtn'); if (sb) sb.onclick = () => { $('#sol').hidden = false; sb.remove(); };
    $('#cont').onclick = nextItem; setTimeout(() => $('#cont') && $('#cont').focus(), 30);
  }
  function nextItem() {
    if (SESS.type === 'lesson' && S.heartsOn && hearts() <= 0) { endSession(true); return outOfHearts(true); }
    SESS.i++; SESS.tries = 0; SESS.sel = null; SESS.phase = 'ask'; SESS.removed = [];
    if (SESS.i >= SESS.items.length) return endSession(); snapshotHot(); drawSession();
  }
  function quitSession() {
    modal(`<h2>Quit now?</h2><p class="muted">${SESS.res.length ? 'Answers so far still count toward your stats and XP.' : 'You haven\'t answered anything yet.'}</p><div class="row" style="margin-top:14px"><button class="btn ghost" id="mq">Quit</button><button class="btn" id="mk">Keep going</button></div>`);
    $('#mk').onclick = closeModal; $('#mq').onclick = () => { closeModal(); endSession(true); };
  }
  function endSession(aborted) {
    const s = SESS; if (!s) return; SESS = null; snapshotHot(); const qBefore = s.qb || questList();
    $('#sess').hidden = true; $('#sess').innerHTML = ''; document.body.style.overflow = '';
    const secs = Math.min(3600, Math.round((Date.now() - s.t0) / 1000)); const t = today();
    S.sec[t] = (S.sec[t] || 0) + secs; track('min', Math.floor(S.sec[t] / 60), true);
    const firstPass = s.res.filter(r => !r.rq); const acc = s.res.length ? s.res.reduce((a, r) => a + r.score, 0) / s.res.length : 0;
    const perfect = s.res.length && s.res.every(r => r.score === 1);
    let bonus = 0, msg = '', levelUp = false;
    if (!aborted) {
      // spaced repetition per skill touched
      const by = {}; s.res.forEach(r => { const k = GEN[r.k].sk; (by[k] = by[k] || []).push(r.score); });
      for (const k in by) { const a = by[k].reduce((x, y) => x + y, 0) / by[k].length, sk = skl(k); sk.iv = a >= 0.8 ? Math.min(60, Math.max(1, Math.round((sk.iv || 1) * 2.2))) : a >= 0.5 ? Math.max(1, Math.round((sk.iv || 1) * 1.2)) : 1; sk.due = addDays(t, sk.iv); }
      if (s.type === 'lesson') { const sk = skl(s.key); bonus = 5 + (perfect ? 5 : 0); S.lessons++; track('lessons'); if (perfect) { S.perfect++; track('perfect'); } if (acc >= 0.6) { if (sk.l < 3) { sk.l++; levelUp = true; } } else msg = 'You need 60% to move this skill forward, so give this lesson another go.'; S.gems += 5; }
      if (s.type === 'weak') { track('weak'); if (S.heartsOn && hearts() < MAXH) { S.hearts++; msg = 'Practice earned you a heart back.'; } bonus = 5; }
      if (['due', 'mistakes', 'skill', 'unitrev'].includes(s.type)) { bonus = 3; if (S.heartsOn && hearts() < MAXH) { S.hearts++; msg = 'Practice earned you a heart back.'; } }
      if (s.type === 'test') { const fa = firstPass.filter(r => r.score === 1).length / firstPass.length; const u = FE.units.find(x => x.id === s.unit); if (fa >= 0.8) { S.tested[u.id] = Date.now(); unitKeys(u).forEach(k => { const sk = skl(k); sk.l = 3; sk.m = Math.max(sk.m, 0.6); sk.iv = Math.max(sk.iv, 3); sk.due = addDays(t, 3); sk.t = Date.now(); }); bonus = 25; S.gems += 20; msg = `You tested out of ${u.title}. Those skills will come back in reviews to make sure they stick.`; } else msg = `You needed 80% to test out and scored ${Math.round(fa * 100)}%. The weak spots from this test are now in your reviews.`; }
    }
    if (!aborted) S.ns[t] = (S.ns[t] || 0) + 1;
    const xp = s.xp + bonus; if (xp) { S.xp[t] = (S.xp[t] || 0) + xp; track('xp', S.xp[t], true); }
    checkAch(); save();
    if (aborted) { render(); flushNotes(); return; }
    showResults(s, xp, acc, levelUp, msg, perfect, qBefore);
  }
  function showResults(s, xp, acc, levelUp, msg, perfect, qBefore) {
    const el = $('#sess'); el.hidden = false; document.body.style.overflow = 'hidden';
    const mins = Math.max(1, Math.round((Date.now() - s.t0) / 60000)); const st = streak(); const extended = st > 0 && doneToday();
    const sk = s.key ? SK[s.key] : null; const lvl = sk ? skl(s.key).l : 0;
    const title = s.type === 'test' ? (msg.startsWith('You tested') ? 'Unit unlocked!' : 'Not this time') : s.type === 'lesson' ? (perfect ? 'Perfect lesson!' : 'Lesson complete!') : (perfect ? 'Perfect round!' : TYPES[s.type] + ' done!');
    el.innerHTML = `<div class="sbody" style="display:flex;flex-direction:column;text-align:center"><div style="margin:auto 0"><div style="margin:0 auto;width:110px">${volt}</div>
      <div class="big" style="color:${perfect ? 'var(--xp)' : 'var(--ok)'}">${esc(title)}</div>
      ${sk && s.type === 'lesson' ? `<p class="muted" style="margin:0">${esc(sk.s.name)}: level ${lvl} of 3${levelUp && lvl === 3 ? ', skill complete' : ''}</p>` : ''}
      <div class="tiles"><div class="tile" style="--tc:var(--xp)"><b>Total XP</b><span>${xp}</span></div><div class="tile" style="--tc:var(--ok)"><b>Accuracy</b><span>${Math.round(acc * 100)}%</span></div><div class="tile" style="--tc:var(--brand)"><b>Time</b><span>${mins}m</span></div></div>
      ${extended ? `<p style="font-weight:900;color:var(--fire);margin:0">${I.fire.replace('<svg', '<svg style="width:22px;height:22px;vertical-align:-4px"')} ${st}-day streak</p>` : ''}
      ${msg ? `<p class="muted">${esc(msg)}</p>` : ''}</div></div>
      <div class="sfoot"><div class="in"><button class="btn wide" id="done">Continue</button></div></div>`;
    const close = () => { el.hidden = true; el.innerHTML = ''; document.body.style.overflow = ''; render(); flushNotes(); };
    $('#done').onclick = () => (qBefore ? showQuests(qBefore, close) : close());
  }
  function showQuests(before, close) { // Duolingo-style progress screen: bars fill from where they were before the session
    const now = questList(), moved = now.filter(x => { const b = before.find(y => y.id === x.id); return !b || b.p !== x.p || b.got !== x.got; });
    if (!moved.length) return close();
    notes = notes.filter(n => !/^(Quest done|All three daily|Weekly challenge complete|\w+ quest complete)/.test(n));
    const el = $('#sess'), allDaily = now.filter(x => x.kind === 'Daily quest').every(x => x.got) && !before.filter(x => x.kind === 'Daily quest').every(x => x.got);
    el.innerHTML = `<div class="sbody" style="display:flex;flex-direction:column"><div style="margin:auto 0;display:grid;gap:10px"><div style="margin:0 auto;width:80px">${volt}</div>
      <div class="big" style="text-align:center;margin:0 0 4px;font-size:32px">Quest progress</div>
      ${moved.map(x => questRow(x, before.find(y => y.id === x.id))).join('')}
      ${allDaily ? '<p style="text-align:center;font-weight:900;color:var(--ok);margin:4px 0">All three daily quests done: +20 bonus gems</p>' : ''}</div></div>
      <div class="sfoot"><div class="in"><button class="btn wide" id="qdone">Continue</button></div></div>`;
    requestAnimationFrame(() => setTimeout(() => el.querySelectorAll('[data-to]').forEach(i => { i.style.width = i.dataset.to + '%'; }), 120));
    $('#qdone').onclick = close;
  }
  function outOfHearts(mid) {
    const wait = Math.ceil((HEART_MS - (Date.now() - S.hT)) / 60000);
    modal(`<h2>${mid ? 'You ran out of hearts' : 'No hearts left'}</h2><p class="muted">Lessons need hearts. You get one back every 4 hours (next in about ${wait > 60 ? Math.round(wait / 60) + ' h' : wait + ' min'}), or you can earn one now with a practice session, which never costs hearts.</p>
      <div style="display:grid;gap:10px;margin-top:14px"><button class="btn ok" id="h1">Practice to earn a heart</button><button class="btn ghost" id="h2" ${S.gems < 100 ? 'disabled' : ''}>Refill for 100 gems (you have ${S.gems})</button><button class="btn ghost" id="h3">Not now</button></div>`);
    $('#h1').onclick = () => { closeModal(); startSession(ORDER.some(learned) ? 'weak' : 'skill', { key: ORDER[0] }); };
    $('#h2').onclick = () => { if (S.gems < 100) return; S.gems -= 100; S.hearts = MAXH; S.hT = Date.now(); save(); closeModal(); render(); toast('Hearts refilled.'); };
    $('#h3').onclick = () => { closeModal(); render(); };
  }

  /* ---------- timed exam ---------- */
  const EXAMS = { mini: { n: 20, min: 58, label: 'Mini exam' }, half: { n: 55, min: 160, label: 'Half exam' }, full: { n: 110, min: 320, label: 'Full exam' } };
  function startExam(mode) {
    const cfg = EXAMS[mode], W = FE.units.map(u => u.mid), tw = W.reduce((a, b) => a + b, 0);
    const raw = W.map(w => w / tw * cfg.n), cnt = raw.map(Math.floor); let left = cfg.n - cnt.reduce((a, b) => a + b, 0);
    raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => cnt[i]++);
    const items = []; FE.units.forEach((u, ui) => { const ks = unitKeys(u); const used = new Set(); for (let j = 0; j < cnt[ui]; j++) { const it = pickItem(ks[Math.floor(Math.random() * ks.length)], used); used.add(it.k); items.push({ k: it.k, seed: seed(), mode: Math.random() < 0.1 ? 'num' : 'mc' }); } });
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    S.exam = { mode, items, ans: [], flag: [], i: 0, left: cfg.min * 60000, run: Date.now(), t: Date.now() }; save(); drawExam();
  }
  const examLeft = () => S.exam.left - (S.exam.run ? Date.now() - S.exam.run : 0);
  let examTick = 0;
  function pauseExam() { if (S.exam && S.exam.run) { S.exam.left = examLeft(); S.exam.run = null; save(); } clearInterval(examTick); }
  function drawExam() {
    const E = S.exam; if (!E) return; if (!E.run) { E.run = Date.now(); save(); }
    const el = $('#sess'); el.hidden = false; document.body.style.overflow = 'hidden';
    const it = E.items[E.i]; const q = questionOf(it); const a = E.ans[E.i];
    const fmt = ms => { ms = Math.max(0, ms); const h = Math.floor(ms / HOUR), m = Math.floor(ms % HOUR / 60000), s = Math.floor(ms % 60000 / 1000); return (h ? h + ':' + pad(m) : m) + ':' + pad(s); };
    let body = `<div class="row" style="justify-content:space-between"><span class="qtag">Question ${E.i + 1} of ${E.items.length}</span><button class="linkish" id="fl" style="color:${E.flag[E.i] ? 'var(--fire)' : 'var(--ink2)'}">${E.flag[E.i] ? 'Flagged' : 'Flag for review'}</button></div><div class="prompt">${esc(q.prompt)}</div>`;
    if (q.kind === 'mc') body += `<div class="choices">${q.choices.map((c, i) => `<button class="choice" data-i="${i}" aria-pressed="${a === i}"><span class="k">${String.fromCharCode(65 + i)}</span><span>${esc(c)}</span></button>`).join('')}</div>`;
    else body += `<label class="numin"><input id="numans" inputmode="decimal" autocomplete="off" placeholder="Your answer" value="${a != null ? esc(a) : ''}"><span>${esc(q.unit)}</span></label>`;
    el.innerHTML = `<div class="shead"><button class="x" id="ex" aria-label="Pause and leave">${I.x}</button><div class="grow" style="font-weight:900">${esc(EXAMS[E.mode].label)}</div><span class="pill" id="clk">${fmt(examLeft())}</span></div>
      <div class="sbody">${body}</div><div class="sfoot"><div class="in"><div class="row" style="flex-wrap:nowrap"><button class="btn ghost" id="pv" ${E.i ? '' : 'disabled'}>Back</button><button class="btn ghost" id="gr" style="flex:1">${E.ans.filter(x => x != null && x !== '').length}/${E.items.length} answered</button><button class="btn" id="nx">${E.i < E.items.length - 1 ? 'Next' : 'Finish'}</button></div></div></div>`;
    el.querySelectorAll('.choice').forEach(b => b.onclick = () => { E.ans[E.i] = +b.dataset.i; el.querySelectorAll('.choice').forEach(x => x.setAttribute('aria-pressed', x === b)); save(); $('#gr').textContent = `${E.ans.filter(x => x != null && x !== '').length}/${E.items.length} answered`; });
    const ni = $('#numans'); if (ni) ni.oninput = () => { E.ans[E.i] = ni.value; save(); };
    $('#fl').onclick = () => { E.flag[E.i] = !E.flag[E.i]; save(); drawExam(); };
    $('#pv').onclick = () => { E.i--; drawExam(); }; $('#nx').onclick = () => { if (E.i < E.items.length - 1) { E.i++; drawExam(); } else examGrid(true); };
    $('#gr').onclick = () => examGrid(false);
    $('#ex').onclick = () => { pauseExam(); el.hidden = true; el.innerHTML = ''; document.body.style.overflow = ''; render(); toast('Exam paused. Resume it from Practice.'); };
    clearInterval(examTick); examTick = setInterval(() => { if (!S.exam) return clearInterval(examTick); const l = examLeft(); const c = $('#clk'); if (c) c.textContent = fmt(l); if (l <= 0) { clearInterval(examTick); submitExam(); } }, 1000);
  }
  function examGrid(finishing) {
    const E = S.exam; const un = E.items.length - E.ans.filter(x => x != null && x !== '').length;
    modal(`<h2>${finishing ? 'Submit the exam?' : 'All questions'}</h2>${un ? `<p class="muted">${un} unanswered. Blank answers count as wrong, just like the real exam.</p>` : ''}<div class="egrid">${E.items.map((_, i) => `<button data-i="${i}" class="${E.ans[i] != null && E.ans[i] !== '' ? 'a' : ''} ${E.flag[i] ? 'f' : ''} ${i === E.i ? 'cur' : ''}" aria-label="Question ${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="row" style="margin-top:16px"><button class="btn ghost" id="gc">Keep working</button><button class="btn ok" id="gs">Submit</button></div>`);
    document.querySelectorAll('.egrid button').forEach(b => b.onclick = () => { E.i = +b.dataset.i; closeModal(); drawExam(); });
    $('#gc').onclick = closeModal; $('#gs').onclick = () => { closeModal(); submitExam(); };
  }
  function submitExam() {
    const E = S.exam; if (!E) return; clearInterval(examTick);
    const by = {}; let correct = 0; const review = [];
    E.items.forEach((it, i) => { const q = questionOf(it); const a = E.ans[i]; const ok = q.kind === 'mc' ? a === q.ans : (a != null && a !== '' && FE.check(q, a) === true); if (ok) correct++; updateStats(it.k, ok ? 1 : 0); const u = SK[GEN[it.k].sk].u; (by[u.id] = by[u.id] || [0, 0]); by[u.id][1]++; if (ok) by[u.id][0]++; if (!ok) review.push({ q, a, n: i + 1 }); });
    const used = EXAMS[E.mode].min * 60000 - examLeft();
    S.exams.push({ t: Date.now(), mode: E.mode, n: E.items.length, c: correct, by, ms: Math.round(used) }); S.exams = S.exams.slice(-20);
    const t = today(); S.xp[t] = (S.xp[t] || 0) + correct + 10; S.sec[t] = (S.sec[t] || 0) + Math.min(6 * 3600, Math.round(used / 1000)); track('xp', S.xp[t], true);
    S.ns[t] = (S.ns[t] || 0) + 1; S.exam = null; checkAch(); save();
    const el = $('#sess'); el.hidden = false; const pct = Math.round(100 * correct / E.items.length);
    el.innerHTML = `<div class="shead"><div class="grow" style="font-weight:900">${esc(EXAMS[E.mode].label)} results</div><button class="x" id="rx" aria-label="Close">${I.x}</button></div><div class="sbody">
      <div class="big">${pct}%</div><p class="muted" style="margin-top:0">${correct} of ${E.items.length} correct. NCEES doesn't publish a pass mark, so treat steady scores near or above 70% on full exams as a good sign, not a promise.</p>
      <div class="card"><h3>By topic</h3>${FE.units.filter(u => by[u.id]).map(u => { const [c, n] = by[u.id]; return `<div class="arow"><span>${esc(u.title)}</span><span style="text-align:right">${c}/${n}</span><div class="bar"><i style="width:${100 * c / n}%;background:${c / n >= 0.7 ? 'var(--ok)' : c / n >= 0.5 ? 'var(--xp)' : 'var(--bad)'}"></i></div></div>`; }).join('')}</div>
      <div class="card"><h3>Review your misses</h3>${review.length ? review.map(r => `<details style="margin:10px 0"><summary>Q${r.n}: ${esc(r.q.prompt.slice(0, 80))}${r.q.prompt.length > 80 ? '…' : ''}</summary><p class="small" style="white-space:pre-line">${esc(r.q.prompt)}</p><p class="small"><b>Your answer:</b> ${r.a == null || r.a === '' ? 'blank' : esc(r.q.kind === 'mc' ? r.q.choices[r.a] : r.a + ' ' + r.q.unit)}<br><b>Correct:</b> ${esc(r.q.kind === 'mc' ? r.q.choices[r.q.ans] : r.q.correctText)}</p><div class="sol">${esc(r.q.sol)}</div></details>`).join('') : '<p>No misses. Excellent.</p>'}</div></div>`;
    $('#rx').onclick = () => { el.hidden = true; el.innerHTML = ''; document.body.style.overflow = ''; render(); flushNotes(); };
  }

  /* ---------- modal & toast ---------- */
  function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; m.onclick = e => { if (e.target === m) closeModal(); }; }
  function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
  let toastT = 0; function toast(t) { let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; clearTimeout(toastT); toastT = setTimeout(() => el.remove(), 3200); }
  function flushNotes() { if (!notes.length) return; const n = notes.slice(); notes = []; modal(`<h2>Updates</h2>${n.map(x => `<p>${esc(x)}</p>`).join('')}<button class="btn wide" id="nok">Got it</button>`); $('#nok').onclick = closeModal; }

  /* ---------- welcome: first launch on a device with no progress ---------- */
  const hasProgress = () => Object.keys(S.xp).length > 0 || S.lessons > 0 || Object.keys(S.sk).length > 0;
  const GOALS = [[15, 'Casual', 'about 5 minutes a day'], [30, 'Regular', 'about 10 minutes a day'], [50, 'Serious', 'about 15 minutes a day'], [80, 'Intense', 'about 25 minutes a day']];
  let welStep = '';
  function maybeWelcome() {
    if (S.onb || SESS) return;
    if (hasProgress() || (!window.claude && getCode())) { S.onb = true; save(); return; } // not new here
    showWelcome('hi');
  }
  function closeWelcome() { const w = $('#welcome'); w.hidden = true; w.innerHTML = ''; welStep = ''; document.body.style.overflow = ''; }
  function finishWelcome(then) { S.onb = true; save(); closeWelcome(); render(); if (then) then(); else flushNotes(); }
  function showWelcome(step) {
    const w = $('#welcome'); welStep = step; w.hidden = false; document.body.style.overflow = 'hidden';
    const steps = ['name', 'goal', 'exam'], at = steps.indexOf(step);
    const dots = at >= 0 ? `<div class="dots">${steps.map((x, i) => `<i class="${i === at ? 'on' : ''}"></i>`).join('')}</div>` : '';
    const back = to => `<button class="back" data-to="${to}" style="align-self:flex-start;padding:0">${I.chev}Back</button>`;
    let body = '', foot = '';
    if (step === 'hi') {
      body = `<div class="mascot">${volt}</div><h1 style="text-align:center">Hi, I'm Volt!</h1><p class="muted" style="text-align:center;margin:0">I'll get you ready for the FE Electrical and Computer exam, a few minutes a day: short lessons, real exam-style problems, and a streak to keep you honest.</p>`;
      foot = `<button class="btn wide" data-to="name">Get started</button>${window.claude ? '' : '<button class="btn ghost wide" data-to="code">I already use FE Volt</button>'}`;
    } else if (step === 'name') {
      body = `${back('hi')}<h1>What should I call you?</h1><input class="inp" id="w-name" value="${esc(S.name || '')}" placeholder="Your first name" maxlength="30" autocomplete="given-name" autocapitalize="words" enterkeyhint="next">`;
      foot = `<button class="btn wide" id="w-next">Continue</button>`;
    } else if (step === 'goal') {
      body = `${back('name')}<h1>${S.name ? esc(S.name) + ', pick' : 'Pick'} a daily goal</h1><p class="muted" style="margin:0">You can change it any time in Settings.</p><div class="choices">${GOALS.map(([v, n, d]) => `<button class="choice" data-goal="${v}" aria-pressed="${S.goal === v}"><span class="grow"><b>${n}</b><small>${v} XP · ${d}</small></span></button>`).join('')}</div>`;
      foot = `<button class="btn wide" data-to="exam">Continue</button>`;
    } else if (step === 'exam') {
      body = `${back('goal')}<h1>When is your exam?</h1><p class="muted" style="margin:0">I'll count down the days. Leave it blank if you haven't booked it yet.</p><input class="inp" type="date" id="w-exam" value="${esc(S.exD || '')}" min="${today()}">`;
      foot = `<button class="btn wide" id="w-next">Continue</button><button class="btn ghost wide" id="w-skip">I haven't booked it yet</button>`;
    } else if (step === 'ready') {
      body = `<div class="mascot">${volt}</div><h1 style="text-align:center">You're all set${S.name ? ', ' + esc(S.name) : ''}!</h1><p class="muted" style="text-align:center;margin:0">Your first lesson is Algebra and trig. It takes about three minutes${S.exD && diff(today(), S.exD) > 0 ? `, and you have ${diff(today(), S.exD)} days until exam day` : ''}.</p>`;
      foot = `<button class="btn wide" id="w-start">Start my first lesson</button><button class="btn ghost wide" id="w-look">Look around first</button>`;
    } else if (step === 'code') {
      if (hasCfg()) {
        body = `${back('hi')}<h1>Welcome back</h1><p class="muted" style="margin:0">Sign in to your FE Volt account in Settings to bring your progress to this device.</p>`;
        foot = `<button class="btn wide" id="w-settings">Go to sign in</button>`;
      } else {
        body = `${back('hi')}<h1>Welcome back</h1><p class="muted" style="margin:0">Enter the sync code from your other device. You'll find it there under Profile → Settings → Sync between devices.</p><form id="w-form" style="display:grid;gap:10px"><input class="inp" id="w-code" placeholder="FEV-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"><p class="small" id="w-msg" style="margin:0"></p></form>`;
        foot = `<button class="btn wide" id="w-connect">Connect</button>`;
      }
    }
    w.innerHTML = `${dots}<div class="wbody">${body}</div><div class="wfoot">${foot}</div>`;
    w.scrollTop = 0;
    w.querySelectorAll('[data-to]').forEach(b => b.onclick = () => showWelcome(b.dataset.to));
    w.querySelectorAll('[data-goal]').forEach(b => b.onclick = () => { S.goal = +b.dataset.goal; w.querySelectorAll('[data-goal]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    const on = (id, f) => { const b = w.querySelector(id); if (b) b.onclick = f; };
    if (step === 'name') { const inp = $('#w-name'); const next = () => { S.name = inp.value.trim().slice(0, 30); showWelcome('goal'); }; on('#w-next', next); inp.onkeydown = e => { if (e.key === 'Enter') next(); }; }
    if (step === 'exam') { on('#w-next', () => { const v = $('#w-exam').value; S.exD = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ''; showWelcome('ready'); }); on('#w-skip', () => { S.exD = ''; showWelcome('ready'); }); }
    if (step === 'ready') { on('#w-start', () => finishWelcome(() => startSession('lesson', { key: ORDER[0] }))); on('#w-look', () => finishWelcome()); }
    if (step === 'code') {
      on('#w-settings', () => { S.onb = true; save(); closeWelcome(); VIEW = 'settings'; render(); });
      const go = async () => { const m = $('#w-msg'), b = $('#w-connect'); m.textContent = 'Connecting…'; b.disabled = true; const err = await connectCode($('#w-code').value); b.disabled = false; if (err) { m.textContent = err; return; } S.onb = true; closeWelcome(); render(); toast('Connected. Welcome back!'); };
      on('#w-connect', go); const f = $('#w-form'); if (f) f.onsubmit = e => { e.preventDefault(); go(); };
    }
  }

  /* ---------- views ---------- */
  let VIEW = 'learn';
  function topbar() {
    const st = streak();
    $('#st-streak').innerHTML = (doneToday() ? I.fire : I.fireOff) + st; $('#st-streak').classList.toggle('off', !doneToday());
    $('#st-gems').innerHTML = I.gem + S.gems;
    $('#st-hearts').innerHTML = I.heart + (S.heartsOn ? hearts() : '∞');
    const tab = VIEW === 'settings' ? 'me' : VIEW;
    document.querySelectorAll('#nav button').forEach(b => { b.innerHTML = I[b.dataset.v] + b.textContent.replace(/<[^>]*>/g, ''); b.setAttribute('aria-current', b.dataset.v === tab ? 'page' : 'false'); });
    const cog = $('#st-cog'); cog.innerHTML = I.cog; cog.hidden = tab !== 'me'; cog.setAttribute('aria-pressed', VIEW === 'settings' ? 'true' : 'false'); cog.style.color = VIEW === 'settings' ? 'var(--brand)' : '';
  }
  const examIn = () => { if (!S.exD) return ''; const n = diff(today(), S.exD); return n > 1 ? ` · ${n} days to your exam` : n === 1 ? ' · your exam is tomorrow' : n === 0 ? ' · exam day, good luck!' : ''; };
  function ring(level, c) { // three arcs around a node
    const seg = (i) => { const a0 = -90 + i * 120 + 6, a1 = a0 + 108; const r = 42, cx = 47, cy = 47; const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${i < level ? c : 'var(--line)'}" stroke-width="7" stroke-linecap="round"/>`; };
    return `<svg class="ring" viewBox="0 0 94 94">${[0, 1, 2].map(seg).join('')}</svg>`;
  }
  function viewLearn() {
    const OFF = [0, 44, 72, 44, 0, -44, -72, -44];
    let cur = ORDER.find(k => skillOpen(k) && ((peek(k) || {}).l || 0) < 3 && !S.tested[SK[k].u.id]);
    const goal = S.goal, xpT = S.xp[today()] || 0;
    let html = `<div class="card" style="display:flex;gap:14px;align-items:center;margin-top:16px"><div style="width:64px">${volt}</div><div class="grow"><b>${S.name ? 'Hi ' + esc(S.name) + '! ' : ''}Daily goal</b><div class="bar" style="margin:6px 0"><i style="width:${Math.min(100, 100 * xpT / goal)}%;background:var(--xp)"></i></div><span class="small muted">${xpT} / ${goal} XP today${xpT >= goal ? ', goal met' : ''}${examIn()}</span></div></div>`;
    FE.units.forEach((u, ui) => {
      const [c, cd] = color(ui), open = unitOpen(ui), done = unitDone(u);
      html += `<section class="unit" id="unit-${u.id}"><div class="uhead" style="background:${open ? c : 'var(--lockD)'}"><div class="t"><small>Unit ${u.n} · about ${esc(u.q)} exam questions</small><h2>${esc(u.title)}</h2><p>${esc(u.industry)}</p></div><div class="ubtns"><button class="ubtn" data-guide="${ui}">${I.book}Guide</button>${done ? '' : `<button class="ubtn" data-test="${ui}">${I.jump}${open ? 'Test out' : 'Jump here'}</button>`}</div></div><div class="path">`;
      u.skills.forEach((s, si) => {
        const k = u.id + '.' + s.id, st = peek(k) || { l: 0 }, lvl = S.tested[u.id] ? 3 : st.l, can = skillOpen(k), isCur = k === cur;
        const cls = !can ? 'lock' : lvl >= 3 ? 'done' : '';
        html += `<div class="nodewrap${isCur ? ' cur' : ''}" style="transform:translateX(${OFF[si % OFF.length]}px)"><button class="node ${cls}" style="--c:${c};--cd:${cd}" data-k="${k}" aria-label="${esc(s.name)}, ${can ? `level ${lvl} of 3` : 'locked'}">${isCur ? `<span class="bubble" style="--c:${c}">${lvl ? 'Continue' : 'Start'}</span>` : ''}${can && lvl < 3 ? ring(lvl, c) : ''}${!can ? I.lock : lvl >= 3 ? I.check : I.star}</button><div class="nlabel">${esc(s.name)}</div></div>`;
      });
      html += `<div class="nodewrap"><button class="node ${done ? 'done' : 'lock'}" data-rev="${ui}" aria-label="${esc(u.title)} unit review">${I.trophy}</button><div class="nlabel">Unit review</div></div></div></section>`;
    });
    html += `<p class="muted small" style="text-align:center;margin:30px 0">Topics follow the NCEES FE Electrical and Computer specification (exams from July 2020 on). Problems are generated fresh each time from the same methods, so you learn the method rather than an answer.</p>`;
    $('#view').innerHTML = html;
    document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => nodeSheet(b.dataset.k));
    document.querySelectorAll('[data-guide]').forEach(b => b.onclick = () => guide(FE.units[+b.dataset.guide], +b.dataset.guide));
    document.querySelectorAll('[data-test]').forEach(b => b.onclick = () => testPrompt(FE.units[+b.dataset.test]));
    document.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => { const u = FE.units[+b.dataset.rev]; if (!unitDone(u)) return toast('Finish every skill in this unit to unlock its review.'); startSession('unitrev', { unit: u }); });
    if (cur && !viewLearn.scrolled) { viewLearn.scrolled = 1; const b = document.querySelector(`[data-k="${cur}"]`); if (b && SK[cur].ui > 0) setTimeout(() => b.scrollIntoView({ block: 'center' }), 60); }
  }
  function refLine(s) { const r = s.ref; return r ? `Handbook: ${esc(r[0])} · search “${r.slice(1).map(esc).join('”, “')}”` : ''; }
  function nodeSheet(k) {
    const sk = SK[k], st = peek(k) || { l: 0, m: 0 }, can = skillOpen(k), [c] = color(sk.ui), lvl = S.tested[sk.u.id] ? 3 : st.l;
    if (!can) return modal(`<h2>${esc(sk.s.name)}</h2><p class="muted">Finish the skill before this one to unlock it, or use Test out on the unit if you already know the material.</p><button class="btn wide" id="ok1">OK</button>`), $('#ok1').onclick = closeModal;
    modal(`<h2 style="color:${c}">${esc(sk.s.name)}</h2><p class="muted" style="margin:0 0 8px">Unit ${sk.u.n} · level ${lvl} of 3${st.n ? ` · mastery ${Math.round(100 * st.m)}%` : ''}</p><p>${esc(sk.s.tip)}</p><p class="small muted">${refLine(sk.s)}</p>
      <div style="display:grid;gap:10px;margin-top:14px">${lvl < 3 ? `<button class="btn" id="go">Start lesson ${lvl ? lvl + 1 : 1} of 3</button>` : `<button class="btn" id="pr">Practice this skill</button>`}${lvl > 0 && lvl < 3 ? '<button class="btn ghost" id="pr">Practice without hearts</button>' : ''}<button class="btn ghost" id="cl">Close</button></div>`);
    const go = $('#go'); if (go) go.onclick = () => { closeModal(); S.seen[k] = 1; startSession('lesson', { key: k }); };
    const pr = $('#pr'); if (pr) pr.onclick = () => { closeModal(); startSession('skill', { key: k }); };
    $('#cl').onclick = closeModal;
  }
  function guide(u, ui) {
    const [c] = color(ui);
    modal(`<h2 style="color:${c}">Unit ${u.n}: ${esc(u.title)}</h2><p class="small muted">About ${esc(u.q)} of the 110 exam questions.</p>${u.skills.map(s => `<h3 style="margin-top:14px;font-size:17px">${esc(s.name)}</h3><p style="margin:4px 0">${esc(s.tip)}</p><p class="small muted" style="margin:0">${refLine(s)}</p>`).join('')}
      <div class="card"><b>In your Electrical FE Review course</b><p class="small" style="margin:4px 0 8px">This unit matches <b>${esc(u.ch)}</b>. Watch its videos, then come back here to practice.</p><a href="${COURSE}" target="_blank" rel="noopener">Open the course</a></div>
      <button class="btn wide" id="gk">Close</button>`);
    $('#gk').onclick = closeModal;
  }
  function testPrompt(u) {
    const n = u.skills.length <= 3 ? 12 : 15;
    modal(`<h2>Test out of ${esc(u.title)}?</h2><p class="muted">${n} hard questions across the unit, no hints, no hearts. Score 80% to unlock it and skip ahead. You can always come back to any skill.</p><div class="row" style="margin-top:14px"><button class="btn ghost" id="tn">Not now</button><button class="btn" id="ty">Start test</button></div>`);
    $('#tn').onclick = closeModal; $('#ty').onclick = () => { closeModal(); startSession('test', { unit: u }); };
  }
  function viewPractice() {
    const nLearned = ORDER.filter(learned).length, nDue = ORDER.filter(k => learned(k) && peek(k).due && peek(k).due <= today()).length, nMiss = new Set(S.miss.map(x => x.k)).size;
    const weakest = ORDER.filter(learned).sort((a, b) => weak(b) - weak(a)).slice(0, 5);
    const E = S.exam;
    $('#view').innerHTML = `<div class="hero">${volt}<div><h1>Practice</h1><p class="muted" style="margin:4px 0 0">Practice never costs hearts, and finishing a session earns one back.</p></div></div>
      ${E ? `<div class="card" style="border-color:var(--fire)"><h3>${esc(EXAMS[E.mode].label)} in progress</h3><p class="muted small">${E.ans.filter(x => x != null && x !== '').length} of ${E.items.length} answered, ${Math.round(examLeft() / 60000)} minutes left on the clock (paused).</p><div class="row"><button class="btn" id="exr">Resume</button><button class="btn ghost" id="exs">Submit now</button></div></div>` : ''}
      <div class="card"><h3>Weak spots</h3><p class="muted small">Ten questions picked from the skills you're shakiest on or due to review. This is the fastest way to raise your readiness.</p><button class="btn wide" id="pw" ${nLearned ? '' : 'disabled'}>Start weak spots</button>${nLearned ? '' : '<p class="small muted">Unlocks after your first lesson.</p>'}</div>
      <div class="grid2"><div class="card" style="margin:0"><h3>Due review</h3><p class="muted small">${nDue} skill${nDue === 1 ? '' : 's'} due today</p><button class="btn ghost wide" id="pd" ${nDue ? '' : 'disabled'}>Review</button></div><div class="card" style="margin:0"><h3>Mistakes</h3><p class="muted small">${nMiss} recent miss${nMiss === 1 ? '' : 'es'}, with new numbers</p><button class="btn ghost wide" id="pm" ${nMiss ? '' : 'disabled'}>Redo</button></div></div>
      <div class="card"><h3>Timed practice exams</h3><p class="muted small">Questions drawn across all 17 topics in proportion to the NCEES spec, at exam pace (about 2.9 minutes each), with no hints. The real exam has 110 questions in 5 hours 20 minutes of testing time.</p><div style="display:grid;gap:10px">${Object.entries(EXAMS).map(([k, v]) => `<button class="btn ghost wide" data-ex="${k}" ${E ? 'disabled' : ''}>${v.label}: ${v.n} questions, ${v.min >= 60 ? Math.floor(v.min / 60) + ' h ' + (v.min % 60 ? (v.min % 60) + ' min' : '') : v.min + ' min'}</button>`).join('')}</div>${S.exams.length ? `<p class="small muted" style="margin-bottom:0">Last: ${S.exams.slice(-3).reverse().map(e => `${EXAMS[e.mode].label} ${Math.round(100 * e.c / e.n)}%`).join(' · ')}</p>` : ''}</div>
      ${weakest.length ? `<div class="card"><h3>Your weakest skills</h3>${weakest.map(k => `<div class="arow"><span>${esc(SK[k].s.name)} <span class="muted small">· ${esc(SK[k].u.title)}</span></span><button class="linkish" data-sp="${k}" style="text-align:right">Drill</button><div class="bar"><i style="width:${Math.round(100 * peek(k).m)}%;background:${peek(k).m >= 0.7 ? 'var(--ok)' : peek(k).m >= 0.45 ? 'var(--xp)' : 'var(--bad)'}"></i></div></div>`).join('')}</div>` : ''}`;
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
    on('#pw', () => startSession('weak')); on('#pd', () => startSession('due')); on('#pm', () => startSession('mistakes'));
    on('#exr', drawExam); on('#exs', () => { drawExam(); examGrid(true); });
    document.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { const v = EXAMS[b.dataset.ex]; modal(`<h2>Start the ${esc(v.label.toLowerCase())}?</h2><p class="muted">${v.n} questions, ${v.min} minutes. The clock pauses if you leave, and your answers sync. Have the FE Reference Handbook PDF and your calculator ready.</p><div class="row" style="margin-top:14px"><button class="btn ghost" id="en">Not now</button><button class="btn" id="ey">Start</button></div>`); $('#en').onclick = closeModal; $('#ey').onclick = () => { closeModal(); startExam(b.dataset.ex); }; });
    document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => startSession('skill', { key: b.dataset.sp }));
  }
  function viewLeague() {
    daily(); const wk = S.lg.wk, tier = S.lg.tier, st = standings(wk, tier, Date.now());
    const endMs = parseD(addDays(wk, 7)).getTime() - Date.now(); const dleft = Math.floor(endMs / 864e5), hleft = Math.floor(endMs % 864e5 / HOUR);
    const av = n => { const h = hashStr(n); return `hsl(${h % 360} 60% 48%)`; };
    $('#view').innerHTML = `<div class="hero"><svg viewBox="0 0 24 24" style="color:${TCOL[tier]}">${I.league.replace(/<\/?svg[^>]*>/g, '')}</svg><div><h1>${TIERS[tier]} league</h1><p class="muted" style="margin:4px 0 0">${dleft} days ${hleft} h left. The top 5 move up${tier ? ', the bottom 5 move down' : ''}.</p></div></div>
      <div class="card lg"><ol>${st.map((r, i) => `${i === 5 && tier < 9 ? '<li class="zone up" style="display:block">Promotion zone above</li>' : ''}${i === 15 && tier > 0 ? '<li class="zone down" style="display:block">Demotion zone below</li>' : ''}<li class="${r.me ? 'me' : ''}"><span class="rk">${i + 1}</span><span class="av" style="background:${r.me ? 'var(--brand)' : av(r.name)}">${esc(r.name[0])}</span><span class="grow">${esc(r.name)}</span><span>${r.xp} XP</span></li>`).join('')}</ol></div>
      <p class="small muted">Your rivals are computer players paced to each league's level, since this app has only you in it. Earn XP from lessons, practice and exams to climb.</p>
      ${S.lg.hist.length ? `<div class="card"><h3>Past weeks</h3>${S.lg.hist.slice(-5).reverse().map(h => `<p class="small" style="margin:4px 0">Week of ${esc(h.wk)}: #${h.rank}, ${esc(h.res)}</p>`).join('')}</div>` : ''}`;
  }
  function viewMe() {
    daily(); const t = today(), st = streak(), rd = readiness();
    const days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13)), mx = Math.max(10, ...days.map(d => S.xp[d] || 0));
    const calStart = addDays(weekStart(t), -28); const cal = Array.from({ length: 35 }, (_, i) => addDays(calStart, i));
    const q = S.q;
    $('#view').innerHTML = `<div class="hero">${volt}<div><h1>${S.name ? esc(S.name) : 'Your progress'}</h1><p class="muted" style="margin:4px 0 0">${totalXP().toLocaleString('en-US')} total XP · ${st}-day streak · ${S.lessons} lessons${examIn()}</p></div></div>
      <div class="card"><h3>Estimated exam readiness: ${Math.round(rd * 100)}%</h3><p class="muted small">Mastery in each topic, weighted by how many questions NCEES puts on it. It rises as you answer correctly and drops when skills go unreviewed or you miss.</p>${FE.units.map(u => { const m = areaMastery(u); return `<div class="arow"><span>${esc(u.title)} <span class="muted small">· ${esc(u.q)} q</span></span><span style="text-align:right">${Math.round(m * 100)}%</span><div class="bar"><i style="width:${m * 100}%;background:${m >= 0.7 ? 'var(--ok)' : m >= 0.45 ? 'var(--xp)' : 'var(--bad)'}"></i></div></div>`; }).join('')}</div>
      <div class="card"><h3>Quests</h3><div style="display:grid;gap:10px">${questList().map(x => questRow(x)).join('')}</div><p class="small muted" style="margin-bottom:0">Daily quests give 10 gems each, plus 20 for finishing all three.</p></div>
      <div class="grid2"><div class="card" style="margin:0"><h3>XP, last 14 days</h3><div class="xpbars">${days.map(d => `<div title="${d}: ${S.xp[d] || 0} XP" style="height:${100 * (S.xp[d] || 0) / mx}%"></div>`).join('')}</div></div>
      <div class="card" style="margin:0"><h3>Streak</h3><div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class="muted">${x}</span>`).join('')}${cal.map(d => `<i class="${S.frzDays.includes(d) ? 'fz' : (S.xp[d] || 0) > 0 ? 'on' : ''} ${d === t ? 'td' : ''}">${parseD(d).getDate()}</i>`).join('')}</div><p class="small muted" style="margin-bottom:0">Freezes ready: ${S.frz} of 2</p></div></div>
      <div class="card"><h3>Shop</h3><div class="toggle"><span>Streak freeze <span class="muted small">covers a missed day automatically</span></span><button class="btn ghost" id="bf" ${S.frz >= 2 || S.gems < 50 ? 'disabled' : ''}>50 gems</button></div><div class="toggle"><span>Refill hearts</span><button class="btn ghost" id="bh" ${!S.heartsOn || hearts() >= MAXH || S.gems < 100 ? 'disabled' : ''}>100 gems</button></div></div>
      <div class="card"><h3>Achievements</h3><div class="ach">${ACH.map(([id, name]) => `<div class="${S.ach[id] ? 'got' : ''}">${S.ach[id] ? I.star.replace('<svg', '<svg style="width:22px;color:var(--xp)"') : I.lock.replace('<svg', '<svg style="width:20px;color:var(--ink2)"')}<br>${esc(name)}</div>`).join('')}</div></div>
      <div class="card"><h3>Exam-day kit</h3><p class="small"><b>Reference Handbook.</b> The exam gives you a searchable PDF of the NCEES FE Reference Handbook and nothing else. Download the same free copy from your MyNCEES account and practice with it open: every lesson names the Handbook section and search words to use.</p><p class="small"><b>Calculator.</b> NCEES allows only certain models (currently Casio fx-115 and fx-991 models, HP 33s and 35s, and TI-30X and TI-36X models; check ncees.org before you buy). Whichever you pick, learn its complex-number mode for phasors, its equation solver for nodal analysis, and engineering notation display, and use only that one calculator while you study.</p><p class="small"><b>Course.</b> Your free Electrical FE Review course has one chapter per unit here, in the same order. <a href="${COURSE}" target="_blank" rel="noopener">Open the course</a></p><p class="small" style="margin-bottom:0"><b>Home Screen.</b> ${window.claude ? 'In Safari, open this page, tap Share, then Add to Home Screen. Sign in to Claude in that browser so your progress syncs.' : 'In Safari, open FE Volt, tap Share, then Add to Home Screen. Turn on sync in Settings so your progress follows you.'}</p></div>`;
    $('#bf').onclick = () => { if (S.gems < 50 || S.frz >= 2) return; S.gems -= 50; S.frz++; save(); render(); toast('Streak freeze ready.'); };
    $('#bh').onclick = () => { if (S.gems < 100) return; S.gems -= 100; S.hearts = MAXH; S.hT = Date.now(); save(); render(); toast('Hearts refilled.'); };
  }
  const THEME_LS = 'fevolt-theme';
  const getTheme = () => { try { return localStorage.getItem(THEME_LS) || 'system'; } catch (e) { return 'system'; } };
  function setTheme(v) { try { v === 'system' ? localStorage.removeItem(THEME_LS) : localStorage.setItem(THEME_LS, v); } catch (e) { } if (v === 'light' || v === 'dark') document.documentElement.setAttribute('data-theme', v); else document.documentElement.removeAttribute('data-theme'); }
  function viewSettings() {
    const sel = (id, opts, cur) => `<select id="${id}">${opts.map(([v, n]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
    $('#view').innerHTML = `<button class="back" id="set-back">${I.chev}Profile</button><div class="hero" style="margin-top:6px"><h1>Settings</h1></div>
      <div class="card"><h3>You</h3>
        <div class="toggle"><label for="set-name">Name</label><input class="inp" id="set-name" value="${esc(S.name || '')}" placeholder="Your name" maxlength="30" autocomplete="given-name" style="max-width:60%"></div>
        <div class="toggle"><label for="set-exam">Exam date</label><input class="inp" type="date" id="set-exam" value="${esc(S.exD || '')}" style="max-width:60%"></div></div>
      <div class="card"><h3>Lessons</h3>
        <div class="toggle"><label for="goal">Daily goal</label>${sel('goal', [[15, 'Casual: 15 XP'], [30, 'Regular: 30 XP'], [50, 'Serious: 50 XP'], [80, 'Intense: 80 XP']], S.goal)}</div>
        <div class="toggle"><label for="hon">Hearts in lessons</label><input type="checkbox" id="hon" ${S.heartsOn ? 'checked' : ''} style="width:24px;height:24px"></div>
        <div class="toggle"><label for="snd">Sound effects</label><input type="checkbox" id="snd" ${S.sound ? 'checked' : ''} style="width:24px;height:24px"></div></div>
      <div class="card"><h3>Appearance</h3><div class="toggle"><label for="theme">Theme</label>${sel('theme', [['system', 'Match device'], ['light', 'Light'], ['dark', 'Dark']], getTheme())}</div></div>
      ${remCard()}
      ${accountCard()}
      <p class="small" id="syncnote" style="margin:-4px 2px 14px">${syncText()}</p>
      <div class="card"><h3>Backup</h3><p class="small muted">Your progress syncs automatically once sync is on. You can also copy a backup.</p><div class="row"><button class="btn ghost" id="bk">Copy backup</button><button class="btn ghost" id="rs">Restore</button><button class="btn ghost" id="rst" style="color:var(--bad)">Reset</button></div></div>
      <p class="small muted" style="text-align:center;margin:4px 0 24px">FE Volt v${APP_VERSION}</p>`;
    bindAccount(); bindRem();
    $('#set-back').onclick = () => { VIEW = 'me'; window.scrollTo(0, 0); render(); snapshotHot(); };
    $('#set-name').onchange = e => { S.name = e.target.value.trim().slice(0, 30); save(); toast(S.name ? 'Hi, ' + S.name + '!' : 'Name cleared.'); };
    $('#set-exam').onchange = e => { S.exD = /^\d{4}-\d{2}-\d{2}$/.test(e.target.value) ? e.target.value : ''; save(); };
    $('#goal').onchange = e => { S.goal = +e.target.value; save(); topbar(); };
    $('#hon').onchange = e => { S.heartsOn = e.target.checked; save(); topbar(); };
    $('#snd').onchange = e => { S.sound = e.target.checked; save(); };
    $('#theme').onchange = e => setTheme(e.target.value);
    $('#bk').onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); toast('Backup copied. Paste it somewhere safe.'); } catch (e) { modal(`<h2>Backup</h2><p class="small muted">Copy all of this text:</p><textarea readonly>${esc(JSON.stringify(S))}</textarea><button class="btn wide" id="bc">Done</button>`); $('#bc').onclick = closeModal; } };
    $('#rs').onclick = () => { modal(`<h2>Restore a backup</h2><p class="small muted">Paste a backup. It merges with your current progress, keeping the best of both.</p><textarea id="rt"></textarea><div class="row" style="margin-top:12px"><button class="btn ghost" id="rc">Cancel</button><button class="btn" id="ro">Restore</button></div>`); $('#rc').onclick = closeModal; $('#ro').onclick = () => { try { const b = JSON.parse($('#rt').value); if (!b || typeof b !== 'object' || !b.sk) throw 0; S = merge(S, Object.assign(fresh(), b)); save(); closeModal(); render(); toast('Backup restored.'); } catch (e) { toast('That text is not a FE Volt backup.'); } }; };
    $('#rst').onclick = () => { modal(`<h2>Reset all progress?</h2><p class="muted">This erases your path, streak, XP and stats on every device. Type RESET to confirm.</p><input class="inp" id="rsi" style="width:100%" autocomplete="off"><div class="row" style="margin-top:12px"><button class="btn ghost" id="rn">Cancel</button><button class="btn bad" id="ry">Erase</button></div>`); $('#rn').onclick = closeModal; $('#ry').onclick = () => { if ($('#rsi').value.trim() !== 'RESET') return toast('Type RESET to confirm.'); const keep = { sound: S.sound }; S = Object.assign(fresh(), keep); S.upd = Date.now(); save(); closeModal(); render(); toast('Progress reset.'); }; };
  }
  function render() { topbar(); if (VIEW === 'learn') viewLearn(); else if (VIEW === 'practice') viewPractice(); else if (VIEW === 'league') viewLeague(); else if (VIEW === 'settings') viewSettings(); else viewMe(); }

  document.querySelectorAll('#nav button').forEach(b => b.onclick = () => { VIEW = b.dataset.v; window.scrollTo(0, 0); render(); snapshotHot(); });
  $('#st-streak').onclick = () => { const st = streak(); modal(`<h2>${I.fire.replace('<svg', '<svg style="width:30px;vertical-align:-5px"')} ${st}-day streak</h2><p class="muted">${doneToday() ? 'You\'ve studied today. Come back tomorrow to keep it going.' : st ? 'Finish any lesson or practice today to keep your streak.' : 'Finish any lesson or practice to start a streak.'}</p><p class="small">Streak freezes ready: ${S.frz} of 2. Each one covers a missed day automatically.</p><button class="btn wide" id="so">OK</button>`); $('#so').onclick = closeModal; };
  $('#st-gems').onclick = () => { VIEW = 'me'; render(); };
  $('#st-cog').onclick = () => { VIEW = VIEW === 'settings' ? 'me' : 'settings'; window.scrollTo(0, 0); render(); snapshotHot(); };
  $('#st-hearts').onclick = () => { if (!S.heartsOn) return toast('Hearts are off in settings.'); const h = hearts(); modal(`<h2>${h} of ${MAXH} hearts</h2><p class="muted">You lose a heart when you miss a lesson question twice. ${h < MAXH ? `The next one comes back in about ${Math.ceil((HEART_MS - (Date.now() - S.hT)) / 60000)} minutes. ` : ''}Practice sessions never cost hearts and earn one back.</p><button class="btn wide" id="hk">OK</button>`); $('#hk').onclick = closeModal; };
  document.addEventListener('keydown', e => { if (!SESS || $('#modal').hidden === false) return; if (/^[1-4]$/.test(e.key) && SESS.phase === 'ask') { const b = document.querySelector(`.choice[data-i="${+e.key - 1}"]`); if (b && !b.classList.contains('gone')) b.click(); } else if (e.key === 'Enter' && e.target.tagName !== 'INPUT') { const b = $('#cont') || $('#again') || $('#chk'); if (b && !b.disabled && document.activeElement !== b) { e.preventDefault(); b.click(); } } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.exam && S.exam.run && $('#sess').hidden === false && !SESS) { /* keep running while on screen */ } });

  /* ---------- hot reload & boot ---------- */
  function snapshotHot() { try { window.claude && window.claude.hot && window.claude.hot.snapshot(() => ({ view: VIEW, sess: SESS ? JSON.parse(JSON.stringify({ ...SESS, items: SESS.items.map(({ q, ...r }) => r) })) : null })); } catch (e) { } }
  function start(data) {
    data = data || {}; if (data.view) VIEW = data.view;
    if (S.exam && S.exam.run) { S.exam.left -= Math.max(0, (S.upd || S.exam.run) - S.exam.run); S.exam.run = null; } // the clock stopped when you last answered
    daily(); checkAch(); render(); flushNotes();
    if (data.sess && data.sess.items && data.sess.items.length) { SESS = data.sess; SESS.phase = 'ask'; SESS.tries = 0; SESS.sel = null; SESS.removed = []; drawSession(); }
    setTimeout(initSync, 0); setTimeout(remCheck, 0);
    if (!window.claude) maybeWelcome(); else { let tries = 0; const w = () => { if (sync.loaded || sync.state === 'local' || ++tries > 40) maybeWelcome(); else setTimeout(w, 250); }; setTimeout(w, 250); }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) remSoon(); }); // a new day or progress synced from another device
  }
  FE.debugQ = () => SESS && curQ(); // used by the UI test script
  let booted = false;
  const go = data => { if (booted) return; booted = true; try { start(data); window.__feStarted = true; } catch (e) { window.__feErr && window.__feErr((e && e.stack) || e); } };
  const hot = window.claude && window.claude.hot;
  try { if (hot && hot.ready) { hot.ready(go); setTimeout(() => go(hot.data), 1200); } else go(hot && hot.data); } catch (e) { go(); }
}
