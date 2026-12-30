'use strict';
/* Otras monedas: reconoce el valor en un aviso y lo pasa a la moneda de la persona con la tasa del día.
   Tasas: fawazahmed0/exchange-api (gratis, sin clave). Solo se pide la tabla de la moneda propia; no se envía ningún dato. */
const LT='cuentas-claras-tasas';
const MONS=['USD','EUR','GBP','MXN','BRL','PEN','CLP','ARS','UYU','PYG','BOB','CRC','GTQ','HNL','NIO','PAB','DOP','COP','CAD','AUD','NZD','CHF','JPY','CNY','KRW','INR','THB','TRY','MAD','EGP','ZAR','SEK','NOK','DKK','PLN','CZK','HUF','RON','ILS','AED','SGD','HKD','IDR','PHP','VND','AWG'];
/* las formas más largas van primero, para que MX$ o US$ no se lean como $ */
const FORMAS=[['US ?\\$|U\\$S|u\\$d','USD'],['MX ?\\$|MEX ?\\$','MXN'],['CA ?\\$|CAD ?\\$|C\\$','CAD'],['AU ?\\$|A\\$','AUD'],['R\\$','BRL'],['S/\\.?','PEN'],['€|euros?\\b','EUR'],['£|libras esterlinas','GBP'],['¥','JPY'],['₩','KRW'],['₺','TRY'],['₹','INR'],['pesos mexicanos','MXN'],['d[oó]lares','USD']];
const nomM=c=>{try{const n=new Intl.DisplayNames('es',{type:'currency'}).of(c);return n[0].toUpperCase()+n.slice(1)}catch{return c}};
const NUM='\\d[\\d.,]*\\d|\\d',MARCA=`${FORMAS.map(x=>x[0]).join('|')}|${MONS.join('|')}`;
const HALLA=new RegExp(`(?<![A-Za-z])(${MARCA}) ?\\$? ?(${NUM})(?![\\d])|\\$? ?(${NUM}) ?(${MARCA})(?![A-Za-z])`,'g'),HALLAi=new RegExp(HALLA.source,'gi');
const isoM=s=>{const u=s.toUpperCase();return MONS.includes(u)?u:(FORMAS.find(([f])=>new RegExp(`^(?:${f})$`,'i').test(s))||[])[1]};
let TASA=null;
async function tasas(){
  const m=S.a.mon;if(TASA?.m===m&&Date.now()-TASA.t<432e5)return TASA;
  if(TASA?.m!==m)TASA=null;try{const g=JSON.parse(localStorage.getItem(LT));if(g?.m===m&&g.r&&Date.now()-g.t<6048e5)TASA=g}catch{}
  if(TASA&&Date.now()-TASA.t<432e5)return TASA;
  const k=m.toLowerCase();
  for(const u of['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/','https://latest.currency-api.pages.dev/v1/currencies/'])try{
    const r=await fetch(u+k+'.min.json',{signal:AbortSignal.timeout(8000),referrerPolicy:'no-referrer',credentials:'omit'});if(!r.ok)continue;
    const j=(await r.json())[k],t={m,t:Date.now(),r:{}};for(const c of MONS){const v=+j[c.toLowerCase()];if(v>0)t.r[c]=v}
    if(!t.r.USD&&m!=='USD')continue;TASA=t;try{localStorage.setItem(LT,JSON.stringify(t))}catch{}break;
  }catch{}
  return TASA; /* sin conexión sirve la última, hasta de una semana */
}
const aLocal=(v,c)=>{const m=S.a.mon;if(c===m)return v;const r=TASA?.m===m&&TASA.r[c];if(!r)return null;const p=10**MON[m][0];return Math.round(v/r*p)/p};
/* {u: texto con todo en la moneda propia, mo: valor original} · u null si falta la tasa */
function enLocal(u){
  const m=S.a.mon;let mo=null,falta=false;
  const cam=(x,f)=>{for(const re of[HALLA,HALLAi])x=x.replace(re,(t,a,n1,n2,b)=>{const s=a||b,c=isoM(s),v=plata(n1||n2);if(!c||!v||re===HALLAi&&/^[A-Za-z]{3}$/.test(s)&&!/^(usd|eur|cop)$/i.test(s))return t;return f(t,c,v)});return x};
  const deja=cam(u,(t,c,v)=>{if(c===m)return t;mo??={m:c,v};return''});
  if(!mo&&m==='COP')return{u,mo};
  /* también trae el valor propio: ese es el que vale */
  const propio=mo&&(/\$ ?\d/.test(deja)||cam(deja,(t,c)=>c===m?'\u0001':t).includes('\u0001'));
  const r=cam(propio?deja:u,(t,c,v)=>{const a=aLocal(v,c);if(a==null){falta=true;return t}return` $${MON[m][0]?a.toFixed(2):Math.round(a)} `});
  return{u:falta?null:r.replace(/\(\s*\)/g,'').replace(/ +/g,' ').trim(),mo};
}
const textoM=mo=>mo?`${mo.m} ${new Intl.NumberFormat(LOC[S.a.mon],{maximumFractionDigits:2}).format(mo.v)}`:'';

/* ---------- registrar a mano en otra moneda ---------- */
const selM=()=>`<label id="m-mw" class="sm">Moneda<select id="m-mo">${[S.a.mon,...MONS.filter(c=>c!==S.a.mon)].map(c=>`<option value="${c}">${h(nomM(c))} (${c})</option>`).join('')}</select></label><p class="sm mut" id="m-mh" role="status" hidden></p>`;
const extraM=()=>{const c=$('m-mo')?.value;return c&&c!==S.a.mon?c:null};
/* valor escrito en el formulario, ya en la moneda propia; a=null si falta la tasa */
function valorM(){const c=extraM(),t=val('m-a');if(!c)return{a:lee(t)};const v=plata(t.replace(/[^\d.,]/g,''));return v?{a:aLocal(v,c),mo:{m:c,v}}:{a:0}}
function pintaM(){const p=$('m-mh');if(!p)return;const c=extraM();p.hidden=!c;if(!c)return;const x=valorM();p.textContent=!TASA?'Buscando la tasa de hoy.':x.a==null?'No hay tasa para esa moneda. Escribe el valor en '+S.a.mon+'.':x.a?`Se registra como ${$$(x.a)}, con la tasa de hoy. Tu banco puede cobrar un poco distinto.`:'Escribe el valor en esa moneda.'}
document.addEventListener('change',e=>{if(e.target.id!=='m-mo')return;const i=$('m-a');if(!extraM())i.value=esc(lee(i.value));ajusta();if(extraM())tasas().then(t=>{if($('m-mh')&&extraM()){if(t)ajusta();else $('m-mh').textContent='No se pudo consultar la tasa. Revisa tu conexión o escribe el valor en '+S.a.mon+'.'}})});

/* ---------- billeteras: Google, Apple, Samsung ---------- */
const BILL=/^\W*(?:google (?:wallet|pay)|billetera(?: de google)?|wallet|cartera|apple (?:pay|wallet)|samsung (?:pay|wallet))\s*:\s*/i;
function leeBill(u){ /* {n,a} · null: no es una compra */
  const x=u.replace(BILL,''),m=x.match(new RegExp(`^(.*?)(?:\\$|\\bCOP) ?(${NUM})(.*)$`));
  if(!m||/rechaz|declin|deneg|no se pudo|fail/i.test(x)||PROMO.test(x)&&!/••|\*\*|visa|master|amex|tarjeta|card/i.test(x))return null;
  const lim=s=>s.replace(/\b(?:con|with)\b.*$/i,'').replace(/^(?:pagaste|compra(?:ste)?|you paid|paid|pago)\b/i,'').replace(/[\s·,:;.\-–]+$/,'').replace(/^[\s·,:;.\-–]+/,'').trim();
  return{a:plata(m[2]),n:(lim(m[1])||lim(m[3].replace(/^.*?\b(?:en|at|a)\b/i,''))||'Compra con la billetera').slice(0,60),dev:/reembols|refund|devoluci/i.test(x)};
}
/* la misma compra avisada por el banco y por la billetera: mismo valor en menos de 15 minutos */
const gemelo=(y,ms)=>ms&&S.mov.find(z=>z.hr&&z.k==='gasto'&&!!z.w!==!!y.w&&Math.abs(z.hr-ms)<9e5&&cerca(z.a,y.a,z.mo||y.mo?.08:.005));
