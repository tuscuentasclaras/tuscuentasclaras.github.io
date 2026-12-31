# Cuentas claras

App web para controlar gastos por quincena o por mes. Funciona en el celular y en el PC, y los datos se sincronizan entre equipos con la cuenta de Google. Es privada: solo entran quien la administra (`ADMIN` en `config.js`) y los correos que autorice en Ajustes. Con `ADMIN` vacío queda abierta y se puede usar sin cuenta.

## Qué hace

- **Registro** de gastos, ingresos y traslados, clasificados como fijos, variables u hormiga.
- **Plan de pagos** con fechas límite, topes de gasto y proyección a seis meses.
- **Importación** de movimientos desde el CSV del banco, celdas copiadas de Excel o texto de alertas de Bancolombia y PSE. Volver a importar el mismo archivo no duplica movimientos.
- **Análisis** calculado en el propio equipo: ahorro, categorías que suben, cobros repetidos y gastos fuera de lo normal.
- **Análisis con IA** opcional, con Claude, Gemini o ChatGPT y la clave de API de cada persona.
- Copia de seguridad en JSON, movimientos en CSV y fechas de pago en formato de calendario.

## Privacidad

- No hay analítica. Los datos se guardan en Firebase (Google). Las reglas de `nube/reglas.rules` impiden que un usuario vea los datos de otro y que guarde quien no está autorizado. Quien administra el proyecto de Firebase tiene acceso técnico a la base de datos.
- Los avisos del banco que reenvía el celular se convierten en movimientos y luego se borran del buzón.
- Cada persona puede eliminar su cuenta y sus datos en Ajustes.
- La clave de IA se guarda sin cifrar en el navegador de cada persona, no se incluye en las copias y solo se envía al proveedor elegido.
- A la IA se le envía un resumen con categorías y totales. Los nombres de comercios y pagos solo se incluyen si la persona lo marca. La app muestra el contenido exacto antes de enviar.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html`, `estilos.css` | Estructura y estilo |
| `app.js` | Datos, periodos, plan, vistas y formularios |
| `recordatorios.js`, `robot/enviar.mjs` | Notificaciones de pagos: activación en la app y envío diario con GitHub Actions |
| `monedas.js` | Otras monedas, tasas del día y avisos de las billeteras de Google, Apple y Samsung |
| `cambios.js` | Cambios del plan que llegan en un enlace y la persona acepta |
| `importar.js` | Lectura de tablas del banco y alertas |
| `analisis.js` | Hallazgos, conexión con las IA y resumen que se envía |
| `config.js`, `cuenta.js` | Proyecto de Firebase, cuenta, sincronización y lectura de avisos del banco |
| `nube/` | SDK de Firebase empaquetado, su fuente y las reglas de Firestore |
| `inicio.js`, `sw.js`, `manifest.webmanifest` | Arranque, uso sin conexión e instalación |

No requiere compilación ni dependencias. Para probarla en el equipo: `python3 -m http.server` y abrir `http://localhost:8000`.

## Publicación con GitHub Pages

En *Settings, Pages*, elegir *Deploy from a branch*, rama `main`, carpeta `/ (root)`. En una cuenta gratuita de GitHub el repositorio debe ser público.

## Fuente

Schibsted Grotesk, licencia SIL OFL 1.1 (`fuentes/OFL.txt`).
