import {view} from './space'
import {createOptics} from './optics/render'
import {createFallbackEye} from './optics/eye-fallback'
import {pointerPose} from './optics/pointer'

export const chapters=[
 ['The Origin','Synapse'],
 ['The Chaos','Chaos is only a matter of perspective.'],
 ['The Pattern','There is a pattern in everything.'],
 ['The Awakening','One signal breaks the pattern.'],
 ['A New Perspective','The world has not changed. The way we see it has.'],
 ['The Signal','Understand the signal.'],
 ['The Connection','Predict the next pulse.'],
 ['Intelligence','See beyond the chaos.']
] as const
export const last=chapters.length-1
export const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const clamp=(v:number,min=0,max=1)=>Math.min(max,Math.max(min,v))
const file=(i:number,type='webp')=>import.meta.env.BASE_URL+'assets/film/'+i+'.'+type

// Older GPUs can decode the same animation directly into a composited video layer.
// Seek only after the previous seek has finished. Autoplay uses the media clock.
function createReels(root:HTMLElement){
 const videos=new Map<number,HTMLVideoElement>()
 let visible:HTMLVideoElement|undefined
 let previous=-1,requested=-1,blocked=-1,looping=-1
 const get=(k:number)=>{
  if(videos.has(k))return videos.get(k)!
  const v=document.createElement('video')
  v.muted=true; v.defaultMuted=true; v.playsInline=true; v.disablePictureInPicture=true
  v.preload='auto';v.src=file(k,'mp4')
  v.className='reel'
  const present=()=>{
   if(k!==requested||v.seeking||v.readyState<2||visible===v)return
   visible?.classList.remove('live')
   v.classList.add('live');visible=v
  }
  v.addEventListener('timeupdate',()=>{
   if(looping===k&&!v.seeking&&!v.paused&&v.currentTime>=4)v.currentTime=0
  })
  v.addEventListener('seeked',present)
  v.addEventListener('playing',present)
  v.addEventListener('error',()=>{if(visible===v){v.classList.remove('live');visible=undefined}})
  root.appendChild(v)
  videos.set(k,v)
  return v
 }
 function stop(){videos.forEach(v=>{if(!v.paused)v.pause()})}
 function render(p:number,auto:boolean,moving:boolean,rate=1){
  const atMark=Math.abs(p-Math.round(p))<.001
  const k=atMark?Math.round(p):Math.floor(p)
  requested=k
  const v=get(k)
  if(k!==previous){
   stop()
   for(const [id,el] of videos){
    if(Math.abs(id-k)>1){
     if(el===visible)visible=undefined
     el.remove();el.removeAttribute('src');el.load();videos.delete(id)
    }
   }
   previous=k;blocked=-1
  }
  const idle=k===last||(!auto&&atMark&&!moving)
  looping=idle?k:-1
  const desired=idle?0:4+6*(p-k)
  if(v.readyState>=1&&!v.seeking){
   const delta=Math.abs(v.currentTime-desired)
   if(idle){
    if(v.currentTime>=3.994||v.ended)v.currentTime=0
   }else if(delta>(auto?.17:.016)){
    v.currentTime=clamp(desired,0,9.978)
   }
   if(idle||auto){
    if(v.playbackRate!==(auto?rate:1))v.playbackRate=auto?rate:1
    if(v.paused&&!v.ended&&blocked!==k)v.play().catch((err)=>{if(err.name==='NotAllowedError')blocked=k})
   }else if(!v.paused)v.pause()
  }
  if(v.readyState>=2&&!v.seeking&&v!==visible){
   visible?.classList.remove('live')
   v.classList.add('live')
   visible=v
  }
  if(visible!==v&&visible?.paused&&atMark){
   visible?.classList.remove('live')
   visible=undefined
  }
  if(k<last&&(p-k>.49||auto)&&v.readyState>=3)get(k+1)
 }
 return {render,stop,destroy(){stop();videos.forEach(v=>v.remove());videos.clear()}}
}

export function mountFilm(update:(index:number)=>void,onEnd:(finished:boolean)=>void, soundFrame?:()=>{position:number;reelRate:number}|null|undefined){
 const root=document.querySelector<HTMLElement>('.screen')!
 const layer=document.querySelector<HTMLCanvasElement>('.world')!
 const copy=document.querySelector<HTMLElement>('.copy')!
 const rail=document.querySelector<HTMLElement>('nav')!
 const poster=document.querySelector<HTMLImageElement>('.still')!
 const mouseTracking=matchMedia('(hover: hover) and (pointer: fine)')
 let gpu:ReturnType<typeof createOptics>=null,reels:ReturnType<typeof createReels>|undefined
 let paused=false,disposed=false,playing=false,raf=0,lastTime=0,clock=0,index=-1
 let scrollMax=1,goal=0,p=0,width=0,height=0,narrow=false
 let input:{x:number;y:number}|undefined,x=0,y=0,pupil=.45,strength=0,travel:{from:number,to:number,duration:number,time:number}|undefined
 let opacity=1,stillTime=0,rendered=-1
 let touchOrigin:{x:number;y:number}|undefined
 let fallbackEye:ReturnType<typeof createFallbackEye>
 const fail=()=>{
  if(disposed||reels||reduced)return
  poster.src=file(Math.round(p))
  layer.classList.remove('live')
  gpu?.dispose();gpu=null
  reels=createReels(root)
 }
 const readScroll=()=>{if(!playing&&!travel)goal=clamp(window.scrollY/scrollMax)*last}
 const resize=()=>{
  scrollMax=Math.max(1,document.documentElement.scrollHeight-innerHeight)
  width=Math.max(1,root.clientWidth);height=Math.max(1,root.clientHeight)
  narrow=matchMedia('(max-aspect-ratio: 6/5)').matches
  readScroll()
 }
 const pointer=(e:PointerEvent)=>{
  if(!reduced&&mouseTracking.matches&&e.pointerType==='mouse'&&e.isPrimary){
   input={x:e.clientX,y:e.clientY}
  }
 }
 const leave=(e:PointerEvent)=>{
  if(e.pointerType==='mouse'&&e.relatedTarget===null)input=undefined
 }
 const touchStart=(e:TouchEvent)=>{
  const finger=e.touches[0]
  touchOrigin=finger?{x:finger.clientX,y:finger.clientY}:undefined
 }
 const move=(n:number)=>window.scrollTo({top:scrollMax*n/last,behavior:'instant'})
 const stop=()=>{
  if(playing||travel){travel=undefined;playing=false;goal=p;move(p);onEnd(false)}
 }
 const cancel=(e:Event)=>{
  if(view.enabled&&(e.type==='touchmove'||e.type==='wheel')&&(e.target as Element)?.closest?.('.orbit-pad'))return
  if(e.type==='keydown'&&!['ArrowDown','ArrowUp','PageDown','PageUp','End','Home',' '].includes((e as KeyboardEvent).key))return
  if(e.type==='touchmove'){
   const finger=(e as TouchEvent).touches[0]
   if(!finger||!touchOrigin)return
   const across=Math.abs(finger.clientX-touchOrigin.x)
   const vertical=Math.abs(finger.clientY-touchOrigin.y)
   if(vertical<20||vertical<across*1.15)return
  }
  if((e.target as Element)?.closest?.('dialog')||(e.type==='touchmove'&&(e.target as Element)?.closest?.('button')))return
  stop()
 }
 const wake=()=>{lastTime=0;if(!document.hidden&&!paused&&!raf)raf=requestAnimationFrame(tick);else if(document.hidden){
  reels?.stop()
  if(playing){playing=false;onEnd(false)}
 }}
 function tick(now:number){
  raf=0
  if(paused||disposed||document.hidden)return
  raf=requestAnimationFrame(tick)
  const ms=lastTime?Math.max(0,now-lastTime):0
  lastTime=now
  const before=p
  let syncedFrame:ReturnType<NonNullable<typeof soundFrame>>
  if(travel){
   travel.time+=ms
   const u=clamp(travel.time/travel.duration)
   p=goal=travel.from+(travel.to-travel.from)*u*u*(3-2*u)
   if(u>=1){p=goal=travel.to;travel=undefined}
   move(p)
  }else if(playing){
   syncedFrame=soundFrame?.()
   if(syncedFrame===undefined)p=Math.min(last,p+ms/(reels?6000:8000))
   else if(syncedFrame)p=Math.max(p,syncedFrame.position)
   goal=p
   move(p)
   if(p>=last){playing=false;onEnd(true)}
  }else{
   p+=reduced?goal-p:(goal-p)*(1-Math.exp(-ms/116))
   if(Math.abs(goal-p)<.00045)p=goal
  }
  if(!playing&&!travel&&Math.abs(Math.round(p)-p)<.0005&&Math.abs(goal-p)<.0005)p=Math.round(p)
  const change=Math.abs(before-p)
  const i=Math.round(p)
  const motion=change>.00005||!!travel
  stillTime=motion?0:stillTime+ms
  if(i!==index){
   index=i;update(i)
   if(!gpu||!layer.classList.contains('live'))poster.src=file(i)
  }
  if(rendered!==p){
   rail.style.setProperty('--progress',String(p/last))
   rendered=p
  }
  const fraction=Math.abs(i-p)
  const fade=reduced||stillTime>260?1:clamp((.473-fraction)/.244)
  const next=Math.abs(opacity-fade)<.003?fade:opacity+(fade-opacity)*(1-Math.exp(-ms/(fade<opacity?43:104)))
  if(next!==opacity){
   opacity=next
   copy.style.opacity=String(next)
   copy.style.transform='translate3d(0,'+((1-next)*(p>i?-14:14))+'px,0)'
  }
  view.tick(ms,p)
  const shift=narrow?0:.16*view.immersion*clamp(7-p)
  if(reels||reduced){
   root.style.translate=shift>.0001?-100*shift+'% 0':''
   root.style.maskImage=shift>.0001?'linear-gradient(to left,transparent,black '+(shift*118)+'%,black)':''
   root.style.transformOrigin=narrow?'49% 50%':'71.1% 50%'
   root.style.scale=view.zoom===1?'':String(view.zoom)
   root.style.setProperty('--turn-x',String((i===4?0:y*-16)+view.tilt*23)+'deg')
   root.style.setProperty('--turn-y',String((i===4?0:x*19)+Math.sin(view.yaw)*32)+'deg')
  }
  if(reduced)return
  clock+=Math.min(ms,90)*.001
  const easing=1-Math.exp(-ms/115)
  let centerX=width*(narrow?.486:.711-shift),centerY=height*.5,extent=Math.min(width,height)*.52
  if(reels&&narrow){
   // The portrait crop enlarges the reel and keeps its focal point at 49% of the screen.
   centerX=width*.492
  }
  if(!mouseTracking.matches)input=undefined
  if(Math.abs(4-p)<.055){
   root.style.setProperty('--turn-x','0deg')
   root.style.setProperty('--turn-y','0deg')
  }
  const gaze=view.cursor??input
  const target=gaze?pointerPose(gaze.x,gaze.y,centerX,centerY,extent):{x:0,y:0,pupil:.45}
  x+=(target.x-x)*easing
  y+=(target.y-y)*easing
  pupil+=(target.pupil-pupil)*easing
  strength+=((gaze?1:0)-strength)*easing
  if(gpu){
   try{
    const ready=gpu.render({p,t:clock,x,y,w:width,h:height,portrait:narrow,pupil:strength>.015?pupil:-1},now)
    if(ready&&!layer.classList.contains('live'))layer.classList.add('live')
   }catch{fail()}
  }
  if(reels){
   // Resting near a chapter plays its breathing cycle, even after fractional scroll input.
   const resting=!playing&&!motion&&stillTime>360&&fraction<.105
   const holding = syncedFrame === null || syncedFrame?.reelRate === 0
   reels.render(resting?i:p,playing&&!holding,motion,syncedFrame?.reelRate)
   if(strength>.015&&Math.abs(4-p)<.055&&!fallbackEye)fallbackEye=createFallbackEye(root)
   fallbackEye?.render(strength>.015&&Math.abs(4-p)<.055,x,y,pupil,now)

  }
 }
 resize();p=goal
 if(!reduced){
  try{gpu=createOptics(layer,fail)}catch{fail()}
  if(!gpu)fail()
 }
 const events:[string,EventListener][]=[
  ['resize',resize],['scroll',readScroll],['pointermove',pointer as EventListener],
  ['pointerout',leave as EventListener],['touchstart',touchStart as EventListener],
  ['wheel',cancel],['touchmove',cancel],['keydown',cancel]
 ]
 events.forEach(([key,fn])=>window.addEventListener(key,fn,{passive:true}))
 document.addEventListener('visibilitychange',wake)
 raf=requestAnimationFrame(tick)
 return {
  position(){return p},
  play(value:boolean){
   travel=undefined
   if(value&&p>last-.004){p=goal=0;move(0)}
   playing=value;goal=p;lastTime=0
   return p
  },
  go(to:number){
   playing=false
   if(reduced||Math.abs(p-to)<.002||(reels&&Math.abs(p-to)>1.1)){travel=undefined;p=goal=to;move(to);return}
   lastTime=0;travel={from:p,to,duration:Math.min(4200,(view.enabled?1210:940)+Math.abs(to-p)*880),time:0}
  },
  pause(value:boolean){
   paused=value
   if(value){cancelAnimationFrame(raf);raf=0;reels?.stop()}
   else {resize();wake()}
  },
  destroy(){
   disposed=true;cancelAnimationFrame(raf);reels?.destroy();fallbackEye?.destroy();gpu?.dispose()
   events.forEach(([key,fn])=>window.removeEventListener(key,fn))
   document.removeEventListener('visibilitychange',wake)
  }
 }
}
