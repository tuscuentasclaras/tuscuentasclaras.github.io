# Cuentas claras

App web para controlar gastos por quincena o por mes. Funciona en el celular y en el PC, sin registro y sin servidor propio.

## Qué hace

- **Registro** de gastos, ingresos y traslados, clasificados como fijos, variables u hormiga.
- **Plan de pagos** con fechas límite, topes de gasto y proyección a seis meses.
- **Importación** de movimientos desde el CSV del banco, celdas copiadas de Excel o texto de alertas de Bancolombia y PSE. Volver a importar el mismo archivo no duplica movimientos.
- **Análisis** calculado en el propio equipo: ahorro, categorías que suben, cobros repetidos y gastos fuera de lo normal.
- **Análisis con IA** opcional, con Claude, Gemini o ChatGPT y la clave de API de cada persona.
- Copia de seguridad en JSON, movimientos en CSV y fechas de pago en formato de calendario.

## Privacidad

- Los datos se guardan en el almacenamiento local del navegador. No hay servidor ni analítica.
- Para pasar los datos a otro equipo se descarga una copia y se carga allá. No hay sincronización automática.
- La clave de IA se guarda sin cifrar en el navegador de cada persona, no se incluye en las copias y solo se envía al proveedor elegido.
- A la IA se le envía un resumen con categorías y totales. Los nombres de comercios y pagos solo se incluyen si la persona lo marca. La app muestra el contenido exacto antes de enviar.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html`, `estilos.css` | Estructura y estilo |
| `app.js` | Datos, periodos, plan, vistas y formularios |
| `importar.js` | Lectura de tablas del banco y alertas |
| `analisis.js` | Hallazgos, conexión con las IA y resumen que se envía |
| `inicio.js`, `sw.js`, `manifest.webmanifest` | Arranque, uso sin conexión e instalación |

No requiere compilación ni dependencias. Para probarla en el equipo: `python3 -m http.server` y abrir `http://localhost:8000`.

## Publicación con GitHub Pages

En *Settings, Pages*, elegir *Deploy from a branch*, rama `main`, carpeta `/ (root)`. En una cuenta gratuita de GitHub el repositorio debe ser público.

## Fuente

Schibsted Grotesk, licencia SIL OFL 1.1 (`fuentes/OFL.txt`).
