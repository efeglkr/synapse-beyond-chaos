import React,{useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {view,flight,impact} from '../space'
import {particles,sky,uniforms} from './particles'
import type {StarBuffers} from './shapes'
import {body,radiance} from './light'

export function dispose(group:T.Object3D){
 group.traverse(obj=>{
  if(!(obj instanceof T.Mesh||obj instanceof T.Points||obj instanceof T.Line))return
  obj.geometry.dispose()
  const m=obj.material
  m.map?.dispose();m.uniforms?.surface?.value.dispose();m.dispose()
 })
}
function build(i:number,buffers?:StarBuffers){
 const group=new T.Group(),u=uniforms()
 const cloud=particles(i,u,buffers)
 group.add(cloud)
 const base=new T.Group()
 base.add(group)
 let lens:ReturnType<typeof radiance>|undefined
 const planets:T.Mesh[]=[]
 function ring(radius:number,color:number,alpha:number,thickness=.002){
  const line=new T.Mesh(new T.RingGeometry(radius,radius+thickness,180),
   new T.MeshBasicMaterial({side:T.DoubleSide,color,transparent:true,opacity:alpha,depthWrite:false}))
  line.userData.opacity=alpha
  line.rotation.x=-Math.PI/2
  return line
 }
 if(i===0||i===6||i===2||i===3)group.add(radiance(u,[4.5,0,2.3,1.85,0,0,3.3][i],[0xffeac7,0,0xffd8ae,0x8fcfff,0,0,0xc7eaff][i]))
 if(i===4||i===5){
  const size=i===4?.253:1.17
  const star=body(u,'sun',size)
  group.add(star,radiance(u,size*4.34,0xff9616,'sun'));planets.push(star)
  if(i===4){
   const names=['mercury','venus_atmosphere','earth_daymap','mars','jupiter','saturn','uranus','neptune']
   const dist=[.51,.74,.97,1.19,1.59,1.97,2.28,2.61],radii=[.039,.062,.071,.052,.145,.118,.078,.076]
   names.forEach((name,k)=>{
    const theta=[.2,2.9,4.94,1.1,3.57,6.09,2.45,.74][k]
    const planet=body(u,name,radii[k])
    planet.position.set(Math.cos(theta)*dist[k],0,Math.sin(theta)*dist[k])
    planet.rotation.z=k===5?.43:.19
    if(k===5)for(let j=0;j<10;j++)planet.add(ring(.145+j*.009,0xf7d399,j===6?.08:.54,.008))
    group.add(planet,ring(dist[k],0xd8cdad,.36,.003));planets.push(planet)
   })
   group.add(radiance(u,1.9,0xff8e43))
  }
 }
 if(i===7){lens=radiance(u,5.96,0xffa33e,'lens');group.add(lens)}
 const tilt=[.1,-.06,.52,.13,.5,0,.28,.14][i]
 const roll=[0,-.24,-.22,-.61,-.16,0,.3,.16][i]
 function animate(t:number,fade:number,burst:number,sand:number,px:number,py:number,height:number,swing:number){
  u.time.value=t;u.fade.value=fade;u.blast.value=burst;u.scatter.value=sand;u.pointer.value.set(px*2-1,1-py*2);u.pixels.value=height
  const turn=view.yaw
  group.rotation.order='ZXY'
  group.rotation.set(tilt+view.tilt*.83+.056*Math.sin(t*.15)+swing*.17,
    turn+t*(i===4?.021:.051)+swing*.42,roll+swing*.4)
  if(lens)lens.material.uniforms.angle.value=roll+.1*Math.sin(t*.21)+view.tilt*.47+turn*.35
  for(const obj of planets)obj.rotation.y=t*(i===5?.04:.13)
  if(i===4)group.traverse(o=>{if(o.userData.opacity)((o as T.Mesh).material as T.Material).opacity=o.userData.opacity*fade*Math.max(0,1-burst*3-sand)})
  base.scale.setScalar(([.94,1.07,1.05,.91,.88,1,.99,1.17][i])*(1+.022*Math.sin(.43*t)))
 }
 return {base,animate}
}
function run(canvas:HTMLCanvasElement,initial:number){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.setClearColor(0x02040b)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.038,140)
 const world=uniforms(),{stars,sphere}=sky(scene,world)
 let scattering=0,index=initial,active=build(index),old:typeof active|undefined,start=0,burst=-1e5,sand=-1e5,px=.5,py=.5,frame=0,prev=0,elapsed=0,quality=1,avg=16
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 scene.add(active.base)
 // Warm the next shapes off the rendering thread. Direct jumps still work synchronously.
 const cache=new Map<number,StarBuffers>()
 const loader=new Worker(new URL('./shapes.worker.ts',import.meta.url),{type:'module'})
 loader.onmessage=({data})=>cache.set(data.index,data.buffers)
 for(let j=1;j<=8;j++)loader.postMessage({index:(initial+j)%8,compact:innerWidth<700})
 function clear(){
  if(old){scene.remove(old.base);dispose(old.base);old=undefined}
 }
 function change(next:number){
  if(index===next)return
  clear();old=active;active=build(next,cache.get(next));scene.add(active.base)
  start=performance.now();index=next;burst=sand=-1e5;view.reset()
 }
 flight.explode=()=>{
  burst=performance.now();impact()
  if(!reduced){
   const wave=document.createElement('div')
   wave.className='shock-front'
   canvas.after(wave)
   setTimeout(()=>wave.remove(),2100)
  }
 }
 flight.disperse=(x,y)=>{sand=performance.now();px=x;py=y}
 const ease=(v:number)=>v<=0?0:v>=1?1:v*v*(3-2*v)
 function draw(now:number){
  const dt=prev?Math.min(100,now-prev):16;prev=now
  avg+=.052*(dt-avg)
  if(avg>31&&quality>.64){quality*=.87;avg=19}
  if(avg<15&&quality<.96){quality=Math.min(1,quality+.04);avg=18}
  const w=innerWidth,h=innerHeight
  const d=Math.min(Math.max(devicePixelRatio,1.22),Math.sqrt(3456000/(w*h)))*quality
  if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){
   renderer.setSize(w*d,h*d,false);camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  elapsed+=dt*.001*(reduced?.02:1)
  const t=elapsed
  view.tick(dt,index)
  const travel=old?ease((now-start)/(reduced?180:2150)):1
  const warp=Math.sin(travel*Math.PI),swing=Math.sin(index*2.39)*warp
  const entry=old?1-travel:0
  const range=Math.max(1,1.04/camera.aspect)
  const distance=4.52*range/Math.pow(view.zoom,1.19)
  camera.position.set(.08*Math.sin(t*.37)+swing*.45,.065*Math.cos(t*.31),distance)
  camera.lookAt(.019*Math.sin(t*.35),0,0)
  camera.rotateZ(swing*.35)
  if(!reduced&&elapsed<2.7&&!old&&index===initial){
   camera.position.z+=range*5.2*(1-ease(elapsed/2.7))
  }
  world.warp.value=warp;world.time.value=t;world.pixels.value=canvas.height
  sphere.rotation.y=view.yaw*.52+t*.011+warp*.52
  stars.rotation.set(view.tilt*.58+t*.008,view.yaw*.64+t*.015+warp*.32,view.yaw*.09)
  const age=(now-burst)*.001
  const explosion=ease(age/.94)*(1-ease((age-1.44)/2.4))

  scattering+=((1-ease((now-sand-460)/1850))-scattering)*(1-Math.exp(-dt/124))
  const drift=scattering
  active.base.position.set(entry*swing*1.8,entry*Math.cos(index)*.72,-entry*entry*11*range)
  active.animate(t,ease((travel-.19)/.6),explosion,drift,px,py,canvas.height,swing)
  if(old){
   const arc=warp*range
   // Each destination has its own approach, from a bank across the galactic
   // disc to an ecliptic sweep into the Sun and a plunge into the horizon.
   const lateral=[0,.39,-.65,.22,-.32,.09,-.14,0][index]
   const elevation=[.3,.14,-.44,-.65,.24,.02,.45,0][index]
   old.base.position.set(lateral*arc,elevation*arc,travel*distance*1.55)
   camera.rotateZ([-.4,.12,.63,-.38,.23,-.07,.34,.79][index]*warp)
   old.animate(t,1-ease((travel-.26)/.49),0,0,.5,.5,canvas.height,swing)
   if(travel>=1)clear()
  }
  renderer.render(scene,camera)
  frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw)
 return {change,stop(){cancelAnimationFrame(frame);loader.terminate();cache.clear();dispose(scene);renderer.dispose();renderer.forceContextLoss();delete flight.explode;delete flight.disperse}}
}
export default function Cosmos({index}:{index:number}){
 const canvas=useRef<HTMLCanvasElement>(null),engine=useRef<ReturnType<typeof run>|null>(null)
 const [failed,set]=useState(false)
 useEffect(()=>{
  try{engine.current=run(canvas.current!,index)}catch{set(true)}
  return ()=>engine.current?.stop()
 },[])
 useEffect(()=>engine.current?.change(index),[index])
 return <><canvas className="universe" ref={canvas}/>{failed&&<p className="noGL">Bu yolculuk için WebGL 2 gerekiyor. Tarayıcıda donanım hızlandırmayı açıp tekrar dene.</p>}</>
}
