'use strict';
leeCambios();
vista=V[location.hash.slice(1)]?location.hash.slice(1):'inicio';
const sinCuenta=()=>{if(PRIV)return entrada();docs=leerL()||{};modo='local';pinta(true);muestraC()};
if(!tieneC())sinCuenta();
else abreF().then(f=>{const q=f.alCambiar(u=>{q();if(u)conectaN(u);else{memo(LC);sinCuenta();toast('Tu sesión se cerró. Entra otra vez para ver tus datos.')}})},()=>{$('main').innerHTML='<h1>No se pudo abrir tu cuenta</h1><p style="margin-top:8px">Revisa tu conexión a internet y recarga la página.</p>'});
/* dos pestañas abiertas: manda la última que guardó */
addEventListener('storage',e=>{if(e.key!==LS)return;const n=leerL()||{};if(modo==='demo'&&antesDemo.modo==='local')antesDemo.docs=n;else if(modo==='local'){docs=n;pinta()}});
document.addEventListener('submit',()=>navigator.storage?.persist?.().catch(()=>{}),{once:true});
if('serviceWorker'in navigator&&/^http/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
