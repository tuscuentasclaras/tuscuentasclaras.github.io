'use strict';
docs=leerL()||{};modo='local';vista=V[location.hash.slice(1)]?location.hash.slice(1):'inicio';pinta(true);
/* dos pestañas abiertas: manda la última que guardó */
addEventListener('storage',e=>{if(e.key!==LS)return;const n=leerL()||{};if(modo==='demo')antesDemo.docs=n;else{docs=n;pinta()}});
document.addEventListener('submit',()=>navigator.storage?.persist?.().catch(()=>{}),{once:true});
if('serviceWorker'in navigator&&/^http/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
