const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom'); const fs = require('fs'), path = require('path'); const dir = process.argv[2];
const store = { doc: null }; const listeners = [];
function fakeClaude() { return { use: async n => n === 'db' ? { doc: p => ({ path: p, onSnapshot(cb) { listeners.push(cb); setTimeout(() => cb({ exists: !!store.doc, data: () => store.doc, metadata: { fromCache: false, hasPendingWrites: false } }), 20); return () => {}; }, async set(d) { store.doc = JSON.parse(JSON.stringify(d)); store.path = p; } }) } : n === 'user' ? { id: async () => 'user123' } : null }; }
async function device(name, act) {
  let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://' + name + '.test/' }); const w = dom.window; const errs = [];
  w.addEventListener('error', e => errs.push(e.message)); w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {}; w.claude = fakeClaude();
  for (const f of ['core.js', 'units1.js', 'units2.js', 'units3.js', 'units4.js', 'roasts.js', 'reminders.js', 'app.js']) w.eval(fs.readFileSync(path.join(dir, f), 'utf8'));
  await new Promise(r => setTimeout(r, 100)); await act(w); await new Promise(r => setTimeout(r, 1800)); console.log(name, 'errors:', errs.length ? errs : 'none', '| sync note:', w.document.querySelector('#syncnote') ? w.document.querySelector('#syncnote').textContent : '(not on profile)'); return w;
}
(async () => {
  await device('A', async w => { const d = w.document, $ = s => d.querySelector(s); $('[data-k]').click(); $('#go').click(); for (let g = 0; g < 100 && !$('#done'); g++) { if ($('#cont')) { $('#cont').click(); continue; } const q = w.FE.debugQ(); const ni = $('#numans'); if (ni) { ni.value = String(q.val / q.scale); ni.dispatchEvent(new w.Event('input')); } else d.querySelector(`.choice[data-i="${q.ans}"]`).click(); $('#chk').click(); } $('#done').click(); if ($('#qdone')) $('#qdone').click(); console.log('A streak', $('#st-streak').textContent); });
  console.log('stored at', store.path, 'bytes', store.doc && store.doc.s.length);
  await device('B', async w => { const d = w.document; await new Promise(r => setTimeout(r, 200)); d.querySelector('#nav [data-v="me"]').click(); d.querySelector('#st-cog').click(); console.log('B streak', d.querySelector('#st-streak').textContent, '| B first node:', d.querySelector('#nav [data-v="learn"]').click() || d.querySelector('[data-k]').getAttribute('aria-label')); d.querySelector('#nav [data-v="me"]').click(); d.querySelector('#st-cog').click(); });
  process.exit(0);
})();
