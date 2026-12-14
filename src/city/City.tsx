import React,{useEffect,useRef} from 'react'
import * as T from 'three'
type Props={progress:React.RefObject<number>;ready:()=>void}
export default function City({progress,ready}:Props){
 const canvas=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
  const element=canvas.current!
  let renderer:T.WebGLRenderer
  try{renderer=new T.WebGLRenderer({canvas:element,antialias:true,powerPreference:'high-performance'})}catch{return}
  renderer.setClearColor(0x05151e);renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3
  const scene=new T.Scene();scene.fog=new T.FogExp2(0x081e29,.014)
  const cam=new T.PerspectiveCamera(43,1,.1,240)
  const ambient=new T.HemisphereLight(0x9adee7,0x08292c,2.4)
  scene.add(ambient)
  const sun=new T.DirectionalLight(0xffd5a3,3.8);sun.position.set(-12,28,9);scene.add(sun)
  const city=new T.Group();scene.add(city)
  let seed=773
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const box=new T.BoxGeometry(1,1,1),matrix=new T.Matrix4(),q=new T.Quaternion()
  const white=new T.MeshStandardMaterial({color:0x779a9e,roughness:.63,metalness:.2})
  const buildings=new T.InstancedMesh(box,white,500)
  const windows=new T.InstancedMesh(box,new T.MeshBasicMaterial({color:0xffd1a1}),18000)
  const roofs=new T.InstancedMesh(box,new T.MeshStandardMaterial({color:0x20444d,roughness:.72}),500)
  const greens=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0x326f62,roughness:1}),1500)
  let b=0,w=0,tr=0
  function instance(mesh:T.InstancedMesh,n:number,x:number,y:number,z:number,sx:number,sy:number,sz:number){
   matrix.compose(new T.Vector3(x,y,z),q,new T.Vector3(sx,sy,sz));mesh.setMatrixAt(n,matrix)
  }
  const blocks:{x:number;z:number;h:number}[]=[]
  for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){
   if((x< -4&&z>0)||(Math.abs(x)<=1&&Math.abs(z)<=1))continue
   const X=x*3.3,Z=z*3.3
   const h=.9+rand()*3.8
   const bw=1.15+rand()*.85,bd=1.2+rand()*.8
   instance(buildings,b,X,h/2,Z,bw,h,bd)
   buildings.setColorAt(b,new T.Color().setHSL(.52+rand()*.05,.12+rand()*.2,.3+rand()*.19))
   instance(roofs,b,X,h+.08,Z,bw+.12,.16,bd+.12)
   for(let level=.45;level<h-.15;level+=.48)for(let col=-.5;col<=.5;col+=.5){
    if(rand()>.18)instance(windows,w++,X+col*bw*.65,level,Z+bd/2+.014,.17,.23,.022)
    if(rand()>.22)instance(windows,w++,X+bw/2+.014,level,Z+col*bd*.65,.022,.23,.17)
   }
   blocks.push({x:X,z:Z,h})
   for(let j=0;j<4;j++){
    const tx=X+(j<2?-1.3:1.3),tz=Z+(j%2?1.22:-1.22)
    instance(greens,tr++,tx,.6+rand()*.3,tz,.31,.56,.32)
   }
   b++
  }
  buildings.count=roofs.count=b;windows.count=w;greens.count=tr
  city.add(buildings,roofs,windows,greens)
  const ground=new T.Mesh(new T.PlaneGeometry(110,110),new T.MeshStandardMaterial({color:0x102b33,roughness:.83,metalness:.25}))
  ground.rotation.x=-Math.PI/2;ground.position.y=-.025;scene.add(ground)
  const water=new T.Mesh(new T.PlaneGeometry(90,140),new T.MeshStandardMaterial({color:0x0b394e,metalness:.75,roughness:.19}))
  water.rotation.x=-Math.PI/2;water.position.set(-66,.015,6);scene.add(water)
  const roadMaterial=new T.MeshBasicMaterial({color:0x235561,transparent:true,opacity:.65})
  for(let j=-8;j<=8;j++){
   const a=new T.Mesh(new T.PlaneGeometry(.045,53),roadMaterial);a.rotation.x=-Math.PI/2;a.position.set(j*3.3+1.64,.03,0)
   const c=a.clone();c.rotation.z=Math.PI/2;c.position.set(0,.031,j*3.3+1.64);city.add(a,c)
  }
  // Public spaces provide recognisable landmarks across camera approaches.
  const campus=new T.Group()
  const campusMat=new T.MeshStandardMaterial({color:0x9eaaa3,roughness:.6,metalness:.15})
  for(let j=0;j<3;j++){
   const wing=new T.Mesh(new T.BoxGeometry(j===0?4.5:1.1,1.35,j===0?1.1:3.8),campusMat)
   wing.position.set(j===0?0:j===1?-1.7:1.7,.7,j===0?-1.4:0)
   campus.add(wing)
  }
  campus.position.set(-3.3,0,-3.3);city.add(campus)
  const park=new T.Mesh(new T.CylinderGeometry(2.4,2.4,.08,80),new T.MeshStandardMaterial({color:0x234f43,roughness:1}))
  park.position.set(6.6,.06,0);city.add(park)
  const labels=new T.Group();city.add(labels)
  const labelsData:[string,number,number,string][]=[['KAMPÜS',-3.3,-3.3,'#8de4d0'],['İŞLETMELER',6.6,6.6,'#ffdaa2'],['YAŞAM',0,9.9,'#b6cef8']]
  labelsData.forEach(([text,x,z,color])=>{
   const c=document.createElement('canvas');c.width=512;c.height=128
   const ctx=c.getContext('2d')!;ctx.fillStyle='#08222cdd';ctx.fillRect(0,0,512,128)
   ctx.strokeStyle=color;ctx.lineWidth=3;ctx.strokeRect(2,2,508,124)
   ctx.fillStyle=color;ctx.font='500 33px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,77)
   const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace
   const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthTest:false,opacity:.8}))
   sprite.scale.set(3.1,.775,1);sprite.position.set(x,7.3,z);labels.add(sprite)
  })
  const plaza=new T.Mesh(new T.CylinderGeometry(3.45,3.45,.1,96),new T.MeshStandardMaterial({color:0x284e57,metalness:.4,roughness:.4}));city.add(plaza)
  const loops:T.Mesh[]=[]
  for(let i=0;i<4;i++){
   const loop=new T.Mesh(new T.TorusGeometry(1.1+i*.68,.012,8,180),new T.MeshBasicMaterial({color:i%2?0x60ddd0:0xffd5a0,transparent:true,opacity:.6}))
   loop.rotation.x=-Math.PI/2;loop.position.y=.09;city.add(loop);loops.push(loop)
  }
  const pins=new T.Group(),bars=new T.Group(),links=new T.Group(),voices=new T.Group()
  city.add(pins,bars,links,voices)
  const colors=[0x60e4d4,0xffc88d,0x94b9fc]
  const rings:T.Mesh[]=[]
  const locations=[[-6.6,0],[3.3,-6.6],[6.6,6.6],[-3.3,9.9],[9.9,-3.3],[-9.9,-9.9],[0,0]]
  locations.forEach(([x,z],j)=>{
   const stem=new T.Mesh(new T.CylinderGeometry(.018,.018,5,8),new T.MeshBasicMaterial({color:colors[j%3],transparent:true,opacity:.6}))
   stem.position.set(x,3.8,z)
   const head=new T.Mesh(new T.OctahedronGeometry(.3),new T.MeshStandardMaterial({color:colors[j%3],emissive:colors[j%3],emissiveIntensity:1.2,metalness:.5,roughness:.23}))
   head.position.set(x,6.4,z);pins.add(stem,head)
   const ring=new T.Mesh(new T.TorusGeometry(.75,.018,8,80),new T.MeshBasicMaterial({color:colors[j%3]}))
   ring.position.set(x,.2,z);ring.rotation.x=-Math.PI/2;city.add(ring);rings.push(ring)
   const curve=new T.CatmullRomCurve3([new T.Vector3(x,5,z),new T.Vector3(x*.5,8+j*.2,z*.5),new T.Vector3(0,2,0)])
   links.add(new T.Mesh(new T.TubeGeometry(curve,70,.022,5,false),new T.MeshBasicMaterial({color:colors[j%3],transparent:true,opacity:.65})))
   const bar=new T.Mesh(new T.BoxGeometry(.45,4+j*.5,.45),new T.MeshBasicMaterial({color:colors[j%3],transparent:true,opacity:.58}))
   bar.position.set(x,3+j*.25,z);bars.add(bar)
   for(let k=0;k<4;k++){
    const halo=new T.Mesh(new T.TorusGeometry(.5+k*.35,.01,6,80),new T.MeshBasicMaterial({color:colors[j%3],transparent:true,opacity:.6-k*.12}))
    halo.position.set(x,5+k*.12,z);halo.rotation.y=Math.PI/2;voices.add(halo)
   }
  })
  const sparks=new T.BufferGeometry(),pts=new Float32Array(1200*3)
  for(let i=0;i<1200;i++){pts[i*3]=(rand()-.5)*80;pts[i*3+1]=rand()*18;pts[i*3+2]=(rand()-.5)*80}
  sparks.setAttribute('position',new T.BufferAttribute(pts,3))
  const points=new T.Points(sparks,new T.PointsMaterial({color:0x9be6e3,size:.037,transparent:true,opacity:.7,sizeAttenuation:true}));scene.add(points)
  const shots=[
   [27,24,33,0,0,0],[4,33,20,0,1,0],[-9,10,18,-3,1,0],
   [-8,6,6,0,3,0],[0,26,1,0,0,0],[10,5,12,3,1,0],
   [9,5,-12,0,1,-3],[25,28,-24,0,0,0]
  ]
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  let frame=0,last=0,time=0,avg=16,quality=1,shown=false
  const look=new T.Vector3(),pos=new T.Vector3()
  function draw(now:number){
   const ms=last?Math.min(90,now-last):16;last=now;time+=ms*.001
   const p=progress.current,i=Math.min(6,Math.floor(p)),f=p-i
   const smooth=f*f*(3-2*f)
   const A=shots[i],B=shots[i+1]
   const bend=Math.sin(Math.PI*f)
   pos.set(T.MathUtils.lerp(A[0],B[0],smooth),T.MathUtils.lerp(A[1],B[1],smooth),T.MathUtils.lerp(A[2],B[2],smooth))
   const portrait=innerWidth/innerHeight<1.1
   if(portrait)pos.multiplyScalar(1.42)
   if(!reduced){pos.x+=Math.sin(time*.13)*.36+bend*Math.sin(i*2.2)*3;pos.y+=Math.cos(time*.17)*.16}
   look.set(T.MathUtils.lerp(A[3],B[3],smooth),T.MathUtils.lerp(A[4],B[4],smooth),T.MathUtils.lerp(A[5],B[5],smooth))
   cam.position.copy(pos);cam.lookAt(look)
   if(!reduced)cam.rotateZ(bend*Math.sin(i*1.7)*.045)
   const activity=(center:number)=>Math.max(0,1-Math.abs(p-center)*.62)
   labels.visible=p>1.45&&p<6.5
   pins.scale.y=.5+.5*activity(2);bars.scale.y=.025+.975*activity(4);links.visible=p> .3;voices.visible=p>2.4&&p<4.6
   voices.rotation.y=Math.sin(time*.3)*.08
   rings.forEach((ring,j)=>{const pulse=(time*.26+j*.14)%1;ring.scale.setScalar(1+pulse*.5);(ring.material as T.MeshBasicMaterial).opacity=1-pulse*.8})
   points.rotation.y=time*.004
   avg+=(ms-avg)*.02
   if(avg>31&&quality>.66){quality*=.9;avg=19}
   const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio,Math.sqrt(3500000/(W*H)))*quality
   const w=Math.floor(W*d),h=Math.floor(H*d)
   if(element.width!==w||element.height!==h){renderer.setSize(w,h,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
   renderer.render(scene,cam)
   if(!shown){ready();shown=true}
   frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
  return ()=>{cancelAnimationFrame(frame);scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Points){o.geometry.dispose();const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{(m as T.MeshBasicMaterial).map?.dispose();m.dispose()})}});renderer.dispose();renderer.forceContextLoss()}
 },[])
 return <canvas ref={canvas} className="city-world" aria-hidden="true"/>
}
