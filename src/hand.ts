type Point={x:number;y:number}
export type Controls={
 aim:(x:number,y:number)=>void
 rotate:(dx:number,dy:number)=>void
 zoom:(delta:number)=>void
 step:(dir:number)=>void
 hit:(x:number,y:number)=>void
 click:()=>void
 fist:(dx:number,dy:number)=>void
 snap:()=>void
 sweep:(x:number,y:number,dx:number,dy:number)=>void
 hide:()=>void
}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
const bound=(n:number)=>Math.max(0,Math.min(1,n))
// Hysteresis, two complete closures, no winks or prolonged eye closure.
export function blinks(click:()=>void){
 let shut=-1,first=-1,cool=-1,armed=false
 return (score:number|null,t:number)=>{
  if(score===null||t<cool){shut=first=-1;armed=false;return}
  if(score>.43&&armed&&shut<0)shut=t
  if(score<.25){
   armed=true
   if(shut<0)return
   const length=t-shut;shut=-1
   if(length>390||length<18){first=-1;return}
   if(first>=0&&t-first<730&&t-first>105){
    first=-1;cool=t+780;click()
   }else first=t
  }
 }
}
export function gestures(ctrl:Controls,report:(msg:string)=>void){
 let mode='',candidate='',count=0,lastStep=-2000,previous:Point|undefined
 let anchor={x:0,y:0,t:0},snapAt=-1000,snapY=0,lastSnap=-2000
 return (hand:Point[],aspect:number,time:number)=>{
  if(!hand.length){
   ctrl.hide();previous=undefined;mode=candidate='';count=0;snapAt=-1000
   report('Elini kameraya göster');return
  }
  const pts=hand.map(q=>({x:q.x*aspect,y:q.y}))
  const span=Math.max(.01,distance(pts[5],pts[17]))
  const extended=(k:number)=>distance(pts[k],pts[0])>distance(pts[k-2],pts[0])*1.16
  const open=[8,12,16,20].filter(extended).length
  const pinch=distance(pts[8],pts[4])/span
  const middle=distance(pts[12],pts[4])/span
  const reach=distance(pts[12],pts[0])/span
  if(middle<.35&&pinch>.4){snapAt=time;snapY=reach}
  if(time-snapAt<325&&time-lastSnap>1100&&middle>.48&&snapY-reach>.16){
   lastSnap=time;snapAt=-1000;ctrl.snap()
  }
  const next=pinch<(mode==='zoom'?.51:.31)?'zoom':open>=3?'scroll':
   extended(8)&&extended(12)?'sweep':extended(8)?'orbit':'rest'
  if(next!==candidate){candidate=next;count=0}
  if(++count<2&&next!==mode)return
  const target=hand[next==='scroll'?9:8]
  const x=bound((.5-target.x)*1.62+.5),y=bound((target.y-.5)*1.55+.5)
  if(mode!==next||!previous){
   mode=next;anchor={x,y,t:time};previous={x,y}
  }
  const dx=(x-previous.x)*.52,dy=(y-previous.y)*.52
  previous.x+=dx;previous.y+=dy
  ctrl.aim(previous.x,previous.y)
  if(mode==='scroll'){
   report('Avuç · sola ilerle, sağa dön')
   const travel=x-anchor.x
   if(time-lastStep<1050||time-anchor.t>660)anchor={x,y,t:time}
   else if(Math.abs(travel)>.21&&Math.abs(travel)>1.5*Math.abs(y-anchor.y)){
    ctrl.step(travel<0?1:-1);lastStep=time;anchor={x,y,t:time}
   }
  }else if(mode==='zoom'){
   report('Yakınlık · yukarı / aşağı')
   ctrl.zoom(-dy*3.5)
  }else if(mode==='orbit'){
   report('Döndür · çift kırp ve seç')
   ctrl.rotate(dx*5,dy*4)
  }else if(mode==='sweep'){
   report('İki parmak · sürükle')
   ctrl.sweep(x,y,dx,dy)
  }else{
   report('Beklemede · elini aç')
   if(time-lastSnap>450)ctrl.fist(dx,dy)
  }
 }
}
export function camera(ctrl:Controls,report:(msg:string)=>void,failed:(msg:string)=>void,eyes:(state:string)=>void){
 let closed=false,worker:Worker|undefined,stream:MediaStream|undefined,timer=0,timeout=0
 const video=document.createElement('video')
 video.playsInline=true;video.muted=true
 const handle=gestures(ctrl,report),blink=blinks(ctrl.click)
 function stop(){
  closed=true;clearTimeout(timer);clearTimeout(timeout)
  worker?.terminate();stream?.getTracks().forEach(t=>t.stop())
  video.pause();video.srcObject=null;ctrl.hide()
 }
 const fail=()=>{if(!closed){stop();failed('Kamera kapalı. Fare veya dokunmatik ile devam edebilirsin.')}}
 let last=0,frame=-1
 async function sample(){
  if(closed)return
  const now=performance.now()
  if(video.readyState<2||video.currentTime===frame||now-last<31){timer=window.setTimeout(sample,10);return}
  last=now;frame=video.currentTime
  try{
   const img=await createImageBitmap(video)
   if(closed){img.close();return}
   worker!.postMessage(img,[img])
  }catch{fail()}
 }
 async function begin(){
  try{
   report('Kamera izni bekleniyor')
   const feed=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}})
   if(closed){feed.getTracks().forEach(t=>t.stop());return}
   stream=feed
   stream.getVideoTracks()[0].onended=fail
   video.srcObject=feed
   report('El takibi hazırlanıyor')
   timeout=window.setTimeout(fail,45000)
   await video.play()
   if(closed)return
   worker=new Worker(import.meta.env.BASE_URL+'hand.worker.js')
   worker.onerror=fail
   worker.onmessage=({data})=>{
    if(closed)return
    if(data==='error'){fail();return}
    if(data==='ready')clearTimeout(timeout)
    else{
     blink(data.blink,last)
     eyes(!data.faceReady?'Göz takibi kullanılamıyor':data.blink===null?'Yüz görünmüyor':'Göz takibi açık')
     if(data.hand)handle(data.hand,video.videoWidth/video.videoHeight,last)
    }
    sample()
   }
   worker.postMessage('start')
  }catch{fail()}
 }
 void begin()
 return stop
}
