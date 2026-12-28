import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {crearSuelo} from './suelo.js?v=6a';
import {crearVuelo,doblable,usaSuelo} from './vuelo.js?v=6a';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=q=>document.querySelector(q),P=window.PANEL,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAT={tpu:["#26272a",.72,0],verde:["#3f8f3a",.42,0],claro:["#e9eae8",.42,0],gris:["#8b9298",.42,0],azul:["#1d4fb0",.42,0],amarillo:["#f0bd12",.45,0],rojo:["#da3027",.38,0],negro:["#2a2b2f",.45,0],zinc:["#cfd2d5",.3,1],huevo:["#ddaf8e",.5,0],cuna:["#e0532f",.5,0],panal:["#fdd400",.5,0],panal2:["#edad00",.5,0],laton:["#edcb89",.3,1],celda:["#5b6b8c",.35,0],pcb_azul:["#2759a0",.4,0],pcb_azulc:["#3f7cda",.4,0],pcb_morado:["#733090",.4,0],pcb_rojo:["#bc2727",.4,0],ceramica:["#e1d4bc",.6,0],espuma:["#eeece4",.95,0],espuma2:["#dbd8cd",.95,0]};
// grupos que se mueven juntos y hacia dónde se separan (mm)
const G={};const g=(n,v,l)=>l.forEach(k=>G[k]=[n,v]);
for(const[s,x]of[['der',1],['izq',-1]]){const S=x>0?'d':'i',L=(...a)=>a.map(n=>n+'_'+s);
 g('tmot_'+S,[86*x,0,0],[...L('tapa_motor'),...serie('t_motor_'+s+'_',2)]);g('mot_'+S,[104*x,0,0],L('motor'));g('mod_'+S,[162*x,0,0],[...L('modulo'),...serie('t_modulo_'+s+'_',4)]);g('elec_'+S,[162*x,0,-88],x>0?ELEC_D:ELEC_I);
 g('cubo_'+S,[236*x,0,0],L('cubo'));g('esp_'+S,[312*x,0,0],L('espuma_rueda'));g('llanta_'+S,[388*x,0,0],L('llanta'));g('pes_'+S,[436*x,0,0],L('espuma_punta'));g('seg_'+S,[462*x,0,0],[...L('seguro'),...serie('t_seguro_'+s+'_',4)]);g('leva_'+S,[482*x,0,0],L('leva','disco_clic'));g('tcl_'+S,[504*x,0,0],[...L('tapa_clic'),...serie('t_clic_'+s+'_',3)]);g('tap_'+S,[532*x,0,0],L('tapon_espuma'));g('bul_'+S,[552*x,0,0],L('bulto'))}
g('panal_d',[58,0,-122],['panal_der']);g('panal_i',[-58,0,-122],['panal_izq_fuera']);g('panal_t',[-128,0,-122],['panal_izq_dentro']);
g('tubo',[0,0,104],['tubo',...TUERCAS]);g('aro',[0,0,222],['aro_fijo']);g('arg',[0,0,282],ARGOLLA);g('gps',[-60,0,250],['gps']);g('int',[62,0,165],['interruptor','tapa_interruptor']);g('camara',[-62,0,165],['camara']);g('cola',[0,40,160],['cola']);g('capd',[24,0,-205],['cascara_der']);g('capi',[-24,0,-205],['cascara_izq']);g('huevo',[0,0,-205],['huevo']);
const CASC=/^(huevo|cascara)/;const SOLO=/^aro_(arriba|abajo)$/;const PDE={aro_arriba:'espuma',aro_abajo:'espuma'};PIEZAS.forEach(p=>p.m.forEach(k=>PDE[k]=p.id));
const cv=$('#gl'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.7;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,4,9000);C.up.set(0,0,1);
const pm=new T.PMREMGenerator(R);const env=new RoomEnvironment();env.rotation.x=Math.PI/2;S.environment=pm.fromScene(env,.03).texture;S.environmentIntensity=.5;
const sol=new T.DirectionalLight('#fffaf3',2.6);sol.position.set(-260,-330,520);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-330,right:330,top:330,bottom:-330,near:50,far:1300});sol.shadow.bias=-.0006;sol.shadow.normalBias=.6;S.add(sol,sol.target);
const som=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.ShadowMaterial({opacity:.18}));som.position.z=-73.2;som.receiveShadow=true;S.add(som);
const suelo=crearSuelo(S);usaSuelo(suelo);suelo.gr.visible=false;
const O=new OrbitControls(C,cv);O.enableDamping=!quieto;O.dampingFactor=.08;O.minDistance=45;O.maxDistance=3200;O.zoomToCursor=true;O.screenSpacePanning=true;O.zoomSpeed=1.2;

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
const E={abrir:0,despiece:0,giro:0,armar:0,caer:0,ir:0},M={abrir:0,despiece:0,armar:0,caer:0,ir:0};const caja=new T.Box3();let modo='entero',visibles=null,nuevas=null,sobre=null;
const su=a=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)},mt=(v)=>new T.Matrix4().makeTranslation(v.x,v.y,v.z),rx=a=>new T.Matrix4().makeRotationX(a),k=(v,s)=>v.clone().multiplyScalar(s);
function poses(t){const f=(a,b)=>su((t-a)/(b-a)),X=(x,y=0,z=0)=>mt(new T.Vector3(x,y,z)),a=f(0,.14),b=f(.14,.42),c=f(.38,.54),d=f(.52,.76),e=f(.78,1),R=X(-300*b),Q={};
 for(const n of['tmot_i','mot_i','mod_i','elec_i','cubo_i','esp_i','llanta_i','pes_i','seg_i','leva_i','tcl_i','tap_i','bul_i'])Q[n]=R;Q.rueda=porHueco(1-a);Q.panal_t=X(-120*c,0,-112*f(.46,.56));Q.capi=X(-178*d,0,0);Q.huevo=X(-128*e,0,0);return Q}
const UNO=new T.Matrix4();let corrido=false;
// Armado. Cada movimiento dice desde dónde llega la pieza: un punto [x,y,z], un número (hacia afuera de su lado),
// una ruta de puntos, 'afuera' (el tornillo entra desde fuera del tubo), 'rodea' (la brida se cierra) o 'hueco' (tornillos de a uno por la punta)
const HOYO=[0,90,156,270].map(g=>g*Math.PI/180); // cuánto se gira la rueda para ver cada M3 × 16 (comprobado: pasa sin tocar)
const medio=o=>{o.geometry.boundingBox||o.geometry.computeBoundingBox();return o.geometry.boundingBox.getCenter(new T.Vector3())};
function desde(v,o,r){const n=o.name;if(typeof v==='number')return new T.Vector3((n.includes('_der')?v:-v)*r,0,0);if(v==='afuera'){const d=medio(o);d.x=0;return d.normalize().multiplyScalar(42*r)}
 if(Array.isArray(v[0])){const u=r*v.length,i=Math.min(v.length-1,Math.floor(u)),p=i?new T.Vector3(...v[i-1]):new T.Vector3();return p.lerp(new T.Vector3(...v[i]),u-i)}return new T.Vector3(...v).multiplyScalar(r)}
// tornillos por el hueco de la punta: u=0 todos afuera, u=1 los cuatro puestos y la rueda en su sitio
function porHueco(u){u=Math.max(0,Math.min(1,u))*4.4;const i=Math.min(3,Math.floor(u)),f=u-i,m=su(f/.3);return{giro:u>=4?HOYO[3]+(6.2832-HOYO[3])*su((u-4)/.4):(i?HOYO[i-1]:0)+(HOYO[i]-(i?HOYO[i-1]:0))*m,k:j=>u>=4||j<i?1:j>i?0:su((f-.3)/.7)}}
const RUEDA_I=/^(cubo|espuma_\w+|tapon_espuma|bulto|llanta|tapa_clic|disco_clic)_izq|^t_clic_izq/;
function llega(a,n){const mv=a.mov;for(let k=0;k<mv.length;k++){const j=mv[k][0].indexOf(n);if(j<0)continue;const u=E.armar*mv.length-k;if(mv[k][1]==='hueco')return{f:porHueco(u).k(j),v:mv[k][1],giro:mv[k][3]};const t=mv[k][3]?mv[k][0].length:1,b=t>1?j/t*.45:0;return{f:su((u-b)/(t>1?.5:.85)),v:mv[k][1],giro:mv[k][3]||0}}return null}
function enroscar(m,o,eje,ang){const q=medio(o);return m.multiply(mt(q)).multiply(new T.Matrix4().makeRotationAxis(eje,ang)).multiply(mt(k(q,-1)))}
// brida: se dibuja de a poco alrededor del tubo
function rodear(o,f){const g=o.geometry;if(!o.userData.vuelta){const p=g.attributes.position,I=g.index.array,L=[];for(let i=0;i<I.length;i+=3){let y=0,z=0;for(let j=0;j<3;j++){y+=p.getY(I[i+j]);z+=p.getZ(I[i+j])}L.push([(Math.atan2(y,z)+6.2832)%6.2832,I[i],I[i+1],I[i+2]])}L.sort((a,b)=>a[0]-b[0]);const n=new I.constructor(I.length);L.forEach((t,i)=>n.set(t.slice(1),i*3));g.setIndex(new T.BufferAttribute(n,1));o.userData.vuelta=1}
 g.setDrawRange(0,f>=1?Infinity:Math.floor(g.index.count*f/3)*3)}
function mArmar(o){const a=ARMADO[P.paso.armar],h=a.mov.length&&a.mov.at(-1)[1]==='hueco'?a.mov.length-1:-1;if(h>=0&&RUEDA_I.test(o.name)&&E.armar*a.mov.length>=h){o.userData.f=1;return rx(porHueco(E.armar*a.mov.length-h).giro)}
 const s=llega(a,o.name);if(!s)return null;const r=1-s.f;o.userData.f=s.f;
 if(s.v==='rodea'){rodear(o,s.f);return UNO.clone()}
 const d=s.v==='hueco'?new T.Vector3(-60*r,0,0):desde(s.v,o,r),m=mt(d);if(s.giro&&r>0)enroscar(m,o,(s.v==='hueco'?new T.Vector3(1,0,0):desde(s.v,o,1).normalize()),s.giro*6.283*r);return m}
// piezas sobre la mesa: cada una acostada por su lado más delgado, en filas
let mesaDe=null,mesaM=null,mesaR=300;
function mesa(L){const key=P.paso.armar+(C.aspect<1.1?'a':'b');if(mesaDe===key)return mesaM;mesaDe=key;mesaM={};const ancho=C.aspect<1.1?330:560,B=entero.children.filter(o=>L.includes(o.name)).map(o=>{o.geometry.boundingBox||o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,t=b.getSize(new T.Vector3()),q=medio(o);let R=UNO.clone(),x=t.x,y=t.y,z=t.z;if(t.x<=t.y&&t.x<=t.z){R=new T.Matrix4().makeRotationY(Math.PI/2);[x,z]=[t.z,t.x]}else if(t.y<=t.z){R=new T.Matrix4().makeRotationX(Math.PI/2);[y,z]=[t.z,t.y]}return{o,q,R,x,y,z}}).sort((a,b)=>b.y-a.y||b.x-a.x);
 const F=[];let f=null;for(const b of B){if(!f||f.w+b.x+14>ancho){f={L:[],w:0,h:0};F.push(f)}f.L.push(b);f.w+=b.x+14;f.h=Math.max(f.h,b.y)}
 const H=F.reduce((s,f)=>s+f.h+14,-14);let y=H/2;for(const f of F){let x=-(f.w-14)/2;for(const b of f.L){mesaM[b.o.name]=mt(new T.Vector3(x+b.x/2,y-f.h/2,-73+b.z/2)).multiply(b.R).multiply(mt(k(b.q,-1)));x+=b.x+14}y-=f.h+14}
 mesaR=Math.hypot(Math.max(...F.map(f=>f.w))/2,H/2);return mesaM}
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
function colocar(){const Q=E.abrir>.0005?poses(E.abrir):{},I=modo==='arranque'?mIr():null,F=modo==='caida'&&V&&caso()?.tex?V.estado(caso(),seg()):null;ahora=F;if(V)V.uEsf.value=F&&F.cap===1?window.RES.color:0;if(modo==='caida'){const c=!!F&&V.corte&&F.cap===1&&corteYa;corte.visible=c;entero.visible=!c}
 const su_=suelo.u;if(F){suelo.off.set(0,0);su_.uC.value.set(F.cen.x,F.cen.y);const y=F.cap===0?1+F.alto*1.2:1;su_.uF.value.set(700*y,2600*y);su_.uS.value={normal:.35,medio:.6,duro:1,blando:.1,piso:1}[caso().n];su_.uCe.value=caso().n==='piso'?1:0}
 else{su_.uCe.value=0;su_.uS.value=.35;if(modo==='rodar'){suelo.hueco(0);su_.uC.value.set(0,0);su_.uF.value.set(700,2300)}else if(I){const e=I.F.elements;suelo.off.set(0,0);suelo.hueco(window.ARRANQUES[P.paso.arranque].crater);su_.uC.value.set(e[12],e[13]);su_.uF.value.set(900,2600)}}
  const pm_=modo==='armar'&&ARMADO[P.paso.armar].mesa,ME=pm_?mesa(pm_):null;
 for(const o of mallas){const[n,v]=o.userData.g;let m=(Q[n]||UNO).clone();if(Q.rueda){if(/^t_modulo_izq/.test(o.name)){const r=1-Q.rueda.k(+o.name.at(-1));m.multiply(mt(new T.Vector3(-60*r,0,0)));if(r>0&&r<1)enroscar(m,o,new T.Vector3(1,0,0),r*37.7)}else if(RUEDA_I.test(o.name))m.multiply(rx(Q.rueda.giro))}
  if(modo==='arranque'&&!I)o.visible=false;if(modo==='caida'){o.visible=!!F&&!SOLO.test(o.name);if(F){if(CASC.test(o.name)){const pf=V.corte&&F.cap===1;o.material.polygonOffset=pf;o.material.polygonOffsetUnits=pf?-9000:0}o.matrix.copy(V.matriz(o,F));o.matrixWorldNeedsUpdate=true}continue}
  if(modo==='armar'&&!o.userData.corte){if(ME){if(ME[o.name])m=ME[o.name].clone()}else{const q=mArmar(o);if(q){m=q;o.visible=o.userData.f>.001}}}else if(o.userData.vuelta)o.geometry.setDrawRange(0,Infinity);
  if(E.despiece>.0005)m.premultiply(new T.Matrix4().makeTranslation(v[0]*E.despiece,v[1]*E.despiece,v[2]*E.despiece));
  if(E.giro&&EJE.test(o.name))m.multiply(rx(E.giro));
  if(I){if(EJE.test(o.name))m.multiply(o.name.includes('_der')?I.d:I.i);else if(GIRA.includes(o.name))m.premultiply(I.g);m.premultiply(I.F)}
  o.matrix.copy(m);o.matrixWorldNeedsUpdate=true}
 som.position.z=-73.2-E.despiece*190;som.visible=!suelo.gr.visible&&(modo!=='armar'||!!ME)}
function pintar(){const fs=P.sec==='riesgos'?P.riesgo:null,sel=P.pieza;for(const o of mallas){const id=o.userData.p,m=o.material;let op=1;
  o.visible=visibles?visibles.has(o.name):!SOLO.test(o.name);if(!visibles&&sel&&id!==sel)op=.055;if(fs&&!o.userData.corte&&!fs.m.includes(o.name))op=.07;
  if(m.transparent!==op<1){m.transparent=op<1;m.needsUpdate=true}m.opacity=op;m.depthWrite=op===1;o.castShadow=op===1;o.renderOrder=op<1?1:0;
  m.emissive.set(sobre===id&&op===1?'#1f3d1a':'#000')}
 pide()}
const VISTA={entero:[-3.3,-4.6,1.9,0,0,-8,455],abrir:[-2.2,-5.4,2.3,-135,0,-10,900],despiece:[-1.7,-6.4,1.7,12,0,8,1960],corte:[.5,-7,1.3,0,0,0,470],rodar:[-3.6,-3.8,1.7,0,0,-6,570],caida:[-3,-4.6,1.9,0,0,-4,470],arranque:[-3.4,-4.2,2.1,0,0,-10,820],riesgos:[-3.3,-4.6,1.9,0,0,-4,520]};
let viaje=null;
let movida=false; // la persona ya acercó o giró: al cambiar el tamaño no se le quita su vista
function camara(n,ya){movida=false;const v=[...(Array.isArray(n)?n:n==='armar'?ARMADO[P.paso.armar].cam:VISTA[n])],d=new T.Vector3(v[0],v[1],v[2]).normalize(),as=Math.min(1,C.aspect/1.25),a=new T.Vector3(v[3],v[4],v[5]);if(n==='armar'&&ARMADO[P.paso.armar].mesa){mesa(ARMADO[P.paso.armar].mesa);v[6]=mesaR*3.5;a.z=-60}const p=a.clone().add(d.multiplyScalar(v[6]/as**.9));if(ya||quieto){offP.set(0,0,0);viaje=null;C.position.copy(p);O.target.copy(a);O.update();pide();return}viaje={p0:C.position.clone(),a0:O.target.clone(),p,a,t:0};pide()}
// zoom a una pieza: pone el centro de giro en ella y acerca la cámara hasta que llene la pantalla
const cajaT=new T.Box3();
function encuadra(L,luego){L=L.filter(o=>o.visible);if(!L.length)return;cajaT.makeEmpty();for(const o of L){o.geometry.boundingBox||o.geometry.computeBoundingBox();cajaT.union(caja.copy(o.geometry.boundingBox).applyMatrix4(o.matrix))}
 const a=cajaT.getCenter(new T.Vector3()),r=Math.max(9,cajaT.getSize(vb).length()/2),d=C.position.clone().sub(O.target).normalize();ir_(a,d,Math.max(O.minDistance+5,r/Math.sin(C.fov*Math.PI/360)/Math.min(1,C.aspect)*1.12))}
function ir_(a,d,l){offP.set(0,0,0);movida=true;const p=a.clone().addScaledVector(d,l);if(quieto){viaje=null;C.position.copy(p);O.target.copy(a);O.update()}else viaje={p0:C.position.clone(),a0:O.target.clone(),p,a,t:0};pide()}
// si la pieza está a los dos lados, acerca la del lado tocado o la que está más cerca
function zoomPieza(o){const L=(corte.visible?corte:entero).children.filter(m=>m.userData.p===(o?.userData.p||P.pieza)&&!SOLO.test(m.name));if(!L.length)return;const x=m=>medio(m).applyMatrix4(m.matrix).x,s=x(o||{geometry:L[0].geometry,matrix:L[0].matrix}),hay=[1,-1].every(k=>L.some(m=>x(m)*k>25)),lado=o&&Math.abs(s)>12?Math.sign(s):Math.sign(C.position.x-O.target.x)||1;encuadra(hay?L.filter(m=>x(m)*lado>0):L)}
function paso(f){const d=C.position.clone().sub(O.target),l=Math.max(O.minDistance,Math.min(O.maxDistance,(viaje?viaje.p.distanceTo(viaje.a):d.length())*f));if(modo==='caida')libre=true;ir_(viaje?viaje.a.clone():O.target.clone(),d.normalize(),l)}
$('#zmas').onclick=()=>paso(.68);$('#zmen').onclick=()=>paso(1.47);$('#zcen').onclick=()=>{if(P.pieza)P.elegir(null);offP.set(0,0,0);if(modo==='caida'){libre=false;pide()}else camara(modo==='entero'&&P.sec==='riesgos'?'riesgos':modo)};
const llenar=si=>{document.documentElement.classList.toggle('lleno',si);$('#zlle').setAttribute('aria-pressed',si);$('#zlle').setAttribute('aria-label',si?'Salir de pantalla completa':'Pantalla completa')};$('#zlle').onclick=()=>llenar(!document.documentElement.classList.contains('lleno'));
async function poner(m){const campo=['caida','rodar','arranque'].includes(m);modo=m;offP.set(0,0,0);$('.stage').classList.toggle('sim',campo);document.documentElement.classList.toggle('viendo',m==='caida');O.maxPolarAngle=campo?1.52:Math.PI;document.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
 M.abrir=m==='abrir'?1:0;M.despiece=m==='despiece'?1:0;if(m!=='armar')corrido=false;suelo.gr.visible=campo;$('#otra').hidden=m!=='arranque';$('#pins').hidden=P.sec!=='riesgos'||m!=='entero';
 const s=$('#slw'),t={abrir:'Sacar el huevo',despiece:'Separar las piezas',armar:'Armado',caida:'Caída en cámara lenta',arranque:'Arranque'}[m];s.hidden=!t||m==='caida'||m==='armar'&&!ARMADO[P.paso.armar].mov.length;$('#slt').textContent=t||'';$('#sl').value=['armar','caida','arranque'].includes(m)?0:100;const car=x=>{$('#carga').hidden=!x;$('#carga').textContent=x||''};
 if(m==='corte'&&!corteYa){car('Cargando el corte…');try{await traeCorte()}catch{car('No se pudo cargar el corte. Toca Corte otra vez.');return}car('');if(modo!=='corte')return}
 corte.visible=m==='corte';entero.visible=!corte.visible;camara(m==='entero'&&P.sec==='riesgos'?'riesgos':m);pintar();
 $('#hud').hidden=true;$('.stage').classList.toggle('vuela',m==='caida');if(m!=='caida'&&V){V.apaga();sube=0;C.clearViewOffset();C.fov=32;C.near=4;C.far=9000;C.updateProjectionMatrix();sol.shadow.camera.updateProjectionMatrix()}
 if(m==='caida'){try{if(!window.GOLPES)await window.DATOS;V??=crearVuelo({S,mallas:()=>entero.children,suelo});window.VISOR.V=V;car('Cargando la caída…');await listoRover;const c=caso();await V.trae(c);if(modo!=='caida'||c!==caso())return;car('');V.mundo.visible=true;C.near=20;C.far=170000;libre=false;viaje=null;window.RES.listo(V,c);$('#hud').hidden=false;V.uEsf.value=window.RES.color;window.RES.marca();window.VISOR.parte(window.RES.dentro);const e=quieto?(V.reloj(c).A+4.5)/V.reloj(c).E:0;E.caer=e;M.caer=quieto?e:1;pintar()}catch(e){console.error(e);car('No se pudo cargar la caída. Tócala otra vez.')}}}
document.querySelector('.modes').onclick=e=>{const b=e.target.closest('button');if(b){visibles=nuevas=null;poner(b.dataset.m)}};
$('#sl').oninput=e=>{const v=e.target.value/100,c={abrir:'abrir',despiece:'despiece',armar:'armar',caida:'caer',arranque:'ir'}[modo];if(!c)return;corrido=false;M[c]=E[c]=v;pide()};
const verPaso=()=>{const a=ARMADO[P.paso.armar];visibles=new Set([...(a.mesa||[]),...(a.base||[]),...a.mov.flatMap(m=>m[0])]);if(a.base===null)visibles=null;nuevas=new Set(a.mov.flatMap(m=>m[0]));if(modo!=='armar')poner('armar');else camara('armar');E.armar=0;M.armar=1;$('#slw').hidden=!a.mov.length};
P.oir=q=>{if(P.sec==='riesgos'){$('#pins').hidden=modo!=='entero'&&modo!=='riesgos'}
 if(q==='paso'||q==='sec'){if(P.sec==='huevo'){visibles=nuevas=null;P.pieza&&P.elegir(null);if(modo!=='abrir')poner('abrir');M.abrir=HUEVO[P.paso.huevo][2];$('#sl').value=M.abrir*100}
  else if(P.sec==='armar'){if(P.pieza)P.elegir(null);verPaso()}
  else if(P.sec==='etapas'){if(P.pieza)P.elegir(null);const v=ETAPAS[P.paso.etapas].ve;visibles=v?new Set(v):null;nuevas=null;if(modo!=='entero')poner('entero')}
  else if(P.sec==='caidas'){if(P.pieza)P.elegir(null);visibles=nuevas=null;E.caer=M.caer=0;poner('caida')}
  else if(P.sec==='arranque'){if(P.pieza)P.elegir(null);visibles=nuevas=null;E.ir=quieto?.5:0;M.ir=quieto?.5:1;poner('arranque')}
  else if(P.sec==='riesgos'){if(P.pieza)P.elegir(null);visibles=nuevas=null;poner('entero')}
  else if(q==='sec'&&(visibles||['armar','caida','arranque','abrir'].includes(modo)||!$('#pins').hidden)){visibles=nuevas=null;poner('entero');if(P.pieza){pintar();colocar();zoomPieza()}}}
 if(q==='riesgo'){const r=P.riesgo;$('#pins').classList.toggle('uno',!!r);if(r&&modo==='entero'){const a=new T.Vector3(...r.p);ir_(a.clone().multiplyScalar(.5),C.position.clone().sub(O.target).normalize(),VISTA.riesgos[6]/Math.min(1,C.aspect/1.25)**.9*.62)}else if(modo==='entero')camara('riesgos')}
 if(q==='pieza'){if(P.pieza){visibles=nuevas=null;if(!['entero','despiece','corte','abrir'].includes(modo))poner('entero');pintar();colocar();zoomPieza(tocada);tocada=null}else if(['entero','despiece','corte','abrir'].includes(modo)&&P.sec!=='huevo')camara(modo)}pintar()};let tocada=null;
$('#corrido').onclick=()=>{corrido=true;P.pasos('armar',0)};
$('#otra').onclick=()=>{if(modo==='caida'){E.caer=0;M.caer=1;libre=false}else{E.ir=0;M.ir=1}offP.set(0,0,0);camara(modo,true);pide()};
// tocar piezas
const ray=new T.Raycaster(),pt=new T.Vector2();let ini=null;
const cual=(e,solo)=>{const r=cv.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pt,C);const h=ray.intersectObjects((corte.visible?corte:entero).children.filter(o=>o.visible),false);return h.find(x=>x.object.material.opacity===1)||(solo?null:h[0])||null};
let dedos=0,rotulo=0;const PIN=()=>['inicio','piezas','compras'].includes(P.sec)&&modo!=='rodar';
const nombra=(id,x,y)=>{const g=$('#tag'),r=cv.getBoundingClientRect();g.hidden=!id;if(!id)return;g.textContent=PIEZAS.find(p=>p.id===id).t;const m=g.offsetWidth/2+6;g.style.left=Math.max(m,Math.min(r.width-m,x-r.left))+'px';g.style.top=Math.max(48,y-r.top)+'px'};
cv.addEventListener('pointerdown',e=>{movida=true;dedos++;ini=dedos===1?[e.clientX,e.clientY,performance.now()]:null;viaje=null;if(modo==='caida')libre=true});cv.addEventListener('wheel',()=>{movida=true;viaje=null;if(modo==='caida')libre=true},{passive:true});
cv.addEventListener('pointercancel',()=>{dedos=Math.max(0,dedos-1);ini=null});
// un toque elige y acerca la pieza; dos toques acercan ese punto exacto
let antes=null;
cv.addEventListener('pointerup',e=>{dedos=Math.max(0,dedos-1);const i=ini;ini=null;if(!i||dedos||modo==='caida'||e.button>0||Math.hypot(e.clientX-i[0],e.clientY-i[1])>8||performance.now()-i[2]>600)return;const ya=performance.now(),doble=antes&&ya-antes[2]<340&&Math.hypot(e.clientX-antes[0],e.clientY-antes[1])<26;
 if(doble){antes=null;const h=cual(e);if(h)ir_(h.point.clone(),C.position.clone().sub(O.target).normalize(),Math.max(O.minDistance+5,Math.min(150,C.position.distanceTo(h.point)*.5)));return}antes=[e.clientX,e.clientY,ya];
 const h=cual(e);if(!h){if(P.pieza)P.elegir(null);return}const id=h.object.userData.p;if(!id)return;if(!PIN()){nombra(id,e.clientX,e.clientY);clearTimeout(rotulo);rotulo=setTimeout(()=>nombra(null),2200);if(modo!=='arranque'&&modo!=='rodar'&&P.sec!=='riesgos')encuadra([h.object]);return}
 if(id===P.pieza)return;tocada=h.object;P.elegir(id)});
cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType!=='mouse'||modo==='caida')return;const id=cual(e)?.object.userData.p||null;if(id!==sobre){sobre=id;pintar()}nombra(id,e.clientX,e.clientY);cv.style.cursor=id?'pointer':'grab'});
cv.addEventListener('pointerleave',()=>{$('#tag').hidden=true;if(sobre){sobre=null;pintar()}});
let hechoR,listoRover=new Promise(r=>hechoR=r);let ped=0,ult=0,pausa=0;const pide=()=>{if(!ped)ped=requestAnimationFrame(cuadro)};
function cuadro(t){ped=0;const dt=Math.min(.05,(t-ult)/1000||.016);ult=t;let sigue=false;
 for(const c of['abrir','despiece','armar','caer','ir']){const d=M[c]-E[c];if(Math.abs(d)>.0005){const v=quieto&&c!=='caer'&&c!=='ir'?1:dt*(c==='abrir'?.42:c==='armar'?1/(1.9*Math.max(1,ARMADO[P.paso.armar].mov.length)):c==='caer'?(caso()?.tex?1/V.reloj(caso()).E:0):c==='ir'?40/((window.ARRANQUES?.[P.paso.arranque]?.n)||400):1.1);E[c]+=Math.sign(d)*Math.min(Math.abs(d),v);sigue=true}else E[c]=M[c]}
 if(modo==='rodar'&&!quieto){E.giro+=dt*3.1;suelo.off.y-=dt*3.1*73.5;sigue=true}else if(modo!=='rodar')E.giro=0;
 sigueRover();if(viaje){viaje.t=Math.min(1,viaje.t+dt/.8);const s=su(viaje.t),a=viaje.a.clone().add(offP);C.position.lerpVectors(viaje.p0,viaje.p.clone().sub(viaje.a).add(a),s);O.target.lerpVectors(viaje.a0,a,s);if(viaje.t===1)viaje=null;sigue=true}
 if(['armar','caida','arranque'].includes(modo)){const c={armar:'armar',caida:'caer',arranque:'ir'}[modo];if(document.activeElement!==$('#sl')||sigue)$('#sl').value=E[c]*100;if(modo==='armar'){const mv=ARMADO[P.paso.armar].mov;$('#slt').textContent=mv.length?`Paso ${P.paso.armar+1}: ${mv[Math.min(mv.length-1,Math.floor(E.armar*mv.length))][2]}`:'';if(corrido&&E.armar>=1){pausa+=dt;sigue=true;if(pausa>1.4){pausa=0;if(P.paso.armar<ARMADO.length-1)P.pasos('armar',P.paso.armar+1);else corrido=false}}else pausa=0}}
 colocar();$('.top').style.opacity=movida&&C.position.distanceTo(O.target)<360/Math.min(1,C.aspect/1.25)**.9?0:1;if(ahora){window.RES.mueve(ahora,sigue);camCaida(ahora)}if(modo==='arranque'){const i=mIr();if(i)$('#slt').textContent=P.rotulo(i.t,i.t0)}if(O.update())sigue=true;R.render(S,C);pines();if(sigue)pide()}
O.addEventListener('change',pide);
const ro=new ResizeObserver(()=>{const b=cv.parentElement;R.setSize(b.clientWidth,b.clientHeight,false);const a=C.aspect;if(C.view){sube=0;C.clearViewOffset()}C.aspect=b.clientWidth/b.clientHeight;C.updateProjectionMatrix();if(Math.abs(a-C.aspect)>.04&&!movida&&!P.pieza)camara(modo,true);pide()});ro.observe(cv.parentElement);
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(document.documentElement.classList.contains('lleno'))llenar(false);else if(P.pieza)P.elegir(null)});
// cámara de la caída: sola hasta que la persona la mueve; después solo acompaña al rover
const enA=new T.Vector3();let pin=null;
let sube=0;function camCaida(d){const q=V.mira(d,C.aspect);{const w=cv.clientWidth,h=cv.clientHeight,x=innerWidth<860&&d.cap===1?42:0;sube+=(x-sube)*(quieto?1:.12);if(Math.abs(x-sube)<.4)sube=x;if(sube)C.setViewOffset(w,h,0,sube,w,h);else if(C.view)C.clearViewOffset()/* en el celular sube la imagen para que la escala no tape el golpe */}if(!libre){O.target.copy(q.en);C.position.copy(q.en).add(q.de);if(Math.abs(C.fov-q.fov)>.01){C.fov=q.fov;C.updateProjectionMatrix()}}else{const dx=va.copy(q.en).sub(enA);O.target.add(dx);C.position.add(dx)}enA.copy(q.en);
 sol.target.position.copy(d.cen);sol.position.set(-260,-330,520).add(d.cen);sol.target.updateMatrixWorld();C.lookAt(O.target);C.updateMatrixWorld();
 const p=$('#aqui'),v=d.cap===1&&(d.mx>=22||window.RES.color===2&&d.mx>.2);p.hidden=!v||window.RES.color===1;if(v){vb.copy(d.pto).project(C);p.style.transform=`translate(${((vb.x+1)/2*cv.clientWidth).toFixed(1)}px,${((1-vb.y)/2*cv.clientHeight).toFixed(1)}px)`}}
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
bajar('rover.json',n=>{$('#carga').textContent=`Cargando el modelo… ${(n/1e6).toFixed(1).replace('.',',')} de 1,9 MB`}).then(L=>{meter(L,entero);hechoR();bajar('armado.json',()=>{}).then(A=>{meter(A,entero);mesaDe=null;pintar()}).catch(()=>{});$('#carga').hidden=true;P.oir('sec');pintar()}).catch(()=>{$('#carga').textContent='No se pudo cargar el modelo 3D. Recarga la página.'});
