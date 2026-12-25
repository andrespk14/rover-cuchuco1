{ // panel derecho: fichas, pasos, compras y navegación por #hash
const $=q=>document.querySelector(q),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SEC=[['piezas','Piezas'],['armar','Armado'],['caidas','Caída'],['arranque','Arranque'],['riesgos','Riesgos'],['etapas','Etapas'],['huevo','Huevo'],['compras','Costo'],['falta','Falta']];
$('nav').innerHTML=SEC.map(([i,t])=>`<a href="#${i}" id="n-${i}">${t}</a>`).join('');
$('#lp').innerHTML=PIEZAS.map(p=>`<li><button data-id="${p.id}"><i class="pt" style="background:${p.c}"></i><span>${p.t}</span><span>${p.mat.split(/, | y | de \d|:/)[0]}</span></button></li>`).join('');
$('#lh').innerHTML=HUEVO.map((p,i)=>`<li><button data-i="${i}"><b>${i+1}. ${p[0]}</b>${p[1]}</button></li>`).join('');
$('#lc').innerHTML=ARMADO.map((p,i)=>`<li><button data-i="${i}"><b>${i+1}. ${p.t}</b></button><div class="det" hidden><p class="mut"><b>Se necesita:</b> ${p.h}.</p><ul>${p.x.map(x=>`<li>${x}</li>`).join('')}</ul><p class="ok"><b>Antes de seguir:</b> ${p.r}</p></div></li>`).join('');
// etapas: lo marcado queda guardado en este navegador
const guarda={leer(){try{return JSON.parse(localStorage.getItem('etapas')||'[]')}catch{return[]}},poner(v){try{localStorage.setItem('etapas',JSON.stringify(v))}catch{}}};let hechas=guarda.leer();if(!Array.isArray(hechas))hechas=[];
const pintaEtapas=()=>{$('#le').innerHTML=ETAPAS.map((e,i)=>{const n=e.pasa.length,ok=k=>hechas.includes(i+'-'+k),todo=e.pasa.every((_,k)=>ok(k)),lib=i===0||ETAPAS.slice(0,i).every((a,j)=>a.pasa.every((_,k)=>hechas.includes(j+'-'+k)));
 return`<li class="${todo?'lista-ok':''}"><button data-i="${i}"><b>${i+1}. ${e.t}</b><span class="mut">${todo?'Cumplida':lib?`Faltan ${n-e.pasa.filter((_,k)=>ok(k)).length} de ${n}`:'Espera a la etapa anterior'}</span></button><div class="det" hidden><h4>Qué se arma</h4><p>${e.hace}</p><h4>Qué se prueba</h4><ul>${e.prueba.map(x=>`<li>${x}</li>`).join('')}</ul><h4>Pasa si cumple todo</h4>${e.pasa.map((x,k)=>`<label class="chk"><input type="checkbox" data-k="${i}-${k}" ${ok(k)?'checked':''} ${lib?'':'disabled'}><span>${x}</span></label>`).join('')}<h4>Si falla</h4><p>${e.falla}</p></div></li>`}).join('')};pintaEtapas();
$('#le').addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;hechas=e.target.checked?[...hechas,k]:hechas.filter(x=>x!==k);guarda.poner(hechas);pintaEtapas();pasos('etapas',P.paso.etapas,false);$(`[data-k="${k}"]`)?.focus()});
// golpes y arranques calculados
window.DATOS=Promise.all(['choques.json','arranques.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()}))).then(([c,a])=>{window.CHOQUES=c.casos;window.ARRANQUES=a;
 $('#ld').innerHTML=c.casos.map((p,i)=>`<li><button data-i="${i}"><b>${p.t}</b>${GOLPE[p.a][0]}</button>${window.RES.det(p,i)}</li>`).join('');
 $('#la').innerHTML=a.map((p,i)=>`<li><button data-i="${i}"><b>${p.t}</b>${p.x}</button></li>`).join('');
 for(const s of['caidas','arranque'])if(P.sec===s)pasos(s,P.paso[s],false)}).catch(()=>{$('#ld').innerHTML=$('#la').innerHTML='<li>No se pudo cargar. Recarga la página.</li>'});
const filas=(q,L,cab)=>{$(q).innerHTML=`<thead><tr>${cab.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${L.map(f=>`<tr>${f.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody>`};
filas('#tarr',ARR,['Terreno','Versión 4','Versión 3','Tarda']);filas('#tsub',SUB,['Inclinación','Motor de 0,15 N·m','Motor de 0,24 N·m']);if(SUELOS.length)filas('#tsu',SUELOS,['Caso','Fuerza del suelo','Al huevo','Resultado']);$('#nsu').textContent=NOTA_SUELOS;
$('#tc').innerHTML=COMPRAS.map(c=>`<tr><td>${esc(c[0])}<br><span class="mut">${c[3]?`<a href="${esc(c[3])}">${c[2]}</a>`:c[2]}</span></td><td>${c[1].toLocaleString('es-CO').replace(/\./g,' ')}</td></tr>`).join('');
$('#lprog').innerHTML=PROG.map(f=>`<li><b>${f[0]}</b>${f[1]}</li>`).join('');
$('#lse').innerHTML=SEGURO.map(f=>`<li><b>${f[0]}</b>${f[1]}</li>`).join('');
$('#lf').innerHTML=FALTA.map(f=>`<li><b>${f[0]}</b>${f[1]}</li>`).join('');
// esquema de conexiones: camino de la corriente y tabla de pines
$('#esq').innerHTML=(()=>{const c=(x,y,w,h,t,u='')=>`<rect class="c" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><text class="h" x="${x+w/2}" y="${y+(u?h/2-3:h/2+5)}" text-anchor="middle">${t}</text>${u?`<text x="${x+w/2}" y="${y+h/2+14}" text-anchor="middle">${u}</text>`:''}`,l=(d,k)=>`<path d="${d}" stroke="${k}"/>`,R='#c4302b',A='#2f6fd0';
 return`<svg viewBox="0 0 360 520" role="img" aria-label="Esquema: la batería pasa por el fusible y el interruptor, y de ahí sale al puente H y al regulador de 5 voltios">`+l('M180 52V74 M180 118V140 M180 184V206H90V232 M180 206H270V232 M270 276V300',R)+l('M90 276V404',R)+l('M270 344V404',R)+l('M224 404V376H130V276',A)
 +c(90,8,180,44,'Batería LiPo 2S','7,4 V')+c(90,74,180,44,'Fusible de 3 A','cerca de la batería')+c(90,140,180,44,'Interruptor','tapón de caucho')+c(8,232,164,44,'Puente H TB6612','entra por VM')+c(188,232,164,44,'Diodo y condensador','Schottky, 2200 µF')+c(188,300,164,44,'Regulador MP1584','puesto en 5,0 V')+c(8,404,164,44,'2 motores N20','AO1, AO2, BO1, BO2')+c(188,404,164,44,'ESP32-CAM','pin 5V')+`<text x="180" y="478" text-anchor="middle">Rojo: corriente. Azul: órdenes a los motores.</text><text x="180" y="500" text-anchor="middle">Todas las tierras (GND) van unidas.</text>`+'</svg>'})()+`<table><thead><tr><th>Pin de la ESP32-CAM</th><th>Va a</th></tr></thead><tbody>${PINES.map(p=>`<tr><td>${p[0]}</td><td style="text-align:left;white-space:normal">${p[1]}</td></tr>`).join('')}</tbody></table>`;
const P=window.PANEL={sec:'piezas',paso:{huevo:0,armar:0,etapas:0,caidas:0,arranque:0},pieza:null,riesgos:RIESGOS,riesgo:null,oir:()=>{}};
P.elegir=(id,mover=true)=>{P.pieza=id;const p=PIEZAS.find(x=>x.id===id),f=$('#ficha');f.hidden=!p;$('#intro').hidden=!!p;
 if(p){f.innerHTML=`<h3>${p.t}</h3><dl><dt>Material</dt><dd>${esc(p.mat)}</dd><dt>Cómo se hace</dt><dd>${p.como}</dd><dt>Por qué</dt><dd>${p.por}</dd>${p.fu?`<dt>Resistencia</dt><dd>${p.fu}</dd>`:''}<dt>Precio</dt><dd>${p.precio}</dd><dt>Masa</dt><dd>${p.masa}</dd></dl><button class="bt" id="quitar" style="margin-bottom:10px">Quitar selección</button>`;$('#quitar').onclick=()=>P.elegir(null);
  if(P.sec!=='piezas')location.hash='piezas';if(mover)(matchMedia('(max-width:860px)').matches?0:$('.body').scrollTo({top:0}))}
 P.oir('pieza')};
$('#lp').onclick=e=>{const b=e.target.closest('button');if(b)P.elegir(b.dataset.id)};
const LIS={huevo:'#lh',armar:'#lc',etapas:'#le',caidas:'#ld',arranque:'#la'};
function pasos(s,i,ver=true){const l=$(LIS[s]),B=[...l.querySelectorAll('button[data-i]')];if(!B.length)return;P.paso[s]=Math.max(0,Math.min(B.length-1,i));B.forEach((b,j)=>{const act=j===P.paso[s];act?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current');const d=b.parentElement.querySelector('.det');if(d)d.hidden=!act});if(s==='caidas')window.RES?.dibuja();
 const m=$('#cont-'+s);if(m)m.textContent=`${P.paso[s]+1} de ${B.length}`;if(ver)irA(B[P.paso[s]].parentElement,s);P.oir('paso')}
for(const s in LIS){const d=$('#s-'+s);d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i)pasos(s,+b.dataset.i);if(b.dataset.p)pasos(s,P.paso[s]+ +b.dataset.p)})}
// deja el paso elegido justo debajo de los botones
function irA(li,s){const cel=matchMedia('(max-width:860px)').matches,bar=$('#s-'+s+' .fija'),alto=(bar?bar.offsetHeight:0)+8,r=li.getBoundingClientRect(),como=matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';
 if(cel)scrollBy({top:r.top-innerHeight*.52-alto,behavior:como});else{const c=$('.body');c.scrollBy({top:r.top-c.getBoundingClientRect().top-alto,behavior:como})}}
P.pasos=pasos;
P.rotulo=(t,t0)=>t<t0?'Cae y rueda hasta quedar quieto':`Arranca solo: ${(t-t0).toFixed(1).replace('.',',')} s`;
// riesgos: números sobre el rover y ficha de cada uno
const pintaRiesgos=()=>{const r=P.riesgo;$('#lr').innerHTML=RIESGOS.map((f,i)=>{const a=f===r,[ic,di]=ESTADO[f.e];return`<li><button data-r="${i}" aria-expanded="${a}"><i class="e${f.e}" aria-hidden="true">${i+1}</i><span><b>${f.t}</b><em>${ic} ${di}</em></span></button>${a?`<div class="fd"><dl><dt>Qué puede pasar</dt><dd>${f.pasa}</dd><dt>${f.e===0?'Hasta dónde llega':'Qué se hizo'}</dt><dd>${f.hizo}</dd><dt>Qué falta</dt><dd>${f.falta}</dd><dt>Se prueba en</dt><dd><a href="#etapas" data-e="${f.et-1}">Etapa ${f.et}: ${ETAPAS[f.et-1].t.toLowerCase()}</a></dd></dl></div>`:''}</li>`}).join('');
 $('#pins').innerHTML=RIESGOS.map((f,i)=>`<button data-r="${i}" class="ya e${f.e}${f===r?' sel':''}" aria-label="${i+1}. ${f.t}: ${ESTADO[f.e][1].toLowerCase()}"><span>${i+1}</span></button>`).join('');
 const a=$('#aviso');a.hidden=!r||P.sec!=='riesgos';if(r)a.innerHTML=`<b>${RIESGOS.indexOf(r)+1}. ${r.t}</b><span>${r.hizo}</span><button data-r="${RIESGOS.indexOf(r)}" aria-label="Cerrar">✕</button>`};
const tocaR=(i,mover)=>{const r=RIESGOS[i];P.riesgo=P.riesgo===r?null:r;pintaRiesgos();P.oir('riesgo');if(P.riesgo&&mover)$(`#lr [data-r="${i}"]`).scrollIntoView({block:'nearest',behavior:'smooth'})};
$('.stage').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b)tocaR(+b.dataset.r,!matchMedia('(max-width:860px)').matches)});
$('#lr').addEventListener('click',e=>{const b=e.target.closest('button[data-r]'),a=e.target.closest('a[data-e]');if(b)tocaR(+b.dataset.r);if(a)P.paso.etapas=+a.dataset.e});
{const n=e=>RIESGOS.filter(r=>r.e===e).length;$('#cuenta').textContent=`De ${RIESGOS.length} riesgos, ${n(2)} ya no están en el diseño, ${n(1)} bajaron, ${n(3)} dependen de una prueba y ${n(0)} siguen sin resolver.`}
const ir=()=>{const h=location.hash.slice(1);P.sec=SEC.some(s=>s[0]===h)?h:'piezas';for(const[i]of SEC){$('#s-'+i).hidden=i!==P.sec;$('#n-'+i).setAttribute('aria-current',i===P.sec)}
 P.riesgo=null;pintaRiesgos();$('#n-'+P.sec).scrollIntoView({block:'nearest',inline:'nearest'});$('.body').scrollTop=0;if(P.paso[P.sec]!=null)pasos(P.sec,P.paso[P.sec],false);P.oir('sec')};
addEventListener('hashchange',ir);P.ir=ir;ir();
}
