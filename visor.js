import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {crearSuelo} from './suelo.js';
import {crearVuelo,doblable,usaSuelo} from './vuelo.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=q=>document.querySelector(q),P=window.PANEL,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAT={tpu:["#26272a",.72,0],verde:["#3f8f3a",.42,0],claro:["#e9eae8",.42,0],gris:["#8b9298",.42,0],azul:["#1d4fb0",.42,0],amarillo:["#f0bd12",.45,0],rojo:["#da3027",.38,0],negro:["#2a2b2f",.45,0],zinc:["#cfd2d5",.3,1],huevo:["#ddaf8e",.5,0],cuna:["#e0532f",.5,0],panal:["#fdd400",.5,0],panal2:["#edad00",.5,0],laton:["#edcb89",.3,1],celda:["#5b6b8c",.35,0],pcb_azul:["#2759a0",.4,0],pcb_azulc:["#3f7cda",.4,0],pcb_morado:["#733090",.4,0],pcb_rojo:["#bc2727",.4,0],ceramica:["#e1d4bc",.6,0],espuma:["#e9e5d8",.95,0],espuma2:["#cfcab9",.95,0]};
// grupos que se mueven juntos y hacia dónde se separan (mm)
const G={};const g=(n,v,l)=>l.forEach(k=>G[k]=[n,v]);
for(const[s,x]of[['der',1],['izq',-1]]){const S=x>0?'d':'i',L=(...a)=>a.map(n=>n+'_'+s);
 g('tmot_'+S,[86*x,0,0],[...L('tapa_motor'),...serie('t_motor_'+s+'_',2)]);g('mot_'+S,[104*x,0,0],L('motor'));g('mod_'+S,[162*x,0,0],[...L('modulo'),...serie('t_modulo_'+s+'_',4)]);g('elec_'+S,[162*x,0,-88],x>0?ELEC_D:ELEC_I);
 g('cubo_'+S,[236*x,0,0],L('cubo'));g('esp_'+S,[312*x,0,0],L('espuma_rueda'));g('llanta_'+S,[388*x,0,0],L('llanta'));g('pes_'+S,[436*x,0,0],L('espuma_punta'));g('seg_'+S,[462*x,0,0],[...L('seguro'),...serie('t_seguro_'+s+'_',4)]);g('leva_'+S,[482*x,0,0],L('leva','disco_clic'));g('tcl_'+S,[504*x,0,0],[...L('tapa_clic'),...serie('t_clic_'+s+'_',3)]);g('tap_'+S,[532*x,0,0],L('tapon_espuma'));g('bul_'+S,[552*x,0,0],L('bulto'))}
g('panal_d',[58,0,-122],['panal_der']);g('panal_i',[-58,0,-122],['panal_izq_fuera']);g('panal_t',[-128,0,-122],['panal_izq_dentro']);
g('tubo',[0,0,104],['tubo',...TUERCAS]);g('aro',[0,0,222],['aro_fijo']);g('arg',[0,0,282],ARGOLLA);g('gps',[-60,0,250],['gps']);g('int',[62,0,165],['interruptor','tapa_interruptor']);g('camara',[-62,0,165],['camara']);g('cola',[0,40,160],['cola']);g('capd',[24,0,-205],['cascara_der']);g('capi',[-24,0,-205],['cascara_izq']);g('huevo',[0,0,-205],['huevo']);
const PDE={};PIEZAS.forEach(p=>p.m.forEach(k=>PDE[k]=p.id));
const cv=$('#gl'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.7;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,10,9000);C.up.set(0,0,1);
const pm=new T.PMREMGenerator(R);const env=new RoomEnvironment();env.rotation.x=Math.PI/2;S.environment=pm.fromScene(env,.03).texture;S.environmentIntensity=.5;
const sol=new T.DirectionalLight('#fff4e0',2.6);sol.position.set(-260,-330,520);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-330,right:330,top:330,bottom:-330,near:50,far:1300});sol.shadow.bias=-.0006;sol.shadow.normalBias=.6;S.add(sol);
const som=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.ShadowMaterial({opacity:.24}));som.position.z=-73.2;som.receiveShadow=true;S.add(som);
// pasto para el modo Rodar
const tx=document.createElement('canvas');tx.width=tx.height=512;{const c=tx.getContext('2d');c.fillStyle='#5d8c3b';c.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const x=Math.random()*512,y=Math.random()*512,a=Math.random()*6.3,l=4+Math.random()*9;c.strokeStyle=['#4c7a2e','#79a84c','#3f6826','#8bb35a'][i%4];c.lineWidth=1.4;for(const ox of[0,-512,512])for(const oy of[0,-512,512]){if(x+ox<-15||x+ox>527||y+oy<-15||y+oy>527)continue;c.beginPath();c.moveTo(x+ox,y+oy);c.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);c.stroke()}}}
const tex=new T.CanvasTexture(tx);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(5,5);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
const suelo=crearSuelo(S,tex);usaSuelo(suelo);suelo.gr.visible=false;S.add(sol.target);
const O=new OrbitControls(C,cv);O.enableDamping=!quieto;O.dampingFactor=.08;O.minDistance=180;O.maxDistance=2400;O.enablePan=false;

const EJE=/^(cubo|espuma|tapon|bulto|llanta|tapa_clic|disco_clic|leva|t_clic)_/,NAILON=/^(tubo|modulo|cubo|seguro|tapa_motor|tapa_clic|disco_clic|leva|base_arg|bloque)/,ESPUMA=/^(espuma|tapon|aro_fijo)/;
const entero=new T.Group(),corte=new T.Group();S.add(entero,corte);corte.visible=false;let hayCorte=null;const mallas=[];
// dibuja los huecos del relleno giroide sobre las caras del panal
function giroide(m){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vG;').replace('#include <color_fragment>','#include <color_fragment>\nvec3 q=vG*.72;float gy=abs(sin(q.x)*cos(q.y)+sin(q.y)*cos(q.z)+sin(q.z)*cos(q.x)),an=fwidth(gy);diffuseColor.rgb*=mix(1.,.34,smoothstep(.26-an,.26+an,gy));')}}
const b64=(s,Q)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Q(u.buffer)};
function meter(L,grupo){const por={};for(const d0 of L){let d=d0;if(d0.r){d={...por[d0.r],n:d0.n,gira:1}}else por[d0.n]=d0;const q=b64(d.p,Int16Array),v=new Float32Array(q.length);for(let i=0;i<q.length;i++)v[i]=q[i]/300;
 const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(v,3));e.setAttribute('normal',new T.BufferAttribute(b64(d.q,Int8Array),3,true));e.setIndex(new T.BufferAttribute(b64(d.i,d.w===2?Uint16Array:Uint32Array),1));
 if(d.gira){e.rotateZ(Math.PI)}const[c,r,m]=MAT[d.m]||MAT.negro,mat=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});if(d.n.startsWith('panal'))giroide(mat);doblable(mat,d.n,NAILON.test(d.n)?1:ESPUMA.test(d.n)?2:0);const o=new T.Mesh(e,mat);o.name=d.n;o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData={p:PDE[d.n],g:G[d.n]||['fijo',[0,0,0]],corte:grupo===corte};grupo.add(o);mallas.push(o)}}
async function bajar(u,av){const r=await fetch(u);if(!r.ok)throw Error(u);const L=r.body.getReader(),t=[];let n=0;for(;;){const{done,value}=await L.read();if(done)break;t.push(value);n+=value.length;av(n)}return JSON.parse(await new Blob(t).text())}
// estado animado
const E={abrir:0,despiece:0,giro:0,armar:0,caer:0,ir:0},M={abrir:0,despiece:0,armar:0,caer:0,ir:0};let modo='entero',visibles=null,nuevas=null,sobre=null;
const su=a=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)},mt=(v)=>new T.Matrix4().makeTranslation(v.x,v.y,v.z),rx=a=>new T.Matrix4().makeRotationX(a),k=(v,s)=>v.clone().multiplyScalar(s);
function poses(t){const f=(a,b)=>su((t-a)/(b-a)),X=(x,y=0,z=0)=>mt(new T.Vector3(x,y,z)),a=f(0,.14),b=f(.14,.42),c=f(.38,.54),d=f(.52,.76),e=f(.78,1),R=X(-300*b),Q={};
 for(const n of['tmot_i','mot_i','mod_i','elec_i','cubo_i','esp_i','llanta_i','pes_i','seg_i','leva_i','tcl_i','tap_i','bul_i'])Q[n]=R;Q.tor=X(-300*b-70*a);Q.panal_t=X(-120*c,0,-112*f(.46,.56));Q.capi=X(-178*d,0,0);Q.huevo=X(-128*e,0,0);return Q}
const UNO=new T.Matrix4();let corrido=false;
const DESDE=(v,n)=>typeof v==='number'?[n.includes('_der')?v:-v,0,0]:v;
// tramo k de n: cada movimiento usa su parte de la barra y las piezas de un grupo salen una detrás de otra
function llega(paso,n){const mv=ARMADO[paso].mov;for(let k=0;k<mv.length;k++){const j=mv[k][0].indexOf(n);if(j<0)continue;const u=E.armar*mv.length-k,t=mv[k][3]?mv[k][0].length:1,a=t>1?j/t*.45:0,f=su((u-a)/(t>1?.5:.85));return{f,v:DESDE(mv[k][1],n),giro:mv[k][3]||0,k}}return null}
const caja=new T.Box3(),cen=new T.Vector3();
function mArmar(o){const s=llega(P.paso.armar,o.name);if(!s)return null;const r=1-s.f,m=mt(new T.Vector3(s.v[0]*r,s.v[1]*r,s.v[2]*r));
  if(s.giro&&r>0){o.geometry.boundingBox||o.geometry.computeBoundingBox();o.geometry.boundingBox.getCenter(cen);const eje=new T.Vector3(...s.v).normalize();m.multiply(mt(cen)).multiply(new T.Matrix4().makeRotationAxis(eje,s.giro*6.283*r)).multiply(mt(k(cen,-1)))}
  o.userData.f=s.f;return m}
// arranque: recorrido grabado de la simulación, 40 cuadros por segundo: x y z, giro del cuerpo, giro de cada llanta y ángulo de la argolla
const va=new T.Vector3(),vb=new T.Vector3(),qa=new T.Quaternion(),qb=new T.Quaternion(),U1=new T.Vector3(1,1,1),GZ=new T.Vector3(0,-4.5,64.5);
const vuelta=(a,b,f)=>{let d=b-a;d-=Math.round(d/6.2832)*6.2832;return a+d*f};
function mIr(){const c=window.ARRANQUES?.[P.paso.arranque];if(!c)return null;c.S??=b64(c.s,Int16Array);const u=Math.min(c.n-1.001,E.ir*(c.n-1)),a=Math.floor(u),f=u-a,S=c.S,p=k=>{const o=k*10;return[[S[o]/4,S[o+1]/4,S[o+2]/4-c.crater],[S[o+4]/32000,S[o+5]/32000,S[o+6]/32000,S[o+3]/32000],S[o+7]/5000,S[o+8]/5000,S[o+9]/100]},A=p(a),B=p(a+1);
 va.set(...A[0]).lerp(vb.set(...B[0]),f);qa.set(...A[1]).normalize().slerp(qb.set(...B[1]).normalize(),f);const F=new T.Matrix4().compose(va,qa,U1);F.elements[14]-=73.4;const an=(100-A[4]*(1-f)-B[4]*f)*Math.PI/180;
 return{F,d:rx(vuelta(A[2],B[2],f)),i:rx(vuelta(A[3],B[3],f)),g:mt(GZ).multiply(new T.Matrix4().makeRotationX(an)).multiply(mt(k(GZ,-1))),t:u/40,t0:c.t0/40}}
// caída completa
let V=null,ahora=null,libre=false;
const caso=()=>window.GOLPES?.casos[window.RES?.i??0],seg=()=>{const c=caso();return c?.tex?E.caer*V.reloj(c).E:0};
// en el golpe, la vista cortada usa las mallas partidas por la mitad, para que la espuma se vea maciza
let corteYa=false;const traeCorte=()=>hayCorte??=bajar('corte.json',()=>{}).then(L=>{meter(L,corte);corteYa=true}).catch(e=>{hayCorte=null;throw e});
function colocar(){const Q=E.abrir>.0005?poses(E.abrir):{},I=modo==='arranque'?mIr():null,F=modo==='caida'&&V&&caso()?.tex?V.estado(caso(),seg()):null;ahora=F;if(modo==='caida'){const c=!!F&&V.corte&&F.cap===1&&corteYa;corte.visible=c;entero.visible=!c}
 if(F){const u=suelo.u;u.uC.value.set(F.cen.x,F.cen.y);u.uF.value.set(120000,165000);u.uCan.value=1;u.uS.value={normal:0,medio:.55,duro:1,blando:.3,piso:1}[caso().n];u.uCe.value=caso().n==='piso'?1:0;u.uK.value={normal:1,medio:.55,duro:.01,blando:1.5,piso:.001}[caso().n]}else suelo.u.uCan.value=suelo.u.uS.value=suelo.u.uCe.value=0;
 if(modo==='caida');else if(modo==='rodar')suelo.mueve(null);else if(I){const e=I.F.elements;suelo.hueco(window.ARRANQUES[P.paso.arranque].crater);suelo.u.uK.value=window.ARRANQUES[P.paso.arranque].alto?2.6:1;suelo.u.uC.value.set(e[12],e[13]);suelo.u.uF.value.set(900,2600)}if(modo!=='arranque'&&!F)suelo.u.uK.value=1;
 for(const o of mallas){const[n,v]=o.userData.g;let m=(Q[E.abrir>.0005&&/^t_modulo_izq/.test(o.name)?'tor':n]||UNO).clone();
  if(modo==='arranque'&&!I)o.visible=false;if(modo==='caida'){o.visible=!!F;if(F){o.matrix.copy(V.matriz(o,F));o.matrixWorldNeedsUpdate=true}continue}
  if(modo==='armar'&&!o.userData.corte){const q=mArmar(o);if(q){m=q;o.visible=o.userData.f>.001}}
  if(E.despiece>.0005)m.premultiply(new T.Matrix4().makeTranslation(v[0]*E.despiece,v[1]*E.despiece,v[2]*E.despiece));
  if(E.giro&&EJE.test(o.name))m.multiply(rx(E.giro));
  if(I){if(EJE.test(o.name))m.multiply(o.name.includes('_der')?I.d:I.i);else if(GIRA.includes(o.name))m.premultiply(I.g);m.premultiply(I.F)}
  o.matrix.copy(m);o.matrixWorldNeedsUpdate=true}
 som.position.z=-73.2-E.despiece*190}
function pintar(){const fs=P.sec==='riesgos'?P.riesgo:null,sel=P.pieza;for(const o of mallas){const id=o.userData.p,m=o.material;let op=1;
  o.visible=visibles?visibles.has(o.name):true;if(!visibles&&sel&&id!==sel)op=.1;if(fs&&!o.userData.corte&&!fs.m.includes(o.name))op=.1;
  if(m.transparent!==op<1){m.transparent=op<1;m.needsUpdate=true}m.opacity=op;m.depthWrite=op===1;o.castShadow=op===1;o.renderOrder=op<1?1:0;
  m.emissive.set(sobre===id&&op===1?'#1f3d1a':visibles&&nuevas?.has(o.name)?'#2a2300':'#000')}
 pide()}
const VISTA={entero:[-3.3,-4.6,1.9,0,0,-4,470],abrir:[-2.2,-5.4,2.3,-135,0,-10,900],despiece:[-1.7,-6.4,1.7,12,0,8,1780],corte:[.5,-7,1.3,0,0,0,470],rodar:[-3.6,-3.8,1.7,0,0,-6,570],caida:[-3,-4.6,1.9,0,0,-4,470],arranque:[-3.4,-4.2,2.1,0,0,-10,820],riesgos:[-3.3,-4.6,1.9,0,0,-4,520]};
let viaje=null;
function camara(n,ya){const v=Array.isArray(n)?n:n==='armar'?ARMADO[P.paso.armar].cam:VISTA[n],d=new T.Vector3(v[0],v[1],v[2]).normalize(),as=Math.min(1,C.aspect/1.25),a=new T.Vector3(v[3],v[4],v[5]),p=a.clone().add(d.multiplyScalar(v[6]/as**.9));if(ya||quieto){offP.set(0,0,0);viaje=null;C.position.copy(p);O.target.copy(a);O.update();pide();return}viaje={p0:C.position.clone(),a0:O.target.clone(),p,a,t:0};pide()}
async function poner(m){const campo=['caida','rodar','arranque'].includes(m);modo=m;offP.set(0,0,0);document.querySelector('.stage').classList.toggle('cielo',campo);document.querySelector('.stage').classList.toggle('claro',!campo&&m!=='entero');O.maxPolarAngle=campo?1.52:Math.PI;document.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
 M.abrir=m==='abrir'?1:0;M.despiece=m==='despiece'?1:0;if(m!=='armar')corrido=false;suelo.gr.visible=campo;som.visible=!campo&&m!=='armar';$('#otra').hidden=m!=='arranque';$('#pins').hidden=P.sec!=='riesgos'||m!=='entero';
 const s=$('#slw'),t={abrir:'Sacar el huevo',despiece:'Separar las piezas',armar:'Armado',caida:'Caída en cámara lenta',arranque:'Arranque'}[m];s.hidden=!t||m==='caida';$('#slt').textContent=t||'';$('#sl').value=['armar','caida','arranque'].includes(m)?0:100;const car=x=>{$('#carga').hidden=!x;$('#carga').textContent=x||''};
 if(m==='corte'&&!corteYa){car('Cargando el corte…');try{await traeCorte()}catch{car('No se pudo cargar el corte. Toca Corte otra vez.');return}car('');if(modo!=='corte')return}
 corte.visible=m==='corte';entero.visible=!corte.visible;camara(m==='entero'&&P.sec==='riesgos'?'riesgos':m);pintar();
 $('#hud').hidden=true;$('.stage').classList.toggle('vuela',m==='caida');if(m!=='caida'&&V){V.apaga();corre=0;C.clearViewOffset();C.fov=32;C.near=10;C.far=9000;C.updateProjectionMatrix();sol.shadow.camera.updateProjectionMatrix()}
 if(m==='caida'){try{if(!window.GOLPES)await window.DATOS;V??=crearVuelo({S,C,O,mallas:()=>entero.children,suelo,sol,R});window.VISOR.V=V;car('Cargando la caída…');await listoRover;const c=caso();await V.trae(c);if(modo!=='caida'||c!==caso())return;car('');V.mundo.visible=true;C.near=20;C.far=260000;libre=false;viaje=null;window.RES.listo(V,c);$('#hud').hidden=false;V.uEsf.value=window.RES.color?1:0;window.VISOR.parte(window.RES.dentro);const e=quieto?(V.reloj(c).A+4.5)/V.reloj(c).E:0;E.caer=e;M.caer=quieto?e:1;pintar()}catch(e){console.error(e);car('No se pudo cargar la caída. Tócala otra vez.')}}}
document.querySelector('.modes').onclick=e=>{const b=e.target.closest('button');if(b){visibles=nuevas=null;poner(b.dataset.m)}};
$('#sl').oninput=e=>{const v=e.target.value/100,c={abrir:'abrir',despiece:'despiece',armar:'armar',caida:'caer',arranque:'ir'}[modo];if(!c)return;corrido=false;M[c]=E[c]=v;pide()};
const verPaso=()=>{const a=ARMADO[P.paso.armar];visibles=new Set([...a.base,...a.mov.flatMap(m=>m[0])]);nuevas=new Set(a.mov.flatMap(m=>m[0]));if(modo!=='armar')poner('armar');else camara('armar');E.armar=0;M.armar=1;$('#slw').hidden=!a.mov.length};
P.oir=q=>{if(P.sec==='riesgos'){$('#pins').hidden=modo!=='entero'&&modo!=='riesgos'}
 if(q==='paso'||q==='sec'){if(P.sec==='huevo'){visibles=nuevas=null;P.pieza&&P.elegir(null);if(modo!=='abrir')poner('abrir');M.abrir=HUEVO[P.paso.huevo][2];$('#sl').value=M.abrir*100}
  else if(P.sec==='armar'){if(P.pieza)P.elegir(null);verPaso()}
  else if(P.sec==='etapas'){if(P.pieza)P.elegir(null);const v=ETAPAS[P.paso.etapas].ve;visibles=v?new Set(v):null;nuevas=null;if(modo!=='entero')poner('entero')}
  else if(P.sec==='caidas'){if(P.pieza)P.elegir(null);visibles=nuevas=null;E.caer=M.caer=0;poner('caida')}
  else if(P.sec==='arranque'){if(P.pieza)P.elegir(null);visibles=nuevas=null;E.ir=quieto?.5:0;M.ir=quieto?.5:1;poner('arranque')}
  else if(P.sec==='riesgos'){if(P.pieza)P.elegir(null);visibles=nuevas=null;poner('entero')}
  else if(q==='sec'&&(visibles||['armar','caida','arranque','abrir'].includes(modo)||!$('#pins').hidden)){visibles=nuevas=null;poner('entero')}}
 if(q==='pieza'&&P.pieza)visibles=nuevas=null;pintar()};
$('#corrido').onclick=()=>{corrido=true;P.pasos('armar',0)};
$('#otra').onclick=()=>{if(modo==='caida'){E.caer=0;M.caer=1;libre=false}else{E.ir=0;M.ir=1}offP.set(0,0,0);camara(modo,true);pide()};
// tocar piezas
const ray=new T.Raycaster(),pt=new T.Vector2();let ini=null;
const cual=e=>{const r=cv.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pt,C);const h=ray.intersectObjects((corte.visible?corte:entero).children.filter(o=>o.visible&&(o.material.opacity===1||P.pieza)),false);return h[0]?.object.userData.p||null};
cv.addEventListener('pointerdown',e=>{ini=[e.clientX,e.clientY];viaje=null;if(modo==='caida')libre=true});cv.addEventListener('wheel',()=>{if(modo==='caida')libre=true},{passive:true});
cv.addEventListener('pointerup',e=>{if(ini&&Math.hypot(e.clientX-ini[0],e.clientY-ini[1])<6){const id=cual(e);if(id)P.elegir(id===P.pieza?null:id)}ini=null});
cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType!=='mouse')return;const id=cual(e);if(id!==sobre){sobre=id;pintar()}const g=$('#tag');g.hidden=!id;if(id){const r=cv.getBoundingClientRect();g.textContent=PIEZAS.find(p=>p.id===id).t;g.style.left=e.clientX-r.left+'px';g.style.top=e.clientY-r.top+'px'}cv.style.cursor=id?'pointer':'grab'});
cv.addEventListener('pointerleave',()=>{$('#tag').hidden=true;if(sobre){sobre=null;pintar()}});
let hechoR,listoRover=new Promise(r=>hechoR=r);let ped=0,ult=0,pausa=0;const pide=()=>{if(!ped)ped=requestAnimationFrame(cuadro)};
function cuadro(t){ped=0;const dt=Math.min(.05,(t-ult)/1000||.016);ult=t;let sigue=false;
 for(const c of['abrir','despiece','armar','caer','ir']){const d=M[c]-E[c];if(Math.abs(d)>.0005){const v=quieto&&c!=='caer'&&c!=='ir'?1:dt*(c==='abrir'?.42:c==='armar'?1/(1.9*Math.max(1,ARMADO[P.paso.armar].mov.length)):c==='caer'?(caso()?.tex?1/V.reloj(caso()).E:0):c==='ir'?40/((window.ARRANQUES?.[P.paso.arranque]?.n)||400):1.1);E[c]+=Math.sign(d)*Math.min(Math.abs(d),v);sigue=true}else E[c]=M[c]}
 if(modo==='rodar'&&!quieto){E.giro+=dt*3.1;suelo.off.y-=dt*3.1*73;sigue=true}else if(modo!=='rodar')E.giro=0;
 sigueRover();if(viaje){viaje.t=Math.min(1,viaje.t+dt/.8);const s=su(viaje.t),a=viaje.a.clone().add(offP);C.position.lerpVectors(viaje.p0,viaje.p.clone().sub(viaje.a).add(a),s);O.target.lerpVectors(viaje.a0,a,s);if(viaje.t===1)viaje=null;sigue=true}
 if(['armar','caida','arranque'].includes(modo)){const c={armar:'armar',caida:'caer',arranque:'ir'}[modo];if(document.activeElement!==$('#sl')||sigue)$('#sl').value=E[c]*100;if(modo==='armar'){const mv=ARMADO[P.paso.armar].mov;$('#slt').textContent=mv.length?`Paso ${P.paso.armar+1}: ${mv[Math.min(mv.length-1,Math.floor(E.armar*mv.length))][2]}`:'';if(corrido&&E.armar>=1){pausa+=dt;sigue=true;if(pausa>1.4){pausa=0;if(P.paso.armar<ARMADO.length-1)P.pasos('armar',P.paso.armar+1);else corrido=false}}else pausa=0}}
 colocar();if(ahora){window.RES.mueve(ahora,sigue);camCaida(ahora)}if(modo==='arranque'){const i=mIr();if(i)$('#slt').textContent=P.rotulo(i.t,i.t0)}if(O.update())sigue=true;R.render(S,C);pines();if(sigue)pide()}
O.addEventListener('change',pide);
const ro=new ResizeObserver(()=>{const b=cv.parentElement;R.setSize(b.clientWidth,b.clientHeight,false);const a=C.aspect;C.aspect=b.clientWidth/b.clientHeight;C.updateProjectionMatrix();if(Math.abs(a-C.aspect)>.15)camara(modo,true);pide()});ro.observe(cv.parentElement);
addEventListener('keydown',e=>{if(e.key==='Escape'&&P.pieza)P.elegir(null)});
// cámara de la caída: sola hasta que la persona la mueve; después solo acompaña al rover
const enA=new T.Vector3();let pin=null;
let corre=0;function camCaida(d){const q=V.mira(d,C.aspect);/* en el celular corre la imagen para que el tablero no tape el golpe */{const w=R.domElement.clientWidth,h=R.domElement.clientHeight,x=w<600&&d.cap===1?.17:0;corre+=(x-corre)*(quieto?1:.12);if(Math.abs(x-corre)<.002)corre=x;corre?C.setViewOffset(w,h,-corre*w,0,w,h):C.view&&C.clearViewOffset()}if(!libre){O.target.copy(q.en);C.position.copy(q.en).add(q.de);if(Math.abs(C.fov-q.fov)>.01){C.fov=q.fov;C.updateProjectionMatrix()}}else{const dx=va.copy(q.en).sub(enA);O.target.add(dx);C.position.add(dx)}enA.copy(q.en);O.minDistance=250;O.maxDistance=6000;
 sol.target.position.copy(d.cen);sol.position.set(-260,-330,520).add(d.cen);sol.target.updateMatrixWorld();C.lookAt(O.target);C.updateMatrixWorld();
 const p=$('#aqui'),v=d.cap===1&&d.mx>=22||d.cap===1&&window.RES.color&&d.mx>.4;p.hidden=!v;if(v){vb.copy(d.pto).project(C);p.style.transform=`translate(${((vb.x+1)/2*cv.clientWidth).toFixed(1)}px,${((1-vb.y)/2*cv.clientHeight).toFixed(1)}px)`}}
// la cámara acompaña al rover cuando rebota
const offP=new T.Vector3(),offN=new T.Vector3();
function sigueRover(){if(modo!=='arranque')return;const i=mIr();if(!i)return;const e=i.F.elements;offN.set(e[12],e[13],Math.max(0,e[14])*.6);if(!viaje){O.target.add(offN).sub(offP);C.position.add(offN).sub(offP)}offP.copy(offN);sol.target.position.copy(offP);sol.position.set(-260,-330,520).add(offP)}
// números sobre los puntos que pueden fallar
const pp=new T.Vector3();
function pines(){const caja=$('#pins');if(caja.hidden)return;const L=P.riesgos||[],w=cv.clientWidth,h=cv.clientHeight,B=caja.children,Q=[];
 for(const f of L){pp.set(...f.p).project(C);Q.push([(pp.x+1)/2*w,(1-pp.y)/2*h])}
 for(let k=0;k<16;k++)for(let i=0;i<Q.length;i++)for(let j=0;j<i;j++){let dx=Q[i][0]-Q[j][0],dy=Q[i][1]-Q[j][1],d=Math.hypot(dx,dy);if(d<31){if(d<.1){dx=1;d=1}const m=(31-d)/2/d;Q[i][0]+=dx*m;Q[i][1]+=dy*m;Q[j][0]-=dx*m;Q[j][1]-=dy*m}}
 Q.forEach((q,i)=>{const b=B[i];if(b)b.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`})}
window.VISOR={async parte(si){if(!V)return;V.cortar(si);if(si){await traeCorte();V.sombras(corte.children);pintar()}pide()},pintar,camara,suelo,E,M,poner,pide,R,S,C,O,cuadro,caso,seg,get modo(){return modo},get ahora(){return ahora},suelta(v){libre=v},va(s){const c=caso();if(c?.tex){E.caer=M.caer=Math.max(0,Math.min(1,s/V.reloj(c).E));pide()}},sigue(){M.caer=1;pide()},para(){M.caer=E.caer;pide()}};
camara('entero',true);
bajar('rover.json',n=>{$('#carga').textContent=`Cargando el modelo… ${(n/1e6).toFixed(1).replace('.',',')} de 1,9 MB`}).then(L=>{meter(L,entero);hechoR();$('#carga').hidden=true;P.oir('sec');pintar()}).catch(()=>{$('#carga').textContent='No se pudo cargar el modelo 3D. Recarga la página.'});
