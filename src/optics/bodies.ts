// Static rest shapes. The vertex stage animates each membrane and strand in object space.
type V = [number,number,number]
const {sin,cos,PI,sqrt,pow}=Math, tau=PI*2
const origin:V=[0,0,0]
const plus=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const scale=(a:V,t:number):V=>[t*a[0],t*a[1],t*a[2]]
function cross(a:V,b:V):V{return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function unit(v:V){return scale(v,1/(Math.hypot(...v)||1))}
export const names=['seed','tail','bud','helix','neuron','pulse','bridge','cortex'] as const
export type Body=typeof names[number]

export function build(name:Body,simple=false){
 let state=49391
 const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const rand=()=>r()*2-1
 const vertex:number[]=[],index:number[]=[]
 function stitch(n:number,m:number){
  const start=vertex.length/12
  for(let j=0;j<n;j++)for(let i=0;i<m;i++){
   const a=start+j*m+i,b=start+j*m+(i+1)%m
   index.push(a,a+m,b,b,a+m,b+m)
  }
 }
 // Materials 0 and 1 are translucent membranes, 2 and 3 are filaments and axons,
 // 4 is folded cortex, 5 is a vesicle, 6 is myelin.
 function ball(center:V,R:number,mat:number,red:number,power:number,n:number,axes:V=[1,1,1],param=0,skew=0){
  n=Math.max(5,Math.floor(n*(simple?.7:1)))
  const m=n*2,id=r()*10
  stitch(n,m)
  for(let i=0;i<=n;i++){
   const b=PI*i/n,xz=sin(b),Y=cos(b)*axes[1]
   for(let j=0;j<m;j++){
    const a=tau*j/m
    let x=xz*cos(a)*axes[0],y=Y,z=xz*sin(a)*axes[2]
    if(mat===4){
     y+=.11*x-.11*x*x
     if(x<-.2)y+=.055*(1-Math.abs(z))*(-x)
     if(y<-.08)y*=.92+.09*x
     z*=1-.14*x*x
    }
    const p=plus(center,scale([x,y+skew*x,z],R))
    vertex.push(...p,mat,...center,id,param,red,power,R)
   }
  }
 }
 function tube(path:(t:number)=>V,radius:(t:number)=>number,mat:number,red:number,power:number,n=96,m=5,param?:(t:number)=>number){
  const id=r()*10
  n=Math.max(5,Math.floor(n*(simple?.68:1)))
  if(simple)m=Math.max(3,Math.floor(m*.8))
  stitch(n,m)
  let norm:V=[.1,.8,.6],a=path(0)
  for(let j=0;j<=n;j++){
   const t=j/n,center=path(t),b=path(t+1/n)
   const dir=unit(plus(b,scale(a,-1))),v=unit(cross(dir,norm))
   norm=cross(v,dir)
   const rad=radius(t)
   for(let k=0;k<m;k++){
    const q=k*tau/m
    const p=plus(center,plus(scale(norm,rad*cos(q)),scale(v,rad*sin(q))))
    vertex.push(...p,mat,...center,id,param?param(t):t,red,power,rad)
   }
   a=center
  }
 }
 function filigree(center:V,R:number,red:number,count:number){
  for(let i=0;i<count;i++){
   const a=r()*tau,b=rand(),phase=r()*tau,w=1.6+r()*3.2,r0=R*(.74+.28*r()),thick=(.001+r()**4*.005)*R
   tube(t=>{
    const el=b+.46*sin(w*t+phase)+.04*sin(22*t+phase),az=a+w*t+.17*sin(8*t+phase)
    return plus(center,scale([cos(el)*cos(az),sin(el),cos(el)*sin(az)],r0*(1+.06*cos(17*t+phase))))
   },t=>thick*(.8+.46*cos(23*t+phase))*sin(PI*t),2,r()<.22?1:red,.18+.64*r(),58,3)
  }
 }
 function embryo(R:number,red:number,lite:boolean){
  ball(origin,R,0,red,1,lite?32:111)
  const offset:V=[-.055,.015,.02]
  ball(offset,R*.726,0,red*.8,.48,lite?22:68,[1,.93,1])
  ball(offset,R*.427,1,red,.94,lite?18:56)
  ball(offset,R*.234,1,.82,.87,lite?12:42)
  if(lite)return
  filigree(offset,R*.74,red,25)
  // A thin bundle of contractile fibers turns over the front of the outer membrane.
  for(let i=0;i<30;i++){
   const phase=rand()*.42+(i%2?0:PI),b=rand(),jitter=rand(),mag=r()
   tube(t=>{
    const ang=t*4.64-1.82+phase,w=.54+.15*b+.24*sin(ang*2.15+phase+.22*b)+.034*sin(ang*8.+jitter)
    const d=.974+.043*sin(ang*3.1+jitter*.57)+.053*b
    return scale([cos(ang)*cos(w),sin(w)*(i%2?1:-1),sin(ang)*cos(w)],R*d)
   },t=>(.0017+.012*mag**5)*sin(PI*t)*(.82+.35*cos(34*t+jitter)),2,i%9===1?.85:.02,.93,104,5)
  }
  for(let j=0;j<34;j++){
   const c=scale(unit([rand(),rand(),rand()]),R*(.53+r()*.35))
   ball(c,(.008+pow(r(),3)*.054)*R,5,r()<.4?.95:.15,.6,7)
  }
 }
 if(name==='seed')embryo(.745,.065,false)
 if(name==='bud')embryo(.76,.08,true)
 if(name==='tail'){
  for(let i=0;i<38;i++){
   const a=rand(),b=rand(),d=r(),s=i%5!==1?1:-1
   const w=.0025+.028*d**7
   tube(t=>{
    const x=t*2.65,rad=.33+.37*t
    return [x+.18,.12+(.45+.14*s)*x-.24*sin(3*x)+rad*(.73*a+.23*sin(3*x+5*b)),rad*b-.22+.21*cos(3*x+4*a)]
   },t=>w*(1-.8*t)*(.65+.33*cos(14*t+3*a)),3,i%7===0?1:.13,.65+r()*.62,68,5)
  }
 }
 if(name==='helix'){
  function helix(t:number,sign:number,phase=0,d=0):V{
   const u=10.85*t-5.425,a=u*2.23+.36,rad=sign*(.506+.025*cos(u*3))
   return [u,cos(a)*rad+.11*cos(u*1.46)+d*cos(phase+8*u),sin(a)*rad+d*sin(phase+8*u)]
  }
  for(const side of [-1,1]){
   tube(t=>helix(t,side),t=>.046+.012*cos(t*269),6,.04,.77,480,12)
   for(let j=0;j<13;j++){
    const a=rand()*PI,d=.05+r()*.035
    tube(t=>helix(t,side,a,d),t=>.0024+r()*.002,2,j%7===0?.7:.02,.38+r()*.56,285,4)
   }
  }
  for(let i=0;i<64;i++){
   const t=(i+.5)/64,red=i%14===5?.98:.09
   const a=helix(t,1),b=helix(t,-1)
   for(const p of [a,b])ball(p,.071,5,red,.85,7,[1,1,1],t)
   const rung=(u:number)=>plus(scale(a,u),scale(b,1-u))
   for(let j=0;j<2;j++){
    tube(u=>rung(.5*(j+u)),u=>.017+.013*(.5+.5*cos(3*PI*u)),3,j?red:.25,.65,11,7,()=>t)
   }
  }
 }
 // Arbors grow from a soma and bifurcate along their own tangent.
 function arbor(base:V,axis:V,len:number,r0:number,depth:number,red:number,offset:number,spread=1){
  const phase=rand()*4
  const up=unit(cross(axis,[.3,.35,-1])),out=cross(up,axis)
  const path=(t:number):V=>plus(base,scale(plus(scale(axis,t),plus(
    scale(up,t*(.13*sin(6*t+phase)+.06*sin(16*t+phase))),
    scale(out,t*(.13*cos(5*t-phase)+.08*cos(t*13+phase))))),len))
  const radius=(t:number)=>r0*(.87+.16*cos(t*19+phase)+.09*sin(37*t))*((1-t)**2+.085)
  tube(path,radius,3,red,.82,60,depth>1?14:6,t=>offset+len*t*.22)
  if(depth>1){
   for(let i=0;i<9;i++){
    const a=r()*tau
    tube(t=>plus(path(t),scale(plus(scale(up,cos(a+t*6)),scale(out,sin(a+t*6))),radius(t)*1.36+.018*sin(t*14+a))),
     t=>.006*(1-.66*t),2,i===2?1:.08,.74,38,3,t=>offset+len*t*.22)
   }
  }
  if(depth>0){
   for(let i=0;i<(depth>1?4:2);i++){
    const t=.26+.71*r(),s=i%2===1?1:-1
    const next=unit(plus(axis,plus(scale(up,s*(.39+r()*.98)*spread),scale(out,.75*rand()))))
    arbor(path(t),next,len*(.38+.48*r()),r0*.26,depth-1,red*.82,offset+t*len*.22,spread)
   }
  }
 }
 if(name==='neuron'){
  ball(origin,.385,0,.86,1.4,76,[1.09,.9,1])
  ball(origin,.252,1,.99,1.2,54)
  filigree(origin,.365,.85,14)
  for(let i=0;i<11;i++){
   const a=tau*(i+.08)/11+.14*rand(),d=unit([cos(a),sin(a),rand()*.82])
   arbor(scale(d,.16),d,1.36+.63*r(),.125+.10*r(),2,.29+.43*r(),0)
  }
 }
 if(name==='pulse'){
  for(let i=0;i<112;i++){
   const k=i%3-1,a=r()*tau,b=.04+.23*r(),speed=1+r()*3
   const path=(t:number):V=>{
    const x=t*7.3-3.65,split=(Math.tanh(1.8*(x+.2))+1)*.5
    const y=k*split*(.71+.18*sin(x*3))+.19*sin(x*2+.4)
    const f=x*speed+a
    return [x,y+b*cos(f)*(.48+.55*cos(1.8*x+a*.1)),.56*k*split+b*sin(f)+.48*cos(x*1.5)]
   }
   const radius=.0011+.021*r()**6
   tube(path,t=>radius*(.76+.24*cos(85*t+a)),i<16?6:2,k===1?.92:k===0?.0:.25,.27+r()*.65,142,4)
  }
 }
 if(name==='bridge'){
  for(const s of [-1,1]){
   const red=s===1?.88:.03,c:V=[s*.73,0,0]
   ball(c,.58,0,red,1.03,68,[1.07,.96,1])
   ball(c,.38,1,red,.74,42)
   filigree(c,.53,red,13)
   for(let j=0;j<7;j++){
    const dir=unit([s*(.6+r()*.45),rand(),rand()])
    arbor(plus(c,scale(dir,.32)),dir,1.3,.152,1,red,0,.55)
   }
   for(let j=0;j<23;j++){
    const y=rand()*.39,z=rand()*.4,phase=r()*6
    const path=(t:number):V=>[s*(.52-.506*t),y*(1-.89*t)+.034*sin(9*t+phase),z*(1-.85*t)+.028*cos(7*t+phase)]
    tube(path,t=>(.006+.058*(1-t)**4)*(.8+.2*sin(t*19+phase)),3,red,.72,28,6,t=>(1-s*(1-t))*.5)
   }
  }
 }
 if(name==='cortex'){
  for(const s of [-1,1]){
   const c:V=[-.018,.155,.325*s]
   ball(c,1,4,.06,1,100,[.955,.627,.372])
   for(let j=0;j<65;j++){
    const x=rand()*.68,phase=rand()*4,depth=r()*.34
    const path=(t:number):V=>[x*t+.055*sin(t*9+phase),-.46+.91*t+.14*sin(2.5*t)-.2*x*x*t,s*(.12+depth*t+.09*cos(5*t+phase))]
    tube(path,t=>.002+.004*sin(PI*t),2,j%3===1?.9:.05,.50,43,3)
   }
  }
  ball([.51,-.32,0],1,4,.23,.84,54,[.34,.237,.38],1,.11)
  tube(t=>[.08+.17*t*t,-.22-.63*t,0],t=>.16-.085*t,6,.21,.97,44,18)
  for(let j=0;j<20;j++){
   const a=r()*tau
   tube(t=>[.08+.17*t*t+cos(a)*(.19-.12*t),-.22-.65*t,sin(a)*(.19-.12*t)],t=>.005*(1-t*.5),2,.1,.7,34,4)
  }
 }
 return {vertex:new Float32Array(vertex),index:new Uint32Array(index)}
}
