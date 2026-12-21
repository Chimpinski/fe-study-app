// node test/welcome.js .  — first-launch welcome (new user and returning user with a sync code), the Settings page,
// and the quest progress screen after a lesson. Uses a fake textdb.online like test/synccode.js.
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom'); const fs = require('fs'), path = require('path'); const dir = process.argv[2] || '.';
const store = {};
const fakeFetch = async (url, opt = {}) => { const u = String(url); if (opt.method === 'POST') { const b = opt.body; store[b.get('key')] = b.get('value'); return { ok: true, text: async () => 'ok' }; } return { ok: true, text: async () => store[u.replace('https://textdb.online/', '')] || '' }; };
let fails = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fails++; };
async function device(name, act, pre) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '').replace(/<script>\s*if \('serviceWorker'[\s\S]*?<\/script>/, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://' + name + '.test/' }); const w = dom.window; const errs = [];
  w.addEventListener('error', e => errs.push(e.message)); w.scrollTo = () => { }; w.HTMLElement.prototype.scrollIntoView = function () { }; w.fetch = fakeFetch; w.FE_CONFIG = { supabaseUrl: '', supabaseAnonKey: '' }; if (pre) pre(w);
  for (const f of ['core.js', 'units1.js', 'units2.js', 'units3.js', 'units4.js', 'roasts.js', 'reminders.js', 'app.js']) w.eval(fs.readFileSync(path.join(dir, f), 'utf8'));
  const sleep = ms => new Promise(r => setTimeout(r, ms)); await sleep(100); await act(w, sleep); await sleep(1800);
  ok(!errs.length, name + ' no errors ' + (errs.length ? JSON.stringify(errs) : '')); return w;
}
const answerAll = async (w, sleep) => { const d = w.document, $ = s => d.querySelector(s); for (let g = 0; g < 100 && !$('#done'); g++) { if ($('#cont')) { $('#cont').click(); continue; } const q = w.FE.debugQ(); const ni = $('#numans'); if (ni) { ni.value = String(q.val / q.scale); ni.dispatchEvent(new w.Event('input')); } else d.querySelector(`.choice[data-i="${q.ans}"]`).click(); $('#chk').click(); } };
(async () => {
  let code;
  await device('new', async (w, sleep) => {
    const d = w.document, $ = s => d.querySelector(s), W = $('#welcome');
    ok(!W.hidden && /Hi, I'm Volt/.test(W.textContent), 'welcome shows on first launch');
    W.querySelector('[data-to="name"]').click(); $('#w-name').value = '  Ali '; $('#w-next').click();
    ok(/Ali, pick a daily goal/.test(W.textContent), 'name step leads to goal step');
    W.querySelector('[data-goal="50"]').click(); W.querySelector('[data-to="exam"]').click();
    const ex = new Date(Date.now() + 100 * 864e5).toISOString().slice(0, 10); $('#w-exam').value = ex; $('#w-next').click();
    ok(/You're all set, Ali/.test(W.textContent) && /days until exam day/.test(W.textContent), 'ready step with name and countdown');
    $('#w-start').click(); await sleep(50);
    ok(W.hidden && !$('#sess').hidden, 'Start my first lesson opens a lesson');
    await answerAll(w, sleep); $('#done').click(); await sleep(50);
    ok(!!$('#qdone') && /quest/i.test($('#sess').textContent) && d.querySelectorAll('.qrow').length >= 1, 'quest progress screen after the lesson: ' + [...d.querySelectorAll('.qrow b')].map(b => b.textContent).join(' | '));
    await sleep(300); const bar = d.querySelector('.qrow [data-to]'); ok(bar && bar.style.width === bar.dataset.to + '%', 'quest bar animates to its new value');
    $('#qdone').click(); if (!$('#modal').hidden && $('#nok')) $('#nok').click();
    ok(/Hi Ali!/.test($('#view').textContent) && /days to your exam/.test($('#view').textContent), 'learn tab greets by name with exam countdown');
    ok($('#st-cog').hidden, 'no settings cog on the Learn tab');
    d.querySelector('#nav [data-v="me"]').click();
    ok(!$('#st-cog').hidden && $('#view h1').textContent === 'Ali', 'profile shows the name and the cog');
    ok(!$('#sc-new') && !$('#goal') && /Quests/.test($('#view').textContent) && /December quest|quest/i.test($('#view').textContent), 'profile has quests but no settings');
    $('#st-cog').click();
    ok($('#view h1').textContent === 'Settings' && $('#goal').value === '50' && !!$('#sc-new') && !!$('#theme') && $('#set-name').value === 'Ali', 'settings page has goal, sync, theme, name');
    ok(d.querySelector('#nav [data-v="me"]').getAttribute('aria-current') === 'page', 'Profile tab stays highlighted in settings');
    $('#theme').value = 'dark'; $('#theme').dispatchEvent(new w.Event('change')); ok(d.documentElement.dataset.theme === 'dark' && w.localStorage.getItem('fevolt-theme') === 'dark', 'theme switch');
    $('#sc-new').click(); await sleep(50); code = $('code.pill').textContent;
    $('#set-back').click(); ok($('#view h1').textContent === 'Ali', 'back to profile');
  });
  await device('returning', async (w, sleep) => {
    const d = w.document, $ = s => d.querySelector(s), W = $('#welcome');
    ok(!W.hidden, 'welcome on a second, empty device');
    W.querySelector('[data-to="code"]').click(); $('#w-code').value = 'FEV-0000-0000-0000'; $('#w-connect').click(); await sleep(100);
    ok(/Code not found/.test($('#w-msg').textContent), 'unknown code is refused');
    $('#w-code').value = code.toLowerCase(); $('#w-connect').click(); await sleep(400);
    ok(W.hidden, 'connected: welcome closes');
    d.querySelector('#nav [data-v="learn"]').click();
    ok(/Hi Ali!/.test($('#view').textContent), 'progress, name and settings arrive from the other device');
    d.querySelector('#nav [data-v="me"]').click(); $('#st-cog').click(); ok($('#goal').value === '50', 'daily goal came from the other device');
  });
  await device('existing', async w => { ok(w.document.querySelector('#welcome').hidden, 'someone who already has progress skips the welcome'); }, w => w.localStorage.setItem('fevolt.v1', JSON.stringify({ upd: 1, xp: { '2026-12-01': 40 }, lessons: 3, sk: {} })));
  console.log(fails ? fails + ' failure(s)' : 'all welcome checks passed'); process.exit(fails ? 1 : 0);
})();
