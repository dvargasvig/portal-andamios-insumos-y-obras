/* Portal de andamios – Insumos y Obras (prototipo de validación)
   Todo corre en el navegador. Los cambios se guardan solo en este navegador (localStorage). */

const IVA = 0.19;

const ELEMENTOS_BASE = [
  { code: 'AND-001', name: 'Vertical 1.00 m', price: 350 },
  { code: 'AND-002', name: 'Vertical 2.00 m', price: 630 },
  { code: 'AND-003', name: 'Horizontal 1.40 m', price: 420 },
  { code: 'AND-004', name: 'Horizontal 3.00 m', price: 630 },
  { code: 'AND-005', name: 'Diagonal 1.40 m', price: 480 },
  { code: 'AND-006', name: 'Diagonal 3.00 m', price: 630 },
  { code: 'AND-007', name: 'Plataforma 1.40 m', price: 1160 },
  { code: 'AND-008', name: 'Plataforma 3.00 m', price: 2000 },
  { code: 'AND-009', name: 'Rueda 8"', price: 1580 },
  { code: 'AND-010', name: 'Base collarín', price: 330 },
  { code: 'AND-011', name: 'Tornillo nivelador', price: 540 }
];

const OBRAS_BASE = [
  { name: '1234 Wellnest', addr: '[Dirección]', res: '[Residente]', disc: 0, status: 'Activa' },
  { name: '[Obra 2]', addr: '[Dirección]', res: '[Residente]', disc: 10, status: 'Activa' },
  { name: '[Obra 3]', addr: '[Dirección]', res: '[Residente]', disc: 0, status: 'Suspendida' },
  { name: '[Obra 4]', addr: '[Dirección]', res: '[Residente]', disc: 0, status: 'Finalizada' }
];

/* Movimientos reales de 1234 Wellnest (remisiones de noviembre 2026) */
const MOVIMIENTOS = [
  { date: '26/11', kind: 'Devolución', detail: 'Recibió Daniel Vargas', qty: -9 },
  { date: '23/11', kind: 'Devolución por daño', detail: '2 vert., 2 horiz., 2 diag., 4 plat.', qty: -10 },
  { date: '23/11', kind: 'Entrega', detail: '2 vert., 12 horiz., 2 diag., 4 plat.', qty: 20 },
  { date: '09/11', kind: 'Entrega', detail: '3 plataformas 3.00 m', qty: 3 },
  { date: '05/11', kind: 'Entrega', detail: 'Montaje inicial', qty: 88 }
];

/* Estado de cuenta noviembre 2026 – 1234 Wellnest: [código, entregas, devoluciones, al corte, días-elemento] */
const LIQ_NOV = [
  ['AND-001', 8, 0, 8, 208], ['AND-002', 18, 4, 14, 410], ['AND-003', 14, 0, 14, 364],
  ['AND-004', 30, 6, 24, 534], ['AND-006', 10, 4, 6, 202], ['AND-007', 3, 0, 3, 78],
  ['AND-008', 12, 5, 7, 196], ['AND-010', 8, 0, 8, 208], ['AND-011', 8, 0, 8, 208]
];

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

/* ---------- almacenamiento local ---------- */
function load(key, fallback) {
  try { const v = localStorage.getItem('io_' + key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('io_' + key, JSON.stringify(value)); } catch (e) { /* sin almacenamiento */ }
}
const elementos = () => load('elementos', ELEMENTOS_BASE);
const obras = () => load('obras', OBRAS_BASE);
const pedidos = () => load('pedidos', []);
const precio = (code) => (elementos().find((e) => e.code === code) || {}).price || 0;
const nombre = (code) => (elementos().find((e) => e.code === code) || {}).name || code;

/* ---------- utilidades ---------- */
const $ = (sel) => document.querySelector(sel);
const fmt = (n) => '$' + Math.round(n).toLocaleString('es-CO');
const num = (n) => (n ? n.toLocaleString('es-CO') : '–');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---------- menú lateral ---------- */
const MENUS = {
  ingeniero: { title: 'Ingeniero', who: 'Ing. [Nombre del ingeniero]<br><span>1234 Wellnest</span>', exit: 'Salir', links: [
    ['cotizar.html', 'Cotizar andamio'], ['pedido.html', 'Nuevo pedido'], ['pedido.html#mis-pedidos', 'Mis pedidos']] },
  admin: { title: 'Admin', who: 'Daniel Vargas<br><span>Administrador</span>', exit: 'Cerrar sesión', links: [
    ['liquidacion.html', 'Liquidación y estados de cuenta'], ['control.html', 'Control de andamios'], ['admin.html', 'Obras y precios'], ['notificacion.html', 'Aviso en el celular']] }
};
function renderSide() {
  const el = $('.side'); if (!el) return;
  const role = document.body.dataset.role, page = location.pathname.split('/').pop() || 'index.html';
  const m = MENUS[role];
  const links = m.links.map(([href, label]) =>
    `<a href="${href}"${href === page ? ' class="active" aria-current="page"' : ''}>${label}</a>`).join('');
  el.innerHTML = `<a href="index.html" aria-label="Inicio del portal"><img src="assets/logo.png" alt="Insumos y Obras"></a>
    <nav aria-label="Menú principal"><div class="group">${m.title}</div>${links}
    <div class="group">Sesión</div><a href="index.html" id="salir">${m.exit}</a></nav>
    <div class="who">${m.who}</div>`;
  $('#salir').addEventListener('click', () => { try { sessionStorage.removeItem('io_admin'); } catch (e) {} });
}

/* ---------- acceso de Admin ----------
   OJO: en un sitio estático la contraseña solo es una barrera de prototipo, no seguridad real.
   Para cambiarla, reemplaza ADMIN_HASH por el SHA-256 de la nueva contraseña. */
const ADMIN_HASH = '5ecbe1b3505b4244efdb0c5ca9995773488d61d218f45f92b1b321e8ed231ca6';
function isAdmin() { try { return sessionStorage.getItem('io_admin') === '1'; } catch (e) { return false; } }
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ---------- páginas ---------- */
const PAGES = {};

PAGES.pedido = function () {
  const tb = $('#items');
  tb.innerHTML = elementos().map((e) => `<tr><td class="code">${e.code}</td><td>${esc(e.name)}</td>
    <td class="r"><input class="qty" type="number" min="0" value="0" data-code="${e.code}" aria-label="Cantidad de ${esc(e.name)}"></td></tr>`).join('');
  $('#obra').innerHTML = obras().filter((o) => o.status === 'Activa').map((o) => `<option>${esc(o.name)}</option>`).join('');
  const pre = load('borrador', null);
  if (pre) { Object.entries(pre).forEach(([c, q]) => { const i = tb.querySelector(`[data-code="${c}"]`); if (i) i.value = q; }); save('borrador', null); }
  const update = () => {
    const qs = [...tb.querySelectorAll('input')].map((i) => +i.value || 0);
    const total = qs.reduce((a, b) => a + b, 0), refs = qs.filter((q) => q > 0).length;
    $('#sum-n').textContent = total; $('#sum-refs').textContent = `elementos · ${refs} referencia${refs === 1 ? '' : 's'}`;
    $('#sum-info').innerHTML = `${esc($('#tipo').value)}<br>${esc($('#obra').value)} · ${$('#fecha').value.split('-').reverse().join('/')}`;
  };
  document.querySelectorAll('#items input, #tipo, #obra, #fecha').forEach((i) => i.addEventListener('input', update));
  update();
  $('#enviar').addEventListener('click', () => {
    const items = [...tb.querySelectorAll('input')].filter((i) => +i.value > 0).map((i) => ({ code: i.dataset.code, qty: +i.value }));
    if (!items.length) { toast('Agrega al menos un elemento.'); return; }
    const p = { id: Date.now(), obra: $('#obra').value, tipo: $('#tipo').value, fecha: $('#fecha').value, items, estado: 'Pendiente' };
    save('pedidos', [p, ...pedidos()]);
    const n = items.reduce((a, i) => a + i.qty, 0), f = p.fecha.split('-').reverse().join('/');
    avisar({
      title: `Nuevo pedido · ${p.obra}`,
      message: `${p.tipo} para el ${f} · ${n} elementos\n` + items.map((i) => `${i.qty} × ${nombre(i.code)}`).join('\n')
    }).then(() => toast('Pedido enviado. Administración recibió el aviso en el celular.'))
      .catch(() => toast('Pedido guardado, pero no se pudo enviar el aviso al celular.'));
    renderRecent();
  });
  const renderRecent = () => {
    const mine = pedidos().slice(0, 3).map((p) => ({ date: p.fecha.split('-').reverse().slice(0, 2).join('/'), kind: p.tipo, count: p.items.reduce((a, i) => a + i.qty, 0) + ' elementos', status: p.estado }));
    const hist = [
      { date: '26/11', kind: 'Devolución', count: '9 elementos', status: 'Recibido' },
      { date: '23/11', kind: 'Devolución por daño', count: '10 elementos', status: 'Recibido' },
      { date: '23/11', kind: 'Entrega', count: '20 elementos', status: 'Entregado' }];
    $('#recent').innerHTML = [...mine, ...hist].map((r) => `<div class="list-item"><div><div class="b">${r.date} · ${esc(r.kind)}</div>
      <div class="code">${r.count}</div></div><span class="chip${r.status === 'Pendiente' ? ' warn' : ''}">${r.status}</span></div>`).join('');
  };
  renderRecent();
};

function despiece(largo, ancho, altura, apoyo) {
  const tramos = (d) => {
    d = Math.max(0, Number(d) || 0);
    const n3 = Math.floor(d / 3 + 1e-6), rem = Math.max(0, d - 3 * n3);
    const n14 = rem <= 0.001 ? 0 : Math.ceil(rem / 1.4);
    if (rem > 0.001 && 3 * (n3 + 1) <= 3 * n3 + 1.4 * n14) return { t3: n3 + 1, t14: 0 };
    return { t3: n3, t14: n14 };
  };
  const L = tramos(largo), W = tramos(ancho), lt = L.t3 + L.t14, wt = W.t3 + W.t14;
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
  const calc = () => {
    const d = despiece($('#largo').value, $('#ancho').value, $('#altura').value, $('#apoyo').value);
    const dias = Math.max(1, Math.round(+$('#dias').value || 1));
    let dia = 0, piezas = 0;
    const rows = elementos().filter((e) => d.q[e.code] > 0).map((e) => {
      const n = d.q[e.code]; dia += n * e.price; piezas += n;
      return `<tr><td>${esc(e.name)}</td><td class="r b">${n}</td><td class="r code">${fmt(e.price)}</td><td class="r">${fmt(n * e.price)}</td></tr>`;
    }).join('');
    const sub = dia * dias, c = (x) => x.toFixed(2).replace('.', ',');
    $('#rows').innerHTML = rows + `<tr class="total"><td>Total</td><td class="r">${piezas}</td><td></td><td class="r">${fmt(dia)}</td></tr>`;
    $('#resumen').textContent = `${c(d.realL)} × ${c(d.realW)} m · plataforma a ${d.h} m · ${d.cuerpos} cuerpo(s)${d.extra ? ' + tramo de 1 m' : ''} · ${d.patas} patas`;
    $('#k-dias').textContent = dias; $('#k-total').textContent = fmt(sub * (1 + IVA));
    $('#k-dia').textContent = fmt(dia); $('#k-mes').textContent = fmt(dia * 30);
    $('#k-sub').textContent = fmt(sub); $('#k-iva').textContent = fmt(sub * IVA);
    const al = $('#alerta');
    al.textContent = d.anclar ? 'Por su altura necesita anclaje o estabilizadores.' : 'Autoestable con estas medidas.';
    al.style.color = d.anclar ? '#F2B705' : '#86EFAC';
    window._ultimo = d.q;
  };
  document.querySelectorAll('#largo, #ancho, #altura, #dias, #apoyo').forEach((i) => i.addEventListener('input', calc));
  calc();
  $('#convertir').addEventListener('click', () => {
    save('borrador', Object.fromEntries(Object.entries(window._ultimo).filter(([, n]) => n > 0)));
    location.href = 'pedido.html';
  });
  $('#pdf').addEventListener('click', () => window.print());
};

PAGES.control = function () {
  const enObra = { 'AND-001': 8, 'AND-002': 14, 'AND-003': 14, 'AND-004': 24, 'AND-006': 6, 'AND-007': 3, 'AND-008': 7, 'AND-010': 8, 'AND-011': 8 };
  let tot = 0, dia = 0;
  const rows = Object.entries(enObra).map(([c, n]) => { tot += n; dia += n * precio(c);
    return `<tr><td>${esc(nombre(c))}</td><td class="r b">${n}</td><td class="r code">${fmt(precio(c))}</td><td class="r">${fmt(n * precio(c))}</td></tr>`; }).join('');
  $('#stock').innerHTML = rows + `<tr class="total"><td>Total</td><td class="r">${tot}</td><td></td><td class="r">${fmt(dia)}</td></tr>`;
  $('#k-elem').textContent = tot; $('#k-dia').textContent = fmt(dia); $('#k-mes').textContent = fmt(dia * 8);
  const pend = pedidos().filter((p) => p.estado === 'Pendiente');
  $('#k-pend').textContent = pend.length;
  $('#pend').innerHTML = pend.length ? pend.map((p) => `<div class="list-item"><div><div class="b">${esc(p.tipo)} · ${esc(p.obra)}</div>
    <div class="code">${p.items.reduce((a, i) => a + i.qty, 0)} elementos · ${p.fecha.split('-').reverse().join('/')}</div></div><span class="chip warn">Pendiente</span></div>`).join('')
    : '<p class="code" style="margin:0;font-size:13px">No hay pedidos pendientes. Haz uno desde la vista del ingeniero para probar.</p>';
  $('#moves').innerHTML = MOVIMIENTOS.map((m) => `<div class="list-item"><div><div class="b">${m.date} · ${m.kind}</div><div class="code">${m.detail}</div></div>
    <span class="${m.qty > 0 ? 'plus' : 'minus'}">${m.qty > 0 ? '+' : '−'}${Math.abs(m.qty)}</span></div>`).join('');
};

PAGES.liquidacion = function () {
  let dias = 0, sub = 0, ent = 0, dev = 0, cut = 0;
  const rows = LIQ_NOV.map(([c, i, o, k, d]) => { const v = d * precio(c); dias += d; sub += v; ent += i; dev += o; cut += k;
    return `<tr><td>${esc(nombre(c))}</td><td class="r">${num(i)}</td><td class="r">${num(o)}</td><td class="r b">${num(k)}</td><td class="r">${num(d)}</td><td class="r code">${fmt(precio(c))}</td><td class="r b">${fmt(v)}</td></tr>`; }).join('');
  $('#estado').innerHTML = rows + `<tr class="total"><td>Total</td><td class="r">${ent}</td><td class="r">${dev}</td><td class="r">${cut}</td><td class="r">${num(dias)}</td><td></td><td class="r">${fmt(sub)}</td></tr>`;
  $('#k-dias').textContent = num(dias); $('#k-sub').textContent = fmt(sub); $('#k-iva').textContent = fmt(sub * IVA); $('#k-total').textContent = fmt(sub * (1 + IVA));
  $('#rems').innerHTML = MOVIMIENTOS.map((m) => `<div class="list-item"><span><b>${m.date}</b> · ${m.kind}</span><span class="${m.qty > 0 ? 'plus' : 'minus'}">${m.qty > 0 ? '+' : '−'}${Math.abs(m.qty)}</span></div>`).join('');
  const renderPend = () => {
    const pend = pedidos().filter((p) => p.estado === 'Pendiente');
    $('#pendientes').innerHTML = pend.length ? pend.map((p) => `<div class="alert-bar"><span class="chip" style="background:#F2B705">Pedido nuevo</span>
      <div style="flex:1 1 260px;font-size:14px;line-height:1.5"><b>${esc(p.tipo)} · ${esc(p.obra)} · ${p.fecha.split('-').reverse().join('/')}</b><br>
      <span style="color:#D4D4D8">${p.items.map((i) => i.qty + ' × ' + esc(nombre(i.code))).join(', ')}</span></div>
      <button class="btn primary" data-ok="${p.id}">Aprobar y generar remisión</button><button class="btn ghost" data-no="${p.id}">Rechazar</button></div>`).join('')
      : '<div class="card pad" style="font-size:14px;color:#52525B">No hay pedidos por aprobar. Cuando un ingeniero envíe uno, aparece aquí y te llega el aviso al celular.</div>';
  };
  $('#pendientes').addEventListener('click', (e) => {
    const ok = e.target.dataset.ok, no = e.target.dataset.no; if (!ok && !no) return;
    save('pedidos', pedidos().map((p) => (String(p.id) === (ok || no) ? { ...p, estado: ok ? 'Aprobado' : 'Rechazado' } : p)));
    toast(ok ? 'Pedido aprobado. Se generó la remisión.' : 'Pedido rechazado. Se avisó al ingeniero.'); renderPend();
  });
  renderPend();
  $('#pdf').addEventListener('click', () => window.print());
  $('#correo').addEventListener('click', () => toast('En la versión final, el estado de cuenta se envía por correo a la obra.'));
};

PAGES.admin = function () {
  const renderObras = () => {
    $('#obras').innerHTML = obras().map((o, i) => `<tr><td><div class="b">${esc(o.name)}</div><div class="code" style="font-size:12px">${esc(o.addr)}</div></td>
      <td>${esc(o.res)}</td><td>${o.disc ? '−' + o.disc + ' % general' : 'Lista'}</td>
      <td><span class="chip ${o.status === 'Activa' ? 'ok' : o.status === 'Suspendida' ? 'warn' : ''}">${o.status}</span></td>
      <td class="r"><select aria-label="Estado de ${esc(o.name)}" data-i="${i}" style="height:36px;border:1px solid #D4D4D8;border-radius:8px;padding:0 8px">
      ${['Activa', 'Suspendida', 'Finalizada'].map((s) => `<option${s === o.status ? ' selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('');
    $('#n-obras').textContent = obras().filter((o) => o.status === 'Activa').length + ' activas';
  };
  $('#obras').addEventListener('change', (e) => { const i = e.target.dataset.i; if (i == null) return;
    const list = obras(); list[i].status = e.target.value; save('obras', list); renderObras(); toast('Estado actualizado.'); });
  $('#add-obra').addEventListener('click', () => {
    const name = $('#o-name').value.trim(); if (!name) { toast('Escribe el nombre de la obra.'); return; }
    save('obras', [{ name, addr: $('#o-addr').value.trim() || '[Dirección]', res: $('#o-res').value.trim() || '[Residente]', disc: +$('#o-disc').value || 0, status: 'Activa' }, ...obras()]);
    ['#o-name', '#o-addr', '#o-res', '#o-disc'].forEach((s) => ($(s).value = ''));
    renderObras(); toast('Obra agregada. Ya aparece en pedidos y cotizaciones.');
  });
  const renderPrecios = () => {
    $('#precios').innerHTML = elementos().map((e, i) => `<tr><td class="code">${e.code}</td><td>${esc(e.name)}</td>
      <td class="r"><input class="qty" style="width:120px" type="number" min="0" value="${e.price}" data-i="${i}" aria-label="Valor diario de ${esc(e.name)}"></td>
      <td class="r"><input class="qty" type="number" min="0" placeholder="[N]" aria-label="Inventario total de ${esc(e.name)}"></td></tr>`).join('');
  };
  $('#guardar').addEventListener('click', () => {
    const list = elementos();
    document.querySelectorAll('#precios input[data-i]').forEach((inp) => { list[inp.dataset.i].price = +inp.value || 0; });
    save('elementos', list); toast('Precios guardados. Cotizaciones y liquidaciones ya usan los nuevos valores.');
  });
  $('#reset').addEventListener('click', () => { save('elementos', ELEMENTOS_BASE); save('obras', OBRAS_BASE); renderObras(); renderPrecios(); toast('Se restauraron los datos de ejemplo.'); });
  renderObras(); renderPrecios();
  $('#canal').textContent = NTFY_TOPIC;
  $('#probar').addEventListener('click', () => {
    avisar({ title: 'Prueba · Portal de andamios', message: 'Si ves esto, los avisos de pedidos nuevos te van a llegar al celular.', tags: ['white_check_mark'], priority: 3, page: 'admin.html' })
      .then(() => toast('Aviso de prueba enviado. Revisa la app ntfy en tu celular.'))
      .catch(() => toast('No se pudo enviar el aviso. Revisa la conexión a internet.'));
  });
};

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

document.addEventListener('DOMContentLoaded', () => {
  if (document.body.dataset.role === 'admin' && !isAdmin()) { location.replace('index.html?login=admin'); return; }
  renderSide();
  const p = PAGES[document.body.dataset.page]; if (p) p();
});
