# Verificador de credenciales MEDIT (prototipo)

Sitio público para comprobar si un diploma, certificado, insignia, microcredencial o carné es auténtico y sigue vigente. Está hecho en HTML, CSS y JavaScript, sin frameworks ni compilación, y se ajusta a computador, tableta y celular.

> Las personas, documentos y códigos son ficticios. Los comprobantes no tienen validez legal y los mensajes a la institución no se envían.

## Cómo abrirlo

Abre `index.html` con doble clic, o sirve la carpeta con `python -m http.server`. Para usar la cámara desde un celular, el sitio debe estar publicado con HTTPS. Sin cámara se puede elegir una imagen del QR o escribir el código.

## Códigos para probar

La página `#/ejemplos` los muestra con su QR.

| Código | Resultado | Autorización del titular |
|---|---|---|
| `UC-MIC-2026-1115` | Auténtica y vigente | 482915 |
| `UC-MIC-2026-1103` | Revocada | 570326 |
| `UC-INS-2024-0105` | Vencida | 105873 |
| `UC-CER-2026-0640` | Reemplazada por `UC-CER-2026-0655` | 640118 |
| `UC-DIP-2022-0777` | Contenido alterado | No se muestra |
| `UC-DIP-2023-0311` | Vigente, sin vencimiento | 311952 |

Cualquier otro código da «No encontramos esta credencial».

## Cómo funciona la comprobación

1. Se calcula la huella SHA-256 del contenido con su semilla y se compara con la registrada al emitir.
2. Se recorre la cadena de registros: cada uno incluye el sello del anterior.
3. Se revisa si hay un registro de revocación o reemplazo, y la fecha de vencimiento.

Los datos del titular quedan ocultos hasta escribir su código de autorización, y se vuelven a ocultar a los 15 minutos.

## Relación con el Portal Institucional

- **Documentos y carnés iniciales del portal:** están en el registro de este sitio y se validan por código o QR.
- **Documentos que se generan durante una demostración:** su QR lleva el código y un sello (`#/verificar/<código>/<sello>`), y se validan desde cualquier dispositivo. Si se cambia el código, la fecha o el tipo, el resultado es «El contenido fue alterado». Escribiendo solo el código se reconocen únicamente en el navegador donde se generaron.
- **Datos del titular:** el código de autorización aparece en el portal, dentro de cada credencial.

El sello es una simulación: su clave es visible en el sitio, y un documento validado solo por su sello no puede aparecer como revocado. `js/sello.js` es idéntico en los dos prototipos.

## Estructura

```
index.html
css/verificador.css       estilos y adaptación a móvil
data/credenciales.js      datos de demostración
data/registros.js         cadena de registros (generado)
herramientas/sellar.js    vuelve a generar la cadena: node herramientas/sellar.js
js/api.js                 capa de datos: aquí se conectaría el servicio real
js/huella.js              SHA-256 y sellos
js/sello.js               sello de los documentos del portal (idéntico en el portal)
js/textos.js              textos en español e inglés
js/qr.js                  generador de códigos QR
js/lector.js              lectura con cámara o imagen
js/comprobante.js         comprobante en PDF
js/app.js                 pantallas y navegación
js/vendor/jsQR.js         lector de QR de respaldo (Apache 2.0)
assets/                   imágenes y fuentes (OFL)
```

## Pendiente para una versión real

- Hacer la comprobación en el servidor. Aquí los datos, incluidos los del titular, están en archivos del sitio y solo se ocultan en pantalla.
- Usar códigos opacos en el QR, límite de consultas y sello de tiempo de una entidad acreditada.
- Reemplazar `assets/img/escudo.svg`, que es una versión simplificada, por el escudo oficial.

## Ecosistema MEDIT

Este prototipo se conecta con los otros tres (Centro de Control, Portal Institucional, CMA 3.0 y Verificador) por medio de `js/ecosistema.js`, un archivo idéntico en los cuatro repositorios. Si cambias uno, copia los otros.

Si el portal revoca una credencial, aquí aparece revocada en el mismo navegador. Cada verificación queda en la auditoría de MEDIT con el código y el resultado, sin datos de personas.

- **Menú común.** La franja superior lleva a las otras plataformas. Se esconde al bajar o con su flecha, y vuelve con la pestaña que queda arriba.
- **Sigue funcionando solo.** Sin datos de los otros sitios, todos los módulos se consideran activos.
- **Alcance.** Los sitios comparten datos en el mismo navegador. Lo que se cambia en un computador no se ve en otro dispositivo; en la versión real lo resuelve el API del ecosistema.
- **Probarlo en el computador.** Deja las cuatro carpetas juntas, ejecuta `python -m http.server 8090` en la carpeta que las contiene y abre `http://localhost:8090/prototipo-medit/#ecosistema`.
- **Volver atrás.** La etiqueta `punto-recuperacion-2026-12-30` guarda la versión anterior a la integración. Para recuperarla sin borrar el historial: `git restore --source=punto-recuperacion-2026-12-30 --staged --worktree .` y luego un commit.
