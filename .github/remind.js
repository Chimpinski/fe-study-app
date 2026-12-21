// node .github/remind.js — run hourly by .github/workflows/reminders.yml.
// Reads the reminder list the app keeps on textdb.online, and pushes a roast to every device that
// hasn't studied today once its chosen hour arrives (plus a 10 pm last call while a streak is alive).
// Needs VAPID_PRIVATE_KEY (a GitHub Actions secret); the public half is in config.js.
'use strict';
const fs = require('fs'), path = require('path');
const { roast } = require('../roasts.js');
const BASE = 'https://textdb.online/', REG = 'fevoltremind', SENT = 'fevoltremindsent';
const LATE = 22; // local hour of the last call

// Local date (YYYY-MM-DD) and hour for a time zone.
function local(now, tz) {
  let p;
  try { p = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(now); }
  catch (e) { return local(now, 'UTC'); }
  const g = t => p.find(x => x.type === t).value;
  return { day: `${g('year')}-${g('month')}-${g('day')}`, hour: +g('hour') % 24 };
}
const dayNum = s => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5);

// Decide what (if anything) to send one device right now. Returns { kind, mark } or null.
function plan(dev, sent, now) {
  if (!dev || !dev.sub || !dev.sub.endpoint) return null;
  const { day, hour } = local(now, dev.tz);
  const s = sent && sent.day === day ? sent : { day };
  const last = /^\d{4}-\d{2}-\d{2}$/.test(dev.last || '') ? dev.last : '';
  if (last >= day) return null; // already studied today
  const missed = last ? dayNum(day) - dayNum(last) - 1 : -1; // whole days skipped; −1 = never studied
  const alive = missed === 0 && (dev.n || 0) > 0;
  const want = Number.isInteger(dev.hour) ? Math.min(23, Math.max(0, dev.hour)) : 19;
  const lateDue = alive && want < LATE && hour >= LATE && !s.late;
  const mainDue = hour >= want && !s.main;
  if (lateDue) return { kind: 'late', mark: { ...s, main: true, late: true } };
  if (!mainDue) return null;
  if (missed >= 10 && missed % 3) return null; // after ten days away, ease off to every third day
  const kind = missed < 0 ? 'fresh' : missed === 0 ? 'risk' : missed <= 2 ? 'miss1' : missed <= 6 ? 'miss3' : 'miss7';
  return { kind, mark: { ...s, main: true } };
}

async function getJSON(f, key) {
  const r = await f(BASE + key, { cache: 'no-store' }); if (!r.ok) throw new Error('read ' + key + ' ' + r.status);
  const t = ((await r.text()) || '').trim(); if (!t) return null;
  try { return JSON.parse(t); } catch (e) { return null; }
}
async function putJSON(f, key, val) {
  const body = new URLSearchParams(); body.append('key', key); body.append('value', JSON.stringify(val));
  const r = await f(BASE + 'update', { method: 'POST', body }); if (!r.ok) throw new Error('write ' + key + ' ' + r.status);
}

// One pass. f = fetch, send(sub, payload) → resolves, or rejects with { statusCode }.
async function run({ f = fetch, send, now = new Date(), log = console.log } = {}) {
  const reg = await getJSON(f, REG), devs = (reg && reg.devs) || {};
  const sent = (await getJSON(f, SENT)) || {}; let sentChanged = false;
  const dead = [];
  for (const [id, dev] of Object.entries(devs)) {
    const p = plan(dev, sent[id], now); if (!p) continue;
    const msg = roast(p.kind, dev.n || 0, Math.max(0, dayNum(local(now, dev.tz).day) - dayNum(dev.last || local(now, dev.tz).day) - 1));
    try {
      await send(dev.sub, JSON.stringify({ ...msg, tag: 'fevolt-reminder', url: './' }));
      sent[id] = p.mark; sentChanged = true; log(`sent ${p.kind} to ${id}: ${msg.title} — ${msg.body}`);
    } catch (e) {
      if (e && (e.statusCode === 404 || e.statusCode === 410)) { dead.push(id); log(`${id}: subscription expired, removing`); }
      else log(`${id}: send failed (${(e && (e.statusCode || e.message)) || e})`);
    }
  }
  for (const id of Object.keys(sent)) if (!devs[id]) { delete sent[id]; sentChanged = true; }
  if (sentChanged) await putJSON(f, SENT, sent);
  if (dead.length) { const fresh = (await getJSON(f, REG)) || { v: 1, devs: {} }; dead.forEach(id => { if (fresh.devs && fresh.devs[id] && fresh.devs[id].sub.endpoint === devs[id].sub.endpoint) delete fresh.devs[id]; }); await putJSON(f, REG, fresh); }
  log(`${Object.keys(devs).length} device(s) checked`);
}

module.exports = { plan, local, run };

if (require.main === module) {
  const priv = process.env.VAPID_PRIVATE_KEY;
  const pub = (fs.readFileSync(path.join(__dirname, '..', 'config.js'), 'utf8').match(/vapidPublicKey:\s*'([^']+)'/) || [])[1];
  if (!priv || !pub) { console.log('::warning::Reminders are off: add the VAPID_PRIVATE_KEY secret (and vapidPublicKey in config.js).'); process.exit(0); }
  const webpush = require('web-push');
  webpush.setVapidDetails('https://chimpinski.github.io/fe-study-app/', pub, priv.trim());
  run({ send: (sub, payload) => webpush.sendNotification(sub, payload, { TTL: 4 * 3600, urgency: 'normal' }) })
    .catch(e => { console.log('::error::' + (e.stack || e)); process.exit(1); });
}
