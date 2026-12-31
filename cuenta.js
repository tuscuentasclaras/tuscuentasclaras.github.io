'use strict';
/* Cuenta opcional: guarda los mismos documentos en Firestore y los refleja en todos los equipos. */
const LC='cuentas-claras-cuenta',LA='cuentas-claras-auto';
let autP=null;
const CASILLA=()=>`<label class="ck2" style="margin:0 0 14px"><input type="checkbox" id="cu-a"><span>Autorizo el tratamiento de mis datos personales y su almacenamiento en servidores de Google fuera de Colombia, según la <a href="privacidad.html" target="_blank" rel="noopener">política de datos</a>.</span></label>`;
/* la autorización queda en la cuenta, con la versión de la política y la hora */
function autoriza(){
  if(!POLITICA||modo!=='nube'||docs.ajustes?.aut?.v===POLITICA)return;
  if(autP){put('ajustes',{aut:{v:POLITICA,t:autP}},true);autP=null}else if(!$('dlg').open)dlg({q:'aut'});
}
const dlgAut=()=>`<h2>Tus datos personales</h2><p style="margin:10px 0">Para guardar tus cuentas en línea necesitamos tu autorización. Si no estás de acuerdo, puedes salir o eliminar tu cuenta en Ajustes.</p>${CASILLA()}<div class="row"><button class="pri" id="cu-s" data-do="autSi" disabled>Continuar</button><button class="sec" data-do="saleC">Salir</button></div>`;
/* copia semanal en este equipo, por si se borra algo o falla la cuenta: guarda las tres últimas */
const leeA=()=>{try{const a=JSON.parse(localStorage.getItem(LA));return a?.u===yo?.uid&&Array.isArray(a?.l)?a.l:[]}catch{return[]}};
function copiaA(n){
  if(!n.ajustes?.mon||!n.plan)return;const l=leeA(),H=iso(hoy());if(l[0]&&l[0].f>iso(add(hoy(),-7)))return;
  for(let q=[{f:H,d:n},...l].slice(0,3);q.length;q.pop())try{localStorage.setItem(LA,JSON.stringify({u:yo.uid,l:q}));return}catch{}
}
const fechaL=f=>{const e=pd(f);return`${e.getDate()} de ${MES[e.getMonth()]}`};
const copiasA=()=>{const l=modo==='nube'?leeA():[];return l.length?`<p class="sm mut" style="margin-top:16px">Cada semana se guarda sola una copia en este equipo.</p><div class="row" style="margin-top:8px">${l.map((x,i)=>`<button class="lnk" data-do="vuelve" data-v="${i}">Volver a la del ${fechaL(x.f)}</button>`).join('')}</div>`:''};
let fb=null,yo=null,colN=null,quitaD=null,quitaS=null,sinc=false,sms=[],entrando=false;
const memo=(k,v)=>{try{v===undefined?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}};
const tieneC=()=>{try{return!!FIREBASE&&localStorage.getItem(LC)==='1'}catch{return false}};
let cargaF=null;
const abreF=()=>cargaF??=new Promise((si,no)=>{const s=document.createElement('script');s.src='nube/firebase.js';s.onload=()=>{try{fb=abreFirebase(FIREBASE);si(fb)}catch(e){no(e)}};s.onerror=()=>{cargaF=null;s.remove();no(Error('red'))};document.head.append(s)});
/* un mapa vacío en una escritura parcial borraría lo que hay en la nube */
const limpia=o=>{const r={};for(const[k,v]of Object.entries(o)){if(v&&typeof v==='object'&&!Array.isArray(v)){const x=limpia(v);if(Object.keys(x).length)r[k]=x}else if(v!==undefined)r[k]=v}return r};
const fallaN=e=>{aviso=e?.code==='resource-exhausted'?'El servicio llegó a su límite gratuito de hoy. Los cambios quedan en este equipo y se envían después.':'Un cambio no se pudo guardar en tu cuenta. Recarga la página para ver lo que quedó guardado.';pinta()};
function subeN(n,p){const x=limpia(p);if(Object.keys(x).length)fb.setDoc(fb.doc(colN,n),x,{merge:true}).catch(fallaN)}
let avrA=null,autA=null;const docsA=()=>autA;
function reemplazaN(nuevo,viejos){if(nuevo.ajustes){nuevo.ajustes.sms=codS||null;nuevo.ajustes.avr=avrA;const a=docsA();if(a)nuevo.ajustes.aut=a} /* el buzón es de la cuenta, no de la copia */
  const b=fb.writeBatch();for(const n of viejos)if(!nuevo[n])b.delete(fb.doc(colN,n));for(const n of Object.keys(nuevo))b.set(fb.doc(colN,n),copia(nuevo[n]));return b.commit().catch(e=>{fallaN(e);throw e})}
function conectaN(u){
  yo=u;autA=null;sinc=false;memo(LC,'1');colN=fb.collection(fb.db,'usuarios',u.uid,'docs');modo='carga';$('main').innerHTML='<h1>Abriendo tu cuenta</h1><p class="mut" id="espera">Un momento.</p>';last='';
  const lento=setTimeout(()=>{if($('espera'))$('espera').textContent='Tu cuenta está tardando en responder. Revisa tu conexión a internet.'},9000);
  quitaD?.();quitaD=fb.onSnapshot(colN,{includeMetadataChanges:true},s=>{
    const n={};s.forEach(d=>{n[d.id]=d.data()});const srv=!s.metadata.fromCache;
    if(modo==='carga'){if(!n.ajustes&&!srv)return;clearTimeout(lento);modo='nube';docs=n;per=mesM=mesP=null;pinta(true)}
    else if(modo==='demo')antesDemo.docs=n;else{docs=n;pinta()}
    autA=n.ajustes?.aut||autA;
    if(srv&&!sinc){sinc=true;copiaA(n);concilia(n);muestraC();autoriza()}
    escuchaS();
  },()=>{clearTimeout(lento);if(modo==='carga'){modo='nube';docs={}}aviso='Se perdió la conexión con tu cuenta. Recarga la página.';pinta(true)});
}
function concilia(n){ /* lo que este equipo tenía antes de entrar */
  const l=leerL();if(!l)return;
  if(!n.ajustes?.mon){docs=l;pinta(true);reemplazaN(l,[]).then(()=>{memo(LS);toast('Lo que tenías en este equipo ya está en tu cuenta.')},()=>{});return}
  if(JSON.stringify(faltan(l,n))==='{}'){memo(LS);return}
  dlg({q:'une'});
}
function faltan(l,n){ /* movimientos y conceptos del plan que la cuenta no tiene */
  const r={};for(const[k,d]of Object.entries(l))if(k.startsWith('mov-'))for(const[id,v]of Object.entries(d?.m||{}))if(v&&!(id in(n[k]?.m||{})))(r[k]??={m:{}}).m[id]=v;
  const ya=Object.values(n.plan?.items||{}).filter(Boolean).map(i=>i.k+sinT(i.n));for(const[id,v]of Object.entries(l.plan?.items||{}))if(v&&!(id in(n.plan?.items||{}))&&!ya.includes(v.k+sinT(v.n)))(r.plan??={items:{}}).items[id]=v;return r;
}
const dlgCuenta=()=>`<h2>Entrar a tu cuenta</h2><p style="margin:10px 0">Lo que registres se guarda en línea y aparece al momento en todos los equipos donde entres. Usa tu cuenta de Google; la app solo recibe tu nombre y correo.</p><p class="sm mut" style="margin-bottom:14px">Tus datos se guardan en Firebase, de Google. Ningún otro usuario puede verlos, pero quien administra la app tiene acceso técnico a la base de datos. Si prefieres que no salgan de este equipo, sigue sin cuenta.</p>${POLITICA?CASILLA():''}<p class="late sm" id="cu-e" role="alert"></p><div class="row"><button class="pri" id="cu-b" data-do="entraG" disabled>Preparando</button><button class="sec" data-do="cierra">Seguir sin cuenta</button></div>`;
const dlgUne=()=>{const f=faltan(leerL()||{},docs),m=Object.entries(f).filter(x=>x[0]!=='plan').reduce((s,x)=>s+Object.keys(x[1].m).length,0),i=Object.keys(f.plan?.items||{}).length;return`<h2>Este equipo tiene datos que no están en tu cuenta</h2><p style="margin:10px 0 18px">Movimientos: ${m}. Conceptos del plan: ${i}. ¿Los agregas a tu cuenta?</p><div class="row"><button class="pri" data-do="uneSi">Agregarlos</button><button class="sec" data-do="uneNo">Descartarlos</button></div>`};
const tarjetaCu=()=>!FIREBASE||modo==='demo'?'':`<section class="card"><h2>Tu cuenta</h2>${modo==='nube'?`<p style="margin:8px 0 14px;overflow-wrap:anywhere">Entraste como ${h(yo?.email||'')}. Lo que registres aparece en todos tus equipos. Sin internet también puedes registrar, y se envía cuando vuelva la conexión.</p><div class="row"><button class="sec" data-do="saleC">Salir en este equipo</button><button class="lnk" data-do="elim">Eliminar mi cuenta</button></div>`:'<p style="margin:8px 0 14px">Entra con Google para ver lo mismo en el celular y en el PC, actualizado al momento. Es gratis y opcional.</p><button class="pri" data-do="cuenta">Entrar con Google</button>'}</section>`;

/* ---------- compras desde los avisos del banco: notificaciones o SMS ---------- */
const urlB=c=>`${FIREBASE.rest||'https://firestore.googleapis.com'}/v1/projects/${FIREBASE.projectId}/databases/%28default%29/documents/buzones/${c}/msj`;
const CUERPO='{"fields":{"t":{"stringValue":"{not_app_name}: {not_title} {notification}"}}}';
const FILTRO='(?s).*([$€£¥]|S/|(?<![A-Za-z])('+MONS.join('|')+')(?![A-Za-z])).*';
let codS='';
function escuchaS(){const c=(modo==='demo'?antesDemo.docs:docs).ajustes?.sms||'';if(!sinc||c===codS)return;quitaS?.();quitaS=null;codS=c;sms=[];if(!c)return;
  quitaS=fb.onSnapshot(fb.collection(fb.db,'buzones',c,'msj'),s=>{const l=[];s.forEach(d=>l.push({id:d.id,t:String(d.data().t||'')}));recibeS(l)},()=>{codS=''})}
const borraS=id=>fb.deleteDoc(fb.doc(fb.db,'buzones',codS,'msj',id)).catch(()=>{});
/* hora de llegada al buzón: los avisos sin fecha se anotan el día en que llegaron, aunque la app se abra después */
async function llegada(id){try{const r=await fetch(`${urlB(codS)}/${id}`,{headers:{authorization:'Bearer '+await fb.auth.currentUser.getIdToken()}});return Date.parse((await r.json()).createTime)||0}catch{return 0}}
const PROMO=/\d ?%|descuento|\bdto\b|cup[oó]n|\bgana\b|gratis|aprovecha|oferta|promo|\bhasta (?:de )?\$|desde \$|cr[eé]ditos? de|\bpide\b|env[ií]o/i,HECHO=/aprobad|exitos|realiza(?:da|do|ste)|hiciste|compraste|pagaste|retiraste|transferiste|enviaste|recibiste|\bse hizo\b|\bpor valor\b|procesad/i;
/* tarjeta de crédito: lo corrigió la persona antes, lo dice el aviso, o es una app cuyas compras suelen ser a crédito */
function deTarjeta(u){const tf=(u.match(/(?:terminad[ao] en|\*+|[•·]{2,}|tarjeta(?: de cr[eé]dito| d[eé]bito)?(?: no\.?)?) ?(\d{4})\b/i)||[])[1],g=tf&&S.a.tarj?.[tf],tc=g?g==='c':/d[eé]bito|t\.? ?deb/i.test(u)?false:/cr[eé]dito|t\.? ?cred/i.test(u)||/^(nu|nubank|rappi\w*)\b[^:]*:/i.test(u);return{...(tc?{tc:1}:{}),...(tf?{tf}:{})}}
function leeSMS(t,doc='',ms=0){ /* [movimientos, se entendió] */
  const u0=t.replace(/\s+/g,' ').trim(),{u,mo}=enLocal(u0),ex=mo?{mo}:{};
  if(u===null)return[[],!(HECHO.test(u0)||BILL.test(u0))||/rechazad|declin|no fue exitos/i.test(u0)]; /* falta la tasa: queda pendiente */
  const id='s'+huella(sinT(u0)+(/\d:\d\d/.test(u0)?'':doc));
  if(BILL.test(u)){const x=leeBill(u);return x?.dev?[[],false]:[x&&x.a?[{id,ms:ms||+hoy(),d:iso(ms?new Date(ms):hoy()),a:x.a,q:'compra',n:x.n,w:1,...ex,...deTarjeta(u)}]:[],true]}
  const a=leeAlertas(u);if(a.l.length)return[a.l.map((x,i)=>({...x,id:id+(i||''),...ex,...(x.q==='compra'?deTarjeta(u):{})})),true];
  const v=u.match(new RegExp('(?:\\$|COP|USD)\\s?'+VAL,'i'));if(!v)return[[],!a.mal];
  if(/rechazad|declinad|no fue exitos|c[oó]digo (?:es|de|para)|clave (?:es|din[aá]mica)|cupo aprobado/i.test(u)||PROMO.test(u)&&!HECHO.test(u))return[[],true];
  const m=u.match(/(\d\d)\/(\d\d)\/(\d{4}|\d\d)/),d=(m&&fechaT(m[0]))||iso(ms?new Date(ms):hoy()),e=(u.match(/ (?:en|a|de) ([A-ZÁÉÍÓÚÑ0-9][^,$]{2,40}?)(?= con | el | por | fue | ha | desde | a las |[,]|\.(?: |$)|$)/)||[])[1],b={id,ms:ms||+pd(d),d,a:plata(v[1]),...ex};
  if(HECHO.test(u)&&e&&/compr/i.test(u))return[[{...b,q:'compra',n:e,...deTarjeta(u)}],true];
  if(/recibi|abono|consign/i.test(u))return[[{...b,q:'recibe',n:e?'Recibido de '+e:'Dinero recibido'}],true];
  if(/retir/i.test(u))return[[{...b,q:'retiro',n:e?'Retiro en '+e:'Retiro'}],true];
  if(/transfer|envia/i.test(u))return[[{...b,q:'transf',n:e?'Transferencia a '+e:'Transferencia'}],true];
  if(HECHO.test(u)&&/pag|d[eé]bit|transacc/i.test(u)&&e)return[[{...b,q:'pago',n:e}],true];
  return[[],false];
}
let colaS=Promise.resolve();const vistoS=new Map;
const recibeS=l=>colaS=colaS.then(()=>procesaS(l)).catch(()=>{});
async function procesaS(l){
  if(modo!=='nube'||!docs.ajustes?.mon){sms=l;return}
  for(const x of l)x.ms=vistoS.get(x.id)||await llegada(x.id);
  if(l.some(x=>{const e=enLocal(x.t);return e.mo||e.u===null}))await tasas();
  if(modo!=='nube')return;l.sort((a,b)=>a.ms-b.ms);
  const no=[];let k=0,prueba=0;for(const x of l){if(vistoS.has(x.id)&&!sms.some(q=>q.id===x.id)){borraS(x.id);continue}
    const rep=[...vistoS].some(([id,ms])=>id!==x.id&&ms&&x.ms&&vistoS.get('t'+ms)===x.t&&Math.abs(ms-x.ms)<18e4);vistoS.set(x.id,x.ms);vistoS.set('t'+x.ms,x.t);
    if(rep){borraS(x.id);continue} /* el celular repite un aviso cuando la app del banco lo actualiza */
    if(/^(prueba\b|\{)/i.test(x.t.trim())||!/\d/.test(x.t)){borraS(x.id);prueba=1;continue}
    let[m,ok]=leeSMS(x.t,x.id,x.ms);if(!ok){no.push(x);continue}
    deriva();m=m.filter(y=>{y.hr=x.ms||0;if(S.mov.some(z=>z.id===y.id))return true;const z=y.q!=='recibe'&&y.q!=='nomina'&&gemelo(y,x.ms);if(!z)return true;
      /* ya estaba por la otra vía: el valor y la tarjeta que dice el banco mandan sobre los de la billetera */
      put(dm(z.d),{m:{[z.id]:{hr:null,...(y.w||z.ed?{}:{a:y.a,tc:y.tc?1:0,...(y.tf?{tf:y.tf}:{})}),...(y.mo&&!z.mo?{mo:y.mo}:{})}}},true);deriva();return false});
    if(m.length){const r=incorpora(m.map(y=>({id:y.id,x:y})),'0000','');for(const[n,p]of Object.entries(r.sal))put(n,p,true);k+=r.nuevos}
    borraS(x.id)}
  const ult=Math.max(0,...l.map(x=>x.ms||0));if(ult>(docs.ajustes?.smsU||0))put('ajustes',{smsU:ult},true);
  sms=no;pinta();if(prueba)toast('Llegó el mensaje de prueba. La conexión funciona.');else if(k)toast(k===1?'Llegó 1 movimiento de tu banco.':`Llegaron ${k} movimientos de tu banco.`);
}
const avisoS=()=>modo==='nube'&&sms.length?`<section class="card" style="margin-bottom:16px"><h2>Avisos que no se entendieron</h2><ul class="list">${sms.slice(0,10).map(x=>`<li><span class="grow sm" style="overflow-wrap:anywhere">${h(x.t.slice(0,300))}</span><button class="sec" data-do="smsReg" data-v="${h(x.id)}">Registrar</button><button class="lnk" data-do="smsNo" data-v="${h(x.id)}">Descartar</button></li>`).join('')}</ul></section>`:'';
const tarjetaS=()=>!FIREBASE||modo==='demo'?'':`<section class="card"><h2>Compras desde los avisos del banco</h2><p style="margin:8px 0 14px">${modo!=='nube'?'Primero entra a tu cuenta. Después, tu celular puede enviar aquí los avisos del banco para que cada compra se anote sola.':S.a.sms?'Activo. Cada aviso del banco que reenvía tu celular se convierte en un movimiento y luego se borra.<br><b>'+(S.a.smsU?'Último aviso recibido: '+new Date(S.a.smsU).toLocaleString('es-CO',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'}):'Todavía no ha llegado ningún aviso.')+'</b>':'Tu celular reenvía los avisos del banco y cada compra se anota sola. Se configura una vez, con una app auxiliar.'}</p>${modo==='nube'?`<div class="row"><button class="sec" data-do="${S.a.sms?'smsVer':'smsSi'}">${S.a.sms?'Ver cómo se configura':'Activar'}</button>${S.a.sms?'<button class="lnk" data-do="smsOff">Desactivar</button>':''}</div>`:''}</section>`;
const cop=(t,x)=>`<div><b class="sm">${t}</b><pre style="margin:4px 0 6px">${h(x)}</pre><button type="button" class="sec" data-do="copT" data-v="${h(x)}">Copiar</button></div>`;
const dlgSMS=()=>{const u=urlB(S.a.sms),i=spS==='ios';return`<div class="fields" style="margin:0"><h2>Conectar los avisos del banco</h2><p>Haz esto en el celular donde te llegan.</p><div class="chips"><button data-do="spS" data-v="and" aria-pressed="${!i}">Android</button><button data-do="spS" data-v="ios" aria-pressed="${i}">iPhone</button></div>
${i?`<p>En <b>Atajos</b>, abre <b>Automatización</b> y crea una por cada fuente que uses:</p><ul><li><b>Mensaje</b>, si el banco te avisa por mensaje de texto. En "El mensaje contiene" escribe el nombre del banco.</li><li><b>Cartera</b> (en versiones anteriores, <b>Transacción</b>), para lo que pagas con Apple Pay. Elige tus tarjetas.</li><li><b>Notificación</b>, desde iOS 27, para las apps de tus bancos.</li></ul><p>En todas elige <b>Ejecutar inmediatamente</b> y agrega la acción <b>Obtener contenido de URL</b>:</p><ol><li>Pega la dirección de abajo, con método <b>POST</b> y cuerpo <b>JSON</b>.</li><li>Crea un diccionario <b>fields</b>, dentro otro diccionario <b>t</b>, y dentro un texto <b>stringValue</b>.</li><li>En ese texto pon la variable <b>Entrada del atajo</b>. En la de Cartera escribe <b>Apple Pay:</b> y agrega después el <b>Comercio</b> y el <b>Importe</b> de esa entrada.</li></ol>${cop('Dirección',u)}`
:`<ol><li>Instala <b>MacroDroid</b> desde Play Store y toca <b>Añadir Macro</b>.</li><li>Disparador: <b>Notificación recibida</b>. Marca las apps de tus bancos y la <b>Billetera de Google</b>. Si un banco te avisa por mensaje de texto, marca <b>Mensajes</b> y no la app de ese banco.</li><li>En el contenido elige <b>Contiene</b> y escribe <b>$</b>. Si vas a pagar en otras monedas, elige <b>Coincide</b>, activa las expresiones regulares y pega el filtro de abajo. Concede el acceso a notificaciones.</li><li>Acción: <b>Solicitud HTTP</b>, método <b>POST</b>, con la dirección de abajo.</li><li>En el cuerpo elige el tipo <b>application/json</b> y pega el contenido de abajo.</li><li>Guarda la macro y quítale a MacroDroid el ahorro de batería.</li><li>En el menú de la macro toca <b>Probar acciones</b>. Con esta app abierta debe aparecer el aviso "La conexión funciona".</li></ol>${cop('Dirección',u)}${cop('Contenido del cuerpo',CUERPO)}${cop('Filtro para otras monedas',FILTRO)}`}
<p class="sm mut">La dirección es secreta: quien la tenga puede enviarte movimientos falsos, aunque no ver tus datos.${i?' Los pasos de iPhone todavía no se han probado en un equipo real.':' Si el banco y la billetera avisan la misma compra, se anota una sola vez.'}</p><button class="pri" data-do="cierra">Listo</button></div>`};
let spS=/iphone|ipad/i.test(navigator.userAgent)?'ios':'and',smsP='';

Object.assign(A,{
  cuenta:()=>{dlg({q:'cuenta'});abreF().then(()=>{const b=$('cu-b');if(b){b.dataset.ok='1';b.disabled=!!$('cu-a')&&!$('cu-a').checked;b.textContent='Entrar con Google'}},()=>{if($('cu-e'))$('cu-e').textContent='No hubo conexión. Revisa tu internet y vuelve a abrir esta ventana.'})},
  entraG:()=>{if(entrando||$('cu-a')&&!$('cu-a').checked)return;entrando=true;autP=$('cu-a')?new Date().toISOString():null;$('cu-e').textContent='';fb.entra().then(r=>{cierra();if(modo==='demo'){({docs,modo}=antesDemo)}conectaN(r.user)}).catch(e=>{const c=e?.code||'';if($('cu-e')&&!/cancelled|closed/.test(c))$('cu-e').textContent=c==='auth/popup-blocked'?'El navegador bloqueó la ventana de Google. Permítela e inténtalo otra vez.':c==='auth/unauthorized-domain'?'Falta autorizar esta dirección en Firebase.':'No se pudo entrar. Revisa tu conexión e inténtalo otra vez.'}).finally(()=>{entrando=false})},
  autSi:()=>{if(!$('cu-a')?.checked)return;autP=new Date().toISOString();cierra();autoriza()},
  vuelve:v=>dlg({q:'vuelve',id:v}),vuelveSi:v=>{const x=leeA()[+v];cierra();if(!x)return;const a=copia(docs);last='';reemplaza(copia(x.d));toast('Copia del '+fechaL(x.f)+' cargada.',()=>reemplaza(a))},
  saleC:async()=>{toast('Guardando y saliendo.');const ok=await Promise.race([fb.listo().then(()=>1),espera(6000)]);if(!ok&&!confirm('Hay cambios que no se han enviado a tu cuenta. Si sales ahora se pierden. ¿Salir?'))return;quitaD?.();quitaS?.();memo(LC);memo(LA);await fb.sale().catch(()=>{});location.reload()},
  uneSi:()=>{const f=faltan(leerL()||{},docs);cierra();for(const[n,p]of Object.entries(f))put(n,p,true);memo(LS);pinta(true);toast('Se agregaron a tu cuenta.')},uneNo:()=>{cierra();memo(LS);toast('Quedó lo que había en tu cuenta.')},
  elim:()=>dlg({q:'elim'}),elimSi:async()=>{cierra();toast('Eliminando tu cuenta.');try{await fb.confirma();if(hayR())await fb.deleteDoc(docR());quitaS?.();quitaS=null;const c=docs.ajustes?.sms;if(c){const s=await fb.getDocs(fb.collection(fb.db,'buzones',c,'msj')),b=fb.writeBatch();s.forEach(d=>b.delete(d.ref));await b.commit();await fb.deleteDoc(fb.doc(fb.db,'buzones',c))}
    quitaD?.();const s=await fb.getDocs(colN),b=fb.writeBatch();s.forEach(d=>b.delete(d.ref));await b.commit();await fb.borraCuenta();olvidaIA();memo(LC);memo(LS);memo(LA);await fb.sale().catch(()=>{});location.reload()}catch(e){toast('No se pudo eliminar la cuenta. Recarga la página e inténtalo otra vez.')}},
  smsSi:async()=>{const c=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join('');try{await fb.setDoc(fb.doc(fb.db,'buzones',c),{uid:yo.uid})}catch{return toast('No se pudo activar. Revisa tu conexión.')}put('ajustes',{sms:c});dlg({q:'sms'})},
  smsVer:()=>dlg({q:'sms'}),spS:v=>{spS=v;dlg({q:'sms'})},
  smsOff:async()=>{const c=S.a.sms;quitaS?.();quitaS=null;try{const s=await fb.getDocs(fb.collection(fb.db,'buzones',c,'msj')),b=fb.writeBatch();s.forEach(d=>b.delete(d.ref));b.delete(fb.doc(fb.db,'buzones',c));await b.commit()}catch{codS='';escuchaS();return toast('No se pudo desactivar. Revisa tu conexión.')}put('ajustes',{sms:null});toast('Desactivado. Los movimientos que llegaron se conservan.')},
  smsNo:v=>{borraS(v)},smsReg:v=>{const x=sms.find(q=>q.id===v);if(!x)return;smsP=v;dlg({q:'mov'});const e=enLocal(x.t),m=e.u===null?null:e.u.match(new RegExp('\\$\\s?'+VAL));if(e.mo&&!m){$('m-mo').value=e.mo.m;$('m-a').value=String(e.mo.v).replace('.',',');$('m-mo').dispatchEvent(new Event('change',{bubbles:true}))}else if(m)$('m-a').value=esc(plata(m[1]));$('m-n').value=x.t.replace(/\s+/g,' ').slice(0,80);ajusta()},
  copT:v=>navigator.clipboard.writeText(v).then(()=>toast('Copiado.'),()=>toast('No se pudo copiar. Mantén presionado el texto para copiarlo.'))});
const borraD=A.borraSi;A.borraSi=async()=>{if(modo==='nube'&&S.a.sms){await A.smsOff();if(S.a.sms)return}borraD()};
const salirD=A.salir;A.salir=()=>{salirD();if(sms.length)recibeS(sms)};
const iniF=F.ini;F.ini=()=>{iniF();if(sms.length)recibeS(sms)};
const movF=F.mov;F.mov=()=>{const p=smsP;movF();if(p&&!abierto){borraS(p);smsP=''}};
$('dlg').addEventListener('close',()=>setTimeout(()=>{smsP=''},0));
document.addEventListener('change',e=>{if(e.target.id!=='cu-a')return;const b=$('cu-b')||$('cu-s');b.disabled=!e.target.checked||b.id==='cu-b'&&!b.dataset.ok});
