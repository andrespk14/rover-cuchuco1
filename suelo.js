// Suelo de la simulación: piso liso con cuadrícula de 10 cm y de 1 m. El hueco sale del cálculo.
import * as T from 'three';
const N=161,L=480,D=L/(N-1),Z0=-73.4;
export function crearSuelo(S){
 const u={uOff:{value:new T.Vector2()},uC:{value:new T.Vector2()},uF:{value:new T.Vector2(900,2600)},uH:{value:null},uS:{value:0},uCe:{value:0}};
 const gr=new T.Group();S.add(gr);
 const mat=new T.MeshStandardMaterial({color:'#fff',roughness:1,transparent:true});
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float hueco;varying float vH;varying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvH=hueco;vW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vH;varying vec3 vW;uniform vec2 uOff,uC,uF;uniform float uS,uCe;
float malla(vec2 q,float p,float an){vec2 w=fwidth(q),d=abs(fract(q/p-.5)-.5)*p;vec2 l=1.-smoothstep(w*an*.5,w*(an*.5+1.),d);return max(l.x,l.y)*(1.-smoothstep(.05,.18,max(w.x,w.y)/p));}`).replace('#include <map_fragment>',`vec2 q=vW.xy+uOff;vec3 pi=vec3(.80,.825,.79);pi=mix(pi,vec3(.56,.60,.55),malla(q,100.,.6)*.75);pi=mix(pi,vec3(.33,.38,.33),malla(q,1000.,1.2)*.8);
   vec3 ti=mix(vec3(.62,.50,.37),vec3(.52,.36,.22),uS);diffuseColor.rgb*=mix(pi,ti*mix(1.,.8,malla(q,20.,.5)),uCe>.5?0.:smoothstep(.1,.6,vH));diffuseColor.a*=1.-smoothstep(uF.x,uF.y,distance(vW.xy,uC));`)};
 // cuadro fino en el centro y cuatro tiras alrededor
 const g=new T.PlaneGeometry(L,L,N-1,N-1),hue=new Float32Array(N*N);g.setAttribute('hueco',new T.BufferAttribute(hue,1));
 const cen=new T.Mesh(g,mat);cen.position.z=Z0;cen.receiveShadow=true;cen.frustumCulled=false;gr.add(cen);
 const F=170000,H=L/2;for(const[x,y,w,h]of[[0,(F+H)/2,2*F,F-H],[0,-(F+H)/2,2*F,F-H],[(F+H)/2,0,F-H,L],[-(F+H)/2,0,F-H,L]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,Z0);m.receiveShadow=true;gr.add(m)}
 const ht=new Float32Array(N*N),sale=new Float32Array(N*N);
 const th=new T.DataTexture(sale,N,N,T.RedFormat,T.FloatType);th.needsUpdate=true;u.uH.value=th;
 const tmp=new Float32Array(N*N),borr=new Float32Array(N*N),R=5;
 let hondo=0;function levanta(borde=1){ // el borde se levanta un poco alrededor del hueco
  for(let y=0;y<N;y++){let s=0;for(let x=-R;x<N;x++){if(x+R<N)s-=ht[y*N+x+R];if(x-R-1>=0)s+=ht[y*N+x-R-1];if(x>=0)tmp[y*N+x]=s/(2*R+1)}}
  for(let x=0;x<N;x++){let s=0;for(let y=-R;y<N;y++){if(y+R<N)s+=tmp[(y+R)*N+x];if(y-R-1>=0)s-=tmp[(y-R-1)*N+x];if(y>=0)borr[y*N+x]=s/(2*R+1)}}
  const P=g.attributes.position.array,Q=g.attributes.normal.array;for(let j=0;j<N*N;j++){const d=-ht[j],r=d>0?0:borde*Math.min(9,borr[j]*.45);sale[j]=d>0?-d:r;hue[j]=d>0?Math.min(1,d/5):Math.min(.7,r/7);P[3*j+2]=sale[j]}
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const j=y*N+x,a=sale[j-1]-sale[j+1],b=sale[j+N]-sale[j-N],n=1/Math.hypot(a,b,2*D);Q[3*j]=a*n;Q[3*j+1]=b*n;Q[3*j+2]=2*D*n}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=g.attributes.hueco.needsUpdate=th.needsUpdate=true}
 // hueco del golpe: huella final (81 x 81 puntos en 300 mm) que aparece a medida que el rover se hunde
 const hf=new Float32Array(N*N);let maxH=0,ya=-1;
 function huella(c){hondo=0;maxH=Math.max(...c.hunde);ya=-1;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=(x*D-H+150)/300*80,b=(H-y*D+150)/300*80;let v=0;if(a>=0&&b>=0&&a<80&&b<80){const i=a|0,j=b|0,f=a-i,g=b-j,h=c.hue;v=(h[j*81+i]*(1-f)*(1-g)+h[j*81+i+1]*f*(1-g)+h[(j+1)*81+i]*(1-f)*g+h[(j+1)*81+i+1]*f*g)/4}hf[y*N+x]=v}}
 function pisa(s){s=Math.min(s,maxH);if(Math.abs(s-ya)>.15||s===0&&ya!==0){ya=s;for(let j=0;j<N*N;j++)ht[j]=hf[j]>.2?Math.min(0,maxH-s-hf[j]):0;levanta(Math.min(1,s/20))}}
 // hueco liso, como el del golpe, para la vista de arranque; 0 lo deja plano
 function hueco(p){if(p===hondo&&ya===-1)return;hondo=p;ya=-1;ht.fill(0);if(p)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=Math.hypot(x*D-H,H-y*D),h=-p*Math.exp(-Math.pow(r/120,4));ht[y*N+x]=h>-.2?0:h}levanta(p?0:1)}
 levanta();
 return{u,mat,gr,huella,pisa,hueco,off:u.uOff.value}}
