'use strict';
/* ============ pantallas ============ */
const A = (act, o = {}) => 'data-act="' + act + '"' + Object.keys(o).map((k) => ' data-' + k + '="' + esc(o[k]) + '"').join('');
const tintBg = (c) => 'linear-gradient(' + c + '2B,' + c + '2B),var(--card)';
function perSel() {
  const list = periodsList(), i = list.indexOf(UI.per), pv = i > 0, nx = i >= 0 && i < list.length - 1;
  return '<div class="per"><button class="ib bare" ' + A('perPrev') + ' aria-label="Quincena anterior" style="color:' + (pv ? 'var(--blue)' : 'var(--sec)') + '">' + chevL + '</button><div class="lbl">Quincena ' + plabel(UI.per) + '</div><button class="ib bare" ' + A('perNext') + ' aria-label="Quincena siguiente" style="color:' + (nx ? 'var(--blue)' : 'var(--sec)') + '">' + chevR + '</button></div>';
}
function backupWarn() {
  if (!S.movs.length) return '';
  const now = Date.now(), lb = S.settings.lastBackup;
  if (lb) { const d = Math.floor((now - lb) / 864e5); return d >= 7 ? 'Hace ' + d + ' días que no respaldas' : ''; }
  const d = Math.floor((now - S.settings.created) / 864e5);
  return d >= 3 ? 'Aún no has respaldado tus datos' : '';
}
function movRow(m, delay) {
  const inc = m.type === 'i', c = catOf(m.cat);
  const tag = m.card ? ' · ' + esc((debtOf(m.card) || { name: 'Tarjeta' }).name) + (m.defer ? ' · pendiente' : '') : '';
  return '<div class="row up" style="animation-delay:' + delay + 'ms;cursor:pointer" ' + A('editMov', { id: m.id }) + '><div class="ico" style="background:' + (inc ? '#34C759' : c.color) + '">' + ic(inc ? ICONS.up : (ICONS[c.icon] || ICONS.tag), 17, inc ? '#000' : onColor(c.color)) + '</div><div class="tx"><div class="t1">' + esc(m.note) + '</div><div class="small">' + (inc ? 'Ingreso' : esc(c.name)) + tag + '</div></div><div class="am" style="color:' + (inc ? 'var(--green)' : 'var(--label)') + '">' + (inc ? '+' : '−') + fmt(m.amt) + '</div></div>';
}
const sortMovs = (a) => [...a].sort((x, y) => y.date.localeCompare(x.date) || (y.t || 0) - (x.t || 0));

function vHome() {
  const k = UI.per, T = calcP(k), cur = k === curP(), empty = S.movs.length === 0;
  const hr = new Date().getHours(), nm = S.settings.name.trim();
  const greet = (hr < 12 ? 'Buenos días' : hr < 19 ? 'Buenas tardes' : 'Buenas noches') + (nm ? ', ' + esc(nm) : '');
  const len = fmt(T.rem).length, hero = len <= 6 ? 96 : len === 7 ? 80 : 64;
  const pct = T.avail > 0 ? Math.max(0, Math.min(100, Math.round(100 * T.total / T.avail))) : (T.total > 0 ? 100 : 0);
  let h = '<div class="hdr up">' + perSel() + '<div style="display:flex;gap:8px"><button class="ib" ' + A('openSettings') + ' aria-label="Ajustes">' + ic(SET_D, 22, 'currentColor', 1.8) + '</button><button class="ib t" ' + A('addMov') + ' aria-label="Agregar movimiento">' + plusI + '</button></div></div>';
  h += '<div class="up" style="display:flex;justify-content:space-between;align-items:center;margin-top:2px"><div style="font-size:17px;font-weight:600;letter-spacing:-.3px">' + greet + '</div><button class="ib bare" style="margin-right:-10px" ' + A('togglePriv') + ' aria-label="' + (S.settings.priv ? 'Mostrar montos' : 'Ocultar montos') + '">' + ic(S.settings.priv ? EYEOFF_D : EYE_D, 22, 'currentColor', 1.8) + '</button></div>';
  h += '<div class="hero up" style="animation-delay:30ms;font-size:' + hero + 'px"><span data-n="' + T.rem + '" data-f="m">' + fmt(T.rem) + '</span></div>';
  h += '<div class="sub up" style="animation-delay:50ms">te quedan de ' + fmt(T.avail) + '</div>';
  if (T.carry !== 0) h += '<div class="small up" style="animation-delay:70ms;margin-top:2px">' + (T.carry > 0 ? 'Incluye ' + fmt(T.carry) + ' que sobraron' : 'Arrastra ' + fmt(T.carry) + ' de la quincena anterior') + '</div>';
  h += '<div class="bar" style="margin:18px 0 22px"><i class="grow" style="width:' + pct + '%;background:var(--label)"></i></div>';
  if (empty) h += '<div class="empty up"><b>Empieza aquí</b>Registra tu primer ingreso y después tus gastos. Tus categorías ya están listas.<button class="btn" ' + A('addInc') + '>Registrar ingreso</button></div>';
  if (cur && !empty) {
    const left = Math.max(1, pend(k) - (+todayStr().slice(8, 10)) + 1), pend$ = fxPending(k), safe = Math.max(0, T.rem - pend$) / left;
    h += '<div class="today up" style="animation-delay:90ms"><div style="flex:none"><div class="small">Puedes gastar hoy</div><div style="font-size:32px;font-weight:700;letter-spacing:-1px;font-variant-numeric:tabular-nums"><span data-n="' + safe + '" data-f="m">' + fmt(safe) + '</span></div></div><div class="small" style="flex:1;line-height:1.35;text-align:right">' + left + (left === 1 ? ' día' : ' días') + ' para el ' + pend(k) + (pend$ > 0 ? '. Ya aparté ' + fmt(pend$) + ' de gastos fijos.' : '.') + '</div></div>';
  }
  const bw = backupWarn();
  if (bw) h += '<button class="banner up" ' + A('exportBackup') + '>' + ic('M12 5v10M8 11l4 4 4-4M5 19h14', 22, '#C93400') + '<span style="flex:1">' + bw + '</span><span style="font-weight:600;color:var(--blue)">Respaldar</span></button>';
  h += '<div class="tiles">';
  S.cats.forEach((c, i) => {
    const sp = spentCat(c.id, k), lim = effLim(c, k), ratio = lim ? sp / lim : 0, mx = Math.max(1, ...S.cats.map((x) => spentCat(x.id, k)));
    const p = lim ? Math.min(100, 100 * sp / lim) : Math.round(100 * sp / mx), d = ICONS[c.icon] || ICONS.tag;
    const sub = lim ? (ratio > 1 ? 'Te pasaste ' + fmt(sp - lim) : ratio >= 0.8 ? 'Casi al límite · de ' + fmt(lim) : 'de ' + fmt(lim)) : 'sin límite';
    h += '<button class="tile up" style="animation-delay:' + i * 40 + 'ms;background:' + tintBg(c.color) + '" ' + A('openCat', { id: c.id }) + '>' + (ratio >= 0.8 ? '<div class="warn pop" style="background:' + (ratio > 1 ? '#FF3B30' : '#FF9F0A') + '" aria-label="Cerca del límite">!</div>' : '') + '<div class="wm"><svg width="104" height="104" viewBox="0 0 24 24" fill="none" stroke="' + c.color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg></div><div class="ic" style="background:' + c.color + '">' + ic(d, 18, onColor(c.color)) + '</div><div class="nm">' + esc(c.name) + '</div><div class="am"><span data-n="' + sp + '" data-f="m">' + fmt(sp) + '</span></div><div class="small" style="margin-top:1px">' + sub + '</div><div class="bar" style="margin-top:10px"><i class="grow" style="width:' + Math.round(p) + '%;background:' + (ratio > 1 ? '#FF3B30' : c.color) + '"></i></div></button>';
  });
  h += '<button class="tile dash up" style="animation-delay:' + S.cats.length * 40 + 'ms;min-height:156px;flex-direction:column;border-radius:24px" ' + A('newCat') + '>' + ic('M12 5v14M5 12h14', 26) + 'Nueva categoría</button></div>';
  return h;
}

function vDetail() {
  const c = S.cats.find((x) => x.id === UI.catId); if (!c) { UI.catId = null; return vHome(); }
  const k = UI.per, sp = spentCat(c.id, k), lim = effLim(c, k), T = calcP(k), d = ICONS[c.icon] || ICONS.tag;
  const p = lim ? Math.min(100, Math.round(100 * sp / lim)) : (T.total ? Math.min(100, Math.round(100 * sp / T.total)) : 0);
  const items = sortMovs(live().filter((m) => m.type === 'g' && m.cat === c.id && pkey(m.date) === k));
  let h = '<div class="hdr up"><button class="ib bare" style="width:auto;color:var(--blue);gap:4px;margin-left:-10px;padding:0 10px;font-size:17px" ' + A('back') + '>' + chevL + '&nbsp;Inicio</button><button class="ib bare" style="width:auto;color:var(--blue);font-size:17px;padding:0 4px" ' + A('editCat', { id: c.id }) + '>Editar</button></div>';
  h += '<div class="up" style="display:flex;align-items:center;gap:12px;margin:10px 0 6px"><div style="width:44px;height:44px;border-radius:14px;background:' + c.color + ';display:flex;align-items:center;justify-content:center">' + ic(d, 24, onColor(c.color)) + '</div><h1 class="ttl" style="font-size:30px">' + esc(c.name) + '</h1></div>';
  h += '<div class="hero up" style="animation-delay:30ms;font-size:76px;letter-spacing:-4px"><span data-n="' + sp + '" data-f="m">' + fmt(sp) + '</span></div>';
  h += '<div class="sub up" style="margin-bottom:16px">' + (lim ? 'de ' + fmt(lim) + ' esta quincena · ' + Math.round(100 * sp / lim) + '%' : p + '% de lo gastado en la quincena') + '</div>';
  h += '<div class="bar xl up"><i class="grow" style="width:' + p + '%;background:' + (lim && sp > lim ? '#FF3B30' : c.color) + '"></i></div>';
  h += '<button class="btn up" style="margin:18px 0 6px" ' + A('addToCat', { id: c.id }) + '>Agregar a ' + esc(c.name) + '</button>';
  h += '<div class="lab">Movimientos</div>';
  h += items.length ? '<div class="list">' + items.map((m, i) => movRow(m, i * 25)).join('') + '</div>' : '<div class="empty">Aún no hay gastos en esta categoría en esta quincena.</div>';
  return h;
}

function movList() {
  const q = UI.q.trim().toLowerCase();
  let ms = sortMovs(S.movs);
  if (q) ms = ms.filter((m) => (m.note + ' ' + (m.type === 'i' ? 'ingreso' : catOf(m.cat).name)).toLowerCase().includes(q));
  if (!ms.length) return '<div class="empty" style="margin-top:14px">' + (q ? 'Sin resultados' : 'Todavía no hay movimientos.') + '</div>';
  let h = '', i = 0;
  while (i < ms.length) {
    const date = ms[i].date; let j = i; while (j < ms.length && ms[j].date === date) j++;
    h += '<div class="lab up" style="margin-top:18px">' + dayLabel(date) + '</div><div class="list">' + ms.slice(i, j).map((m, n) => movRow(m, Math.min(i + n, 12) * 25)).join('') + '</div>';
    i = j;
  }
  return h + '<div class="small" style="text-align:center;margin-top:14px">Toca un movimiento para editarlo</div>';
}
function vMov() {
  return '<div class="ttlrow up"><h1 class="ttl">Registro</h1><button class="ib t" ' + A('addMov') + ' aria-label="Agregar movimiento">' + plusI + '</button></div><div class="up field" style="margin:12px 0 2px;height:40px;border-radius:12px">' + ic(SEARCH_D, 18, 'var(--sec)') + '<input id="i-q" data-in="q" placeholder="Buscar movimientos" value="' + esc(UI.q) + '" autocomplete="off"></div><div id="movlist">' + movList() + '</div>';
}

function vBud() {
  const k = UI.per, T = calcP(k), pct = T.avail > 0 ? Math.round(100 * T.total / T.avail) : (T.total > 0 ? 100 : 0);
  let h = '<div class="up">' + perSel() + '<h1 class="ttl">Presupuesto</h1></div>';
  h += '<div class="up" style="animation-delay:30ms;display:flex;align-items:baseline;gap:10px;margin:14px 0 20px"><span style="font-size:76px;line-height:1;font-weight:200;letter-spacing:-4px;font-variant-numeric:tabular-nums"><span data-n="' + pct + '" data-f="p">' + pct + '%</span></span><span class="sub">gastado de ' + fmt(T.avail) + '</span></div>';
  const mx = Math.max(1, ...S.cats.map((c) => spentCat(c.id, k)));
  S.cats.forEach((c, i) => {
    const sp = spentCat(c.id, k), lim = effLim(c, k), over = lim && sp > lim, near = lim && !over && sp / lim >= 0.8;
    const p = lim ? Math.min(100, Math.round(100 * sp / lim)) : Math.round(100 * sp / mx);
    const note = !lim ? 'Sin límite. Edita la categoría para ponerle uno.' : over ? 'Te pasaste ' + fmt(sp - lim) : near ? 'Casi al límite · quedan ' + fmt(lim - sp) : 'Quedan ' + fmt(lim - sp);
    h += '<div class="card up" style="animation-delay:' + i * 40 + 'ms;cursor:pointer" ' + A('editCat', { id: c.id }) + '><div style="display:flex;justify-content:space-between;align-items:baseline;font-size:17px;letter-spacing:-.3px"><span style="font-weight:600">' + esc(c.name) + '</span><span style="font-variant-numeric:tabular-nums"><b style="font-weight:600">' + fmt(sp) + '</b><span style="color:var(--sec)">' + (lim ? ' / ' + fmt(lim) : '') + '</span></span></div><div class="bar l" style="margin:10px 0 6px"><i class="grow" style="width:' + p + '%;background:' + (over ? '#FF3B30' : c.color) + '"></i></div><div class="small" style="color:' + (over ? 'var(--red)' : near ? '#C93400' : 'var(--sec)') + '">' + note + '</div></div>';
  });
  const fx = fxFor(k), pend$ = fxPending(k);
  h += '<div class="lab up" style="margin-top:24px"><span>Gastos fijos</span><span>' + (pend$ > 0 ? 'Faltan ' + fmt(pend$) : (fx.length ? 'Todo pagado' : '')) + '</span></div>';
  fx.forEach((f, i) => {
    const c = catOf(f.cat), paid = f.paid.includes(k);
    h += '<div class="up" style="animation-delay:' + (150 + i * 40) + 'ms;display:flex;align-items:center;gap:10px;background:var(--card);border-radius:20px;padding:12px 12px 12px 14px;margin-bottom:8px"><div ' + A('editFixed', { id: f.id }) + ' style="flex:1;min-width:0;display:flex;align-items:center;gap:12px;cursor:pointer"><div style="width:34px;height:34px;border-radius:11px;background:' + c.color + ';display:flex;align-items:center;justify-content:center;flex:none">' + ic(ICONS[c.icon] || ICONS.tag, 18, onColor(c.color)) + '</div><div style="min-width:0"><div style="font-size:17px;font-weight:600;letter-spacing:-.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(f.name) + '</div><div class="small">Día ' + f.day + ' · ' + esc(c.name) + '</div></div></div><div style="font-size:16px;font-weight:600;font-variant-numeric:tabular-nums">' + fmt(f.amt) + '</div><button ' + A('payFixed', { id: f.id }) + ' style="flex:none;height:34px;padding:0 14px;border:0;border-radius:17px;background:' + (paid ? 'rgba(52,199,89,.2)' : 'var(--blue)') + ';color:' + (paid ? 'var(--green)' : '#fff') + ';font-size:14px;font-weight:600">' + (paid ? 'Pagado' : 'Pagar') + '</button></div>';
  });
  if (!fx.length) h += '<div class="small" style="text-align:center;padding:10px 0">Sin gastos fijos en esta quincena</div>';
  h += '<button class="dash" style="margin-top:2px" ' + A('newFixed') + '>Agregar gasto fijo</button>';
  return h;
}

/* ---- historial ---- */
function hData(y, m) {
  let inc = 0, exp = 0; const cs = {};
  live().forEach((x) => { if (+x.date.slice(0, 4) === y && +x.date.slice(5, 7) === m) { if (x.type === 'i') inc += x.amt; else { exp += x.amt; const id = x.cat || '_'; cs[id] = (cs[id] || 0) + x.amt; } } });
  return { inc, exp, cs };
}
function hBounds() {
  const t = todayStr(); let min = t.slice(0, 7);
  S.movs.forEach((m) => { if (m.date.slice(0, 7) < min) min = m.date.slice(0, 7); });
  return { min, max: t.slice(0, 7) };
}
function vHist() {
  const t = todayStr(); if (!UI.hY) { UI.hY = +t.slice(0, 4); UI.hM = +t.slice(5, 7); }
  const yr = UI.hMode === 'y', y = UI.hY, m = UI.hM, bd = hBounds();
  const cursor = y + '-' + pad(m);
  const canPrev = yr ? y > +bd.min.slice(0, 4) : cursor > bd.min, canNext = yr ? y < +bd.max.slice(0, 4) : cursor < bd.max;
  const range = yr ? Array.from({ length: 12 }, (_, i) => i + 1) : [m];
  const agg = { inc: 0, exp: 0, cs: {} };
  range.forEach((mm) => { const d = hData(y, mm); agg.inc += d.inc; agg.exp += d.exp; Object.keys(d.cs).forEach((id) => { agg.cs[id] = (agg.cs[id] || 0) + d.cs[id]; }); });
  const endStr = yr ? y + '-12-31' : y + '-' + pad(m) + '-31';
  const saved = live().reduce((a, x) => a + (x.date <= endStr ? (x.type === 'i' ? x.amt : -x.amt) : 0), 0);
  const net = agg.inc - agg.exp;
  let h = '<div class="ttlrow up"><h1 class="ttl">Historial</h1></div>';
  h += '<div class="seg up" style="margin:14px 0 6px"><button class="' + (!yr ? 'on' : '') + '" ' + A('hMode', { v: 'm' }) + '>Mes</button><button class="' + (yr ? 'on' : '') + '" ' + A('hMode', { v: 'y' }) + '>Año</button></div>';
  h += '<div class="up" style="display:flex;align-items:center;justify-content:center;height:44px"><button class="ib bare" ' + A('hPrev') + ' aria-label="Anterior" style="color:' + (canPrev ? 'var(--blue)' : 'var(--sec)') + '">' + chevL + '</button><div style="font-size:17px;font-weight:600;min-width:150px;text-align:center">' + (yr ? y : MONTHS[m - 1] + ' ' + y) + '</div><button class="ib bare" ' + A('hNext') + ' aria-label="Siguiente" style="color:' + (canNext ? 'var(--blue)' : 'var(--sec)') + '">' + chevR + '</button></div>';
  h += '<div class="up" style="animation-delay:30ms;margin:8px 0 18px"><div class="sub" style="font-size:15px">Ahorro acumulado</div><div class="hero" style="font-size:' + (fmt(saved).length > 7 ? 60 : 76) + 'px;letter-spacing:-4px"><span data-n="' + saved + '" data-f="m">' + fmt(saved) + '</span></div><div class="small" style="font-size:15px">' + (yr ? 'hasta fin de ' + y : 'hasta ' + MONTHS[m - 1].toLowerCase()) + '</div></div>';
  h += '<div class="tiles"><div class="up" style="animation-delay:60ms;background:' + tintBg('#34C759') + ';border-radius:22px;padding:14px 16px"><div class="small">Ingresos</div><div style="font-size:26px;font-weight:700;letter-spacing:-1px;font-variant-numeric:tabular-nums"><span data-n="' + agg.inc + '" data-f="m">' + fmt(agg.inc) + '</span></div></div><div class="up" style="animation-delay:100ms;background:' + tintBg('#007AFF') + ';border-radius:22px;padding:14px 16px"><div class="small">Gastos</div><div style="font-size:26px;font-weight:700;letter-spacing:-1px;font-variant-numeric:tabular-nums"><span data-n="' + agg.exp + '" data-f="m">' + fmt(agg.exp) + '</span></div></div></div>';
  h += '<div class="small up" style="font-size:15px;margin:10px 4px 22px">' + (agg.inc === 0 && agg.exp === 0 ? 'Aún no hay movimientos en este periodo.' : (net >= 0 ? 'Te sobraron ' + fmt(net) : 'Gastaste ' + fmt(-net) + ' de más') + (yr ? ' en el año.' : ' en el mes.')) + '</div>';
  const cm = yr ? range.map((mm) => [y, mm]) : Array.from({ length: 6 }, (_, i) => { let mm = m - 5 + i, yy = y; while (mm < 1) { mm += 12; yy--; } return [yy, mm]; });
  const data = cm.map(([yy, mm]) => ({ yy, mm, d: hData(yy, mm) })), cmax = Math.max(1, ...data.map((x) => Math.max(x.d.inc, x.d.exp)));
  h += '<div class="lab up" style="margin-top:0"><span>' + (yr ? 'Mes a mes' : 'Últimos 6 meses') + '</span></div><div class="card up" style="animation-delay:150ms;padding:12px 10px 10px;border-radius:22px"><div class="cols">';
  data.forEach((x) => {
    const sel = !yr && x.yy === y && x.mm === m, w = yr ? 8 : 14;
    h += '<button class="col' + (sel ? ' on' : '') + '" ' + A('hPick', { y: x.yy, m: x.mm }) + ' aria-label="' + MONTHS[x.mm - 1] + ': ingresos ' + fmt(x.d.inc) + ', gastos ' + fmt(x.d.exp) + '"><div class="b"><i class="gy" style="width:' + w + 'px;height:' + Math.max(3, Math.round(112 * x.d.inc / cmax)) + 'px;background:#34C759"></i><i class="gy" style="width:' + w + 'px;height:' + Math.max(3, Math.round(112 * x.d.exp / cmax)) + 'px;background:var(--blue)"></i></div><span>' + MONTHS[x.mm - 1].slice(0, yr ? 1 : 3) + '</span></button>';
  });
  h += '</div><div class="legend"><span><i style="background:#34C759"></i>Ingresos</span><span><i style="background:var(--blue)"></i>Gastos</span></div></div>';
  h += '<div class="lab up">Por categoría</div>';
  const list = S.cats.map((c) => ({ name: c.name, color: c.color, amt: agg.cs[c.id] || 0 }));
  if (agg.cs._) list.push({ name: 'Sin categoría', color: '#8E8E93', amt: agg.cs._ });
  list.sort((a, b) => b.amt - a.amt);
  const kmax = Math.max(1, ...list.map((x) => x.amt)), shown = list.filter((x) => x.amt > 0);
  if (!shown.length) h += '<div class="empty">Sin gastos en este periodo.</div>';
  shown.forEach((x, i) => { h += '<div class="card up" style="animation-delay:' + (180 + i * 40) + 'ms"><div style="display:flex;justify-content:space-between;align-items:baseline;font-size:17px;letter-spacing:-.3px"><span style="font-weight:600">' + esc(x.name) + '</span><span style="font-variant-numeric:tabular-nums"><b style="font-weight:600">' + fmt(x.amt) + '</b><span style="color:var(--sec)"> · ' + Math.round(100 * x.amt / Math.max(1, agg.exp)) + '%</span></span></div><div class="bar l" style="margin-top:10px"><i class="grow" style="width:' + Math.round(100 * x.amt / kmax) + '%;background:' + x.color + '"></i></div></div>'; });
  return h;
}

/* ---- metas y deudas ---- */
const CIRC = 2 * Math.PI * 46;
function dateLabel(d) { return +d.slice(8, 10) + ' ' + MS[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4); }
function vMetas() {
  const t0 = new Date(todayStr() + 'T00:00:00');
  let h = '<div class="ttlrow up"><h1 class="ttl">Metas</h1></div><div class="goalgrid">';
  S.goals.forEach((g, i) => {
    const p = Math.min(100, Math.round(100 * g.saved / g.target)), days = (new Date(g.date + 'T00:00:00') - t0) / 864e5, q = Math.max(1, Math.round(days / 15.2)), ap = Math.ceil(Math.max(0, g.target - g.saved) / q / 10) * 10;
    const hint = g.saved >= g.target ? '¡Meta cumplida!' : days < 0 ? 'La fecha ya pasó' : 'Aporta ' + fmt(ap) + ' por quincena', hint2 = g.saved >= g.target ? '' : 'para llegar el ' + dateLabel(g.date);
    h += '<div class="up" style="animation-delay:' + i * 40 + 'ms"><button class="goal" style="background:' + tintBg(g.color) + '" ' + A('editGoal', { id: g.id }) + '><div class="ring"><svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label="' + esc(g.name) + ' al ' + p + '%"><circle cx="56" cy="56" r="46" fill="none" stroke="' + g.color + '" stroke-opacity="0.22" stroke-width="16"/><circle class="v" cx="56" cy="56" r="46" fill="none" stroke="' + g.color + '" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + CIRC + '" stroke-dashoffset="' + CIRC * (1 - p / 100) + '" data-off="' + CIRC * (1 - p / 100) + '"/></svg><div><span data-n="' + p + '" data-f="p">' + p + '%</span></div></div><div style="text-align:center"><div style="font-size:16px;font-weight:600">' + esc(g.name) + '</div><div class="small" style="margin-top:2px">' + fmt(g.saved) + ' de ' + fmt(g.target) + '</div><div style="font-size:13px;font-weight:600;margin-top:8px">' + hint + '</div><div class="small" style="font-size:12px">' + hint2 + '</div></div></button><button class="btn tint" style="height:38px;margin-top:6px;font-size:15px" ' + A('goalAdd', { id: g.id }) + '>Abonar</button></div>';
  });
  h += '<button class="dash up" style="min-height:190px;flex-direction:column;border-radius:26px;animation-delay:' + S.goals.length * 40 + 'ms" ' + A('newGoal') + '>' + ic('M12 5v14M5 12h14', 26) + 'Nueva meta</button></div>';
  h += '<div class="lab up" style="margin-top:26px">Tarjetas y deudas</div>';
  const alive = S.debts.filter((x) => x.balance > 0), worst = alive.length ? alive.reduce((a, x) => x.rate > a.rate ? x : a, alive[0]) : null;
  S.debts.forEach((x, i) => {
    const card = x.type === 'card', used = card && x.limit ? Math.round(100 * x.balance / x.limit) : 0, paid = !card && x.orig ? Math.round(100 * (1 - x.balance / x.orig)) : 0;
    const msiM = card ? x.msi.filter((q) => q.paid < q.months).reduce((a, q) => a + q.total / q.months, 0) : 0, pc = Math.max(0, Math.min(100, card ? used : paid));
    h += '<div class="card up" style="animation-delay:' + (240 + i * 40) + 'ms;border-radius:22px"><div ' + A('editDebt', { id: x.id }) + ' style="cursor:pointer"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div style="display:flex;align-items:center;gap:10px;min-width:0"><div style="width:36px;height:36px;border-radius:11px;background:' + x.color + ';display:flex;align-items:center;justify-content:center;flex:none">' + ic(card ? CARD_D : ICONS.cash, 19, onColor(x.color)) + '</div><div style="min-width:0"><div style="font-size:17px;font-weight:600;letter-spacing:-.3px">' + esc(x.name) + '</div><div class="small">' + (card ? 'Corta el ' + x.cut + ' · paga ' : 'Paga ') + dueInfo(x.due) + '</div></div></div><div style="font-size:22px;font-weight:700;letter-spacing:-.8px;font-variant-numeric:tabular-nums;text-align:right"><span data-n="' + x.balance + '" data-f="m">' + fmt(x.balance) + '</span></div></div><div class="bar l" style="margin-top:12px"><i class="grow" style="width:' + pc + '%;background:' + (card && used > 90 ? '#FF3B30' : x.color) + '"></i></div><div class="small" style="display:flex;justify-content:space-between;margin-top:6px"><span>' + (card ? 'Usado ' + used + '%' : 'Pagado ' + paid + '%') + '</span><span>' + (card ? (x.limit ? 'Disponible ' + fmt(Math.max(0, x.limit - x.balance)) + ' de ' + fmt(x.limit) : 'Sin límite') : 'de ' + fmt(x.orig)) + '</span></div>' + (x === worst && x.rate > 0 && alive.length > 1 ? '<div class="pill">Liquídala primero: es la que más intereses te cobra</div>' : '') + '<div class="small" style="margin-top:8px">Pago mínimo ' + fmt(x.min) + ' · ' + x.rate + '% de interés anual</div>' + (msiM > 0 ? '<div class="small" style="margin-top:2px">Meses sin intereses: ' + fmt(msiM) + ' al mes</div>' : '') + '</div><button class="btn tint" ' + A('payDebt', { id: x.id }) + '>Registrar pago</button></div>';
  });
  h += '<button class="dash up" ' + A('newDebt') + '>Agregar tarjeta o préstamo</button>';
  return h;
}

const VIEWS = [vHome, vMov, vBud, vHist, vMetas];
function applyTheme() {
  const st = S.settings, root = document.documentElement;
  root.dataset.theme = st.theme;
  if (st.accent) { root.style.setProperty('--blue', st.accent); root.style.setProperty('--tint', st.accent + '26'); } else { root.style.removeProperty('--blue'); root.style.removeProperty('--tint'); }
}
function updateNav() {
  $$('.nav button').forEach((b, i) => b.classList.toggle('on', i === UI.tab));
  const hl = $('.nav .hl'); if (hl) hl.style.transform = 'translateX(' + UI.tab * 100 + '%)';
}
let raf = 0;
function runCounts(fx) {
  cancelAnimationFrame(raf);
  const els = $$('#scroll [data-n]'), rings = $$('#scroll circle[data-off]');
  const put = (el, v) => { const f = el.dataset.f; el.textContent = f === 'p' ? Math.round(v) + '%' : fmt(v); };
  const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fx || rm || S.settings.priv && !rings.length) return;
  rings.forEach((c) => { c.style.transition = 'none'; c.style.strokeDashoffset = CIRC; });
  void document.body.offsetWidth;
  rings.forEach((c) => { c.style.transition = ''; c.style.strokeDashoffset = c.dataset.off; });
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / 520), e = 1 - Math.pow(1 - p, 3);
    els.forEach((el) => put(el, (+el.dataset.n) * e));
    if (p < 1) raf = requestAnimationFrame(step);
  };
  els.forEach((el) => put(el, 0));
  raf = requestAnimationFrame(step);
}
function render(fx, keep) {
  if (!UI.per) UI.per = curP();
  applyTheme();
  const sc = $('#scroll'), top = sc.scrollTop;
  sc.className = fx ? 'fx' : '';
  sc.innerHTML = (UI.tab === 0 && UI.catId) ? vDetail() : VIEWS[UI.tab]();
  sc.scrollTop = keep ? top : 0;
  updateNav(); runCounts(fx);
}
