// One shared view for the film, the hand cursor and pointer controls.
const limit=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v))
let yaw=0,tilt=0,magnification=1
export const view={
 enabled:false,immersion:0,progress:0,yaw:0,tilt:0,zoom:1,
 cursor:null as null|{x:number,y:number},
 rotate(dx:number,dy:number){yaw-=dx;tilt=limit(tilt-dy,-1.43,1.43)},
 scale(delta:number){magnification=limit(magnification*Math.exp(delta),.57,2.7)},
 reset(){
  yaw=Math.round(this.yaw/(2*Math.PI))*2*Math.PI
  tilt=0;magnification=1
 },
 tick(ms:number,p:number){
  this.progress=p
  const a=1-Math.exp(-ms/89)
  this.immersion+=((this.enabled?1:0)-this.immersion)*(1-Math.exp(-ms/260))
  this.yaw+=(yaw-this.yaw)*a
  this.tilt+=(tilt-this.tilt)*a
  this.zoom+=(magnification-this.zoom)*a
  if(!this.enabled&&Math.abs(yaw-this.yaw)<.001&&Math.abs(this.tilt)<.001&&Math.abs(this.zoom-1)<.001){
   yaw=this.yaw=this.tilt=0;this.zoom=1
  }
 }
}

// Sparse, depth-projected stardust. The nearer particles accelerate through scene changes.
export function dust(canvas:HTMLCanvasElement){
 const ctx=canvas.getContext('2d')!
 const points=Array.from({length:720},()=>[Math.random()*2-1,Math.random()*2-1,Math.random()*2-1,Math.random()])
 let frame=0
 function draw(t:number){
  const w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
  const vertical=w/h<=1.2
  const cx=w*(vertical?.486:.711-.16*view.immersion),cy=h*(vertical?.34:.5)
  const a=view.yaw*.32+t*.000018,b=view.tilt*.5
  const c=Math.cos(a),s=Math.sin(a),u=Math.cos(b),v=Math.sin(b)
  const dive=Math.sin(view.progress*Math.PI)**2
  const radius=Math.max(w*.88,h*.82)*Math.sqrt(view.zoom)*(1+dive*.42)
  ctx.fillStyle='#ffd698'
  for(const [x,y,z,q] of points){
   const depth=x*s+z*c,dist=1.65+y*v-depth*u
   if(dist<.2)continue
   const X=cx+radius*(x*c-z*s)/dist,Y=cy+radius*(y*u+depth*v)/dist
   if(X<0||Y<0||X>w||Y>h)continue
   const size=Math.min(2.1,(.42+q*q)/dist)
   ctx.globalAlpha=(.4+.22*Math.sin(q*460+t*.0014))*(.38+.62*q)
   if(dive>.12&&q>.62){
    const span=Math.min(.055,dive*.023/dist)
    ctx.strokeStyle='#ffdc9e';ctx.lineWidth=size*.8
    ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+(X-cx)*span,Y+(Y-cy)*span);ctx.stroke()
   }else ctx.fillRect(X,Y,size*1.6,size*1.6)
  }
  ctx.globalAlpha=1
  frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw)
 return ()=>cancelAnimationFrame(frame)
}

// Locally synthesized ambient score. Send the bells through a decaying stereo echo.
let engine:AudioContext|undefined,voice:((x:number,y:number)=>void)|undefined
let timer=0
export function strike(x:number,y:number){voice?.(x,y)}
export function music(on:boolean){
 if(!on){
  clearInterval(timer);voice=undefined
  if(engine){void engine.close();engine=undefined}
  return
 }
 if(!window.AudioContext)return
 if(engine){void engine.resume();return}
 const audio=engine=new AudioContext()
 void audio.resume()
 const master=audio.createGain(),delay=audio.createDelay(2),feedback=audio.createGain()
 master.gain.value=.48;master.connect(audio.destination)
 delay.delayTime.value=.57;feedback.gain.value=.52
 delay.connect(feedback).connect(delay);feedback.connect(master)
 const now=audio.currentTime
 ;[55,82.41,110.2,164.81,220,261.63,329.63].forEach((f,i)=>{
  const osc=audio.createOscillator(),gain=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain()
  osc.frequency.value=f
  const volume=.13/(1+.41*i)
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(volume,now+2+i)
  lfo.frequency.value=.024+i*.009;depth.gain.value=volume*.78
  lfo.connect(depth).connect(gain.gain)
  osc.connect(gain).connect(master)
  osc.start();lfo.start()
 })
 const notes=[220,261.63,329.63,392,440,523.25,659.25,784]
 function bell(x:number,y:number,volume:number){
  const time=audio.currentTime,pan=audio.createStereoPanner()
  pan.pan.value=x*1.6-.8;pan.connect(master);pan.connect(delay)
  const pitch=notes[Math.round((1-y)*7)]
  for(const ratio of [1,2.002,3.01]){
   const osc=audio.createOscillator(),g=audio.createGain()
   osc.frequency.value=pitch*ratio
   g.gain.setValueAtTime(0,time)
   g.gain.linearRampToValueAtTime(volume/ratio**2,time+.028)
   g.gain.exponentialRampToValueAtTime(.0001,time+3.8/ratio)
   osc.connect(g).connect(pan);osc.start();osc.stop(time+4)
  }
 }
 voice=(x,y)=>bell(x,y,.31)
 let beat=0
 timer=window.setInterval(()=>{
  const n=[2,4,3,0,1,4,6,3,2,5,3,1][beat++%12]
  bell(.5+.4*Math.sin(beat),1-n/7,.065)
 },2280)
}

// A mounted 3D scene owns only the extra controls it needs.
export const flight:{
 pan?:(dx:number,dy:number,dz:number)=>void
 pick?:(x:number,y:number)=>void
 disperse?:(x:number,y:number)=>void
 explode?:()=>void
 home?:()=>void
}={}
export function impact(){
 if(!engine)return
 const audio=engine,osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.frequency.setValueAtTime(165,t);osc.frequency.exponentialRampToValueAtTime(27,t+.8)
 gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.42,t+.034)
 gain.gain.exponentialRampToValueAtTime(.0001,t+2.4);osc.connect(gain).connect(audio.destination)
 osc.start();osc.stop(t+2.5)
}
