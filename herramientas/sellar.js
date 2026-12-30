/* Vuelve a crear data/registros.js a partir de data/credenciales.js.
   Uso: node herramientas/sellar.js */
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..');
const DATOS = require(path.join(raiz, 'data/credenciales.js')), Huella = require(path.join(raiz, 'js/huella.js'));

const eventos = [];
for (const c of DATOS.credenciales) {
  const semilla = Huella.sha256('demo-' + c.codigo).slice(0, 16), huella = Huella.contenido({ ...c, ...c.sellado }, semilla);
  eventos.push({ evento: 'emision', codigo: c.codigo, fecha: c.emitida, huella, semilla });
  if (c.revocada) eventos.push({ evento: 'revocacion', codigo: c.codigo, fecha: c.revocada, huella });
  if (c.reemplazo) eventos.push({ evento: 'rectificacion', codigo: c.codigo, fecha: c.rectificada, huella });
}
eventos.sort((a, b) => a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0);
let previo = '0'.repeat(64);
const lineas = eventos.map((e, i) => { const r = { n: i + 1, ...e, previo }; r.sello = previo = Huella.registro(r); return '  ' + JSON.stringify(r); });
fs.writeFileSync(path.join(raiz, 'data/registros.js'), `/* Generado por herramientas/sellar.js. No editar a mano. */\nconst REGISTROS = [\n${lineas.join(',\n')}\n];\n`);
console.log(`${lineas.length} registros sellados.`);
