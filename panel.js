{ // panel derecho: fichas, pasos, compras y navegación por #hash
const $=q=>document.querySelector(q),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SEC=[['piezas','Piezas'],['huevo','Huevo'],['construir','Construir'],['compras','Costo'],['videos','Videos'],['falta','Falta']].filter(s=>s[0]!=='videos'||VIDEOS.length);
$('nav').innerHTML=SEC.map(([i,t])=>`<a href="#${i}" id="n-${i}">${t}</a>`).join('');
$('#lp').innerHTML=PIEZAS.map(p=>`<li><button data-id="${p.id}"><i class="pt" style="background:${p.c}"></i><span>${p.t}</span><span>${p.mat.split(/, | y | de \d|:/)[0]}</span></button></li>`).join('');
$('#lh').innerHTML=HUEVO.map((p,i)=>`<li><button data-i="${i}"><b>${i+1}. ${p[0]}</b>${p[1]}</button></li>`).join('');
$('#lc').innerHTML=CONSTRUIR.map((p,i)=>`<li><button data-i="${i}"><b>${i+1}. ${p[0]}</b>${p[1]}</button></li>`).join('');
$('#tc').innerHTML=COMPRAS.map(c=>`<tr><td>${esc(c[0])}<br><span class="mut">${c[3]?`<a href="${esc(c[3])}">${c[2]}</a>`:c[2]}</span></td><td>${c[1].toLocaleString('es-CO').replace(/\./g,' ')}</td></tr>`).join('');
$('#lv').innerHTML=VIDEOS.map(v=>`<figure><video src="${v[0]}.mp4" poster="${v[0]}.jpg" controls loop muted playsinline preload="none" aria-label="${v[1]}"></video><figcaption><b>${v[1]}.</b> ${v[2]}</figcaption></figure>`).join('');
$('#lf').innerHTML=FALTA.map(f=>`<li><b>${f[0]}</b>${f[1]}</li>`).join('');
const P=window.PANEL={sec:'piezas',paso:{huevo:0,construir:0},pieza:null,oir:()=>{}};
P.elegir=(id,mover=true)=>{P.pieza=id;const p=PIEZAS.find(x=>x.id===id),f=$('#ficha');f.hidden=!p;$('#intro').hidden=!!p;
 if(p){f.innerHTML=`<h3>${p.t}</h3><dl><dt>Material</dt><dd>${esc(p.mat)}</dd><dt>Cómo se hace</dt><dd>${p.como}</dd><dt>Por qué</dt><dd>${p.por}</dd><dt>Precio</dt><dd>${p.precio}</dd><dt>Masa</dt><dd>${p.masa}</dd></dl><button class="bt" id="quitar" style="margin-bottom:10px">Quitar selección</button>`;$('#quitar').onclick=()=>P.elegir(null);
  if(P.sec!=='piezas')location.hash='piezas';if(mover)(matchMedia('(max-width:860px)').matches?0:$('.body').scrollTo({top:0}))}
 P.oir('pieza')};
$('#lp').onclick=e=>{const b=e.target.closest('button');if(b)P.elegir(b.dataset.id)};
const pasos=(s,i)=>{const l=$(s==='huevo'?'#lh':'#lc'),n=l.children.length;P.paso[s]=Math.max(0,Math.min(n-1,i));[...l.querySelectorAll('button')].forEach((b,j)=>j===P.paso[s]?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));P.oir('paso')};
for(const s of['huevo','construir']){const d=$('#s-'+s);d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i)pasos(s,+b.dataset.i);if(b.dataset.p)pasos(s,P.paso[s]+ +b.dataset.p)})}
const ir=()=>{const h=location.hash.slice(1);P.sec=SEC.some(s=>s[0]===h)?h:'piezas';for(const[i]of SEC){$('#s-'+i).hidden=i!==P.sec;$('#n-'+i).setAttribute('aria-current',i===P.sec)}
 $('#n-'+P.sec).scrollIntoView({block:'nearest',inline:'nearest'});$('.body').scrollTop=0;if(P.paso[P.sec]!=null)pasos(P.sec,P.paso[P.sec]);P.oir('sec')};
addEventListener('hashchange',ir);P.ir=ir;ir();
}
