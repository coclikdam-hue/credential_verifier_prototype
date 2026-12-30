/* Capa de datos. Las pantallas solo consultan por aquí.
   Para conectar el servicio real se reemplaza cada función:
     verificar  -> GET  /api/v1/verify/{codigo}
     autorizar  -> POST /api/v1/verify/{codigo}/consent
     contactar  -> POST /api/v1/verify/{codigo}/messages
   En la versión real, los datos del titular nunca deben llegar al navegador sin autorización. */
const Api = (() => {
  const espera = v => new Promise(r => setTimeout(() => r(v), 350));
  const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const buscar = codigo => DATOS.credenciales.find(c => c.codigo === codigo);
  const intentos = {};

  /* Documentos nuevos del Portal Institucional. Llegan con su sello en el QR o, si el portal se usó en este mismo navegador, se buscan por el código. */
  const delPortal = codigo => {
    try { const c = JSON.parse(localStorage.getItem('portal-ucundinamarca-v1')).e.credenciales.find(x => x.codigo === codigo); return c ? Sello.crear(c) : ''; }
    catch (_) { return ''; }
  };
  /* Revocada por la oficina de Registro desde el portal. Devuelve la fecha o ''. Solo se ve en el navegador donde se usó el portal. */
  const revocadaEnPortal = codigo => {
    try { const c = JSON.parse(localStorage.getItem('portal-ucundinamarca-v1')).e.credenciales.find(x => x.codigo === codigo); return c.estado === 'revocada' && c.revocada || ''; }
    catch (_) { return ''; }
  };
  const NOMBRE = { vigente: 'vigente', vencida: 'vencida', revocada: 'revocada', rectificada: 'reemplazada', alterada: 'contenido alterado', inexistente: 'no encontrada' };
  /* Cada consulta queda en la auditoría de MEDIT, sin datos de quien consulta ni del titular */
  const auditar = r => { Ecosistema.registrar(`Verificación de ${r.codigo}: ${NOMBRE[r.estado]}`, 'Verificación', 'Consulta pública'); return r; };
  /* Separa «código/sello». El registro propio tiene prioridad sobre lo que diga el enlace. */
  const resolver = ref => {
    const [codigo, enlazado = ''] = ref.split('/');
    if (buscar(codigo)) return { codigo, ref: codigo, c: buscar(codigo) };
    const sello = enlazado || delPortal(codigo);
    return { codigo, sello, ref: sello ? `${codigo}/${sello}` : codigo, c: sello ? Sello.abrir(codigo, sello) : null };
  };

  const cadenaIntacta = hasta => {
    let previo = '0'.repeat(64);
    for (const r of REGISTROS) {
      if (r.previo !== previo || Huella.registro(r) !== r.sello) return false;
      if (r.n === hasta) return true;
      previo = r.sello;
    }
    return false;
  };

  return {
    /* Acepta el código, un enlace o el texto de un QR. Devuelve «código», «código/sello» o '' si no hay un código. */
    extraerCodigo(texto) {
      let t = String(texto); try { t = decodeURIComponent(t); } catch (_) { /* se usa tal cual */ }
      t = t.toUpperCase().replace(/[\u2010-\u2015]/g, '-').replace(/\s*-\s*/g, '-');
      const m = t.match(/(?:^|[^A-Z0-9])(UC-CAR-\d{4}|UC-[A-Z]{3}-\d{4}-\d{4})(?![A-Z0-9])(?:\/([A-Z0-9]{1,40}))?/);
      return m ? m[1] + (m[2] ? '/' + m[2] : '') : '';
    },

    /* estado: vigente | vencida | revocada | rectificada | alterada | inexistente */
    async verificar(entrada) { return auditar(await this.consultar(entrada)); },
    async consultar(entrada) {
      const { codigo, sello, ref, c } = resolver(entrada), base = { codigo, ref, hora: new Date() }, revocada = revocadaEnPortal(codigo);
      if (sello) return espera(!c ? { ...base, estado: 'alterada', registros: [], porSello: true } : {
        ...base, estado: revocada ? 'revocada' : 'vigente', registros: [], porSello: true, huella: Sello.huella(c), emisor: DATOS.emisor, tipo: c.tipo, nombre: c.nombre, emitida: c.emitida, vence: c.vence, fechaEstado: revocada, reemplazo: ''
      });
      const eventos = REGISTROS.filter(r => r.codigo === codigo);
      const emision = eventos.find(r => r.evento === 'emision');
      if (!c || !emision) return espera({ ...base, estado: 'inexistente' });
      const integra = Huella.contenido(c, emision.semilla) === emision.huella && cadenaIntacta(eventos[eventos.length - 1].n);
      const registros = eventos.map(({ n, evento, fecha, sello }) => ({ n, evento, fecha, sello }));
      if (!integra) return espera({ ...base, estado: 'alterada', registros });
      const de = tipo => eventos.find(r => r.evento === tipo);
      const estado = de('revocacion') || revocada ? 'revocada' : de('rectificacion') ? 'rectificada' : c.vence && c.vence < hoy() ? 'vencida' : 'vigente';
      return espera({
        ...base, estado, registros, huella: emision.huella, emisor: DATOS.emisor, tipo: c.tipo, nombre: c.nombre, emitida: c.emitida, vence: c.vence,
        fechaEstado: (de('revocacion') || de('rectificacion') || {}).fecha || revocada, reemplazo: c.reemplazo || ''
      });
    },

    /* Vista completa con el código temporal que entrega el titular */
    async autorizar(entrada, clave) {
      const { codigo, sello, c } = resolver(entrada), esperada = c && (sello ? Sello.autorizacion(c) : c.autorizacion);
      if ((intentos[codigo] || 0) >= 5) return espera({ error: 'bloqueado' });
      if (!c || esperada !== clave) { intentos[codigo] = (intentos[codigo] || 0) + 1; return espera({ error: intentos[codigo] >= 5 ? 'bloqueado' : 'incorrecto' }); }
      intentos[codigo] = 0;
      const p = DATOS.personas[c.persona];
      return espera({ titular: p.nombre, documento: p.documento, campo: c.campo, rea: c.rea, hasta: new Date(Date.now() + DATOS.minutosAutorizacion * 6e4) });
    },

    /* Simulado: el mensaje no sale del navegador */
    contactar: () => espera({ caso: 'VER-' + String(Math.floor(1000 + Math.random() * 9000)) }),
    ejemplos: () => DATOS.ejemplos.map(k => { const c = buscar(k); return { codigo: k, tipo: c.tipo, nombre: c.nombre, autorizacion: c.sellado ? '' : c.autorizacion }; })
  };
})();
