import React,{useEffect,useRef,useState} from 'react'
import {camera,type Controls} from './hand'
import {dust,view,strike} from './space'
import {reduced} from './film'

export function Hand(){
 return <svg width="21" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
  <path d="M7.6 13.5V5a1.65 1.65 0 013.3 0v5.4-7.1a1.65 1.65 0 013.3 0v7.1-5.7a1.65 1.65 0 013.3 0v6.6-4a1.65 1.65 0 013.3 0V15a7.5 7.5 0 01-13.5 4.5L2 12a1.8 1.8 0 012.8-2.1z"/>
  <path d="M12 17a4 4 0 014-4"/>
 </svg>
}
const lessons=[
 ['Sahneyi döndür','İşaret parmağını kaldır. Diğer parmaklarını kapalı tut ve elini hareket ettir.','Fareyle veya tek parmakla sürükle.'],
 ['Yaklaş ve uzaklaş','Başparmağınla işaret parmağını birleştir. Yaklaşmak için elini yukarı, uzaklaşmak için aşağı taşı.','İki parmağını açıp kapat veya + ve − tuşlarını kullan.'],
 ['Bölümleri değiştir','Avucunu kameraya aç. Sonraki bölüm için yukarı, önceki bölüm için aşağı kaydır.','Tekerleği çevir veya ekranda yukarı ya da aşağı kaydır.']
]
const diagrams=[
 [[102,197,74,170,76,145,100,132],[107,128,102,89,101,62,101,37],[139,126,141,95,130,108,127,136],[166,134,174,106,161,117,154,142],[189,147,201,125,190,137,177,151]],
 [[98,192,70,159,61,122,78,94],[105,130,119,90,101,76,78,94],[137,130,150,85,156,60,162,37],[166,141,184,100,195,77,205,59],[190,156,211,127,223,112,235,99]],
 [[100,192,75,163,52,142,32,121],[101,130,88,92,82,65,77,43],[134,122,134,76,135,48,135,24],[165,130,176,89,182,63,188,45],[190,148,208,120,220,102,230,86]]
]
function Diagram({n}:{n:number}){
 const active=[1,1,2][n]
 return <svg className={'diagram d'+n} viewBox="-60 -65 390 390" fill="none" stroke="currentColor" aria-hidden="true">
  <g className="orbit-lines" strokeWidth=".65">
   {[141,150,169,180].map((r,i)=><circle key={r} cx="135" cy="130" r={r} opacity={.28+i*.095} strokeDasharray={['','1 5','96 47','1 12'][i]}/>)}
   <circle cx="304" cy="130" r="3" fill="currentColor"/><circle cx="-15" cy="130" r="2" fill="currentColor"/>
  </g>
  <g className="skeleton" strokeLinejoin="round">
  {diagrams[n].map((points,j)=><g key={j}>
   <polyline points={'135,235 '+points.join(' ')} strokeWidth={j===active?2:1.4} opacity={j===active||n===2?1:.66}/>
   {[0,2,4,6].map(k=><circle key={k} cx={points[k]} cy={points[k+1]} r={k===6?4:3} fill={k===6?'#ffe8ac':'#4a2c0e'}/>)}
   {j===active&&<circle className="beacon" cx={points[6]} cy={points[7]} r="12"/>}
  </g>)}
  <polyline points={diagrams[n].map(v=>v.slice(0,2).join(',')).join(' ')}/>
  <circle cx="135" cy="235" r="5" fill="#fab955"/>
  </g>
  <path d={n===0?'M118 46h78l-10-9m10 9-10 9M85 46H55l10-9m-10 9 10 9':'M10 90V36l-8 9m8-9 8 9M10 150v54l8-9m-8 9-8-9'} strokeWidth="1.6"/>
 </svg>
}
export function Guide({start}:{start:(cam:boolean)=>void}){
 const [n,set]=useState(0)
 return <div lang="tr" className="guide">
  <div className="intro"><div className="eyebrow">Synapse　/　3D</div>
   <h2>3D görünüme <br/>hoş geldiniz<em>.</em></h2>
  </div>
  <div key={'art'+n} className="art"><Diagram n={n}/></div>
  <div className="lessons">
   <div className="sequence"><small>0{n+1} / 03</small>{lessons.map((_,i)=><i key={i} className={n>=i?'lit':''}/>)}</div>
   <div className="lesson" key={n} aria-live="polite"><h3>{lessons[n][0]}</h3><p>{lessons[n][1]}</p><div>{lessons[n][2]}</div></div>
   <div className="guide-buttons">{n>0&&<button onClick={()=>set(n-1)}>Geri</button>}
    <button className="forward" onClick={()=>n===2?start(true):set(n+1)}>{n===2?'3D’ye gir':'İleri'} <span>→</span></button>
    {n<2&&<button onClick={()=>start(true)}>Atla</button>}
   </div>
   <p className="privacy">Girişte kamera izni istenir. Görüntün yalnızca cihazında işlenir ve ekranda gösterilmez.</p>
   <button className="bypass" onClick={()=>start(false)}>Kamerasız devam et</button>
  </div>
 </div>
}
export function Exit({leave}:{leave:()=>void}){
 return <button lang="tr" className="exit" onClick={leave}><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4H4v16h8M4 4l7 2v16l-7-2M14 12h8m-4-4 4 4-4 4"/></svg>3D’den çık</button>
}
type Session={cam:boolean;stop:()=>void;step:(dir:number)=>void;leave:()=>void}
export function Spatial({cam,stop,step,leave}:Session){
 const [status,report]=useState('')
 const pad=useRef<HTMLDivElement>(null),cursor=useRef<HTMLDivElement>(null),stars=useRef<HTMLCanvasElement>(null)
 const actions=useRef({step,stop,leave})
 actions.current={step,stop,leave}
 const controls=useRef<Controls>({
  step:dir=>actions.current.step(dir),
  rotate:(x,y)=>view.rotate(x,y),zoom:delta=>view.scale(delta),
  aim(x,y){
   view.cursor={x:x*innerWidth,y:y*innerHeight}
   const mark=cursor.current!
   mark.style.opacity='1'
   mark.style.transform='translate('+x*innerWidth+'px,'+y*innerHeight+'px)'
  },
  hide(){view.cursor=null;if(cursor.current)cursor.current.style.opacity='0'},
  hit(x,y){
   strike(x,y)
   const ring=document.createElement('i')
   ring.className='ripple'
   ring.style.left=x*100+'%';ring.style.top=y*100+'%'
   pad.current?.appendChild(ring)
   setTimeout(()=>ring.remove(),950)
  }
 }).current
 useEffect(()=>{
  if(cam)return camera(controls,report,msg=>{actions.current.stop();report(msg)})
  report(prev=>prev.startsWith('Kamera kapalı')?prev:'')
  const timeout=setTimeout(()=>report(''),4400)
  return ()=>clearTimeout(timeout)
 },[cam])
 useEffect(()=>{
  const target=pad.current!
  const fingers=new Map<number,{x:number,y:number}>()
  let ox=0,oy=0,multi=false,axis='',moved=false
  function down(e:PointerEvent){
   if(e.button!==0)return
   target.setPointerCapture(e.pointerId)
   if(!fingers.size){
    ox=e.clientX;oy=e.clientY;multi=false;axis='';moved=false
   }else multi=true
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  }
  function span(){
   const [a,b]=Array.from(fingers.values())
   return Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))
  }
  function move(e:PointerEvent){
   const last=fingers.get(e.pointerId)
   if(!last)return
   const prev=fingers.size===2?span():0
   const dx=e.clientX-last.x,dy=e.clientY-last.y
   last.x=e.clientX;last.y=e.clientY
   if(prev){view.scale(Math.log(span()/prev));return}
   if(multi)return
   const x=Math.abs(e.clientX-ox),y=Math.abs(e.clientY-oy)
   if(Math.max(x,y)>6)moved=true
   if(!axis&&moved)axis=e.pointerType==='touch'&&y>x*1.35?'scroll':'turn'
   if(axis==='turn')view.rotate(dx*6/innerWidth,dy*4/innerHeight)
  }
  function up(e:PointerEvent){
   if(!fingers.delete(e.pointerId)||multi||e.type!=='pointerup')return
   if(axis==='scroll'&&Math.abs(e.clientY-oy)>38)controls.step(e.clientY<oy?1:-1)
   else if(!moved)controls.hit(e.clientX/innerWidth,e.clientY/innerHeight)
  }
  function wheel(e:WheelEvent){
   if(e.ctrlKey||e.shiftKey){
    e.preventDefault();view.scale(-e.deltaY*(e.ctrlKey?.009:.002))
   }
  }
  function key(e:KeyboardEvent){
   if(e.key==='Escape')actions.current.leave()
   if(['+','=','-','0'].includes(e.key)&&!e.ctrlKey&&!e.metaKey){
    if(e.key==='0')view.reset()
    else view.scale(e.key==='-'?-.22:.22)
   }
   if(['ArrowLeft','ArrowRight'].includes(e.key))controls.step(e.key==='ArrowLeft'?-1:1)
  }
  target.addEventListener('pointerdown',down)
  target.addEventListener('pointermove',move)
  target.addEventListener('pointerup',up)
  target.addEventListener('pointercancel',up)
  target.addEventListener('wheel',wheel,{passive:false})
  window.addEventListener('keydown',key)
  const clear=reduced?undefined:dust(stars.current!)
  return ()=>{
   clear?.();window.removeEventListener('keydown',key)
   target.removeEventListener('pointerdown',down);target.removeEventListener('pointermove',move)
   target.removeEventListener('pointerup',up);target.removeEventListener('pointercancel',up)
   target.removeEventListener('wheel',wheel)
  }
 },[])
 return <>
  <div className="orbit-pad" ref={pad}><canvas ref={stars}/><div ref={cursor} className="finger"/></div>
  <div className="mode-note" lang="tr" role="status">{status||(cam?'Kamera açılıyor':'Sürükle · Döndür　 /　 Kaydır · Gez')}</div>
  <div className="optical" lang="tr"><button onClick={()=>view.scale(.24)} aria-label="Yakınlaştır">+</button>
  <button aria-label="Görünümü sıfırla" onClick={()=>view.reset()}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor"><circle cx="10" cy="10" r="6"/><path d="M10 1v5m0 8v5M1 10h5m8 0h5"/></svg></button>
  <button aria-label="Uzaklaştır" onClick={()=>view.scale(-.24)}>−</button></div>
 </>
}
