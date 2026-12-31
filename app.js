'use strict';
/* ---------- utilidades ---------- */
const $=i=>document.getElementById(i);
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P=n=>String(n).padStart(2,'0');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const D=(y,m,d)=>new Date(y,m,d,12);
const iso=d=>`${d.getFullYear()}-${P(d.getMonth()+1)}-${P(d.getDate())}`;
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return D(a,b-1,c)};
const add=(d,n)=>D(d.getFullYear(),d.getMonth(),d.getDate()+n);
const ult=(y,m)=>new Date(y,m+1,0).getDate();
const hoy=()=>{const d=new Date();return D(d.getFullYear(),d.getMonth(),d.getDate())};
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const cor=i=>MES[i].slice(0,3);
const fd=d=>`${d.getDate()} ${cor(d.getMonth())}`;
const cap=s=>s[0].toUpperCase()+s.slice(1);
const merge=(a,b)=>{for(const k of Object.keys(b)){if(k==='__proto__')continue;const v=b[k];a[k]=v&&typeof v==='object'&&!Array.isArray(v)?merge(a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k])?a[k]:{},v):v}return a};
const copia=o=>JSON.parse(JSON.stringify(o));
const ico={ana:'<path d="M5 20V11M12 20V4M19 20v-6"/>',ini:'<path d="M4 11l8-7 8 7v9H4z"/>',mov:'<path d="M5 7h14M5 12h14M5 17h9"/>',plan:'<path d="M4 5h16v15H4zM4 10h16M12 10v10"/>',pag:'<path d="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4"/>',aho:'<path d="M4 18l6-6 4 4 6-9M15 7h5v5"/>'};
const svg=(p,c='ic')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const OK='<path d="M5 12.5l4.5 4.5L19 7.5"/>';

/* ---------- catálogo ---------- */
/* id: [nombre, tipo por defecto, una compra pequeña cuenta como hormiga] */
const CAT={vivienda:['Vivienda','fijo'],servicios:['Servicios públicos','fijo'],celular:['Celular e internet','fijo'],credito:['Créditos y tarjetas','fijo'],seguro:['Seguros','fijo'],susc:['Suscripciones','fijo'],edu:['Educación','fijo'],salud:['Salud y farmacia','variable'],
mercado:['Mercado y tiendas','variable',1],gasolina:['Gasolina y transporte','variable'],vehiculo:['Vehículo','variable'],compras:['Ropa y compras','variable',1],personal:['Cuidado personal','variable'],familia:['Familia y préstamos','variable'],mascotas:['Mascotas','variable'],viajes:['Viajes y paseos','variable'],rest:['Restaurantes y comidas','variable',1],parq:['Parqueaderos','variable',1],
antojos:['Café y antojos','hormiga'],domi:['Domicilios','hormiga'],uber:['Uber y taxi','hormiga'],transf:['Transferencias','hormiga'],comis:['Comisiones bancarias','hormiga'],varios:['Varios sin nombre','hormiga']};
const TIPO={fijo:'Fijo',variable:'Variable',hormiga:'Hormiga'},TP={fijo:'Fijos',variable:'Variables',hormiga:'Hormiga'};
const MON={COP:[0,35000,'Peso colombiano'],USD:[2,10,'Dólar'],EUR:[2,10,'Euro'],MXN:[2,150,'Peso mexicano'],PEN:[2,30,'Sol peruano'],CLP:[0,8000,'Peso chileno'],ARS:[0,10000,'Peso argentino'],BRL:[2,40,'Real'],GTQ:[2,60,'Quetzal'],DOP:[0,500,'Peso dominicano']};
const LOC={COP:'es-CO',USD:'es-US',EUR:'es-ES',MXN:'es-MX',PEN:'es-PE',CLP:'es-CL',ARS:'es-AR',BRL:'pt-BR',GTQ:'es-GT',DOP:'es-DO'};

/* ---------- datos ---------- */
/* docs: ajustes · plan {items:{id:…}} · mov-AAAA-MM {m:{id:…}}. Un valor null es un borrado. */
let docs={},modo='carga',S,vista='inicio',per=null,mesM=null,mesP=null,fil='todo',bus='',last='',antesDemo=null,aviso='';
const LS='cuentas-claras-v1';
const leerL=()=>{try{const v=JSON.parse(localStorage.getItem(LS));return v&&v.ajustes?v:null}catch{return null}};
const guardaL=()=>{try{localStorage.setItem(LS,JSON.stringify(docs));return true}catch{aviso='Este navegador no permite guardar. Descarga una copia en Ajustes antes de cerrar.';return false}};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
function put(n,parche,sinPintar){
  docs[n]=merge(docs[n]||{},copia(parche));
  if(modo==='local')guardaL();
  if(modo==='nube')subeN(n,parche);
  if(!sinPintar)pinta();
}
function reemplaza(nuevo){
  const viejos=Object.keys(docs);docs=nuevo;
  if(modo==='nube')reemplazaN(nuevo,viejos).catch(()=>{});
  if(modo==='local')Object.keys(nuevo).length?guardaL():localStorage.removeItem(LS);
  per=mesM=mesP=null;pinta();
}
const num=v=>Number.isFinite(+v)?+v:0,esF=s=>/^\d{4}-\d\d-\d\d$/.test(s),esP=s=>/^\d{4}-\d\d-[12]$/.test(s);
function deriva(){
  const a=merge({mon:'COP',dias:[15,31],tope:35000,meta:{},sim:{},cats:{}},copia(docs.ajustes||{}));
  a.mon=MON[a.mon]?a.mon:'COP';a.dias=(Array.isArray(a.dias)?a.dias:[31]).map(num).filter(d=>d>0&&d<32).slice(0,2).sort((x,y)=>x-y);if(!a.dias.length)a.dias=[31];
  a.meta=a.meta||{};a.sim=a.sim||{};
  const cats={...CAT};for(const[k,v]of Object.entries(a.cats||{}))if(v)cats[k]=[String(v[0]),TIPO[v[1]]?v[1]:'variable'];
  const items=Object.entries(docs.plan?.items||{}).filter(([,v])=>v&&esP(v.de)).map(([id,v])=>({...v,id,a:num(v.a),s:v.s==='all'?'all':num(v.s),ev:v.ev==null?1:num(v.ev),day:num(v.day),ha:esP(v.ha)?v.ha:''}));
  const mov=[];for(const[n,d]of Object.entries(docs))if(n.startsWith('mov-'))for(const[id,v]of Object.entries(d?.m||{}))if(v&&esF(v.d))mov.push({...v,id,a:num(v.a),tc:v.tc&&!v.p&&(v.k||'gasto')==='gasto'?1:0,k:['gasto','ingreso','traslado'].includes(v.k)?v.k:'gasto',t:TIPO[v.t]?v.t:'variable'});
  mov.sort((x,y)=>y.d.localeCompare(x.d)||y.id.localeCompare(x.id));
  const lig={};for(const m of mov)if(m.p)lig[m.p]=m;
  S={a,cats,items,mov,lig,n:a.dias.length};
}
const nom=c=>c==='ingreso'?'Ingreso':c==='traslado'?'Entre cuentas':c==='*h'?'Todos los gastos hormiga':(S.cats[c]||['Sin categoría'])[0];
let nf={};
const $$=(v,c)=>{const m=S?.a.mon||'COP',k=m+(c||'');nf[k]??=new Intl.NumberFormat(LOC[m],{style:'currency',currency:m,...(c?{notation:'compact',maximumFractionDigits:1}:{minimumFractionDigits:0,maximumFractionDigits:MON[m][0]})});return nf[k].format(Math.abs(v)<.005?0:v)};
const lee=s=>{s=String(s).trim();if(!MON[S.a.mon][0])return +s.replace(/\D/g,'')||0;const m=s.match(/[.,](\d{1,2})$/);const e=s.slice(0,m?-m[0].length:undefined).replace(/\D/g,'');return +(e+'.'+(m?m[1]:0))||0};
const esc=v=>v?new Intl.NumberFormat(LOC[S.a.mon],{maximumFractionDigits:2}).format(v):'';

/* ---------- periodos ---------- */
const partes=p=>p.split('-').map(Number);
const mkp=(y,m,i)=>`${y}-${P(m+1)}-${i}`;
const pini=p=>{const[y,m,i]=partes(p);return D(y,m-1,Math.min(S.a.dias[Math.min(i,S.n)-1],ult(y,m-1)))};
const mueve=(p,k)=>{let[y,m,i]=partes(p);i=Math.min(i,S.n);const t=(y*12+m-1)*S.n+i-1+k,M=Math.floor(t/S.n);return mkp(Math.floor(M/12),M%12,t-M*S.n+1)};
const pfin=p=>add(pini(mueve(p,1)),-1);
const pde=d=>{let p=mkp(d.getFullYear(),d.getMonth(),S.n);while(pini(p)>d)p=mueve(p,-1);return p};
const npp=p=>`${S.n>1?'Quincena':'Periodo'} del ${fd(pini(p))} al ${fd(pfin(p))}`;
const activo=(it,p)=>{const[y,m,i]=partes(p),[a,b]=partes(it.de);if(p<it.de||(it.ha&&p>it.ha))return false;if(!it.ev)return p===it.de||(S.n===1&&p.slice(0,7)===it.de.slice(0,7));if(it.s!=='all'&&Math.min(it.s+1,S.n)!==i)return false;return((y-a)*12+m-b)%it.ev===0};
const vence=(it,p)=>{if(!it.day)return pfin(p);const a=pini(p);let y=a.getFullYear(),m=a.getMonth(),d=D(y,m,Math.min(it.day,ult(y,m)));if(d<a){m++;const z=D(y,m,1);d=D(z.getFullYear(),z.getMonth(),Math.min(it.day,ult(z.getFullYear(),z.getMonth())))}return d};
const enP=(m,p)=>!m.p&&m.d>=iso(pini(p))&&m.d<=iso(pfin(p));
function cuenta(p){
  const r={ing:0,fijo:0,variable:0,hormiga:0,pend:0,tc:0,sob:{},act:S.items.filter(i=>activo(i,p))};
  const so=r.act.filter(i=>i.k==='sobre');for(const s of so)r.sob[s.id]=0;
  for(const m of S.mov){
    const sin=enP(m,p);if(!sin&&!(m.p&&m.p.endsWith('|'+p)))continue;
    if(m.k==='ingreso')r.ing+=m.a;
    if(m.k!=='gasto')continue;
    if(m.tc){r.tc+=m.a;continue} /* con tarjeta de crédito: descuenta cuando se paga la tarjeta */
    r[m.t]+=m.a;
    if(sin){const s=so.find(x=>x.c===m.c)||so.find(x=>x.c==='*h'&&m.t==='hormiga');if(s)r.sob[s.id]+=m.a}
  }
  for(const i of r.act){if(i.k==='ingreso'){if(!S.lig[i.id+'|'+p])r.ing+=i.a}else if(i.k==='sobre')r.pend+=Math.max(0,i.a-r.sob[i.id]);else if(!S.lig[i.id+'|'+p])r.pend+=i.a}
  r.gas=r.fijo+r.variable+r.hormiga;r.libre=r.ing-r.gas-r.pend;return r;
}
function ocurre(hasta){
  const o=[],pg=S.items.filter(i=>i.k==='pago');if(!pg.length)return o;
  const h0=pde(hoy());let p=pg.reduce((a,i)=>i.de<a?i.de:a,'9999-01-1');const lim=mueve(h0,-24);if(p<lim)p=lim;
  for(const f=pde(hasta);p<=f;p=mueve(p,1))for(const it of pg)if(activo(it,p))o.push({it,p,v:vence(it,p),m:S.lig[it.id+'|'+p]});
  return o.sort((a,b)=>a.v-b.v);
}
function base(){ /* promedio mensual: hasta 3 meses completos con datos */
  const ga=S.mov.filter(m=>m.k==='gasto'),ym=iso(hoy()).slice(0,7);let ms=[...new Set(ga.map(m=>m.d.slice(0,7)))].filter(x=>x<=ym).sort().reverse();
  if(ms.length>1&&ms[0]===ym)ms.shift();ms=ms.slice(0,3);
  const g={};for(const m of ga)if(ms.includes(m.d.slice(0,7))&&m.t!=='fijo'){const k=m.t+'|'+m.c;g[k]=(g[k]||0)+m.a/ms.length}
  return{ms,f:Object.entries(g).map(([k,v])=>({k,t:k.split('|')[0],c:k.split('|')[1],v})).sort((a,b)=>(a.t>b.t)-(a.t<b.t)||b.v-a.v)};
}
const nomMs=ms=>{const s=[...ms].sort().map(x=>MES[+x.slice(5)-1]);return(s.length>1?s.slice(0,-1).join(', ')+' y '+s.at(-1):s[0])+' de '+[...ms].sort().at(-1).slice(0,4)};

/* ---------- vistas ---------- */
const paso=(t,a)=>`<div class="step"><button data-do="${a}" data-v="-1" aria-label="Anterior">${svg('<path d="M15 5l-7 7 7 7"/>')}</button><button data-do="${a}" data-v="1" aria-label="Siguiente">${svg('<path d="M9 5l7 7-7 7"/>')}</button><span>${t}</span></div>`;
const chk=(o)=>`<button class="ck" data-do="pagar" data-v="${h(o.it.id)}|${o.p}" aria-pressed="${!!o.m}" aria-label="${o.m?'Quitar pago de':'Marcar pagado'} ${h(o.it.n)}">${svg(OK)}</button>`;
const cuando=(d,f)=>{const n=Math.round((d-hoy())/864e5);return n<0?`<span class="late">Venció el ${fd(d)}</span>`:n===0?'<span class="late">Vence hoy</span>':n===1?'Vence mañana':f?`Vence el ${fd(d)}, en ${n} días`:`Sin día fijo, antes del ${fd(d)}`};
const filaP=o=>`<li>${chk(o)}<div class="grow"><b>${h(o.it.n)}</b><span class="sm mut">${o.m?'Pagado el '+fd(pd(o.m.d)):cuando(o.v,o.it.day)}</span></div><span class="num">${$$(o.m?o.m.a:o.it.a)}</span></li>`;
const barras=(f,mx)=>f.map(x=>`<div class="hb"><div><span>${h(x.n)}</span><b class="num">${$$(x.v)}</b></div><div class="tr"><i class="f-${x.t}" style="width:${Math.max(1,x.v/mx*100)}%"></i></div></div>`).join('');
const V={};
V.inicio=()=>{
  if(!per){per=pde(hoy());if(!cuenta(per).act.length&&cuenta(mueve(per,1)).act.length)per=mueve(per,1)}
  const c=cuenta(per),tot=Math.max(c.ing,c.gas+c.pend)||1,w=v=>`style="width:${v/tot*100}%"`;
  const T=[['fijo','Fijos pagados',c.fijo],['pend','Por pagar o reservado',c.pend],['variable','Variables',c.variable],['hormiga','Hormiga',c.hormiga],['libre','Libre',Math.max(0,c.libre)]];
  const oc=ocurre(add(hoy(),45)).filter(o=>!o.m).slice(0,5),b=base(),hm=b.f.filter(x=>x.t==='hormiga'),sh=hm.reduce((s,x)=>s+x.v,0);
  const ms=[],hh=hoy();for(let i=5;i>=0;i--){const d=D(hh.getFullYear(),hh.getMonth()-i,1),k=iso(d).slice(0,7),r={k,l:cor(d.getMonth()),fijo:0,variable:0,hormiga:0};for(const m of S.mov)if(m.k==='gasto'&&!m.tc&&m.d.startsWith(k))r[m.t]+=m.a;r.s=r.fijo+r.variable+r.hormiga;ms.push(r)}
  const mx=Math.max(...ms.map(m=>m.s));
  return paso(npp(per),'per')+`<section class="card"><h1>${!c.ing&&!c.gas&&!c.pend?'Aún no hay nada en este periodo':c.libre>=0?`Te quedan ${$$(c.libre)} libres`:`Te faltan ${$$(-c.libre)} para cubrir el plan`}</h1>
  <p class="mut" style="margin-top:6px">Ingresos de ${$$(c.ing)}, menos lo gastado y lo que falta por pagar.</p>${c.tc?`<p class="sm mut" style="margin-top:6px">Aparte llevas ${$$(c.tc)} en compras con tarjeta de crédito. Se descuentan cuando pagues la tarjeta.</p>`:''}
  <div class="seg" role="img" aria-label="Reparto del ingreso">${T.filter(t=>t[2]>0).map(t=>`<i class="f-${t[0]}" ${w(t[2])} data-tip="${t[1]}: ${h($$(t[2]))}\n${Math.round(t[2]/tot*100)} %"></i>`).join('')}</div>
  <div class="key">${T.map(t=>`<div><span><i class="sw f-${t[0]}"></i>${t[1]}</span><b class="num">${$$(t[2])}</b></div>`).join('')}</div></section>
  <div class="grid g2"><section class="card"><div class="row sp"><h2>Lo que sigue por pagar</h2><button class="lnk" data-do="ir" data-v="pagos">Ver calendario</button></div>${oc.length?`<ul class="list">${oc.map(filaP).join('')}</ul>`:'<p class="mut" style="margin-top:8px">No tienes pagos pendientes en los próximos 45 días.</p>'}</section>
  <section class="card"><h2>${hm.length?`En gastos hormiga se van ${$$(sh)} al mes`:'Tus gastos hormiga'}</h2>${hm.length?`<p class="sm mut">Promedio de ${nomMs(b.ms)}</p>${barras(hm.slice(0,6).map(x=>({...x,n:nom(x.c)})),hm[0].v)}<button class="lnk" data-do="ir" data-v="ahorro">Ver cuánto ahorro si los recorto</button>`:'<p class="mut" style="margin-top:8px">Registra tus compras pequeñas y aquí verás cuánto suman.</p>'}</section></div>
  <section class="card" style="margin-top:16px"><h2>Gasto de los últimos seis meses</h2>${mx?`<div class="leg">${Object.keys(TP).map(t=>`<span><i class="sw f-${t}"></i>${TP[t]}</span>`).join('')}</div>
  <div class="cols">${ms.map(m=>`<div tabindex="0" data-tip="${cap(m.l)}: ${h($$(m.s))}\n${Object.keys(TP).map(t=>TP[t]+': '+h($$(m[t]))).join('\n')}"><small>${m.s?$$(m.s,1):'sin datos'}</small><div class="st" style="height:${m.s/mx*84}%">${['hormiga','variable','fijo'].filter(t=>m[t]).map(t=>`<i class="f-${t}" style="flex:${m[t]} 1 0"></i>`).join('')}</div></div>`).join('')}</div><div class="xl">${ms.map(m=>`<span>${m.l}</span>`).join('')}</div>
  <details><summary>Ver las cifras</summary><div class="scroll"><table><thead><tr><th>Mes</th>${Object.values(TP).map(t=>`<th class="r">${t}</th>`).join('')}</tr></thead><tbody>${ms.map(m=>`<tr><td>${cap(m.l)}</td>${Object.keys(TP).map(t=>`<td class="r num">${$$(m[t])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`:'<p class="mut" style="margin-top:8px">El gráfico aparece con tu primer gasto registrado.</p>'}</section>`;
};
const listaM=()=>{
  const q=bus.trim().toLowerCase(),f=S.mov.filter(m=>(q||m.d.startsWith(mesM))&&(fil==='todo'||(m.k==='gasto'?m.t:m.k)===fil)&&(!q||(String(m.n||'')+' '+nom(m.c)).toLowerCase().includes(q)));
  if(!f.length)return`<p class="mut" style="margin-top:20px">${q||fil!=='todo'?'Nada coincide con lo que buscas.':'No hay movimientos este mes. Toca Registrar para agregar el primero.'}</p>`;
  const s=f.reduce((a,m)=>a+(m.k==='gasto'&&!m.tc?m.a:0),0),stc=f.reduce((a,m)=>a+(m.tc?m.a:0),0),g=new Map;for(const m of f.slice(0,250))g.set(m.d,[...(g.get(m.d)||[]),m]);
  return`<p style="margin-top:16px">${f.length} movimiento${f.length>1?'s':''}, <b class="num">${$$(s)}</b> en gastos${stc?` y <b class="num">${$$(stc)}</b> con tarjeta de crédito`:''}${f.length>250?'. Se muestran los 250 más recientes; busca para acotar.':''}</p>`+[...g].map(([d,x])=>{const e=pd(d),t=x.reduce((a,m)=>a+(m.k==='gasto'&&!m.tc?m.a:0),0);return`<div class="day"><span>${e.getDate()} de ${MES[e.getMonth()]}${q?' de '+e.getFullYear():''}</span><span class="num">${t?$$(t):''}</span></div>${x.map(m=>`<button class="mv" data-do="editar" data-v="${h(m.id)}"><i class="sw ${m.k==='gasto'?'f-'+m.t:'f-libre'}"></i><span class="grow"><b>${h(m.n||nom(m.c))}</b><span class="sm mut">${h(m.n&&m.k==='gasto'?nom(m.c)+', ':'')}${m.k==='gasto'?TIPO[m.t].toLowerCase()+(m.tc?', tarjeta de crédito':'')+(m.mo?', '+h(textoM(m.mo)):''):m.k==='ingreso'?'ingreso':'no cuenta como gasto'}</span></span><span class="num"${m.k==='ingreso'?' style="color:var(--ok);font-weight:700"':''}>${m.k==='ingreso'?'+ ':''}${$$(m.a)}</span></button>`).join('')}`}).join('');
};
V.movimientos=()=>{
  mesM??=iso(hoy()).slice(0,7);const[y,m]=mesM.split('-').map(Number);
  return paso(`${cap(MES[m-1])} ${y}`,'mesM')+`<section class="card"><div class="row sp"><h1>Movimientos</h1><button class="sec" data-do="importa">Importar</button></div><div class="fields"><input id="busca" type="search" placeholder="Buscar en todos los meses" aria-label="Buscar" value="${h(bus)}"><div class="chips">${[['todo','Todo'],['hormiga','Hormiga'],['variable','Variables'],['fijo','Fijos'],['ingreso','Ingresos'],['traslado','Entre cuentas']].map(([k,t])=>`<button data-do="fil" data-v="${k}" aria-pressed="${fil===k}">${t}</button>`).join('')}</div></div><div id="lm">${listaM()}</div></section>`;
};
V.plan=()=>{
  if(!per)V.inicio();
  const[y,m]=partes(per),ps=S.a.dias.map((_,i)=>mkp(y,m-1,i+1)),cs=ps.map(cuenta),it=S.items.filter(i=>ps.some(p=>activo(i,p)));
  const celda=(i,p,c)=>{if(!activo(i,p))return'<td></td>';if(i.k==='ingreso')return`<td class="r num">${$$(S.lig[i.id+'|'+p]?.a??i.a)}</td>`;
    if(i.k==='sobre')return`<td class="r"><span class="num">${$$(i.a)}</span><div class="tr" style="height:6px" data-tip="Usado: ${h($$(c.sob[i.id]))}"><i class="f-${i.t||'variable'}" style="width:${Math.min(100,c.sob[i.id]/(i.a||1)*100)}%"></i></div></td>`;
    const l=S.lig[i.id+'|'+p];return`<td class="r"><button class="pay num" data-do="pagar" data-v="${h(i.id)}|${p}" aria-pressed="${!!l}" aria-label="${h(i.n)}, ${l?'pagado':'marcar pagado'}">${$$(l?l.a:i.a)}${svg(OK,'')}</button></td>`};
  const gr=[['Ingresos',it.filter(i=>i.k==='ingreso')],['Pagos',it.filter(i=>i.k==='pago')],['Topes de gasto',it.filter(i=>i.k==='sobre')]];
  const pf=[];let q=pde(hoy()),ac=0;for(let k=0;k<S.n*6;k++,q=mueve(q,1)){const c=cuenta(q);if(c.act.length){ac+=c.libre;pf.push({q,l:c.libre,ac})}}
  const mx=Math.max(1,...pf.map(x=>x.l)),mn=Math.min(0,...pf.map(x=>x.l)),R=mx-mn;
  return paso(`${cap(MES[m-1])} ${y}`,'mesPer')+`<section class="card"><div class="row sp"><h1>Reparto ${S.n>1?'por quincena':'del mes'}</h1><button class="sec" data-do="item">Agregar al plan</button></div>
  ${it.length?`<table class="pt" style="margin-top:14px"><thead><tr><th>Concepto</th>${ps.map(p=>`<th class="r">Pago del ${fd(pini(p))}</th>`).join('')}</tr></thead><tbody>${gr.filter(g=>g[1].length).map(g=>`<tr class="gr"><td colspan="${S.n+1}">${g[0]}</td></tr>${g[1].sort((a,b)=>b.a-a.a).map(i=>`<tr><td><button class="nm" data-do="item" data-v="${h(i.id)}">${h(i.n)}</button></td>${ps.map((p,k)=>celda(i,p,cs[k])).join('')}</tr>`).join('')}`).join('')}</tbody>
  <tfoot><tr><td>Otros gastos</td>${cs.map((c,k)=>{const o=c.ing-c.libre-c.act.reduce((s,i)=>s+(i.k==='ingreso'?0:i.k==='sobre'?Math.max(i.a,c.sob[i.id]):S.lig[i.id+'|'+ps[k]]?.a??i.a),0);return`<td class="r num">${$$(o)}</td>`}).join('')}</tr><tr><td>Libre</td>${cs.map(c=>`<td class="r num">${$$(c.libre)}</td>`).join('')}</tr></tfoot></table><p class="sm mut" style="margin-top:10px">Marca la casilla cuando pagues. Toca un concepto para cambiarlo.</p>`:'<p class="mut" style="margin:10px 0 16px">El plan de este mes está vacío. Agrega tu ingreso, tus pagos fijos y un tope para el gasto diario.</p>'}</section>
  ${pf.length?`<section class="card" style="margin-top:16px"><h2>Lo que queda libre en los próximos seis meses</h2><p class="sm mut">Si cumples el plan y guardas todo lo libre, acumulas ${$$(ac)}.</p><div class="lib">${pf.map(x=>`<span class="num">${fd(pini(x.q))}</span><div class="ax" data-tip="Acumulado: ${h($$(x.ac))}"><i class="f-${x.l<0?'hormiga':'fijo'}" style="margin-left:${(Math.min(0,x.l)-mn)/R*100}%;width:${Math.max(.5,Math.abs(x.l)/R*100)}%;border-radius:${x.l<0?'4px 0 0 4px':'0 4px 4px 0'}"></i></div><b class="num"${x.l<0?' style="color:var(--acc)"':''}>${$$(x.l)}</b>`).join('')}</div></section>`:''}`;
};
V.pagos=()=>{
  mesP??=iso(hoy()).slice(0,7);const[y,m]=mesP.split('-').map(Number),u=ult(y,m-1),f0=(D(y,m-1,1).getDay()+6)%7,H=iso(hoy());
  const fin=D(y,m-1,u),oc=ocurre(new Date(Math.max(fin,add(hoy(),60)))),de=oc.filter(o=>iso(o.v).startsWith(mesP)),ve=oc.filter(o=>!o.m&&iso(o.v)<H),sum=l=>l.reduce((s,o)=>s+(o.m?o.m.a:o.it.a),0);
  const falta=de.filter(o=>!o.m);
  return paso(`${cap(MES[m-1])} ${y}`,'mesP')+`<section class="card"><div class="row sp"><h1>${ve.length?`${ve.length} pago${ve.length>1?'s':''} vencido${ve.length>1?'s':''} por ${$$(sum(ve))}`:falta.length?`${$$(sum(falta))} por pagar en ${MES[m-1]}`:de.length?`Todo pagado en ${MES[m-1]}`:`Sin pagos en ${MES[m-1]}`}</h1><div class="row">${hayR()&&modo==='nube'&&!S.a.avr?.[equipoR()]?'<button class="sec" data-do="ir" data-v="mis-ajustes">Activar notificaciones</button>':''}<button class="sec" data-do="ics">Pasar a mi calendario</button></div></div>
  <div class="cal">${['L','M','X','J','V','S','D'].map(d=>`<span>${d}</span>`).join('')}${'<div class="off"></div>'.repeat(f0)}${Array.from({length:u},(_,i)=>{const d=`${mesP}-${P(i+1)}`,x=de.filter(o=>iso(o.v)===d),z=x.filter(o=>!o.m);return`<div class="${d===H?'hoy ':''}${x.length?'has '+(z.length?(d<H?'v':''):'p'):''}"${x.length?` tabindex="0" data-tip="${x.map(o=>h(o.it.n)+': '+h($$(o.m?o.m.a:o.it.a))+(o.m?' (pagado)':'')).join('\n')}"`:''}>${i+1}${x.length?`<small class="w">${x.length>1?x.length+' pagos':h(x[0].it.n)}</small><small class="n">${z.length?z.length:'ok'}</small>`:''}</div>`}).join('')}</div></section>
  <div class="grid ${ve.length?'g11':''}">${ve.length?`<section class="card"><h2 class="late">Vencidos</h2><ul class="list">${ve.map(filaP).join('')}</ul></section>`:''}<section class="card"><h2>Pagos de ${MES[m-1]}</h2>${de.length?`<ul class="list">${de.filter(o=>!ve.includes(o)).map(filaP).join('')||'<li class="mut">El resto ya está en vencidos.</li>'}</ul>`:'<p class="mut" style="margin:8px 0 12px">Agrega un pago al plan con su día límite y aparecerá aquí.</p><button class="sec" data-do="item">Agregar un pago</button>'}</section></div>`;
};
const mensual=i=>i.ev?i.a*(i.s==='all'?S.n:1)/i.ev:0;
const simF=()=>{const p=pde(hoy());return[...base().f.map(x=>({...x,n:nom(x.c)})),...S.items.filter(i=>i.k==='pago'&&i.ev&&(!i.ha||i.ha>=p)&&!['credito','vivienda','servicios'].includes(i.c)).map(i=>({k:'it-'+i.id,t:'fijo',n:i.n,v:mensual(i),q:1})).filter(x=>x.v).sort((a,b)=>b.v-a.v)]};
function simT(f){return f.reduce((s,x)=>s+x.v*num(S.a.sim[x.k])/100,0)}
const simR=t=>{const g=S.a.meta,falta=num(g.v)-num(g.a);let s='';if(num(g.v)>0){if(falta<=0)s=`Ya completaste ${h(g.n||'tu meta')}.`;else if(t>0){const n=Math.ceil(falta/t),d=D(hoy().getFullYear(),hoy().getMonth()+n,1);s=n>240?'Con este recorte la meta queda a más de 20 años.':`Solo con estos recortes completas ${h(g.n||'tu meta')} en ${MES[d.getMonth()]} de ${d.getFullYear()}.`}}
  return`<span>Ahorras al mes</span><strong class="num">${$$(t)}</strong><p style="margin-top:8px;font-size:18px">Son <b class="num">${$$(t*12)}</b> en un año.</p>${s?`<p style="margin-top:8px">${s}</p>`:''}`};
V.ahorro=()=>{
  const f=simF(),g=S.a.meta,b=base(),falta=num(g.v)-num(g.a);let np=0;if(esF(g.f)){for(let p=mueve(pde(hoy()),1);pini(p)<=pd(g.f)&&np<999;p=mueve(p,1))np++}
  const sec=(t,x)=>x.length?`<h2 style="margin-top:22px">${t}</h2>`+x.map(r=>r.q?`<label class="sim row"><input type="checkbox" data-sim="${h(r.k)}" id="s-${h(r.k)}"${num(S.a.sim[r.k])?' checked':''}><span class="grow">Quitar ${h(r.n)}</span><b class="num">${$$(r.v)}</b></label>`:`<div class="sim"><div class="row"><label class="grow" for="s-${h(r.k)}">${h(r.n)}<br><span class="mut num">${$$(r.v)} al mes</span></label><b class="num" id="o-${h(r.k)}">${num(S.a.sim[r.k])} %</b></div><input type="range" min="0" max="100" step="5" data-sim="${h(r.k)}" id="s-${h(r.k)}" value="${num(S.a.sim[r.k])}"></div>`).join(''):'';
  return`<h1 style="margin-bottom:16px">Cuánto ahorras si recortas</h1><div class="grid g2" style="margin:0"><section class="card" style="order:2">${f.length?`<div class="chips"><button data-do="simh" data-v="25">Hormiga -25 %</button><button data-do="simh" data-v="50">Hormiga -50 %</button><button data-do="simh" data-v="100">Sin hormiga</button><button data-do="simh" data-v="0">Reiniciar</button></div>${b.ms.length?`<p class="sm mut" style="margin-top:12px">Mueve cada barra para probar. El valor mensual es el promedio de ${nomMs(b.ms)}.</p>`:''}${sec('Gastos hormiga',f.filter(x=>x.t==='hormiga'))}${sec('Gastos variables',f.filter(x=>x.t==='variable'))}${sec('Pagos del plan',f.filter(x=>x.q))}`:'<p>Registra algunos gastos y aquí podrás probar qué pasa si los reduces o los quitas.</p>'}</section>
  <div class="stick" style="order:1"><section class="res" id="res" aria-live="polite">${simR(simT(f))}</section><section class="card" style="margin-top:16px"><div class="row sp"><h2>${h(g.n||'Tu meta de ahorro')}</h2><button class="sec" data-do="meta">${num(g.v)?'Cambiar':'Definir'}</button></div>${num(g.v)>0?`<div class="tr" style="height:18px;margin-top:12px"><i class="f-fijo" style="width:${Math.min(100,num(g.a)/num(g.v)*100)}%"></i></div><p style="margin-top:8px"><b class="num">${$$(num(g.a))}</b> de ${$$(num(g.v))}</p>${falta>0&&esF(g.f)?`<p class="mut">${np?`Para llegar el ${fd(pd(g.f))} de ${g.f.slice(0,4)} debes guardar ${$$(falta/np)} en cada ${S.n>1?'quincena':'pago'}.`:'La fecha ya llegó. Cámbiala para recalcular.'}</p>`:''}`:`<p class="mut" style="margin-top:8px">${g.n?'Falta ponerle valor. ':''}Define cuánto necesitas y para cuándo, y verás lo que debes guardar en cada ${S.n>1?'quincena':'pago'}.</p>`}</section></div></div>`;
};
const catSel=(v,ex='')=>ex+Object.entries(S.cats).map(([k,c])=>`<option value="${h(k)}"${k===v?' selected':''}>${h(c[0])}</option>`).join('');
const opM=v=>Object.entries(MON).map(([k,m])=>`<option value="${k}"${k===v?' selected':''}>${k}, ${m[2]}</option>`).join('');
const opD=v=>Array.from({length:31},(_,i)=>`<option value="${i+1}"${i+1===v?' selected':''}>${i===30?'Último día del mes':i+1}</option>`).join('');
const radios=(n,o,v)=>`<div class="opt" role="radiogroup">${o.map(([k,t])=>`<label><input type="radio" name="${n}" id="${n}-${k}" value="${k}"${String(k)===String(v)?' checked':''}><span>${t}</span></label>`).join('')}</div>`;
V['mis-ajustes']=()=>{
  const a=S.a;return`<h1 style="margin-bottom:16px">Ajustes</h1><div class="grid g11" style="margin:0"><section class="card"><h2>Cómo te pagan</h2><form data-f="aj" class="fields"><label>Moneda<select id="aj-mon">${opM(a.mon)}</select></label><div><label>Frecuencia</label>${radios('aj-fr',[[2,'Cada quincena'],[1,'Cada mes']],S.n)}</div><div class="two"><label>${S.n>1?'Primer pago':'Día de pago'}<select id="aj-d1">${opD(a.dias[0])}</select></label>${S.n>1?`<label>Segundo pago<select id="aj-d2">${opD(a.dias[1])}</select></label>`:''}</div><label>Una compra pequeña es hormiga hasta<input id="aj-tope" inputmode="decimal" data-din value="${h(esc(num(a.tope)))}"></label><button class="pri">Guardar ajustes</button></form></section>
  <section class="card"><h2>Tus categorías</h2><p class="sm mut">Ya hay ${Object.keys(CAT).length} incluidas. Agrega las que te falten.</p><form data-f="cat" class="fields"><label>Nombre<input id="cat-n" maxlength="40" required></label><div><label>Tipo de gasto</label>${radios('cat-t',Object.entries(TIPO),'variable')}</div><button class="sec">Agregar categoría</button></form><ul class="list">${Object.entries(a.cats||{}).filter(x=>x[1]).map(([k,v])=>`<li><span class="grow">${h(v[0])}</span><button class="lnk" data-do="catx" data-v="${h(k)}">Quitar</button></li>`).join('')}</ul></section>
  ${tarjetaCu()}${tarjetaR()}${tarjetaS()}${tarjetaIA()}
  <section class="card"><h2>Tus datos</h2><p style="margin-top:8px">${modo==='demo'?'Estás en el ejemplo, así que nada se guarda.':modo==='nube'?'Se guardan en línea, en tu cuenta. Puedes descargar una copia cuando quieras.':'Se guardan solo en este navegador, no en un servidor. Si borras los datos del navegador se pierden, y otro equipo no los ve: descarga una copia cada cierto tiempo y cárgala donde la necesites.'}</p><div class="row" style="margin-top:14px"><button class="sec" data-do="copia">Descargar copia</button><button class="sec" data-do="csv">Descargar movimientos</button><button class="sec" data-do="importa">Importar del banco</button><button class="sec" data-do="carga">Cargar una copia</button></div>${copiasA()}${POLITICA?'<p class="sm" style="margin-top:16px"><a href="privacidad.html" target="_blank" rel="noopener">Política de datos</a></p>':''}</section>
  <section class="card"><h2>Empezar de cero</h2><p class="mut" style="margin:8px 0 14px">Borra ajustes, plan y movimientos. Descarga antes una copia si los quieres conservar.</p><button class="sec" data-do="borra">Borrar todo</button></section></div>`;
};
const monLocal=()=>{const r=(navigator.language||'').split('-')[1];return{CO:'COP',US:'USD',EC:'USD',SV:'USD',PA:'USD',ES:'EUR',MX:'MXN',PE:'PEN',CL:'CLP',AR:'ARS',BR:'BRL',GT:'GTQ',DO:'DOP'}[r]||'COP'};
const FX=[['Arriendo o hipoteca','vivienda'],['Servicios públicos','servicios'],['Celular e internet','celular'],['Cuota de crédito','credito'],['Tarjeta de crédito','credito'],['Suscripciones','susc']];
const bienv=()=>`<div class="wel"><h1>Reparte tu ingreso y descubre en qué se te va la plata</h1><p style="margin-top:10px">Dinos cuándo te pagan y qué pagos tienes. La app te muestra lo que queda libre, tus fechas límite, tus gastos hormiga y lo que ahorrarías sin ellos.</p><p class="mut" style="margin-top:8px">Es gratis.${modo==='nube'?'':FIREBASE?' Sin cuenta, tus datos se guardan solo en este equipo. Con cuenta, los ves en todos.':' No pide registro y tus datos se guardan en este equipo.'}</p>
<div class="row" style="margin-top:16px"><button class="sec" data-do="demo">Ver con datos de ejemplo</button><button class="sec" data-do="carga">Cargar una copia</button>${FIREBASE&&modo!=='nube'?'<button class="pri" data-do="cuenta">Entrar con Google</button>':''}</div>
<form class="card" data-f="ini"><h2>Tu ingreso</h2><div class="fields"><div class="two"><label>Moneda<select id="in-mon">${opM(monLocal())}</select></label><label>Recibes en cada pago<input id="in-a" inputmode="decimal" data-din placeholder="0" required></label></div><div><label>Te pagan</label>${radios('in-fr',[[2,'Cada quincena'],[1,'Cada mes']],2)}</div><div class="two"><label>Primer pago<select id="in-d1">${opD(15)}</select></label><label id="in-w2">Segundo pago<select id="in-d2">${opD(31)}</select></label></div></div>
<h2 style="margin-top:26px">Tus pagos de cada mes</h2><p class="sm mut">Llena solo los que tengas. Después puedes agregar más.</p>${FX.map((f,i)=>`<div class="fx"><input id="fx-n${i}" value="${f[0]}" aria-label="Nombre del pago" maxlength="60"><input id="fx-a${i}" inputmode="decimal" data-din placeholder="Valor" aria-label="Valor de ${f[0]}"><input id="fx-d${i}" type="number" min="1" max="31" placeholder="Día" aria-label="Día límite de ${f[0]}"></div>`).join('')}
<h2 style="margin-top:26px">Tope para salidas y gastos hormiga</h2><label style="margin-top:8px">Lo máximo que quieres gastar por pago recibido<input id="in-t" inputmode="decimal" data-din placeholder="Opcional"></label>
<button class="pri" style="margin-top:22px;width:100%">Crear mi plan</button></form></div>`;

/* ---------- pintar ---------- */
const NAV=[['inicio','Inicio','ini'],['movimientos','Gastos','mov'],['plan','Plan','plan'],['pagos','Pagos','pag'],['analisis','Análisis','ana'],['ahorro','Ahorro','aho']];
let sucio=false;
function pinta(fuerza){
  if(modo==='carga')return;
  deriva();const listo=!!docs.ajustes?.mon,M=$('main'),ae=document.activeElement;
  if(!fuerza&&M.contains(ae)&&ae.matches('input,select,textarea')&&last){sucio=true;if(vista==='movimientos'&&$('lm'))$('lm').innerHTML=listaM();return}
  sucio=false;sincR();
  $('fab').hidden=$('b-aj').hidden=!listo;$('nav').hidden=!listo;
  $('nav').innerHTML='<div>'+NAV.map(n=>`<a href="#${n[0]}"${vista===n[0]?' aria-current="page"':''}>${svg(ico[n[2]])}${n[1]}</a>`).join('')+'</div>';
  let t='';
  if(modo==='demo')t+='<div class="note"><span class="grow">Estos datos son un ejemplo y no se guardan.</span><button data-do="salir">Empezar con los míos</button></div>';
  if(aviso)t+=`<div class="note"><span class="grow">${h(aviso)}</span></div>`;
  if(listo&&vista==='inicio')t+=recuerda();
  if(listo&&['inicio','movimientos'].includes(vista))t+=avisoS();
  t+=listo?V[vista]():bienv();
  if(t!==last){const fid=ae&&M.contains(ae)?[ae.id,ae.dataset.do,ae.dataset.v]:null;M.innerHTML=last=t;
    if(fid){const e=fid[0]?$(fid[0]):[...M.querySelectorAll('[data-do]')].find(x=>x.dataset.do===fid[1]&&x.dataset.v===fid[2]);e?.focus({preventScroll:true})}}
}
document.addEventListener('focusout',()=>setTimeout(()=>{if(sucio)pinta()},60));
function ruta(){if(location.hash.startsWith('#cambios='))return;const k=location.hash.slice(1),v=V[k]?k:'inicio';if(v!==vista||!last){vista=v;pinta(true);scrollTo(0,0)}}
addEventListener('hashchange',ruta);
let tT;function toast(t,fn,b='Deshacer'){const e=$('toast');e.innerHTML=`<span></span>`;e.firstChild.textContent=t;if(fn){const x=document.createElement('button');x.textContent=b;x.onclick=()=>{e.hidden=true;fn()};e.append(x)}else e.append(Object.assign(document.createElement('span'),{textContent:' '}));e.hidden=false;clearTimeout(tT);tT=setTimeout(()=>e.hidden=true,7000)}

/* ---------- movimientos y plan ---------- */
const dm=d=>'mov-'+d.slice(0,7);
const MV=m=>({d:m.d,a:m.a,k:m.k,c:m.c,t:m.t||null,n:m.n||'',p:m.p||null,tc:m.tc?1:0,...(m.tf?{tf:m.tf}:{}),...(m.g?{g:m.g}:{}),...(m.ed?{ed:1}:{}),...(m.mo?{mo:m.mo}:{}),...(m.hr?{hr:m.hr}:{}),...(m.w?{w:1}:{})});
/* el mismo comercio, aunque cambie el número de la sucursal */
const mismo=(a,b)=>{const f=s=>/^(transferencia|qr) /i.test(s||'')?sinT(s):sinT(s).replace(/\b\d+\b/g,'').replace(/ +/g,' ').trim();a=f(a);return a.length>2&&a===f(b)};
function ponM(id,m,viejo){if(viejo&&dm(viejo.d)!==dm(m.d))put(dm(viejo.d),{m:{[id]:null}},true);put(dm(m.d),{m:{[id]:MV(m)}})}
function quitaM(m){put(dm(m.d),{m:{[m.id]:null}})}
const tipoDe=(c,a)=>{const x=S.cats[c]||['','variable'];return x[2]&&a>0&&a<=num(S.a.tope)?'hormiga':x[1]};
let abierto=null,tocoT=false,tocoS=false;
function dlg(spec){
  abierto=spec;tocoT=tocoS=false;const d=$('dlg');let t='';
  if(spec.q==='mov'){const e=spec.id&&S.mov.find(m=>m.id===spec.id),m=e||{d:iso(hoy()),a:0,k:'gasto',c:spec.c||'varios',t:'hormiga',n:''};tocoT=!!e;
    t=`<form data-f="mov" class="fields" style="margin:0"><h2>${e?'Editar movimiento':'Registrar'}</h2>${radios('m-k',[['gasto','Gasto'],['ingreso','Ingreso extra'],['traslado','Entre cuentas']],m.k)}
    <label>Valor<input class="big" id="m-a" inputmode="decimal" data-din placeholder="0" autocomplete="off" required value="${h(esc(m.a))}"></label>${e?e.mo?`<p class="sm mut">Fueron ${h(textoM(e.mo))}, pasados con la tasa del día. Si tu banco cobró otro valor, corrígelo aquí.</p>`:'':selM()}
    <div id="m-g" class="fields" style="margin:0"><label>Categoría<select id="m-c">${catSel(m.c)}</select></label><div><label>Tipo de gasto</label>${radios('m-t',Object.entries(TIPO),m.t)}<p class="sm mut" id="m-h" style="margin-top:6px"></p></div>${e?.p?'':`<label class="ck2"><input type="checkbox" id="m-tc"${m.tc?' checked':''}><span>La pagué con tarjeta de crédito. Se descuenta cuando pague la tarjeta.</span></label>`}</div><p class="sm mut" id="m-i"></p>
    <div class="two"><label>Fecha<input id="m-d" type="date" required value="${m.d}"></label><label>Detalle<input id="m-n" maxlength="80" placeholder="Opcional" value="${h(m.n)}"></label></div>
    <button class="pri">Guardar</button><div class="row sp">${e?'<button type="button" class="lnk" data-do="delM">Eliminar</button>':'<span></span>'}<button type="button" class="sec" data-do="cierra">Cancelar</button></div></form>`}
  if(spec.q==='item'){const e=spec.id&&S.items.find(i=>i.id===spec.id),h0=pde(hoy()),i=e||{n:'',a:0,k:'pago',c:'servicios',t:'fijo',s:'all',day:0,ev:1,de:h0,ha:''};if(!e)i.s=0;tocoS=!!e;
    let ps=[];for(let p=mueve(i.de<h0?i.de:h0,-1),k=0;k<S.n*20;k++,p=mueve(p,1))ps.push(p);if(!ps.includes(i.de))ps.unshift(i.de);if(i.ha&&!ps.includes(i.ha))ps.push(i.ha);
    const op=v=>ps.map(p=>`<option value="${p}"${p===v?' selected':''}>${fd(pini(p))} de ${p.slice(0,4)}</option>`).join('');
    t=`<form data-f="item" class="fields" style="margin:0"><h2>${e?'Editar el plan':'Agregar al plan'}</h2>${radios('i-k',[['pago','Pago'],['sobre','Tope de gasto'],['ingreso','Ingreso']],i.k)}
    <label>Nombre<input id="i-n" maxlength="60" required value="${h(i.n)}"></label><div class="two"><label>Valor cada vez<input id="i-a" inputmode="decimal" data-din placeholder="0" required value="${h(esc(i.a))}"></label><label id="i-wd">Día límite<input id="i-day" type="number" min="1" max="31" placeholder="Sin día fijo" value="${i.day||''}"></label></div>
    <label id="i-wc">Categoría<select id="i-c">${catSel(i.c,'<option value="*h"'+(i.c==='*h'?' selected':'')+'>Todos los gastos hormiga</option>')}</select></label>
    ${S.n>1?`<div><label>Sale del pago</label>${radios('i-s',[[0,'Del '+S.a.dias[0]],[1,S.a.dias[1]===31?'Fin de mes':'Del '+S.a.dias[1]],['all','De los dos']],i.s)}</div>`:''}
    <label>Se repite<select id="i-ev">${[[1,'Cada mes'],[2,'Cada 2 meses'],[3,'Cada 3 meses'],[6,'Cada 6 meses'],[12,'Cada año'],[0,'Una sola vez']].map(([k,x])=>`<option value="${k}"${k===i.ev?' selected':''}>${x}</option>`).join('')}</select></label>
    <div class="two"><label>Desde el pago del<select id="i-de">${op(i.de)}</select></label><label>Hasta<select id="i-ha"><option value="">Sin fecha final</option>${op(i.ha)}</select></label></div>
    <button class="pri">Guardar</button><div class="row sp">${e?'<button type="button" class="lnk" data-do="delI">Eliminar</button>':'<span></span>'}<button type="button" class="sec" data-do="cierra">Cancelar</button></div></form>`}
  if(spec.q==='meta'){const g=S.a.meta;t=`<form data-f="meta" class="fields" style="margin:0"><h2>Meta de ahorro</h2><label>¿Para qué ahorras?<input id="g-n" maxlength="60" required value="${h(g.n||'')}"></label><div class="two"><label>Cuánto necesitas<input id="g-v" inputmode="decimal" data-din required value="${h(esc(num(g.v)))}"></label><label>Ya tienes<input id="g-a" inputmode="decimal" data-din placeholder="0" value="${h(esc(num(g.a)))}"></label></div><label>Fecha<input id="g-f" type="date" value="${esF(g.f)?g.f:''}"></label><button class="pri">Guardar meta</button><button type="button" class="sec" data-do="cierra">Cancelar</button></form>`}
  if(spec.q==='borra')t=`<h2>¿Borrar todos tus datos?</h2><p style="margin:10px 0 18px">Se eliminan tus ajustes, tu plan y ${S.mov.length} movimientos. No se puede deshacer.</p><div class="row"><button class="pri" data-do="borraSi">Borrar todo</button><button class="sec" data-do="cierra">Cancelar</button></div>`;
  if(spec.q==='carga')t=`<h2>Cargar una copia</h2><p style="margin:10px 0">Reemplaza lo que haya ahora por el contenido del archivo.</p><input type="file" id="arch" accept=".json,application/json" aria-label="Archivo de copia"><p class="late sm" id="arch-e" role="alert"></p><details><summary>Pegar el texto de una copia</summary><textarea id="arch-t" rows="4" style="width:100%"></textarea><button class="pri" data-do="cargaT">Cargar texto</button></details><button class="sec" data-do="cierra" style="margin-top:8px">Cancelar</button>`;
  if(spec.q==='importa')t=dlgImporta();
  if(spec.q==='cambios')t=dlgCambios();
  if(spec.q==='cuenta')t=dlgCuenta();
  if(spec.q==='une')t=dlgUne();
  if(spec.q==='sms')t=dlgSMS();
  if(spec.q==='aut')t=dlgAut();
  if(spec.q==='vuelve')t=`<h2>¿Volver a la copia del ${fechaL(leeA()[+spec.id]?.f||iso(hoy()))}?</h2><p style="margin:10px 0 18px">Tu plan, tus ajustes y tus movimientos quedan como estaban ese día, en todos tus equipos. Lo que registraste después se pierde.</p><div class="row"><button class="pri" data-do="vuelveSi" data-v="${h(spec.id)}">Volver a esa copia</button><button class="sec" data-do="cierra">Cancelar</button></div>`;
  if(spec.q==='elim')t=`<h2>¿Eliminar tu cuenta?</h2><p style="margin:10px 0 18px">Se borran tus datos en línea y tu usuario. No se puede deshacer. Google te pedirá confirmar que eres tú.</p><div class="row"><button class="pri" data-do="elimSi">Eliminar cuenta</button><button class="sec" data-do="cierra">Cancelar</button></div>`;
  if(spec.q==='ia')t=dlgIA(spec);
  d.innerHTML=t;if(!d.open)d.showModal();ajusta();
}
function ajusta(){ /* campos que dependen de otros */
  if(abierto?.q==='mov'){const k=val('m-k');$('m-g').style.display=k==='gasto'?'':'none';$('m-i').textContent=k==='ingreso'?'Tu ingreso habitual ya está en el plan. Registra aquí solo lo adicional.':k==='traslado'?'Pagos de tarjeta ya anotados, retiros o pasos entre tus cuentas. No suman como gasto.':'';
    pintaM();const s=tipoDe(val('m-c'),valorM().a||0);if(!tocoT)$('m-t-'+s).checked=true;$('m-h').textContent=val('m-t')==='hormiga'?'Gasto pequeño o de costumbre que casi no se nota.':''}
  if(abierto?.q==='item'){const k=val('i-k');$('i-wd').style.visibility=k==='pago'?'':'hidden';$('i-wc').style.display=k==='ingreso'?'none':'';
    const o=$('i-c').options[0];o.hidden=o.disabled=k!=='sobre';if(k!=='sobre'&&$('i-c').value==='*h')$('i-c').value='varios';
    if(S.n>1&&!tocoS&&k==='pago'){const d=+val('i-day');if(d)$('i-s-'+(d>=S.a.dias[0]&&d<S.a.dias[1]?0:1)).checked=true}}
}
const val=i=>document.querySelector(`input[name="${i}"]:checked`)?.value??$(i)?.value??'';
const cierra=()=>{abierto=null;$('dlg').close()};
$('dlg').addEventListener('close',()=>{abierto=null});

/* ---------- lectura de alertas y cruce con el plan ---------- */
/* Entiende alertas de Bancolombia y comprobantes PSE. El id del movimiento sale del texto, así que pegar lo mismo dos veces no lo duplica. */
const DOMI=['an.notificacionesbancolombia.com','ayn.notificacionesbancolombia.com','achcolombia.com.co'];
const sinT=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9@]+/g,' ').trim();
const plata=s=>{const m=s.match(/[.,](\d{1,2})$/);return +(s.slice(0,m?-m[0].length:undefined).replace(/\D/g,'')+'.'+(m?m[1]:0))||0};
const VAL='\\$?\\s?(\\d[\\d.,]*\\d|\\d)',re=(a,b='')=>new RegExp(a+VAL+b,'i');
const FMT=[[re('Compraste ',' en (.+?) con tu T'),'compra',m=>m[2]],
[re('Retiraste ',' en (?:nuestro corresponsal )?(.+?)(?: de tu |,)'),'retiro',m=>'Retiro en '+m[2]],
[re('pagaste ',' por c[oó]digo QR.*? a la llave (\\S+)'),'transf',m=>'QR '+m[2]],
[re('Pagaste ',' a (.+?) desde '),'pago',m=>m[2]],
[re('transferiste ',' por Bot[oó]n Bancolombia a (.+?) desde '),'pago',m=>m[2]],
[re('transferiste ',' a la llave \\S+ desde .*? a (.+?) el \\d'),'transf',m=>'Transferencia a '+m[2]],
[re('transferiste ',' desde .*? a la cuenta \\*?(\\d+)'),'transf',m=>'Transferencia a la cuenta '+m[2]],
[re('transferiste ',' a (.+?) desde '),'transf',m=>'Transferencia a '+m[2]],
[re('Recargaste ',' a (.+?) desde '),'compra',m=>m[2]],
[re('recibiste una transferencia por ',' de (.+?) en tu '),'recibe',m=>'Recibido de '+m[2]],
[re('recibiste una transferencia de (.+?) por '),'recibe',m=>'Recibido de '+m[1],2],
[re('recibiste un pago de N[oó]mina de (.+?) por '),'nomina',m=>'Nómina '+m[1],2],
[re('recibiste un pago de (.+?) por '),'nomina',m=>'Pago de '+m[1],2]];
const fecha=(t,ms)=>{const m=t.match(/(?:el |transacci[oó]n: |\. )(\d\d)\/(\d\d)\/(\d{4}|\d\d)\b/),r=iso(new Date(+ms));if(!m)return r;const f=`${m[3].length===2?'20'+m[3]:m[3]}-${m[2]}-${m[1]}`;return esF(f)&&Math.abs(pd(f)-pd(r))<8*864e5?f:r};
function leeCorreo(x){if(x.x)return x.x; /* {id,sender,subject,snippet,internalDate} o {id,x} ya leído -> {id,d,a,q,n} · null: no es movimiento · raro:1: tiene valor y no se entendió */
  const dom=String(x.sender||'').toLowerCase().replace(/[<>]/g,'').split('@').pop();if(!DOMI.includes(dom))return null;
  const t=String(x.snippet||'').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' '),ms=+x.internalDate||Date.parse(x.date),b={id:'g'+x.id,ms,d:fecha(t,ms)};
  if(dom==='achcolombia.com.co'){if(!/aprobada/i.test(x.subject||''))return null;const m=t.match(new RegExp('Valor: '+VAL+' Empresa: (.+?) Descripci[oó]n: (.*?)(?: Fecha de la|$)','i'));if(!m)return{...b,raro:1};
    return{...b,id:'gp'+x.id,a:plata(m[1]),q:'pago',pse:1,n:/wompi|payu|mercado ?pago|ebanx|epayco|place ?to ?pay|bold/i.test(m[2])&&/[a-z]{3}/i.test(m[3])?m[3]:m[2]}}
  if(/rechazad|no fue exitos|no pudimos|no se pudo|declinad/i.test(t))return null;
  for(const[r,q,n,g]of FMT){const m=t.match(r);if(m)return{...b,a:plata(m[g||1]),q,n:n(m).slice(0,80),yo:(t.match(/: ([A-ZÑÁÉÍÓÚ]+(?: [A-ZÑÁÉÍÓÚ]+)+) pagaste/)||[])[1]}}
  return/\$\s?\d/.test(t)&&!/recibir[aá]s/i.test(t)?{...b,raro:1}:null;
}
const REG=[['credito',/icetex|\bnu comp|\baddi\b|davivienda|falabella banco|banco |financ|credito|credit|sufi\b|sistecredito/],['salud',/seguros de vida|\beps\b|\bips\b|medicina|prepagad/],['seguro',/seguros?\b|suramericana|\bsoat\b/],['celular',/comcel|claro\b|movistar|tigo|\bwom\b|\bune\b|\betb\b|virgin mobile/],['servicios',/\bepm\b|empresas publicas|\benel\b|codensa|vanti|acueducto|emcali|electrificadora|\bafinia\b/],['edu',/universi|colegio|instituto|academia/],['vivienda',/inmobiliaria|arrend|arriend|hipotec|alquiler/],
['uber',/uber(?! eats)|\bdidi\b(?! food)|cabify|indrive|\btaxi/],['domi',/rappi|ifood|didi food|uber eats|domicilio/],['susc',/spotify|netflix|prime video|disney|\bhbo|youtube|directv|google|apple|icloud|openai|claude|anthropic|paramount|crunchyroll|smart ?fit|bodytech/],
['gasolina',/\beds\b|texaco|terpel|primax|\besso\b|mobil\b|biomax|petrobras|gasolin|civica|tullave|transmilenio|metro de/],['parq',/parquea|parking|zonas? de est|\bpeaje|flypass/],['salud',/farma|drog|cruz verde|clinic|hospital|laborator|dental|optica/],
['antojos',/starbucks|tostao|juan valdez|bunuel|cafe\b|coffee|panader|pasteler|helad|reposter|dunkin|crepes/],['mercado',/carulla|exito|jumbo|\bd1\b|\bara\b|olimpica|makro|pricesmart|supermerc|surtimax|euro super|justo|oxxo|tienda|minimerc|sinintermediarios|fruver|carnic/],['rest',/restaur|frisby|mcdonal|burger|hamburg|pizz|asad|parrilla|\bkfc\b|subway|comedor|comidas|cocina|sushi|taco|snak|\bbar\b|cerve/],
['compras',/homecenter|falabella|dollarcity|decathlon|amazon|mercado ?libre|\bzara\b|ktronix|alkosto|\bjagi\b|aliexpress|temu\b|shein|\bs ?& ?m\b|arturo calle|\btennis\b/],['personal',/barber|peluq|spa\b/],['mascotas',/veterin|mascota/],['viajes',/avianca|latam|wingo|jetsmart|hotel|airbnb|booking|despegar/]];
const catDe=n=>{const t=sinT(n);return(REG.find(r=>r[1].test(t))||['varios'])[0]};
const VACIAS=new Set('plan cuota cuotas tarjeta pago pagos total credito seguro seguros salud moto carro celular internet ultima acuerdo confirmar estimado suscripcion revision banco servicios de del la el los las con por para y en al enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre mora'.split(' '));
const ALIAS={claro:['comcel'],rappicard:['davivienda','rappi'],rappi:['davivienda']};
const nombra=(it,t)=>{const w=t.split(' ');return sinT(it.n).split(' ').some(k=>k.length>1&&!VACIAS.has(k)&&[k,...(ALIAS[k]||[])].some(q=>w.some(z=>z===q||q.length>3&&z.startsWith(q))))};
const cerca=(a,b,p)=>Math.abs(a-b)<=Math.max(a,b)*p,dias=(a,b)=>Math.abs(a-b)/864e5;
function casaPago(x,usados){ /* pagos del plan que cubre este movimiento */
  const d=pd(x.d),t=sinT(x.n),c=catDe(x.n);
  const l=ocurre(add(d,60)).filter(o=>!o.m&&!usados.has(o.it.id+'|'+o.p)&&add(pini(o.p),-7)<=d&&add(o.v,90)>=d);
  const nm=l.filter(o=>nombra(o.it,t)),por=(f,p)=>f.filter(o=>cerca(o.it.a,x.a,p)).sort((q,w)=>q.v-w.v||Math.abs(q.it.a-x.a)-Math.abs(w.it.a-x.a))[0];
  let o=por(nm,.01);if(o)return[o];
  for(let k=2,s=nm[0]?.it.a||0;k<=Math.min(4,nm.length);k++){s+=nm[k-1].it.a;if(cerca(s,x.a,.01))return nm.slice(0,k)}
  o=por(nm,.15)||por(l.filter(o=>o.it.c===c||x.q==='pago'&&c==='varios'&&x.a%1000),.01)
    ||x.q==='pago'&&nm.filter(o=>o.it.c==='credito'&&x.a>=o.it.a*.5&&x.a<=o.it.a*3).sort((q,w)=>q.v-w.v)[0];return o?[o]:[]; /* la cuota de una tarjeta cambia cada mes */
}
function casaIngreso(x,usados){
  const d=pd(x.d),b=pde(d),r=[];for(const p of[b,mueve(b,1)])if(dias(pini(p),d)<=5)for(const i of S.items)if(i.k==='ingreso'&&activo(i,p)&&!S.lig[i.id+'|'+p]&&!usados.has(i.id+'|'+p)&&cerca(i.a,x.a,.25))r.push([Math.abs(i.a-x.a),i.id+'|'+p]);
  return r.sort((q,w)=>q[0]-w[0])[0]?.[1]||null;
}
function incorpora(msgs,desde,yo){ /* devuelve los parches por documento, sin tocar lo que la persona editó o borró */
  deriva();const sal={},usados=new Set,tomados=new Set,vis=new Set,ya=new Set;let nuevos=0,raro=0;
  for(const[n,d]of Object.entries(docs))if(n.startsWith('mov-'))for(const[id,v]of Object.entries(d?.m||{})){ya.add(id);if(v?.g)ya.add(v.g)}
  let l=[];for(const m of msgs){if(vis.has(m.id))continue;vis.add(m.id);const x=leeCorreo(m);if(!x)continue;if(x.raro){if(x.d>=desde)raro++;continue}if(x.yo)yo=x.yo;if(x.a>0&&x.d>=desde)l.push(x)}
  l.sort((a,b)=>a.ms-b.ms);
  const deB=l.filter(x=>!x.pse&&x.q==='pago');
  l=l.filter(x=>{if(!x.pse)return true;const b=deB.find(b=>!b.par&&cerca(b.a,x.a,.0001)&&dias(pd(b.d),pd(x.d))<=1);if(b){b.par=1;if(catDe(b.n)==='varios')b.n=x.n;return false}return true});
  const pon=(id,m)=>{(sal[dm(m.d)]??={m:{}}).m[id]=m};
  const yoT=sinT(yo).split(' ');
  for(const x of l){
    if(ya.has(x.id))continue;
    const k0=x.q==='nomina'?'ingreso':x.q==='recibe'||x.q==='retiro'?'traslado':'gasto';
    const mio=S.mov.find(m=>!m.g&&!tomados.has(m.id)&&!('is'.includes(x.id[0])&&m.id[0]===x.id[0]&&m.id.length>8)&&(m.id[0]!=='g'||x.q==='pago'&&m.id.startsWith('gp')!==!!x.pse)&&m.k===k0&&cerca(m.a,x.a,.005)&&dias(pd(m.d),pd(x.d))<=(m.p?10:m.id[0]==='g'?1:2));
    if(mio){tomados.add(mio.id);(sal[dm(mio.d)]??={m:{}}).m[mio.id]={...((sal[dm(mio.d)].m[mio.id])||{}),g:x.id};continue}
    const b={d:x.d,a:x.a,k:k0,c:k0,t:null,n:x.n,p:null};
    if(k0==='ingreso')b.p=casaIngreso(x,usados);
    const par=x.q==='transf'?sinT(x.n.replace(/^Transferencia a /,'')).split(' '):[];
    if(par.length>1&&yoT.length>1&&par.every(w=>yoT.includes(w))){b.k=b.c='traslado'}
    else if(k0==='gasto'){
      const o=x.q==='transf'?[]:casaPago(x,usados);
      if(o.length){let r=x.a;o.forEach((q,i)=>{const p=q.it.id+'|'+q.p,a=i===o.length-1?Math.round(r*100)/100:q.it.a;r-=a;usados.add(p);pon(x.id+(i?'-'+i:''),{...b,a,c:q.it.c,t:q.it.t||'fijo',n:q.it.n,p})});nuevos++;continue}
      const ig=S.mov.filter(m=>!m.p&&mismo(m.n,x.n)),h=ig.find(m=>m.ed)||ig[0]; /* primero lo que la persona corrigió */
      if(h&&h.k!=='gasto'){b.k=b.c=h.k}else if(h?.ed&&S.cats[h.c]){b.c=h.c;b.t=h.t}else{b.c=h&&S.cats[h.c]?h.c:x.q==='transf'?'transf':catDe(x.n);b.t=x.q==='pago'&&b.c==='salud'?'fijo':'is'.includes(x.id[0])&&b.c==='varios'&&x.a>num(S.a.tope)*3?'variable':tipoDe(b.c,x.a)}
    }else if(x.q==='recibe'){const h=S.mov.find(m=>sinT(m.n)===sinT(x.n)&&m.k==='ingreso');if(h)b.k=b.c='ingreso'}
    if(x.tc&&b.k==='gasto')b.tc=1;if(x.tf)b.tf=x.tf;if(x.mo)b.mo=x.mo;if(x.hr)b.hr=x.hr;if(x.w)b.w=1;
    if(b.p)usados.add(b.p);pon(x.id,b);nuevos++;
  }
  return{sal,nuevos,raro,yo};
}
/* ---------- archivos ---------- */
function baja(f,x){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([x]));a.download=f;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function carga(x){
  try{const o=JSON.parse(x);if(o.app!=='cuentas-claras'||!o.docs?.ajustes)throw 0;const n={};for(const[k,v]of Object.entries(o.docs))if(/^(ajustes|plan|mov-\d{4}-\d\d)$/.test(k)&&v&&typeof v==='object')n[k]=v;
    if(modo==='demo'){docs=antesDemo.docs;modo=antesDemo.modo}
    cierra();last='';reemplaza(n);toast('Copia cargada.')}
  catch(e){if($('arch-e'))$('arch-e').textContent='Ese archivo no es una copia de Cuentas claras.';else{aviso='La copia no se cargó completa. Inténtalo otra vez.';pinta()}}
}
const ics=()=>{const H=iso(hoy()),l=ocurre(add(hoy(),90)).filter(o=>!o.m&&iso(o.v)>=H),x=s=>String(s).replace(/[\\;,]/g,'\\$&').replace(/\s+/g,' '),f=d=>iso(d).replace(/-/g,'');
  return{n:l.length,x:['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Cuentas claras//ES',...l.flatMap(o=>['BEGIN:VEVENT',`UID:${o.it.id}-${o.p}@cuentas-claras`,`DTSTAMP:${f(hoy())}T120000Z`,`DTSTART;VALUE=DATE:${f(o.v)}`,`DTEND;VALUE=DATE:${f(add(o.v,1))}`,`SUMMARY:${x('Pagar '+o.it.n+' '+$$(o.it.a))}`,'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${x(o.it.n)}`,'TRIGGER:-P1D','END:VALARM','END:VEVENT']),'END:VCALENDAR'].join('\r\n')}};

/* ---------- ejemplo ---------- */
function ejemplo(){
  const o={ajustes:{mon:'COP',dias:[15,31],tope:35000,meta:{n:'Vacaciones',v:6000000,a:1200000,f:iso(add(hoy(),240))},sim:{}},plan:{items:{}}};docs=o;deriva();
  const h0=pde(hoy()),de=mueve(h0,-2);let r=7;const az=()=>(r=(r*16807)%2147483647)/2147483647;
  [['Salario',1650000,'ingreso','','all'],['Arriendo',780000,'pago','vivienda',1,5],['Energía y agua',145000,'pago','servicios',0,22],['Internet y celular',98000,'pago','celular',0,20],['Tarjeta de crédito',260000,'pago','credito',1,3],['Plataformas de video',54900,'pago','susc',0,18],['Gimnasio',95000,'pago','susc',1,2],['Mercado',260000,'sobre','mercado','all'],['Salidas y antojos',180000,'sobre','*h','all']].forEach((x,i)=>o.plan.items['e'+i]={n:x[0],a:x[1],k:x[2],c:x[3]||'ingreso',t:CAT[x[3]]?.[1]||'hormiga',s:x[4],day:x[5]||0,ev:1,de,ha:null});
  const M=(d,a,c,t,n,p)=>{const k=dm(d);(o[k]??={m:{}}).m['x'+Object.keys(o[k].m).length+k]={d,a,k:'gasto',c,t,n:n||'',p:p||null}};
  for(let i=175;i>=0;i--){const d=iso(add(hoy(),-i)),dd=+d.slice(8);if(az()<.42)M(d,Math.round(6+az()*16)*1000,'antojos','hormiga','Café y pan');if(az()<.2)M(d,Math.round(18+az()*22)*1000,'domi','hormiga','');if(az()<.17)M(d,Math.round(9+az()*14)*1000,'uber','hormiga','');if(i%8===3)M(d,Math.round(75+az()*60)*1000,'mercado','variable','Mercado');if(i%23===5)M(d,Math.round(60+az()*90)*1000,'compras','variable','');if(az()<.07)M(d,Math.round(10+az()*25)*1000,'varios','hormiga','');if(i>50&&dd===5)M(d,780000,'vivienda','fijo','Arriendo');if(i>50&&dd===20)M(d,303000,'servicios','fijo','Servicios e internet')}
  deriva();for(const x of ocurre(hoy()))if(iso(x.v)<iso(add(hoy(),-1)))M(iso(x.v),x.it.a,x.it.c,'fijo',x.it.n,x.it.id+'|'+x.p);
  return o;
}

/* ---------- acciones ---------- */
const mesMas=(s,k)=>{const[y,m]=s.split('-').map(Number),d=D(y,m-1+k,1);return iso(d).slice(0,7)};
const A={
  ir:v=>{location.hash=v},per:v=>{per=mueve(per,+v);pinta()},mesPer:v=>{per=mueve(per,+v*S.n);pinta()},mesM:v=>{mesM=mesMas(mesM,+v);bus='';pinta()},mesP:v=>{mesP=mesMas(mesP,+v);pinta()},
  fil:v=>{fil=v;pinta()},nuevo:()=>{dlg({q:'mov'});$('m-a').focus()},editar:v=>dlg({q:'mov',id:v}),item:v=>dlg({q:'item',id:v}),meta:()=>dlg({q:'meta'}),cierra,
  pagar:v=>{const l=S.lig[v];if(l){quitaM(l);toast('Quedó sin pagar.',()=>ponM(l.id,l));return}const[i]=v.split('|'),it=S.items.find(x=>x.id===i),id=uid();if(!it)return;ponM(id,{d:iso(hoy()),a:it.a,k:'gasto',c:it.c,t:it.t||'fijo',n:it.n,p:v});toast(`${it.n}: pagado hoy.`,()=>dlg({q:'mov',id}),'Cambiar valor o fecha')},
  delM:()=>{const m=S.mov.find(x=>x.id===abierto.id);cierra();quitaM(m);toast('Movimiento eliminado.',()=>ponM(m.id,m))},
  delI:()=>{const id=abierto.id,v=copia(docs.plan.items[id]);cierra();put('plan',{items:{[id]:null}});toast('Se quitó del plan.',()=>put('plan',{items:{[id]:v}}))},
  catx:v=>{const c=copia(docs.ajustes.cats[v]);put('ajustes',{cats:{[v]:null}});toast('Categoría quitada.',()=>put('ajustes',{cats:{[v]:c}}))},
  simh:v=>{const s={};for(const x of simF())if(v==='0'||x.t==='hormiga')s[x.k]=+v;put('ajustes',{sim:s})},
  demo:()=>{antesDemo={docs,modo};modo='demo';docs=ejemplo();per=mesM=mesP=null;last='';if(location.hash==='#inicio'||!location.hash)pinta(true);else location.hash='inicio';scrollTo(0,0)},
  salir:()=>{({docs,modo}=antesDemo);per=mesM=mesP=null;last='';pinta(true);scrollTo(0,0)},
  copia:()=>{if(modo!=='demo')put('ajustes',{copia:iso(hoy())});baja(`cuentas-claras-${iso(hoy())}.json`,JSON.stringify({app:'cuentas-claras',v:1,docs}))},
  csv:()=>{const q=s=>{s=String(s);if(/^[=+\-@]/.test(s))s="'"+s;return`"${s.replace(/"/g,'""')}"`};baja('movimientos.csv','\ufeff'+['Fecha;Detalle;Categoría;Tipo;Valor',...S.mov.map(m=>[m.d,q(m.n||''),q(nom(m.c)),m.k==='gasto'?TIPO[m.t]:m.k==='ingreso'?'Ingreso':'Entre cuentas',m.a].join(';'))].join('\r\n'))},
  ics:()=>{const i=ics();i.n?baja('pagos.ics',i.x):toast('No hay pagos pendientes en los próximos 90 días.')},
  carga:()=>dlg({q:'carga'}),importa:()=>dlg({q:'importa'}),cargaT:()=>carga($('arch-t').value),
  borra:()=>dlg({q:'borra'}),borraSi:()=>{cierra();if(modo==='demo')return A.salir();olvidaIA();reemplaza({});location.hash='inicio';toast('Datos borrados.')},
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b){A[b.dataset.do]?.(b.dataset.v);return}if(e.target===$('dlg'))cierra()});
document.addEventListener('input',e=>{const t=e.target;
  if(t.matches('[data-din]')&&!(t.id==='m-a'&&extraM())&&!MON[(val('in-mon')&&!docs.ajustes)?val('in-mon'):S.a.mon][0]){const v=t.value.replace(/\D/g,'').slice(0,13);t.value=v?(+v).toLocaleString('es-CO'):''}
  if(t.name==='m-t')tocoT=true;if(t.name==='i-s')tocoS=true;
  if(t.id==='busca'){bus=t.value;$('lm').innerHTML=listaM()}
  if(t.name==='in-fr'){$('in-w2').style.visibility=val('in-fr')==='2'?'':'hidden'}
  if(t.dataset.sim){const v=t.type==='checkbox'?(t.checked?100:0):+t.value;S.a.sim[t.dataset.sim]=v;const o=$('o-'+t.dataset.sim);if(o)o.textContent=v+' %';$('res').innerHTML=simR(simT(simF()))}
  if($('dlg').open&&$('dlg').contains(t))ajusta()});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.sim)put('ajustes',{sim:{[t.dataset.sim]:t.type==='checkbox'?(t.checked?100:0):+t.value}});
  if(t.id==='arch'&&t.files[0])t.files[0].text().then(carga)});
const F={
  mov:()=>{const{a,mo}=valorM();if(!a){pintaM();$('m-a').focus();return}const k=val('m-k'),o=S.mov.find(m=>m.id===abierto.id),id=o?.id||uid(),m={d:val('m-d'),a,k,c:k==='gasto'?val('m-c'):k,t:k==='gasto'?val('m-t'):null,n:val('m-n').trim(),p:o?.k===k?o.p:null,g:o?.g,tf:o?.tf,mo:o?o.mo:mo,hr:o?.hr,w:o?.w,tc:k==='gasto'&&$('m-tc')?.checked?1:0},cam=o&&k==='gasto'&&!o.p&&(o.c!==m.c||o.t!==m.t||o.k!==k);if(cam||o?.ed||!o&&tocoT)m.ed=1;if(o?.tf&&k==='gasto'&&!!o.tc!==!!m.tc)put('ajustes',{tarj:{[o.tf]:m.tc?'c':'d'}},true);cierra();ponM(id,m,o);if(!o)toast(k==='gasto'?`${nom(m.c)}: ${$$(a)}`:'Registrado.',()=>quitaM({...m,id}));
    if(cam&&m.n){const ot=S.mov.filter(x=>x.id!==id&&!x.p&&x.k==='gasto'&&mismo(x.n,m.n)&&(x.c!==m.c||x.t!==m.t));toast('Listo. Las próximas de '+m.n.slice(0,30)+' quedarán igual.',ot.length?()=>{const g={};for(const x of ot)(g[dm(x.d)]??={m:{}}).m[x.id]={c:m.c,t:m.t};for(const[n,p]of Object.entries(g))put(n,p,true);pinta();toast('Cambiadas: '+ot.length+'.')}:null,'Cambiar también las anteriores ('+ot.length+')')}},
  item:()=>{const a=lee(val('i-a'));if(!a){$('i-a').focus();return}const id=abierto.id||uid(),k=val('i-k'),c=k==='ingreso'?'ingreso':val('i-c'),ev=+val('i-ev');let de=val('i-de');const old=S.items.find(i=>i.id===id);
    const s=S.n>1?(val('i-s')==='all'?'all':+val('i-s')):0,day=k==='pago'?+val('i-day')||0:0;
    if(s!=='all'&&S.n>1&&+de.slice(-1)!==s+1&&(!old||!ev))de=mueve(de,1);
    const it={n:val('i-n').trim(),a,k,c,t:k==='ingreso'?null:c==='*h'?'hormiga':(S.cats[c]||[])[1]||'variable',s,day,ev,de,ha:val('i-ha')||null};
    if(!old&&k==='pago'&&day&&val('i-de')===pde(hoy())&&activo({...it,ha:''},de)&&vence(it,de)<hoy())it.de=mueve(de,ev?1:S.n);
    cierra();put('plan',{items:{[id]:it}});toast('Plan actualizado.')},
  meta:()=>{const g={n:val('g-n').trim(),v:lee(val('g-v')),a:lee(val('g-a')),f:val('g-f')||null};cierra();put('ajustes',{meta:g})},
  aj:()=>{const n=+val('aj-fr'),m=val('aj-mon');let d=[+val('aj-d1')];if(n===2){d.push(+val('aj-d2')||(d[0]<17?d[0]+15:d[0]-15));if(d[0]===d[1])return toast('Los dos días de pago deben ser distintos.')}d.sort((a,b)=>a-b);per=null;const cambia=n!==S.n;put('ajustes',{mon:m,dias:d,tope:m!==S.a.mon&&lee(val('aj-tope'))===num(S.a.tope)?MON[m][1]:lee(val('aj-tope'))},true);document.activeElement?.blur();pinta(true);toast(cambia?'Cambió la frecuencia. Revisa los valores de tu plan.':'Ajustes guardados.')},
  cat:()=>{const n=val('cat-n').trim();if(!n)return;put('ajustes',{cats:{['c'+uid()]:[n,val('cat-t')]}},true);pinta(true);toast('Categoría agregada.')},
  ini:()=>{const mon=val('in-mon'),n=+val('in-fr');let d=[+val('in-d1')];if(n===2)d.push(+val('in-d2'));if(d[0]===d[1])return toast('Los dos días de pago deben ser distintos.');d.sort((a,b)=>a-b);
    S.a.mon=mon;S.a.dias=d;S.n=n;const ing=lee(val('in-a'));if(!ing){$('in-a').focus();return}
    const de=pde(hoy()),items={};items[uid()]={n:'Ingreso',a:ing,k:'ingreso',c:'ingreso',t:null,s:'all',day:0,ev:1,de,ha:null};
    FX.forEach((f,i)=>{const a=lee(val('fx-a'+i)),day=Math.min(31,+val('fx-d'+i)||0);if(!a)return;const s=n>1&&!(day>=d[0]&&day<d[1])?1:0;const it={n:val('fx-n'+i).trim()||f[0],a,k:'pago',c:f[1],t:'fijo',s,day,ev:1,de,ha:null};if(day&&activo(it,de)&&vence(it,de)<hoy())it.de=mueve(de,1);items[uid()+i]=it});
    const t=lee(val('in-t'));if(t)items[uid()+'t']={n:'Salidas y gastos hormiga',a:t,k:'sobre',c:'*h',t:'hormiga',s:'all',day:0,ev:1,de,ha:null};
    document.activeElement?.blur();put('ajustes',{mon,dias:d,tope:MON[mon][1]},true);put('plan',{items},true);last='';vista='plan';if(location.hash!=='#plan')location.hash='plan';pinta(true);scrollTo(0,0)},
};
document.addEventListener('submit',e=>{e.preventDefault();F[e.target.dataset.f]?.()});
const tip=$('tip'),pt=e=>{const t=e.target.closest?.('[data-tip]');if(!t){tip.hidden=true;return}tip.textContent=t.dataset.tip;tip.hidden=false;const r=t.getBoundingClientRect(),w=tip.offsetWidth,q=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tip.style.top=(r.top-q-8<4?Math.min(innerHeight-q-4,r.bottom+8):r.top-q-8)+'px'};
document.addEventListener('pointerover',pt);document.addEventListener('focusin',pt);addEventListener('scroll',()=>tip.hidden=true,{passive:true});
