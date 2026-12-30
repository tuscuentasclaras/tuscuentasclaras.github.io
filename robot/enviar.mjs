/* Proceso diario: manda las notificaciones de los pagos de hoy y de mañana. Sin dependencias.
   La única clave es AVISOS_LLAVE (secreto del repositorio): 32 bytes en base64url. De ella salen la firma de los avisos
   y la contraseña del usuario del proceso, que por las reglas solo puede leer la colección avisos.
   El registro de GitHub es público: aquí solo se imprimen cantidades, nunca nombres ni valores. */
import{createPrivateKey,createECDH,createHmac,hkdfSync,createCipheriv,randomBytes,sign}from'node:crypto';
import{pathToFileURL}from'node:url';

const b64=x=>Buffer.from(x).toString('base64url'),de=x=>Buffer.from(String(x),'base64url');
export function llaves(semilla){
  const d=de(semilla.trim());if(d.length!==32)throw Error('AVISOS_LLAVE no tiene el formato esperado');
  const e=createECDH('prime256v1');e.setPrivateKey(d);const q=e.getPublicKey();
  return{pub:b64(q),priv:createPrivateKey({format:'jwk',key:{kty:'EC',crv:'P-256',d:b64(d),x:b64(q.subarray(1,33)),y:b64(q.subarray(33))}}),clave:createHmac('sha256',d).update('usuario de avisos').digest('base64url')};
}
/* RFC 8291: cifra el contenido para un equipo */
export function cifra(texto,p256dh,auth,{sal=randomBytes(16),priv}={}){
  const ua=de(p256dh),e=createECDH('prime256v1');priv?e.setPrivateKey(priv):e.generateKeys();const as=e.getPublicKey(),z=e.computeSecret(ua);
  const h=(ikm,salt,info,n)=>Buffer.from(hkdfSync('sha256',ikm,salt,info,n)),ikm=h(z,de(auth),Buffer.concat([Buffer.from('WebPush: info\0'),ua,as]),32);
  const c=createCipheriv('aes-128-gcm',h(ikm,sal,'Content-Encoding: aes128gcm\0',16),h(ikm,sal,'Content-Encoding: nonce\0',12));
  const rs=Buffer.alloc(4);rs.writeUInt32BE(4096);
  return Buffer.concat([sal,rs,Buffer.from([as.length]),as,c.update(Buffer.concat([Buffer.from(texto),Buffer.from([2])])),c.final(),c.getAuthTag()]);
}
export function firma(endpoint,k,ahora=Date.now()){
  const t=b64('{"typ":"JWT","alg":"ES256"}')+'.'+b64(JSON.stringify({aud:new URL(endpoint).origin,exp:Math.floor(ahora/1000)+12*3600,sub:'https://tuscuentasclaras.github.io'}));
  return`vapid t=${t}.${b64(sign('sha256',Buffer.from(t),{key:k.priv,dsaEncoding:'ieee-p1363'}))}, k=${k.pub}`;
}
/* solo servicios de notificaciones de los navegadores */
export const permitido=e=>{try{const u=new URL(e);return u.protocol==='https:'&&!u.port&&(u.hostname==='fcm.googleapis.com'||u.hostname==='web.push.apple.com'||/^[\w.-]+\.(push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/.test(u.hostname))}catch{return false}};
export function dia(zona,ahora,mas=0){
  const f=z=>new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'}).format(ahora);let d;try{d=f(zona||'America/Bogota')}catch{d=f('America/Bogota')}
  return new Date(Date.parse(d+'T12:00:00Z')+mas*864e5).toISOString().slice(0,10);
}
export function mensaje(cuando,x){
  if(!x||!Array.isArray(x.l)||!x.l.length)return null;const n=Number(x.n)||x.l.length,t=s=>String(s).slice(0,70);
  if(n===1)return{t:`${cuando}: ${t(x.l[0][0])}`,b:`${t(x.l[0][1])}. Cuando lo pagues, márcalo en la app.`};
  const v=x.l.slice(0,n>4?3:4),r=n-v.length;
  return{t:`${cuando} vencen ${n} pagos: ${t(x.t)}`,b:v.map(y=>`${t(y[0])} ${t(y[1])}`).join(', ')+(r?` y ${r} más.`:'.')};
}
const valor=v=>!v?null:'stringValue'in v?v.stringValue:'mapValue'in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,valor(x)])):null;

export async function corre({semilla,apiKey,proyecto,correo,ahora=new Date(),auth='https://identitytoolkit.googleapis.com',base='https://firestore.googleapis.com',envia=fetch,vale=permitido}){
  const k=llaves(semilla),r={cuentas:0,enviadas:0,fallidas:0,equiposRetirados:0};
  const s=await fetch(`${auth}/v1/accounts:signInWithPassword?key=${apiKey}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:correo,password:k.clave,returnSecureToken:true})});
  if(!s.ok)throw Error('El usuario de avisos no pudo entrar: '+((await s.json().catch(()=>0))?.error?.message||s.status));
  const cab={authorization:'Bearer '+(await s.json()).idToken},raiz=`${base}/v1/projects/${proyecto}/databases/(default)/documents/avisos`;let pag='';
  do{
    const q=await fetch(`${raiz}?pageSize=200${pag?'&pageToken='+encodeURIComponent(pag):''}`,{headers:cab});if(!q.ok)throw Error('No se pudo leer la lista de avisos: '+q.status);
    const j=await q.json();pag=j.nextPageToken||'';
    for(const doc of j.documents||[])try{
      const f=Object.fromEntries(Object.entries(doc.fields||{}).map(([a,b])=>[a,valor(b)])),H=dia(f.z,ahora);if(f.u===H)continue;
      const l=JSON.parse(f.l||'{}'),m=[['Mañana',dia(f.z,ahora,1)],['Hoy',H]].map(([c,d])=>[c,mensaje(c,l[d])]).filter(x=>x[1]);if(!m.length)continue;
      const eq=Object.entries(f.s||{}).filter(([,x])=>x&&vale(x.e)).slice(0,20);if(!eq.length)continue;
      r.cuentas++;let bien=0;const fuera=[];
      for(const[id,x]of eq)for(const[c,y]of m){
        let e=0;try{e=(await envia(x.e,{method:'POST',headers:{authorization:firma(x.e,k,+ahora),'content-encoding':'aes128gcm','content-type':'application/octet-stream',ttl:'43200',urgency:'high'},body:cifra(JSON.stringify({...y,g:c}),x.p,x.a),signal:AbortSignal.timeout(15000)})).status}catch{}
        if(e>=200&&e<300){bien++;r.enviadas++}else{r.fallidas++;if(e===404||e===410){fuera.push(id);break}}
      }
      /* marca el día para no repetir y retira los equipos que ya no existen */
      const fields={},mask=[];if(bien){fields.u={stringValue:H};mask.push('u')}
      if(fuera.length){r.equiposRetirados+=fuera.length;fields.s={mapValue:{fields:Object.fromEntries(fuera.map(i=>[i,{nullValue:null}]))}};for(const i of fuera)mask.push('s.`'+i.replace(/[`\\]/g,'')+'`')}
      if(mask.length)await fetch(`${base}/v1/${doc.name}?${mask.map(x=>'updateMask.fieldPaths='+encodeURIComponent(x)).join('&')}&currentDocument.exists=true`,{method:'PATCH',headers:{...cab,'content-type':'application/json'},body:JSON.stringify({fields})});
    }catch{r.fallidas++}
  }while(pag);
  return r;
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const{AVISOS_LLAVE:semilla,API_KEY:apiKey,PROYECTO:proyecto,CORREO:correo}=process.env;
  if(!semilla)console.log('Falta el secreto AVISOS_LLAVE. No se envió nada.');
  else corre({semilla,apiKey,proyecto,correo}).then(r=>console.log(JSON.stringify(r)),e=>{console.error(e.message);process.exit(1)});
}
