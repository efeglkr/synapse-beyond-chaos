import React,{useState,useEffect,useRef,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/manrope/latin-ext-400.css'
import '@fontsource/manrope/latin-ext-600.css'
import '@fontsource/cormorant-garamond/latin-ext-400.css'
import {story} from './city/story'
import './city/city.css'
const City=React.lazy(()=>import('./city/City'))
const base=import.meta.env.BASE_URL
function Mark(){return <svg viewBox="0 0 36 40" fill="none" stroke="currentColor" width="30" height="35"><path d="M18 38S3 23 3 16a15 15 0 0130 0c0 7-15 22-15 22Z"/><path d="M10 20V12h5v12h5V8h5v12"/><circle cx="18" cy="16" r="11" strokeOpacity=".3"/></svg>}
function App(){
 const [index,setIndex]=useState(0),[menu,setMenu]=useState(false),[about,setAbout]=useState(false),[auto,setAuto]=useState(false),[ready,setReady]=useState(false)
 const progress=useRef(0),target=useRef(0)
 const photo=useRef<HTMLDivElement>(null),copy=useRef<HTMLElement>(null),rail=useRef<HTMLElement>(null),bar=useRef<HTMLDivElement>(null)
 const autoRef=useRef(false),modal=useRef<HTMLDialogElement>(null)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const chapter=story[index]
 function go(i:number){
  const top=(document.documentElement.scrollHeight-innerHeight)*i/7
  window.scrollTo({top,behavior:reduced?'instant':'smooth'});setMenu(false);setAbout(false)
 }
 useEffect(()=>{
  let frame=0,last=0
  function draw(t:number){
   const dt=last?Math.min(t-last,80):16;last=t
   const range=Math.max(1,document.documentElement.scrollHeight-innerHeight)
   if(autoRef.current&&!document.hidden&&!modal.current?.open){
    const next=Math.min(range,scrollY+range*dt/80000)
    window.scrollTo({top:next,behavior:'instant'})
    if(next>=range){autoRef.current=false;setAuto(false)}
   }
   target.current=scrollY/range*7
   progress.current+=(target.current-progress.current)*(reduced?1:1-Math.exp(-dt/135))
   if(Math.abs(target.current-progress.current)<.0001)progress.current=target.current
   const p=progress.current,i=Math.min(7,Math.round(p)),f=Math.abs(p-i)
   setIndex(old=>old===i?old:i)
   rail.current?.style.setProperty('--progress',String(p/7))
   bar.current?.style.setProperty('--progress',String(p/7))
   if(photo.current){
    photo.current.style.opacity=String(1-Math.min(1,p/.94))
    photo.current.style.transform=reduced?'':`scale(${1+p*.23}) translate(${-p*3}%,${p*1.8}%)`
   }
   if(copy.current){copy.current.style.opacity=String(Math.max(.06,Math.min(1,(.5-f)/.19)));copy.current.style.transform=reduced?'':`translateY(${(p-i)*-24}px)`}
   frame=requestAnimationFrame(draw)
  }
  const cancel=()=>{autoRef.current=false;setAuto(false)}
  const key=(e:KeyboardEvent)=>{
   if(modal.current?.open)return
   if(e.key==='ArrowRight'){e.preventDefault();go(Math.min(7,Math.round(progress.current)+1))}
   if(e.key==='ArrowLeft'){e.preventDefault();go(Math.max(0,Math.round(progress.current)-1))}
  }
  window.addEventListener('wheel',cancel,{passive:true});window.addEventListener('touchstart',cancel,{passive:true});window.addEventListener('keydown',key)
  frame=requestAnimationFrame(draw)
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('wheel',cancel);window.removeEventListener('touchstart',cancel);window.removeEventListener('keydown',key)}
 },[])
 useEffect(()=>{
  if(menu||about)modal.current?.showModal();else modal.current?.close()
  document.documentElement.style.overflow=menu||about?'hidden':''
 },[menu,about])
 return <>
 <main className={'chapter-'+index}>
  <img className="safety" alt="" src={base+'city/coast.webp'}/>
  <Suspense fallback={null}><City progress={progress} ready={()=>setReady(true)}/></Suspense>
  <div className="photo" ref={photo}><img alt="" src={base+'city/coast.webp'}/></div>
  <div className="veil"/>
  <header><button className="brand" onClick={()=>go(0)} aria-label="Şehir atlası başlangıç"><Mark/><span>ŞEHİR ATLASI<small>YERİNİ BUL.</small></span></button>
  <div className="header-actions"><span className="project-note">KONUMDAN İÇGÖRÜYE</span><button onClick={()=>setMenu(true)} className="menu-trigger">Keşif rehberi <span><i/><i/></span></button></div></header>
  <section className="story" ref={copy} aria-live="polite"><div key={index} className="in">
   <div className="eyebrow"><i/>{chapter.tag}</div>
   <h1>{chapter.title.split('\n').map((line,i)=><React.Fragment key={line}>{i>0&&<br/>}{line}</React.Fragment>)}</h1>
   <p>{chapter.text}</p><div className="story-detail">{chapter.detail}</div>
   {index===7&&<button className="outline" onClick={()=>setAbout(true)}>Projenin hikâyesi <span>↗</span></button>}
  </div></section>
  <aside className="place" aria-hidden="true"><span className="pulse"/> {index===0?'BİR ŞEHRİN İHTİMALLERİ':chapter.word.toLocaleUpperCase('tr')}<small>{index===0?'Hayal edilen bir şehir, gerçek ihtiyaçlar.':index===4?'Arz / Talep':'Kentsel verinin katmanları'}</small></aside>
  <nav ref={rail} aria-label="Hikâyenin bölümleri">{story.map((s,i)=><button key={s.word} onClick={()=>go(i)} aria-current={i===index?'step':undefined} aria-label={s.note}><span>{s.note}</span></button>)}</nav>
  <footer><button className="chapter-count" onClick={()=>setMenu(true)}><b>0{index+1}</b><span>/ 08</span><i/>{chapter.word}</button>
  <button className="scroll-cue" onClick={()=>go(index===7?0:index+1)}><span>{index===7?'↑':'↓'}</span>{index===7?'BAŞLANGICA DÖN':'KAYDIR VE KEŞFET'}</button>
  <button className="play" aria-pressed={auto} onClick={()=>{if(index===7)go(0);autoRef.current=!auto;setAuto(!auto)}}>{auto?'DURAKLAT':'OTOMATİK GEZİ'}<span>{auto?'Ⅱ':'▷'}</span></button></footer>
  <div className="bottom-line" ref={bar}/>
  {!ready&&index>0&&<div className="fallback-note">Şehir görünümü hazırlanıyor</div>}
 </main>
 <dialog ref={modal} onCancel={()=>{setMenu(false);setAbout(false)}} aria-label={about?'Proje hakkında':'Keşif rehberi'}>
  <div className="dialog-top"><div className="brand"><Mark/>ŞEHİR ATLASI</div><button onClick={()=>{setMenu(false);setAbout(false)}}>Kapat　×</button></div>
  {about?<article className="about"><div className="eyebrow">Projenin hikâyesi</div><h2>Veriyi şehrin<br/>hayatına bağlamak.</h2><p>Akıllı Şehir ve Konum Tabanlı Girişimcilik Analitiği Projesi, girişimcilerin ve yaşam alanı arayanların bir bölgeyi çok boyutlu verilerle değerlendirmesini amaçlayan bir karar destek sistemi fikridir.</p><div className="about-grid"><section><small>VİZYON</small><h3>Ölçülebilir ve erişilebilir içgörü.</h3><p>Harita, konut fiyatları, eğitim kurumları, işletme yoğunluğu ve kullanıcı yorumlarını bir araya getirerek konum kararlarına açıklanabilir bir temel sunmak.</p></section><section><small>İŞLEYİŞ</small><h3>Veriden öneriye.</h3><p>Kaynaklar birleştirilir. Yorumlar yapılandırılır. Arz, talep ve kullanıcı öncelikleri birlikte değerlendirilir. Uygulama içi gözlemler bölgenin resmini zenginleştirir.</p></section><section><small>EKİP</small><h3>Üç disiplin, ortak hedef.</h3><p>Web geliştirici, mobil geliştirici ve algoritma / yapay zekâ geliştiricisi. On iki saatlik hackathon süresinde bütünlüklü prototip geliştirme hedefi.</p></section><section><small>BU DENEYİM</small><h3>Bir fikrin görsel anlatımı.</h3><p>Bu site projenin amacı ve işleyişini anlatır. Şehirler, sahneler ve kullanım örnekleri temsilidir. Canlı veri analizi veya konum önerisi üretmez.</p></section></div><button className="outline" onClick={()=>go(0)}>Hikâyeyi yeniden keşfet　↑</button></article>:<div className="chapter-list"><div className="eyebrow">Sekiz durakta bir şehir hikâyesi</div>{story.map((s,i)=><button key={s.word} onClick={()=>go(i)}><small>0{i+1}</small><span>{s.word}</span><em>{s.note.split(' — ')[1]}</em><b>↗</b></button>)}<button className="about-link" onClick={()=>{setMenu(false);setAbout(true)}}>Proje hakkında →</button></div>}
 </dialog>
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
