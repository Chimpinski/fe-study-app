// node test/synccode.js .  — two simulated devices sharing a sync code through a fake textdb.online.
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom'); const fs = require('fs'), path = require('path'); const dir = process.argv[2] || '.';
const store = {}; let posts = 0;
const fakeFetch = async (url, opt = {}) => { const u = String(url); if (opt.method === 'POST') { posts++; const b = opt.body; store[b.get('key')] = b.get('value'); return { ok: true, text: async () => 'ok' }; } const k = u.replace('https://textdb.online/', ''); return { ok: true, text: async () => store[k] || '' }; };
async function device(name, act) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '').replace(/<script>\s*if \('serviceWorker'[\s\S]*?<\/script>/, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://' + name + '.test/' }); const w = dom.window; const errs = [];
  w.addEventListener('error', e => errs.push(e.message)); w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {}; w.fetch = fakeFetch; w.FE_CONFIG = { supabaseUrl: '', supabaseAnonKey: '' };
  for (const f of ['core.js', 'units1.js', 'units2.js', 'units3.js', 'units4.js', 'roasts.js', 'reminders.js', 'app.js']) w.eval(fs.readFileSync(path.join(dir, f), 'utf8'));
  const sleep = ms => new Promise(r => setTimeout(r, ms)); await sleep(100); const out = await act(w, sleep); await sleep(1800); console.log(name, 'errors:', errs.length ? errs : 'none'); return out;
}
const lesson = async (w, k = 0) => { const d = w.document, $ = s => d.querySelector(s); d.querySelector('#nav [data-v="learn"]').click(); const nodes = [...d.querySelectorAll('[data-k]')]; nodes[k].click(); $('#go').click(); for (let g = 0; g < 100 && !$('#done'); g++) { if ($('#cont')) { $('#cont').click(); continue; } const q = w.FE.debugQ(); const ni = $('#numans'); if (ni) { ni.value = String(q.val / q.scale); ni.dispatchEvent(new w.Event('input')); } else d.querySelector(`.choice[data-i="${q.ans}"]`).click(); $('#chk').click(); } $('#done').click(); if ($('#qdone')) $('#qdone').click(); if (!$('#modal').hidden && $('#nok')) $('#nok').click(); };
(async () => {
  let code;
  await device('A', async (w, sleep) => { const d = w.document, $ = s => d.querySelector(s); d.querySelector('#nav [data-v="me"]').click(); d.querySelector('#st-cog').click(); console.log('A note:', $('#syncnote').textContent); $('#sc-new').click(); await sleep(50); code = $('code.pill').textContent; console.log('A code:', code); await lesson(w); await sleep(1700); });
  console.log('server keys:', Object.keys(store), 'posts', posts);
  await device('B', async (w, sleep) => { const d = w.document, $ = s => d.querySelector(s); d.querySelector('#nav [data-v="me"]').click(); d.querySelector('#st-cog').click(); $('#sc-enter').click(); $('#sc-in').value = code.toLowerCase().replace('fev-', ''); $('#sc-form').dispatchEvent(new w.Event('submit', { cancelable: true })); await sleep(200); console.log('B after connect streak', $('#st-streak').textContent, '| note', $('#syncnote').textContent); await lesson(w, 0); await sleep(1700); d.querySelector('#nav [data-v="learn"]').click(); console.log('B first node:', d.querySelector('[data-k]').getAttribute('aria-label')); });
  const remote = JSON.parse(Object.values(store)[0]); console.log('server: lessons', remote.lessons, 'skill level', remote.sk['math.alg'].l);
  await device('A2', async (w, sleep) => { /* fresh device with no code: should be local only */ const d = w.document; d.querySelector('#nav [data-v="me"]').click(); d.querySelector('#st-cog').click(); console.log('A2 note:', d.querySelector('#syncnote').textContent); });
  process.exit(0);
})();
