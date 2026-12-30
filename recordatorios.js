'use strict';
/* Notificaciones de pagos, el día anterior y el mismo día.
   Cada cuenta que las activa guarda en avisos/{uid} la lista de sus próximos pagos y los equipos que las reciben.
   Un proceso diario (robot/enviar.mjs) lee esa lista y manda las notificaciones, aunque la app esté cerrada. */
const LD='cuentas-claras-equipo',DIAS_R=62;
const equipoR=()=>{let i=null;try{i=localStorage.getItem(LD);if(!i)localStorage.setItem(LD,i='e'+uid())}catch{}return i||'e0'};
const hayR=()=>!!(FIREBASE&&typeof AVISOS==='string'&&AVISOS),docR=()=>fb.doc(fb.db,'avisos',yo.uid);
const activosR=()=>Object.keys(docs.ajustes?.avr||{}).filter(k=>docs.ajustes.avr[k]);
const iosR=/iphone|ipad|ipod/i.test(navigator.userAgent)||(/mac/i.test(navigator.platform||'')&&navigator.maxTouchPoints>1),instR=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const puedeR=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
function listaR(){
  const H=iso(hoy()),r={};for(const o of ocurre(add(hoy(),DIAS_R))){const d=iso(o.v);if(o.m||d<H)continue;(r[d]??=[]).push([o.it.n.slice(0,60),$$(o.it.a),o.it.a])}
  return JSON.stringify(Object.fromEntries(Object.entries(r).map(([d,l])=>[d,{t:$$(l.reduce((s,x)=>s+x[2],0)),n:l.length,l:l.sort((a,b)=>b[2]-a[2]).slice(0,4).map(x=>x.slice(0,2))}])));
}
const zonaR=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Bogota'}catch{return'America/Bogota'}};
let ultR='',relojR=0,vistoR=false;
/* después de cada cambio, si hay algún equipo activo, deja al día la lista que lee el proceso diario */
function sincR(){
  if(modo==='nube')avrA=docs.ajustes?.avr||null; /* al cargar una copia, los equipos activos se conservan */
  if(!hayR()||modo!=='nube'||!sinc||!docs.ajustes?.mon||!activosR().length)return;
  if(!vistoR){vistoR=true;revisaR()}
  clearTimeout(relojR);relojR=setTimeout(()=>{if(modo!=='nube'||!activosR().length)return;const l=listaR();if(l===ultR)return;ultR=l;fb.setDoc(docR(),{l,z:zonaR()},{merge:true}).catch(()=>{ultR=''})},1500);
}
const claveR=()=>Uint8Array.from(atob(AVISOS.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function suscribeR(){
  const g=await navigator.serviceWorker.ready;let s=await g.pushManager.getSubscription();
  const k=s?.options?.applicationServerKey,c=claveR();if(s&&k&&String(new Uint8Array(k))!==String(c)){await s.unsubscribe();s=null}
  s??=await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:c});
  const j=s.toJSON();return{e:j.endpoint,p:j.keys.p256dh,a:j.keys.auth};
}
/* el navegador puede renovar la dirección de este equipo: se vuelve a guardar al abrir la app */
async function revisaR(){
  const e=equipoR();if(!docs.ajustes.avr?.[e]||!puedeR())return;
  if(Notification.permission!=='granted'){put('ajustes',{avr:{[e]:null}});return}
  try{const s=await suscribeR(),u=yo.uid;if(yo?.uid===u)await fb.setDoc(docR(),{s:{[e]:s}},{merge:true})}catch{}
}
async function quitaR(){ /* este equipo deja de recibir */
  const e=equipoR();try{const g=await navigator.serviceWorker?.getRegistration();await(await g?.pushManager?.getSubscription())?.unsubscribe()}catch{}
  if(docs.ajustes?.avr?.[e]){fb.setDoc(docR(),{s:{[e]:null}},{merge:true}).catch(()=>{});put('ajustes',{avr:{[e]:null}},true)}
}
const tarjetaR=()=>{
  if(!hayR()||modo==='demo')return'';const on=modo==='nube'&&S.a.avr?.[equipoR()],n=activosR().length;let t,b='';
  if(modo!=='nube')t='Primero entra a tu cuenta. Después podrás recibir en el celular o en el PC un aviso el día anterior y otro el mismo día de cada pago.';
  else if(on){t='Activas en este equipo. Llegan en la mañana, el día anterior y el mismo día de cada pago que no hayas marcado como hecho.'+(n>1?` También en otros ${n-1===1?'equipos: 1':'equipos: '+(n-1)}.`:'');b='<button class="sec" data-do="pruebaR">Ver una de muestra</button><button class="lnk" data-do="apagaR">Desactivar en este equipo</button>'}
  else if(iosR&&!instR())t='En iPhone, primero agrega la app a la pantalla de inicio: en Safari toca Compartir y luego Agregar a inicio. Ábrela desde ese icono y vuelve aquí.';
  else if(!puedeR())t='Este navegador no permite notificaciones. Prueba con Chrome o Edge.';
  else if(Notification.permission==='denied')t='Las notificaciones de esta página están bloqueadas. Permítelas en los ajustes del navegador o de la app, y recarga.';
  else{t='Recibe un aviso el día anterior y otro el mismo día de cada pago, aunque la app esté cerrada. Se activa en cada equipo donde los quieras.'+(n?` Ya hay ${n===1?'otro equipo activo':n+' equipos activos'}.`:'');b='<button class="pri" data-do="prendeR">Activar notificaciones</button>'}
  return`<section class="card" id="avisos-pago"><h2>Notificaciones de tus pagos</h2><p style="margin:8px 0 14px">${t}</p>${b?`<div class="row">${b}</div>`:''}</section>`;
};
const muestraR=async()=>(await navigator.serviceWorker.ready).showNotification('Mañana: Internet del hogar',{body:'$ 80.000. Es una muestra de cómo se ven tus avisos.',icon:'iconos/icono-192.png',tag:'muestra',data:{u:'#pagos'}});
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.ir==='pagos')location.hash='pagos'});
let enR=false;
Object.assign(A,{
  prendeR:async()=>{
    if(enR)return;enR=true;
    try{
      if(await Notification.requestPermission()!=='granted'){pinta(true);toast('No se activaron, porque el permiso no se concedió.');return}
      const s=await suscribeR(),e=equipoR();vistoR=true;ultR=listaR();
      await fb.setDoc(docR(),{s:{[e]:s},l:ultR,z:zonaR()},{merge:true});
      put('ajustes',{avr:{[e]:1}},true);pinta(true);toast('Notificaciones activadas en este equipo.');muestraR().catch(()=>{});
    }catch{ultR='';toast('No se pudieron activar. Revisa tu conexión e inténtalo otra vez.')}
    finally{enR=false}},
  apagaR:async()=>{await quitaR();pinta(true);toast('Este equipo ya no recibirá avisos de pagos.')},
  pruebaR:()=>muestraR().catch(()=>toast('Este equipo no pudo mostrarla. Revisa el permiso de notificaciones.'))});
const saleR=A.saleC;A.saleC=async()=>{if(hayR()&&modo==='nube')await Promise.race([quitaR(),espera(3000)]);return saleR()};
const borraR=A.borraSi;A.borraSi=async()=>{if(hayR()&&modo==='nube'&&activosR().length){await quitaR();fb.deleteDoc(docR()).catch(()=>{});ultR=''}return borraR()};
