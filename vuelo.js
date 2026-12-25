// La caída completa: lo sueltan a 50 m, pega en cámara lenta, rebota y arranca.
// El golpe viene de un cálculo de choque (golpes/*.gz) y el rebote de una simulación de física (golpes.json).
import * as T from 'three';
// Cae con aire: de punta es lo más rápido que puede ir (velocidad límite 63 m/s), y llega a 29,5 m/s
const G=9.81,H0=50,VL=Math.sqrt(3976),TC=VL/G*Math.acosh(Math.exp(G*H0/VL**2)),baja=t=>VL*VL/G*Math.log(Math.cosh(G*t/VL)),rapidez=t=>VL*Math.tanh(G*t/VL),Z0=-73.4,ESPERA=1.1,GOLPE_S=8,mezcla=(a,b,f)=>a+(b-a)*f,suave=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const b64i=(s,Q)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Q(u.buffer)};
const GR=['rueda_d','rueda_i','cuerpo'],EJE=/^(rueda|llanta|punta|disco_clic|leva|t_punta)_/,CUNA=/^(cuna|huevo)/;
export const grupoDe=n=>CUNA.test(n)?'':EJE.test(n)?(n.includes('_der')?'rueda_d':'rueda_i'):'cuerpo';
const U={};for(const g of GR)U[g]={uA:{value:null},uK:{value:new T.Vector4(0,0,0,0)},uL0:{value:new T.Vector3()},uL1:{value:new T.Vector3()},uN:{value:new T.Vector4()},uAm:{value:1}};
const uEsf={value:0},uCorte={value:0};
// cada pieza se dobla según el campo calculado: textura 3D con un bloque por instante
export function doblable(m,n,color){const g=grupoDe(n),cola=n==='cola',cau=n.startsWith('llanta'),ant=m.onBeforeCompile;if(!g)return;
 m.onBeforeCompile=s=>{ant?.call(m,s);Object.assign(s.uniforms,U[g],{uEsf,uCorte});if(cola)Object.assign(s.uniforms,sueloU);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform highp sampler3D uA;uniform vec4 uK,uN;uniform vec3 uL0,uL1;uniform float uAm;varying float vE;${cola?'uniform sampler2D uH;':''}
vec4 lee(vec3 p,float k){vec3 c=clamp((p-uL0)/(uL1-uL0),0.,1.)*(uN.xyz-1.);return texture(uA,vec3((c.xy+.5)/uN.xy,(k*uN.z+c.z+.5)/(uN.z*uN.w)));}`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
vE=0.;if(uK.w>.5){vec4 d=mix(lee(position,uK.x),lee(position,uK.y),uK.z);transformed+=d.xyz*uAm;vE=d.w;
${cola?`vec4 mu=modelMatrix*vec4(transformed,1.);vec2 ij=(mu.xy+240.)/480.;float h=${Z0.toFixed(1)}+(ij.x>0.&&ij.y>0.&&ij.x<1.&&ij.y<1.?texture(uH,vec2(ij.x,1.-ij.y)).r:0.);if(mu.z<h+7.)mu.z=h+7.*exp((mu.z-h-7.)/14.);transformed=(inverse(modelMatrix)*mu).xyz;`:''}}`);
  if(!m.isMeshDepthMaterial){s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vE;uniform float uEsf,uCorte;')
  .replace('#include <color_fragment>',`#include <color_fragment>
${color?`if(uEsf>.5){float e=vE;vec3 k=mix(vec3(.80,.82,.80),vec3(1.,.72,.05),smoothstep(.08,.42,e));k=mix(k,vec3(.95,.28,.02),smoothstep(.42,.62,e));k=mix(k,vec3(.62,.01,.02),smoothstep(.62,1.,e));k=mix(k,vec3(.12,0.,.05),smoothstep(1.,2.,e));diffuseColor.rgb=k;}`:cau?'if(uEsf>.5)discard;':`if(uEsf>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),.55);`}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(uCorte>.5&&!gl_FrontFacing)totalEmissiveRadiance+=diffuseColor.rgb*.32;')}};
 m.customProgramCacheKey=()=>'v'+(cola?'c':'')+(color?'n':'')+(cau?'l':'')+(m.isMeshDepthMaterial?'d':'')+(n.startsWith('panal')?'g':'')}
// la cola lee el relieve del suelo: tiene que existir antes de dibujarla por primera vez, o la tarjeta gráfica no la muestra
let sueloU={};export const usaSuelo=s=>{sueloU={uH:s.u.uH}};
export function crearVuelo({S,C,O,mallas,suelo,sol,R}){
 usaSuelo(suelo);
 // cancha con líneas, árboles y dron: dan la escala
 const mundo=new T.Group();mundo.visible=false;S.add(mundo);
 const cielo=new T.Mesh(new T.SphereGeometry(180000,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float h=normalize(v).z;vec3 c=mix(vec3(.80,.90,.96),vec3(.20,.47,.80),smoothstep(0.,.55,h));c=mix(vec3(.62,.74,.70),c,smoothstep(-.03,.03,h));gl_FragColor=vec4(c,1.);}'}));cielo.renderOrder=-5;mundo.add(cielo);
 {const az=(s=>()=>(s=s*16807%2147483647)/2147483647)(41),N=150,cop=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:'#4f8f45',emissive:'#1c3a1a'}),N*2),tr=new T.InstancedMesh(new T.CylinderGeometry(1,1.3,1,6),new T.MeshLambertMaterial({color:'#7a5a3e',emissive:'#1e140c'}),N),M=new T.Matrix4(),q=new T.Quaternion(),co=new T.Color();
  for(let i=0;i<N;i++){let x,y;do{x=(az()-.5)*230000;y=(az()-.5)*190000}while(Math.abs(x)<58000&&Math.abs(y)<40000);const h=4500+az()*5500,r=1700+az()*1700;q.setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);tr.setMatrixAt(i,M.compose(new T.Vector3(x,y,h*.25+Z0),q,new T.Vector3(230,h*.5,230)));
   for(let k=0;k<2;k++){cop.setMatrixAt(2*i+k,M.compose(new T.Vector3(x+(az()-.5)*r*k,y+(az()-.5)*r*k,h*(.62+.22*k)+Z0),q,new T.Vector3(r*(1-.25*k),r*(1-.25*k),r*(1-.25*k))));cop.setColorAt(2*i+k,co.setHSL(.29+az()*.06,.38,.27+az()*.12))}}
  for(const o of[cop,tr]){o.frustumCulled=false;mundo.add(o)}}
 const dron=new T.Group(),mg=(c,r=.5)=>new T.MeshStandardMaterial({color:c,roughness:r}),pon=(g,m,x,y,z,rx=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);dron.add(o);return o};
 {const n=mg('#2b2e33'),b=mg('#e9eae8',.4),v=new T.MeshBasicMaterial({color:'#20242a',transparent:true,opacity:.28,side:T.DoubleSide});pon(new T.BoxGeometry(190,120,55),b,0,0,0);pon(new T.BoxGeometry(120,80,30),n,0,0,-38);
  for(const[x,y]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const br=pon(new T.BoxGeometry(230,20,16),n,x*130,y*110,10,0,Math.atan2(y*110,x*130));pon(new T.CylinderGeometry(20,20,44,14),n,x*215,y*182,20,Math.PI/2);pon(new T.CircleGeometry(118,28),v,x*215,y*182,46)}
  for(const s of[1,-1]){pon(new T.BoxGeometry(200,8,8),n,0,s*85,-120);pon(new T.BoxGeometry(8,8,80),n,60,s*85,-80);pon(new T.BoxGeometry(8,8,80),n,-60,s*85,-80)}
  const cu=new T.Mesh(new T.CylinderGeometry(1.6,1.6,1,6),n);cu.rotation.x=Math.PI/2;cu.scale.y=250;cu.position.z=-178;dron.add(cu);mundo.add(dron)}
 // marca de la pieza que manda
 const plano=new T.Plane(new T.Vector3(0,1,0),0);
 for(const o of mallas()){const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});doblable(d,o.name,false);if(grupoDe(o.name))o.customDepthMaterial=d}
 const bajadas={};
 async function trae(c){if(c.tex)return c;bajadas[c.n+c.a]??=(async()=>{const r=await fetch(`golpes/${c.n}_${c.a}.gz`);if(!r.ok)throw Error('golpe');const b=new Uint8Array(await r.arrayBuffer());return b[0]===31&&b[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b.buffer})();
  let buf;try{buf=await bajadas[c.n+c.a]}catch(e){delete bajadas[c.n+c.a];throw e}if(c.tex)return c;let o=0;const rej=window.GOLPES.rej;c.tex={};
  for(const g of GR){const r=rej[g],n=r[0][2]*r[1][2]*r[2][2]*4*c.nf,p=new Int16Array(buf,o,n),h=new Uint16Array(n);o+=n*2;for(let i=0;i<n;i++)h[i]=T.DataUtils.toHalfFloat(i%4===3?p[i]/8000:p[i]/200);const t=new T.Data3DTexture(h,r[0][2],r[1][2],r[2][2]*c.nf);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;c.tex[g]=t}
  c.hue=new Uint8Array(buf,o,81*81);c.Q=c.q.map(q=>new T.Quaternion(...q));c.P=c.T.map(v=>new T.Vector3(...v));c.S=Int32Array.from(b64i(c.s,Int16Array));for(let i=10;i<c.S.length;i+=10)for(const j of[i,i+1])c.S[j]-=Math.round((c.S[j]-c.S[j-10])/65536)*65536; /* x, y dan la vuelta cada 16,4 m */return c}
 function pone(c){for(const g of GR){const r=window.GOLPES.rej[g],u=U[g];u.uA.value=c.tex[g];u.uL0.value.set(r[0][0],r[1][0],r[2][0]);u.uL1.value.set(r[0][1],r[1][1],r[2][1]);u.uN.value.set(r[0][2],r[1][2],r[2][2],c.nf)}}
 // tiempos de cada capítulo en segundos de pantalla
 const fin=c=>c.mx.at(-1)>40;
 function reloj(c){const tr=c.t0/40,vel=Math.max(1,tr/4.6),A=ESPERA+TC,B=A+GOLPE_S,D=B+tr/vel,E=D+(fin(c)?0:(c.ns-c.t0)/40);return{A,B,D,E,vel}}
 const pico=c=>c.F.indexOf(Math.max(...c.F))/(c.F.length-1)*c.tF;
 // instante de pantalla -> qué está pasando
 function donde(c,s){const r=reloj(c),p=pico(c),t1=c.t.at(-1);
  if(s<ESPERA)return{cap:0,t:0,alto:H0,v:0,quieto:true,r};
  if(s<r.A){const t=s-ESPERA;return{cap:0,t,alto:H0-baja(t),v:rapidez(t),r}}
  if(s<r.B){const x=(s-r.A)/GOLPE_S,t=x<.52?p*(x/.52):x<.64?p:p+(t1-p)*(x-.64)/.36;return{cap:1,t,pico:p,alto:0,v:29.5,r}}
  if(s<r.D){return{cap:2,t:(s-r.B)*r.vel,r}}return{cap:3,t:s-r.D,r}}
 const va=new T.Vector3(),qa=new T.Quaternion(),M=new T.Matrix4(),I=new T.Matrix4(),uno=new T.Vector3(1,1,1),q0=new T.Quaternion(),cen=new T.Vector3(),pun=new T.Vector3(),GZ=new T.Vector3(-8.5,0,67.5),rx=a=>new T.Matrix4().makeRotationX(a),vuelta=(a,b,f)=>{let d=b-a;d-=Math.round(d/6.2832)*6.2832;return a+d*f};
 const gira=an=>new T.Matrix4().makeTranslation(GZ.x,GZ.y,GZ.z).multiply(new T.Matrix4().makeRotationY(an*Math.PI/180)).multiply(new T.Matrix4().makeTranslation(-GZ.x,-GZ.y,-GZ.z));
 let ult=null,puesto=null;
 const V={U,uEsf,uCorte,mundo,dron,plano,reloj,trae,donde,fin,pico,corte:false,
  estado(c,s){const d=donde(c,s);let k=0,k2=0,f=0,on=0,am=1,arg=0,da=0,di=0,hu=[0,0,0];const t1=c.t;
   if(d.cap===0){qa.identity().slerp(c.Q[0],suave((d.t-.25)/(TC-.5)));va.copy(c.P[0]);va.z+=d.alto*1000;arg=suave(d.t/.45)*84-84}
   else if(d.cap===1){while(k<c.nf-2&&t1[k+1]<=d.t)k++;k2=k+1;f=Math.max(0,Math.min(1,(d.t-t1[k])/(t1[k2]-t1[k])));on=1;if(d.t<t1[0]){k2=k;f=0;am=d.t/t1[0]}qa.copy(c.Q[k]).slerp(c.Q[k2],f);va.copy(c.P[k]).lerp(c.P[k2],f);hu=c.hu[k].map((v,i)=>mezcla(v,c.hu[k2][i],f))}
   else{const u=Math.min(c.ns-1.001,(d.cap===2?0:c.t0)+d.t*40),a=Math.floor(u),g=u-a,q=a*10,S_=c.S,w=q+10;va.set(mezcla(S_[q],S_[w],g)/4,mezcla(S_[q+1],S_[w+1],g)/4,mezcla(S_[q+2],S_[w+2],g)/4);qa.set(S_[q+3],S_[q+4],S_[q+5],S_[q+6]).normalize();q0.set(S_[w+3],S_[w+4],S_[w+5],S_[w+6]).normalize();qa.slerp(q0,g);da=vuelta(S_[q+7]/5000,S_[w+7]/5000,g);di=vuelta(S_[q+8]/5000,S_[w+8]/5000,g);arg=mezcla(S_[q+9],S_[w+9],g)/100-84;
     k=k2=c.nf-1;on=1;am=mezcla(1,.25,Math.min(1,d.cap===3?1:d.t/.25));hu=c.hu[k].map(v=>v*Math.max(0,1-(d.cap===3?9:d.t*4)));d.alto=Math.max(0,(va.z-73.4)/1000);if(d.cap===2&&fin(c))am=1}
   va.z+=Z0;const F=M.compose(va,qa,uno);d.on=on;d.k=k;d.f=f;d.mx=on?mezcla(c.mx[k],c.mx[k2],f):0;if(d.cap===1&&d.t<t1[0])d.mx*=d.t/t1[0];d.F=on&&d.cap===1?(()=>{const x=Math.min(1,d.t/c.tF)*(c.F.length-1),a=Math.floor(x),b=Math.min(a+1,c.F.length-1);return[mezcla(c.F[a],c.F[b],x-a),mezcla(c.E[a],c.E[b],x-a)]})():[0,0];
   for(const g of GR){U[g].uK.value.set(k,k2,f,on);U[g].uAm.value=am}
   if(puesto!==c){puesto=c;pone(c);suelo.huella(c)}
   const hz=on?(d.cap===1?mezcla(k===0&&f===0?c.hunde[0]*am:c.hunde[k],c.hunde[k2],f):c.hunde.at(-1)):0;suelo.pisa(d.cap===0?0:Math.max(...c.hunde.slice(0,k+1),hz),d.cap===1?d.t:d.cap===0?-1:99);
   d.mat=F;d.rd=rx(da);d.ri=rx(di);d.ar=gira(arg);d.hu=new T.Matrix4().makeTranslation(...hu);d.cen=cen.copy(va).clone();
   pun.set(...c.pto).applyMatrix4(F);d.pto=pun.clone();dron.position.set(0,0,H0*1000+c.P[0].z+Z0+405+(d.cap===0?Math.pow(Math.max(0,d.t),2)*260:3000));dron.visible=d.cap===0&&d.t<2.4;plano.normal.set(0,1,0).applyQuaternion(qa);plano.constant=-plano.normal.dot(va);
   d.vel=d.r.vel;return ult=d},
  matriz(o,d){const n=o.name,m=d.mat.clone();if(EJE.test(n))m.multiply(n.includes('_der')?d.rd:d.ri);else if(GIRA.includes(n))m.multiply(d.ar);else if(CUNA.test(n))m.multiply(d.hu);return m},
  apaga(){for(const g of GR)U[g].uK.value.w=0;uEsf.value=0;V.cortar(false);mundo.visible=false},
  cortar(si){V.corte=si;uCorte.value=si?1:0;R.localClippingEnabled=si;for(const o of mallas()){const ent=/^(huevo|motor|t_|bateria)/.test(o.name),m=o.material,q=si&&!ent?[plano]:null;if(!!m.clippingPlanes!==!!q){m.clippingPlanes=q;m.side=q?T.DoubleSide:T.FrontSide;m.needsUpdate=true}if(o.customDepthMaterial){o.customDepthMaterial.clippingPlanes=q;o.customDepthMaterial.needsUpdate=true}}},
  // cámara: dónde mirar y desde dónde, según el capítulo
  mira(d,asp){const A=(az,el,di,fov)=>({az,el,di,fov}),lej=asp<1?1.42:1;let q;
   if(d.cap===0){const x=suave((d.t-2.35)/.8);q=A(mezcla(-108,-101,x),mezcla(34,11,x),mezcla(950,680,x),mezcla(46,32,x));if(d.quieto)q.di=1500,q.el=22,q.fov=46;else{const y=suave(d.t/.9);q.di=mezcla(1500,q.di,y);q.el=mezcla(22,q.el,y)}}
   else if(d.cap===1){const x=suave(d.t/.5);q=A(-101+x*6,11,mezcla(680,590,x),32)}
   else if(d.cap===2){const x=suave(d.t/1.2);q=A(-95-x*25,mezcla(11,24,x),mezcla(590,1500,x),32)}
   else{const x=suave(d.t/1);q=A(-120,mezcla(24,18,x),mezcla(1500,900,x),32)}q.di*=lej;
   const a=q.az*Math.PI/180,e=q.el*Math.PI/180;q.de=new T.Vector3(Math.cos(e)*Math.cos(a),Math.cos(e)*Math.sin(a),Math.sin(e)).multiplyScalar(q.di);q.en=d.cen.clone();if(d.quieto||d.cap===0&&d.t<.9)q.en.z+=mezcla(230,0,d.quieto?0:suave(d.t/.9));if(d.cap===1)q.en.z=Math.max(q.en.z,Z0+42);return q}};
 return V}
