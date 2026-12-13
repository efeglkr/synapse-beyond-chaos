import React,{useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/cormorant-garamond/latin-400.css'
import {chapters,last,mountFilm} from './film'
import {soundtrackFrame,soundtrackTime} from './soundtrack'
import Lab from './Lab'
import './style.css'
import '@fontsource/manrope/latin-ext-400.css'
import '@fontsource/manrope/latin-ext-600.css'
import '@fontsource/cormorant-garamond/latin-ext-400.css'
import {Guide,Hand,Exit,Spatial} from './Spatial'
import {music,view} from './space'
import './spatial.css'
function Logo(){return <svg viewBox="-25 -25 50 50" width="43" height="43" fill="none" stroke="currentColor">{Array.from({length:18},(_,i)=><ellipse key={i} rx="7.8" ry="21" strokeWidth=".88" transform={`rotate(${i*10})`}/>)}</svg>}
const num=(i:number)=>String(i+1).padStart(2,'0')
const soundPreference = 'synapse-sound'
function defaultSound(){
 try{return localStorage.getItem(soundPreference)!=='off'}catch{return true}
}
function App(){
 const [i,setScene]=useState(0),[panel,setPanel]=useState(''),[auto,setAuto]=useState(false),[sound,setSound]=useState(defaultSound),[waitingForSound,setWaitingForSound]=useState(false)
 const [space,setSpace]=useState(false),[cam,setCam]=useState(false)
 const film=useRef<ReturnType<typeof mountFilm>|null>(null)
 const modal=useRef<HTMLDialogElement>(null)
 const audio=useRef<HTMLAudioElement>(null)
 const soundEnabled=useRef(sound)
 const autoplayBlocked=useRef(false)
 const playRequest=useRef(0)
 const syncing=useRef(false)

 function startSpace(camera:boolean){
  play(false)
  view.enabled=true
  setSpace(true);setCam(camera);setPanel('')
  setWaitingForSound(false);autoplayBlocked.current=false
  music(soundEnabled.current)
 }
 function leaveSpace(){
  play(false)
  setCam(false);setSpace(false);setPanel('')
  view.enabled=false;view.reset()
  music(false)
  autoplayBlocked.current=soundEnabled.current
  setWaitingForSound(soundEnabled.current)
 }
 function step(dir:number){
  go(Math.max(0,Math.min(last,Math.round(film.current?.position()??i)+dir)))
 }
 useEffect(()=>{
  if(!space)return
  const hidden=()=>{if(document.hidden){setCam(false);music(false)}else music(soundEnabled.current)}
  const hide=()=>{setCam(false);music(false)}
  document.addEventListener('visibilitychange',hidden)
  window.addEventListener('pagehide',hide)
  return ()=>{
   document.removeEventListener('visibilitychange',hidden)
   window.removeEventListener('pagehide',hide)
   music(false)
  }
 },[space])
 function stopTrack(){
  playRequest.current++
  syncing.current=false
  audio.current?.pause()
 }
 async function startTrack(position:number,initial=false){
  const track=audio.current
  if(view.enabled||!track||!soundEnabled.current)return false
  const request=++playRequest.current
  if(Math.abs(soundtrackFrame(track.currentTime).position-position)>.025||track.ended){
   track.currentTime=soundtrackTime(position)
  }
  syncing.current=true
  try{
   await track.play()
   if(request!==playRequest.current)return false
   autoplayBlocked.current=false
   setWaitingForSound(false)
   return true
  }catch(error){
   if(request!==playRequest.current)return false
   stopTrack()
   if(error instanceof DOMException && error.name==='NotAllowedError'){
    autoplayBlocked.current=true
    setWaitingForSound(true)
    if(!initial){
     film.current?.play(false)
     setAuto(false)
    }
   }else{
    setWaitingForSound(false)
    soundEnabled.current=false
    setSound(false)
   }
   return false
  }
 }
 function play(value:boolean){
  const position=film.current?.play(value) ?? 0
  setAuto(value)
  if(value)void startTrack(position)
  else stopTrack()
 }
 function go(j:number){
  play(false)
  setPanel('')
  film.current?.go(j)
 }
 function open(page:string){play(false);setCam(false);setPanel(page)}
 function toggleSound(){
  const enabled=autoplayBlocked.current||!soundEnabled.current
  autoplayBlocked.current=false
  setWaitingForSound(false)
  soundEnabled.current=enabled
  setSound(enabled)
  try{localStorage.setItem(soundPreference,enabled?'on':'off')}catch{}
  if(view.enabled){music(enabled);return}
  if(enabled)play(true)
  else stopTrack()
 }
 useEffect(()=>{
  const ctrl=film.current=mountFilm(setScene,finished=>{
   setAuto(false)
   if(!finished)stopTrack()
  },()=>{
   if(!syncing.current)return undefined
   const track=audio.current
   if(!track||track.readyState<2||track.seeking)return null
   return soundtrackFrame(track.currentTime)
  })
  function resumeOnInteraction(event:Event){
   if(view.enabled||!autoplayBlocked.current||!soundEnabled.current||!event.isTrusted)return
   if((event.target as Element)?.closest?.('button, a, dialog, input'))return
   if(event instanceof KeyboardEvent && !['Enter',' '].includes(event.key))return
   autoplayBlocked.current=false
   play(true)
  }
  window.addEventListener('click',resumeOnInteraction)
  window.addEventListener('keydown',resumeOnInteraction)
  if(soundEnabled.current){
   void startTrack(ctrl.position()>=last-.004?0:ctrl.position(),true).then(started=>{
    if(started){ctrl.play(true);setAuto(true)}
   })
  }
  return ()=>{
   window.removeEventListener('click',resumeOnInteraction)
   window.removeEventListener('keydown',resumeOnInteraction)
   ctrl.destroy()
   stopTrack()
  }
 },[])
 useEffect(()=>{
  if(panel){
   modal.current?.showModal()
   modal.current?.scrollTo(0,0)
  }else modal.current?.close()
  film.current?.pause(!!panel)
  document.documentElement.style.overflow=panel?'hidden':''
 },[panel])
 return <>
 <audio ref={audio} preload="none" src={import.meta.env.BASE_URL+"assets/interstellar.mp3"} onEnded={()=>{syncing.current=false}}/>
 <main className={'scene s'+i+(space?' spatial':'')}>
 <div className="screen" aria-hidden="true">
  <img className="still" src={import.meta.env.BASE_URL+"assets/film/0.webp"} alt="" fetchPriority="high"/>
  <canvas className="world"/>
 </div>
 <div className="shade"/>
 {space&&!panel&&<Spatial cam={cam} stop={()=>setCam(false)} step={step} leave={leaveSpace}/>}
 <header><div className="identity"><button className="brand" onClick={()=>go(0)}><Logo/>Synapse</button>
 <button lang="tr" className={'hand-mode'+(cam?' active':'')} aria-label={!space?'3D görünüme gir':cam?'Kamerayı kapat':'Kamerayı aç'} onClick={()=>space?setCam(!cam):open('guide')}>
 <Hand/>{!space?'3D':<><span>{cam?'Kamerayı kapat':'Kamerayı aç'}</span><b>{cam?'Kapat':'Aç'}</b></>}
 </button></div>
 <div className="actions"><button onClick={toggleSound} aria-pressed={sound&&!waitingForSound} aria-label={waitingForSound?'Enable sound':sound?'Sound on':'Sound off'} className={'sound '+(sound&&!waitingForSound?'on':'')}><span className="wave">{[5,11,17,8,14,6,10].map((h,j)=><b style={{height:h,animationDelay:j*.13+'s'}} key={j}/>)}</span>{waitingForSound?'Enable sound':sound?'Sound on':'Sound off'}</button>
 <button aria-label="Menu" className="menu" onClick={()=>open('menu')}>Menu <span/></button></div></header>
 <section className="copy"><div key={i} className="reveal">
 <div className="eyebrow">{i===0?'Beyond the chaos':chapters[i][0]}</div>
 <h1>{chapters[i][1]}{i===0&&<em>.</em>}</h1>
 {i===0&&<p>Everything begins with a single signal.</p>}
 {i===last&&<>
  <button className="enter" onClick={()=>open('lab')}>Experience the intelligence</button>
  <div className="closing">
   <p className="credits">ERDEM CEYLAN &amp; EFE GÜLAKAR</p>
   <p className="closing-line">A Turk achieves everything he sets his mind to.</p>
  </div>
 </>}
 </div></section>
 <nav aria-label="Chapters">{chapters.map(([name],j)=><button key={name} aria-current={j===i?'step':undefined} onClick={()=>go(j)}><span>{num(j)} &nbsp; {name}</span></button>)}</nav>
 <footer>
 <button className="count" onClick={()=>open('menu')}><strong>{num(i)}</strong><span>/</span><small>{num(last)}</small><i/><b>{chapters[i][0]}</b></button>
 {space?<Exit leave={leaveSpace}/>:<button className="scroll" onClick={()=>go(i===last?0:i+1)}><span className={i===last?'up':''}><svg width="16" height="21" viewBox="0 0 16 21" fill="none" stroke="currentColor"><path d="M8 1v18m-6-6 6 6 6-6"/></svg></span>{i===last?'Back to origin':'Scroll to explore'}</button>}
 <button className="autoplay" onClick={()=>play(!auto)}>{auto?'Pause':'Auto play'}<span>{auto?'Ⅱ':<svg viewBox="0 0 16 16" width="15" fill="currentColor"><path d="M4 2l10 6-10 6z"/></svg>}</span></button>
 </footer>
 </main>
 <dialog ref={modal} className={panel==='guide'?'teaching':''} aria-label={panel==='guide'?'3D görünüme hoş geldiniz':panel==='menu'?'Menu':'Signal analysis'} onCancel={()=>setPanel('')}><div className="top"><button className="brand" onClick={()=>go(0)}><Logo/>Synapse</button><button onClick={()=>setPanel('')}>{panel==='guide'?'Kapat':'Close'}　✕</button></div>
 {panel==='guide'?<Guide start={startSpace}/>:panel==='menu'?<div className="list">{chapters.map(([name],j)=><button key={name} aria-current={i===j?'step':undefined} onClick={()=>go(j)}><small>{num(j)}</small>{name}</button>)}<div className="listActions"><button className="enter" onClick={()=>open('lab')}>Experience the intelligence</button><a className="download" href="https://github.com/efeglkr/synapse-beyond-chaos/archive/refs/heads/main.zip">Download source files</a></div></div>:panel==='lab'?<Lab/>:null}{space&&<Exit leave={leaveSpace}/>}</dialog>
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
