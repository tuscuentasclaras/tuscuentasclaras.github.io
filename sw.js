/* Primero la red, para tener siempre la última versión; sin conexión, la copia guardada. */
const C='cuentas-claras-8',L=['./','index.html','estilos.css','app.js','importar.js','analisis.js','inicio.js','config.js','cuenta.js','cambios.js','nube/firebase.js','manifest.webmanifest','fuentes/schibsted-grotesk-latin-wght-normal.woff2','iconos/icono.svg','iconos/icono-192.png','iconos/icono-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(L)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cuentas-claras-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(k=>k.put(e.request,c)))}return r}).catch(async()=>(await caches.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'?caches.match('index.html'):Response.error())))});
