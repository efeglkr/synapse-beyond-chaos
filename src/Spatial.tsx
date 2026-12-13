import React,{useEffect,useRef,useState} from 'react'
import {camera,type Controls} from './hand'
import {dust,view,strike,flight} from './space'
import {reduced} from './film'

export function Hand(){
 return <svg width="21" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
  <path d="M7.6 13.5V5a1.65 1.65 0 013.3 0v5.4-7.1a1.65 1.65 0 013.3 0v7.1-5.7a1.65 1.65 0 013.3 0v6.6-4a1.65 1.65 0 013.3 0V15a7.5 7.5 0 01-13.5 4.5L2 12a1.8 1.8 0 012.8-2.1z"/>
  <path d="M12 17a4 4 0 014-4"/>
 </svg>
}
const common=[
 ['Sahneyi döndür','İşaret parmağını kaldır. Diğer parmaklarını kapalı tut ve elini hareket ettir.','Fareyle veya tek parmakla sürükle.'],
 ['Yaklaş ve uzaklaş','Başparmağınla işaret parmağını birleştir. Yaklaşmak için elini yukarı, uzaklaşmak için aşağı taşı.','İki parmağını açıp kapat veya + ve − tuşlarını kullan.'],
 ['Bölümleri değiştir','Açık avucunu sola savurarak ilerle, sağa savurarak geri dön. Her geçişten sonra elini dinlendir.','Tekerlek, yön tuşları veya sağdaki bölüm noktalarını kullan.'],
 ['İki kez göz kırp','İşaret parmağınla imleci hedefe getir. İki gözünü de art arda iki kez kırp. Bu hareket tıklama yerine geçer.','Fareyle tıkla veya ekrana dokun.']
]
const diagrams=[
 [[102,197,74,170,76,145,100,132],[107,128,102,89,101,62,101,37],[139,126,141,95,130,108,127,136],[166,134,174,106,161,117,154,142],[189,147,201,125,190,137,177,151]],
 [[98,192,70,159,61,122,78,94],[105,130,119,90,101,76,78,94],[137,130,150,85,156,60,162,37],[166,141,184,100,195,77,205,59],[190,156,211,127,223,112,235,99]],
 [[100,192,75,163,52,142,32,121],[101,130,88,92,82,65,77,43],[134,122,134,76,135,48,135,24],[165,130,176,89,182,63,188,45],[190,148,208,120,220,102,230,86]]
]
function Diagram({n}:{n:number}){
 if(n===3)return <svg className="diagram" viewBox="0 0 320 320" stroke="currentColor" fill="none" aria-hidden="true">
  <circle cx="160" cy="160" r="138" strokeDasharray="1 6"/><circle cx="160" cy="160" r="127" opacity=".3"/>
  <g className="lid"><path d="M48 160Q160 35 272 160 Q160 285 48 160Z"/><circle cx="160" cy="160" r="53"/>
  {Array.from({length:44},(_,i)=><path key={i} d="M160 111L166 136" transform={'rotate('+i*360/44+' 160 160)'} opacity=".69"/>)}
  <circle cx="160" cy="160" r="22"/><circle cx="174" cy="146" r="8" fill="currentColor"/></g>
  <text x="160" y="258" textAnchor="middle" fill="currentColor" stroke="none">× 2</text></svg>
 const active=[1,1,2,0,2,2][n]
 const shape=n===4?[diagrams[0][0],diagrams[2][1],diagrams[2][2],...diagrams[0].slice(3)]:n===5?[[98,192,75,159,94,123,120,104],diagrams[2][1],[137,130,154,84,144,80,120,104],...diagrams[0].slice(3)]:diagrams[n]
 return <svg className={'diagram d'+n} viewBox="-60 -65 390 390" fill="none" stroke="currentColor" aria-hidden="true">
  <g className="orbit-lines" strokeWidth=".65">
   {[141,150,169,180].map((r,i)=><circle key={r} cx="135" cy="130" r={r} opacity={.28+i*.095} strokeDasharray={['','1 5','96 47','1 12'][i]}/>)}
   <circle cx="304" cy="130" r="3" fill="currentColor"/><circle cx="-15" cy="130" r="2" fill="currentColor"/>
  </g>
  <g className="skeleton" strokeLinejoin="round">
  {shape.map((points,j)=><g key={j}>
   <polyline points={'135,235 '+points.join(' ')} strokeWidth={j===active?2:1.4} opacity={j===active||n===2?1:.66}/>
   {[0,2,4,6].map(k=><circle key={k} cx={points[k]} cy={points[k+1]} r={k===6?4:3} fill={k===6?'#ffe8ac':'#4a2c0e'}/>)}
   {j===active&&<circle className="beacon" cx={points[6]} cy={points[7]} r="12"/>}
  </g>)}
  <polyline points={shape.map(v=>v.slice(0,2).join(',')).join(' ')}/>
  <circle cx="135" cy="235" r="5" fill="#fab955"/>
  </g>
  <path d={n===2||n===4?'M44 10H226l-10-9m10 9-10 9M44 10l10-9m-10 9 10 9':n===0?'M118 46h78l-10-9m10 9-10 9M85 46H55l10-9m-10 9 10 9':'M10 90V36l-8 9m8-9 8 9M10 150v54l8-9m-8 9-8-9'} strokeWidth="1.6"/>
 </svg>
}
export function Worlds({choose}:{choose:(cosmic:boolean)=>void}){
 return <div className="worlds" lang="tr">
  <div className="eyebrow">3D deneyimi</div><h2>Yolculuğunu seç<em>.</em></h2>
  <div className="routes">{['Synapse','Fabric of Space-Time'].map((name,k)=><button key={name} onClick={()=>choose(!!k)}>
   <img alt="" src={import.meta.env.BASE_URL+(k?'sky/galaxy.webp':'assets/film/0.webp')}/>
   <small>0{k+1}　 /　 08 DURAK</small><strong>{name}</strong>
   <span>{k?'Büyük Patlama’dan kara deliğe':'İlk sinyalden veri yıldızlarına'}</span><b><svg width="21" height="21" stroke="currentColor" fill="none" aria-hidden="true"><path d="M2 19L19 2M4 2h15v15"/></svg></b>
  </button>)}</div>
 </div>
}
export function Guide({start,cosmic,back}:{start:(cam:boolean)=>void;cosmic:boolean;back:()=>void}){
 const lessons=common.concat(cosmic?[
 ['Yıldızları dağıt','İşaret ve orta parmağını V şeklinde aç. Elini sahnenin üzerinde gezdir. Parçacıklar dağılıp yeniden toplanır.','Dağıt düğmesine bas veya Shift tuşuyla sürükle.'],
 ['Parmaklarını şıklat','Başparmağınla orta parmağını birleştir. Orta parmağını hızla avucuna indir. Kamera hareketi izler, ses gerekmez.','Her durakta Patlat düğmesi veya B tuşu da çalışır.']
 ]:[
 ['Veri uzayına gir','8. durakta sola savur. İki parmağınla V yapıp kay, yumruğunla dön. Bir yıldızı işaret edip iki kez göz kırparak yanına uç.','Bir yıldız seç. X, Y, Z düğmeleriyle veya W A S D ve Q E ile hareket et.']
 ])
 const end=lessons.length-1
 const [n,set]=useState(0)
 return <div lang="tr" className="guide">
  <div className="intro"><button className="guideback" onClick={back}>← {cosmic?'Fabric of Space-Time':'Synapse'}</button>
   <h2>3D görünüme <br/>hoş geldiniz<em>.</em></h2>
  </div>
  <div key={'art'+n} className="art"><Diagram n={n}/></div>
  <div className="lessons">
   <div className="sequence"><small>0{n+1} / 0{end+1}</small>{lessons.map((_,i)=><i key={i} className={n>=i?'lit':''}/>)}</div>
   <div className="lesson" key={n} aria-live="polite"><h3>{lessons[n][0]}</h3><p>{lessons[n][1]}</p><div>{lessons[n][2]}</div></div>
   <div className="guide-buttons">{n>0&&<button onClick={()=>set(n-1)}>Geri</button>}
    <button className="forward" onClick={()=>n===end?start(true):set(n+1)}>{n===end?'3D’ye gir':'İleri'} <span>→</span></button>
    {n<end&&<button onClick={()=>start(true)}>Atla</button>}
   </div>
   <p className="privacy">Girişte kamera izni istenir. El ve göz takibi cihazında çalışır. Görüntün kaydedilmez veya gösterilmez.</p>
   <button className="bypass" onClick={()=>start(false)}>Kamerasız devam et</button>
  </div>
 </div>
}
export function Exit({leave}:{leave:()=>void}){
 return <button lang="tr" className="exit" onClick={leave}><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4H4v16h8M4 4l7 2v16l-7-2M14 12h8m-4-4 4 4-4 4"/></svg>3D’den çık</button>
}
type Session={world:'synapse'|'cosmos'|'lab';cam:boolean;stop:()=>void;step:(dir:number)=>void;leave:()=>void}
export function Spatial({world,cam,stop,step,leave}:Session){
 const [status,report]=useState('')
 const [vision,eyes]=useState('')
 const focus=useRef<HTMLElement|null>(null)
 function highlight(target:HTMLElement|null){
  if(target===focus.current)return
  focus.current?.classList.remove('aimed')
  focus.current=target;target?.classList.add('aimed')
 }
 const pad=useRef<HTMLDivElement>(null),cursor=useRef<HTMLDivElement>(null),stars=useRef<HTMLCanvasElement>(null)
 const actions=useRef({step,stop,leave})
 actions.current={step,stop,leave}
 const controls=useRef<Controls>({
  step:dir=>actions.current.step(dir),
  rotate:(x,y)=>{if(!flight.pan)view.rotate(x,y)},zoom:delta=>view.scale(delta),
  click(){
   if(focus.current?.isConnected){focus.current.click();highlight(null);return}
   const p=view.cursor
   if(!p){
    const lab=document.querySelector<HTMLButtonElement>('.spatial.s7:not(.cosmos):not(.star-lab) .copy .enter')
    if(lab)lab.click();else controls.hit(.5,.5)
    return
   }
   controls.hit(p.x/innerWidth,p.y/innerHeight)
  },
  sweep(x,y,dx,dy){
   if(flight.disperse)flight.disperse(x,y)
   else if(flight.pan)flight.pan(-dx*8,dy*8,0)
   else view.rotate(dx*3,dy*3)
  },
  fist(dx,dy){if(flight.pan)view.rotate(dx*4,dy*3)},
  snap(){flight.explode?.()},
  aim(x,y){
   view.cursor={x:x*innerWidth,y:y*innerHeight}
   const target=document.elementFromPoint(Math.min(view.cursor.x,innerWidth-1),Math.min(view.cursor.y,innerHeight-1))?.closest<HTMLElement>('main button, main summary')??null
   highlight(target)
   const mark=cursor.current!
   mark.style.opacity='1'
   mark.style.transform='translate('+x*innerWidth+'px,'+y*innerHeight+'px)'
  },
  hide(){highlight(null);view.cursor=null;if(cursor.current)cursor.current.style.opacity='0'},
  hit(x,y){
   strike(x,y);flight.pick?.(x,y)
   const ring=document.createElement('i')
   ring.className='ripple'
   ring.style.left=x*100+'%';ring.style.top=y*100+'%'
   pad.current?.appendChild(ring)
   setTimeout(()=>ring.remove(),950)
  }
 }).current
 useEffect(()=>{
  if(cam)return camera(controls,msg=>report(flight.pan&&msg.startsWith('Döndür')?'Yıldızı göster · çift kırp':flight.pan&&msg.startsWith('Bekle')?'Yumruk · döndür':msg),msg=>{actions.current.stop();report(msg)},eyes)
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
   if(e.shiftKey&&flight.disperse)flight.disperse(e.clientX/innerWidth,e.clientY/innerHeight)
   else if(e.shiftKey&&flight.pan)flight.pan(-dx*8/innerWidth,dy*8/innerHeight,0)
   else if(axis==='turn')view.rotate(dx*6/innerWidth,dy*4/innerHeight)
  }
  function up(e:PointerEvent){
   if(!fingers.delete(e.pointerId)||multi||e.type!=='pointerup')return
   if(axis==='scroll'&&Math.abs(e.clientY-oy)>38)controls.step(e.clientY<oy?1:-1)
   else if(!moved)controls.hit(e.clientX/innerWidth,e.clientY/innerHeight)
  }
  let lastWheel=-1000
  function wheel(e:WheelEvent){
   if(flight.pan){e.preventDefault();flight.pan(0,0,-e.deltaY*.004);return}
   if(flight.explode&&!e.ctrlKey&&!e.shiftKey){
    e.preventDefault()
    const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
    if(performance.now()-lastWheel>900&&Math.abs(d)>3){controls.step(Math.sign(d));lastWheel=performance.now()}
    return
   }
   if(e.ctrlKey||e.shiftKey){
    e.preventDefault();view.scale(-e.deltaY*(e.ctrlKey?.009:.002))
   }
  }
  function key(e:KeyboardEvent){
   if((e.target as Element)?.closest('input,select,textarea'))return
   if(e.key.toLowerCase()==='b'&&!e.repeat)flight.explode?.()
   if(e.key==='Escape'){
    const close=document.querySelector<HTMLButtonElement>('.report-close')
    if(close)close.click()
    else actions.current.leave()
   }
   if(['+','=','-','0'].includes(e.key)&&!e.ctrlKey&&!e.metaKey){
    if(e.key==='0'){view.reset();flight.home?.()}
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
  const clear=reduced||world!=='synapse'?undefined:dust(stars.current!)
  return ()=>{
   clear?.();window.removeEventListener('keydown',key)
   target.removeEventListener('pointerdown',down);target.removeEventListener('pointermove',move)
   target.removeEventListener('pointerup',up);target.removeEventListener('pointercancel',up)
   target.removeEventListener('wheel',wheel)
  }
 },[world])
 return <>
  <div className="orbit-pad" ref={pad}><canvas ref={stars}/><div ref={cursor} className="finger"/></div>
  <div className="mode-note" lang="tr" role="status">{status||(cam?'Kamera açılıyor':world==='lab'?'Sürükle · Döndür　 /　 Kaydır · İlerle':'Sürükle · Döndür　 /　 Kaydır · Gez')}{cam&&vision&&<small>{vision}</small>}</div>
  <div className="optical" lang="tr"><button onClick={()=>view.scale(.24)} aria-label="Yakınlaştır">+</button>
  <button aria-label="Görünümü sıfırla" onClick={()=>{view.reset();flight.home?.()}}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor"><circle cx="10" cy="10" r="6"/><path d="M10 1v5m0 8v5M1 10h5m8 0h5"/></svg></button>
  <button aria-label="Uzaklaştır" onClick={()=>view.scale(-.24)}>−</button></div>
 </>
}
