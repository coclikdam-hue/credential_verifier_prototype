/* Datos de demostración: personas, documentos y códigos son ficticios.
   Los códigos del Portal Institucional son los mismos de su prototipo.
   Si cambias algo aquí, ejecuta: node herramientas/sellar.js */
const DATOS = {
  emisor: { nombre: 'Universidad de Cundinamarca', escudo: 'assets/img/escudo.svg' },
  minutosAutorizacion: 15,

  personas: {
    estudiante: { nombre: 'Valentina Ríos', documento: 'CC ••••• 482' },
    profesor: { nombre: 'Andrés Molina', documento: 'CC ••••• 915' },
    exalumno: { nombre: 'Camilo Herrera', documento: 'CC ••••• 306' },
    administrativo: { nombre: 'Jorge Peña', documento: 'CC ••••• 754' }
  },

  /* autorizacion: código que el titular entrega para mostrar sus datos.
     revocada / reemplazo: agregan un registro nuevo, nunca cambian el original.
     sellado: valores con los que se selló, cuando el contenido fue alterado después. */
  credenciales: [
    { codigo: 'UC-MIC-2026-1115', persona: 'estudiante', tipo: 'Microcredencial', nombre: 'Análisis de datos para el territorio', campo: 'CADI', emitida: '2026-11-15', vence: '2029-11-15', rea: 'Usa datos abiertos para explicar una necesidad de su comunidad.', autorizacion: '482915' },
    { codigo: 'UC-MIC-2026-1103', persona: 'profesor', tipo: 'Microcredencial', nombre: 'Análisis de datos para el territorio', campo: 'CADI', emitida: '2026-11-15', vence: '2029-11-15', rea: 'Usa datos abiertos para explicar una necesidad de su comunidad.', autorizacion: '570326', revocada: '2026-12-03' },
    { codigo: 'UC-CER-2026-0640', persona: 'estudiante', tipo: 'Certificado', nombre: 'Certificado de logros de aprendizaje', campo: '', emitida: '2026-08-20', vence: '', rea: '', autorizacion: '640118', reemplazo: 'UC-CER-2026-0655', rectificada: '2026-09-04' },
    { codigo: 'UC-CER-2026-0655', persona: 'estudiante', tipo: 'Certificado', nombre: 'Certificado de logros de aprendizaje', campo: '', emitida: '2026-09-04', vence: '', rea: '', autorizacion: '655240' },
    { codigo: 'UC-DIP-2022-0777', persona: 'exalumno', tipo: 'Diploma', nombre: 'Ingeniero de Sistemas y Computación', campo: '', emitida: '2022-12-16', vence: '', rea: '', autorizacion: '777031', sellado: { tipo: 'Certificado', nombre: 'Asistencia a jornada académica' } },

    /* Emitidas en el Portal Institucional */
    { codigo: 'UC-INS-2026-0418', persona: 'estudiante', tipo: 'Insignia', nombre: 'Memoria del territorio', campo: 'CAC', emitida: '2026-06-12', vence: '', rea: 'Reconoce la memoria cultural de su comunidad.', autorizacion: '418207' },
    { codigo: 'UC-MIC-2026-0290', persona: 'estudiante', tipo: 'Microcredencial', nombre: 'Trabajo cocreativo', campo: 'CAI', emitida: '2026-06-26', vence: '2028-06-26', rea: 'Construye soluciones con otras personas y asume acuerdos.', autorizacion: '290664' },
    { codigo: 'UC-DIP-2023-0311', persona: 'exalumno', tipo: 'Diploma', nombre: 'Administrador de Empresas', campo: '', emitida: '2023-06-30', vence: '', rea: 'Perfil de egreso del programa cumplido.', autorizacion: '311952' },
    { codigo: 'UC-MIC-2025-0744', persona: 'exalumno', tipo: 'Microcredencial', nombre: 'Analítica para decisiones', campo: 'CADI', emitida: '2025-11-21', vence: '2027-11-21', rea: 'Interpreta datos y sustenta decisiones.', autorizacion: '744380' },
    { codigo: 'UC-CER-2026-0932', persona: 'exalumno', tipo: 'Certificado', nombre: 'Carta de verificación de título', campo: '', emitida: '2026-10-02', vence: '', rea: '', autorizacion: '932516' },
    { codigo: 'UC-INS-2024-0105', persona: 'exalumno', tipo: 'Insignia', nombre: 'Competencias digitales', campo: 'CAI', emitida: '2024-03-15', vence: '2026-03-15', rea: 'Usa herramientas digitales de forma crítica y segura.', autorizacion: '105873' },
    { codigo: 'UC-MIC-2026-0115', persona: 'profesor', tipo: 'Microcredencial', nombre: 'Metodología Campo de Aprendizaje', campo: 'CAI', emitida: '2026-05-08', vence: '2029-05-08', rea: 'Diseña experiencias con las nueve fases de la MCA.', autorizacion: '115498' },
    { codigo: 'UC-INS-2025-0033', persona: 'profesor', tipo: 'Insignia', nombre: 'IA responsable en el aula', campo: 'CAI', emitida: '2025-10-02', vence: '', rea: 'Integra IA con criterios éticos y control humano.', autorizacion: '330271' },
    { codigo: 'UC-CER-2025-0500', persona: 'administrativo', tipo: 'Certificado', nombre: 'Certificado laboral', campo: '', emitida: '2025-02-10', vence: '', rea: '', autorizacion: '500629', revocada: '2025-07-01' },
    { codigo: 'UC-CAR-0187', persona: 'estudiante', tipo: 'Carné digital', nombre: 'Estudiante', campo: '', emitida: '2026-07-15', vence: '2026-12-18', rea: '', autorizacion: '187035' },
    { codigo: 'UC-CAR-0042', persona: 'profesor', tipo: 'Carné digital', nombre: 'Profesor', campo: '', emitida: '2026-07-15', vence: '2026-12-18', rea: '', autorizacion: '420196' },
    { codigo: 'UC-CAR-0311', persona: 'exalumno', tipo: 'Carné digital', nombre: 'Exalumno', campo: '', emitida: '2026-07-15', vence: '', rea: '', autorizacion: '311407' },
    { codigo: 'UC-CAR-0108', persona: 'administrativo', tipo: 'Carné digital', nombre: 'Administrativo', campo: '', emitida: '2026-07-15', vence: '2026-12-18', rea: '', autorizacion: '108742' }
  ],

  /* Se muestran en la página de ejemplos */
  ejemplos: ['UC-MIC-2026-1115', 'UC-MIC-2026-1103', 'UC-INS-2024-0105', 'UC-CER-2026-0640', 'UC-DIP-2022-0777', 'UC-DIP-2023-0311']
};
if (typeof module !== 'undefined') module.exports = DATOS;
