import React,{useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/cormorant-garamond/latin-400.css'
import {marks,loops,mountFilm,mobile,reduced} from './film'
import Lab from './Lab'
import './style.css'
const chapters=['The Origin','The Chaos','The Pattern','The Awakening','A New Perspective']
const words=['Detect.','Understand.','Predict.','See beyond.']
const headings=['Synapse','Chaos is only a matter of perspective.','There is a pattern in everything.','','The world has not changed. The way we see it has.']
function Logo(){return <svg viewBox="-25 -25 50 50" width="43" height="43" fill="none" stroke="currentColor">{Array.from({length:18},(_,i)=><ellipse key={i} rx="7.8" ry="21" strokeWidth=".88" transform={`rotate(${i*10})`}/>)}</svg>}
function App(){
 const [[i,w],setScene]=useState([0,0]),[panel,setPanel]=useState(''),[auto,setAuto]=useState(false),[sound,setSound]=useState(false)
 const film=useRef<ReturnType<typeof mountFilm>|null>(null),audio=useRef<AudioContext|null>(null)
 const modal=useRef<HTMLDialogElement>(null)
 function play(v:boolean){film.current?.play(v);setAuto(v)}
 function go(j:number){play(false);setPanel('');requestAnimationFrame(()=>scrollTo({top:marks[j]/9.8*(document.documentElement.scrollHeight-innerHeight),behavior:reduced?'instant':'smooth'}))}
 function toggleSound(){
  if(!audio.current){
   const a=audio.current=new AudioContext()
   for(const f of [55,82.41,110.15,164.81,220.3]){
    const osc=a.createOscillator(),g=a.createGain(),l=a.createOscillator(),d=a.createGain()
    osc.frequency.value=f;g.gain.value=2/f;l.frequency.value=.045+f/2500;d.gain.value=1.7/f
    l.connect(d).connect(g.gain);osc.connect(g).connect(a.destination);l.start();osc.start()
   }
  }
  if(sound)audio.current.suspend();else audio.current.resume()
  setSound(!sound)
 }
 useEffect(()=>{
  let id=-1
  const ctrl=film.current=mountFilm((j,n)=>{if(id!==j*10+n){id=j*10+n;setScene([j,n])}})
  const stop=(e:Event)=>{if(e.type==='touchstart'&&(e.target as Element).closest('button'))return;play(false)}
  const pointer=(e:PointerEvent)=>{if(!reduced){document.body.style.setProperty('--x',e.clientX+'px');document.body.style.setProperty('--y',e.clientY+'px')}}
  window.addEventListener('pointermove',pointer)
  for(const key of ['wheel','touchstart','keydown','filmend'])window.addEventListener(key,stop,{passive:true})
  return ()=>ctrl.destroy()
 },[])
 useEffect(()=>{
  if(panel){play(false);modal.current?.showModal()}else modal.current?.close()
  film.current?.pause(!!panel)
  document.documentElement.style.overflow=panel?'hidden':''
 },[panel])
 useEffect(()=>{
  const a=audio.current;if(!a||!sound)return
  const osc=a.createOscillator(),gain=a.createGain()
  osc.frequency.value=[220,330,440,293.66,659][i];gain.gain.value=.03;gain.gain.exponentialRampToValueAtTime(.00001,a.currentTime+2)
  osc.connect(gain).connect(a.destination);osc.start();osc.stop(a.currentTime+2)
 },[i,sound])
 return <>
 <main className={'scene s'+i}>
 <div className="screen"><canvas/><canvas className="fx"/>{loops.map((name,j)=><video hidden key={j} muted playsInline loop autoPlay={!reduced&&j===0} preload={j===0?'auto':'metadata'} src={j===3?undefined:import.meta.env.BASE_URL+'assets/'+(mobile?'mobile':'videos')+'/'+name+'.mp4'}/>)}</div>
 <div className="shade"/><div className="light"/>
 <header><button className="brand" onClick={()=>go(0)}><Logo/>Synapse</button>
 <div className="actions"><button onClick={toggleSound} aria-pressed={sound} className={'sound '+(sound?'on':'')}><span className="wave">{[5,11,17,8,14,6,10].map((h,j)=><b style={{height:h,animationDelay:j*.13+'s'}} key={j}/>)}</span>Sound {sound?'on':'off'}</button>
 <button aria-label="Menu" className="menu" onClick={()=>setPanel('menu')}>Menu <span/></button></div></header>
 <section className="copy"><div key={i+':'+w} className="reveal">
 <div className="eyebrow">{i===0?'Beyond the chaos':chapters[i]}</div>
 <h1>{i===3?words[w]:headings[i]}{i===0&&<em>.</em>}</h1>
 {i===0&&<p>Everything begins with a single signal.</p>}
 {i===4&&<button className="enter" onClick={()=>setPanel('lab')}>Experience the intelligence <span>↗</span></button>}
 </div></section>
 <nav aria-label="Chapters">{chapters.map((name,j)=><button key={name} aria-current={j===i?'step':undefined} onClick={()=>go(j)}><span>0{j+1} &nbsp; {name}</span></button>)}</nav>
 <footer>
 <button className="count" onClick={()=>setPanel('menu')}><strong>0{i+1}</strong><span>/</span>05 <i/>{chapters[i]}</button>
 <button className="scroll" onClick={()=>go(i===4?0:i+1)}><span className={i===4?'up':''}><svg width="16" height="21" viewBox="0 0 16 21" fill="none" stroke="currentColor"><path d="M8 1v18m-6-6 6 6 6-6"/></svg></span>{i===4?'Back to origin':'Scroll to explore'}</button>
 <button className="autoplay" onClick={()=>play(!auto)}>{auto?'Pause':'Auto play'}<span>{auto?'Ⅱ':<svg viewBox="0 0 16 16" width="15" fill="currentColor"><path d="M4 2l10 6-10 6z"/></svg>}</span></button>
 </footer>
 </main>
 <dialog ref={modal} onCancel={()=>setPanel('')}><div className="top"><button className="brand" onClick={()=>go(0)}><Logo/>Synapse</button><button onClick={()=>setPanel('')}>Close　✕</button></div>
 {panel==='menu'?<div className="list">{chapters.map((name,j)=><button key={name} onClick={()=>go(j)}><small>0{j+1}</small>{name}</button>)}<button className="enter" onClick={()=>setPanel('lab')}>Experience the intelligence　↗</button>{import.meta.env.VITE_PACKAGE==='yes'&&<a className="download" href="/synapse.zip" download>Download source files ↓</a>}</div>:panel==='lab'?<Lab/>:null}</dialog>
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
