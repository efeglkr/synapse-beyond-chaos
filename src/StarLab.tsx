import React,{useRef,useState,useEffect} from 'react'
import {flight,view} from './space'
import type {analyze} from './analysis'
type Point=[number,number,number]
type Data=ReturnType<typeof analyze>
const palette=['#ffcb7b','#88cdfb','#bda4ff','#ff5541']
function sprite(color:string){
 const c=document.createElement('canvas');c.width=c.height=96
 const g=c.getContext('2d')!,fill=g.createRadialGradient(48,48,0,48,48,48)
 fill.addColorStop(0,'white');fill.addColorStop(.09,'#fff');fill.addColorStop(.14,color)
 fill.addColorStop(.26,color+'80');fill.addColorStop(.53,color+'30');fill.addColorStop(1,color+'00')
 g.fillStyle=fill;g.fillRect(0,0,96,96);g.strokeStyle=color+"9c";g.lineWidth=1.4;g.beginPath();g.moveTo(48,14);g.lineTo(48,82);g.moveTo(14,48);g.lineTo(82,48);g.stroke()
 return c
}
function atlas(canvas:HTMLCanvasElement,data:Data,cutoff:number,choose:(n:number)=>void){
 const ctx=canvas.getContext('2d')!
 const glows=palette.map(sprite)
 const coords=data.z.map((row,i):Point=>[row[0],row[1]??(i/data.rows.length-.5)*4,row[2]??(data.scores[i]-.5)*10])
 const stars=Array.from({length:2100},():Point=>[(Math.random()-.5)*42,(Math.random()-.5)*42,(Math.random()-.5)*42])
 const buffer=coords.map(()=>[0,0,0])
 const target=[0,0,0],position=[0,0,0],keys=new Set<string>()
 const reset=()=>{target.fill(0);choose(-1);chosen=-1;view.reset()}
 const pan=(dx:number,dy:number,dz:number)=>{
  const a=view.yaw+.57,b=view.tilt-.26
  const depth=dz*Math.cos(b)-dy*Math.sin(b)
  target[0]+=dx*Math.cos(a)-depth*Math.sin(a)
  target[1]+=dy*Math.cos(b)+dz*Math.sin(b)
  target[2]+=depth*Math.cos(a)+dx*Math.sin(a)
  for(let i=0;i<3;i++)target[i]=Math.max(-18,Math.min(18,target[i]))
 }
 let chosen=-1,frame=0,prev=0
 function focus(i:number){
  if(!coords[i])return
  chosen=i;choose(i)
  coords[i].forEach((v,k)=>target[k]=v)
  view.scale(Math.log(2.28/view.zoom))
 }
 flight.pick=(x,y)=>{
  let best=28,closest=-1
  for(let j=0;j<buffer.length;j++){
   const [u,v,z]=buffer[j]
   if(z<=0)continue
   const d=Math.hypot(u-x*innerWidth,v-y*innerHeight)
   if(d<best){closest=j;best=d}
  }
  if(closest>=0)focus(closest)
 }
 flight.pan=pan;flight.home=reset
 const key=(e:KeyboardEvent)=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return
  const k=e.key.toLowerCase()
  if(e.type==='keydown')keys.add(k);else keys.delete(k)
 }
 const blur=()=>keys.clear()
 window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',blur)
 function draw(t:number){
  const ms=prev?Math.min(t-prev,60):16;prev=t
  view.tick(ms,7)
  const speed=ms*.003
  const walk=(positive:string,negative:string)=>speed*(Number(keys.has(positive))-Number(keys.has(negative)))
  if(keys.size)pan(walk('d','a'),walk('e','q'),walk('s','w'))
  for(let i=0;i<3;i++)position[i]+=(target[i]-position[i])*(1-Math.exp(-ms/320))
  const w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
  const a=view.yaw+.57,b=view.tilt-.26,c=Math.cos(a),s=Math.sin(a),v=Math.sin(b),u=Math.cos(b)
  const focal=Math.min(h,w*1.12)*1.04,dist=8.55/view.zoom
  function project(p:Point,out:number[]=[0,0,0]){
   const x=p[0]-position[0],y=p[1]-position[1],z=p[2]-position[2]
   const horizontal=c*x+s*z,depth=-s*x+c*z
   const scale=focal/(dist-v*y-u*depth)
   out[0]=w*.5+horizontal*scale;out[1]=h*.5-(u*y-v*depth)*scale
   out[2]=scale>focal*3?0:scale
   return out
  }
  ctx.fillStyle='#c1daff'
  const star=[0,0,0]
  for(let j=0;j<stars.length;j++){
   const [x,y,z]=project(stars[j],star)
   if(z<=0||x<0||x>w||y<0||y>h)continue
   ctx.globalAlpha=.46+.3*Math.sin(t*.0007+j)
   const size=Math.min(2.5,.56+z*.009)
   ctx.fillRect(x,y,size,size)
  }
  ctx.globalAlpha=1
  function line(p:Point,q:Point,color:string,label=''){
   const A=project(p),B=project(q)
   if(A[2]<=0||B[2]<=0)return
   ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke()
   if(label){ctx.font='12px Manrope';ctx.fillStyle='#ffeecc';ctx.fillText(label,B[0]+6,B[1])}
  }
  for(let n=-3;n<=3;n++){
   line([n,-2,-3],[n,-2,3],'#ffdd991a');line([-3,-2,n],[3,-2,n],'#ffdd991a')
  }
  line([-3,0,0],[3,0,0],'#ddaa6966','X')
  line([0,-2,0],[0,3,0],'#82bcf977','Y')
  line([0,0,-3],[0,0,3],'#b09eff88','Z')
  // Link consecutive samples within a cluster as a faint constellation.
  if(coords.length<1600){
   for(let j=1;j<coords.length;j++)if(data.labels[j-1]===data.labels[j])
    line(coords[j-1],coords[j],palette[data.labels[j]]+'20')
  }
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<coords.length;i++){
   const [x,y,k]=project(coords[i],buffer[i])
   if(k<=0||x<0||x>w||y<0||y>h)continue
   const alert=data.scores[i]>=cutoff
   const r=Math.min(86,Math.max(5,k*(alert?.238:.083)))*(coords.length>2000?.56:1)
   ctx.globalAlpha=alert?.78+.15*Math.cos(t*.003):.48
   ctx.drawImage(glows[alert?3:data.labels[i]],x-r,y-r,r*2,r*2)
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
  if(chosen>=0){
   const [x,y,k]=buffer[chosen]
   if(k>0){
    ctx.strokeStyle='#fffc';ctx.beginPath();ctx.arc(x,y,16,0,Math.PI*2);ctx.stroke()
    ctx.fillStyle='white';ctx.fillText('#'+(chosen+1),x+21,y-10)
   }
  }
  frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw)
 return {focus,moveAxis(k:number,delta:number){
  target[k]=Math.max(-18,Math.min(18,target[k]+delta*.65))
 },stop(){
  cancelAnimationFrame(frame);window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',blur)
  delete flight.pick;delete flight.home;delete flight.pan
 }}
}
export default function StarLab({data,cutoff,names,open}:{data:Data;cutoff:number;names:string[];open:()=>void}){
 const ref=useRef<HTMLCanvasElement>(null),map=useRef<ReturnType<typeof atlas>|null>(null)
 const [n,set]=useState(-1)
 useEffect(()=>{
  set(-1);map.current=atlas(ref.current!,data,cutoff,set)
  return ()=>map.current?.stop()
 },[data,cutoff,names])
 const picked=n>=0&&data.rows[n]
 const axes=[names[0],names[1]||'Satır',names[2]||'Anomali skoru']
 return <>
 <canvas ref={ref} className="universe star-map"/>
 <div lang="tr" className="readout">
  <div className="eyebrow">Synapse　 /　 XYZ</div>
  <h2>{picked?'Satır '+(n+1):'Veri evreni'}</h2>
  <p>{picked?'Küme '+(data.labels[n]+1)+'　·　Skor '+data.scores[n].toFixed(3):data.rows.length+' yıldız　·　'+data.scores.filter(s=>s>=cutoff).length+' anomali'}</p>
  <div className="channels">{axes.map((v,k)=><div key={k}><em>{'XYZ'[k]}</em> {v} {picked&&<strong>{Number((picked[k]??(k===1?n+1:data.scores[n])).toPrecision(4))}</strong>}</div>)}</div>
  <div className="read-actions"><button onClick={open}>CSV ve rapor</button>
  <button onClick={()=>{
   const next=data.scores.findIndex((score,index)=>index>n&&score>=cutoff)
   const first=data.scores.findIndex(score=>score>=cutoff)
   map.current?.focus(next>=0?next:first>=0?first:(n+1)%data.rows.length)
  }}>{data.scores.some(s=>s>=cutoff)?'Anomaliye git':'Sonraki yıldız'}</button></div>
 </div>
 <div className="fly" lang="tr">{['X','Y','Z'].map((axis,k)=><div key={axis}>{[-1,1].map(d=><button key={d} onClick={()=>map.current?.moveAxis(k,d)}>{axis}{d===1?'+':'−'}</button>)}</div>)}</div>
 </>
}
