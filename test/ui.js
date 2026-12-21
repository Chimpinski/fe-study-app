const { JSDOM } = require(process.env.JSDOM_PATH || 'jsdom');
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>/g, '');
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://example.test/' });
const w = dom.window; const errs = [];
w.addEventListener('error', e => errs.push(e.message));
w.HTMLElement.prototype.scrollIntoView = function () {};
w.AudioContext = undefined; w.scrollTo = () => {};
for (const f of ['core.js', 'units1.js', 'units2.js', 'units3.js', 'units4.js', 'roasts.js', 'reminders.js', 'app.js']) { try { w.eval(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { errs.push(f + ': ' + e.stack); } }
const d = w.document, $ = s => d.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await sleep(50);
  console.log('units on path:', d.querySelectorAll('.unit').length, 'nodes:', d.querySelectorAll('.node').length);
  console.log('top:', $('#st-streak').textContent, $('#st-gems').textContent, $('#st-hearts').textContent);
  // start first lesson
  $('[data-k]').click(); console.log('sheet:', $('#modal h2').textContent); $('#go').click();
  let guard = 0, kinds = {}, wrongs = 0;
  async function runSession(label, pickRight) {
    guard = 0;
    while (!$('#sess').hidden && guard++ < 200) {
      if ($('#done')) { console.log(label, 'results:', $('.big').textContent, '|', [...d.querySelectorAll('.tile span')].map(x => x.textContent).join(' ')); $('#done').click(); if ($('#qdone')) { console.log(label, 'quests:', [...d.querySelectorAll('.qrow')].map(r => r.querySelector('b').textContent + ' ' + r.querySelector('.n').textContent).join(' | ')); $('#qdone').click(); } break; }
      if ($('#cont')) { $('#cont').click(); continue; }
      if ($('#again')) { $('#again').click(); continue; }
      const q = w.FE.debugQ(); const right = pickRight && q;
      const ni = $('#numans');
      if (ni) { kinds.num = (kinds.num || 0) + 1; ni.value = right ? String(q.val / q.scale * 1.005) : '12345'; ni.dispatchEvent(new w.Event('input')); $('#chk').click(); continue; }
      const cs = [...d.querySelectorAll('.choice:not(.gone)')]; kinds.mc = (kinds.mc || 0) + 1;
      if (!cs.length) { console.log('no choices!', $('#sbody') && $('#sbody').textContent.slice(0, 200)); break; }
      (right ? d.querySelector(`.choice[data-i="${q.ans}"]`) : cs[0]).click(); $('#chk').click();
      if (!$('#modal').hidden && $('#mq')) break;
    }
    if (!$('#modal').hidden) { console.log('modal:', $('#modal h2').textContent); }
  }
  await runSession('lesson1', true);
  if (!$('#modal').hidden) { const b = $('#nok'); b && b.click(); }
  for (let L = 2; L <= 3; L++) { $('[data-k]').click(); console.log('sheet', $('#modal p').textContent); $('#go').click(); await runSession('lesson'+L, true); if (!$('#modal').hidden) { const b = $('#nok'); b && b.click(); } }
  console.log('first node class:', $('[data-k]').className, 'bubble on:', $('.bubble') && $('.bubble').closest('.nodewrap').textContent);
  $('[data-k]').click(); $('#cl').click(); d.querySelectorAll('[data-k]')[1].click(); $('#go').click(); await runSession('lessonB');
  console.log('kinds', kinds);
  if (!$('#modal').hidden) { const b = $('#nok') || $('#h3'); b && b.click(); }
  console.log('after lesson top:', $('#st-streak').textContent, $('#st-gems').textContent, $('#st-hearts').textContent);
  // second lesson attempt / continue
  for (const v of ['practice', 'league', 'me', 'learn']) { d.querySelector(`#nav [data-v="${v}"]`).click(); console.log('view', v, 'ok, len', $('#view').innerHTML.length); }
  d.querySelector('#nav [data-v="practice"]').click();
  if (!$('#pw').disabled) { $('#pw').click(); await runSession('weak', true); if (!$('#modal').hidden) { const b = $('#nok'); b && b.click(); } }
  // mini exam
  d.querySelector('#nav [data-v="practice"]').click();
  d.querySelector('[data-ex="mini"]').click(); $('#ey').click();
  for (let i = 0; i < 20; i++) { const c = $('.choice'); if (c) c.click(); else { const ni = $('#numans'); ni.value = '1'; ni.dispatchEvent(new w.Event('input')); } $('#nx').click(); }
  console.log('grid modal:', $('#modal h2') && $('#modal h2').textContent); $('#gs').click();
  console.log('exam result:', $('.big') && $('.big').textContent, 'misses listed:', d.querySelectorAll('details').length);
  $('#rx').click(); if (!$('#modal').hidden) { const b = $('#nok'); b && b.click(); }
  // test out unit 2 (locked -> jump)
  d.querySelector('#nav [data-v="learn"]').click();
  d.querySelectorAll('[data-test]')[1].click(); console.log('test prompt:', $('#modal h2').textContent); $('#ty').click();
  await runSession('test');
  if (!$('#modal').hidden) { const b = $('#nok'); b && b.click(); }
  d.querySelector('#nav [data-v="me"]').click();
  console.log('readiness:', d.querySelector('.card h3').textContent);
  console.log('localStorage bytes:', (w.localStorage.getItem('fevolt.v1') || '').length);
  console.log('ERRORS:', errs.length ? errs.join('\n') : 'none');
  process.exit(0);
})().catch(e => { console.log('FAIL', e.stack, errs); process.exit(1); });
