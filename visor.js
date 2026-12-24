import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {crearSuelo} from './suelo.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=q=>document.querySelector(q),P=window.PANEL,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAT={tpu:["#242427",.62,0],petg_oscuro:["#3c4045",.42,0],petg_claro:["#e7e8e7",.38,0],petg_acento:["#479740",.4,0],petg_verde:["#0d3599",.4,0],blanco:["#f3f3f1",.5,0],blanco_o:["#3f4245",.5,0],negro:["#272729",.45,0],aluminio:["#d5d7d9",.36,1],zinc:["#cfd2d5",.3,1],foami:["#f9c4ce",.9,0],caucho:["#e70d35",.6,0],huevo:["#ddaf8e",.5,0],panal:["#fdd400",.5,0],panal2:["#edad00",.5,0],icopor:["#f7f7f6",.95,0],laton:["#edcb89",.3,1],metal:["#ced0d3",.34,1],celda:["#ce3038",.35,0],pcb_verde:["#27734b",.4,0],pcb_rojo:["#bc2727",.4,0],pcb_azul:["#2759a0",.4,0],pcb_azulc:["#3f7cda",.4,0],pcb_morado:["#733090",.4,0],negro_pcb:["#2c2c30",.4,0],vidrio:["#27273f",.08,0],ceramica:["#e1d4bc",.6,0],rojo:["#da3027",.35,0],cinta:["#d8cfae",.6,0],cable_r:["#cb2727",.5,0],cable_n:["#303030",.5,0],cable_a:["#e1bc27",.5,0]};
// grupos que se mueven juntos y hacia dónde se separan (mm)
const G={};const g=(n,v,l)=>l.forEach(k=>G[k]=[n,v]);
g('rueda_i',[-150,0,0],['rueda_izq','tapa_izq',...T_TAPA('izq')]);g('rueda_d',[150,0,0],['rueda_der','tapa_der',...T_TAPA('der')]);
g('buje_i',[-118,0,0],['buje_izq']);g('buje_d',[118,0,0],['buje_der']);g('aro_i',[-105,0,0],['aro_3','aro_4',...T_ARO('izq')]);g('aro_d',[105,0,0],['aro_1','aro_2',...T_ARO('der')]);
g('mod_i',[-88,0,0],['modulo_izq','motor_izq','pila_izq']);g('mod_d',[88,0,0],['modulo_der','motor_der','pila_der']);
g('mam_i',[-52,0,0],['mampara_izq',...CAM,...CTRL,...T_MAM('izq')]);g('mam_d',[52,0,0],['mampara_der',...GPS,...SENS,...T_MAM('der')]);g('pun_i',[-26,0,0],['panal_punta_izq']);g('pun_d',[26,0,0],['panal_punta_der']);
g('puerta',[0,-125,75],['puerta']);g('panpuerta',[0,-100,58],['panal_puerta']);g('manos',[0,-145,93],['perilla_0','perilla_1','t_perilla_0','t_perilla_1']);
g('capsup',[0,-95,-62],['cuna_sup']);g('capinf',[0,-60,-150],['cuna_inf']);g('huevo',[0,-78,-106],['huevo']);g('arg',[0,0,70],['platina','argolla','t_rad0_der','t_rad0_izq']);g('cola',[0,70,-50],[...lados('cola'),...lados('t_rad2','t_rad3')]);
g('var1',[0,95,-70],['varilla_1']);g('var2',[0,-30,-110],['varilla_2']);g('cinta',[0,0,120],['cinta_0','cinta_1']);g('cab',[0,80,20],CAB);g('int',[0,60,0],['interruptor_c','interruptor_t']);g('tfr',[0,-50,-20],lados('t_rad1'));
const PDE={};PIEZAS.forEach(p=>p.m.forEach(k=>PDE[k]=p.id));
const cv=$('#gl'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.7;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,10,6000);C.up.set(0,0,1);
const pm=new T.PMREMGenerator(R);const env=new RoomEnvironment();env.rotation.x=Math.PI/2;S.environment=pm.fromScene(env,.03).texture;S.environmentIntensity=.5;
const sol=new T.DirectionalLight('#fff4e0',2.6);sol.position.set(-260,-330,520);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-330,right:330,top:330,bottom:-330,near:50,far:1300});sol.shadow.bias=-.0006;sol.shadow.normalBias=.6;S.add(sol);
const som=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.ShadowMaterial({opacity:.24}));som.position.z=-73.2;som.receiveShadow=true;S.add(som);
// pasto para el modo Rodar
const tx=document.createElement('canvas');tx.width=tx.height=512;{const c=tx.getContext('2d');c.fillStyle='#5d8c3b';c.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const x=Math.random()*512,y=Math.random()*512,a=Math.random()*6.3,l=4+Math.random()*9;c.strokeStyle=['#4c7a2e','#79a84c','#3f6826','#8bb35a'][i%4];c.lineWidth=1.4;for(const ox of[0,-512,512])for(const oy of[0,-512,512]){if(x+ox<-15||x+ox>527||y+oy<-15||y+oy>527)continue;c.beginPath();c.moveTo(x+ox,y+oy);c.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);c.stroke()}}}
const tex=new T.CanvasTexture(tx);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(5,5);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
const suelo=crearSuelo(S,tex);suelo.gr.visible=false;S.add(sol.target);
const O=new OrbitControls(C,cv);O.enableDamping=!quieto;O.dampingFactor=.08;O.minDistance=180;O.maxDistance=1600;O.enablePan=false;
const TI=47*Math.PI/180,N=new T.Vector3(0,-Math.sin(TI),Math.cos(TI)),X1=new T.Vector3(1,0,0);
const entero=new T.Group(),corte=new T.Group();S.add(entero,corte);corte.visible=false;let hayCorte=null;const mallas=[];
// dibuja los huecos del relleno giroide sobre las caras del panal
function giroide(m){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vG;').replace('#include <color_fragment>','#include <color_fragment>\nvec3 q=vG*.72;float gy=abs(sin(q.x)*cos(q.y)+sin(q.y)*cos(q.z)+sin(q.z)*cos(q.x)),an=fwidth(gy);diffuseColor.rgb*=mix(1.,.34,smoothstep(.26-an,.26+an,gy));')}}
const b64=(s,Q)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Q(u.buffer)};
function meter(L,grupo){for(const d of L){const q=b64(d.p,Int16Array),v=new Float32Array(q.length);for(let i=0;i<q.length;i++)v[i]=q[i]/300;
 const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(v,3));e.setAttribute('normal',new T.BufferAttribute(b64(d.q,Int8Array),3,true));e.setIndex(new T.BufferAttribute(b64(d.i,d.w===2?Uint16Array:Uint32Array),1));
 const[c,r,m]=MAT[d.m]||MAT.negro,mat=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});if(d.n.startsWith('panal'))giroide(mat);const o=new T.Mesh(e,mat);o.name=d.n;o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData={p:PDE[d.n],g:G[d.n]||['fijo',[0,0,0]],corte:grupo===corte};grupo.add(o);mallas.push(o)}}
async function bajar(u,av){const r=await fetch(u);if(!r.ok)throw Error(u);const L=r.body.getReader(),t=[];let n=0;for(;;){const{done,value}=await L.read();if(done)break;t.push(value);n+=value.length;av(n)}return JSON.parse(await new Blob(t).text())}
// estado animado
const E={abrir:0,despiece:0,aplastar:0,giro:0,armar:0,caer:0,cuerpo:0},M={abrir:0,despiece:0,aplastar:0,armar:0,caer:0};let modo='entero',visibles=null,nuevas=null,sobre=null;
const su=a=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)},mt=(v)=>new T.Matrix4().makeTranslation(v.x,v.y,v.z),rx=a=>new T.Matrix4().makeRotationX(a),k=(v,s)=>v.clone().multiplyScalar(s);
function poses(t){const f=(a,b)=>su((t-a)/(b-a)),d=f(0,.12)*12*(1-f(.4,.5)),p=f(.1,.36),c=f(.34,.6),q=f(.62,.8),h=f(.8,1),l=f(.56,.64);
 const A=mt(k(N,80*p)).multiply(mt(new T.Vector3(0,-62*c,-86*c))).multiply(rx(-43*c*Math.PI/180)),K=mt(k(N,88*c)).multiply(rx(-TI*c)),m=(a,v)=>a.clone().multiply(mt(v));
 return{puerta:A,manos:m(A,k(N,d)),capinf:K,capsup:m(K,k(N,66*q)),huevo:m(K,k(N,34*h)),ba:m(K,new T.Vector3(-46*l,0,0)),bb:m(K,new T.Vector3(46*l,0,0))}}
const UNO=new T.Matrix4();let orig=null;
const DUR=[];let corrido=false,sinCola=false;
const DESDE=(v,n)=>v===0?[n.includes('_der')?75:-75,0,0]:v;
// tramo k de n: cada movimiento usa su parte de la barra y las piezas de un grupo salen una detrás de otra
function llega(paso,n){const mv=ARMADO[paso].mov;for(let k=0;k<mv.length;k++){const j=mv[k][0].indexOf(n);if(j<0)continue;const u=E.armar*mv.length-k,t=mv[k][3]?mv[k][0].length:1,a=t>1?j/t*.45:0,f=su((u-a)/(t>1?.5:.85));return{f,v:DESDE(mv[k][1],n),giro:mv[k][3]||0,k}}return null}
const caja=new T.Box3(),cen=new T.Vector3();
function mArmar(o){const s=llega(P.paso.armar,o.name);if(!s)return null;const r=1-s.f,m=mt(new T.Vector3(s.v[0]*r,s.v[1]*r,s.v[2]*r));
  if(s.giro&&r>0){o.geometry.boundingBox||o.geometry.computeBoundingBox();o.geometry.boundingBox.getCenter(cen);const eje=o.name.startsWith('perilla')?N:new T.Vector3(...s.v).normalize();m.multiply(mt(cen)).multiply(new T.Matrix4().makeRotationAxis(eje,s.giro*6.283*r)).multiply(mt(k(cen,-1)))}
  o.userData.f=s.f;return m}
// caída: el golpe sale cada 0,05 ms y el rebote cada 10 ms. t en ms
const dec=(b)=>b64(b,Int16Array),qa=new T.Quaternion(),qb=new T.Quaternion(),va=new T.Vector3(),vb=new T.Vector3(),U1=new T.Vector3(1,1,1);
const tramo=(d,t)=>{const n=d.length/7,i=Math.max(0,Math.min(n-1.001,(t-10)/10)),a=Math.floor(i),f=i-a,l=(k,v,q)=>{v.set(d[7*k]/2,d[7*k+1]/2,d[7*k+2]/2);q.set(d[7*k+3],d[7*k+4],d[7*k+5],d[7*k+6]).normalize()};l(a,va,qa);l(a+1,vb,qb);return new T.Matrix4().compose(va.lerp(vb,f),qa.slerp(qb,f),U1)};
const vuelo=()=>{const d=window.VUELOS?.[P.paso.caidas];if(d&&!d.S){d.S=dec(d.s);if(d.l){d.LL=dec(d.l);d.RR=dec(d.r)}}return d};
const tiempo=()=>window.RES?.t(E.caer)??-8;
function mCaer(){const c=window.CAIDAS?.[P.paso.caidas],d=vuelo();if(!c||!d)return null;const t=tiempo(),roto=window.RES.roto();let F,W=null;
 if(t>10){F=tramo(roto?d.RR:d.S,t);if(roto)W=tramo(d.LL,t).multiply(new T.Matrix4().makeTranslation(-88,0,0));else{const T1=d.S.length/7*10;F.elements[14]+=7.4*su((t-T1+900)/700)}}
 else{const i=Math.max(0,Math.min(c.q.length-1.001,t/c.dt)),a=Math.floor(i),f=i-a,q=c.q[a],q2=c.q[a+1],m=(u)=>u[a]*(1-f)+u[a+1]*f,R=q.map((x,j)=>x*(1-f)+q2[j]*f);F=new T.Matrix4().set(R[0],R[1],R[2],m(c.xy[0]),R[3],R[4],R[5],m(c.xy[1]),R[6],R[7],R[8],m(c.x)+(t<0?-t*31.32:0),0,0,0,1)}
 F.elements[14]-=73.4;if(W)W.elements[14]-=73.4;F.t=t;F.W=W;return F}
// la goma se aplasta contra el suelo: la llanta cede hacia su eje (hasta 8,1 mm) y la cola se dobla hacia arriba
const vl=new T.Vector3(),inv=new T.Matrix4();
function goma(o,F){const u=o.userData,a=o.geometry.attributes.position;if(!F){if(u.def){a.array.set(u.o);a.needsUpdate=true;u.def=false}return}
 u.o??=a.array.slice();const O=u.o,X=a.array,ll=o.name.startsWith('rueda'),m=F.elements;let hubo=false;if(!ll)inv.copy(F).invert();
 for(let i=0;i<O.length;i+=3){let x=O[i],y=O[i+1],z=O[i+2];const wz=m[2]*x+m[6]*y+m[10]*z+m[14]+73.4;if(wz<9){const wx=m[0]*x+m[4]*y+m[8]*z+m[12],wy=m[1]*x+m[5]*y+m[9]*z+m[13],g=suelo.alto(wx,wy)-wz;
   if(ll){const r=Math.hypot(y,z);if(r>40){const s=-(m[6]*y+m[10]*z)/r;const k=Math.min(8.1*(r-40)/33.5,s>.05?Math.max(0,g)/s:0);if(k>0){y*=1-k/r;z*=1-k/r;hubo=true}}}
   else if(g>-.5){vl.set(wx,wy,wz+Math.min(75,g+.5)-73.4).applyMatrix4(inv);x=vl.x;y=vl.y;z=vl.z;hubo=true}}
  X[i]=x;X[i+1]=y;X[i+2]=z}
 if(hubo||u.def)a.needsUpdate=true;u.def=hubo}
function colocar(){const Q=E.abrir>0.0005?poses(E.abrir):{};if(Q.puerta)Q.panpuerta=Q.puerta;const F=modo==='caida'?mCaer():null;if(modo==='caida'||modo==='rodar'){const e=F?.elements;suelo.mueve(F?window.CAIDAS[P.paso.caidas]:null,F?.t,e?e[12]:0,e?e[13]:0,zf)}for(const o of mallas){const[n,v]=o.userData.g;let m=(Q[n]||UNO).clone();
  if(n==='cinta'&&!o.userData.corte)o.visible=(!visibles||visibles.has(o.name))&&E.abrir<.02;
  if(modo==='armar'&&!o.userData.corte){const q=mArmar(o);if(q){m=q;o.visible=o.userData.f>.001}}
  if(modo==='rodar'&&sinCola){const rueda=/^(rueda|buje|tapa|t_tapa)/.test(o.name);o.visible=n!=='cola';if(!rueda)m.premultiply(rx(-E.cuerpo))}
  if(E.despiece>.0005)m.premultiply(new T.Matrix4().makeTranslation(v[0]*E.despiece,v[1]*E.despiece,v[2]*E.despiece));
  if(E.giro&&/^(rueda|buje|tapa|t_tapa)/.test(o.name))m.multiply(rx(E.giro));
  if(o.userData.corte&&['capsup','capinf','huevo'].includes(n))m.premultiply(new T.Matrix4().makeTranslation(0,0,-20*E.aplastar));
  if(F){const w=F.W&&/^(rueda_d|buje_d|aro_d)$/.test(n)?F.W:F;m.premultiply(w);if(/^(rueda|cola)_/.test(o.name))goma(o,F.t>-1?w:null)}else if(o.userData.def)goma(o,null);
  o.matrix.copy(m);o.matrixWorldNeedsUpdate=true;
  if(o.userData.corte&&o.name==='panal_cuerpo'){const a=o.geometry.attributes.position;orig??=a.array.slice();if(o.userData.d!==E.aplastar){o.userData.d=E.aplastar;for(let i=0;i<a.count;i++){const y=Math.abs(orig[3*i+1]),z=orig[3*i+2];if(z>=0||y>=40)continue;const zc=-Math.sqrt(Math.max(692-Math.min(y,26.2)**2,0)),zs=-Math.sqrt(Math.max(4058-y*y,0)),u=Math.min(1,Math.max(0,(z-zs)/Math.max(zc-zs,1))),w=y<26.2?1:(40-y)/13.8;a.array[3*i+2]=z-20*E.aplastar*u*w}a.needsUpdate=true}}}
 pintaEsf(F);const baja=E.despiece*150;som.position.z=-73.2-baja*1.05}
function pintar(){const ve=modo==='caida'&&window.RES?.ver&&eM;const fs=modo==='caida'?window.RES?.elegida():null,tr=ve||fs;suelo.mat.opacity=tr?.35:1;suelo.mat.depthWrite=!tr;suelo.hojas.visible=!tr;const sel=P.pieza;for(const o of mallas){const id=o.userData.p,m=o.material;let op=1;
  if(visibles)o.visible=visibles.has(o.name);else o.visible=true;
  if(!visibles&&sel&&id!==sel)op=.1;const ef=modo==='caida'&&window.RES?.ver&&eM&&!o.userData.corte;if(fs&&!o.userData.corte&&!ef&&!fs.m.includes(o.name))op=.1;if(ef){op=.1;if(o.name==='modulo_der'||P.paso.caidas===0&&o.name==='modulo_izq')o.visible=false} 
  if(m.transparent!==op<1){m.transparent=op<1;m.needsUpdate=true}m.opacity=op;m.depthWrite=op===1;o.castShadow=op===1;o.renderOrder=op<1?1:0;
  m.emissive.set(sobre===id&&op===1?'#1f3d1a':visibles&&nuevas?.has(o.name)?'#2a2300':'#000')}
 pide()}
// esfuerzos: el módulo se pinta con el mapa calculado, multiplicado por la fuerza de ese instante
const RP=[[.93,.93,.9],[.98,.78,.66],[.94,.45,.33],[.78,.12,.1],[.33,.02,.04]].map(c=>new T.Color(...c).convertSRGBToLinear()),TIR=[...Array(256).keys()].map(i=>{const x=i/255*4,a=Math.min(3,x|0);return RP[a].clone().lerp(RP[a+1],x-a)});
let eM=null,eCarga=null,eK='';
async function esfuerzo(){const Z=window.RES;if(Z.ver&&!eM){$('#carga').hidden=false;$('#carga').textContent='Cargando los esfuerzos…';eCarga??=bajar('esfuerzos.json',()=>{});try{const d=await eCarga,q=b64(d.p,Int16Array),x=new Float32Array(q.length);for(let i=0;i<q.length;i++)x[i]=q[i]/300;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(x,3));g.setIndex(new T.BufferAttribute(b64(d.i,Uint32Array),1));g.setAttribute('color',new T.BufferAttribute(new Float32Array(x.length),3));
   const mk=s=>{const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide,flatShading:true,transparent:true}));o.renderOrder=5;o.matrixAutoUpdate=false;o.userData.s=s;S.add(o);return o};eM={g,d:d.e.map(f=>f.map(e=>b64(e,Uint8Array))),o:[mk(1),mk(-1)]}}catch{eCarga=null;$('#carga').textContent='No se pudieron cargar los esfuerzos. Toca otra vez.';return}$('#carga').hidden=true}
 if(modo!=='caida'){poner('caida')}else{camara(Z.ver?'esfuerzo':'caida');pintar()}}
function pintaEsf(F){const Z=window.RES,on=modo==='caida'&&Z?.ver&&eM&&F;if(eM)eM.o.forEach((o,k)=>o.visible=!!on&&(k===0||P.paso.caidas===0));if(!on)return;
 const c=window.CAIDAS[P.paso.caidas],t=tiempo(),k=Math.max(0,Math.min(c.L.length-1,Math.round(t/c.dt))),f=t<0||t>10?0:c.L[k],K=P.paso.caidas+'|'+Z.mat+'|'+f;
 if(K!==eK){eK=K;const a=eM.d[P.paso.caidas][Z.mat],q=eM.g.attributes.color;for(let i=0;i<a.length;i++){const w=TIR[Math.min(255,a[i]*f)|0];q.array[3*i]=w.r;q.array[3*i+1]=w.g;q.array[3*i+2]=w.b}q.needsUpdate=true}
 for(const o of eM.o){o.matrix.copy(F);if(o.userData.s<0)o.matrix.multiply(new T.Matrix4().makeScale(-1,1,1));o.matrixWorldNeedsUpdate=true}}
const VISTA={esfuerzo:[4.6,-3.4,1.3,20,0,-42,600],entero:[-3.3,-4.6,1.9,0,0,2,455],abrir:[-3.0,-5.0,2.5,0,-40,12,620],despiece:[-3.0,-6.4,2.4,0,-30,-35,930],corte:[.5,-7,1.3,0,0,0,455],rodar:[-3.6,-3.8,1.7,0,0,-6,560],caida:[-1.7,-5,1.9,0,0,6,720]};
let viaje=null;
function camara(n,ya){const v=Array.isArray(n)?n:n==='armar'?ARMADO[P.paso.armar].cam:VISTA[n],d=new T.Vector3(v[0],v[1],v[2]).normalize(),as=Math.min(1,C.aspect/1.25),a=new T.Vector3(v[3],v[4],v[5]),p=a.clone().add(d.multiplyScalar(v[6]/as**.9));if(C.aspect<1.1&&(n==='caida'||n==='esfuerzo')){a.z-=34;p.z-=34}if(ya||quieto){offP.set(0,0,0);zp=1;viaje=null;C.position.copy(p);O.target.copy(a);O.update();pide();return}viaje={p0:C.position.clone(),a0:O.target.clone(),p,a,t:0};pide()}
async function poner(m){modo=m;offP.set(0,0,0);zp=1;zf=1;document.querySelector('.stage').classList.toggle('cielo',m==='caida'||m==='rodar');O.maxPolarAngle=m==='caida'||m==='rodar'?1.52:Math.PI;document.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
 M.abrir=m==='abrir'?1:0;M.despiece=m==='despiece'?1:0;M.aplastar=0;if(m!=='armar')corrido=false;if(m!=='rodar')sinCola=false;suelo.gr.visible=m==='rodar'||m==='caida';som.visible=!suelo.gr.visible&&m!=='armar';$('#otra').hidden=m!=='caida';$('#pins').hidden=m!=='caida';
 const s=$('#slw'),t={abrir:'Abrir',despiece:'Separar las piezas',corte:'Golpe: aplastar el panal',armar:'Armado',caida:'Caída en cámara lenta'}[m];s.hidden=!t;$('#slt').textContent=t||'';$('#sl').value=['corte','armar','caida'].includes(m)?0:100;
 if(m==='corte'&&!hayCorte){$('#carga').hidden=false;$('#carga').textContent='Cargando el corte…';hayCorte=bajar('corte.json',()=>{}).then(L=>meter(L,corte));try{await hayCorte}catch{hayCorte=null;$('#carga').textContent='No se pudo cargar el corte. Toca Corte otra vez.';return}$('#carga').hidden=true;if(modo!=='corte')return}
 corte.visible=m==='corte';entero.visible=!corte.visible;camara(m==='caida'&&window.RES?.ver&&eM?'esfuerzo':m);pintar()}
document.querySelector('.modes').onclick=e=>{const b=e.target.closest('button');if(b){visibles=nuevas=null;poner(b.dataset.m)}};
$('#sl').oninput=e=>{const v=e.target.value/100,c={abrir:'abrir',despiece:'despiece',corte:'aplastar',armar:'armar',caida:'caer'}[modo];if(!c)return;corrido=false;M[c]=E[c]=v;pide()};
const verPaso=()=>{const a=ARMADO[P.paso.armar];visibles=new Set([...a.base,...a.mov.flatMap(m=>m[0])]);nuevas=new Set(a.mov.flatMap(m=>m[0]));if(modo!=='armar')poner('armar');else camara('armar');E.armar=0;M.armar=1;$('#slw').hidden=!a.mov.length};
P.oir=q=>{if(q==='paso'||q==='sec'){if(P.sec==='huevo'){visibles=nuevas=null;P.pieza&&P.elegir(null);if(modo!=='abrir')poner('abrir');M.abrir=HUEVO[P.paso.huevo][2];$('#sl').value=M.abrir*100}
  else if(P.sec==='armar'){if(P.pieza)P.elegir(null);verPaso()}
  else if(P.sec==='etapas'){if(P.pieza)P.elegir(null);const v=ETAPAS[P.paso.etapas].ve;visibles=v?new Set(v):null;nuevas=null;if(modo!=='entero')poner('entero')}
  else if(P.sec==='caidas'){if(P.pieza)P.elegir(null);visibles=nuevas=null;if(q==='paso'||modo!=='caida')poner('caida');{const e=quieto?window.RES?.e(window.CAIDAS?.[P.paso.caidas]?.tm[1]??0)??0:0;E.caer=e;M.caer=quieto?e:1}}
  else if(q==='sec'&&(visibles||modo==='armar'||modo==='caida')){visibles=nuevas=null;poner('entero')}}
 if(q==='pieza'&&P.pieza)visibles=nuevas=null;pintar()};
$('#corrido').onclick=()=>{corrido=true;P.pasos('armar',0)};
const cola=s=>{poner('rodar');sinCola=s;$('#sincola').classList.toggle('sig',s);$('#concola').classList.toggle('sig',!s);pintar()};$('#concola').onclick=()=>cola(false);$('#sincola').onclick=()=>cola(true);
// tocar piezas
const ray=new T.Raycaster(),pt=new T.Vector2();let ini=null;
const cual=e=>{const r=cv.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pt,C);const h=ray.intersectObjects((modo==='corte'?corte:entero).children.filter(o=>o.visible&&(o.material.opacity===1||P.pieza)),false);return h[0]?.object.userData.p||null};
cv.addEventListener('pointerdown',e=>{ini=[e.clientX,e.clientY];viaje=null});
cv.addEventListener('pointerup',e=>{if(ini&&Math.hypot(e.clientX-ini[0],e.clientY-ini[1])<6){const id=cual(e);if(id)P.elegir(id===P.pieza?null:id)}ini=null});
cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType!=='mouse')return;const id=cual(e);if(id!==sobre){sobre=id;pintar()}const g=$('#tag');g.hidden=!id;if(id){const r=cv.getBoundingClientRect();g.textContent=PIEZAS.find(p=>p.id===id).t;g.style.left=e.clientX-r.left+'px';g.style.top=e.clientY-r.top+'px'}cv.style.cursor=id?'pointer':'grab'});
cv.addEventListener('pointerleave',()=>{$('#tag').hidden=true;if(sobre){sobre=null;pintar()}});
let ped=0,ult=0,pausa=0;const pide=()=>{if(!ped)ped=requestAnimationFrame(cuadro)};
function cuadro(t){ped=0;const dt=Math.min(.05,(t-ult)/1000||.016);ult=t;let sigue=false;
 for(const c of['abrir','despiece','aplastar','armar','caer']){const d=M[c]-E[c];if(Math.abs(d)>.0005){const v=quieto&&c!=='caer'?1:dt*(c==='abrir'?.42:c==='armar'?1/(1.9*Math.max(1,ARMADO[P.paso.armar].mov.length)):c==='caer'?1/(window.RES?.total()||14):1.1);E[c]+=Math.sign(d)*Math.min(Math.abs(d),v);sigue=true}else E[c]=M[c]}
 if(modo==='rodar'&&!quieto){if(sinCola){E.cuerpo+=dt*3;E.giro+=dt*.25;suelo.off.y-=dt*.25*73}else{E.giro+=dt*3.2;suelo.off.y-=dt*3.2*73}sigue=true}else if(modo!=='rodar')E.giro=0;
 sigueRover();if(viaje){viaje.t=Math.min(1,viaje.t+dt/.8);const s=su(viaje.t),a=viaje.a.clone().add(offP);C.position.lerpVectors(viaje.p0,viaje.p.clone().sub(viaje.a).multiplyScalar(zp).add(a),s);O.target.lerpVectors(viaje.a0,a,s);if(viaje.t===1)viaje=null;sigue=true}
 if(modo==='armar'||modo==='caida'){const c=modo==='armar'?'armar':'caer';if(document.activeElement!==$('#sl')||sigue)$('#sl').value=E[c]*100;if(modo==='armar'){const mv=ARMADO[P.paso.armar].mov;$('#slt').textContent=mv.length?`Paso ${P.paso.armar+1}: ${mv[Math.min(mv.length-1,Math.floor(E.armar*mv.length))][2]}`:'';if(corrido&&E.armar>=1){pausa+=dt;sigue=true;if(pausa>1.4){pausa=0;if(P.paso.armar<ARMADO.length-1)P.pasos('armar',P.paso.armar+1);else corrido=false}}else pausa=0}}
 colocar();if(modo==='caida'&&window.CAIDAS){const c=window.CAIDAS[P.paso.caidas];window.RES?.mueve(tiempo());$('#slt').textContent=window.RES?.rotulo()||''}if(O.update())sigue=true;R.render(S,C);pines();if(sigue)pide()}
O.addEventListener('change',pide);
const ro=new ResizeObserver(()=>{const b=cv.parentElement;R.setSize(b.clientWidth,b.clientHeight,false);const a=C.aspect;C.aspect=b.clientWidth/b.clientHeight;C.updateProjectionMatrix();if(Math.abs(a-C.aspect)>.15)camara(modo,true);pide()});ro.observe(cv.parentElement);
addEventListener('keydown',e=>{if(e.key==='Escape'&&P.pieza)P.elegir(null)});
// la cámara acompaña al rover cuando rebota
const offP=new T.Vector3(),offN=new T.Vector3(),dd=new T.Vector3();let zp=1,zf=1;
function sigueRover(){if(modo!=='caida')return;const F=mCaer(),c=window.CAIDAS?.[P.paso.caidas];if(!F||!c)return;const e=F.elements,t=F.t,Tf=window.RES.fin();offN.set(t<0?0:e[12],t<0?0:e[13],t<0?0:Math.max(0,e[14]+73.4-c.x[0]));zf=1+.9*su((t-12)/260)*(1-.75*su((t-Tf+1100)/900));
 if(!viaje){dd.copy(C.position).sub(O.target).multiplyScalar(zf/zp);O.target.add(offN).sub(offP);C.position.copy(O.target).add(dd)}offP.copy(offN);zp=zf;sol.target.position.copy(offP);sol.position.set(-260,-330,520).add(offP)}
// números sobre los puntos que pueden fallar
const pp=new T.Vector3();
function pines(){const caja=$('#pins');if(modo!=='caida'||caja.hidden)return;const L=window.RES?.lista,F=mCaer();if(!L||!F)return;const w=cv.clientWidth,h=cv.clientHeight,B=caja.children,Q=[];
 for(const f of L){pp.set(...f.p).applyMatrix4(f.rueda&&F.W?F.W:F).project(C);Q.push([(pp.x+1)/2*w,(1-pp.y)/2*h])}
 for(let k=0;k<12;k++)for(let i=0;i<Q.length;i++)for(let j=0;j<i;j++){let dx=Q[i][0]-Q[j][0],dy=Q[i][1]-Q[j][1],d=Math.hypot(dx,dy);if(d<31){if(d<.1){dx=1;d=1}const m=(31-d)/2/d;Q[i][0]+=dx*m;Q[i][1]+=dy*m;Q[j][0]-=dx*m;Q[j][1]-=dy*m}}
 Q.forEach((q,i)=>{const b=B[i];if(!b)return;b.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`;b.classList.toggle('ya',F.t>=(L[i].seg?window.RES.segundo():L[i].t))})}
window.VISOR={mCaer,pintar,camara,suelo,esfuerzo,E,M,poner,pide,R,S,C,cuadro};
camara('entero',true);
bajar('rover.json',n=>{$('#carga').textContent=`Cargando el modelo… ${(n/1e6).toFixed(1).replace('.',',')} de 1,7 MB`}).then(L=>{meter(L,entero);$('#carga').hidden=true;P.oir('sec');pintar()}).catch(()=>{$('#carga').textContent='No se pudo cargar el modelo 3D. Recarga la página.'});
