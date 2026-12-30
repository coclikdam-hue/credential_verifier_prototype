/* Comprobante en PDF, creado en el navegador y sin dependencias (A4, Helvetica) */
const Comprobante = (() => {
  const COLOR = { vigente: ['.106 .498 .263', '.914 .973 .937'], vencida: ['.659 .384 .039', '1 .957 .875'] };
  const medir = document.createElement('canvas').getContext('2d');
  /* Texto en WinAnsi: los caracteres fuera de Latin-1 se cambian por equivalentes */
  const seguro = s => String(s).replace(/•/g, '\x95').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\u202f|\u00a0/g, ' ').replace(/[^\x00-\xff]/g, '?').replace(/[\\()]/g, '\\$&');

  function crear(r, enlace, T, fecha, momento) {
    const o = [], y = v => 842 - v;
    const texto = (s, x, v, t = 11, neg = false, c = '.043 .122 .267') => o.push(`BT /F${neg ? 2 : 1} ${t} Tf ${c} rg ${x} ${y(v)} Td (${seguro(s)}) Tj ET`);
    const caja = (x, v, w, h, c) => o.push(`${c} rg ${x} ${y(v + h)} ${w} ${h} re f`);
    const parrafo = (s, x, v, w, t = 10, neg = false, c) => {
      medir.font = `${neg ? 'bold ' : ''}${t}px Helvetica, Arial, sans-serif`; let l = '';
      for (const p of s.split(' ')) { if (l && medir.measureText(l + ' ' + p).width > w) { texto(l, x, v, t, neg, c); v += t * 1.4; l = p; } else l = l ? l + ' ' + p : p; }
      texto(l, x, v, t, neg, c); return v + t * 1.4;
    };
    const gris = '.29 .35 .45', [tinta, fondo] = COLOR[r.estado] || COLOR.vencida;

    o.push(`.376 .682 .969 rg 50 ${y(66)} m 66 ${y(56)} l 66 ${y(69)} l 50 ${y(79)} l f`, `.078 .388 .953 rg 62 ${y(73)} m 78 ${y(63)} l 78 ${y(76)} l 62 ${y(86)} l f`);
    texto('MEDIT', 88, 78, 20, true); texto(T.marca, 168, 77, 11, false, gris);
    texto(T.pTitulo, 50, 135, 22, true);
    caja(50, 155, 495, 54, fondo); caja(50, 155, 4, 54, tinta);
    texto(T[r.estado], 68, 178, 14, true, tinta);
    texto(`${T.pFecha}: ${momento}`, 68, 196, 10, false, gris);

    let v = 245;
    [[T.codigo, r.codigo], [T.emisor, r.emisor.nombre], [T.tipo, T.tipos[r.tipo]], [T.nombre, r.nombre], [T.emitida, fecha(r.emitida)], [T.hasta, r.vence ? fecha(r.vence) : T.sinVence]].forEach(([a, b]) => { texto(a, 50, v, 11, false, gris); v = parrafo(b, 145, v, 235, 11, true) + 8; });
    v += 14; texto(T.comprobaciones, 50, v, 13, true); v += 22;
    [T.cEmitida, T.cIntegra, T.cNoRevocada, ...(r.estado === 'vencida' ? [T.cVencida] : [])].forEach(s => { caja(50, v - 8, 8, 8, s === T.cVencida ? COLOR.vencida[0] : COLOR.vigente[0]); texto(s, 66, v); v += 19; });
    v += 18; texto(T.huella, 50, v, 10, false, gris); texto(r.huella, 50, v + 15, 9.5); v += 48;
    caja(50, v, 495, .7, '.85 .89 .94'); v = parrafo(T.pNota, 50, v + 22, 495, 10, false, gris); texto(T.pDemo, 50, v + 4, 10, true, gris);

    const m = QR.matriz(enlace), lado = 130 / m.length; let q = '0.043 .122 .267 rg ';
    m.forEach((f, j) => f.forEach((b, i) => { if (b) q += `${(415 + i * lado).toFixed(2)} ${(y(232) - (j + 1) * lado).toFixed(2)} ${(lado + .05).toFixed(2)} ${(lado + .05).toFixed(2)} re `; }));
    o.push(q + 'f');

    const flujo = o.join('\n'), titulo = seguro(`${T.pTitulo} ${r.codigo}`);
    const obj = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
      ...['Helvetica', 'Helvetica-Bold'].map(f => `<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`),
      `<< /Length ${flujo.length} >>\nstream\n${flujo}\nendstream`, `<< /Title (${titulo}) /Producer (MEDIT) >>`];
    let pdf = '%PDF-1.4\n'; const pos = obj.map((x, i) => { const p = pdf.length; pdf += `${i + 1} 0 obj\n${x}\nendobj\n`; return p; }), xref = pdf.length;
    pdf += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return new Blob([Uint8Array.from(pdf, c => c.charCodeAt(0))], { type: 'application/pdf' });
  }
  return {
    descargar(r, ...resto) {
      const a = document.createElement('a'), T = resto[1]; a.href = URL.createObjectURL(crear(r, ...resto)); a.download = `${T.pArchivo}-${r.codigo}.pdf`;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }
  };
})();
