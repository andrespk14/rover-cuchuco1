// Suelo de la vista de caída: se hunde donde el rover pisa según la trayectoria calculada. La tierra que salta es ilustrativa.
import * as T from 'three';
const N=161,L=480,D=L/(N-1),Z0=-73.4,G=9.81e-3;
let semilla=7;const az=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
// superficie exterior del rover que usa el cálculo: cuerpo de radio 66 y llantas ya aplastadas de radio 65,4
const PTS=(()=>{const p=[],h=2.6,cil=(r,a,b)=>{const n=Math.ceil(6.283*r/h),m=Math.ceil((b-a)/h);for(let i=0;i<=m;i++)for(let j=0;j<n;j++){const t=6.283*j/n;p.push(a+(b-a)*i/m,r*Math.cos(t),r*Math.sin(t))}},dis=(x,r0,r1)=>{for(let r=r0;r<=r1;r+=h){const n=Math.max(4,Math.ceil(6.283*r/h));for(let j=0;j<n;j++){const t=6.283*j/n;p.push(x,r*Math.cos(t),r*Math.sin(t))}}};
 cil(66,-74,74);for(const s of[-1,1]){cil(65.4,Math.min(s*77,s*99),Math.max(s*77,s*99));dis(s*88.4,21.7,58);dis(s*98.6,0,21.7);dis(s*99,58,65.4)}return new Float32Array(p)})();
export function crearSuelo(S,tex){
 const u={uOff:{value:new T.Vector2()},uC:{value:new T.Vector2()},uF:{value:new T.Vector2(900,2600)},uH:{value:null}};
 const gr=new T.Group();S.add(gr);
 const mat=new T.MeshStandardMaterial({map:tex,roughness:1,transparent:true});
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float hueco;varying float vH;varying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvH=hueco;vW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;varying vec3 vW;uniform vec2 uOff,uC,uF;').replace('#include <map_fragment>',`vec2 q=vW.xy+uOff;vec3 a=texture2D(map,q/208.).rgb,b=texture2D(map,q.yx/1370.).rgb;float l=dot(a,vec3(.33));
   vec3 pas=a*(.62+b.g*2.1),tie=vec3(.17,.105,.06)*(.45+l*5.);diffuseColor.rgb*=mix(pas,tie,smoothstep(.12,.75,vH+(l-.17)*1.2*step(.01,vH)));diffuseColor.a*=1.-smoothstep(uF.x,uF.y,distance(vW.xy,uC));`)};
 // cuadro fino en el centro y cuatro tiras alrededor
 const g=new T.PlaneGeometry(L,L,N-1,N-1),hue=new Float32Array(N*N);g.setAttribute('hueco',new T.BufferAttribute(hue,1));
 const cen=new T.Mesh(g,mat);cen.position.z=Z0;cen.receiveShadow=true;cen.frustumCulled=false;gr.add(cen);
 const F=40000,H=L/2;for(const[x,y,w,h]of[[0,(F+H)/2,2*F,F-H],[0,-(F+H)/2,2*F,F-H],[(F+H)/2,0,F-H,L],[-(F+H)/2,0,F-H,L]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,Z0);m.receiveShadow=true;gr.add(m)}
 const ht=new Float32Array(N*N),sale=new Float32Array(N*N),cuando=new Float32Array(N*N),ruido=Float32Array.from({length:N*N},az);
 const th=new T.DataTexture(sale,N,N,T.RedFormat,T.FloatType);th.needsUpdate=true;u.uH.value=th;
 // hojas de pasto: siguen a la cámara y se acuestan donde el suelo se hundió
 const PER=1150,NB=14000,hoja=new T.InstancedBufferGeometry();hoja.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,-.7,0,.55,.7,0,.55,0,0,1]),3));hoja.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1,0,0,1,0,0,1,0,0,1]),3));hoja.setIndex([0,1,2,1,3,2,2,3,4]);
 const da=new Float32Array(NB*4),db=new Float32Array(NB*2);for(let i=0;i<NB;i++){da.set([az()*PER,az()*PER,az()*6.283,7+az()*az()*15],4*i);db.set([az(),az()],2*i)}hoja.setAttribute('da',new T.InstancedBufferAttribute(da,4));hoja.setAttribute('db',new T.InstancedBufferAttribute(db,2));hoja.instanceCount=NB;
 const mh=new T.MeshLambertMaterial({side:T.DoubleSide});mh.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec4 da;attribute vec2 db;uniform vec2 uOff,uC;uniform sampler2D uH;varying vec3 vT;`).replace('#include <begin_vertex>',`vec2 c=mod(da.xy-uOff-uC+${PER/2}.,${PER}.)-${PER/2}.+uC;float h=0.;ivec2 k=ivec2(round((c.x+${H}.)/${D}.),round((${H}.-c.y)/${D}.));if(k.x>=0&&k.y>=0&&k.x<${N}&&k.y<${N})h=texelFetch(uH,k,0).r;
   float ap=1.-.93*smoothstep(.6,5.,-h),bo=1.-smoothstep(${PER*.33},${PER*.49},distance(c,uC)),al=da.w*ap*bo,z=position.z;vec2 e=vec2(cos(da.z),sin(da.z)),f=vec2(-e.y,e.x);
   vec3 transformed=vec3(c+e*position.x*.75*bo+f*z*z*da.w*(.25+db.x*.6+(1.-ap)*.8)*bo,${Z0}+h+al*z-.2);vT=mix(vec3(.09,.17,.04),mix(vec3(.17,.31,.07),vec3(.3,.39,.12),db.y),z*.8+.2);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vT;').replace('#include <color_fragment>','diffuseColor.rgb*=vT*1.35;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;')};
 const hojas=new T.Mesh(hoja,mh);hojas.frustumCulled=false;hojas.receiveShadow=true;gr.add(hojas);
 // terrones
 const NT=240,tg=new T.IcosahedronGeometry(1,0),tm=new T.InstancedMesh(tg,new T.MeshStandardMaterial({color:'#5a3d26',roughness:1,flatShading:true}),NT);tm.frustumCulled=false;tm.castShadow=true;gr.add(tm);let ter=[];
 let caso=null,hecho=-1,C=null;const pon=(k)=>{const q=C.q[k],x=C.xy[0][k],y=C.xy[1][k],z=C.x[k];for(let i=0;i<PTS.length;i+=3){const a=PTS[i],b=PTS[i+1],c=PTS[i+2],w=q[6]*a+q[7]*b+q[8]*c+z;if(w>=0)continue;const ix=Math.round((q[0]*a+q[1]*b+q[2]*c+x+H)/D),iy=Math.round((H-(q[3]*a+q[4]*b+q[5]*c+y))/D);if(ix<1||iy<1||ix>N-2||iy>N-2)continue;const j=iy*N+ix;if(w<ht[j]){if(ht[j]===0)cuando[j]=k*C.dt;ht[j]=w}}};
 const tmp=new Float32Array(N*N),borr=new Float32Array(N*N),R=5;
 function levanta(){ // el borde se levanta un poco alrededor del hueco
  for(let y=0;y<N;y++){let s=0;for(let x=-R;x<N;x++){if(x+R<N)s-=ht[y*N+x+R];if(x-R-1>=0)s+=ht[y*N+x-R-1];if(x>=0)tmp[y*N+x]=s/(2*R+1)}}
  for(let x=0;x<N;x++){let s=0;for(let y=-R;y<N;y++){if(y+R<N)s+=tmp[(y+R)*N+x];if(y-R-1>=0)s-=tmp[(y-R-1)*N+x];if(y>=0)borr[y*N+x]=s/(2*R+1)}}
  const P=g.attributes.position.array,Q=g.attributes.normal.array;for(let j=0;j<N*N;j++){const d=-ht[j],r=d>0?0:Math.min(9,borr[j]*.45);sale[j]=d>0?-d+(ruido[j]-.5)*Math.min(2.2,d*.3):r*(.6+ruido[j]*.8);hue[j]=d>0?Math.min(1,d/5):Math.min(.7,r/7);P[3*j+2]=sale[j]}
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const j=y*N+x,a=sale[j-1]-sale[j+1],b=sale[j+N]-sale[j-N],n=1/Math.hypot(a,b,2*D);Q[3*j]=a*n;Q[3*j+1]=b*n;Q[3*j+2]=2*D*n}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=g.attributes.hueco.needsUpdate=th.needsUpdate=true}
 function limpia(){ht.fill(0);cuando.fill(0);hecho=-1}
 const fin=c=>Math.min(c.q.length-1,Math.ceil(c.tm[4]/c.dt));
 function prepara(c){C=c;caso=c;limpia();for(let k=0;k<=fin(c);k+=2)pon(k);semilla=11+c.a;const b=[];let sx=0,sy=0,n=0;for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const j=y*N+x;if(ht[j]<-2){sx+=x;sy+=y;n++;if(!(ht[j-1]&&ht[j+1]&&ht[j-N]&&ht[j+N]))b.push(j)}}sx/=n||1;sy/=n||1;
  ter=b.length?Array.from({length:NT},()=>{const j=b[Math.floor(az()*b.length)],x=j%N,y=(j-x)/N,a=Math.atan2(sy-y,x-sx)+(az()-.5)*1.1,e=.55+az()*.8,v=.8+az()*az()*5.5,t0=cuando[j]+az()*Math.max(.3,c.tm[1]-cuando[j]);return{x:x*D-H,y:H-y*D,vx:v*Math.cos(e)*Math.cos(a),vy:v*Math.cos(e)*Math.sin(a),vz:v*Math.sin(e),t0,r:.9+az()*az()*3.6,w:az()*.05,p:az()*6}}):[];limpia();levanta()}
 const M=new T.Matrix4(),q=new T.Quaternion(),ej=new T.Vector3(.6,.64,.48),po=new T.Vector3(),es=new T.Vector3();
 return{u,mat,hojas,gr,off:u.uOff.value,
  alto(x,y){const ix=Math.round((x+H)/D),iy=Math.round((H-y)/D);return ix<0||iy<0||ix>=N||iy>=N?0:ht[iy*N+ix]},
  // deja el suelo como está en el instante t (ms) del golpe; c=null lo deja plano
  mueve(c,t,x=0,y=0,lejos=1){u.uC.value.set(x,y);u.uF.value.set(700*lejos,2300*lejos);if(!c){if(caso){caso=null;limpia();levanta()}tm.visible=false;return}
   if(c!==caso)prepara(c);const k=Math.min(fin(c),Math.floor(t/c.dt));if(k<hecho){limpia();if(k<0)levanta()}if(k>hecho&&k>=0){for(let i=hecho+1;i<=k;i++)pon(i);hecho=k;levanta()}
   tm.visible=mat.opacity===1;for(let i=0;i<NT;i++){const p=ter[i];let s=t-(p?.t0??1e9);if(s<0){M.makeScale(0,0,0)}else{const cae=(p.vz+Math.sqrt(p.vz*p.vz+2*G*4))/G;s=Math.min(s,cae);po.set(p.x+p.vx*s,p.y+p.vy*s,Z0+2+p.vz*s-G*s*s/2);M.compose(po,q.setFromAxisAngle(ej,p.p+p.w*s),es.set(p.r,p.r*.8,p.r))}tm.setMatrixAt(i,M)}tm.instanceMatrix.needsUpdate=true}}}
