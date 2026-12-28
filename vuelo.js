// La caída completa: lo sueltan a 50 m, pega en cámara lenta, rebota y arranca. Se ve como resultado de cálculo: piso liso, colores por valor y cuadrícula.
// El golpe viene de un cálculo de choque (golpes/*.gz) y el rebote de una simulación de física (golpes.json).
import * as T from 'three';
// Cae con aire: de punta es lo más rápido que puede ir (velocidad límite 63 m/s), y llega a 29,5 m/s
const G=9.81,H0=50,VL=Math.sqrt(3976),TC=VL/G*Math.acosh(Math.exp(G*H0/VL**2)),baja=t=>VL*VL/G*Math.log(Math.cosh(G*t/VL)),rapidez=t=>VL*Math.tanh(G*t/VL),Z0=-73.4,ESPERA=1.1,GOLPE_S=8,mezcla=(a,b,f)=>a+(b-a)*f,suave=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const b64i=(s,Q)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Q(u.buffer)};
const GR=['rueda_d','rueda_i','cuerpo','aro'],EJE=/^(cubo|espuma|tapon|bulto|llanta|tapa_clic|disco_clic|leva|t_clic)_/,CUNA=/^(cascara|huevo)/,ARO=/^(aro_fijo|base_arg|bloque|argolla|lengua|gps|brida|t_gozne|tuerca_gozne|tuerca_argolla|tapa_interruptor|cola)/;
export const grupoDe=n=>CUNA.test(n)?'':EJE.test(n)?(n.includes('_der')?'rueda_d':'rueda_i'):ARO.test(n)?'aro':'cuerpo';
const U={};for(const g of GR)U[g]={uA:{value:null},uK:{value:new T.Vector4(0,0,0,0)},uL0:{value:new T.Vector3()},uL1:{value:new T.Vector3()},uN:{value:new T.Vector4()},uAm:{value:1}};
// resultado que se pinta: 0 nada, 1 espuma aplastada, 2 nailon estirado. uTope: valor de arriba de la escala, en la unidad de los datos
const uEsf={value:0},uTope={value:1};
export const BANDAS=['#2b46c8','#2f7fe0','#27b3dc','#2cc9a4','#4cc24a','#a5d432','#f3d926','#f5a11f','#e5541d','#a3121f'];
const vec=h=>`vec3(${[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3)).join()})`;
const BANDA=`vec3 banda(float x){int i=int(clamp(floor(x*10.),0.,9.));${BANDAS.map((h,i)=>`if(i==${i})return ${vec(h)};`).join('')}return vec3(1.);}`;
// cada pieza se dobla según el campo calculado: textura 3D con un bloque por instante
export function doblable(m,n,color){if(color===1&&!/^(tubo|modulo)/.test(n))color=0;/* del nailon solo se calcularon el tubo y los módulos */const g=grupoDe(n),cola=n==='cola',cau=n.startsWith('llanta'),ant=m.onBeforeCompile;if(!g)return;
 m.onBeforeCompile=s=>{ant?.call(m,s);Object.assign(s.uniforms,U[g],{uEsf});if(cola)Object.assign(s.uniforms,sueloU);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform highp sampler3D uA;uniform vec4 uK,uN;uniform vec3 uL0,uL1;uniform float uAm;varying float vE;varying vec3 vR;${cola?'uniform sampler2D uH;':''}
vec4 lee(vec3 p,float k){vec3 c=clamp((p-uL0)/(uL1-uL0),0.,1.)*(uN.xyz-1.);return texture(uA,vec3((c.xy+.5)/uN.xy,(k*uN.z+c.z+.5)/(uN.z*uN.w)));}`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
vE=0.;vR=position;if(uK.w>.5){vec4 d=mix(lee(position,uK.x),lee(position,uK.y),uK.z);transformed+=d.xyz*uAm;vE=d.w;
${cola?`vec4 mu=modelMatrix*vec4(transformed,1.);vec2 ij=(mu.xy+240.)/480.;float h=${Z0.toFixed(1)}+(ij.x>0.&&ij.y>0.&&ij.x<1.&&ij.y<1.?texture(uH,vec2(ij.x,1.-ij.y)).r:0.);if(mu.z<h+7.)mu.z=h+7.*exp((mu.z-h-7.)/14.);transformed=(inverse(modelMatrix)*mu).xyz;`:''}}`);
  if(!m.isMeshDepthMaterial){Object.assign(s.uniforms,{uTope});s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vE;varying vec3 vR;uniform float uEsf,uTope;uniform highp vec4 uN;uniform highp vec3 uL0,uL1;${BANDA}`)
  // las piezas sin resultado quedan grises; la llanta se quita para ver la espuma
  .replace('#include <color_fragment>',`#include <color_fragment>
${cau?'if(uEsf>.5)discard;':`if(uEsf>.5)diffuseColor.rgb=vec3(.62);`}`)
  .replace('#include <dithering_fragment>',color?`#include <dithering_fragment>
if(abs(uEsf-${color===2?'1.':'2.'})<.1){vec3 k=banda(vE/uTope);vec3 q=(vR-uL0)/(uL1-uL0)*(uN.xyz-1.),w=max(fwidth(q),vec3(1e-5)),l=abs(fract(q-.5)-.5);vec3 r=(1.-smoothstep(w*.5,w*1.5,l))*step(w,vec3(.3));float li=max(r.x,max(r.y,r.z));
float luz=clamp(dot(gl_FragColor.rgb,vec3(.33))*1.15+.28,.62,1.04);gl_FragColor.rgb=mix(k*luz,k*.35,li*.6);}`:'#include <dithering_fragment>')}};
 m.customProgramCacheKey=()=>'w'+(cola?'c':'')+(color?'n'+color:'')+(cau?'l':'')+(m.isMeshDepthMaterial?'d':'')+(n.startsWith('panal')?'g':'')}
// la cola lee el relieve del suelo: tiene que existir antes de dibujarla por primera vez, o la tarjeta gráfica no la muestra
let sueloU={};export const usaSuelo=s=>{sueloU={uH:s.u.uH}};
export function crearVuelo({S,mallas,suelo}){
 usaSuelo(suelo);
 const mundo=new T.Group();mundo.visible=false;S.add(mundo);
 const dron=new T.Group(),mg=(c,r=.5)=>new T.MeshStandardMaterial({color:c,roughness:r}),pon=(g,m,x,y,z,rx=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);dron.add(o);return o};
 {const n=mg('#7c857d'),b=mg('#c3cac2',.6),v=new T.MeshBasicMaterial({color:'#20242a',transparent:true,opacity:.28,side:T.DoubleSide});pon(new T.BoxGeometry(190,120,55),b,0,0,0);pon(new T.BoxGeometry(120,80,30),n,0,0,-38);
  for(const[x,y]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const br=pon(new T.BoxGeometry(230,20,16),n,x*130,y*110,10,0,Math.atan2(y*110,x*130));pon(new T.CylinderGeometry(20,20,44,14),n,x*215,y*182,20,Math.PI/2);pon(new T.CircleGeometry(118,28),v,x*215,y*182,46)}
  for(const s of[1,-1]){pon(new T.BoxGeometry(200,8,8),n,0,s*85,-120);pon(new T.BoxGeometry(8,8,80),n,60,s*85,-80);pon(new T.BoxGeometry(8,8,80),n,-60,s*85,-80)}
  const cu=new T.Mesh(new T.CylinderGeometry(1.6,1.6,1,6),n);cu.rotation.x=Math.PI/2;cu.scale.y=250;cu.position.z=-178;dron.add(cu);mundo.add(dron)}
 // marca de la pieza que manda
 const sombras=L=>{for(const o of L)if(grupoDe(o.name)&&!o.customDepthMaterial){const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});doblable(d,o.name,0);o.customDepthMaterial=d}};sombras(mallas());
 const bajadas={};
 async function trae(c){if(c.tex)return c;bajadas[c.n+c.a]??=(async()=>{const r=await fetch(`golpes/${c.n}_${c.a}.gz`);if(!r.ok)throw Error('golpe');const b=new Uint8Array(await r.arrayBuffer());return b[0]===31&&b[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b.buffer})();
  let buf;try{buf=await bajadas[c.n+c.a]}catch(e){delete bajadas[c.n+c.a];throw e}if(c.tex)return c;let o=0;const rej=window.GOLPES.rej;c.tex={};
  for(const g of GR){const r=rej[g],n=r[0][2]*r[1][2]*r[2][2]*4*c.nf,p=new Int16Array(buf,o,n),h=new Uint16Array(n);o+=n*2;for(let i=0;i<n;i++)h[i]=T.DataUtils.toHalfFloat(i%4===3?p[i]/6000:p[i]/200);const t=new T.Data3DTexture(h,r[0][2],r[1][2],r[2][2]*c.nf);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;c.tex[g]=t}
  c.hue=new Uint8Array(buf,o,81*81);c.Q=c.q.map(q=>new T.Quaternion(...q));c.P=c.T.map(v=>new T.Vector3(...v));c.S=Int32Array.from(b64i(c.s,Int16Array));for(let i=10;i<c.S.length;i+=10)for(const j of[i,i+1])c.S[j]-=Math.round((c.S[j]-c.S[j-10])/65536)*65536; /* x, y dan la vuelta cada 16,4 m */return c}
 function pone(c){for(const g of GR){const r=window.GOLPES.rej[g],u=U[g];u.uA.value=c.tex[g];u.uL0.value.set(r[0][0],r[1][0],r[2][0]);u.uL1.value.set(r[0][1],r[1][1],r[2][1]);u.uN.value.set(r[0][2],r[1][2],r[2][2],c.nf)}}
 // tiempos de cada capítulo en segundos de pantalla
 const fin=c=>c.mx.at(-1)>40||c.Hm>2500;
 function reloj(c){const tr=c.t0/40,vel=Math.max(1,tr/4.6),A=ESPERA+TC,B=A+GOLPE_S,D=B+tr/vel,E=D+(fin(c)?0:(c.ns-c.t0)/40);return{A,B,D,E,vel}}
 const pico=c=>c.F.indexOf(Math.max(...c.F))/(c.F.length-1)*c.tF;
 // instante de pantalla -> qué está pasando
 function donde(c,s){const r=reloj(c),p=pico(c),t1=c.t.at(-1);
  if(s<ESPERA)return{cap:0,t:0,alto:H0,v:0,quieto:true,r};
  if(s<r.A){const t=s-ESPERA;return{cap:0,t,alto:H0-baja(t),v:rapidez(t),r}}
  if(s<r.B){const x=(s-r.A)/GOLPE_S,t=x<.52?p*(x/.52):x<.64?p:p+(t1-p)*(x-.64)/.36;return{cap:1,t,pico:p,alto:0,v:29.5,r}}
  if(s<r.D){return{cap:2,t:(s-r.B)*r.vel,r}}return{cap:3,t:s-r.D,r}}
 const va=new T.Vector3(),qa=new T.Quaternion(),M=new T.Matrix4(),I=new T.Matrix4(),uno=new T.Vector3(1,1,1),q0=new T.Quaternion(),cen=new T.Vector3(),pun=new T.Vector3(),GZ=new T.Vector3(0,-4.5,64.5),rx=a=>new T.Matrix4().makeRotationX(a),vuelta=(a,b,f)=>{let d=b-a;d-=Math.round(d/6.2832)*6.2832;return a+d*f};
 const gira=an=>new T.Matrix4().makeTranslation(GZ.x,GZ.y,GZ.z).multiply(new T.Matrix4().makeRotationX(-an*Math.PI/180)).multiply(new T.Matrix4().makeTranslation(-GZ.x,-GZ.y,-GZ.z));
 let ult=null,puesto=null;
 const V={U,uEsf,uTope,BANDAS,mundo,dron,reloj,trae,donde,fin,pico,corte:false,
  estado(c,s){const d=donde(c,s);let k=0,k2=0,f=0,on=0,am=1,arg=0,da=0,di=0,hu=[0,0,0];const t1=c.t;
   if(d.cap===0){qa.identity().slerp(c.Q[0],suave((d.t-.25)/(TC-.5)));va.copy(c.P[0]);va.z+=d.alto*1000;arg=suave(d.t/.45)*100-100}
   else if(d.cap===1){while(k<c.nf-2&&t1[k+1]<=d.t)k++;k2=k+1;f=Math.max(0,Math.min(1,(d.t-t1[k])/(t1[k2]-t1[k])));on=1;if(d.t<t1[0]){k2=k;f=0;am=d.t/t1[0]}qa.copy(c.Q[k]).slerp(c.Q[k2],f);va.copy(c.P[k]).lerp(c.P[k2],f);hu=c.hu[k].map((v,i)=>mezcla(v,c.hu[k2][i],f))}
   else{const u=Math.min(c.ns-1.001,(d.cap===2?0:c.t0)+d.t*40),a=Math.floor(u),g=u-a,q=a*10,S_=c.S,w=q+10;va.set(mezcla(S_[q],S_[w],g)/4,mezcla(S_[q+1],S_[w+1],g)/4,mezcla(S_[q+2],S_[w+2],g)/4);qa.set(S_[q+3],S_[q+4],S_[q+5],S_[q+6]).normalize();q0.set(S_[w+3],S_[w+4],S_[w+5],S_[w+6]).normalize();qa.slerp(q0,g);da=vuelta(S_[q+7]/5000,S_[w+7]/5000,g);di=vuelta(S_[q+8]/5000,S_[w+8]/5000,g);arg=mezcla(S_[q+9],S_[w+9],g)/100-100;
     k=k2=c.nf-1;on=1;am=mezcla(1,.25,Math.min(1,d.cap===3?1:d.t/.25));hu=c.hu[k].map(v=>v*Math.max(0,1-(d.cap===3?9:d.t*4)));d.alto=Math.max(0,(va.z-73.4)/1000);if(d.cap===2&&fin(c))am=1}
   va.z+=Z0;const F=M.compose(va,qa,uno);d.on=on;d.k=k;d.f=f;d.mx=on?mezcla(c.mx[k],c.mx[k2],f):0;if(d.cap===1&&d.t<t1[0])d.mx*=d.t/t1[0];d.F=on&&d.cap===1?(()=>{const x=Math.min(1,d.t/c.tF)*(c.F.length-1),a=Math.floor(x),b=Math.min(a+1,c.F.length-1);return[mezcla(c.F[a],c.F[b],x-a),mezcla(c.E[a],c.E[b],x-a)]})():[0,0];
   for(const g of GR){U[g].uK.value.set(k,k2,f,on);U[g].uAm.value=am}
   if(puesto!==c){puesto=c;pone(c);suelo.huella(c)}
   const hz=on?(d.cap===1?mezcla(k===0&&f===0?c.hunde[0]*am:c.hunde[k],c.hunde[k2],f):c.hunde.at(-1)):0;suelo.pisa(d.cap===0?0:Math.max(...c.hunde.slice(0,k+1),hz));
   d.mat=F;d.rd=rx(da);d.ri=rx(di);d.ar=gira(arg);d.hu=new T.Matrix4().makeTranslation(...hu);d.cen=cen.copy(va).clone();
   pun.set(...c.pto).applyMatrix4(F);d.pto=pun.clone();dron.position.set(0,0,H0*1000+c.P[0].z+Z0+405+(d.cap===0?Math.pow(Math.max(0,d.t),2)*260:3000));dron.visible=d.cap===0&&d.t<2.4;
   d.vel=d.r.vel;return ult=d},
  matriz(o,d){const n=o.name,m=d.mat.clone();if(EJE.test(n))m.multiply(n.includes('_der')?d.rd:d.ri);else if(GIRA.includes(n))m.multiply(d.ar);else if(CUNA.test(n))m.multiply(d.hu);return m},
  apaga(){for(const g of GR)U[g].uK.value.w=0;uEsf.value=0;V.cortar(false);mundo.visible=false},
  sombras,cortar(si){V.corte=si},
  // cámara: dónde mirar y desde dónde, según el capítulo
  mira(d,asp){const A=(az,el,di,fov)=>({az,el,di,fov}),lej=asp<1?1.42:1;let q;
   if(d.cap===0){const x=suave((d.t-2.35)/.8);q=A(mezcla(-108,-101,x),mezcla(34,11,x),mezcla(950,680,x),mezcla(46,32,x));if(d.quieto)q.di=1500,q.el=22,q.fov=46;else{const y=suave(d.t/.9);q.di=mezcla(1500,q.di,y);q.el=mezcla(22,q.el,y)}}
   else if(d.cap===1){const x=suave(d.t/.5);q=A(-101+x*6,11,mezcla(680,590,x),32)}
   else if(d.cap===2){const x=suave(d.t/1.2);q=A(-95-x*25,mezcla(11,24,x),mezcla(590,1500,x),32)}
   else{const x=suave(d.t/1);q=A(-120,mezcla(24,18,x),mezcla(1500,900,x),32)}q.di*=lej;
   const a=q.az*Math.PI/180,e=q.el*Math.PI/180;q.de=new T.Vector3(Math.cos(e)*Math.cos(a),Math.cos(e)*Math.sin(a),Math.sin(e)).multiplyScalar(q.di);q.en=d.cen.clone();if(d.quieto||d.cap===0&&d.t<.9)q.en.z+=mezcla(230,0,d.quieto?0:suave(d.t/.9));if(d.cap===1)q.en.z=Math.max(q.en.z,Z0+42);return q}};
 return V}
