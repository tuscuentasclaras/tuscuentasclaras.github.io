'use strict';
/* Datos públicos del proyecto de Firebase: identifican la app, no dan acceso. El acceso lo limitan las reglas de nube/reglas.rules. Con null, la app funciona sin cuentas. */
const FIREBASE={apiKey:'AIzaSyAftVpbzKAOXgo18ND6_2xRKaE0ZamcM4s',authDomain:'tuscuentasclaras-ff43a.firebaseapp.com',projectId:'tuscuentasclaras-ff43a',messagingSenderId:'706891917966',appId:'1:706891917966:web:6bbbbef837bbdb930df7df'};
/* Clave pública de las notificaciones de pagos (robot/enviar.mjs). Vacía, la app no las ofrece. */
const AVISOS='BBq8R8-b4trChR420akuj6rhiCQQ8M26akgItpiFiamv5oOalciIPcDEVw1J032fscf8fpXKXp8ug5CETV66t8c';
/* App privada: identificador del usuario que administra (no es un secreto, los permisos los dan las reglas). Solo entran esa persona y los correos que autorice en Ajustes. Vacío, la app queda abierta a cualquiera. */
const ADMIN='CHBq6FdX7uYtqIDKPti9Gi9XwGB3';
