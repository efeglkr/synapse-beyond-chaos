import {optics} from './signals'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
export const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
export const marks=[0,1.6,3.2,4.8,9.8]
export const loops=['01-origin-loop','02-chaos-loop','03-pattern-loop','awakening','05-perspective-loop']
const reels=['01-to-02','02-to-03','03-to-04','awakening']
export const mobile=matchMedia('(max-width:720px)').matches
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
export function mountFilm(update:(index:number,title:number)=>void){
 const canvas=document.querySelector('canvas')!,ctx=canvas.getContext('2d')!
 const layer=document.querySelector<HTMLCanvasElement>('.fx')!,fx=layer.getContext('2d')!
 const mouse=[0,0],aim=[0,0]
 window.addEventListener('pointermove',e=>{aim[0]=e.clientX/innerWidth-.5;aim[1]=e.clientY/innerHeight-.5})
 const videos=Array.from(document.querySelectorAll('video'))
 const stage=document.querySelector('main')!,copy=document.querySelector<HTMLElement>('.copy')!
 const cache=new Map<number,HTMLImageElement>()
 let lastScan=-1,target=0,current=0,last=0,index=-1,shown=-1,playing=false,paused=false,raf=0,prevTime=0,dir=1
 const posters=loops.map(name=>{let img=new Image();img.src=import.meta.env.BASE_URL+'assets/'+name+'.webp';return img})
 function load(k:number,n:number){
  if(n<0||n>=(k===3?240:36))return
  const id=k*1000+n
  if(!cache.has(id)){
   const im=new Image()
   im.src=import.meta.env.BASE_URL+'assets/'+(mobile?'mobile':'frames')+'/'+reels[k]+'/frame_'+String(n+1).padStart(4,'0')+'.webp'
   cache.set(id,im)
   if(cache.size>70)cache.delete(cache.keys().next().value!)
  }
  return cache.get(id)!
 }
 function resize(){
  canvas.width=mobile?640:1536;canvas.height=canvas.width*9/16;layer.width=canvas.width;layer.height=canvas.height;lastScan=-1;shown=-1
 }
 resize()
 const trigger=ScrollTrigger.create({start:0,end:'max',onUpdate:self=>{target=self.progress*9.8},onRefresh:self=>{target=self.progress*9.8}})
 function draw(im:CanvasImageSource){ctx.drawImage(im,0,0,canvas.width,canvas.height)}
 function tick(now:number){
  raf=requestAnimationFrame(tick)
  const dt=Math.min(65,now-prevTime);prevTime=now
  if(paused)return
  if(playing){
   const end=document.documentElement.scrollHeight-innerHeight
   target=Math.min(9.8,target+dt*(target<4.8?.00017:.00029))
   scrollTo(0,target/9.8*end)
   if(target>=9.799){playing=false;window.dispatchEvent(new Event('filmend'))}
  }
  current=reduced||target>=4.8&&current>=4.8?target:current+(target-current)*(1-Math.exp(-dt/98))
  if(Math.abs(target-current)<.002)current=target
  if(current!==last)dir=current>last?1:-1
  last=current
  const k=Math.min(3,Math.floor(current/1.6+1e-6)),t=k===3?clamp((current-4.8)/5):clamp((current-marks[k])/1.6)
  let i=k===3?t>=.996?4:3:t>.57?k+1:k
  let title=i===3?Math.min(3,Math.floor(t*4)):0
  if(index!==i){
   videos.forEach((v,j)=>{
    if(j===i&&i!==3&&!reduced){if(v.currentTime>0)v.currentTime=0;v.play().catch(()=>{})}
    else v.pause()
   })
   index=i
  }
  if(!reduced){
   mouse.forEach((x,n)=>mouse[n]+=(aim[n]-x)*.05)
   const scan=current>=4.8&&current<9.78?Math.round((current-4.8)*239/5):-1
   if(scan===-1||scan!==lastScan)optics(fx,current,now,mouse)
   lastScan=scan
  }
  update(i,title)
  const fade=k===3?t<.12?1:t>.91?Math.abs(clamp((t-.91)/.086)*2-1):Math.min(1,(.5-Math.abs(t*4%1-.5))*10+.04):Math.max(1-clamp((t-.17)/.25),clamp((t-.73)/.21))
  copy.style.opacity=String(reduced?1:fade)
  copy.style.transform='translateY('+((1-fade)*(i===k?-18:18))+'px)'
  stage.style.setProperty('--progress',String(k===3?3+t:k+t))
  const s=clamp((t-.24)/.66)
  if(!reduced&&((k===3&&i!==4)||(k<3&&s>0&&s<1))){
   const f=Math.round((k===3?t:s)*(k===3?239:35))
   const im=load(k,f)!
   for(let h=1;h<=7;h++){load(k,f+h*dir);if(h<3)load(k,f-h*dir)}
   if(im.naturalWidth&&shown!==k*1000+f){draw(im);shown=k*1000+f}
   else if(!im.naturalWidth&&shown===-1&&posters[k].naturalWidth)draw(posters[k])
  }else{
   const v=videos[i]
   if(!reduced&&v.readyState>=2){
    draw(v)
    // Ease the live loop into its registered plate at either end of a reel.
    const mix=k<3?(t<.5?clamp((t-.1)/.14):clamp((1-t)/.1)):0
    if(mix>0&&posters[i].naturalWidth){ctx.globalAlpha=mix;draw(posters[i]);ctx.globalAlpha=1}
    shown=-2
   }
   else if(posters[i].naturalWidth){draw(posters[i]);shown=-2}
   if(!reduced&&i<4)for(let h=0;h<5;h++)load(i,h)
  }
 }
 raf=requestAnimationFrame(tick)
 return {play(value:boolean){playing=value},pause(value:boolean){paused=value;videos.forEach((v,j)=>{if(value)v.pause();else if(j===index&&!reduced)v.play().catch(()=>{})})},destroy(){cancelAnimationFrame(raf);trigger.kill()}}
}
