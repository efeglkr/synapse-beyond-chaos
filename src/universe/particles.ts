import * as T from 'three'
const {sin,cos,sqrt,pow,PI}=Math,tau=2*PI
import {randomSequence,generate,type StarBuffers} from './shapes'
export const uniforms=()=>({
 time:{value:0},blast:{value:0},scatter:{value:0},fade:{value:1},pointer:{value:new T.Vector2()},pixels:{value:720},warp:{value:0}
})
export type U=ReturnType<typeof uniforms>
export class Cloud{
 pos:number[]=[];rgb:number[]=[];sizes:number[]=[]
 add(x:number,y:number,z:number,color:number,w:number,b=1){
  this.pos.push(x,y,z);this.sizes.push(w)
  this.rgb.push((color>>16)*b/255,((color>>8)&255)*b/255,(color&255)*b/255)
 }
 mesh(u:U,sky=false,buffers?:StarBuffers){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(buffers?.pos??new Float32Array(this.pos),3))
  g.setAttribute('tone',new T.BufferAttribute(buffers?.rgb??new Float32Array(this.rgb),3))
  g.setAttribute('radius',new T.BufferAttribute(buffers?.sizes??new Float32Array(this.sizes),1))
  const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute float radius;
   attribute vec3 tone;
   uniform float time,blast,scatter,fade,pixels,warp;
   uniform vec2 pointer;
   varying vec3 c;
   varying float spark;
   void main(){
    vec3 p=position;
    float id=float(gl_VertexID);
    float r=fract(sin(id*17.123)*4375.345);
    vec3 noise=fract(sin(id*vec3(13.4,5.8,2.9))*4375.1)-.5;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    ${sky?'mv.z+=warp*(1.+r*12.);':`
     vec4 clip=projectionMatrix*mv;
     float d=distance(clip.xy/max(.1,clip.w),pointer);
     float blow=scatter*(.32+1.3*exp(-2.*d*d));
     mv.xyz+=blow*(noise*3.+vec3(sin(time+id)*.16,.4,.3));
     mv.xyz+=blast*(normalize(p+.14*noise)*(.18+1.68*r)+noise*1.15);
    `}
    gl_Position=projectionMatrix*mv;
    float size=radius*pixels/max(-mv.z,.2);
    float flash=blast*1.22+scatter*.53;
    if(radius<.055)size*=1.+flash*1.28;
    gl_PointSize=clamp(size,1.,105.);
    spark=step(.055,radius);
    c=tone*(.84+.16*sin(id+time*(.6+r*2.)))*fade*min(1.,size);
    c*=smoothstep(.1,.55,-mv.z);
    c*=1.+flash*2.5;
    c+=vec3(.3,.125,.04)*flash*min(1.,size)*fade*(1.-spark);
   }`,
   fragmentShader:`
    varying vec3 c;
    varying float spark;
    void main(){
     vec2 q=gl_PointCoord*2.-1.;
     float d=dot(q,q);
     float core=exp(-d*13.)+.18*exp(-d*4.);
     gl_FragColor=vec4(c*mix(core,exp(-d*6.),spark),1.);
    }`
  })
  const mesh=new T.Points(g,m);mesh.frustumCulled=false
  return mesh
 }
}
export function sky(scene:T.Scene,u:U){
 const rand=randomSequence(919)
 const texture=new T.TextureLoader().load(import.meta.env.BASE_URL+'sky/stars_milky_way.jpg')
 texture.colorSpace=T.SRGBColorSpace
 const sphere=new T.Mesh(new T.SphereGeometry(90,48,32),new T.MeshBasicMaterial({map:texture,side:T.BackSide,color:0x887faa,depthWrite:false}))
 sphere.renderOrder=-3;sphere.rotation.z=-.48;scene.add(sphere)
 const c=new Cloud()
 for(let i=0;i<14500;i++){
  const a=rand()*tau,y=rand()*2-1,r=7+rand()*55,k=r*sqrt(1-y*y),w=rand()**7
  c.add(cos(a)*k,y*r,sin(a)*k,rand()<.72?0xbcd9ff:0xffca95,.037+w*.13,.3+rand()*.7)
 }
 const stars=c.mesh(u,true)
 stars.renderOrder=-2
 scene.add(stars)
 return {stars,sphere}
}
export function particles(i:number,u:U,buffers?:StarBuffers){
 return new Cloud().mesh(u,false,buffers??generate(i,innerWidth<700))
}
