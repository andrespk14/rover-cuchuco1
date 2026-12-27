// Suelo de la vista de caída: se hunde donde el rover pisa según la trayectoria calculada. La tierra que salta es ilustrativa.
import * as T from 'three';
const N=161,L=480,D=L/(N-1),Z0=-73.4,G=9.81e-3;
let semilla=7;const az=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
export function crearSuelo(S,tex){
 const u={uOff:{value:new T.Vector2()},uC:{value:new T.Vector2()},uF:{value:new T.Vector2(900,2600)},uH:{value:null},uK:{value:1},uS:{value:0},uCe:{value:0},uCan:{value:0}};
 const gr=new T.Group();S.add(gr);
 const mat=new T.MeshStandardMaterial({map:tex,roughness:1,transparent:true});
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float hueco;varying float vH;varying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvH=hueco;vW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;varying vec3 vW;uniform vec2 uOff,uC,uF;uniform float uS,uCan,uCe;float raya(float d){float w=fwidth(d)*.7+1.;return 1.-smoothstep(60.-w*.2,60.+w,abs(d));}').replace('#include <map_fragment>',`vec2 q=vW.xy+uOff;vec3 a=texture2D(map,q/208.).rgb,b=texture2D(map,q.yx/1370.).rgb;float l=dot(a,vec3(.33));float le=smoothstep(6000.,30000.,distance(vW.xy,cameraPosition.xy)+abs(cameraPosition.z));a=mix(a,vec3(.115,.225,.06),le);l=mix(l,.14,le);
   vec3 pas=a*(.62+b.g*2.1),tie=vec3(.17,.105,.06)*(.45+l*5.);float fr=mod(floor((vW.x+66500.)/5250.),2.);pas*=mix(1.,.86+.24*fr,uCan);vec3 c1=texture2D(map,q/9000.).rgb;pas*=mix(1.,.7+c1.g*1.1,uCan);vec3 sec=vec3(.36,.25,.14)*(.55+l*3.2)*(.75+c1.g);pas=mix(pas,sec,uS*(.86+.14*b.g));if(uCe>.5){vec2 jt=abs(fract(q/3000.+.23)-.5)*3000.,wj=fwidth(q)*1.2+7.;float jn=1.-min(smoothstep(0.,wj.x,1500.-jt.x),smoothstep(0.,wj.y,1500.-jt.y));pas=vec3(.40,.40,.385)*(.82+l*.75+c1.g*.35)*mix(1.,.45,jn);}tie=mix(tie,vec3(.27,.17,.09)*(.5+l*4.),uS);
   if(uCan>.5){vec2 P=vW.xy+vec2(14000.,8000.);vec2 w=abs(P);float r=length(P),li=0.;if(w.x<52560.&&w.y<34060.)li=max(max(raya(w.x-52500.),raya(w.y-34000.)),max(raya(P.x),max(raya(r-9150.),max(raya(w.x-36000.)*step(w.y,20160.),raya(w.y-20160.)*step(36000.,w.x)))));li=max(li,1.-smoothstep(150.,170.,length(P-vec2(0.,2600.))));pas=mix(pas,vec3(.86),li*.85);}
   diffuseColor.rgb*=mix(pas,tie,smoothstep(.12,.75,vH+(l-.17)*1.2*step(.01,vH)));diffuseColor.a*=1.-smoothstep(uF.x,uF.y,distance(vW.xy,uC));`)};
 // cuadro fino en el centro y cuatro tiras alrededor
 const g=new T.PlaneGeometry(L,L,N-1,N-1),hue=new Float32Array(N*N);g.setAttribute('hueco',new T.BufferAttribute(hue,1));
 const cen=new T.Mesh(g,mat);cen.position.z=Z0;cen.receiveShadow=true;cen.frustumCulled=false;gr.add(cen);
 const F=170000,H=L/2;for(const[x,y,w,h]of[[0,(F+H)/2,2*F,F-H],[0,-(F+H)/2,2*F,F-H],[(F+H)/2,0,F-H,L],[-(F+H)/2,0,F-H,L]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,Z0);m.receiveShadow=true;gr.add(m)}
 const ht=new Float32Array(N*N),sale=new Float32Array(N*N),cuando=new Float32Array(N*N),ruido=Float32Array.from({length:N*N},az);
 const th=new T.DataTexture(sale,N,N,T.RedFormat,T.FloatType);th.needsUpdate=true;u.uH.value=th;
 // hojas de pasto: siguen a la cámara y se acuestan donde el suelo se hundió
 const PER=1150,NB=14000,hoja=new T.InstancedBufferGeometry();hoja.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,-.7,0,.55,.7,0,.55,0,0,1]),3));hoja.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1,0,0,1,0,0,1,0,0,1]),3));hoja.setIndex([0,1,2,1,3,2,2,3,4]);
 const da=new Float32Array(NB*4),db=new Float32Array(NB*2);for(let i=0;i<NB;i++){da.set([az()*PER,az()*PER,az()*6.283,7+az()*az()*15],4*i);db.set([az(),az()],2*i)}hoja.setAttribute('da',new T.InstancedBufferAttribute(da,4));hoja.setAttribute('db',new T.InstancedBufferAttribute(db,2));hoja.instanceCount=NB;
 const mh=new T.MeshLambertMaterial({side:T.DoubleSide});mh.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec4 da;attribute vec2 db;uniform vec2 uOff,uC;uniform sampler2D uH;uniform float uK;varying vec3 vT;`).replace('#include <begin_vertex>',`vec2 c=mod(da.xy-uOff-uC+${PER/2}.,${PER}.)-${PER/2}.+uC;float h=0.;ivec2 k=ivec2(round((c.x+${H}.)/${D}.),round((${H}.-c.y)/${D}.));if(k.x>=0&&k.y>=0&&k.x<${N}&&k.y<${N})h=texelFetch(uH,k,0).r;
   float ap=1.-.93*smoothstep(.6,5.,-h),bo=1.-smoothstep(${PER*.33},${PER*.49},distance(c,uC)),al=da.w*uK*ap*bo,z=position.z;vec2 e=vec2(cos(da.z),sin(da.z)),f=vec2(-e.y,e.x);
   vec3 transformed=vec3(c+e*position.x*.75*bo+f*z*z*da.w*(.25+db.x*.6+(1.-ap)*.8)*bo,${Z0}+h+al*z-.2);vT=mix(vec3(.09,.17,.04),mix(vec3(.17,.31,.07),vec3(.3,.39,.12),db.y),z*.8+.2);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vT;').replace('#include <color_fragment>','diffuseColor.rgb*=vT*1.35;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;')};
 const hojas=new T.Mesh(hoja,mh);hojas.frustumCulled=false;hojas.receiveShadow=true;gr.add(hojas);
 // terrones
 const NT=260,tg=new T.IcosahedronGeometry(1,0),tm=new T.InstancedMesh(tg,new T.MeshStandardMaterial({color:'#5a3d26',roughness:1,flatShading:true}),NT);tm.frustumCulled=false;tm.castShadow=true;gr.add(tm);let ter=[];
 let caso=null,hecho=-1,C=null;const pon=(k)=>{const P=C.P,Q=C.Q,o=k*C.n*3;for(let e=0;e<Q.length;e+=4){const a=o+Q[e]*3,b=o+Q[e+1]*3,c=o+Q[e+2]*3,d=o+Q[e+3]*3;if(P[a+2]>=0&&P[b+2]>=0&&P[c+2]>=0&&P[d+2]>=0)continue;
  for(let u=.125;u<1;u+=.25)for(let v=.125;v<1;v+=.25){const A=(1-u)*(1-v),B=u*(1-v),E=u*v,F=(1-u)*v,w=A*P[a+2]+B*P[b+2]+E*P[c+2]+F*P[d+2];if(w>=0)continue;const ix=Math.round((A*P[a]+B*P[b]+E*P[c]+F*P[d]+H)/D),iy=Math.round((H-A*P[a+1]-B*P[b+1]-E*P[c+1]-F*P[d+1])/D);if(ix<1||iy<1||ix>N-2||iy>N-2)continue;const j=iy*N+ix;if(w<ht[j]){if(ht[j]===0)cuando[j]=C.tt[k];ht[j]=w}}}};
 const tmp=new Float32Array(N*N),borr=new Float32Array(N*N),R=5;
 let hondo=0;function levanta(borde=1){ // el borde se levanta un poco alrededor del hueco
  for(let y=0;y<N;y++){let s=0;for(let x=-R;x<N;x++){if(x+R<N)s-=ht[y*N+x+R];if(x-R-1>=0)s+=ht[y*N+x-R-1];if(x>=0)tmp[y*N+x]=s/(2*R+1)}}
  for(let x=0;x<N;x++){let s=0;for(let y=-R;y<N;y++){if(y+R<N)s+=tmp[(y+R)*N+x];if(y-R-1>=0)s-=tmp[(y-R-1)*N+x];if(y>=0)borr[y*N+x]=s/(2*R+1)}}
  const P=g.attributes.position.array,Q=g.attributes.normal.array;for(let j=0;j<N*N;j++){const d=-ht[j],r=d>0?0:borde*Math.min(9,borr[j]*.45);sale[j]=d>0?-d+(ruido[j]-.5)*Math.min(2.2,d*.3):r*(.6+ruido[j]*.8);hue[j]=d>0?Math.min(1,d/5):Math.min(.7,r/7);P[3*j+2]=sale[j]}
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const j=y*N+x,a=sale[j-1]-sale[j+1],b=sale[j+N]-sale[j-N],n=1/Math.hypot(a,b,2*D);Q[3*j]=a*n;Q[3*j+1]=b*n;Q[3*j+2]=2*D*n}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=g.attributes.hueco.needsUpdate=th.needsUpdate=true}
 function limpia(){ht.fill(0);cuando.fill(0);hecho=-1}
 const fin=c=>c.nf-1,cual=(c,t)=>{let k=-1;while(k<c.nf-1&&c.tt[k+1]<=t)k++;return k};
 function prepara(c){C=c;caso=c;limpia();for(let k=0;k<=fin(c);k++)pon(k);semilla=11+c.a;const b=[];let sx=0,sy=0,n=0;for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const j=y*N+x;if(ht[j]<-2){sx+=x;sy+=y;n++;if(!(ht[j-1]&&ht[j+1]&&ht[j-N]&&ht[j+N]))b.push(j)}}sx/=n||1;sy/=n||1;
  ter=b.length?Array.from({length:NT},()=>{const j=b[Math.floor(az()*b.length)],x=j%N,y=(j-x)/N,a=Math.atan2(sy-y,x-sx)+(az()-.5)*1.1,e=.55+az()*.8,v=.8+az()*az()*5.5,t0=cuando[j]+az()*Math.max(.3,c.tt[c.kF]-cuando[j]);return{x:x*D-H,y:H-y*D,vx:v*Math.cos(e)*Math.cos(a),vy:v*Math.cos(e)*Math.sin(a),vz:v*Math.sin(e),t0,r:.9+az()*az()*3.6,w:az()*.05,p:az()*6}}):[];limpia();levanta()}
 const M=new T.Matrix4(),q=new T.Quaternion(),ej=new T.Vector3(.6,.64,.48),po=new T.Vector3(),es=new T.Vector3();
 // hueco del golpe: huella final (81 x 81 puntos en 300 mm) que aparece a medida que el rover se hunde
 const hf=new Float32Array(N*N);let maxH=0,ya=-1;
 function huella(c){caso=null;hondo=0;maxH=Math.max(...c.hunde);ya=-1;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=(x*D-H+150)/300*80,b=(H-y*D+150)/300*80;let v=0;if(a>=0&&b>=0&&a<80&&b<80){const i=a|0,j=b|0,f=a-i,g=b-j,h=c.hue;v=(h[j*81+i]*(1-f)*(1-g)+h[j*81+i+1]*f*(1-g)+h[(j+1)*81+i]*(1-f)*g+h[(j+1)*81+i+1]*f*g)/4}hf[y*N+x]=v}
  semilla=11+c.a;const bo=[];let sx=0,sy=0,n=0;for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const j=y*N+x;if(hf[j]>2){sx+=x;sy+=y;n++;if(!(hf[j-1]>1&&hf[j+1]>1&&hf[j-N]>1&&hf[j+N]>1))bo.push(j)}}sx/=n||1;sy/=n||1;
  ter=bo.length?Array.from({length:NT},()=>{const j=bo[Math.floor(az()*bo.length)],x=j%N,y=(j-x)/N,a=Math.atan2(sy-y,x-sx)+(az()-.5)*1.1,e=.5+az()*.8,v=.8+az()*az()*6;return{x:x*D-H,y:H-y*D,vx:v*Math.cos(e)*Math.cos(a),vy:v*Math.cos(e)*Math.sin(a),vz:v*Math.sin(e),t0:.15+az()*2,r:.9+az()*az()*3.8,w:az()*.05,p:az()*6}}):[]}
 function pisa(s,t){s=Math.min(s,maxH);if(Math.abs(s-ya)>.15||s===0&&ya!==0){ya=s;for(let j=0;j<N*N;j++)ht[j]=hf[j]>.2?Math.min(0,maxH-s-hf[j]):0;levanta(Math.min(1,s/20))}
  tm.visible=t>=0;if(t<0)return;for(let i=0;i<NT;i++){const p=ter[i];let q_=t>50?999:t-(p?.t0??1e9);if(q_<0)M.makeScale(0,0,0);else{const cae=(p.vz+Math.sqrt(p.vz*p.vz+2*G*4))/G;q_=Math.min(q_,cae);po.set(p.x+p.vx*q_,p.y+p.vy*q_,Z0+2+p.vz*q_-G*q_*q_/2);M.compose(po,q.setFromAxisAngle(ej,p.p+p.w*q_),es.set(p.r,p.r*.8,p.r))}tm.setMatrixAt(i,M)}tm.instanceMatrix.needsUpdate=true}
 return{u,mat,hojas,gr,huella,pisa,off:u.uOff.value,
  alto(x,y){const ix=Math.round((x+H)/D),iy=Math.round((H-y)/D);return ix<0||iy<0||ix>=N||iy>=N?0:ht[iy*N+ix]},
  // hueco liso, como el del golpe, para la vista de arranque
  hueco(p){tm.visible=false;if(p===hondo)return;hondo=p;caso=null;limpia();if(p)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=Math.hypot(x*D-H,H-y*D);ht[y*N+x]=-p*Math.exp(-Math.pow(r/120,4));if(ht[y*N+x]>-.2)ht[y*N+x]=0}levanta(p?0:1);tm.visible=false},
  // deja el suelo como está en el instante t (ms) del golpe; c=null lo deja plano
  mueve(c,t,x=0,y=0,lejos=1){if(c&&hondo)hondo=0;u.uC.value.set(x,y);u.uF.value.set(700*lejos,2300*lejos);if(!c){if(caso||hondo){caso=null;hondo=0;limpia();levanta()}tm.visible=false;return}
   if(c!==caso)prepara(c);const k=cual(c,t);if(k<hecho){limpia();if(k<0)levanta()}if(k>hecho&&k>=0){for(let i=hecho+1;i<=k;i++)pon(i);hecho=k;levanta()}
   tm.visible=mat.opacity===1;for(let i=0;i<NT;i++){const p=ter[i];let s=t-(p?.t0??1e9);if(s<0){M.makeScale(0,0,0)}else{const cae=(p.vz+Math.sqrt(p.vz*p.vz+2*G*4))/G;s=Math.min(s,cae);po.set(p.x+p.vx*s,p.y+p.vy*s,Z0+2+p.vz*s-G*s*s/2);M.compose(po,q.setFromAxisAngle(ej,p.p+p.w*s),es.set(p.r,p.r*.8,p.r))}tm.setMatrixAt(i,M)}tm.instanceMatrix.needsUpdate=true}}}
