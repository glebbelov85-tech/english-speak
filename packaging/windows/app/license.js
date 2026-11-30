// Проверка ключа Pro и пробного периода. Ключ = подпись Ed25519 владельца (секретная часть только в генераторе).
const nacl = require('tweetnacl');
const fs = require('fs'), path = require('path'), os = require('os');
const PUBLIC_KEY = 'awgu5ozTmA5GbaVXtwXxytIA2j2OfguQxIo3VoqYY68='; // base64, подставляется при сборке ключей
const PRODUCT = 2;                    // 2 = English Speak (1 оставлен для DJ-пульта)
const TRIAL_DAYS = 14;
const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // без I, O, 0, 1 - чтобы не путать
const DAY = 864e5;

function b32decode(s) {
  s = String(s).toUpperCase().replace(/^ESPK/, '').replace(/[^A-Z0-9]/g, '');
  let bits = 0, val = 0; const out = [];
  for (const c of s) { const i = ALPH.indexOf(c); if (i < 0) return null; val = (val << 5) | i; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  return Uint8Array.from(out);
}
function checkKey(key) {
  try {
    const b = b32decode(key); if (!b || b.length < 70) return null;
    const msg = b.slice(0, 6), sig = b.slice(6, 70);
    if (msg[0] !== 1 || msg[1] !== PRODUCT) return null;
    if (!nacl.sign.detached.verify(msg, sig, Buffer.from(PUBLIC_KEY, 'base64'))) return null;
    return { serial: (msg[2] << 24 | msg[3] << 16 | msg[4] << 8 | msg[5]) >>> 0 };
  } catch (e) { return null; }
}

function files(userData) {
  return [path.join(userData, 'license.json'), path.join(os.homedir(), '.naumovsoft', 'es.dat')];
}
function readAll(userData) {
  const st = { first: 0, last: 0, key: '' };
  for (const f of files(userData)) {
    try {
      const j = JSON.parse(fs.readFileSync(f, 'utf8'));
      if (j.first && (!st.first || j.first < st.first)) st.first = j.first;
      if (j.last && j.last > st.last) st.last = j.last;
      if (j.key && checkKey(j.key)) st.key = j.key;
    } catch (e) { }
  }
  return st;
}
function writeAll(userData, st) {
  for (const f of files(userData)) {
    try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(st)); } catch (e) { }
  }
}
function status(userData) {
  const st = readAll(userData), now = Date.now();
  if (!st.first) st.first = now;
  const rolledBack = st.last && now < st.last - DAY; // часы переведены назад
  if (!rolledBack) st.last = Math.max(st.last || 0, now);
  writeAll(userData, st);
  if (st.key) return { pro: true, serial: checkKey(st.key).serial };
  const left = rolledBack ? 0 : Math.max(0, Math.ceil((st.first + TRIAL_DAYS * DAY - now) / DAY));
  return { pro: false, trial: left > 0, daysLeft: left };
}
function activate(userData, key) {
  key = String(key || '').trim();
  if (!checkKey(key)) return { ok: false };
  const st = readAll(userData); st.key = key.toUpperCase(); if (!st.first) st.first = Date.now();
  writeAll(userData, st); return { ok: true };
}
module.exports = { status, activate, checkKey, TRIAL_DAYS };
