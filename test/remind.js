// node test/remind.js .  — study reminders: the schedule rules in reminders.js, the no-repeat line picker in roasts.js,
// and the reminder flow in jsdom with a fake iPhone (Capacitor LocalNotifications) and a plain browser.
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom'); const fs = require('fs'), path = require('path'); const dir = process.argv[2] || '.';
const RO = require(path.resolve(dir, 'roasts.js')), RE = require(path.resolve(dir, 'reminders.js'));
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
const at = (d, h, m = 0) => { const [y, mo, da] = d.split('-').map(Number); return new Date(y, mo - 1, da, h, m); };
const slots = o => RE.plan({ hour: 19, last: '2026-12-20', n: 12, ...o });
const on = (list, day, slot) => list.find(s => s.day === day && s.slot === slot);

// --- schedule rules ---
let p = slots({ now: at('2026-12-21', 9) });
ok((on(p, '2026-12-21', 'main') || {}).kind === 'risk', 'streak-at-risk reminder today at 7 pm');
ok(on(p, '2026-12-21', 'main').at.getHours() === 19, 'at the chosen hour');
ok((on(p, '2026-12-21', 'late') || {}).at.getHours() === 22, 'last call at 10 pm while the streak is alive');
ok((on(p, '2026-12-22', 'main') || {}).kind === 'miss1' && !on(p, '2026-12-22', 'late'), 'tomorrow, if still nothing: missed-a-day line and no last call');
ok((on(p, '2026-12-25', 'main') || {}).kind === 'miss3', '4 days missed → miss3');
ok((on(p, '2026-12-29', 'main') || {}).kind === 'miss7', '8 days missed → miss7');
ok(on(p, '2026-12-30', 'main') && !on(p, '2026-12-31', 'main') && !on(p, '2027-01-01', 'main') && on(p, '2027-01-02', 'main') && on(p, '2027-01-05', 'main'), 'after ten days away, every third day');
ok(p.length <= 64 && p.every(s => s.at > at('2026-12-21', 9)), 'under the iOS limit of 64, all in the future: ' + p.length);
p = slots({ now: at('2026-12-21', 20) });
ok(!on(p, '2026-12-21', 'main') && on(p, '2026-12-21', 'late'), 'past 7 pm: only the last call is left today');
p = slots({ now: at('2026-12-21', 9), last: '2026-12-21', n: 13 });
ok(!on(p, '2026-12-21', 'main') && !on(p, '2026-12-21', 'late'), 'nothing today once studied');
ok((on(p, '2026-12-22', 'main') || {}).kind === 'risk' && on(p, '2026-12-22', 'late'), 'tomorrow: streak-at-risk and last call');
p = slots({ now: at('2026-12-21', 9), last: '', n: 0 });
ok((on(p, '2026-12-21', 'main') || {}).kind === 'fresh' && !on(p, '2026-12-21', 'late'), 'never studied → fresh lines, no last call');
p = slots({ now: at('2026-12-21', 9), hour: 22 });
ok(!on(p, '2026-12-21', 'late'), 'no separate last call when the reminder is already at 10 pm');
p = slots({ now: at('2026-12-21', 9) });
ok(new Set(p.map(s => s.id)).size === p.length && p.every(s => RE.ALL_IDS.includes(s.id)), 'ids are unique and cancellable');

// --- lines: every mood has plenty, placeholders fill, no repeats until the deck is used up ---
for (const [k, set] of Object.entries(RO.lines)) {
  ok(set.b.length >= 8 && set.t.length >= 5, k + ' has enough lines: ' + set.b.length + ' bodies, ' + set.t.length + ' titles');
  ok(set.b.some(b => /please|beg/i.test(b)), k + ' has begging lines');
  const store = {}, seen = [];
  for (let i = 0; i < set.b.length; i++) seen.push(RO.next(k, 5, 3, store).body);
  ok(new Set(seen).size === set.b.length, k + ': a full round with no repeats');
  ok(seen.every(s => !/\{[nd]\}/.test(s)), k + ': placeholders filled');
  const again = [];
  for (let i = 0; i < Math.floor(set.b.length / 2); i++) again.push(RO.next(k, 5, 3, store).body);
  const recent = new Set(seen.slice(-Math.floor(set.b.length / 2)));
  ok(again.every(s => !recent.has(s)), k + ': the next round starts with lines not used recently');
}
// --- names: {name} and {NAME} fill in, with a fallback when no name is set ---
ok(RO.fill('{NAME} PLEASE, {name}', 3, 1, 'Ali') === 'ALI PLEASE, Ali' && RO.fill('{name}, hi', 3, 1, '') === 'Engineer, hi', 'name placeholders and fallback');
for (const [k, set] of Object.entries(RO.lines)) for (const x of [...set.t, ...set.b]) { const f = RO.fill(x, 12, 4, 'Ali'); ok(!/[{}]/.test(f) && f.length <= 110, k + ' line fills cleanly and fits a notification: ' + f); }
const named = RE.schedule({ now: at('2026-12-21', 9), hour: 19, last: '2026-12-20', n: 12, name: 'Ali' }, {}, RO);
ok(named.some(x => /Ali|ALI/.test(x.title + x.body)), 'scheduled reminders use the name');
const oldStore = { decks: {}, given: { ['2026-12-21|main|risk|12']: { title: 'old', body: 'old line' } } };
ok(RE.schedule({ now: at('2026-12-21', 9), hour: 19, last: '2026-12-20', n: 12 }, oldStore, RO).every(x => x.body !== 'old line'), 'lines given before an update are replaced');
console.log('reminder lines:', Object.values(RO.lines).reduce((a, s) => a + s.b.length, 0));
const st = {}; const a1 = RE.schedule({ now: at('2026-12-21', 9), hour: 19, last: '2026-12-20', n: 12 }, st, RO);
const a2 = RE.schedule({ now: at('2026-12-21', 12), hour: 19, last: '2026-12-20', n: 12 }, st, RO);
ok(a1.length && a1.every((x, i) => x.body === a2[i].body && x.title === a2[i].title), 'rescheduling keeps the same line for the same slot');
const bodies = a1.filter(x => x.kind === 'miss7').map(x => x.body); ok(new Set(bodies).size === bodies.length, 'no repeated line within one schedule');

// --- the app in jsdom ---
const sleep = ms => new Promise(r => setTimeout(r, ms));
function fakeNative(w) {
  const N = { pending: new Map(), perm: 'prompt' };
  w.Capacitor = { isNativePlatform: () => true, Plugins: { LocalNotifications: {
    checkPermissions: async () => ({ display: N.perm }),
    requestPermissions: async () => { N.perm = 'granted'; return { display: 'granted' }; },
    schedule: async ({ notifications }) => { notifications.forEach(n => { if (!n.schedule.at || typeof n.schedule.at.getTime !== 'function' || !n.title || !n.body) throw new Error('bad notification'); N.pending.set(n.id, n); }); },
    cancel: async ({ notifications }) => { notifications.forEach(n => N.pending.delete(n.id)); },
  } } };
  return N;
}
async function device(name, native, act) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '').replace(/<script>\s*if \('serviceWorker'[\s\S]*?<\/script>/, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://' + name + '.test/' }); const w = dom.window; const errs = [];
  w.addEventListener('error', e => errs.push(e.message)); w.scrollTo = () => { }; w.HTMLElement.prototype.scrollIntoView = function () { }; w.AudioContext = undefined;
  w.fetch = async () => ({ ok: true, text: async () => '' });
  const N = native ? fakeNative(w) : null;
  for (const f of ['config.js', 'core.js', 'units1.js', 'units2.js', 'units3.js', 'units4.js', 'roasts.js', 'reminders.js', 'app.js']) w.eval(fs.readFileSync(path.join(dir, f), 'utf8'));
  await sleep(100); await act(w, N); await sleep(200);
  console.log(name, 'errors:', errs.length ? errs : 'none'); ok(!errs.length, name + ' errors');
}
const lesson = async w => { const d = w.document, $ = s => d.querySelector(s); d.querySelector('#nav [data-v="learn"]').click(); d.querySelector('[data-k]').click(); $('#go').click(); for (let g = 0; g < 100 && !$('#done'); g++) { if ($('#cont')) { $('#cont').click(); continue; } const q = w.FE.debugQ(); const ni = $('#numans'); if (ni) { ni.value = String(q.val / q.scale); ni.dispatchEvent(new w.Event('input')); } else d.querySelector(`.choice[data-i="${q.ans}"]`).click(); $('#chk').click(); } $('#done').click(); if ($('#qdone')) $('#qdone').click(); if (!$('#modal').hidden && $('#nok')) $('#nok').click(); };
const card = d => [...d.querySelectorAll('.card h3')].find(h => h.textContent === 'Study reminders');
(async () => {
  await device('browser', false, async w => { const d = w.document; d.querySelector('#nav [data-v="me"]').click(); d.querySelector('#st-cog').click(); const c = card(d); ok(c && /iPhone app/.test(c.parentNode.textContent) && !d.querySelector('#rm-on'), 'browser explains reminders come with the iPhone app'); });
  await device('iphone', true, async (w, N) => {
    const d = w.document, $ = s => d.querySelector(s);
    d.querySelector('#nav [data-v="me"]').click(); d.querySelector('#st-cog').click(); await sleep(50);
    ok(!!$('#rm-on') && N.pending.size === 0, 'iPhone app shows Turn on reminders, nothing scheduled yet');
    $('#rm-h').value = '20'; $('#rm-on').click(); await sleep(100);
    ok(!!$('#rm-off') && !!$('#rm-test'), 'reminders on: test and turn-off buttons');
    const list = [...N.pending.values()]; ok(list.length > 5 && list.every(n => n.schedule.at > new Date()), 'scheduled ' + list.length + ' reminders on the phone');
    console.log('sample:', JSON.stringify(list.slice(0, 3).map(n => [n.schedule.at.toString().slice(0, 21), n.title, n.body])));
    ok(list.filter(n => n.id >= 1000 && n.id < 2000).every(n => n.schedule.at.getHours() === 20), 'main reminders at the chosen 8 pm');
    const now = new Date();
    await lesson(w); await sleep(1800);
    const after = [...N.pending.values()];
    ok(!after.some(n => n.schedule.at.toDateString() === now.toDateString()), 'studying today leaves nothing for today');
    ok(after.some(n => n.id >= 2000), 'a last call is set for tomorrow now the streak is alive');
    d.querySelector('#nav [data-v="me"]').click(); d.querySelector('#st-cog').click(); await sleep(50);
    $('#rm-test').click(); await sleep(50); ok(N.pending.has(3000), 'test notification scheduled');
    $('#rm-off').click(); await sleep(100); ok([...N.pending.keys()].every(id => id === 3000), 'turning off cancels every reminder');
    ok(!!$('#rm-on'), 'back to Turn on reminders');
  });
  console.log(fails ? fails + ' failure(s)' : 'all reminder checks passed'); process.exit(fails ? 1 : 0);
})();
