'use strict';
/* ============ utilidades ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const MS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const COLORS = ['#FF9500', '#007AFF', '#34C759', '#AF52DE', '#FF3B30', '#30B0C7', '#FF2D55', '#8E8E93'];
const ACCENTS = ['', '#FF9500', '#34C759', '#AF52DE', '#FF2D55', '#30B0C7'];
const PICK = ['food', 'bus', 'bag', 'zzz', 'wifi', 'heart', 'cash', 'home', 'gift', 'book', 'plane', 'tag'];
const CARD_D = 'M3 5m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z M3 10l18 0 M7 15l.01 0 M11 15l2 0';
const SET_D = 'M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0';
const EYE_D = 'M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0 M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6';
const EYEOFF_D = 'M10.585 10.587a2 2 0 0 0 2.829 2.828 M16.681 16.67a9.1 9.1 0 0 1 -4.681 1.33c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87 M3 3l18 18';
const LOCK_D = 'M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0 M8 11v-4a4 4 0 1 1 8 0v4';
const SEARCH_D = 'M4 11a7 7 0 1 0 14 0a7 7 0 1 0 -14 0 M20 20l-4 -4';
const KEYS = {
  c1: ['taco', 'comida', 'cena', 'desayuno', 'almuerzo', 'restaurante', 'café', 'cafe', 'pizza', 'hamburguesa', 'burger', 'sushi', 'antojo', 'torta', 'helado', 'refresco'],
  c2: ['gasolina', 'uber', 'didi', 'camión', 'camion', 'taxi', 'pasaje', 'estacionamiento', 'caseta', 'metro', 'transporte'],
  c3: ['súper', 'super', 'despensa', 'walmart', 'soriana', 'abarrotes', 'mandado', 'costco', 'compra', 'chedraui', 'oxxo'],
  c4: ['cine', 'netflix', 'spotify', 'juego', 'videojuego', 'steam', 'concierto', 'fiesta', 'boliche', 'disney', 'hbo'],
  c5: ['luz', 'agua', 'internet', 'teléfono', 'telefono', 'renta', 'cfe', 'telcel', 'gas'],
  c6: ['farmacia', 'medicina', 'doctor', 'dentista', 'consulta', 'hospital', 'lentes', 'análisis', 'analisis']
};
const ic = (d, sz = 18, col = 'currentColor', sw = 2) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const chevL = '<svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2L2 8l6 6"/></svg>';
const chevR = '<svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg>';
const plusI = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const onColor = (h) => { const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16); return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#000' : '#fff'; };
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayStr = () => (window.__TODAY || iso(new Date()));
const dim = (y, m) => new Date(y, m, 0).getDate();
const firstWord = (t) => (t || '').trim().toLowerCase().split(/[\s,.]+/)[0] || '';

/* ============ periodos (quincenas) ============ */
const pkey = (date) => date.slice(0, 7) + '-' + (+date.slice(8, 10) <= 15 ? 'a' : 'b');
const pp = (k) => ({ y: +k.slice(0, 4), m: +k.slice(5, 7), h: k[8] });
const pstart = (k) => (pp(k).h === 'a' ? 1 : 16);
const pend = (k) => { const p = pp(k); return p.h === 'a' ? 15 : dim(p.y, p.m); };
const plabel = (k) => pstart(k) + '–' + pend(k) + ' ' + MS[pp(k).m - 1];
const pnext = (k) => { const p = pp(k); if (p.h === 'a') return p.y + '-' + pad(p.m) + '-b'; return p.m === 12 ? (p.y + 1) + '-01-a' : p.y + '-' + pad(p.m + 1) + '-a'; };
const pprev = (k) => { const p = pp(k); if (p.h === 'b') return p.y + '-' + pad(p.m) + '-a'; return p.m === 1 ? (p.y - 1) + '-12-b' : p.y + '-' + pad(p.m - 1) + '-b'; };
const curP = () => pkey(todayStr());
function dayLabel(date) {
  const t = todayStr();
  if (date === t) return 'Hoy';
  const y = new Date(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10) - 1);
  if (date === iso(y)) return 'Ayer';
  return +date.slice(8, 10) + ' ' + MS[+date.slice(5, 7) - 1] + (date.slice(0, 4) !== t.slice(0, 4) ? ' ' + date.slice(0, 4) : '');
}
function dueInfo(day) {
  const t = todayStr(), ty = +t.slice(0, 4), tm = +t.slice(5, 7), td = +t.slice(8, 10);
  let y = ty, m = tm, d = Math.min(day, dim(y, m));
  if (d < td) { m++; if (m > 12) { m = 1; y++; } d = Math.min(day, dim(y, m)); }
  const days = Math.round((new Date(y, m - 1, d) - new Date(ty, tm - 1, td)) / 86400000);
  return 'el ' + d + ' ' + MS[m - 1] + ' · ' + (days === 0 ? 'hoy' : days === 1 ? 'mañana' : 'en ' + days + ' días');
}

/* ============ estado y almacenamiento ============ */
let S;
const UI = { tab: 0, catId: null, per: null, sheet: null, q: '', hMode: 'm', hY: 0, hM: 0, locked: false, lockMode: 'unlock', lockIn: '', lockTmp: '', toast: '', fx: true, detectAuto: false };
const defState = () => ({
  v: 1,
  settings: { name: '', accent: '', theme: 'auto', priv: false, pinOn: false, pinHash: '', catCarry: false, lastBackup: 0, created: Date.now(), welcomed: false },
  cats: [
    { id: 'c1', name: 'Comida', color: '#FF9500', icon: 'food', limit: 0 },
    { id: 'c2', name: 'Transporte', color: '#007AFF', icon: 'bus', limit: 0 },
    { id: 'c3', name: 'Súper', color: '#34C759', icon: 'bag', limit: 0 },
    { id: 'c4', name: 'Ocio', color: '#AF52DE', icon: 'zzz', limit: 0 },
    { id: 'c5', name: 'Servicios', color: '#8E8E93', icon: 'wifi', limit: 0 },
    { id: 'c6', name: 'Salud', color: '#FF3B30', icon: 'heart', limit: 0 }
  ],
  movs: [], learned: {}, fixed: [], goals: [], debts: []
});
function migrate(o) {
  const d = defState();
  const s = Object.assign({}, d, o || {});
  s.settings = Object.assign({}, d.settings, (o && o.settings) || {});
  ['cats', 'movs', 'fixed', 'goals', 'debts'].forEach((k) => { if (!Array.isArray(s[k])) s[k] = d[k]; });
  if (!s.learned || typeof s.learned !== 'object') s.learned = {};
  s.debts.forEach((x) => { if (!Array.isArray(x.msi)) x.msi = []; });
  return s;
}
const Store = {
  db: null,
  open() {
    return new Promise((res) => {
      try {
        const r = indexedDB.open('finanzapp', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => { Store.db = r.result; res(); };
        r.onerror = () => res();
      } catch (e) { res(); }
    });
  },
  get(k) {
    return new Promise((res) => {
      if (!Store.db) { try { res(JSON.parse(localStorage.getItem('fa_' + k))); } catch (e) { res(null); } return; }
      const q = Store.db.transaction('kv').objectStore('kv').get(k);
      q.onsuccess = () => res(q.result == null ? null : q.result); q.onerror = () => res(null);
    });
  },
  set(k, v) {
    return new Promise((res) => {
      if (!Store.db) { try { localStorage.setItem('fa_' + k, JSON.stringify(v)); } catch (e) { /* lleno */ } res(); return; }
      const tx = Store.db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(); tx.onerror = () => res();
    });
  }
};
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(() => Store.set('state', JSON.parse(JSON.stringify(S))), 120); }
function saveNow() { clearTimeout(saveT); return Store.set('state', JSON.parse(JSON.stringify(S))); }

/* ============ cálculos ============ */
const fmt = (n) => (S && S.settings.priv) ? '$•••••' : (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const live = () => S.movs.filter((m) => !m.defer);
const catOf = (id) => S.cats.find((c) => c.id === id) || { id: null, name: 'Sin categoría', color: '#8E8E93', icon: 'tag' };
const debtOf = (id) => S.debts.find((x) => x.id === id);
function periodsList() {
  const cur = curP(); let first = cur;
  S.movs.forEach((m) => { const k = pkey(m.date); if (k < first) first = k; });
  const out = []; let k = first, n = 0;
  while (k <= cur && n++ < 3000) { out.push(k); k = pnext(k); }
  return out;
}
function calcP(k) {
  const ms = live(); let total = 0, income = 0, carry = 0;
  ms.forEach((m) => { const mk = pkey(m.date); if (mk === k) { if (m.type === 'g') total += m.amt; else income += m.amt; } else if (mk < k) carry += m.type === 'i' ? m.amt : -m.amt; });
  return { total, income, carry, avail: carry + income, rem: carry + income - total };
}
const spentCat = (id, k) => live().reduce((a, m) => a + (m.type === 'g' && m.cat === id && pkey(m.date) === k ? m.amt : 0), 0);
function effLim(c, k) {
  if (!c.limit) return 0;
  if (!S.settings.catCarry) return c.limit;
  let lim = c.limit;
  const list = periodsList().filter((x) => x < k);
  list.forEach((pk) => { lim = c.limit + Math.max(0, lim - spentCat(c.id, pk)); });
  return lim;
}
const fxFor = (k) => S.fixed.filter((f) => (pp(k).h === 'a' ? f.day <= 15 : f.day >= 16)).sort((a, b) => a.day - b.day);
const fxPending = (k) => fxFor(k).filter((f) => !f.paid.includes(k)).reduce((a, f) => a + f.amt, 0);
function detect(note) {
  const t = (note || '').toLowerCase(), words = t.split(/[\s,.]+/).filter(Boolean);
  for (const w of words) { if (S.learned[w] && S.cats.some((c) => c.id === S.learned[w])) return S.learned[w]; }
  for (const c of S.cats) { if (c.name.length >= 3 && t.includes(c.name.toLowerCase())) return c.id; }
  for (const c of S.cats) { const k = KEYS[c.id]; if (k && k.some((w) => t.includes(w))) return c.id; }
  return null;
}

/* ============ acciones ============ */
function toast(t) { UI.toast = t; const el = $('#toast'); if (el) { el.textContent = t; el.hidden = false; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } clearTimeout(toast.t); toast.t = setTimeout(() => { UI.toast = ''; const e2 = $('#toast'); if (e2) e2.hidden = true; }, 2200); }
function saveMov(sh) {
  const amt = parseFloat(sh.amt); if (!(amt > 0)) return false;
  const g = sh.type === 'g', date = sh.date || todayStr(), nm = (sh.note || '').trim() || (g ? 'Gasto' : 'Ingreso'), note = nm.charAt(0).toUpperCase() + nm.slice(1), w = firstWord(sh.note);
  if (sh.editId) {
    const old = S.movs.find((x) => x.id === sh.editId); if (!old) return false;
    if (g && sh.cat && w && old.cat !== sh.cat) S.learned[w] = sh.cat;
    if (old.card && old.type === 'g' && g) { const c = debtOf(old.card); if (c) c.balance = Math.max(0, c.balance + amt - old.amt); }
    Object.assign(old, { note, amt, type: sh.type, cat: g ? sh.cat : null, date });
    if (!g) { delete old.card; delete old.defer; }
    toast('Movimiento actualizado'); return true;
  }
  const m = { id: uid(), t: Date.now(), date, cat: g ? sh.cat : null, note, amt, type: sh.type };
  const card = g && sh.card ? debtOf(sh.card) : null;
  if (card) { m.card = card.id; m.defer = card.mode === 'pay'; card.balance += amt; }
  if (g && sh.cat && w && !sh.auto) S.learned[w] = sh.cat;
  S.movs.push(m); UI.per = pkey(date); return true;
}
function delMov(id) {
  const m = S.movs.find((x) => x.id === id); if (!m) return;
  if (m.card && m.type === 'g') { const c = debtOf(m.card); if (c) c.balance = Math.max(0, c.balance - m.amt); }
  if (m.fixedId) { const f = S.fixed.find((x) => x.id === m.fixedId); if (f) f.paid = f.paid.filter((k) => k !== pkey(m.date)); }
  if (m.goalId) { const g = S.goals.find((x) => x.id === m.goalId); if (g) g.saved = Math.max(0, g.saved - m.amt); }
  S.movs = S.movs.filter((x) => x.id !== id); toast('Movimiento borrado');
}
function payFixed(id) {
  const f = S.fixed.find((x) => x.id === id), k = UI.per; if (!f || f.paid.includes(k)) return;
  const p = pp(k), date = k === curP() ? todayStr() : p.y + '-' + pad(p.m) + '-' + pad(Math.min(f.day, dim(p.y, p.m)));
  S.movs.push({ id: uid(), t: Date.now(), date, cat: f.cat, note: f.name, amt: f.amt, type: 'g', fixedId: f.id });
  f.paid.push(k); toast(f.name + ' pagado');
}
function payDebt(id, amt) {
  const d = debtOf(id); if (!d || !(amt > 0)) return false;
  const pay = Math.min(amt, d.balance);
  if (!(d.type === 'card' && d.mode === 'buy')) S.movs.push({ id: uid(), t: Date.now(), date: todayStr(), cat: null, note: 'Pago ' + d.name, amt: pay, type: 'g', debtId: d.id });
  d.balance -= pay; toast('Pago registrado'); return true;
}
function saveCat(sh) {
  if (!sh.name.trim()) return false; const lim = parseInt(sh.limit, 10) || 0;
  if (sh.id) Object.assign(S.cats.find((c) => c.id === sh.id), { name: sh.name.trim(), color: sh.color, icon: sh.icon, limit: lim });
  else S.cats.push({ id: 'c' + uid(), name: sh.name.trim(), color: sh.color, icon: sh.icon, limit: lim });
  return true;
}
function delCat(id) { S.cats = S.cats.filter((c) => c.id !== id); S.movs.forEach((m) => { if (m.cat === id) m.cat = null; }); S.fixed.forEach((f) => { if (f.cat === id) f.cat = null; }); if (UI.catId === id) UI.catId = null; }
function saveFixed(sh) {
  const amt = parseFloat(sh.amt), day = Math.min(31, Math.max(1, parseInt(sh.day, 10) || 0));
  if (!sh.name.trim() || !(amt > 0) || !sh.day) return false;
  const it = { name: sh.name.trim(), amt, day, cat: sh.cat };
  if (sh.id) Object.assign(S.fixed.find((x) => x.id === sh.id), it); else S.fixed.push(Object.assign({ id: uid(), paid: [] }, it));
  toast('Gasto fijo guardado'); return true;
}
function saveDebt(sh) {
  const num = (x) => parseFloat(x) || 0, card = sh.type === 'card';
  if (!sh.name.trim() || sh.balance === '') return false;
  const o = { name: sh.name.trim(), type: sh.type, color: sh.color, balance: num(sh.balance), rate: num(sh.rate), min: num(sh.min), due: Math.min(31, Math.max(1, parseInt(sh.due, 10) || 1)), mode: card ? sh.mode : 'pay', msi: card ? sh.msi : [] };
  if (card) { o.limit = num(sh.limit); o.cut = Math.min(31, Math.max(1, parseInt(sh.cut, 10) || 1)); } else { o.orig = num(sh.orig) || num(sh.balance); }
  if (sh.id) Object.assign(debtOf(sh.id), o); else S.debts.push(Object.assign({ id: uid() }, o));
  toast(card ? 'Tarjeta guardada' : 'Préstamo guardado'); return true;
}
function saveGoal(sh) {
  const target = parseFloat(sh.target), saved = parseFloat(sh.saved) || 0;
  if (!sh.name.trim() || !(target > 0) || !sh.date) return false;
  const it = { name: sh.name.trim(), target, saved, date: sh.date, color: sh.color };
  if (sh.id) Object.assign(S.goals.find((g) => g.id === sh.id), it); else S.goals.push(Object.assign({ id: uid() }, it));
  toast('Meta guardada'); return true;
}
function addToGoal(id, amt) {
  const g = S.goals.find((x) => x.id === id); if (!g || !(amt > 0)) return false;
  g.saved += amt; S.movs.push({ id: uid(), t: Date.now(), date: todayStr(), cat: null, note: 'Ahorro: ' + g.name, amt, type: 'g', goalId: g.id }); toast('Abono registrado'); return true;
}
async function sha(t) {
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('finanzapp:' + t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return 'p:' + t; }
}
