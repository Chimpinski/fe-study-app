/* FE Volt study reminders: works out which notifications the iPhone app should have waiting on the phone.
   The app (app.js) calls schedule() whenever progress changes or the app opens, cancels what it scheduled before and
   hands the result to Capacitor's LocalNotifications, so reminders fire even while the app is closed. No server.
   Rules (the same ones the earlier hourly push job used):
   - one reminder at your chosen hour on any day you haven't studied yet,
   - a last call at 10 pm while your streak is still alive (you studied yesterday but not today),
   - after ten days away, only every third day.
   Each slot's line comes from roasts.js next(), and the line given to a slot is kept, so rescheduling doesn't reshuffle. */
(function (root) {
  const LATE = 22, DAYS = 30; // 10 pm last call; how far ahead to schedule (iOS keeps at most 64 pending)
  const ID_MAIN = 1000, ID_LATE = 2000;
  const ALL_IDS = []; for (let k = 0; k < DAYS; k++) ALL_IDS.push(ID_MAIN + k, ID_LATE + k);
  const pad = n => String(n).padStart(2, '0');
  const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const dayDiff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5); // b − a in whole days
  const kindFor = missed => missed < 0 ? 'fresh' : missed === 0 ? 'risk' : missed <= 2 ? 'miss1' : missed <= 6 ? 'miss3' : 'miss7';

  // The slots to schedule, in local time. o = { now: Date, hour: 6–22, last: 'YYYY-MM-DD' or '', n: streak, days, name }
  function plan(o) {
    const now = o.now || new Date(), want = Number.isInteger(o.hour) ? Math.min(23, Math.max(0, o.hour)) : 19;
    const last = /^\d{4}-\d{2}-\d{2}$/.test(o.last || '') ? o.last : '', n = o.n || 0, out = [];
    for (let k = 0; k < (o.days || DAYS); k++) {
      const base = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k), day = dstr(base);
      if (last && last >= day) continue; // already studied that day
      const missed = last ? dayDiff(last, day) - 1 : -1; // whole days skipped by then; −1 = never studied
      const at = new Date(base.getFullYear(), base.getMonth(), base.getDate(), want, 0, 0);
      if (at > now && !(missed >= 10 && missed % 3)) out.push({ id: ID_MAIN + k, day, slot: 'main', kind: kindFor(missed), at, n, d: Math.max(0, missed + 1) });
      const late = new Date(base.getFullYear(), base.getMonth(), base.getDate(), LATE, 0, 0);
      if (missed === 0 && n > 0 && want < LATE && late > now) out.push({ id: ID_LATE + k, day, slot: 'late', kind: 'late', at: late, n, d: 1 });
    }
    return out;
  }

  // plan() plus the words. store ({ decks, given }) is kept by the caller between runs (app.js keeps it in localStorage).
  function schedule(o, store, roasts, rnd) {
    roasts = roasts || root.FE_ROASTS;
    store.decks = store.decks || {}; const old = store.given || {}, given = {};
    const list = plan(o).map(s => {
      const key = [s.day, s.slot, s.kind, s.n, o.name || '', roasts.VERSION || 1].join('|'); // new lines or a new name → new words
      const m = old[key] || roasts.next(s.kind, s.n, s.d, store.decks, rnd, o.name);
      given[key] = m;
      return { id: s.id, title: m.title, body: m.body, at: s.at, kind: s.kind };
    });
    store.given = given; // only this plan's slots are kept, so the store stays small
    return list;
  }

  const api = { plan, schedule, kindFor, ALL_IDS, LATE, DAYS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FE_REMIND = api;
})(typeof window !== 'undefined' ? window : globalThis);
