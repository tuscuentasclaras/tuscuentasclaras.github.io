'use strict';
/* Cambios del plan que llegan en un enlace: #cambios=<base64url de {v:1,g:[grupo]}>.
   grupo: {t:título, i:[{id, b:texto del nombre, v:campos, x:1 si el concepto ya debe existir}]}
   La parte después de # no sale del navegador. No se aplica nada sin que la persona lo acepte. */
let porCambiar=null,viendoC=false;
const CAMPOS=['n','a','k','c','t','s','day','ev','de','ha'];
const sinD=o=>Object.fromEntries(CAMPOS.filter(k=>k in o).map(k=>[k,o[k]]));
const VALE={n:x=>typeof x==='string'&&!!x.trim()&&x.length<=60,a:x=>Number.isFinite(x)&&x>0&&x<1e13,k:x=>['pago','sobre','ingreso'].includes(x),
  c:x=>x==='*h'||x==='ingreso'||Object.hasOwn(S.cats,x),t:x=>x===null||Object.hasOwn(TIPO,x),s:x=>x===0||x===1||x==='all',day:x=>Number.isInteger(x)&&x>=0&&x<32,
  ev:x=>[0,1,2,3,6,12].includes(x),de:x=>typeof x==='string'&&esP(x),ha:x=>x===null||typeof x==='string'&&esP(x)};
function leeCambios(){
  const m=location.hash.match(/^#cambios=([\w-]{1,8000})$/);if(!m)return false;
  history.replaceState(null,'','#plan');
  try{
    const b=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),o=JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0))));
    if(o.v!==1||!Array.isArray(o.g)||!o.g.length||o.g.length>12)throw Error('formato');
    porCambiar=o.g;
  }catch{porCambiar=null;setTimeout(()=>toast('Ese enlace de cambios está incompleto.'),400)}
  return true;
}
/* lo que cambia de verdad: [{id,viejo,nuevo}], o null si el grupo no se puede aplicar */
function resuelve(g){
  const r=[];if(!Array.isArray(g?.i)||g.i.length>8)return null;
  for(const c of g.i){
    const v=sinD(c?.v||{}),b=sinT(c?.b),id=String(c?.id||'');
    if(!/^[a-z0-9]{2,20}$/.test(id)||!Object.keys(v).every(k=>VALE[k](v[k])))return null;
    const it=S.items.find(i=>i.id===id)||(b&&S.items.find(i=>sinT(i.n).includes(b)&&(!v.k||i.k===v.k)));
    if(!it&&(c.x||['n','a','k','c','s','ev','de'].some(k=>!(k in v))))return null;
    const viejo=it?sinD(it):null,nuevo={t:null,day:0,ha:null,...viejo,...v};
    if(!viejo||Object.keys(v).some(k=>(viejo[k]||null)!==(v[k]||null)))r.push({id:it?it.id:id,viejo,nuevo});
  }
  return r;
}
const listaC=()=>(porCambiar||[]).map((g,n)=>({g,n,r:resuelve(g)}));
const fechaC=p=>fd(pini(p))+' de '+p.slice(0,4);
function cadaC(i){
  const una=!i.ev||i.ha===i.de,cada=una?'':i.s==='all'&&S.n>1?' cada quincena':i.ev===1?' cada mes':' cada '+i.ev+' meses';
  return $$(i.a)+cada+(una?', solo el ':', desde el ')+fechaC(i.de)+(!una&&i.ha?' hasta el '+fechaC(i.ha):'');
}
function dlgCambios(){
  const l=listaC().filter(x=>!x.r||x.r.length),tit=g=>h(String(g?.t||'Cambio').slice(0,80));
  const fila=c=>'<br>'+h(c.nuevo.n)+(c.viejo?'<br><span class="sm mut">Antes: '+h(cadaC(c.viejo))+'</span>':' <span class="sm mut">(nuevo)</span>')+'<br><span class="sm">Ahora: '+h(cadaC(c.nuevo))+'</span>';
  return '<form data-f="cambios" class="fields" style="margin:0"><h2>Cambios para tu plan</h2><p>Quita la marca de lo que no quieras cambiar. Tus movimientos quedan igual.</p>'
    +l.map(({g,n,r})=>r?`<label class="ck2"><input type="checkbox" name="cb" value="${n}" checked><span><b>${tit(g)}</b>${r.map(fila).join('')}</span></label>`:`<p class="late sm">${tit(g)}: no se puede aplicar, porque no coincide con tu plan.</p>`).join('')
    +`<button class="pri"${l.some(x=>x.r)?'':' disabled'}>Aplicar</button><button type="button" class="sec" data-do="cierra">Ahora no</button></form>`;
}
/* espera a que los datos estén completos: con cuenta, a la primera respuesta del servidor */
function muestraC(){
  if(!porCambiar||$('dlg').open||!docs.ajustes?.mon||!(modo==='local'||(modo==='nube'&&sinc)))return;
  deriva();
  if(listaC().every(x=>x.r&&!x.r.length)){porCambiar=null;toast('Tu plan ya tiene estos cambios.');return}
  viendoC=true;dlg({q:'cambios'});
}
F.cambios=()=>{
  const si=new Set([...document.querySelectorAll('input[name=cb]:checked')].map(x=>+x.value)),antes={},ya={};
  for(const{n,r}of listaC())if(r&&si.has(n))for(const c of r){antes[c.id]=c.viejo;ya[c.id]=c.nuevo}
  cierra();if(!Object.keys(ya).length)return;
  put('plan',{items:ya});toast('Plan actualizado.',()=>put('plan',{items:antes}));
};
$('dlg').addEventListener('close',()=>{if(viendoC){viendoC=false;porCambiar=null}else setTimeout(muestraC,0)});
addEventListener('hashchange',()=>{if(leeCambios()){vista='plan';if(modo!=='carga')pinta(true);muestraC()}});
