'use strict';
/* ============ arranque y eventos ============ */
const NAMES = ['Inicio', 'Registro', 'Presupuesto', 'Historial', 'Metas'];
function buildNav() {
  $('#nav').innerHTML = '<div class="hl"></div>' + NAMES.map((n, i) => '<button ' + A('tab', { i }) + ' aria-label="' + n + '"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + NAVSVG[i] + '</svg><span>' + n + '</span></button>').join('');
}
const todayPlus = (days) => { const d = new Date(todayStr() + 'T00:00:00'); d.setDate(d.getDate() + days); return iso(d); };
const strs = (o, keys) => { const r = {}; keys.forEach((k) => { r[k] = o[k] ? String(o[k]) : ''; }); return r; };

function newMov(type, cat, locked) {
  return { kind: 'add', type, amt: '', note: '', date: todayStr(), cat: type === 'g' ? (cat || (S.cats[0] && S.cats[0].id) || null) : null, auto: false, manual: !!cat, card: '', editId: null, locked: !!locked };
}
function openDebtSheet(d) {
  if (!d) return { kind: 'debt', id: null, type: 'card', name: '', color: COLORS[1], balance: '', limit: '', orig: '', cut: '', due: '', rate: '', min: '', mode: 'buy', msi: [], nm: '', nt: '', nmo: '' };
  return Object.assign({ kind: 'debt', id: d.id, type: d.type, name: d.name, color: d.color, mode: d.mode || 'buy', msi: d.msi.map((q) => Object.assign({}, q)), nm: '', nt: '', nmo: '', balance: String(d.balance) }, strs(d, ['limit', 'orig', 'cut', 'due', 'rate', 'min']));
}
function commit(fx, keep) { save(); render(fx, keep); }

const ACT = {
  tab(d) { UI.tab = +d.i; UI.catId = null; render(true); },
  perPrev() { const l = periodsList(), i = l.indexOf(UI.per); if (i > 0) { UI.per = l[i - 1]; render(true, true); } },
  perNext() { const l = periodsList(), i = l.indexOf(UI.per); if (i >= 0 && i < l.length - 1) { UI.per = l[i + 1]; render(true, true); } },
  openSettings() { openSheet({ kind: 'settings', wipe: false }); },
  togglePriv() { S.settings.priv = !S.settings.priv; commit(false, true); },
  addMov() { openSheet(newMov('g')); },
  addInc() { openSheet(newMov('i')); },
  addToCat(d) { openSheet(newMov('g', d.id, true)); },
  editMov(d) {
    const m = S.movs.find((x) => x.id === d.id); if (!m) return;
    openSheet({ kind: 'add', type: m.type, amt: String(m.amt), note: m.note, date: m.date, cat: m.cat, auto: false, manual: false, card: m.card || '', editId: m.id, locked: false });
  },
  openCat(d) { UI.catId = d.id; render(true); },
  back() { UI.catId = null; render(true); },
  newCat() { openSheet({ kind: 'cat', id: null, name: '', color: COLORS[(S.cats.length) % COLORS.length], icon: 'tag', limit: '' }); },
  editCat(d) { const c = S.cats.find((x) => x.id === d.id); if (c) openSheet({ kind: 'cat', id: c.id, name: c.name, color: c.color, icon: c.icon, limit: c.limit ? String(c.limit) : '' }); },
  newFixed() { openSheet({ kind: 'fixed', id: null, name: '', amt: '', day: '', cat: S.cats[0] ? S.cats[0].id : null }); },
  editFixed(d) { const f = S.fixed.find((x) => x.id === d.id); if (f) openSheet({ kind: 'fixed', id: f.id, name: f.name, amt: String(f.amt), day: String(f.day), cat: f.cat }); },
  payFixed(d) { payFixed(d.id); commit(false, true); },
  newGoal() { openSheet({ kind: 'goal', id: null, name: '', target: '', saved: '', date: todayPlus(180), color: COLORS[2] }); },
  editGoal(d) { const g = S.goals.find((x) => x.id === d.id); if (g) openSheet({ kind: 'goal', id: g.id, name: g.name, target: String(g.target), saved: g.saved ? String(g.saved) : '', date: g.date, color: g.color }); },
  goalAdd(d) { openSheet({ kind: 'goalAdd', id: d.id, amt: '' }); },
  newDebt() { openSheet(openDebtSheet(null)); },
  editDebt(d) { const x = debtOf(d.id); if (x) openSheet(openDebtSheet(x)); },
  payDebt(d) { openSheet({ kind: 'pay', id: d.id, amt: '' }); },
  hMode(d) { UI.hMode = d.v; render(true, true); },
  hPrev() { stepH(-1); },
  hNext() { stepH(1); },
  hPick(d) { UI.hY = +d.y; UI.hM = +d.m; UI.hMode = 'm'; render(true, true); },
  closeSheet() { closeSheet(); },
  /* hojas */
  shSet(d) {
    const sh = UI.sheet; if (!sh) return; sh.del = false;
    sh[d.k] = d.v;
    if (sh.kind === 'add' && d.k === 'type' && d.v === 'g' && !sh.cat) sh.cat = S.cats[0] ? S.cats[0].id : null;
    renderSheet(); updateSave();
  },
  shCat(d) { const sh = UI.sheet; sh.cat = d.id; sh.manual = true; sh.auto = false; renderSheet(); },
  shCard(d) { UI.sheet.card = d.id; renderSheet(); },
  msiAdd() {
    const sh = UI.sheet, total = parseFloat(sh.nt), months = parseInt(sh.nmo, 10);
    if (!sh.nm.trim() || !(total > 0) || !(months > 0)) { toast('Llena compra, total y meses'); return; }
    sh.msi.push({ id: uid(), name: sh.nm.trim(), total, months, paid: 0 }); sh.nm = sh.nt = sh.nmo = ''; renderSheet();
  },
  msiDel(d) { UI.sheet.msi = UI.sheet.msi.filter((q) => q.id !== d.id); renderSheet(); },
  payChip(d) { UI.sheet.amt = String(Math.round(+d.amt * 100) / 100); renderSheet(); updateSave(); },
  shSave() {
    const sh = UI.sheet; if (!sh || !VALID[sh.kind](sh)) return;
    let ok = true;
    if (sh.kind === 'add') { if (!sh.editId) sh.auto = !sh.manual; ok = saveMov(sh); }
    else if (sh.kind === 'cat') ok = saveCat(sh);
    else if (sh.kind === 'fixed') ok = saveFixed(sh);
    else if (sh.kind === 'debt') ok = saveDebt(sh);
    else if (sh.kind === 'pay') ok = payDebt(sh.id, parseFloat(sh.amt));
    else if (sh.kind === 'goal') ok = saveGoal(sh);
    else if (sh.kind === 'goalAdd') ok = addToGoal(sh.id, parseFloat(sh.amt));
    else if (sh.kind === 'welcome') {
      S.settings.name = sh.name.trim(); S.settings.welcomed = true;
      const inc = parseFloat(sh.income);
      if (inc > 0) S.movs.push({ id: uid(), t: Date.now(), date: todayStr(), cat: null, note: 'Quincena', amt: inc, type: 'i' });
    }
    if (ok === false) return;
    closeSheet(); commit(true, true);
  },
  shDel() {
    const sh = UI.sheet; if (!sh) return;
    if (!sh.del) { sh.del = true; renderSheet(); return; }
    if (sh.kind === 'add') delMov(sh.editId);
    else if (sh.kind === 'cat') delCat(sh.id);
    else if (sh.kind === 'fixed') S.fixed = S.fixed.filter((x) => x.id !== sh.id);
    else if (sh.kind === 'debt') S.debts = S.debts.filter((x) => x.id !== sh.id);
    else if (sh.kind === 'goal') S.goals = S.goals.filter((x) => x.id !== sh.id);
    closeSheet(); commit(false, true);
  },
  /* ajustes */
  setAccent(d) { S.settings.accent = d.v; commit(false, true); renderSheet(); },
  setTheme(d) { S.settings.theme = d.v; commit(false, true); renderSheet(); },
  tgPriv() { S.settings.priv = !S.settings.priv; commit(false, true); renderSheet(); },
  tgCarry() { S.settings.catCarry = !S.settings.catCarry; commit(false, true); renderSheet(); },
  tgPin() {
    if (S.settings.pinOn) { S.settings.pinOn = false; S.settings.pinHash = ''; save(); renderSheet(); toast('PIN desactivado'); return; }
    UI.lockMode = 'set1'; UI.lockIn = ''; UI.lockTmp = ''; renderLock();
  },
  lockNow() { closeSheet(); UI.locked = true; UI.lockMode = 'unlock'; UI.lockIn = ''; renderLock(); },
  lockKey(d) { lockKey(d.k); },
  lockCancel() { UI.lockMode = 'unlock'; UI.lockIn = ''; UI.lockTmp = ''; renderLock(); },
  exportBackup() { exportBackup(); },
  importBackup() { importBackup(); },
  wipe() {
    const sh = UI.sheet; if (!sh) return;
    if (!sh.wipe) { sh.wipe = true; renderSheet(); return; }
    S = defState(); UI.per = curP(); UI.tab = 0; UI.catId = null; closeSheet(); save(); render(true); renderLock(); setTimeout(showWelcome, 300);
  }
};
function stepH(dir) {
  const bd = hBounds(), yr = UI.hMode === 'y';
  if (yr) { const y = UI.hY + dir; if (y < +bd.min.slice(0, 4) || y > +bd.max.slice(0, 4)) return; UI.hY = y; }
  else { let y = UI.hY, m = UI.hM + dir; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } const c = y + '-' + pad(m); if (c < bd.min || c > bd.max) return; UI.hY = y; UI.hM = m; }
  render(true, true);
}

/* ---- respaldo ---- */
async function exportBackup() {
  const name = 'finanzapp-respaldo-' + todayStr() + '.json', data = JSON.stringify({ app: 'finanzapp', exported: new Date().toISOString(), data: S }, null, 1);
  const file = new File([data], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'Respaldo FinanzApp' });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
  } catch (e) { if (e && e.name === 'AbortError') return; toast('No se pudo exportar'); return; }
  S.settings.lastBackup = Date.now(); commit(false, true); renderSheet(); toast('Respaldo listo');
}
function importBackup() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    try {
      const o = JSON.parse(await f.text()), d = o && o.data ? o.data : o;
      if (!d || !Array.isArray(d.cats) || !Array.isArray(d.movs)) throw new Error('formato');
      if (!confirm('Esto reemplaza todos tus datos actuales con el respaldo (' + d.movs.length + ' movimientos). ¿Continuar?')) return;
      S = migrate(d); S.settings.welcomed = true; UI.per = curP(); UI.catId = null; closeSheet(); await saveNow(); render(true); toast('Respaldo importado');
    } catch (e) { toast('Ese archivo no es un respaldo válido'); }
  };
  inp.click();
}

/* ---- entradas de texto ---- */
const CLEAN = {
  num: (v) => { v = v.replace(/,/g, '.').replace(/[^\d.]/g, ''); const i = v.indexOf('.'); return i < 0 ? v.slice(0, 9) : (v.slice(0, i + 1) + v.slice(i + 1).replace(/\./g, '').slice(0, 2)).slice(0, 12); },
  int: (v) => v.replace(/\D/g, '').slice(0, 9),
  int2: (v) => v.replace(/\D/g, '').slice(0, 2)
};
function onInput(el) {
  const k = el.dataset.in, f = el.dataset.f;
  let v = el.value;
  if (f && CLEAN[f]) { const c = CLEAN[f](v); if (c !== v) { el.value = c; } v = c; }
  if (k === 'q') { UI.q = v; const l = $('#movlist'); if (l) l.innerHTML = movList(); return; }
  if (k === 'sname') { S.settings.name = v; save(); return; }
  const sh = UI.sheet; if (!sh) return;
  sh[k] = v; sh.del = false;
  if (sh.kind === 'add' && k === 'note' && sh.type === 'g' && !sh.locked && !sh.manual) {
    const c = detect(v);
    if (c && c !== sh.cat) { sh.cat = c; sh.auto = true; const ch = $('#chips'); if (ch) ch.innerHTML = chipsHtml(sh); }
    else if (!c && sh.auto) { sh.auto = false; const ch = $('#chips'); if (ch) ch.innerHTML = chipsHtml(sh); }
  }
  if (sh.kind === 'fixed' && k === 'day') { const h = $('#fxhint'); if (h) h.textContent = fxHint(sh); }
  updateSave();
}

/* ---- arranque ---- */
function showWelcome() { if (!S.settings.welcomed && !UI.sheet) openSheet({ kind: 'welcome', name: '', income: '' }); }
let hiddenAt = 0;
async function init() {
  await Store.open();
  S = migrate(await Store.get('state'));
  UI.per = curP(); buildNav(); applyTheme();
  if (S.settings.pinOn && S.settings.pinHash) { UI.locked = true; }
  render(true); renderLock(); showWelcome();
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const fn = ACT[t.dataset.act]; if (fn) fn(t.dataset);
  });
  document.addEventListener('input', (e) => { if (e.target.dataset && e.target.dataset.in) onInput(e.target); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); saveNow(); return; }
    if (S.settings.pinOn && hiddenAt && Date.now() - hiddenAt > 60000) { UI.locked = true; UI.lockMode = 'unlock'; UI.lockIn = ''; renderLock(); }
    if (curP() !== UI.per && !UI.sheet && hiddenAt && Date.now() - hiddenAt > 3600000) { UI.per = curP(); render(true); }
  });
  window.addEventListener('pagehide', saveNow);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
init();
