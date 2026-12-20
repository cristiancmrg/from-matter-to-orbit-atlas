// From Matter to Orbit · Cristian Camargo Filho (2026). The studies link to their published editions.
;(()=>{
'use strict'
const $=id=>document.getElementById(id)
const pt=(new URLSearchParams(location.search).get('lang') || navigator.language || 'en').startsWith('pt')
const lang=pt?'pt':'en', L=(en,br)=>pt?br:en
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num=(x,d=2)=>x.toFixed(d).replace('.',L('.',','))

const link=(url,text)=>'<a href="'+esc(url)+'">'+esc(text)+'</a>'
const published=window.atlasPapers, papers=new Map(published.map(p=>[p.id,p]))
document.documentElement.lang=L('en','pt-BR')
document.title=L('From Matter to Orbit · Research atlas','Da matéria à órbita · Atlas de pesquisa')
if(pt)for(const el of document.querySelectorAll('[data-pt]'))el.textContent=el.dataset.pt
$('language').textContent=L('PT','EN')
$('language').hreflang=L('pt-BR','en')
$('read').textContent=L('Explore '+papers.size+' papers ↓','Ver os '+papers.size+' artigos ↓')
window.overviewChord.mount(window.overviewChord.sample(),pt)

const illustrations=[
 '<circle cx="40" cy="28" r="22"/><ellipse cx="40" cy="28" rx="22" ry="8"/><ellipse cx="40" cy="28" rx="10" ry="22"/><path d="M18 28H4m58 0h14M40 6V1m0 49v5"/><circle cx="29" cy="21" r="3" class="dot"/>',
 '<g transform="rotate(-20 40 28)"><ellipse cx="40" cy="28" rx="36" ry="19"/><circle cx="19" cy="28" r="6" class="dot"/><circle cx="66" cy="15" r="3" class="point"/><path d="M66 15 48 9m5-2-5 2 3 4"/></g>',
 '<circle cx="40" cy="28" r="23"/><circle cx="40" cy="28" r="15" stroke-dasharray="2 3"/><path d="M17 28h46M22 14h36M40 5v46"/><circle cx="58" cy="14" r="3" class="dot"/><circle cx="22" cy="14" r="3" class="dot"/>'
]
const volumes=[
 ['I',L('Matter and gravity','Matéria e gravidade'),L('At 1.5 radii from the center, how well do N equal masses sampled independently represent a uniform sphere? The predicted relative RMS error scales as 1/√N.', 'A 1,5 raio do centro, com que precisão N massas iguais amostradas de forma independente representam uma esfera uniforme? O erro relativo RMS teórico varia como 1/√N.')],
 ['II',L('Gravity and orbit','Gravidade e órbita'),L('Choose a tangential speed for a circular orbit using an estimate of gravity. In the true Keplerian field, the eccentricity equals the absolute fractional error.', 'Escolha a velocidade tangencial para uma órbita circular usando uma estimativa da gravidade. No campo kepleriano verdadeiro, a excentricidade é o módulo do erro relativo.')],
 ['III',L('Orbit and interior','Órbita e interior'),L('Even knowing the gravitational field outside a sphere can leave many interiors compatible. In the example above, compare the contrast with twice the measurement error.', 'Mesmo conhecendo o campo exterior de uma esfera, muitos interiores podem ser compatíveis. No exemplo acima, compare o contraste com o dobro do erro de medição.')]
]
const knobs=[
 [L('Number of points','Número de pontos'),4,12,2,12],
 [L('Gravity error','Erro de gravidade'),-20,20,1,10],
 [L('Error at R/√2','Erro em R/√2'),0,100,1,50]
]
$('volumesList').innerHTML=volumes.map(([id,title,copy],i)=>{
 const [label,min,max,step,value]=knobs[i]
 return '<article><div class="instrument"><span class="roman">'+id+'</span><svg width="80" height="56" viewBox="0 0 80 56" aria-hidden="true">'+illustrations[i]+'</svg></div>'+
 '<h3>'+title+'</h3><p>'+copy+'</p><div class="knob"><label for="v'+i+'">'+label+'<b id="value'+i+'"></b></label>'+
 '<input type="range" id="v'+i+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'">'+
 '<output for="v'+i+'" id="out'+i+'"></output></div>'+
 link('#paper-'+(i===2?'CHORDS':id),L('View paper','Ver artigo')+' →')+'</article>'
}).join('')
function illustrate(i){
 const input=$('v'+i), x=Number(input.value)
 const unit=L(' pp',' p.p.')
 let val, result
 if(i===0){
  // Scale the rounded predictions printed in volume I for N = 4096.
  const scale=Math.sqrt(4096/(2**x))
  val=String(2**x)
  result=L('Potential ≈ ','Potencial ≈ ')+num(.5223*scale,3)+'%'+L(' · radial acceleration ≈ ',' · aceleração radial ≈ ')+num(1.2382*scale,3)+'%'
 }else if(i===1){
  val=(x>0?'+':'')+x+'%'
  result=L('Eccentricity','Excentricidade')+' = '+num(Math.abs(x)/100)
 }else{
  val=num(x/100)+unit
  const gap=window.overviewChord.mean(Math.SQRT1_2)
  result=(2*x/100<gap?L('Separate intervals','Intervalos separados'):L('Overlapping intervals','Intervalos sobrepostos'))+L(' · contrast ',' · contraste ')+num(gap,4)+unit
 }
 input.setAttribute('aria-valuetext',val)
 $('value'+i).textContent=val
 $('out'+i).textContent=result
}
knobs.forEach((_,i)=>{ $('v'+i).oninput=()=>illustrate(i);illustrate(i) })

const questions={
 I:L('How many points represent a sphere?','Quantos pontos representam uma esfera?'),
 II:L('How does a gravity error change the orbit?','Como o erro na gravidade altera a órbita?'),
 MAXIMUM:L('Where is the first maximum in stellar mass?','Onde fica o primeiro máximo de massa estelar?'),
 EXTERIOR:L('Can different interiors produce the same field?','Interiores distintos podem gerar o mesmo campo?'),
 CHORDS:L('Can every diameter miss a difference?','Todos os diâmetros podem ocultar a diferença?'),
 SPIN:L('What can rotation reveal?','O que a rotação pode revelar?'),
 PATH:L('Where should the second probe go?','Onde colocar a segunda sonda?'),
 SADDLES:L('Are the five equilibria saddles?','Os cinco equilíbrios são selas?'),
 TRACE4:L('Where should we take a fourth reading?','Onde fazer a quarta leitura?'),
 CHANNEL:L('What does a solid sample add?','O que uma amostra de sólidos acrescenta?'),
 BLIND:L('Does knowing the mass reveal the interior?','Conhecer a massa revela o interior?'),
 FUSION:L('Which false alarms survive every convex mix?','Quais alarmes persistem ao combinar os limiares?'),
 CUTS:L('Can we plan cuts before sampling?','Podemos planejar os cortes antes da coleta?')
}
const groups=[
 [L('Foundations','Fundamentos'),['I','II','MAXIMUM']],
 [L('Interiors','Interiores'),['EXTERIOR','CHORDS','SPIN','BLIND']],
 [L('Probes and geometry','Sondas e geometria'),['PATH','SADDLES','TRACE4']],
 [L('Samples and cuts','Amostras e cortes'),['CHANNEL','FUSION','CUTS']]
]
const order=groups.flatMap(g=>g[1])
groups.unshift([L('All','Todos'),[...order,...published.map(p=>p.id).filter(k=>!order.includes(k))]])

// Separate print releases keep the exact filenames of the deposited PDFs.
const printBase='https://github.com/cristiancmrg/from-matter-to-orbit-atlas/releases/download/print-2026-12-20-'
const languages=[lang.toUpperCase(),L('PT','EN')]
function printOptions(p) {
 return languages.map(k=>{
  const name=new URL(p.pdf[k]).pathname.split('/').pop()
  const title=k==='PT'?'Português':'English'
  return '<div class="actions" role="group" aria-label="'+title+' · '+p.id+'">'+
   '<span class="code">'+title+'</span>'+
   link(printBase+'color/'+name,L('Color PDF','PDF colorido'))+
   link(printBase+'bw/'+name,L('Black and white PDF','PDF preto e branco'))+'</div>'
 }).join('')
}

$('filters').setAttribute('aria-label',L('Study topics','Temas de estudo'))
$('filters').innerHTML=groups.map(([title,items],i)=>'<button type="button" data-group="'+i+'">'+title+' <span>'+items.length+'</span></button>').join('')
$('articles').innerHTML=order.map(id=>{
 const p=papers.get(id)
 return '<details id="paper-'+id+'"><summary><span class="code">'+id+'</span><span>'+esc(questions[id])+'</span></summary>'+
  '<div class="entry"><h3>'+esc(p['title_'+lang])+'</h3><p>'+esc(p['summary_'+lang])+'</p>'+
  '<p class="eyebrow">'+L('Print edition · 20 Dec 2026','Edição de impressão · 20 dez. 2026')+'</p>'+
  printOptions(p)+
  '<p class="eyebrow">'+L('Original preprint · Zenodo','Preprint original · Zenodo')+'</p>'+
  '<div class="actions">'+link('https://doi.org/'+p.doi,'DOI '+p.doi+' ↗')+
  languages.map(k=>link(p.pdf[k],'PDF '+k)).join('')+
  (p.kit?link(p.kit,L('Reproduction kit','Kit de reprodução')):'')+
  link('#paper-'+id,L('Permalink','Link direto'))+'</div></div></details>'
}).join('')
function filter(i){
 for(const b of $('filters').querySelectorAll('button'))b.setAttribute('aria-pressed',Number(b.dataset.group)===i)
 for(const id of order)$('paper-'+id).hidden=!groups[i][1].includes(id)
}
for(const b of $('filters').querySelectorAll('button'))b.onclick=()=>filter(Number(b.dataset.group))
filter(0)
window.drawAtlasGraph($('map'),published,pt)
function route(){
 const hash=location.hash
 $('language').href=L('?lang=pt-BR','?lang=en')+hash
 const id=hash.slice(7)
 if(!hash.startsWith('#paper-')||!papers.has(id))return
 const card=$('paper-'+id)
 if(card.hidden)filter(0)
 card.open=true
 card.scrollIntoView({block:'start'})
}
window.addEventListener('hashchange',route)
document.addEventListener('click',event=>{
 const anchor=event.target.closest('a')
 if(anchor&&anchor.hash===location.hash&&anchor.getAttribute('href')===location.hash)route()
})
route()
})()
