/* Pantallas, navegación e interacción */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let idioma = 'es'; try { idioma = localStorage.getItem('verificador-idioma') === 'en' ? 'en' : 'es'; } catch (_) { /* sin almacenamiento */ }
let T = TEXTOS[idioma], resultado = null, vista = null, reloj = 0, turno = 0;

const fecha = f => { const [a, m, d] = f.split('-'); return `${+d} ${T.meses[m - 1]} ${a}`; };
const hora = d => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${idioma === 'es' ? (d.getHours() < 12 ? 'a. m.' : 'p. m.') : (d.getHours() < 12 ? 'AM' : 'PM')}`;
const enlace = c => location.protocol === 'file:' ? c : `${location.href.split('#')[0]}#/verificar/${c}`;

const TRAZOS = {
  camara: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 20 19H4a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 4 8z"/><circle cx="12" cy="13" r="3.200"/>',
  buscar: '<circle cx="11" cy="11" r="7.500"/><path d="m16.500 16.500 4.500 4.500M8.500 9.500v3M11 9.500v3M13.500 9.500v3"/>',
  sello: '<path d="m12 2.500 2.300 1.700 2.900-.2.900 2.700 2.400 1.600-.9 2.700.9 2.700-2.400 1.600-.9 2.700-2.900-.2L12 21.500l-2.300-1.700-2.900.2-.9-2.700L3.500 15.700l.9-2.700-.9-2.700 2.400-1.600.9-2.700 2.900.2z"/><path d="m8.800 12 2.200 2.200 4.200-4.400"/>',
  calendario: '<path d="M12 20H5a2 2 0 0 1-2-2V6.500a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2V11M3 9h17M7.500 2.500v4M15.500 2.500v4"/><circle cx="17.500" cy="17" r="4.500"/><path d="M17.500 14.800V17l1.500 1"/>',
  escudo: '<path d="M12 2.500 4 5.500v6c0 5 3.400 8.500 8 10 4.600-1.500 8-5 8-10v-6z"/><path d="M9 11h6v4.500H9zM10.200 11V9.500a1.800 1.800 0 0 1 3.600 0V11"/>',
  candado: '<rect x="4.500" y="10" width="15" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14.500v2"/>',
  ok: '<path d="m6 12.500 4 4 8-8.500"/>', no: '<path d="m7 7 10 10M17 7 7 17"/>', ojo: '<path d="M12 6v7.500M12 17.500v.1"/>', atras: '<path d="M19 12H5M11 6l-6 6 6 6"/>', imagen: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.500" cy="9.500" r="1.500"/><path d="m21 16-5-5-9 9"/>'
};
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${TRAZOS[n]}</svg>`;
const tono = { vigente: 'bien', vencida: 'medio', rectificada: 'medio', revocada: 'mal', alterada: 'mal', inexistente: 'neutro' };
const SIMBOLO = { bien: 'ok', medio: 'ojo', mal: 'no', neutro: 'ojo' };

/* ---------- Estructura ---------- */
const cabecera = () => `<header class="cabecera"><a class="marca" href="#/"><img src="assets/img/logo-medit-h.png" alt="MEDIT" width="136" height="38"><span>${T.marca}</span></a>
  <nav><a href="#/ayuda">${T.ayuda}</a><button class="idioma" data-acc="idioma" aria-label="${idioma.toUpperCase()}. ${T.idioma}">${idioma.toUpperCase()}</button></nav></header>`;
function montar(clase, html, foco) {
  document.documentElement.lang = idioma; document.body.className = clase;
  $('#app').innerHTML = `<a class="saltar" href="#contenido" data-acc="saltar">${T.saltar}</a><div class="marco">${cabecera()}<main id="contenido" tabindex="-1">${html}</main></div>
    <p class="demo">${T.demo} <a href="#/ejemplos">${T.probar}</a> · <a href="${esc(Ecosistema.url('medit'))}">${T.ecosistema}</a></p>`;
  const h = $('h1'); document.title = `${clase === 'portada' ? '' : h.textContent + ' · '}${T.marca} · MEDIT`;
  if (foco) { scrollTo(0, 0); h.tabIndex = -1; h.focus({ preventScroll: true }); }
}

/* ---------- Pantallas ---------- */
const pantallas = {
  portada: f => montar('portada', `<div class="hero"><h1>${T.h1}</h1><p>${T.sub}</p></div>
    <section class="panel"><div class="por-qr"><span class="visor" aria-hidden="true">${ico('camara')}</span><button class="btn pri" data-acc="escanear">${T.escanear}</button></div>
    <form class="por-codigo" data-form="buscar" novalidate><div class="entrada">${ico('buscar')}<input name="codigo" aria-label="${T.placeholder}" placeholder="${T.placeholder}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="error-codigo"></div>
    <p class="error" id="error-codigo" role="alert"></p><button class="btn">${T.verificar}</button></form></section>
    <ul class="garantias">${[['sello', 'autenticidad'], ['calendario', 'vigencia'], ['escudo', 'privacidad']].map(([i, k]) => `<li><a href="#/ayuda/${k}">${ico(i)}${T[k]}</a></li>`).join('')}</ul>
    <footer class="emisoras"><span>${T.emisoras}</span><span class="emisora"><img src="${DATOS.emisor.escudo}" alt="" width="40" height="50"><b>Universidad de<br>Cundinamarca</b></span></footer>`, f),

  ayuda: (f, abierta) => {
    montar('texto', `<h1>${T.aTitulo}</h1><p class="bajada">${T.aSub}</p><section class="faq">${T.faq.map(([k, p, r]) => `<details id="faq-${k}"${k === abierta ? ' open' : ''}><summary>${p}</summary><p>${r}</p></details>`).join('')}</section>
      <div class="acciones"><a class="btn pri" href="#/">${T.volver}</a><a class="enlace" href="#/ejemplos">${T.probar}</a></div>`, f);
    const d = abierta && document.getElementById('faq-' + abierta); if (d && f) { d.scrollIntoView({ block: 'center' }); $('summary', d).focus({ preventScroll: true }); }
  },

  ejemplos: f => montar('texto', `<h1>${T.eTitulo}</h1><p class="bajada">${T.eSub}</p><ul class="ejemplos">${Api.ejemplos().map(e => `<li>${QR.svg(enlace(e.codigo), T.qrDe(e.codigo))}<div><b>${T.eEstado[e.codigo]}</b><span>${T.tipos[e.tipo]}</span><code>${e.codigo}</code>${e.autorizacion ? `<small>${T.eAut}: ${e.autorizacion}</small>` : ""}<a class="enlace" href="#/verificar/${e.codigo}" aria-label="${T.abrir} ${e.codigo}">${T.abrir}</a></div></li>`).join('')}</ul>
      <div class="acciones"><a class="btn pri" href="#/">${T.volver}</a></div>`, f),

  resultado: f => montar('ficha', htmlResultado(resultado), f)
};

const chequeo = (t, s) => `<li class="${t}"><span>${ico(SIMBOLO[t])}</span>${s}</li>`;
function htmlResultado(r) {
  const t = tono[r.estado], e = r.estado, hay = !!r.tipo;
  const detalle = { vigente: T.verificada(hora(r.hora)), vencida: T.dVencida(fecha(r.vence || '2000-01-01')), revocada: T.dRevocada(fecha(r.fechaEstado || '2000-01-01')), rectificada: T.dRectificada(fecha(r.fechaEstado || '2000-01-01')), alterada: T.dAlterada, inexistente: T.dInexistente(esc(r.codigo)) }[e];
  const banda = `<section class="banda ${t}"><span class="signo">${ico(SIMBOLO[t])}</span><div><h1>${T[e]}</h1><p>${detalle}</p></div></section>`;
  const otra = `<a class="enlace" href="#/">${T.otra}</a>`, contactar = `<button class="btn pri" data-acc="contactar">${T.contactar}</button>`;
  if (e === 'inexistente') return `${banda}<section class="tarjeta"><h2>${T.revisa}</h2><ul class="consejos"><li>${T.r1}</li><li>${T.r2}</li><li>${T.r3}</li></ul><div class="acciones"><a class="btn pri" href="#/">${T.otra}</a><button class="enlace" data-acc="contactar">${T.contactar}</button></div></section>`;

  const checks = e === 'alterada' ? (r.porSello ? '' : chequeo('bien', T.cRegistro)) + chequeo('mal', T.cAlterada)
    : chequeo('bien', T.cEmitida) + chequeo('bien', T.cIntegra) + (e === 'revocada' ? chequeo('mal', T.cRevocada) : chequeo('bien', T.cNoRevocada)) + (e === 'vencida' ? chequeo('medio', T.cVencida) : e === 'rectificada' ? chequeo('medio', T.cReemplazada) : '');
  const nota = { revocada: T.sRevocada, vencida: T.sVencida, rectificada: T.sRectificada, alterada: T.sAlterada }[e];
  const dato = (a, b) => `<div><dt>${a}:</dt><dd>${b}</dd></div>`;
  return `${banda}<section class="tarjeta"><div class="cuerpo"><div class="datos"><img src="${DATOS.emisor.escudo}" alt="${DATOS.emisor.nombre}" width="60" height="75">
    <dl>${hay ? dato(T.tipo, T.tipos[r.tipo]) + dato(T.nombre, esc(r.nombre)) + dato(T.emitida, fecha(r.emitida)) + dato(T.hasta, r.vence ? fecha(r.vence) : T.sinVence) : dato(T.codigo, r.codigo)}</dl></div>
    <div class="checks"><h2>${T.comprobaciones}</h2><ul>${checks}</ul>${nota ? `<div class="nota"><b>${T.significa}</b><p>${nota}</p></div>` : ''}</div></div>
    ${hay ? `<div class="titular" id="titular" aria-live="polite">${htmlTitular()}</div>` : ''}
    <details class="tecnico"><summary>${T.tecnico}</summary><dl><div><dt>${T.codigo}</dt><dd>${r.codigo}</dd></div>${r.huella ? `<div><dt>${T.huella}</dt><dd>${r.huella}</dd></div>` : ''}${r.porSello && r.huella ? `<div><dt>${T.origen}</dt><dd>${T.selloPortal}</dd></div>` : ''}${r.registros.map(x => `<div><dt>${T.registro} ${x.n} · ${T.eventos[x.evento]} · ${fecha(x.fecha)}</dt><dd>${T.sello}: ${x.sello}</dd></div>`).join('')}</dl></details>
    <div class="acciones">${e === 'vigente' || e === 'vencida' ? `<button class="btn pri" data-acc="descargar">${T.descargar}</button>` : e === 'rectificada' ? `<a class="btn pri" href="#/verificar/${r.reemplazo}">${T.verNueva}</a>` : contactar}${otra}</div></section>`;
}
function htmlTitular(modo) {
  if (vista) return `${ico('candado')}<div><b>${T.autorizada}</b><p>${T.disponible(hora(vista.hasta))}</p><dl>${[[T.titular, vista.titular], [T.documento, vista.documento], vista.campo && [T.campo, T.campos[vista.campo]], vista.rea && [T.resultado, vista.rea]].filter(Boolean).map(([a, b]) => `<div><dt>${a}:</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><button class="enlace" data-acc="ocultar">${T.ocultar}</button></div>`;
  if (modo === 'pedir') return `${ico('candado')}<form data-form="autorizar" novalidate><label for="clave">${T.claveLbl}</label><div class="fila"><input id="clave" name="clave" inputmode="numeric" maxlength="6" autocomplete="one-time-code" aria-describedby="error-clave"><button class="btn">${T.ver}</button><button type="button" class="enlace" data-acc="ocultar">${T.cancelar}</button></div><p class="error" id="error-clave" role="alert"></p></form>`;
  return `${ico('candado')}<div><b>${T.protegidos}</b><p>${T.protegidosSub}</p></div><button class="enlace" data-acc="pedir">${T.tengo}</button>`;
}
function cerrarVista() { vista = null; clearTimeout(reloj); }

/* ---------- Navegación ---------- */
async function navegar(foco = true) {
  const mio = ++turno, [ruta = '', dato = '', sello = ''] = location.hash.replace(/^#\/?/, '').split('/');
  if (!(foco === false)) { cerrarVista(); resultado = null; if ($('#dialogo').open) $('#dialogo').close(); }
  if (ruta === 'verificar' && dato) {
    if (resultado) return pantallas.resultado(false);
    let d = sello ? `${dato}/${sello}` : dato; try { d = decodeURIComponent(d); } catch (_) { /* se usa tal cual */ }
    const codigo = Api.extraerCodigo(d) || d.slice(0, 40);
    montar('ficha', `<section class="banda espera" role="status"><span class="giro"></span><div><h1>${T.cargando}</h1><p>${esc(codigo.split('/')[0])}</p></div></section>`, true);
    try { const r = await Api.verificar(codigo); if (mio !== turno) return; resultado = r; pantallas.resultado(true); }
    catch (_) { if (mio === turno) montar('ficha', `<section class="banda neutro"><span class="signo">${ico('ojo')}</span><div><h1>${T.error}</h1></div></section><div class="acciones"><button class="btn pri" data-acc="reintentar">${T.reintentar}</button></div>`, true); }
    return;
  }
  (ruta === 'ayuda' ? pantallas.ayuda : ruta === 'ejemplos' ? pantallas.ejemplos : pantallas.portada)(foco, dato);
}
const irA = codigo => { const h = '#/verificar/' + codigo; if (location.hash === h) navegar(); else location.hash = h; };
function aviso(s) { const a = $('#aviso'); a.textContent = s; a.classList.add('ver'); clearTimeout(aviso.t); aviso.t = setTimeout(() => { a.classList.remove('ver'); a.textContent = ''; }, 3500); }
function dialogo(titulo, html) {
  const d = $('#dialogo'); d.innerHTML = `<div class="dlg-cab"><h2 id="dlg-t">${titulo}</h2><button class="cerrar" data-acc="cerrar" aria-label="${T.cerrar}">${ico('no')}</button></div>${html}`;
  if (!d.open) d.showModal(); return d;
}

/* ---------- Acciones ---------- */
function alLeer(texto) {
  const codigo = Api.extraerCodigo(texto);
  if (!codigo) { $('#qr-estado').textContent = T.qAjeno; return false; }
  $('#dialogo').close(); irA(codigo); return true;
}
const acciones = {
  saltar(_, ev) { ev.preventDefault(); $('#contenido').focus(); },
  idioma() {
    const codigo = $('[data-form=buscar] input')?.value; idioma = idioma === 'es' ? 'en' : 'es'; T = TEXTOS[idioma];
    try { localStorage.setItem('verificador-idioma', idioma); } catch (_) { /* sin almacenamiento */ }
    navegar(false); if (codigo) $('[data-form=buscar] input').value = codigo; $('.idioma').focus();
  },
  async escanear() {
    const d = dialogo(T.qTitulo, `<div class="camara"><video playsinline muted></video><span class="mira" aria-hidden="true"></span></div><p id="qr-estado" role="status">${T.qAbriendo}</p><label class="btn">${ico('imagen')}${T.qImagen}<input type="file" accept="image/*" id="qr-archivo"></label>`);
    const caja = $('.camara', d), estado = $('#qr-estado');
    try { await Lector.iniciar($('video', d), alLeer); if (estado.isConnected && estado.textContent === T.qAbriendo) estado.textContent = T.qApunta; }
    catch (_) { if (caja.isConnected) { caja.hidden = true; estado.textContent = T.qNoCamara; } }
  },
  cerrar: () => $('#dialogo').close(),
  reintentar: () => navegar(),
  pedir() { $('#titular').innerHTML = htmlTitular('pedir'); $('#clave').focus(); },
  ocultar() { cerrarVista(); $('#titular').innerHTML = htmlTitular(); $('[data-acc=pedir]').focus(); },
  descargar() { const r = resultado; Comprobante.descargar(r, enlace(r.ref), T, fecha, `${fecha([r.hora.getFullYear(), r.hora.getMonth() + 1, r.hora.getDate()].join('-'))}, ${hora(r.hora)}`); aviso(T.descargado); },
  contactar() {
    dialogo(T.cTitulo, `<form class="contacto" data-form="contactar"><p>${esc(T.cSobre(resultado.codigo))}</p><label>${T.cNombre}<input name="nombre" required autocomplete="name"></label><label>${T.cCorreo}<input name="correo" type="email" required autocomplete="email"></label><label>${T.cMensaje}<textarea name="mensaje" rows="4" required></textarea></label><small>${T.cDemo}</small><button class="btn pri">${T.cEnviar}</button></form>`);
  }
};
const formularios = {
  buscar(f) {
    const codigo = Api.extraerCodigo(f.codigo.value), e = $('.error', f);
    if (codigo) return irA(codigo);
    e.textContent = T.formato; f.codigo.setAttribute('aria-invalid', 'true'); f.codigo.focus();
  },
  async autorizar(f) {
    const b = $('.btn', f), codigo = resultado.ref; b.disabled = true;
    const r = await Api.autorizar(codigo, f.clave.value.trim());
    if (!f.isConnected || resultado?.ref !== codigo) return;
    b.disabled = false;
    if (r.error) { $('.error', f).textContent = T[r.error]; f.clave.select(); return; }
    vista = r; $('#titular').innerHTML = htmlTitular(); $('[data-acc=ocultar]').focus();
    reloj = setTimeout(() => { cerrarVista(); if ($('#titular')) $('#titular').innerHTML = htmlTitular(); }, r.hasta - Date.now());
  },
  async contactar(f) {
    $('.btn', f).disabled = true; const r = await Api.contactar();
    if (f.isConnected) dialogo(T.cListo, `<p role="status"><b>${T.cCaso(r.caso)}</b></p><p>${T.cDemo}</p><button class="btn pri" data-acc="cerrar">${T.cerrar}</button>`);
  }
};
document.addEventListener('click', ev => { const b = ev.target.closest('[data-acc]'); if (b) acciones[b.dataset.acc](b, ev); });
document.addEventListener('submit', ev => { const k = ev.target.dataset.form; if (k) { ev.preventDefault(); formularios[k](ev.target); } });
document.addEventListener('input', ev => { if (ev.target.name === 'codigo') { ev.target.removeAttribute('aria-invalid'); $('#error-codigo').textContent = ''; } });
document.addEventListener('change', async ev => {
  if (ev.target.id !== 'qr-archivo' || !ev.target.files[0]) return;
  const archivo = ev.target.files[0]; ev.target.value = '';
  const texto = await Lector.deImagen(archivo).catch(() => ''), estado = $('#qr-estado');
  if (!estado) return;
  if (texto) alLeer(texto); else estado.textContent = T.qNoLee;
});
$('#dialogo').addEventListener('close', () => { Lector.detener(); $('#dialogo').innerHTML = ''; });
addEventListener('hashchange', () => navegar());
navegar(null);
