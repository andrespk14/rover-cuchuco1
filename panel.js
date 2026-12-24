{ // panel derecho: fichas, pasos, compras y navegación por #hash
const $=q=>document.querySelector(q),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SEC=[['piezas','Piezas'],['armar','Armado'],['etapas','Etapas'],['caidas','Caídas'],['huevo','Huevo'],['compras','Costo'],['videos','Videos'],['falta','Falta']].filter(s=>s[0]!=='videos'||VIDEOS.length);
$('nav').innerHTML=SEC.map(([i,t])=>`<a href="#${i}" id="n-${i}">${t}</a>`).join('');
$('#lp').innerHTML=PIEZAS.map(p=>`<li><button data-id="${p.id}"><i class="pt" style="background:${p.c}"></i><span>${p.t}</span><span>${p.mat.split(/, | y | de \d|:/)[0]}</span></button></li>`).join('');
$('#lh').innerHTML=HUEVO.map((p,i)=>`<li><button data-i="${i}"><b>${i+1}. ${p[0]}</b>${p[1]}</button></li>`).join('');
$('#lc').innerHTML=ARMADO.map((p,i)=>`<li><button data-i="${i}"><b>${i+1}. ${p.t}</b></button><div class="det" hidden><p class="mut"><b>Se necesita:</b> ${p.h}.</p><ul>${p.x.map(x=>`<li>${x}</li>`).join('')}</ul><p class="ok"><b>Antes de seguir:</b> ${p.r}</p></div></li>`).join('');
// etapas: lo marcado queda guardado en este navegador
const guarda={leer(){try{return JSON.parse(localStorage.getItem('etapas')||'[]')}catch{return[]}},poner(v){try{localStorage.setItem('etapas',JSON.stringify(v))}catch{}}};let hechas=guarda.leer();if(!Array.isArray(hechas))hechas=[];
const pintaEtapas=()=>{$('#le').innerHTML=ETAPAS.map((e,i)=>{const n=e.pasa.length,ok=k=>hechas.includes(i+'-'+k),todo=e.pasa.every((_,k)=>ok(k)),lib=i===0||ETAPAS.slice(0,i).every((a,j)=>a.pasa.every((_,k)=>hechas.includes(j+'-'+k)));
 return`<li class="${todo?'lista-ok':''}"><button data-i="${i}"><b>${i+1}. ${e.t}</b><span class="mut">${todo?'Cumplida':lib?`Faltan ${n-e.pasa.filter((_,k)=>ok(k)).length} de ${n}`:'Espera a la etapa anterior'}</span></button><div class="det" hidden><h4>Qué se arma</h4><p>${e.hace}</p><h4>Qué se prueba</h4><ul>${e.prueba.map(x=>`<li>${x}</li>`).join('')}</ul><h4>Pasa si cumple todo</h4>${e.pasa.map((x,k)=>`<label class="chk"><input type="checkbox" data-k="${i}-${k}" ${ok(k)?'checked':''} ${lib?'':'disabled'}><span>${x}</span></label>`).join('')}<h4>Si falla</h4><p>${e.falla}</p></div></li>`}).join('')};pintaEtapas();
$('#le').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;hechas=e.target.checked?[...hechas,k]:hechas.filter(x=>x!==k);guarda.poner(hechas);pintaEtapas();pasos('etapas',P.paso.etapas,false);$(`[data-k="${k}"]`)?.focus()});
Promise.all(['caidas.json','vuelos.json'].map(u=>fetch(u).then(r=>r.json()))).then(([c,v])=>{window.VUELOS=v;window.CAIDAS=c;$('#ld').innerHTML=c.map((p,i)=>`<li><button data-i="${i}"><b>${p.t}</b>Se entierra ${String(p.h).replace('.',',')} mm y rebota a ${String(p.reb).replace('.',',')} m/s</button>${window.RES.det(p,i)}</li>`).join('');window.RES.marca();$('#tg').innerHTML=c.map(p=>`<tr><td>${p.t}</td>${p.g.map(g=>`<td>${g.toLocaleString('es-CO').replace(/\./g,' ')}</td>`).join('')}</tr>`).join('');if(P.sec==='caidas')pasos('caidas',P.paso.caidas,false)}).catch(()=>{$('#ld').innerHTML='<li>No se pudieron cargar las caídas. Recarga la página.</li>'});
$('#tc').innerHTML=COMPRAS.map(c=>`<tr><td>${esc(c[0])}<br><span class="mut">${c[3]?`<a href="${esc(c[3])}">${c[2]}</a>`:c[2]}</span></td><td>${c[1].toLocaleString('es-CO').replace(/\./g,' ')}</td></tr>`).join('');
$('#lv').innerHTML=VIDEOS.map(v=>`<figure><video src="${v[0]}.mp4" poster="${v[0]}.jpg" controls loop muted playsinline preload="none" aria-label="${v[1]}"></video><figcaption><b>${v[1]}.</b> ${v[2]}</figcaption></figure>`).join('');
const co=v=>typeof v==='number'?String(v).replace('.',','):v;$('#tp').innerHTML=PEOR.map(f=>`<tr>${f.map(v=>`<td>${co(v)}</td>`).join('')}</tr>`).join('');$('#lpe').innerHTML=PEOR_QUE.map(f=>`<li><b>${f[0]}</b>${f[1]}</li>`).join('');
$('#lse').innerHTML=SEGURO.map(f=>`<li><b>${f[0]}</b>${f[1]}</li>`).join('');
$('#lf').innerHTML=FALTA.map(f=>`<li><b>${f[0]}</b>${f[1]}</li>`).join('');
const P=window.PANEL={sec:'piezas',paso:{huevo:0,armar:0,etapas:0,caidas:0},pieza:null,oir:()=>{}};
P.elegir=(id,mover=true)=>{P.pieza=id;const p=PIEZAS.find(x=>x.id===id),f=$('#ficha');f.hidden=!p;$('#intro').hidden=!!p;
 if(p){f.innerHTML=`<h3>${p.t}</h3><dl><dt>Material</dt><dd>${esc(p.mat)}</dd><dt>Cómo se hace</dt><dd>${p.como}</dd><dt>Por qué</dt><dd>${p.por}</dd>${p.fu?`<dt>Resistencia</dt><dd>${p.fu}</dd>`:''}<dt>Precio</dt><dd>${p.precio}</dd><dt>Masa</dt><dd>${p.masa}</dd></dl><button class="bt" id="quitar" style="margin-bottom:10px">Quitar selección</button>`;$('#quitar').onclick=()=>P.elegir(null);
  if(P.sec!=='piezas')location.hash='piezas';if(mover)(matchMedia('(max-width:860px)').matches?0:$('.body').scrollTo({top:0}))}
 P.oir('pieza')};
$('#lp').onclick=e=>{const b=e.target.closest('button');if(b)P.elegir(b.dataset.id)};
const LIS={huevo:'#lh',armar:'#lc',etapas:'#le',caidas:'#ld'};
function pasos(s,i,ver=true){const l=$(LIS[s]),B=[...l.querySelectorAll('button[data-i]')];if(!B.length)return;P.paso[s]=Math.max(0,Math.min(B.length-1,i));B.forEach((b,j)=>{const act=j===P.paso[s];act?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current');const d=b.parentElement.querySelector('.det');if(d)d.hidden=!act});if(s==='caidas')window.RES?.dibuja();
 const m=$('#cont-'+s);if(m)m.textContent=`${P.paso[s]+1} de ${B.length}`;if(ver)irA(B[P.paso[s]].parentElement,s);P.oir('paso')}
for(const s in LIS){const d=$('#s-'+s);d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i)pasos(s,+b.dataset.i);if(b.dataset.p)pasos(s,P.paso[s]+ +b.dataset.p)})}
// deja el paso elegido justo debajo de los botones
function irA(li,s){const cel=matchMedia('(max-width:860px)').matches,bar=$('#s-'+s+' .fija'),alto=(bar?bar.offsetHeight:0)+8,r=li.getBoundingClientRect(),como=matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';
 if(cel)scrollBy({top:r.top-innerHeight*.52-alto,behavior:como});else{const c=$('.body');c.scrollBy({top:r.top-c.getBoundingClientRect().top-alto,behavior:como})}}
P.pasos=pasos;
const ir=()=>{const h=location.hash.slice(1);P.sec=SEC.some(s=>s[0]===h)?h:'piezas';for(const[i]of SEC){$('#s-'+i).hidden=i!==P.sec;$('#n-'+i).setAttribute('aria-current',i===P.sec)}
 $('#n-'+P.sec).scrollIntoView({block:'nearest',inline:'nearest'});$('.body').scrollTop=0;if(P.paso[P.sec]!=null)pasos(P.sec,P.paso[P.sec],false);P.oir('sec')};
addEventListener('hashchange',ir);P.ir=ir;ir();
}
