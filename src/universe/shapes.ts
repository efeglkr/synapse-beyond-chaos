const {sin,cos,sqrt,pow,PI}=Math,tau=2*PI
export function randomSequence(seed:number){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
export type StarBuffers={pos:Float32Array;rgb:Float32Array;sizes:Float32Array}
export function generate(i:number,compact:boolean):StarBuffers{
 const rand=randomSequence(217+i*34),g=()=>rand()+rand()+rand()-1.5
 const count=compact?48000:85000
 const pos=new Float32Array(count*3),rgb=new Float32Array(count*3),sizes=new Float32Array(count)
 const knots=Array.from({length:65},()=>({x:g()*2.25,y:g()*1.25,z:g()*1.3}))
 const dist=(a:typeof knots[number],b:typeof knots[number])=>(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2
 const lines=knots.flatMap(q=>knots.slice().sort((a,b)=>dist(a,q)-dist(b,q)).slice(1,5).map(v=>[q,v]))
 const solar=[[.51,.039],[.74,.062],[.97,.071],[1.19,.052],[1.59,.145],[1.97,.118],[2.28,.078],[2.61,.076]]
 for(let j=0;j<count;j++){
  const a=rand()*tau,m=rand()*2-1,ca=cos(a),sa=sin(a),k=sqrt(1-m*m),r=rand(),n=g(),h=g()
  const haze=rand()<.14,bright=rand()**7
  let x=0,y=0,z=0,color=0xffdda0,b=.26+bright,w=.007+bright*.021
  if(i===0){
   // Radiation fronts and a primordial field of radially stretched hot filaments.
   const angle=Math.round(a*22)/22,latitude=Math.round(m*12)/12
   const d=pow(r,1.6)*2.8
   const phi=angle+n*.018+sin(d*3+latitude*7)*.021
   x=cos(phi)*d*k;y=(latitude+h*.027)*d;z=sin(phi)*d*k
   color=d<.38?0xfff8da:rand()<.42?0xff5925:rand()<.68?0xffae5c:0xa69fff
   b*=1.28-d*.25
  }else if(i===1){
   const [from,to]=lines[Math.floor(rand()*lines.length)]
   const t=.5-.5*cos(PI*r),width=.035+.13*sin(PI*t)**2
   x=from.x+(to.x-from.x)*t+n*width
   y=from.y+(to.y-from.y)*t+h*width+.085*sin(t*PI)
   z=from.z+(to.z-from.z)*t+g()*width
   color=t<.08||t>.92?0xffca8b:rand()<.64?0x7579ff:0xf178db
   b*=.96
  }else if(i===2){
   const arm=j%4,dist=2.62*r**.82
   const theta=arm*PI/2-4.1*Math.log(dist+.25)+n*(.19+.47*r)+.12*sin(7*dist+arm)
   const radial=dist+h*.14
   x=cos(theta)*radial;y=g()*(.08+.32*Math.exp(-dist*3));z=sin(theta)*radial
   color=dist<.62?0xffca89:rand()<.1?0xff6ea6:rand()<.78?0x749fff:0xffebcf
   w*=1.2;b*=1.24-.4*r
   if(j%8===0){x=g()*1.9;y=g()*.26;z=g()*1.9;b*=.45;color=0xdca371}
  }else if(i===3){
   // Twisted bipolar outflows, narrow waist and two scalloped outer shells.
   const d=r*2-1,theta=a+1.1*d,fold=sin(a*6+2.4*d)+.5*sin(a*13-d)
   const width=(.13+.99*sin(2.1*Math.abs(d))**1.35)*(1+.16*fold+n*.11)*(j%4===0?.71:1)
   x=cos(theta)*width;y=d*1.71+h*.09+fold*.14*d;z=sin(theta)*width
   color=Math.abs(d)<.4?0x53d9ff:Math.abs(d)>.86?0xff7936:rand()<.57?0xa693ff:0xff4e8a
   b*=.74
  }else if(i===4){
   const l=j%11,[dist,rad]=solar[l%8]
   const angle=[.2,2.9,4.94,1.1,3.57,6.09,2.45,.74][l%8]
   x=dist*cos(angle)+ca*k*rad;y=m*rad;z=dist*sin(angle)+sa*k*rad
   if(l>=8){const d=1.37+n*.064;x=ca*d;y=h*.024;z=sa*d}
   color=l===2?0x6ab8ff:0xffcc8b;b*=.21;w*=.7
  }else if(i===5){
   const arc=(j%67)*.88
   const flare=j%7===0
   const d=1.17+(flare?.36*sin(PI*r)**2*(.6+.4*sin(arc*6)):.085*n)
   x=flare?cos(arc+r*.28)*d:ca*k*d
   y=flare?sin(arc+r*.28)*d:m*d
   z=flare?g()*.1:sa*k*d
   color=rand()<.48?0xff5515:0xffae43
   b*=.58
  }else if(i===6){
   // Shock fronts, Rayleigh–Taylor fingers and hot ejecta.
   const knot=Math.round(a*65)/65
   const f=sin(knot*13+4*m)+sin(7*m+2*a)+.62*sin(42*knot+7*m)
   const d=(1.13+.18*f+.12*n)*(j%5===0?r*1.7:.76+r*.35)
   x=ca*k*d;y=m*d;z=sa*k*d
   color=j%5===0?0xffce8a:f<-.8?0x479fff:f<.28?0xff6530:0xff3c69
   b*=.84
  }else{
   const d=.84+1.92*r*r
   x=ca*d;z=sa*d;y=n*.045
   color=r>.51?0xff531a:0xffc679;b*=.43
  }
  if(haze){w=.085+.18*rand();b*=([.023,.063,.088,.17,.001,.012,.11,.029][i])}
  pos[j*3]=x;pos[j*3+1]=y;pos[j*3+2]=z;sizes[j]=w
  rgb[j*3]=(color>>16)*b/255;rgb[j*3+1]=((color>>8)&255)*b/255;rgb[j*3+2]=(color&255)*b/255
 }
 return {pos,rgb,sizes}
}
