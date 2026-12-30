'use strict';
/* Importar movimientos: tabla del banco (CSV o celdas pegadas de Excel) o alertas pegadas como texto. */
const huella=s=>{let a=5381,b=52711;for(const c of s){const n=c.codePointAt(0);a=(a*33^n)>>>0;b=(b*31^n)>>>0}return a.toString(36)+b.toString(36)};
const MM={ene:1,jan:1,feb:2,mar:3,abr:4,apr:4,may:5,jun:6,jul:7,ago:8,aug:8,sep:9,set:9,oct:10,nov:11,dic:12,dec:12};
const trozos=s=>{s=sinT(s);let m=s.match(/^(\d{4}) (\d{1,2}) (\d{1,2})\b/);if(m)return[+m[1],+m[2],+m[3],0];
  m=s.match(/^(\d{4})(\d\d)(\d\d)$/);if(m)return[+m[1],+m[2],+m[3],0];
  m=s.match(/^(\d{1,2}) (\d{1,2}) (\d{4}|\d\d)\b/);if(m)return[+m[3]<100?2000+ +m[3]:+m[3],+m[2],+m[1],1];
  m=s.match(/^(\d{1,2}) (?:de )?([a-z]{3})[a-z]* (?:de |del )?(\d{4}|\d\d)\b/);return m&&MM[m[2]]?[+m[3]<100?2000+ +m[3]:+m[3],MM[m[2]],+m[1],0]:null};
const fechaT=(s,alrev)=>{const t=trozos(s);if(!t)return'';let[y,m,d,x]=t;if(x&&alrev)[m,d]=[d,m];return m>0&&m<13&&d>0&&d<=ult(y,m-1)&&y>1990&&y<2100?`${y}-${P(m)}-${P(d)}`:''};
const monto=s=>{s=String(s).trim();if(!/\d/.test(s)||/[a-z]{4}/i.test(s))return null;const v=plata(s.replace(/[^\d.,]/g,''));return/^\W*-|^\(|-$|−/.test(s)?-v:v};
function celdas(t){ /* separa filas y columnas respetando comillas */
  const l=t.split('\n').slice(0,40).join('\n'),c=k=>l.split(k).length,sep=t.includes('\t')?'\t':c(';')>=c(',')&&c(';')>1?';':c('|')>c(',')?'|':',';
  const f=[];let r=[],x='',q=false;for(let i=0;i<t.length;i++){const k=t[i];if(q){if(k==='"'){if(t[i+1]==='"'){x+='"';i++}else q=false}else x+=k}else if(k==='"'&&!x.trim())q=true;else if(k===sep){r.push(x.trim());x=''}else if(k==='\n'){r.push(x.trim());f.push(r);r=[];x=''}else x+=k}
  r.push(x.trim());f.push(r);return f.filter(r=>r.some(Boolean));
}
const COL={f:/^(fecha|date|dia)\b/,n:/descrip|detalle|concepto|comercio|establecimiento|referencia|movimiento|transaccion|merchant|narrative/,v:/^(valor|monto|importe|amount|total)\b/,deb:/debito|cargo|retiro|egreso|salida|debit|withdraw/,cre:/credito|abono|deposito|ingreso|entrada|credit|deposit/,tipo:/^(tipo|naturaleza|type|d c|dc)\b/};
function leeTabla(t,todo){
  const f=celdas(t);let col=null,i0=0;
  for(let i=0;i<Math.min(f.length,40)&&!col;i++){const h=f[i].map(sinT),b=r=>h.findIndex(x=>r.test(x)),c={f:b(COL.f),v:b(COL.v),deb:b(COL.deb),cre:b(COL.cre),tipo:b(COL.tipo)};c.n=h.findIndex((x,k)=>COL.n.test(x)&&!Object.values(c).includes(k));if(c.f>=0&&(c.v>=0||c.deb>=0||c.cre>=0)){col=c;i0=i+1}}
  if(!col){const i=f.findIndex(r=>r.length>2&&r.some(x=>trozos(x)));if(i<0)return null;const r=f[i],a=r.findIndex(x=>trozos(x)),v=r.findIndex((x,k)=>k!==a&&!trozos(x)&&monto(x)!==null&&/[\d][.,]\d|\$|\d{3}/.test(x));if(v<0)return null;
    col={f:a,v,deb:-1,cre:-1,tipo:-1,n:r.reduce((m,x,k)=>k!==a&&k!==v&&/[a-z]/i.test(x)&&(m<0||x.length>r[m].length)?k:m,-1)};i0=i}
  const fs=f.slice(i0),br=fs.map(r=>trozos(r[col.f]||'')).filter(x=>x&&x[3]),alrev=br.some(x=>x[1]>12)&&!br.some(x=>x[2]>12);
  const out=[],vez={};let mal=0;
  for(const r of fs){const d=fechaT(r[col.f]||'',alrev);let v=null;
    if(col.v>=0){v=monto(r[col.v]||'');const k=col.tipo>=0?sinT(r[col.tipo]):'';if(v>0&&/^(d|db|debito|cargo|compra|retiro|debit)\b/.test(k))v=-v;else if(v>0&&/^(c|cr|credito|abono|credit|deposito)\b/.test(k))r.cre=1}
    else{const a=Math.abs(monto(r[col.deb]||'')||0),b=Math.abs(monto(r[col.cre]||'')||0);v=a?-a:b||null;if(!a&&b)r.cre=1}
    if(!d||v===null){if(r.length>2&&r.some(x=>/\d/.test(x)))mal++;continue}if(!v)continue;
    const n=((col.n>=0&&r[col.n])||'Sin detalle').replace(/\s+/g,' ').slice(0,80),k=[d,v,sinT(n)].join('|');vez[k]=(vez[k]||0)+1;out.push({d,v,n,cre:r.cre,id:'i'+huella(k+'|'+vez[k])})}
  const signo=out.some(x=>x.v<0)||out.some(x=>x.cre);
  return{mal,signo,l:out.map(x=>{const e=signo?x.v>0:todo==='ingreso',t=sinT(x.n);return{id:x.id,ms:+pd(x.d),d:x.d,a:Math.abs(x.v),n:x.n,q:e?'nomina':/^(transf|envio|pago a llave)/.test(t)?'transf':/\bretiro|cajero|\batm\b/.test(t)?'retiro':'compra'}})};
}
function leeAlertas(t){
  const u=t.replace(/\s+/g,' '),l=/Bancolombia:/i.test(u)?u.split(/(?=Bancolombia:)/i):t.split('\n'),out=[];let mal=0;
  for(const s of l){if(s.trim().length<15)continue;const m=s.match(/\b(\d\d)\/(\d\d)\/(\d{4}|\d\d)\b/),d=m?fechaT(m[0]):'',x=leeCorreo({id:huella(sinT(s)),sender:DOMI[0],snippet:s,internalDate:+(d?pd(d):hoy())});if(!x)continue;if(x.raro){mal++;continue}if(d)x.d=d;x.id='i'+x.id.slice(1);out.push(x)}
  return{l:out,mal,signo:true};
}
const lee1=(t,todo)=>{t=t.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n');const a=leeAlertas(t);return a.l.length?a:leeTabla(t,todo)||a};
const dlgImporta=()=>`<form data-f="importa" class="fields" style="margin:0"><h2>Importar movimientos</h2><p>Sube el archivo CSV de tu banco, pega las celdas copiadas de Excel o pega el texto de las alertas de Bancolombia. Se necesita la fecha, el detalle y el valor.</p><input type="file" id="im-a" accept=".csv,.txt,.tsv,text/csv,text/plain" aria-label="Archivo del banco"><label>O pega aquí<textarea id="im-t" rows="6" spellcheck="false"></textarea></label><div id="im-s" hidden><label>Todos los valores son</label>${radios('im-q',[['gasto','Gastos'],['ingreso','Ingresos']],'gasto')}</div><p id="im-r" role="status"></p><button class="pri" id="im-b" disabled>Importar</button><button type="button" class="sec" data-do="cierra">Cancelar</button></form>`;
let imp=null;const cu=(n,s)=>`${n} ${s}${n===1?'':'s'}`;
function previa(){
  const t=$('im-t').value;imp=null;$('im-b').disabled=true;if(!t.trim()){$('im-r').textContent='';$('im-s').hidden=true;return}
  const r=lee1(t,val('im-q')),l=r.l;$('im-s').hidden=!l.length||r.signo;
  if(!l.length){$('im-r').textContent='No se encontraron movimientos. Revisa que cada fila tenga fecha, detalle y valor.';return}
  const e=l.filter(x=>x.q==='nomina'),s=l.filter(x=>x.q!=='nomina'),z=l.map(x=>x.d).sort(),su=a=>$$(a.reduce((q,x)=>q+x.a,0));
  $('im-r').textContent=`${cu(l.length,'movimiento')}, del ${fd(pd(z[0]))} de ${z[0].slice(0,4)} al ${fd(pd(z.at(-1)))} de ${z.at(-1).slice(0,4)}: ${cu(s.length,'salida')} por ${su(s)} y ${cu(e.length,'entrada')} por ${su(e)}.${r.mal?` ${r.mal} fila${r.mal>1?'s':''} sin leer.`:''}`;
  imp=l;$('im-b').disabled=false;
}
document.addEventListener('input',e=>{if(e.target.id==='im-t'||e.target.name==='im-q')previa()});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='im-a'&&t.files[0])t.files[0].arrayBuffer().then(b=>{let x;try{x=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{x=new TextDecoder('windows-1252').decode(b)}
  if(x.startsWith('PK')||x.startsWith('%PDF')){$('im-r').textContent='Ese archivo es de Excel o PDF. Ábrelo, copia las celdas y pégalas aquí.';return}$('im-t').value=x;previa()})});
F.importa=()=>{
  if(!imp)return;const l=imp,r=incorpora(l.map(x=>({id:x.id,x})),'0000','');imp=null;cierra();
  for(const[n,p]of Object.entries(r.sal))put(n,p,true);
  if(r.nuevos)mesM=l.map(x=>x.d).sort().at(-1).slice(0,7);
  pinta(true);const ya=l.length-r.nuevos;
  toast(r.nuevos?`Nuevos: ${r.nuevos}.${ya?` Ya estaban: ${ya}.`:''}`:'Todos esos movimientos ya estaban.',r.nuevos?()=>{for(const[n,p]of Object.entries(r.sal)){const m={};for(const[id,v]of Object.entries(p.m))m[id]=v.d?null:{g:null};put(n,{m},true)}pinta(true)}:null);
};
