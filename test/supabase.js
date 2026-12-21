// node test/supabase.js .  — two simulated devices sharing a fake Supabase backend.
const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom'); const fs = require('fs'), path = require('path'); const dir = process.argv[2] || '.';
const db = {}; const users = { };
function fakeSupabase() {
  let session = null; const cbs = [];
  const client = {
    auth: {
      getSession: async () => ({ data: { session } }),
      onAuthStateChange: cb => { cbs.push(cb); return { data: { subscription: { unsubscribe() {} } } }; },
      signUp: async ({ email, password }) => { users[email] = { id: 'u-' + email, password }; return { data: { session: null }, error: null }; },
      signInWithPassword: async ({ email, password }) => { const u = users[email]; if (!u || u.password !== password) return { error: { message: 'Invalid login credentials' } }; session = { user: { id: u.id, email } }; cbs.forEach(c => c('SIGNED_IN', session)); return { data: { session }, error: null }; },
      signOut: async () => { session = null; cbs.forEach(c => c('SIGNED_OUT', null)); return {}; },
    },
    from: () => ({
      select: () => ({ eq: (_, id) => ({ maybeSingle: async () => ({ data: db[id] || null, error: null }) }) }),
      upsert: async row => { if (!session || row.user_id !== session.user.id) return { error: { message: 'rls' } }; db[row.user_id] = { data: row.data, upd: row.upd }; return { error: null }; },
    }),
  };
  return { createClient: () => client };
}
async function device(name, act) {
  let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '').replace(/<script>\s*if \('serviceWorker'[\s\S]*?<\/script>/, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://' + name + '.test/' }); const w = dom.window; const errs = [];
  w.addEventListener('error', e => errs.push(e.message)); w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {};
  w.FE_CONFIG = { supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'test' }; w.supabase = fakeSupabase();
  for (const f of ['core.js', 'units1.js', 'units2.js', 'units3.js', 'units4.js', 'roasts.js', 'reminders.js', 'app.js']) w.eval(fs.readFileSync(path.join(dir, f), 'utf8'));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  await sleep(100); await act(w, sleep); await sleep(1800);
  console.log(name, 'errors:', errs.length ? errs : 'none');
}
(async () => {
  await device('A', async (w, sleep) => { const d = w.document, $ = s => d.querySelector(s);
    d.querySelector('#nav [data-v="me"]').click(); d.querySelector('#st-cog').click(); await sleep(50); console.log('A sync:', $('#syncnote').textContent);
    $('#au-email').value = 'student@example.com'; $('#au-pass').value = 'password123'; $('#au-up').click(); await sleep(50); console.log('A signup msg:', $('#au-msg').textContent);
    $('#authf').dispatchEvent(new w.Event('submit', { cancelable: true })); await sleep(100); console.log('A after sign in:', $('#syncnote').textContent);
    d.querySelector('#nav [data-v="learn"]').click(); $('[data-k]').click(); $('#go').click();
    for (let g = 0; g < 100 && !$('#done'); g++) { if ($('#cont')) { $('#cont').click(); continue; } const q = w.FE.debugQ(); const ni = $('#numans'); if (ni) { ni.value = String(q.val / q.scale); ni.dispatchEvent(new w.Event('input')); } else d.querySelector(`.choice[data-i="${q.ans}"]`).click(); $('#chk').click(); }
    $('#done').click(); if ($('#qdone')) $('#qdone').click(); console.log('A streak', $('#st-streak').textContent); });
  console.log('stored rows:', Object.keys(db), 'bytes', Object.values(db)[0] && Object.values(db)[0].data.length);
  await device('B', async (w, sleep) => { const d = w.document, $ = s => d.querySelector(s);
    console.log('B streak before sign in', $('#st-streak').textContent); d.querySelector('#nav [data-v="me"]').click(); d.querySelector('#st-cog').click(); await sleep(50);
    $('#au-email').value = 'student@example.com'; $('#au-pass').value = 'password123'; $('#authf').dispatchEvent(new w.Event('submit', { cancelable: true })); await sleep(150);
    console.log('B after sign in streak', $('#st-streak').textContent, '|', $('#syncnote').textContent); });
  process.exit(0);
})();
