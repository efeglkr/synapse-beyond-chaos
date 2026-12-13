import type { Body } from './bodies'
const {sin,cos,PI}=Math
const clamp=(v:number)=>Math.min(1,Math.max(0,v))
const ease=(a:number,b:number,x:number)=>{const v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
type Quad=[number,number,number,number]
export type View={name:Body,lens:Quad,offset:Quad,motion:Quad}

export function poses(progress:number,clock:number,aspect:number,x=0,y=0,portrait=false,pupil=-1){
 const shots:View[]=[]
 const stage:Quad=[aspect,portrait?.486:.711,clock,progress]
 const iris:Quad=[0,1,x,y]
 const scale=portrait?Math.min(.889,aspect*1.14):Math.min(1,aspect*.569)
 const t=clock,dt=sin(.63*t)
 function body(name:Body,id:number,alpha:number,size:number,X:number,Y:number,Z:number,yaw:number,pitch:number,roll:number,seed=0,phase=0,red=0){
  if(alpha<.002)return
  shots.push({name,lens:[yaw-x*.55,pitch+y*.45,roll,alpha],offset:[X*scale,Y*scale,Z,size*scale],motion:[id,seed,phase,red]})
 }
 const p=progress
 if(p<1.94){
  const divide=ease(.16,.91,p),split=ease(.32,1.02,p),dive=ease(1.08,1.91,p)
  const pull=1+.45*sin(PI*divide)+2.48*dive*dive
  const a=1-ease(1.47,1.92,p)
  const yaw=.176*t+.15*dt+1.63*divide+1.8*dive
  const roll=.11*sin(.59*t)+.59*split-1.11*dive
  body('seed',0,a,pull*(.988-.398*split),(.02*dt-.135*split)*pull,(.03*cos(.8*t)-.12*split)*pull,.13+.06*dt+.12*split+.9*dive,yaw,.27*cos(t*.49),roll,0,sin(divide*PI),.07*split)
  body('tail',1,1-ease(.26,.83,p),1.1+.15*divide,0,0,0,0,.09*dt,.12+.1*dt+.45*divide)
  if(p>.18){
   const points=[
    [.47,.51,.49,.37,.66],[.62,-.45,-.67,.41,.04],[-.69,.54,-.4,.4,.11],[-.55,-.72,.46,.239,.46],
    [.01,.94,-1.28,.238,.24],[1.13,.02,.58,.255,.31],[-1.07,-.28,-.63,.328,.77],
    [.11,-1.1,-1.4,.37,.06],[-.14,.56,1.44,.145,.19],[.25,-.43,1.39,.103,.12]
   ]
   points.forEach(([u,v,z,r,red],j)=>{
    const f=ease(.18+j*.029,.85+j*.024,p)
    const angle=.187*dt+.10*sin(.68*t+j)+.068*t-1.46*dive
    const dist=f*(1+.091*sin(.76*t+j*9.))*pull
    body('bud',0,f*a*.86,r*f*pull,(u*cos(angle)-v*sin(angle))*dist,(v*cos(angle)+u*sin(angle))*dist,z*f+1.29*dive,t*.32+j,yaw-j*.2,roll+.2*j,j,.2*sin(f*PI),red)
   })
  }
 }
 if(p>1.23&&p<2.94){
  const arrive=1-ease(1.24,2,p),rush=ease(2.1,2.98,p)
  body('helix',2,ease(1.26,1.85,p)*(1-ease(2.48,2.93,p)),(1-.79*arrive+2.35*rush*rush),-.31*arrive-.26*rush,.03*dt-.3*arrive,-.22-arrive+.53*rush,.21+.15*dt+.9*arrive-.52*rush,.1*cos(t*.6),.88-.08*dt-.75*arrive+.74*rush,0,rush-arrive)
 }
 if(p>2.29&&p<4){
  const enter=ease(2.29,3,p),exit=ease(3.08,3.995,p)
  const glow=ease(2.26,2.71,p)*(1-ease(3.56,3.985,p))
  const size=(.16+enter*1.03)*(1+2.96*sin(PI*exit)**2-.84*exit)
  body('neuron',3,glow,size,.17*(1-enter),-.07*(1-enter),.16*dt,.23*t+.42*enter+1.46*exit,.24*sin(t*.56)+.32*exit,.12*dt-1.21*exit,0,enter-1+exit)
 }
 if(p>3.36&&p<4.8){
  const arrival=1-ease(3.42,4,p),depart=ease(4.12,4.81,p)
  iris[0]=ease(3.36,3.71,p)*(1-ease(4.44,4.8,p))
  iris[1]=(1.005+.013*dt+4.62*arrival**2+6.4*depart**2)*Math.min(1,scale*1.27)
 }
 if(p>4.37&&p<5.96){
  const open=ease(4.37,5,p),exit=ease(5.05,5.97,p)
  body('pulse',5,ease(4.34,4.7,p)*(1-ease(5.47,5.96,p)),.39+.63*open+exit*1.64,.28*(1-open)-.36*exit,.044*dt,-.13,.25+.19*dt+1.18*(1-open)-.43*exit,.27*dt,.36+.16*dt+1.62*(1-open)-.88*exit,0,exit-open)
 }
 if(p>5.28&&p<6.84){
  const open=ease(5.28,5.98,p),exit=ease(6.12,6.89,p)
  body('bridge',6,ease(5.24,5.72,p)*(1-ease(6.44,6.84,p)),.69+.16*open+2.85*exit**2,.48*(1-open),-.44*(1-open),.06*dt,.34*dt+1.13*(1-open),.28*cos(t*.55),-.91+.16*dt-.52*(1-open)+1.6*exit)
 }
 if(p>6.35){
  const enter=1-ease(6.36,7,p)
  body('cortex',7,ease(6.34,6.77,p), .90+3.12*enter**2,-.05,-.033,.07,.43+.38*sin(.53*t)+2.3*enter,.22+.12*dt,.06+.063*dt-enter*.82)
 }
 return {shots,stage,iris,pupil}
}
