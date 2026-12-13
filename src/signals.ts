// Perspective projection of foreground dust. At the scan the clock is scroll-only.
export function optics(c:CanvasRenderingContext2D,position:number,clock:number,mouse:number[]){
 const width=c.canvas.width,height=c.canvas.height
 const scan=position>=4.8&&position<9.78
 const frame=Math.round((position-4.8)*239/5)
 const time=scan?frame/24:clock/1000
 const path=scan?4.8+frame*5/239:position
 const turn=path*.67+.036*Math.sin(time*.8)
 const a=Math.cos(turn),b=Math.sin(turn)
 const shift=scan?0:.01
 const x0=.59+shift*mouse[0],y0=.5+shift*mouse[1]
 c.clearRect(0,0,width,height)
 c.save()
 c.globalCompositeOperation='lighter'
 c.fillStyle='#ffd28b'
 for(let i=0;i<220;i++){
  const z=1.15-((i*.618034+path*.49)%1)
  const x=Math.sin(i*412.87)*.57+.024*Math.sin(time*.6+i)
  const y=Math.cos(i*185.78)*.48+.016*Math.cos(time*.57+i)
  const X=x0+(x*a-y*b)/z,Y=y0+(y*a+x*b)*1.778/z
  if(X<0||X>1||Y<0||Y>1)continue
  c.globalAlpha=(.28+.2*Math.sin(i+time))*Math.sin((z-.15)*Math.PI)
  c.beginPath();c.arc(X*width,Y*height,width*.00065/z,0,Math.PI*2);c.fill()
 }
 c.scale(width/1536,height/864)
 if(path>1.85&&path<3.18){
  const p=(path-1.85)/1.33
  c.globalAlpha=Math.sin(p*Math.PI)
  c.strokeStyle='#ffcc79';c.shadowColor='#ffad33';c.shadowBlur=9
  for(let i=0;i<7;i++){
   c.beginPath()
   for(let h=0;h<=p*150;h++){
    const u=h/150
    const x=215+1250*u,y=670-466*u+75*Math.sin(u*6)+Math.max(0,u-.45)*(i-3)*197
    c.lineTo(x,y)
    if(h+1>p*150){c.fillRect(x-3,y-3,7,7)}
   }
   c.stroke()
  }
 }
 if(scan&&frame<75){
  c.translate(1120-1.5*frame,445)
  c.globalAlpha=Math.max(0,Math.min(1,(frame-13)/16,(75-frame)/20))*.9
  c.strokeStyle='#f6cc89'
  for(let i=0;i<3;i++){
   c.rotate(frame*.013+i)
   c.beginPath();c.ellipse(0,0,199+26*i,105+frame*1.25,0,.3,5.4);c.stroke()
  }
 }
 c.restore()
}
