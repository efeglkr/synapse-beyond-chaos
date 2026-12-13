type Point={x:number;y:number}
export type Controls={
 aim:(x:number,y:number)=>void
 rotate:(dx:number,dy:number)=>void
 zoom:(delta:number)=>void
 step:(dir:number)=>void
 hit:(x:number,y:number)=>void
 hide:()=>void
}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
const bound=(n:number)=>Math.max(0,Math.min(1,n))
export function gestures(ctrl:Controls,report:(msg:string)=>void){
 let mode='',candidate='',count=0,anchor=0,lastStep=0,previous:Point|undefined
 return (hand:Point[],aspect:number,time:number)=>{
  if(!hand.length){
   ctrl.hide();previous=undefined;mode=candidate='';count=0
   report('Elini kameraya göster');return
  }
  const pts=hand.map(q=>({x:q.x*aspect,y:q.y}))
  const span=Math.max(.01,distance(pts[5],pts[17]))
  const open=[8,12,16,20].filter(k=>distance(pts[k],pts[0])>distance(pts[k-2],pts[0])*1.16).length
  const pinch=distance(pts[8],pts[4])/span
  const next=pinch<(mode==='zoom'?.52:.32)?'zoom':open>=3?'scroll':open?'orbit':'rest'
  if(next!==candidate){candidate=next;count=0}
  if(++count<2&&next!==mode)return
  const target=hand[next==='scroll'?9:8]
  const x=bound((.5-target.x)*1.55+.5),y=bound((target.y-.5)*1.42+.5)
  if(mode!==next||!previous){
   mode=next;anchor=y;previous={x,y}
   if(mode==='zoom')ctrl.hit(x,y)
  }
  const dx=(x-previous.x)*.44,dy=(y-previous.y)*.44
  previous.x+=dx;previous.y+=dy
  ctrl.aim(previous.x,previous.y)
  if(mode==='scroll'){
   report('Kaydır · açık avuç')
   if(time-lastStep<850)anchor=previous.y
   else if(Math.abs(previous.y-anchor)>.17){
    ctrl.step(previous.y<anchor?1:-1);lastStep=time;anchor=previous.y
   }
  }else if(mode==='zoom'){
   report('Yakınlaştır · yukarı / aşağı')
   ctrl.zoom(-dy*3.5)
  }else if(mode==='orbit'){
   report('Döndür · işaret parmağı')
   ctrl.rotate(dx*5,dy*4)
  }else report('Beklemede · elini aç')
 }
}
export function camera(ctrl:Controls,report:(msg:string)=>void,failed:(msg:string)=>void){
 let closed=false,worker:Worker|undefined,stream:MediaStream|undefined,timer=0,timeout=0
 const video=document.createElement('video')
 video.playsInline=true;video.muted=true
 const handle=gestures(ctrl,report)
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
  if(video.readyState<2||video.currentTime===frame||now-last<40){timer=window.setTimeout(sample,10);return}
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
    else handle(data,video.videoWidth/video.videoHeight,performance.now())
    sample()
   }
   worker.postMessage('start')
  }catch{fail()}
 }
 void begin()
 return stop
}
