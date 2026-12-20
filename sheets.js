'use strict';
/* ============ hojas (formularios) ============ */
const fld = (label, key, val, o = {}) => '<div class="field' + (o.r ? ' r' : '') + '">' + (label ? '<span>' + label + '</span>' : '') + '<input id="i-' + key + '" data-in="' + key + '"' + (o.f ? ' data-f="' + o.f + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.type ? ' type="' + o.type + '"' : '') + ' placeholder="' + esc(o.ph || '') + '" value="' + esc(val) + '" autocomplete="off"></div>';
const seg = (items, cur, act, k) => '<div class="seg">' + items.map(([v, l]) => '<button class="' + (cur === v ? 'on' : '') + '" ' + A(act, { k, v }) + '>' + l + '</button>').join('') + '</div>';
const chipB = (name, color, d, sel, act, data) => '<button class="chip" style="border-color:' + (sel ? color : 'transparent') + ';background:' + (sel ? color + '26' : 'var(--field)') + '" ' + A(act, data) + '><span class="d" style="background:' + color + '">' + ic(d, 14, onColor(color), 2.2) + '</span>' + esc(name) + '</button>';
const swB = (list, cur, act, k) => '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">' + list.map((c) => '<button class="sw" aria-label="Color" style="background:' + c + ';border-color:' + (cur === c ? 'var(--label)' : 'transparent') + '" ' + A(act, { k, v: c }) + '></button>').join('') + '</div>';
const lab = (t) => '<div class="small" style="margin:6px 2px 8px;text-transform:uppercase">' + t + '</div>';
const VALID = {
  add: (s) => parseFloat(s.amt) > 0, cat: (s) => !!s.name.trim(), fixed: (s) => !!(s.name.trim() && parseFloat(s.amt) > 0 && s.day),
  debt: (s) => !!(s.name.trim() && s.balance !== ''), pay: (s) => parseFloat(s.amt) > 0, goal: (s) => !!(s.name.trim() && parseFloat(s.target) > 0 && s.date),
  goalAdd: (s) => parseFloat(s.amt) > 0, welcome: () => true, settings: () => true
};
const saveBtn = (sh, label) => '<button class="btn' + (VALID[sh.kind](sh) ? '' : ' dis') + '" id="saveBtn" ' + A('shSave') + '>' + label + '</button>';
const delBtn = (sh, label) => '<button class="btn del" ' + A('shDel') + '>' + (sh.del ? 'Toca otra vez para borrar' : label) + '</button>';
const frame = (inner, o = {}) => '<button class="bd" ' + (o.lock ? '' : A('closeSheet')) + ' aria-label="Cerrar"></button><div class="sh ' + (o.cls || '') + '" role="dialog"><div class="grab"></div>' + inner + '</div>';
const SH = {};

function chipsHtml(sh) {
  return '<div class="small" style="display:flex;justify-content:space-between;margin:0 2px 8px;text-transform:uppercase"><span>Categoría</span>' + (sh.auto ? '<span class="pop" style="color:var(--blue);text-transform:none;font-weight:600">Detectada automáticamente</span>' : '') + '</div><div class="chips">' + S.cats.map((c) => chipB(c.name, c.color, ICONS[c.icon] || ICONS.tag, sh.cat === c.id, 'shCat', { id: c.id })).join('') + '</div>';
}
SH.add = (sh) => {
  const g = sh.type === 'g', edit = !!sh.editId; let h = '';
  if (edit) h += '<div class="small" style="text-align:center;font-weight:600;margin:-6px 0 12px">Editar movimiento</div>';
  h += seg([['g', 'Gasto'], ['i', 'Ingreso']], sh.type, 'shSet', 'type');
  h += '<div class="big"><span>$</span><input id="i-amt" data-in="amt" data-f="num" inputmode="decimal" placeholder="0" value="' + esc(sh.amt) + '" autocomplete="off"></div>';
  h += '<div style="margin-top:6px">' + fld('', 'note', sh.note, { ph: '¿En qué fue? Ej. tacos, uber, luz' }) + fld('Fecha', 'date', sh.date, { type: 'date', r: true }) + '</div>';
  if (g && !sh.locked) h += '<div id="chips">' + chipsHtml(sh) + '</div>';
  if (g && sh.locked) h += '<div class="small" style="font-size:15px;margin:0 2px 6px">Gasto en ' + esc(catOf(sh.cat).name) + '</div>';
  if (g && !edit && S.debts.some((x) => x.type === 'card')) h += lab('Pagar con') + '<div class="chips">' + chipB('Efectivo / débito', '#8E8E93', ICONS.cash, !sh.card, 'shCard', { id: '' }) + S.debts.filter((x) => x.type === 'card').map((x) => chipB(x.name, x.color, CARD_D, sh.card === x.id, 'shCard', { id: x.id })).join('') + '</div>';
  h += saveBtn(sh, edit ? 'Guardar cambios' : 'Guardar');
  if (edit) h += delBtn(sh, 'Borrar movimiento');
  return frame(h);
};
SH.cat = (sh) => {
  const d = ICONS[sh.icon] || ICONS.tag;
  let h = '<h2 class="shtitle">' + (sh.id ? 'Editar categoría' : 'Nueva categoría') + '</h2>';
  h += '<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px"><div style="width:48px;height:48px;border-radius:15px;background:' + sh.color + ';display:flex;align-items:center;justify-content:center;flex:none">' + ic(d, 26, onColor(sh.color)) + '</div><div class="field" style="flex:1;margin:0;height:48px"><input id="i-name" data-in="name" placeholder="Nombre" value="' + esc(sh.name) + '" autocomplete="off"></div></div>';
  h += swB(COLORS, sh.color, 'shSet', 'color');
  h += '<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-bottom:14px">' + PICK.map((k) => '<button aria-label="Ícono" ' + A('shSet', { k: 'icon', v: k }) + ' style="height:46px;border-radius:14px;border:0;background:' + (sh.icon === k ? sh.color : 'var(--field)') + ';color:' + (sh.icon === k ? onColor(sh.color) : 'var(--label)') + ';display:flex;align-items:center;justify-content:center;padding:0">' + ic(ICONS[k], 22) + '</button>').join('') + '</div>';
  h += fld('Límite por quincena $', 'limit', sh.limit, { f: 'int', mode: 'numeric', ph: 'Opcional', r: true });
  h += saveBtn(sh, 'Guardar categoría');
  if (sh.id) h += delBtn(sh, 'Borrar categoría');
  return frame(h);
};
SH.fixed = (sh) => {
  let h = '<h2 class="shtitle">' + (sh.id ? 'Editar gasto fijo' : 'Nuevo gasto fijo') + '</h2>';
  h += fld('', 'name', sh.name, { ph: 'Nombre (renta, internet…)' });
  h += '<div style="display:flex;gap:10px"><div style="flex:1">' + fld('$', 'amt', sh.amt, { f: 'num', mode: 'decimal', ph: 'Monto' }) + '</div><div style="flex:1">' + fld('Día', 'day', sh.day, { f: 'int2', mode: 'numeric', ph: '1–31' }) + '</div></div>';
  h += lab('Categoría') + '<div class="chips">' + S.cats.map((c) => chipB(c.name, c.color, ICONS[c.icon] || ICONS.tag, sh.cat === c.id, 'shSet', { k: 'cat', v: c.id })).join('') + '</div>';
  h += '<div class="small" id="fxhint" style="margin:6px 2px 0">' + fxHint(sh) + '</div>';
  h += saveBtn(sh, 'Guardar gasto fijo');
  if (sh.id) h += delBtn(sh, 'Borrar gasto fijo');
  return frame(h);
};
const fxHint = (sh) => sh.day ? 'Cae en la quincena ' + (parseInt(sh.day, 10) <= 15 ? '1–15' : '16–fin de mes') + ' y se repite cada una.' : 'Escribe el día del mes en que se paga.';
SH.debt = (sh) => {
  const card = sh.type === 'card';
  let h = '<h2 class="shtitle">' + (sh.id ? (card ? 'Editar tarjeta' : 'Editar préstamo') : 'Nueva deuda') + '</h2>';
  h += seg([['card', 'Tarjeta'], ['loan', 'Préstamo']], sh.type, 'shSet', 'type');
  h += '<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px"><div style="width:48px;height:48px;border-radius:15px;background:' + sh.color + ';display:flex;align-items:center;justify-content:center;flex:none">' + ic(card ? CARD_D : ICONS.cash, 26, onColor(sh.color)) + '</div><div class="field" style="flex:1;margin:0;height:48px"><input id="i-name" data-in="name" placeholder="Nombre (BBVA, Nu, Coppel…)" value="' + esc(sh.name) + '" autocomplete="off"></div></div>';
  h += swB(COLORS, sh.color, 'shSet', 'color');
  h += fld('Saldo actual', 'balance', sh.balance, { f: 'num', mode: 'decimal', ph: '0', r: true });
  h += card ? fld('Límite de crédito', 'limit', sh.limit, { f: 'num', mode: 'decimal', ph: '0', r: true }) : fld('Monto original', 'orig', sh.orig, { f: 'num', mode: 'decimal', ph: 'Igual al saldo', r: true });
  if (card) h += fld('Día de corte', 'cut', sh.cut, { f: 'int2', mode: 'numeric', ph: '1–31', r: true });
  h += fld('Día de pago', 'due', sh.due, { f: 'int2', mode: 'numeric', ph: '1–31', r: true });
  h += fld('Interés anual %', 'rate', sh.rate, { f: 'num', mode: 'decimal', ph: '0', r: true });
  h += fld('Pago mínimo', 'min', sh.min, { f: 'num', mode: 'decimal', ph: '0', r: true });
  if (card) {
    h += lab('Las compras con esta tarjeta se descuentan') + seg([['buy', 'Al comprar'], ['pay', 'Al pagar']], sh.mode, 'shSet', 'mode');
    h += '<div class="small" style="line-height:1.35;margin:0 2px 8px">' + (sh.mode === 'buy' ? 'Cada compra baja tu disponible y la categoría al momento. Pagar la tarjeta solo baja su saldo.' : 'Las compras suben el saldo, pero no tocan tu disponible hasta que registras el pago de la tarjeta.') + '</div>';
    h += lab('Meses sin intereses');
    h += sh.msi.map((q) => '<div style="display:flex;align-items:center;gap:10px;background:var(--field);border-radius:14px;padding:10px 14px;margin-bottom:8px"><div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:600;letter-spacing:-.2px">' + esc(q.name) + ' · ' + fmt(q.total) + ' a ' + q.months + ' meses</div><div class="small">' + fmt(q.total / q.months) + ' al mes · van ' + q.paid + ' de ' + q.months + '</div></div><button aria-label="Quitar" ' + A('msiDel', { id: q.id }) + ' style="width:32px;height:32px;border:0;border-radius:16px;background:none;color:var(--red);font-size:20px;padding:0">×</button></div>').join('');
    h += '<div style="display:flex;gap:8px"><div style="flex:2">' + fld('', 'nm', sh.nm, { ph: 'Compra' }) + '</div><div style="flex:2">' + fld('', 'nt', sh.nt, { f: 'num', mode: 'decimal', ph: 'Total $' }) + '</div><div style="flex:1.3">' + fld('', 'nmo', sh.nmo, { f: 'int2', mode: 'numeric', ph: 'Meses' }) + '</div></div>';
    h += '<button class="btn tint" style="margin-top:0;font-size:15px" ' + A('msiAdd') + '>Agregar compra a meses</button>';
  }
  h += saveBtn(sh, 'Guardar');
  if (sh.id) h += delBtn(sh, card ? 'Borrar tarjeta' : 'Borrar préstamo');
  return frame(h, { cls: '' });
};
SH.pay = (sh) => {
  const d = debtOf(sh.id) || { name: '', balance: 0, min: 0, type: 'loan', mode: 'pay' };
  let h = '<h2 class="shtitle" style="margin:0">Pago a ' + esc(d.name) + '</h2><div class="small" style="font-size:15px;margin:2px 0 8px">Saldo actual ' + fmt(d.balance) + '</div>';
  h += '<div class="big"><span>$</span><input id="i-amt" data-in="amt" data-f="num" inputmode="decimal" placeholder="0" value="' + esc(sh.amt) + '" autocomplete="off"></div>';
  h += '<div style="display:flex;gap:8px;margin:6px 0 12px"><button class="btn g s" style="width:auto;padding:0 14px;height:36px;font-size:15px;border-radius:18px" ' + A('payChip', { amt: Math.min(d.min, d.balance) }) + '>Mínimo ' + fmt(d.min) + '</button><button class="btn g s" style="width:auto;padding:0 14px;height:36px;font-size:15px;border-radius:18px" ' + A('payChip', { amt: d.balance }) + '>Todo ' + fmt(d.balance) + '</button></div>';
  h += '<div class="small" style="line-height:1.35">' + (d.type === 'card' && d.mode === 'buy' ? 'Baja el saldo de la tarjeta. No cambia tu disponible porque ya se descontó al comprar.' : 'Baja el saldo y se descuenta de tu disponible de esta quincena.') + '</div>';
  return frame(h + saveBtn(sh, 'Registrar pago'));
};
SH.goal = (sh) => {
  let h = '<h2 class="shtitle">' + (sh.id ? 'Editar meta' : 'Nueva meta') + '</h2>';
  h += fld('', 'name', sh.name, { ph: 'Nombre (viaje, fondo de emergencia…)' });
  h += fld('Meta $', 'target', sh.target, { f: 'num', mode: 'decimal', ph: '0', r: true }) + fld('Llevo ahorrado $', 'saved', sh.saved, { f: 'num', mode: 'decimal', ph: '0', r: true }) + fld('Fecha límite', 'date', sh.date, { type: 'date', r: true });
  h += swB(COLORS, sh.color, 'shSet', 'color');
  h += saveBtn(sh, 'Guardar meta');
  if (sh.id) h += delBtn(sh, 'Borrar meta');
  return frame(h);
};
SH.goalAdd = (sh) => {
  const g = S.goals.find((x) => x.id === sh.id) || { name: '', saved: 0, target: 0 };
  return frame('<h2 class="shtitle" style="margin:0">Abonar a ' + esc(g.name) + '</h2><div class="small" style="font-size:15px;margin:2px 0 8px">Llevas ' + fmt(g.saved) + ' de ' + fmt(g.target) + '</div><div class="big"><span>$</span><input id="i-amt" data-in="amt" data-f="num" inputmode="decimal" placeholder="0" value="' + esc(sh.amt) + '" autocomplete="off"></div><div class="small" style="line-height:1.35;margin-top:8px">Se registra como un gasto de ahorro y baja tu disponible de la quincena.</div>' + saveBtn(sh, 'Abonar'));
};
SH.welcome = (sh) => frame('<h2 class="shtitle" style="font-size:26px">Bienvenido a FinanzApp</h2><div class="small" style="font-size:15px;line-height:1.4;margin:-4px 0 14px">Tus datos se guardan solo en este iPhone. Cuéntame dos cosas para empezar (puedes saltarlas).</div>' + fld('', 'name', sh.name, { ph: 'Tu nombre' }) + fld('Cobro por quincena $', 'income', sh.income, { f: 'num', mode: 'decimal', ph: 'Opcional', r: true }) + '<button class="btn" id="saveBtn" ' + A('shSave') + '>Empezar</button>', { lock: true });

const tgRow = (on, act, label, sub) => '<div class="trow"><div style="flex:1;min-width:0"><div class="t1">' + label + '</div><div class="small">' + sub + '</div></div><button class="tg' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="' + label + '" ' + A(act) + '><i></i></button></div>';
SH.settings = (sh) => {
  const st = S.settings, ago = st.lastBackup ? 'Último respaldo: ' + (Math.floor((Date.now() - st.lastBackup) / 864e5) === 0 ? 'hoy' : 'hace ' + Math.floor((Date.now() - st.lastBackup) / 864e5) + ' días') : 'Aún no has respaldado';
  const sec = (t) => '<div class="lab" style="margin:18px 0 6px 16px">' + t + '</div>';
  let h = '<div style="display:flex;justify-content:space-between;align-items:center;margin:0 4px 14px"><h2 style="font-size:28px;font-weight:700;letter-spacing:-.6px">Ajustes</h2><button ' + A('closeSheet') + ' style="height:36px;padding:0 4px;border:0;background:none;color:var(--blue);font-size:17px;font-weight:600">Listo</button></div>';
  h += sec('Perfil') + '<div class="grp"><div class="field r" style="background:none;margin:0;height:52px;padding:0 16px"><span style="font-size:17px">Nombre</span><input id="i-sname" data-in="sname" value="' + esc(st.name) + '" placeholder="Tu nombre" autocomplete="off"></div></div>';
  h += '<div class="grp" style="padding:14px 16px"><div style="font-size:17px;letter-spacing:-.3px;margin-bottom:12px">Color de acento</div><div style="display:flex;gap:12px">' + ACCENTS.map((a) => '<button class="sw" aria-label="' + (a ? 'Color' : 'Azul') + '" style="background:' + (a || '#0A84FF') + ';border-color:' + (st.accent === a ? 'var(--label)' : 'transparent') + '" ' + A('setAccent', { v: a }) + '></button>').join('') + '</div><div style="font-size:17px;letter-spacing:-.3px;margin:16px 0 10px">Apariencia</div>' + seg([['auto', 'Auto'], ['light', 'Claro'], ['dark', 'Oscuro']], st.theme, 'setTheme', 't').replace('class="seg"', 'class="seg" style="margin:0"') + '</div>';
  h += sec('Privacidad') + '<div class="grp">' + tgRow(st.priv, 'tgPriv', 'Modo privado', 'Oculta los montos. También con el ojo del Inicio.') + tgRow(st.pinOn, 'tgPin', 'Bloqueo con PIN', 'Pide un PIN de 4 dígitos al abrir la app.') + (st.pinOn ? '<button class="lnk" ' + A('lockNow') + '>Bloquear ahora</button>' : '') + '</div>';
  h += sec('Presupuesto') + '<div class="grp">' + tgRow(st.catCarry, 'tgCarry', 'Pasar sobrante de categorías', 'Lo que no gastes de cada categoría se suma a su límite en la siguiente quincena.') + '</div>';
  h += sec('Respaldo') + '<div class="grp" style="padding:14px 16px"><div style="font-size:17px;letter-spacing:-.3px">' + ago + '</div><div class="small" style="margin:2px 0 12px">Tus datos viven solo en este iPhone. Guarda el respaldo en Archivos o iCloud.</div><div style="display:flex;gap:10px"><button class="btn s" style="flex:1" ' + A('exportBackup') + '>Exportar</button><button class="btn s g" style="flex:1" ' + A('importBackup') + '>Importar</button></div></div>';
  h += sec('Datos') + '<div class="grp"><button class="lnk" style="color:var(--red)" ' + A('wipe') + '>' + (sh.wipe ? 'Toca otra vez: se borra TODO' : 'Borrar todos los datos') + '</button></div>';
  h += '<div class="small" style="text-align:center;margin-top:18px">FinanzApp · tus datos nunca salen de este teléfono</div>';
  return frame(h, { cls: 'bg' });
};

function renderSheet(fresh) {
  const el = $('#sheet'), sh = UI.sheet;
  if (!sh) { el.hidden = true; el.innerHTML = ''; el.className = ''; return; }
  const act = document.activeElement, aid = act && act.id && el.contains(act) ? act.id : null, ss = aid ? act.selectionStart : null, se = aid ? act.selectionEnd : null;
  const old = $('.sh', el), top = old ? old.scrollTop : 0;
  el.hidden = false; el.className = fresh ? 'fresh' : '';
  el.innerHTML = SH[sh.kind](sh);
  const nw = $('.sh', el); if (nw && !fresh) nw.scrollTop = top;
  if (aid) { const n = document.getElementById(aid); if (n) { n.focus(); try { if (ss != null && n.type !== 'date') n.setSelectionRange(ss, se); } catch (e) { /* tipos sin selección */ } } }
  else if (fresh && ['add', 'pay', 'goalAdd'].includes(sh.kind)) { const a = $('#i-amt'); if (a) a.focus(); }
}
function openSheet(o, fresh = true) { UI.sheet = o; renderSheet(fresh); }
function closeSheet() { UI.sheet = null; renderSheet(); }
function updateSave() { const b = $('#saveBtn'), sh = UI.sheet; if (b && sh && VALID[sh.kind]) b.classList.toggle('dis', !VALID[sh.kind](sh)); }

/* ---- bloqueo con PIN ---- */
function renderLock() {
  const el = $('#lock'), show = UI.locked || UI.lockMode !== 'unlock';
  if (!show) { el.hidden = true; el.innerHTML = ''; return; }
  const m = UI.lockMode, nm = S.settings.name.trim();
  const title = m === 'set1' ? 'Crea tu PIN' : m === 'set2' ? 'Confirma tu PIN' : 'Hola' + (nm ? ', ' + esc(nm) : ''), sub = m === 'set1' ? 'Elige 4 dígitos' : m === 'set2' ? 'Escríbelo otra vez' : 'Ingresa tu PIN';
  el.hidden = false;
  el.innerHTML = '<div style="width:64px;height:64px;border-radius:20px;background:var(--blue);display:flex;align-items:center;justify-content:center">' + ic(LOCK_D, 30, '#fff') + '</div><div style="font-size:22px;font-weight:700;letter-spacing:-.5px;margin-top:18px">' + title + '</div><div class="small" style="font-size:15px;margin-top:4px">' + sub + '</div><div class="dots">' + [0, 1, 2, 3].map((i) => '<span class="' + (i < UI.lockIn.length ? 'on' : '') + '"></span>').join('') + '</div><div class="keys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k) => '<button class="' + (k === '' ? 'h' : k === '⌫' ? 'n' : '') + '" ' + A('lockKey', { k: k === '⌫' ? 'del' : k }) + ' aria-label="' + (k === '⌫' ? 'Borrar' : k) + '">' + k + '</button>').join('') + '</div>' + (m !== 'unlock' ? '<button class="lnk" style="width:auto;margin-top:18px;text-align:center" ' + A('lockCancel') + '>Cancelar</button>' : '');
}
async function lockKey(d) {
  if (d === 'del') UI.lockIn = UI.lockIn.slice(0, -1); else if (UI.lockIn.length < 4) UI.lockIn += d;
  renderLock(); if (UI.lockIn.length < 4) return;
  const pin = UI.lockIn, m = UI.lockMode;
  if (m === 'unlock') {
    if ((await sha(pin)) === S.settings.pinHash) { UI.locked = false; UI.lockIn = ''; renderLock(); } else { UI.lockIn = ''; renderLock(); toast('PIN incorrecto'); }
  } else if (m === 'set1') { UI.lockTmp = pin; UI.lockIn = ''; UI.lockMode = 'set2'; renderLock(); }
  else if (pin === UI.lockTmp) { S.settings.pinHash = await sha(pin); S.settings.pinOn = true; UI.lockMode = 'unlock'; UI.lockIn = ''; UI.lockTmp = ''; save(); renderLock(); renderSheet(); toast('PIN activado'); }
  else { UI.lockMode = 'set1'; UI.lockIn = ''; UI.lockTmp = ''; renderLock(); toast('No coinciden. Intenta de nuevo'); }
}
