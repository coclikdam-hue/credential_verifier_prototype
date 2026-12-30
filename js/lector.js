/* Lectura de códigos QR con la cámara o desde una imagen.
   Usa el lector del navegador y, si no existe, carga js/vendor/jsQR.js. Nada sale del dispositivo. */
const Lector = (() => {
  let flujo = null, activo = 0, detector;

  const cargarJsQR = () => window.jsQR ? Promise.resolve() : new Promise((ok, mal) => {
    const s = document.createElement('script'); s.src = 'js/vendor/jsQR.js'; s.onload = ok; s.onerror = mal; document.head.append(s);
  });
  async function preparar() {
    if (detector !== undefined) return;
    detector = null;
    try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) detector = new BarcodeDetector({ formats: ['qr_code'] }); } catch (_) { detector = null; }
  }
  const lienzo = document.createElement('canvas');
  async function leer(fuente, ancho, alto, max) {
    const k = Math.min(1, max / Math.max(ancho, alto)), ctx = lienzo.getContext('2d', { willReadFrequently: true });
    lienzo.width = Math.round(ancho * k); lienzo.height = Math.round(alto * k);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, lienzo.width, lienzo.height); ctx.drawImage(fuente, 0, 0, lienzo.width, lienzo.height);
    if (detector) { try { const r = await detector.detect(lienzo); if (r.length) return r[0].rawValue; } catch (_) { detector = null; } }
    if (detector && max <= 800) return '';
    await cargarJsQR();
    const d = ctx.getImageData(0, 0, lienzo.width, lienzo.height), r = jsQR(d.data, d.width, d.height);
    return r ? r.data : '';
  }

  return {
    /* Llama a alLeer con cada texto encontrado; si devuelve true, se detiene */
    async iniciar(video, alLeer) {
      const turno = ++activo;
      await preparar();
      if (!navigator.mediaDevices) throw new Error('sin cámara');
      const f = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false });
      if (turno !== activo) { f.getTracks().forEach(t => t.stop()); return; }
      flujo = f; video.srcObject = f; await video.play();
      const ciclo = async () => {
        if (turno !== activo) return;
        const texto = video.videoWidth ? await leer(video, video.videoWidth, video.videoHeight, 800).catch(() => '') : '';
        if (turno !== activo || (texto && alLeer(texto))) return;
        setTimeout(ciclo, 150);
      };
      ciclo();
    },
    detener() { activo++; if (flujo) flujo.getTracks().forEach(t => t.stop()); flujo = null; },
    async deImagen(archivo) {
      await preparar();
      const url = URL.createObjectURL(archivo);
      try {
        const img = new Image(); img.src = url; await img.decode();
        const w = img.naturalWidth || 800, h = img.naturalHeight || 800;
        return await leer(img, w, h, 1600) || await leer(img, w, h, 801);
      } finally { URL.revokeObjectURL(url); }
    }
  };
})();
