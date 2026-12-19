// Cristian Camargo Filho, CHORDS v0.1 (2026), equations 2, 7 and 8.
// https://doi.org/10.5281/zenodo.25396337 · Recalculate the published curve.
// This display uses the original xz section, in percentage points of bulk density.
;(()=>{
'use strict'
const Z=-Math.sqrt(5)*.01926, U=(-Z+Math.sqrt(15)*.00306)/2
function local(x,z){
 const s=x*x+z*z
 return 100*(U*x*x+Z*z*z)*(3.5-15*s+77*s*s/6)
}
function mean(z){
 const c=z*z
 return 100*4*c/45*(Z*(12-74*c+77*c*c)+U*(1-c)*(11*c-6))
}
const stops=[[-6,3,57,54],[-2.4,0,108,100],[0,250,248,239],[2.4,171,67,28],[6,109,33,7]]
function section(size,r){
 // Cache the continuous cross section. Only the measurement line moves.
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d'), image=ctx.createImageData(size,size)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=(i+.5-size/2)/r,z=(size/2-j-.5)/r
  if(x*x+z*z>1)continue
  const v=Math.max(-6,Math.min(6,local(x,z)))
  const k=v<-2.4?0:v<0?1:v<2.4?2:3, a=stops[k],b=stops[k+1]
  const p=(v-a[0])/(b[0]-a[0]), pos=4*(j*size+i)
  for(let channel=0;channel<3;channel++)
   image.data[pos+channel]=a[channel+1]*(1-p)+b[channel+1]*p
  image.data[pos+3]=255
 }
 ctx.putImageData(image,0,0)
 return canvas
}
function mount(sample,pt){
 const $=id=>document.getElementById(id), L=(en,br)=>pt?br:en
 const fmt=(n,d)=>n.toFixed(d).replace('.',L('.',',')).replace('-','−')
 const {rows,marks}=sample
 const canvas=$('disk'),ctx=canvas.getContext('2d'),origin=canvas.width/2,R=origin*.864
 const field=section(canvas.width,R)
 const slider=$('offset'), buttons=$('presets')
 const options=[['diameter',L('Center','Centro')],['zero_1',L('1st zero','1º zero')],
  ['half','R/√2'],['maximum',L('Peak','Pico')],['zero_2',L('2nd zero','2º zero')]]
 // Same plotting window as the printed figure. Preserve full precision at both roots.
 const last=rows.findIndex(row=>row[0]>.9)-1
 slider.max=last
 buttons.innerHTML=options.map(([key,title])=>'<button type="button" data-row="'+marks[key]+'">'+title+'</button>').join('')
 const px=z=>8+188*z/.9, py=pp=>71-49*pp
 $('curve').setAttribute('d',rows.slice(0,last+1).map(([z,pp],k)=>(k?'L':'M')+px(z).toFixed(3)+' '+py(pp).toFixed(3)).join(''))
 function draw(z){
  const half=R*Math.sqrt(1-z*z), y=-z*R
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(field,0,0)
  ctx.save()
  ctx.translate(origin,origin)
  const line=(x1,y1,x2,y2,ink,width)=>{
   ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2)
   ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke()
  }
  ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.strokeStyle='#e7efed';ctx.lineWidth=2;ctx.stroke()
  for(let i=0;i<120;i++){
   line(0,R+10,0,R+(i%10?18:30),'#86a7ad',i%10?1.4:3)
   ctx.rotate(Math.PI/60)
  }
  ctx.setLineDash([5,9])
  line(0,-R,0,R,'#172e4277',2)
  line(-R,0,R,0,'#172e4277',2)
  ctx.setLineDash([])
  for(const [ink,width] of [['#fff',10],['#102d40',5]])line(-half,y,half,y,ink,width)
  for(const x of [-half,half]){
   ctx.beginPath();ctx.arc(x,y,11,0,2*Math.PI)
   ctx.fillStyle='#112f44';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke()
  }
  ctx.restore()
 }
 function select(i){
  const [z,pp]=rows[i], nullReading=[marks.diameter,marks.zero_1,marks.zero_2].includes(i)
  const value=nullReading?0:pp
  const height=fmt(z,6)+' R',contrast=(value>0?'+':'')+fmt(value,6)
  slider.value=i
  slider.setAttribute('aria-valuetext',height)
  $('height').textContent=height
  $('contrast').textContent=contrast+L(' pp',' p.p.')
  $('interpret').textContent=nullReading?L('Equal averages','Médias iguais'):
    value>0?L('A is denser on average','A tem maior média'):L('B is denser on average','B tem maior média')
  $('cursor').setAttribute('d','M'+px(z)+' 8V112')
  $('reading').setAttribute('cx',px(z))
  $('reading').setAttribute('cy',py(value))
  canvas.setAttribute('aria-label',L('Density difference in the xz section. Chord height ','Diferença de densidade no plano xz. Altura da corda ')+height)
  for(const b of buttons.querySelectorAll('button'))b.setAttribute('aria-pressed',Number(b.dataset.row)===i)
  draw(z)
 }
 slider.oninput=()=>select(Number(slider.value))
 for(const b of buttons.querySelectorAll('button'))b.onclick=()=>select(Number(b.dataset.row))
 select(marks.half)
}
function sample(){
 // The two noncentral zeros and the extrema come from Q(c) and (c Q(c))′.
 const a=77*Z-11*U,b=-74*Z+17*U,c=12*Z-6*U
 function roots(a,b,c){
  return [-1,1].map(k=>Math.sqrt((-b+k*Math.sqrt(b*b-4*a*c))/(2*a))).sort((u,v)=>u-v)
 }
 const [zero_1,zero_2]=roots(a,b,c), [minimum,maximum]=roots(3*a,2*b,c)
 const special={diameter:0,zero_1,zero_2,minimum,maximum,half:Math.SQRT1_2}
 const grid=Array.from({length:1000},(_,i)=>i/1000)
 const zs=[...new Set([...grid,...Object.values(special)])].sort((u,v)=>u-v)
 return {rows:zs.map(z=>[z,mean(z)]),marks:Object.fromEntries(Object.entries(special).map(([k,z])=>[k,zs.indexOf(z)]))}
}
window.overviewChord={local,mean,mount,sample}
})()
