// node test/remind.js .  — study reminders: the hourly sender's schedule, and the app's on/off flow in jsdom
// (a phone turns reminders on, a laptop sharing its sync code studies, and the sender then leaves the phone alone).
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom'); const fs = require('fs'), path = require('path'); const dir = process.argv[2] || '.';
const { plan, run } = require(path.resolve(dir, '.github/remind.js'));
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
const sub = { endpoint: 'https://web.push.apple.com/abc', keys: { p256dh: 'x', auth: 'y' } };
const at = iso => new Date(iso);
// Seattle is UTC−8 in December: 03:00Z on the 22nd is 19:00 on the 21st.
const dev = o => ({ sub, hour: 19, tz: 'America/Los_Angeles', last: '2026-12-20', n: 12, ...o });
ok(plan(dev(), null, at('2026-12-22T02:30:00Z')) === null, 'nothing before the chosen hour');
ok((plan(dev(), null, at('2026-12-22T03:17:00Z')) || {}).kind === 'risk', 'streak-at-risk reminder at 7 pm');
ok(plan(dev({ last: '2026-12-21' }), null, at('2026-12-22T03:17:00Z')) === null, 'nothing once studied today');
ok(plan(dev(), { day: '2026-12-21', main: true }, at('2026-12-22T04:17:00Z')) === null, 'only one main reminder a day');
ok((plan(dev(), { day: '2026-12-21', main: true }, at('2026-12-22T06:17:00Z')) || {}).kind === 'late', 'last call at 10 pm');
ok(plan(dev(), { day: '2026-12-21', main: true, late: true }, at('2026-12-22T07:17:00Z')) === null, 'one last call');
ok(plan(dev({ last: '2026-12-19' }), { day: '2026-12-21', main: true }, at('2026-12-22T06:17:00Z')) === null, 'no last call for a broken streak');
ok((plan(dev(), { day: '2026-12-20', main: true, late: true }, at('2026-12-22T03:17:00Z')) || {}).kind === 'risk', 'yesterday\'s marks don\'t count today');
ok((plan(dev({ last: '2026-12-18' }), null, at('2026-12-22T03:17:00Z')) || {}).kind === 'miss1', '2 days missed');
ok((plan(dev({ last: '2026-12-16' }), null, at('2026-12-22T03:17:00Z')) || {}).kind === 'miss3', '4 days missed');
ok((plan(dev({ last: '2026-12-02' }), null, at('2026-12-22T03:17:00Z')) || {}).kind === 'miss7', '18 days missed → every third day');
ok(plan(dev({ last: '2026-12-01' }), null, at('2026-12-22T03:17:00Z')) === null, 'eased off on other days');
ok((plan(dev({ last: '' }), null, at('2026-12-22T03:17:00Z')) || {}).kind === 'fresh', 'never studied');
ok((plan(dev({ tz: 'Asia/Tokyo', last: '2026-12-21' }), null, at('2026-12-22T10:17:00Z')) || {}).kind === 'risk', 'time zones: 7 pm in Tokyo on the 22nd');
ok(plan(dev({ tz: 'Not/AZone' }), null, at('2026-12-21T19:17:00Z')) !== undefined, 'bad time zone does not throw');

const store = {}; let posts = 0;
const fakeFetch = async (url, opt = {}) => { const u = String(url); if (opt.method === 'POST') { posts++; const b = opt.body; store[b.get('key')] = b.get('value'); return { ok: true, text: async () => 'ok' }; } return { ok: true, text: async () => store[u.replace('https://textdb.online/', '')] || '' }; };
function pushMocks(w) {
  const subs = { cur: null };
  w.Notification = { permission: 'default', requestPermission: async () => (w.Notification.permission = 'granted') };
  w.PushManager = function () { };
  const shown = [];
  const reg = { pushManager: { getSubscription: async () => subs.cur, subscribe: async o => { if (!(o.applicationServerKey instanceof w.Uint8Array) || o.applicationServerKey.length !== 65) throw new Error('bad key'); subs.cur = { toJSON: () => sub, endpoint: sub.endpoint, unsubscribe: async () => { subs.cur = null; return true; } }; return subs.cur; } }, showNotification: async (t, o) => shown.push([t, o.body]) };
  Object.defineProperty(w.navigator, 'serviceWorker', { value: { controller: {}, ready: Promise.resolve(reg), register: async () => reg } });
  Object.defineProperty(w.navigator, 'standalone', { value: true });
  return shown;
}
async function device(name, act) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '').replace(/<script>\s*if \('serviceWorker'[\s\S]*?<\/script>/, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://' + name + '.test/' }); const w = dom.window; const errs = [];
  w.addEventListener('error', e => errs.push(e.message)); w.scrollTo = () => { }; w.HTMLElement.prototype.scrollIntoView = function () { }; w.fetch = fakeFetch;
  const shown = name === 'phone' ? pushMocks(w) : null;
  for (const f of ['config.js', 'core.js', 'units1.js', 'units2.js', 'units3.js', 'units4.js', 'roasts.js', 'app.js']) w.eval(fs.readFileSync(path.join(dir, f), 'utf8'));
  const sleep = ms => new Promise(r => setTimeout(r, ms)); await sleep(100); const out = await act(w, sleep, shown); await sleep(3200);
  console.log(name, 'errors:', errs.length ? errs : 'none'); ok(!errs.length, name + ' errors'); return out;
}
const lesson = async w => { const d = w.document, $ = s => d.querySelector(s); d.querySelector('#nav [data-v="learn"]').click(); d.querySelector('[data-k]').click(); $('#go').click(); for (let g = 0; g < 100 && !$('#done'); g++) { if ($('#cont')) { $('#cont').click(); continue; } const q = w.FE.debugQ(); const ni = $('#numans'); if (ni) { ni.value = String(q.val / q.scale); ni.dispatchEvent(new w.Event('input')); } else d.querySelector(`.choice[data-i="${q.ans}"]`).click(); $('#chk').click(); } $('#done').click(); if (!$('#modal').hidden && $('#nok')) $('#nok').click(); };
const reg = () => JSON.parse(store.fevoltremind || '{"devs":{}}');
(async () => {
  let code, id;
  await device('desktop-safari', async w => { const d = w.document; d.querySelector('#nav [data-v="me"]').click(); const card = [...d.querySelectorAll('.card h3')].find(h => h.textContent === 'Study reminders'); ok(card && /can't show reminders/.test(card.parentNode.textContent), 'browser without push explains why'); });
  await device('phone', async (w, sleep, shown) => {
    const d = w.document, $ = s => d.querySelector(s);
    d.querySelector('#nav [data-v="me"]').click(); $('#sc-new').click(); await sleep(50); code = $('code.pill').textContent;
    ok(!!$('#rm-on'), 'phone shows Turn on reminders'); $('#rm-h').value = '20'; $('#rm-on').click(); await sleep(400);
    ok(!!$('#rm-off') && !!$('#rm-test'), 'reminders on: test and turn-off buttons'); console.log('phone note:', $('#rm-msg') && $('#rm-msg').textContent);
    const r = reg(); id = Object.keys(r.devs)[0];
    ok(id && r.devs[id].hour === 20 && r.devs[id].sub.endpoint === sub.endpoint && r.devs[id].last === '' && r.devs[id].tz, 'phone registered: ' + JSON.stringify(r.devs[id]));
    $('#rm-test').click(); await sleep(50); ok(shown.length === 1, 'test notification shown: ' + JSON.stringify(shown[0]));
  });
  const today = (() => { const x = new Date(), p = n => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`; })();
  await device('laptop', async (w, sleep) => { const d = w.document, $ = s => d.querySelector(s); d.querySelector('#nav [data-v="me"]').click(); $('#sc-enter').click(); $('#sc-in').value = code; $('#sc-form').dispatchEvent(new w.Event('submit')); await sleep(400); await lesson(w); });
  const r = reg().devs[id]; ok(r.last === today && r.n === 1, 'laptop lesson marked the phone\'s day as studied: ' + JSON.stringify({ last: r.last, n: r.n }));
  // The sender at 8 pm in the phone's zone: studied today, so nothing goes out. Pretend it's tomorrow, and a roast goes out.
  const sends = []; const send = async (s, p) => { sends.push(JSON.parse(p)); };
  const tz = reg().devs[id].tz; const evening = day => { for (let h = 0; h < 48; h++) { const t = new Date(Date.parse(day + 'T00:17:00Z') + h * 3600e3); const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).format(t); if (f.startsWith(day) && f.endsWith('20')) return t; } };
  await run({ f: fakeFetch, send, now: evening(today), log: () => { } }); ok(sends.length === 0, 'no reminder after studying');
  const tomorrow = new Date(Date.parse(today + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
  await run({ f: fakeFetch, send, now: evening(tomorrow), log: () => { } }); ok(sends.length === 1 && sends[0].body, 'reminder the next evening: ' + JSON.stringify(sends[0]));
  await run({ f: fakeFetch, send, now: evening(tomorrow), log: () => { } }); ok(sends.length === 1, 'not sent twice in one evening');
  await run({ f: fakeFetch, send: async () => { throw { statusCode: 410 }; }, now: new Date(evening(tomorrow).getTime() + 2 * 3600e3), log: () => { } }); ok(!reg().devs[id], 'expired subscription removed');
  console.log(fails ? fails + ' failure(s)' : 'all reminder checks passed'); process.exit(fails ? 1 : 0);
})();
