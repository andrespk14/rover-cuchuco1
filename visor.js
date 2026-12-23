import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=q=>document.querySelector(q),P=window.PANEL,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAT={tpu:["#242427",.62,0],petg_oscuro:["#3c4045",.42,0],petg_claro:["#e7e8e7",.38,0],petg_acento:["#479740",.4,0],petg_verde:["#0d3599",.4,0],blanco:["#f3f3f1",.5,0],blanco_o:["#3f4245",.5,0],negro:["#272729",.45,0],aluminio:["#d5d7d9",.36,1],zinc:["#cfd2d5",.3,1],foami:["#f9c4ce",.9,0],caucho:["#e70d35",.6,0],huevo:["#ddaf8e",.5,0],panal:["#fdd400",.5,0],panal2:["#edad00",.5,0],icopor:["#f7f7f6",.95,0],laton:["#edcb89",.3,1],metal:["#ced0d3",.34,1],celda:["#ce3038",.35,0],pcb_verde:["#27734b",.4,0],pcb_rojo:["#bc2727",.4,0],pcb_azul:["#2759a0",.4,0],pcb_azulc:["#3f7cda",.4,0],pcb_morado:["#733090",.4,0],negro_pcb:["#2c2c30",.4,0],vidrio:["#27273f",.08,0],ceramica:["#e1d4bc",.6,0],rojo:["#da3027",.35,0],cable_r:["#cb2727",.5,0],cable_n:["#303030",.5,0],cable_a:["#e1bc27",.5,0]};
// grupos que se mueven juntos y hacia dónde se separan (mm)
const G={};const g=(n,v,l)=>l.forEach(k=>G[k]=[n,v]);
g('rueda_i',[-150,0,0],['rueda_izq','buje_izq']);g('rueda_d',[150,0,0],['rueda_der','buje_der']);
g('mod_i',[-80,0,0],['modulo_izq','motor_izq_laton','motor_izq_metal','motor_izq_negro','celda_izq','polo_izq','lm2596','lm_cap','lm_bob','lm_pot']);
g('mod_d',[80,0,0],['modulo_der','motor_der_laton','motor_der_metal','motor_der_negro','celda_der','polo_der','tarjeta','tb6612','mpu','chips','pines']);
g('puerta',[0,-125,75],['puerta','letras','panal_puerta']);g('manos',[0,-145,93],['mano_0','mano_1']);
g('capsup',[0,-95,-62],['capsula_sup','forro_sup']);g('capinf',[0,-60,-150],['capsula_inf','forro_inf']);g('huevo',[0,-78,-106],['huevo']);
g('ba',[-50,-60,-120],['banda_a']);g('bb',[50,-60,-120],['banda_b']);g('arg',[0,0,70],['platina','torn_platina','argolla']);g('cola',[0,55,-35],['cola','punta_cola']);
const PDE={};PIEZAS.forEach(p=>p.m.forEach(k=>PDE[k]=p.id));
const cv=$('#gl'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.7;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,10,6000);C.up.set(0,0,1);
const pm=new T.PMREMGenerator(R);const env=new RoomEnvironment();env.rotation.x=Math.PI/2;S.environment=pm.fromScene(env,.03).texture;S.environmentIntensity=.5;
const sol=new T.DirectionalLight('#fff4e0',2.6);sol.position.set(-260,-330,520);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-330,right:330,top:330,bottom:-330,near:50,far:1300});sol.shadow.bias=-.0006;sol.shadow.normalBias=.6;S.add(sol);
const som=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.ShadowMaterial({opacity:.24}));som.position.z=-73.2;som.receiveShadow=true;S.add(som);
// pasto para el modo Rodar
const tx=document.createElement('canvas');tx.width=tx.height=512;{const c=tx.getContext('2d');c.fillStyle='#5d8c3b';c.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const x=Math.random()*512,y=Math.random()*512,a=Math.random()*6.3,l=4+Math.random()*9;c.strokeStyle=['#4c7a2e','#79a84c','#3f6826','#8bb35a'][i%4];c.lineWidth=1.4;for(const ox of[0,-512,512])for(const oy of[0,-512,512]){if(x+ox<-15||x+ox>527||y+oy<-15||y+oy>527)continue;c.beginPath();c.moveTo(x+ox,y+oy);c.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);c.stroke()}}}
const tex=new T.CanvasTexture(tx);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(5,5);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
const pasto=new T.Mesh(new T.CircleGeometry(520,96),new T.MeshStandardMaterial({map:tex,roughness:1}));pasto.position.z=-73.4;pasto.receiveShadow=true;pasto.visible=false;S.add(pasto);
const O=new OrbitControls(C,cv);O.enableDamping=!quieto;O.dampingFactor=.08;O.minDistance=180;O.maxDistance=1600;O.enablePan=false;
const TI=47*Math.PI/180,N=new T.Vector3(0,-Math.sin(TI),Math.cos(TI)),X1=new T.Vector3(1,0,0);
const entero=new T.Group(),corte=new T.Group();S.add(entero,corte);corte.visible=false;let hayCorte=null;const mallas=[];
const b64=(s,Q)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Q(u.buffer)};
function meter(L,grupo){for(const d of L){const q=b64(d.p,Int16Array),v=new Float32Array(q.length);for(let i=0;i<q.length;i++)v[i]=q[i]/300;
 const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(v,3));e.setAttribute('normal',new T.BufferAttribute(b64(d.q,Int8Array),3,true));e.setIndex(new T.BufferAttribute(b64(d.i,d.w===2?Uint16Array:Uint32Array),1));
 const[c,r,m]=MAT[d.m]||MAT.negro,o=new T.Mesh(e,new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}));o.name=d.n;o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData={p:PDE[d.n],g:G[d.n]||['fijo',[0,0,0]],corte:grupo===corte};grupo.add(o);mallas.push(o)}}
async function bajar(u,av){const r=await fetch(u);if(!r.ok)throw Error(u);const L=r.body.getReader(),t=[];let n=0;for(;;){const{done,value}=await L.read();if(done)break;t.push(value);n+=value.length;av(n)}return JSON.parse(await new Blob(t).text())}
// estado animado
const E={abrir:0,despiece:0,aplastar:0,giro:0},M={abrir:0,despiece:0,aplastar:0};let modo='entero',visibles=null,nuevas=null,sobre=null;
const su=a=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)},mt=(v)=>new T.Matrix4().makeTranslation(v.x,v.y,v.z),rx=a=>new T.Matrix4().makeRotationX(a),k=(v,s)=>v.clone().multiplyScalar(s);
function poses(t){const f=(a,b)=>su((t-a)/(b-a)),d=f(0,.12)*12*(1-f(.4,.5)),p=f(.1,.36),c=f(.34,.6),q=f(.62,.8),h=f(.8,1),l=f(.56,.64);
 const A=mt(k(N,80*p)).multiply(mt(new T.Vector3(0,-62*c,-86*c))).multiply(rx(-43*c*Math.PI/180)),K=mt(k(N,88*c)).multiply(rx(-TI*c)),m=(a,v)=>a.clone().multiply(mt(v));
 return{puerta:A,manos:m(A,k(N,d)),capinf:K,capsup:m(K,k(N,66*q)),huevo:m(K,k(N,34*h)),ba:m(K,new T.Vector3(-46*l,0,0)),bb:m(K,new T.Vector3(46*l,0,0))}}
const UNO=new T.Matrix4();let orig=null;
function colocar(){const Q=E.abrir>0.0005?poses(E.abrir):{};for(const o of mallas){const[n,v]=o.userData.g;let m=(Q[n]||UNO).clone();
  if(E.despiece>.0005)m.premultiply(new T.Matrix4().makeTranslation(v[0]*E.despiece,v[1]*E.despiece,v[2]*E.despiece));
  if(E.giro&&(n==='rueda_i'||n==='rueda_d'))m.multiply(rx(E.giro));
  if(o.userData.corte&&['capsup','capinf','huevo','ba','bb'].includes(n))m.premultiply(new T.Matrix4().makeTranslation(0,0,-20*E.aplastar));
  o.matrix.copy(m);o.matrixWorldNeedsUpdate=true;
  if(o.userData.corte&&o.name==='panal_cuerpo'){const a=o.geometry.attributes.position;orig??=a.array.slice();if(o.userData.d!==E.aplastar){o.userData.d=E.aplastar;for(let i=0;i<a.count;i++){const y=Math.abs(orig[3*i+1]),z=orig[3*i+2];if(z>=0||y>=40)continue;const zc=-Math.sqrt(Math.max(818-Math.min(y,28.5)**2,0)),zs=-Math.sqrt(Math.max(4096-y*y,0)),u=Math.min(1,Math.max(0,(z-zs)/Math.max(zc-zs,1))),w=y<28.5?1:(40-y)/11.5;a.array[3*i+2]=z-20*E.aplastar*u*w}a.needsUpdate=true}}}
 const baja=E.despiece*150;som.position.z=-73.2-baja*1.05}
function pintar(){const sel=P.pieza;for(const o of mallas){const id=o.userData.p,m=o.material;let op=1;
  if(visibles)o.visible=visibles.has(id);else o.visible=true;
  if(!visibles&&sel&&id!==sel)op=.1; if(visibles&&nuevas&&nuevas.size&&!nuevas.has(id))op=1;
  if(m.transparent!==op<1){m.transparent=op<1;m.needsUpdate=true}m.opacity=op;m.depthWrite=op===1;o.castShadow=op===1;o.renderOrder=op<1?1:0;
  m.emissive.set(sobre===id&&op===1?'#1f3d1a':visibles&&nuevas?.has(id)?'#2a2300':'#000')}
 pide()}
const VISTA={entero:[-3.3,-4.6,1.9,0,0,2,455],abrir:[-3.0,-5.0,2.5,0,-40,12,620],despiece:[-3.0,-6.4,2.4,0,-30,-35,930],corte:[.5,-7,1.3,0,0,0,455],rodar:[-3.6,-3.8,1.7,0,0,-6,560]};
let viaje=null;
function camara(n,ya){const v=VISTA[n],d=new T.Vector3(v[0],v[1],v[2]).normalize(),as=Math.min(1,C.aspect/1.25),a=new T.Vector3(v[3],v[4],v[5]),p=a.clone().add(d.multiplyScalar(v[6]/as**.9));if(ya||quieto){C.position.copy(p);O.target.copy(a);O.update();pide();return}viaje={p0:C.position.clone(),a0:O.target.clone(),p,a,t:0};pide()}
async function poner(m){modo=m;document.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
 M.abrir=m==='abrir'?1:0;M.despiece=m==='despiece'?1:0;M.aplastar=0;pasto.visible=m==='rodar';som.visible=m!=='rodar';
 const s=$('#slw'),t={abrir:'Abrir',despiece:'Separar las piezas',corte:'Golpe: aplastar el panal'}[m];s.hidden=!t;$('#slt').textContent=t||'';$('#sl').value=m==='corte'?0:100;
 if(m==='corte'&&!hayCorte){$('#carga').hidden=false;$('#carga').textContent='Cargando el corte…';hayCorte=bajar('corte.json',()=>{}).then(L=>meter(L,corte));try{await hayCorte}catch{hayCorte=null;$('#carga').textContent='No se pudo cargar el corte. Toca Corte otra vez.';return}$('#carga').hidden=true;if(modo!=='corte')return}
 corte.visible=m==='corte';entero.visible=!corte.visible;camara(m);pintar()}
document.querySelector('.modes').onclick=e=>{const b=e.target.closest('button');if(b){visibles=nuevas=null;poner(b.dataset.m)}};
$('#sl').oninput=e=>{const v=e.target.value/100,c={abrir:'abrir',despiece:'despiece',corte:'aplastar'}[modo];M[c]=E[c]=v;pide()};
P.oir=q=>{if(q==='paso'||q==='sec'){if(P.sec==='huevo'){visibles=nuevas=null;P.pieza&&P.elegir(null);if(modo!=='abrir')poner('abrir');M.abrir=HUEVO[P.paso.huevo][2];$('#sl').value=M.abrir*100}
  else if(P.sec==='construir'){const i=P.paso.construir;if(P.pieza)P.elegir(null);if(modo!=='entero')poner('entero');
   if(i<2){visibles=new Set(CONSTRUIR[i][2]);nuevas=null;if(i===1&&modo!=='despiece')poner('despiece')}else{visibles=new Set(CONSTRUIR.slice(2,i+1).flatMap(c=>c[2]));nuevas=new Set(CONSTRUIR[i][2])}}
  else if(q==='sec'&&visibles){visibles=nuevas=null;poner('entero')}}
 if(q==='pieza'&&P.pieza)visibles=nuevas=null;pintar()};
// tocar piezas
const ray=new T.Raycaster(),pt=new T.Vector2();let ini=null;
const cual=e=>{const r=cv.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pt,C);const h=ray.intersectObjects((modo==='corte'?corte:entero).children.filter(o=>o.visible&&o.material.opacity===1||P.pieza),false);return h[0]?.object.userData.p||null};
cv.addEventListener('pointerdown',e=>{ini=[e.clientX,e.clientY];viaje=null});
cv.addEventListener('pointerup',e=>{if(ini&&Math.hypot(e.clientX-ini[0],e.clientY-ini[1])<6){const id=cual(e);if(id)P.elegir(id===P.pieza?null:id)}ini=null});
cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType!=='mouse')return;const id=cual(e);if(id!==sobre){sobre=id;pintar()}const g=$('#tag');g.hidden=!id;if(id){const r=cv.getBoundingClientRect();g.textContent=PIEZAS.find(p=>p.id===id).t;g.style.left=e.clientX-r.left+'px';g.style.top=e.clientY-r.top+'px'}cv.style.cursor=id?'pointer':'grab'});
cv.addEventListener('pointerleave',()=>{$('#tag').hidden=true;if(sobre){sobre=null;pintar()}});
let ped=0,ult=0;const pide=()=>{if(!ped)ped=requestAnimationFrame(cuadro)};
function cuadro(t){ped=0;const dt=Math.min(.05,(t-ult)/1000||.016);ult=t;let sigue=false;
 for(const c of['abrir','despiece','aplastar']){const d=M[c]-E[c];if(Math.abs(d)>.0005){const v=quieto?1:dt*(c==='abrir'?.42:1.1);E[c]+=Math.sign(d)*Math.min(Math.abs(d),v);sigue=true}else E[c]=M[c]}
 if(modo==='rodar'&&!quieto){E.giro+=dt*3.2;tex.offset.y-=dt*3.2*73/1040*5;sigue=true}else if(modo!=='rodar')E.giro=0;
 if(viaje){viaje.t=Math.min(1,viaje.t+dt/.8);const s=su(viaje.t);C.position.lerpVectors(viaje.p0,viaje.p,s);O.target.lerpVectors(viaje.a0,viaje.a,s);if(viaje.t===1)viaje=null;sigue=true}
 colocar();if(O.update())sigue=true;R.render(S,C);if(sigue)pide()}
O.addEventListener('change',pide);
const ro=new ResizeObserver(()=>{const b=cv.parentElement;R.setSize(b.clientWidth,b.clientHeight,false);const a=C.aspect;C.aspect=b.clientWidth/b.clientHeight;C.updateProjectionMatrix();if(Math.abs(a-C.aspect)>.15)camara(modo,true);pide()});ro.observe(cv.parentElement);
addEventListener('keydown',e=>{if(e.key==='Escape'&&P.pieza)P.elegir(null)});
window.VISOR={E,M,poner,pide,R,S,C,cuadro};
camara('entero',true);
bajar('rover.json',n=>{$('#carga').textContent=`Cargando el modelo… ${(n/1e6).toFixed(1).replace('.',',')} de 4,4 MB`}).then(L=>{meter(L,entero);$('#carga').hidden=true;P.oir('sec');pintar()}).catch(()=>{$('#carga').textContent='No se pudo cargar el modelo 3D. Recarga la página.'});
