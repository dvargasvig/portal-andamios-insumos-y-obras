/* Portal de andamios – Insumos y Obras (prototipo de validación)
   Los datos base vienen de assets/data.js (exportados del Excel de control).
   Lo que se cambie en el portal (precios, obras, pedidos aprobados) se guarda solo en este navegador. */

/* ---------- avisos al celular (ntfy) ----------
   Suscríbete en la app ntfy al canal NTFY_TOPIC. El nombre del canal queda visible en el código público:
   para cambiarlo, edita NTFY_TOPIC y suscríbete al nuevo. */
const NTFY_TOPIC = 'insumos-andamios-2d8d8956ef';
async function avisar({ title, message, tags = ['construction'], priority = 4, page = 'liquidacion.html' }) {
  const click = location.href.replace(/[^/]*([?#].*)?$/, page);
  const r = await fetch('https://ntfy.sh/', {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ topic: NTFY_TOPIC, title, message, tags, priority, click })
  });
  if (!r.ok) throw new Error('ntfy ' + r.status);
}

/* ---------- WhatsApp de Administración ---------- */
const WHATSAPP = '573114655264'; // +57 311 465 5264
function abrirWhatsApp(texto) {
  const url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto);
  const w = window.open(url, '_blank', 'noopener');
  if (!w) location.href = url;
}

/* ---------- vacaciones colectivas ---------- */
const VACACIONES = { desde: '2026-12-19', hasta: '2027-01-11', regreso: '2027-01-12' };

/* ---------- almacenamiento local ---------- */
function load(key, fallback) {
  try { const v = localStorage.getItem('io_' + key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('io_' + key, JSON.stringify(value)); } catch (e) { /* sin almacenamiento */ }
}

/* ---------- datos ---------- */
const elementos = () => {
  const o = load('precios', {});
  return DATA.elementos.map((e) => ({ ...e, ...(o[e.code] || {}) }));
};
const obras = () => {
  const est = load('obra_estado', {});
  return [...DATA.obras, ...load('obras_extra', [])].map((o) => ({ ...o, estado: est[o.name] || o.estado }));
};
const obrasActivas = () => obras().filter((o) => o.estado === 'Activa');
const movimientos = () => [...DATA.movimientos, ...load('movs_extra', [])];
const pedidos = () => load('pedidos', []);
const elem = (code) => elementos().find((e) => e.code === code) || { code, name: code, price: 0, inv: 0 };
function precioObra(obra, code) {
  const esp = (DATA.especiales[obra] || {})[code];
  if (esp != null) return esp;
  const o = obras().find((x) => x.name === obra);
  return elem(code).price * (1 - ((o && o.disc) || 0) / 100);
}

/* ---------- fechas ---------- */
const pad = (n) => String(n).padStart(2, '0');
const isoHoy = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const isoMas = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dia = (iso) => Math.round(Date.parse(iso + 'T00:00:00Z') / 864e5);
const dmy = (iso) => iso.split('-').reverse().join('/');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const largo = (iso) => { const [y, m, d] = iso.split('-'); return `${+d} de ${MESES[+m - 1]} de ${y}`; };

/* ---------- cálculos (misma lógica del Excel) ---------- */
// Cantidad que tiene una obra (o todas) de cada elemento, contando movimientos hasta 'hasta' inclusive.
function existencias(obra, hasta = '9999-12-31') {
  const q = {};
  for (const [f, o, c, t, n] of movimientos()) {
    if ((obra && o !== obra) || f > hasta) continue;
    q[c] = (q[c] || 0) + (t === 'E' ? n : -n);
  }
  return q;
}
// Liquidación de una obra entre ini y fin: se cobra el día de entrega y, si el Excel lo indica, el de devolución.
function liquidar(obra, ini, fin) {
  const a = dia(ini), b = dia(fin), rows = {};
  const R = (c) => (rows[c] = rows[c] || { code: c, inicio: 0, ent: 0, dev: 0, dias: 0 });
  for (const [f, o, c, t, n] of movimientos()) {
    if (o !== obra) continue;
    const r = R(c), d = dia(f), s = t === 'E' ? 1 : -1;
    if (d < a) r.inicio += s * n;
    else if (d <= b) { if (t === 'E') r.ent += n; else r.dev += n; }
    if (d > b) continue;
    const start = t === 'D' ? (DATA.cobraDevolucion ? d + 1 : d) : d;
    r.dias += s * n * Math.max(0, b - Math.max(start, a) + 1);
  }
  const lista = Object.values(rows).map((r) => {
    const p = precioObra(obra, r.code);
    return { ...r, corte: r.inicio + r.ent - r.dev, precio: p, valor: r.dias * p };
  });
  const orden = DATA.elementos.map((e) => e.code);
  lista.sort((x, y) => orden.indexOf(x.code) - orden.indexOf(y.code));
  const sum = (k) => lista.reduce((t, r) => t + r[k], 0);
  return { rows: lista, dias: sum('dias'), sub: sum('valor'), corte: sum('corte') };
}
const costoDiario = (obra) => Object.entries(existencias(obra)).reduce((t, [c, n]) => t + n * precioObra(obra, c), 0);

/* ---------- utilidades ---------- */
const $ = (sel) => document.querySelector(sel);
const fmt = (n) => '$' + Math.round(n).toLocaleString('es-CO');
const num = (n) => (n ? Math.round(n).toLocaleString('es-CO') : '–');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ivaPct = () => Math.round(DATA.iva * 100) + ' %';
const opciones = (list, todas) => (todas ? '<option value="">Todas las obras</option>' : '') + list.map((o) => `<option>${esc(o.name)}</option>`).join('');
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3500);
}
// Agrupa movimientos por fecha, obra y tipo (una "remisión").
function remisiones(filtro) {
  const g = {};
  for (const [f, o, c, t, n] of movimientos()) {
    if (!filtro(f, o)) continue;
    const k = f + '|' + o + '|' + t; g[k] = g[k] || { f, o, t, n: 0 }; g[k].n += n;
  }
  return Object.values(g).sort((x, y) => (x.f < y.f ? 1 : x.f > y.f ? -1 : 0));
}
const remHtml = (r, conObra) => `<div class="list-item"><div><div class="b">${dmy(r.f).slice(0, 5)} · ${r.t === 'E' ? 'Entrega' : 'Devolución'}</div>
  ${conObra ? `<div class="code">${esc(r.o)}</div>` : ''}</div><span class="${r.t === 'E' ? 'plus' : 'minus'}">${r.t === 'E' ? '+' : '−'}${r.n}</span></div>`;

/* ---------- menú lateral y acceso ---------- */
const MENUS = {
  ingeniero: { title: 'Ingeniero', who: 'Ing. de obra<br><span>' + esc(DATA.cliente) + '</span>', exit: 'Salir', links: [
    ['cotizar.html', 'Cotizar andamio'], ['pedido.html', 'Nuevo pedido'], ['pedido.html#mis-pedidos', 'Movimientos de mi obra']],
    actions: '<a class="btn wa" href="devolucion.html">Anunciar devolución</a><a class="btn danger" href="incidente.html">Reportar un incidente</a>' },
  admin: { title: 'Admin', who: 'Daniel Vargas<br><span>Administrador</span>', exit: 'Cerrar sesión', links: [
    ['liquidacion.html', 'Liquidación y estados de cuenta'], ['control.html', 'Control de andamios'], ['admin.html', 'Obras y precios'], ['notificacion.html', 'Aviso en el celular']] }
};
function renderSide() {
  const el = $('.side'); if (!el) return;
  const page = location.pathname.split('/').pop() || 'index.html', m = MENUS[document.body.dataset.role];
  const links = m.links.map(([href, label]) => `<a href="${href}"${href === page ? ' class="active" aria-current="page"' : ''}>${label}</a>`).join('');
  el.innerHTML = `<a href="index.html" aria-label="Inicio del portal"><img src="assets/logo.png" alt="Insumos y Obras"></a>
    <nav aria-label="Menú principal"><div class="group">${m.title}</div>${links}
    ${m.actions ? `<div class="side-actions">${m.actions}</div>` : ''}
    <div class="group">Sesión</div><a href="index.html" id="salir">${m.exit}</a></nav>
    <div class="who">${m.who}</div>`;
  $('#salir').addEventListener('click', () => { try { sessionStorage.removeItem('io_admin'); } catch (e) {} });
}
/* OJO: en un sitio estático la contraseña es solo una barrera de prototipo, no seguridad real.
   Para cambiarla, reemplaza ADMIN_HASH por el SHA-256 de la nueva contraseña. */
const ADMIN_HASH = '5ecbe1b3505b4244efdb0c5ca9995773488d61d218f45f92b1b321e8ed231ca6';
function isAdmin() { try { return sessionStorage.getItem('io_admin') === '1'; } catch (e) { return false; } }
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function renderVacaciones() {
  const box = $('.vacaciones'); if (!box || isoHoy() > VACACIONES.regreso) return;
  const enCurso = isoHoy() >= VACACIONES.desde;
  box.hidden = false;
  box.innerHTML = `<div class="vac-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#18181B" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></div>
    <div><div class="vac-t">${enCurso ? 'Estamos en vacaciones colectivas' : 'Recordatorio: vacaciones de fin de año'}</div>
    <div class="vac-d">El alquiler de andamios estará en pausa desde el <b>sábado 19 de diciembre de 2026</b> hasta el <b>lunes 11 de enero de 2027</b>.
    Retomamos labores el <b>martes 12 de enero de 2027</b>. ${enCurso ? 'Los pedidos que hagas se atenderán al regreso.' : 'Programa tus entregas y devoluciones a más tardar el viernes 18 de diciembre.'}</div></div>`;
}

/* ---------- páginas ---------- */
const PAGES = {};

PAGES.inicio = function () {
  if (new URLSearchParams(location.search).get('login') === 'admin') $('#error').textContent = 'Ingresa la contraseña para entrar a Admin.';
  $('#login').addEventListener('submit', async (e) => {
    e.preventDefault();
    let ok = false;
    try { ok = (await sha256($('#clave').value)) === ADMIN_HASH; } catch (err) { $('#error').textContent = 'Este navegador no permite validar la contraseña. Abre el portal desde su enlace web.'; return; }
    if (!ok) { $('#error').textContent = 'Contraseña incorrecta.'; $('#clave').select(); return; }
    try { sessionStorage.setItem('io_admin', '1'); } catch (err) {}
    location.href = 'liquidacion.html';
  });
};

PAGES.pedido = function () {
  const tb = $('#items');
  $('#obra').innerHTML = opciones(obrasActivas());
  $('#fecha').value = isoMas(isoHoy(), 1);
  const pre = load('borrador', null);
  if (pre && pre.obra) $('#obra').value = pre.obra;
  const pintar = () => {
    const ex = existencias($('#obra').value);
    const prev = Object.fromEntries([...tb.querySelectorAll('input')].map((i) => [i.dataset.code, i.value]));
    tb.innerHTML = elementos().map((e) => `<tr><td class="code">${e.code}</td><td>${esc(e.name)}</td><td class="r code">${num(ex[e.code] || 0)}</td>
      <td class="r"><input class="qty" type="number" min="0" value="${prev[e.code] || 0}" data-code="${e.code}" aria-label="Cantidad de ${esc(e.name)}"></td></tr>`).join('');
    tb.querySelectorAll('input').forEach((i) => i.addEventListener('input', update));
    $('#recent').innerHTML = remisiones((f, o) => o === $('#obra').value).slice(0, 6).map((r) => remHtml(r, false)).join('') || '<p class="code" style="margin:0">Sin movimientos todavía.</p>';
  };
  const update = () => {
    const qs = [...tb.querySelectorAll('input')].map((i) => +i.value || 0);
    const total = qs.reduce((a, b) => a + b, 0), refs = qs.filter((q) => q > 0).length;
    $('#sum-n').textContent = total; $('#sum-refs').textContent = `elementos · ${refs} referencia${refs === 1 ? '' : 's'}`;
    const f = $('#fecha').value;
    $('#sum-info').innerHTML = `${esc($('#tipo').value)}<br>${esc($('#obra').value)} · ${f ? dmy(f) : ''}`;
    const enVac = f && f >= VACACIONES.desde && f <= VACACIONES.hasta, av = $('#aviso-fecha');
    av.style.display = enVac ? 'block' : 'none';
    av.textContent = enVac ? 'Esa fecha cae en vacaciones colectivas (19 de diciembre al 11 de enero). El pedido se atenderá a partir del martes 12 de enero de 2027.' : '';
  };
  pintar();
  if (pre && pre.items) { Object.entries(pre.items).forEach(([c, q]) => { const i = tb.querySelector(`[data-code="${c}"]`); if (i) i.value = q; }); save('borrador', null); }
  $('#obra').addEventListener('change', () => { pintar(); update(); });
  ['#tipo', '#fecha'].forEach((s) => $(s).addEventListener('input', update));
  update();
  $('#enviar').addEventListener('click', () => {
    const items = [...tb.querySelectorAll('input')].filter((i) => +i.value > 0).map((i) => ({ code: i.dataset.code, qty: +i.value }));
    if (!items.length) { toast('Agrega al menos un elemento.'); return; }
    const p = { id: Date.now(), obra: $('#obra').value, tipo: $('#tipo').value, fecha: $('#fecha').value, items, estado: 'Pendiente' };
    save('pedidos', [p, ...pedidos()]);
    const n = items.reduce((a, i) => a + i.qty, 0);
    avisar({ title: `Nuevo pedido · ${p.obra}`, message: `${p.tipo} para el ${dmy(p.fecha)} · ${n} elementos\n` + items.map((i) => `${i.qty} × ${elem(i.code).name}`).join('\n') })
      .then(() => toast('Pedido enviado. Administración recibió el aviso en el celular.'))
      .catch(() => toast('Pedido guardado, pero no se pudo enviar el aviso al celular.'));
    tb.querySelectorAll('input').forEach((i) => (i.value = 0)); update();
  });
};

function despiece(largoM, anchoM, altura, apoyo) {
  const tramos = (d) => {
    d = Math.max(0, Number(d) || 0);
    const n3 = Math.floor(d / 3 + 1e-6), rem = Math.max(0, d - 3 * n3);
    const n14 = rem <= 0.001 ? 0 : Math.ceil(rem / 1.4);
    if (rem > 0.001 && 3 * (n3 + 1) <= 3 * n3 + 1.4 * n14) return { t3: n3 + 1, t14: 0 };
    return { t3: n3, t14: n14 };
  };
  const L = tramos(largoM), W = tramos(anchoM), lt = L.t3 + L.t14, wt = W.t3 + W.t14;
  const patas = (lt + 1) * (wt + 1);
  const h = Math.max(1, Math.ceil(Number(altura) || 1));
  const cuerpos = Math.floor(h / 2), extra = h % 2, niveles = 1 + cuerpos + extra, secc = cuerpos + extra;
  const h3n = (wt + 1) * L.t3 + (lt + 1) * W.t3, h14n = (wt + 1) * L.t14 + (lt + 1) * W.t14;
  const p3 = 2 * (L.t3 + W.t3), p14 = 2 * (L.t14 + W.t14), porFila = W.t3 * 9 + W.t14 * 4;
  const q = {
    'AND-001': patas * (1 + extra), 'AND-002': patas * cuerpos, 'AND-003': h14n * niveles + p14 * 2,
    'AND-004': h3n * niveles + p3 * 2, 'AND-005': p14 * secc, 'AND-006': p3 * secc,
    'AND-007': L.t14 * porFila, 'AND-008': L.t3 * porFila, 'AND-009': apoyo === 'ruedas' ? patas : 0,
    'AND-010': patas, 'AND-011': apoyo === 'fija' ? patas : 0
  };
  const realL = 3 * L.t3 + 1.4 * L.t14, realW = 3 * W.t3 + 1.4 * W.t14;
  return { q, patas, h, cuerpos, extra, realL, realW, anclar: h > 3 * Math.min(realL, realW) };
}

PAGES.cotizar = function () {
  $('#obra').innerHTML = opciones(obrasActivas());
  $('#k-ivap').textContent = ivaPct();
  const enObras = existencias(null);
  const calc = () => {
    const obra = $('#obra').value;
    const d = despiece($('#largo').value, $('#ancho').value, $('#altura').value, $('#apoyo').value);
    const dias = Math.max(1, Math.round(+$('#dias').value || 1));
    let diaV = 0, piezas = 0, falta = false;
    const rows = elementos().filter((e) => d.q[e.code] > 0).map((e) => {
      const n = d.q[e.code], p = precioObra(obra, e.code), disp = e.inv - (enObras[e.code] || 0);
      diaV += n * p; piezas += n; if (n > disp) falta = true;
      return `<tr><td>${esc(e.name)}</td><td class="r b">${n}</td><td class="r" style="color:${n > disp ? '#B91C1C' : '#71717A'}">${num(disp)}</td><td class="r code">${fmt(p)}</td><td class="r">${fmt(n * p)}</td></tr>`;
    }).join('');
    const sub = diaV * dias, c = (x) => x.toFixed(2).replace('.', ',');
    $('#rows').innerHTML = rows + `<tr class="total"><td>Total</td><td class="r">${piezas}</td><td></td><td></td><td class="r">${fmt(diaV)}</td></tr>`;
    $('#resumen').textContent = `${c(d.realL)} × ${c(d.realW)} m · plataforma a ${d.h} m · ${d.cuerpos} cuerpo(s)${d.extra ? ' + tramo de 1 m' : ''} · ${d.patas} patas`;
    $('#k-dias').textContent = dias; $('#k-total').textContent = fmt(sub * (1 + DATA.iva));
    $('#k-dia').textContent = fmt(diaV); $('#k-mes').textContent = fmt(diaV * 30);
    $('#k-sub').textContent = fmt(sub); $('#k-iva').textContent = fmt(sub * DATA.iva);
    const al = $('#alerta');
    al.textContent = (d.anclar ? 'Por su altura necesita anclaje o estabilizadores.' : 'Autoestable con estas medidas.') + (falta ? ' Ojo: hoy no hay suficiente en bodega de algún elemento (en rojo).' : '');
    al.style.color = d.anclar || falta ? '#F2B705' : '#86EFAC';
    window._ultimo = { obra, items: Object.fromEntries(Object.entries(d.q).filter(([, n]) => n > 0)) };
  };
  document.querySelectorAll('#obra, #largo, #ancho, #altura, #dias, #apoyo').forEach((i) => i.addEventListener('input', calc));
  calc();
  $('#convertir').addEventListener('click', () => { save('borrador', window._ultimo); location.href = 'pedido.html'; });
  $('#pdf').addEventListener('click', () => window.print());
};

PAGES.control = function () {
  $('#f-obra').innerHTML = opciones(obras(), true);
  const hoy = isoHoy(), mesIni = hoy.slice(0, 8) + '01';
  const render = () => {
    const obra = $('#f-obra').value;
    if (obra) {
      const ex = existencias(obra); let tot = 0, d = 0;
      const rows = elementos().filter((e) => ex[e.code]).map((e) => { const n = ex[e.code], p = precioObra(obra, e.code); tot += n; d += n * p;
        return `<tr><td>${esc(e.name)}</td><td class="r b">${n}</td><td class="r code">${fmt(p)}</td><td class="r">${fmt(n * p)}</td></tr>`; }).join('');
      $('#t-stock').textContent = 'Qué tiene hoy ' + obra;
      $('#h-stock').innerHTML = '<tr><th>Elemento</th><th class="r">En obra</th><th class="r">Valor diario</th><th class="r">Costo por día</th></tr>';
      $('#stock').innerHTML = (rows || '<tr><td colspan="4" class="code">Esta obra no tiene equipo hoy.</td></tr>') + `<tr class="total"><td>Total</td><td class="r">${tot}</td><td></td><td class="r">${fmt(d)}</td></tr>`;
      $('#k-elem').textContent = num(tot); $('#k-elem-s').textContent = Object.keys(ex).filter((c) => ex[c]).length + ' referencias';
      $('#k-dia').textContent = fmt(d); $('#k-mes').textContent = fmt(liquidar(obra, mesIni, hoy).sub);
    } else {
      let tot = 0, d = 0, m = 0;
      const rows = obras().map((o) => { const ex = existencias(o.name), n = Object.values(ex).reduce((a, b) => a + b, 0), cd = costoDiario(o.name), acc = liquidar(o.name, mesIni, hoy).sub;
        tot += n; d += cd; m += acc;
        return `<tr><td><div class="b">${esc(o.name)}</div><div class="code" style="font-size:12px">${esc(o.res || '—')}</div></td><td class="r b">${num(n)}</td><td class="r">${fmt(cd)}</td><td class="r">${fmt(acc)}</td></tr>`; }).join('');
      $('#t-stock').textContent = 'Todas las obras';
      $('#h-stock').innerHTML = '<tr><th>Obra</th><th class="r">Elementos</th><th class="r">Costo por día</th><th class="r">Acumulado del mes</th></tr>';
      $('#stock').innerHTML = rows + `<tr class="total"><td>Total</td><td class="r">${num(tot)}</td><td class="r">${fmt(d)}</td><td class="r">${fmt(m)}</td></tr>`;
      $('#k-elem').textContent = num(tot); $('#k-elem-s').textContent = obras().length + ' obras';
      $('#k-dia').textContent = fmt(d); $('#k-mes').textContent = fmt(m);
    }
    $('#k-mes-s').textContent = `${+mesIni.slice(8)} al ${+hoy.slice(8)} de ${MESES[+hoy.slice(5, 7) - 1]}`;
    $('#moves').innerHTML = remisiones((f, o) => !obra || o === obra).slice(0, 8).map((r) => remHtml(r, !obra)).join('');
  };
  $('#f-obra').addEventListener('change', render);
  render();
  const pend = pedidos().filter((p) => p.estado === 'Pendiente');
  $('#k-pend').textContent = pend.length;
  $('#pend').innerHTML = pend.length ? pend.map((p) => `<div class="list-item"><div><div class="b">${esc(p.tipo)} · ${esc(p.obra)}</div>
    <div class="code">${p.items.reduce((a, i) => a + i.qty, 0)} elementos · ${dmy(p.fecha)}</div></div><span class="chip warn">Pendiente</span></div>`).join('')
    : '<p class="code" style="margin:0;font-size:13px">No hay pedidos pendientes.</p>';
  const enObras = existencias(null);
  $('#inv').innerHTML = elementos().map((e) => { const o = enObras[e.code] || 0;
    return `<tr><td class="code">${e.code}</td><td>${esc(e.name)}</td><td class="r">${num(e.inv)}</td><td class="r b">${num(o)}</td><td class="r">${num(e.inv - o)}</td><td class="r">${e.inv ? Math.round((o / e.inv) * 100) + ' %' : '–'}</td></tr>`; }).join('');
};

PAGES.liquidacion = function () {
  $('#cliente').textContent = `${DATA.cliente} · NIT ${DATA.nit}`;
  $('#f-obra').innerHTML = opciones(obras(), true);
  $('#k-ivap').textContent = 'IVA ' + ivaPct();
  $('#regla').textContent = `Se cobra el día de entrega${DATA.cobraDevolucion ? ' y el día de devolución' : ', no el de devolución'}. Valores con el precio de cada obra (Surco tiene precios especiales).`;
  const render = () => {
    const obra = $('#f-obra').value, ini = $('#f-ini').value, fin = $('#f-fin').value;
    if (!ini || !fin || ini > fin) { toast('Revisa las fechas del periodo.'); return; }
    let dias = 0, sub = 0;
    $('#t-periodo').textContent = `${dmy(ini)} al ${dmy(fin)}`;
    if (obra) {
      const L = liquidar(obra, ini, fin); dias = L.dias; sub = L.sub;
      const rows = L.rows.filter((r) => r.inicio || r.ent || r.dev || r.dias);
      $('#t-estado').textContent = 'Estado de cuenta · ' + obra;
      $('#h-estado').innerHTML = '<tr><th>Elemento</th><th class="r">Al inicio</th><th class="r">Entregas</th><th class="r">Devol.</th><th class="r">Al corte</th><th class="r">Días-elem.</th><th class="r">Valor día</th><th class="r">Valor</th></tr>';
      $('#estado').innerHTML = rows.map((r) => `<tr><td>${esc(elem(r.code).name)}</td><td class="r">${num(r.inicio)}</td><td class="r">${num(r.ent)}</td><td class="r">${num(r.dev)}</td><td class="r b">${num(r.corte)}</td><td class="r">${num(r.dias)}</td><td class="r code">${fmt(r.precio)}</td><td class="r b">${fmt(r.valor)}</td></tr>`).join('')
        + `<tr class="total"><td>Total</td><td></td><td></td><td></td><td class="r">${num(L.corte)}</td><td class="r">${num(dias)}</td><td></td><td class="r">${fmt(sub)}</td></tr>`;
    } else {
      let corte = 0;
      const rows = obras().map((o) => { const L = liquidar(o.name, ini, fin); dias += L.dias; sub += L.sub; corte += L.corte;
        return `<tr><td class="b">${esc(o.name)}</td><td class="r">${num(L.corte)}</td><td class="r">${num(L.dias)}</td><td class="r">${fmt(L.sub)}</td><td class="r">${fmt(L.sub * DATA.iva)}</td><td class="r b">${fmt(L.sub * (1 + DATA.iva))}</td></tr>`; }).join('');
      $('#t-estado').textContent = 'Facturación por obra';
      $('#h-estado').innerHTML = '<tr><th>Obra</th><th class="r">Elementos al corte</th><th class="r">Días-elem.</th><th class="r">Subtotal</th><th class="r">IVA</th><th class="r">Total</th></tr>';
      $('#estado').innerHTML = rows + `<tr class="total"><td>Total cliente</td><td class="r">${num(corte)}</td><td class="r">${num(dias)}</td><td class="r">${fmt(sub)}</td><td class="r">${fmt(sub * DATA.iva)}</td><td class="r">${fmt(sub * (1 + DATA.iva))}</td></tr>`;
    }
    $('#k-dias').textContent = num(dias); $('#k-sub').textContent = fmt(sub); $('#k-iva').textContent = fmt(sub * DATA.iva); $('#k-total').textContent = fmt(sub * (1 + DATA.iva));
    $('#rems').innerHTML = remisiones((f, o) => f >= ini && f <= fin && (!obra || o === obra)).map((r) => remHtml(r, !obra)).join('') || '<p class="code" style="margin:0;font-size:13px">Sin entregas ni devoluciones en el periodo.</p>';
  };
  ['#f-obra', '#f-ini', '#f-fin'].forEach((s) => $(s).addEventListener('change', render));
  render();
  const renderPend = () => {
    const pend = pedidos().filter((p) => p.estado === 'Pendiente');
    $('#pendientes').innerHTML = pend.map((p) => `<div class="alert-bar"><span class="chip" style="background:#F2B705">Pedido nuevo</span>
      <div style="flex:1 1 260px;font-size:14px;line-height:1.5"><b>${esc(p.tipo)} · ${esc(p.obra)} · ${dmy(p.fecha)}</b><br>
      <span style="color:#D4D4D8">${p.items.map((i) => i.qty + ' × ' + esc(elem(i.code).name)).join(', ')}</span></div>
      <button class="btn primary" data-ok="${p.id}">Aprobar y registrar</button><button class="btn ghost" data-no="${p.id}">Rechazar</button></div>`).join('');
  };
  $('#pendientes').addEventListener('click', (e) => {
    const ok = e.target.dataset.ok, no = e.target.dataset.no; if (!ok && !no) return;
    const p = pedidos().find((x) => String(x.id) === (ok || no));
    save('pedidos', pedidos().map((x) => (x === p || String(x.id) === (ok || no) ? { ...x, estado: ok ? 'Aprobado' : 'Rechazado' } : x)));
    if (ok && p) save('movs_extra', [...load('movs_extra', []), ...p.items.map((i) => [p.fecha, p.obra, i.code, p.tipo.startsWith('Entrega') ? 'E' : 'D', i.qty, 'Portal'])]);
    toast(ok ? 'Pedido aprobado y registrado en los movimientos.' : 'Pedido rechazado.'); renderPend(); render();
  });
  renderPend();
  $('#pdf').addEventListener('click', () => window.print());
  $('#correo').addEventListener('click', () => toast('En la versión final, el estado de cuenta se envía por correo a la obra.'));
};

PAGES.admin = function () {
  const enObras = () => existencias(null);
  const renderObras = () => {
    $('#obras').innerHTML = obras().map((o) => { const n = Object.values(existencias(o.name)).reduce((a, b) => a + b, 0);
      const esp = DATA.especiales[o.name] ? Object.keys(DATA.especiales[o.name]).length + ' precios especiales' : (o.disc ? '−' + o.disc + ' % general' : 'Lista');
      return `<tr><td class="b">${esc(o.name)}</td><td>${esc(o.res || '—')}</td><td>${o.inicio ? dmy(o.inicio) : '—'}</td><td class="r b">${num(n)}</td><td class="r">${fmt(costoDiario(o.name))}</td><td>${esp}</td>
      <td class="r"><select aria-label="Estado de ${esc(o.name)}" data-obra="${esc(o.name)}" style="height:36px;border:1px solid #D4D4D8;border-radius:8px;padding:0 8px">
      ${['Activa', 'Suspendida', 'Finalizada'].map((s) => `<option${s === o.estado ? ' selected' : ''}>${s}</option>`).join('')}</select></td></tr>`; }).join('');
    $('#n-obras').textContent = obrasActivas().length + ' activas de ' + obras().length;
  };
  $('#obras').addEventListener('change', (e) => { const ob = e.target.dataset.obra; if (!ob) return;
    save('obra_estado', { ...load('obra_estado', {}), [ob]: e.target.value }); renderObras(); toast('Estado actualizado.'); });
  $('#add-obra').addEventListener('click', () => {
    const name = $('#o-name').value.trim(); if (!name) { toast('Escribe el nombre de la obra.'); return; }
    if (obras().some((o) => o.name.toLowerCase() === name.toLowerCase())) { toast('Ya existe una obra con ese nombre.'); return; }
    save('obras_extra', [...load('obras_extra', []), { name, res: $('#o-res').value.trim(), inicio: $('#o-ini').value, estado: 'Activa', disc: +$('#o-disc').value || 0 }]);
    ['#o-name', '#o-res', '#o-ini', '#o-disc'].forEach((s) => ($(s).value = ''));
    renderObras(); toast('Obra agregada. Ya aparece en pedidos, cotizaciones y liquidación.');
  });
  const renderPrecios = () => {
    const eo = enObras();
    $('#precios').innerHTML = elementos().map((e) => `<tr><td class="code">${e.code}</td><td>${esc(e.name)}</td>
      <td class="r"><input class="qty" style="width:120px" type="number" min="0" value="${e.price}" data-code="${e.code}" data-k="price" aria-label="Valor diario de ${esc(e.name)}"></td>
      <td class="r"><input class="qty" type="number" min="0" value="${e.inv}" data-code="${e.code}" data-k="inv" aria-label="Inventario total de ${esc(e.name)}"></td>
      <td class="r">${num(e.inv - (eo[e.code] || 0))}</td></tr>`).join('');
  };
  $('#guardar').addEventListener('click', () => {
    const o = load('precios', {});
    document.querySelectorAll('#precios input[data-code]').forEach((i) => { o[i.dataset.code] = { ...(o[i.dataset.code] || {}), [i.dataset.k]: +i.value || 0 }; });
    save('precios', o); renderPrecios(); renderObras(); toast('Cambios guardados. Cotizaciones y liquidaciones ya usan los nuevos valores.');
  });
  $('#reset').addEventListener('click', () => { ['precios', 'obras_extra', 'obra_estado', 'movs_extra', 'pedidos'].forEach((k) => save(k, k === 'pedidos' || k === 'obras_extra' || k === 'movs_extra' ? [] : {}));
    renderObras(); renderPrecios(); toast('Se restauraron los datos del Excel.'); });
  $('#esp-nota').textContent = 'Precios especiales vigentes: ' + Object.entries(DATA.especiales).map(([o, m]) => `${o} (${Object.entries(m).map(([c, p]) => elem(c).name + ' ' + fmt(p)).join(', ')})`).join('; ') + '. El resto de obras paga precio de lista.';
  $('#cli').innerHTML = `<b>${esc(DATA.cliente)}</b> · NIT ${esc(DATA.nit)}<br>IVA ${ivaPct()} · se cobra el día de entrega${DATA.cobraDevolucion ? ' y el de devolución' : ''}.<br><span class="code">Datos cargados del Excel de control al ${largo(DATA.actualizado)}.</span>`;
  renderObras(); renderPrecios();
  $('#canal').textContent = NTFY_TOPIC;
  $('#probar').addEventListener('click', () => {
    avisar({ title: 'Prueba · Portal de andamios', message: 'Si ves esto, los avisos de pedidos nuevos te van a llegar al celular.', tags: ['white_check_mark'], priority: 3, page: 'admin.html' })
      .then(() => toast('Aviso de prueba enviado. Revisa la app ntfy en tu celular.'))
      .catch(() => toast('No se pudo enviar el aviso. Revisa la conexión a internet.'));
  });
};

PAGES.devolucion = function () {
  const tb = $('#items');
  $('#obra').innerHTML = opciones(obrasActivas());
  $('#fecha').value = isoMas(isoHoy(), 1);
  const update = () => {
    let n = 0, pasa = false;
    tb.querySelectorAll('input').forEach((i) => { const v = +i.value || 0; n += v; if (v > +i.dataset.max) pasa = true; });
    $('#sum-n').textContent = n;
    const f = $('#fecha').value, enVac = f && f >= VACACIONES.desde && f <= VACACIONES.hasta, av = $('#aviso');
    const msgs = [];
    if (pasa) msgs.push('Hay cantidades mayores a lo que la obra tiene hoy. Revisa antes de enviar.');
    if (enVac) msgs.push('Esa fecha cae en vacaciones colectivas; la recogida se programa desde el 12 de enero de 2027.');
    av.style.display = msgs.length ? 'block' : 'none'; av.textContent = msgs.join(' ');
  };
  const pintar = () => {
    const ex = existencias($('#obra').value);
    const filas = elementos().filter((e) => ex[e.code] > 0);
    tb.innerHTML = filas.map((e) => `<tr><td>${esc(e.name)}</td><td class="r code">${ex[e.code]}</td>
      <td class="r"><input class="qty" type="number" min="0" max="${ex[e.code]}" value="0" data-code="${e.code}" data-max="${ex[e.code]}" aria-label="Devolver ${esc(e.name)}"></td></tr>`).join('')
      || '<tr><td colspan="3" class="code">Esta obra no tiene equipo registrado hoy.</td></tr>';
    tb.querySelectorAll('input').forEach((i) => i.addEventListener('input', update));
    update();
  };
  $('#obra').addEventListener('change', pintar); $('#fecha').addEventListener('input', update);
  pintar();
  $('#enviar').addEventListener('click', () => {
    const items = [...tb.querySelectorAll('input')].filter((i) => +i.value > 0).map((i) => `• ${i.value} × ${elem(i.dataset.code).name}`);
    if (!items.length) { toast('Escribe cuántos elementos vas a devolver.'); return; }
    const total = [...tb.querySelectorAll('input')].reduce((a, i) => a + (+i.value || 0), 0);
    const texto = ['📦 *ANUNCIO DE DEVOLUCIÓN*', '', `*Obra:* ${$('#obra').value}`, `*Fecha de devolución:* ${dmy($('#fecha').value)}`,
      `*Motivo:* ${$('#motivo').value}`, $('#quien').value.trim() ? `*Entrega:* ${$('#quien').value.trim()}` : '', '',
      `*Elementos (${total}):*`, ...items, $('#obs').value.trim() ? `\n*Observaciones:* ${$('#obs').value.trim()}` : '',
      '', '_Enviado desde el Portal de andamios_'].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
    abrirWhatsApp(texto);
  });
};

PAGES.incidente = function () {
  $('#obra').innerHTML = opciones(obrasActivas());
  $('#enviar').addEventListener('click', () => {
    const desc = $('#desc').value.trim();
    if (!desc) { $('#error').textContent = 'Cuenta brevemente qué pasó antes de enviar.'; $('#desc').focus(); return; }
    $('#error').textContent = '';
    const ahora = new Date();
    const texto = ['🚨 *REPORTE DE INCIDENTE*', '', `*Urgencia:* ${$('#urgencia').value}`, `*Tipo:* ${$('#tipo').value}`, `*Obra:* ${$('#obra').value}`,
      `*Fecha y hora:* ${dmy(isoHoy())} ${pad(ahora.getHours())}:${pad(ahora.getMinutes())}`,
      $('#quien').value.trim() ? `*Reporta:* ${$('#quien').value.trim()}` : '', '', `*Qué pasó:*`, desc,
      $('#elems').value.trim() ? `\n*Elementos afectados:* ${$('#elems').value.trim()}` : '', '', '_Enviado desde el Portal de andamios_']
      .filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
    abrirWhatsApp(texto);
  });
};

document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.role === 'admin' && !isAdmin()) { location.replace('index.html?login=admin'); return; }
  document.querySelectorAll('.as-of').forEach((el) => (el.textContent = largo(DATA.actualizado)));
  renderSide(); renderVacaciones();
  const p = PAGES[document.body.dataset.page]; if (p) p();
});
