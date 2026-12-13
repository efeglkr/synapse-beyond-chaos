import {view} from '../space'
import bodyVertex from './body.vert?raw'
import bodyFragment from './body.frag?raw'
import finalVertex from './finish.vert?raw'
import finalFragment from './finish.frag?raw'
import {poses} from './score'
import type {Body} from './bodies'

export type Frame={p:number,t:number,x:number,y:number,w:number,h:number,portrait:boolean,pupil:number}
export function createOptics(canvas:HTMLCanvasElement,onFail:()=>void){
 const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,stencil:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true})
 if(!gl) return null
 const dbg=gl.getExtension('WEBGL_debug_renderer_info')
 if(dbg&&/swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)))return null
 const g=gl
 const compact=matchMedia('(max-width:850px), (pointer:coarse)').matches
 const meshes=new Map<Body,{vao:WebGLVertexArrayObject,count:number}>()
 function program(vertex:string,fragment:string){
  const handle=g.createProgram()!
  for(const [kind,src] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]] as const){
   const shader=g.createShader(kind)!
   g.shaderSource(shader,src)
   g.compileShader(shader)
   g.attachShader(handle,shader)
   g.deleteShader(shader)
  }
  g.linkProgram(handle)
  if(!g.getProgramParameter(handle,g.LINK_STATUS))throw Error(g.getProgramInfoLog(handle)||'Shader failed')
  const uniform=(key:string)=>g.getUniformLocation(handle,key)
  g.useProgram(handle)
  ;['tissue','eye','field'].forEach((s,index)=>{
   const loc=uniform(s)
   if(loc)g.uniform1i(loc,index)
  })
  return {handle,orbit:uniform('orbit'),stage:uniform('stage'),lens:uniform('lens'),offset:uniform('offset'),motion:uniform('motion'),iris:uniform('iris'),pupil:uniform('pointerPupil')}
 }
 const first=program(bodyVertex,bodyFragment),finish=program(finalVertex,finalFragment)
 const worker=new Worker(new URL('./build.worker.ts',import.meta.url),{type:'module'})
 let stopped=false
 worker.onerror=onFail
 worker.onmessage=({data:{name,vertex,index}})=>{
  if(stopped)return
  const vao=g.createVertexArray()!
  g.bindVertexArray(vao)
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER,vertex,g.STATIC_DRAW)
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer())
  g.bufferData(g.ELEMENT_ARRAY_BUFFER,index,g.STATIC_DRAW)
  for(let k=0;k<3;k++){
   g.enableVertexAttribArray(k)
   g.vertexAttribPointer(k,4,g.FLOAT,false,48,k*16)
  }
  g.bindVertexArray(null)
  meshes.set(name,{vao,count:index.length})
 }
 worker.postMessage({simple:compact})
 const T=g.TEXTURE_2D
 function texture(unit:number){
  const handle=g.createTexture()!
  g.activeTexture(g.TEXTURE0+unit)
  g.bindTexture(T,handle)
  g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
  g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR)
  g.texParameteri(T,g.TEXTURE_WRAP_S,unit===0?g.REPEAT:g.CLAMP_TO_EDGE)
  g.texParameteri(T,g.TEXTURE_WRAP_T,unit===0?g.REPEAT:g.CLAMP_TO_EDGE)
  return handle
 }
 const images=[false,false]
 // Start the cell scene as soon as the membrane data arrives.
 texture(1)
 g.texImage2D(T,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]))
 g.generateMipmap(T)
 g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE)
 ;['tissue','eye'].forEach(async(name,index)=>{
  const img=new Image()
  img.src=import.meta.env.BASE_URL+'assets/'+name+'.png'
  try{
   await img.decode()
   if(stopped)return
   if(index===0)texture(0);else g.activeTexture(g.TEXTURE1)
   g.texImage2D(T,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,img)
   g.generateMipmap(T)
   images[index]=true
  }catch{if(!stopped)onFail()}
 })
 const target=texture(2)
 const fb=g.createFramebuffer()
 g.bindFramebuffer(g.FRAMEBUFFER,fb)
 g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,T,target,0)
 g.blendFunc(g.ONE,g.ONE)
 g.clearColor(0,0,0,0)
 let width=0,height=0,rate=1,active=false,lastTime=0,samples=0,elapsed=0
 const cap=compact?1900000:5100000
 const maxDim=Math.min(g.getParameter(g.MAX_TEXTURE_SIZE),g.getParameter(g.MAX_RENDERBUFFER_SIZE))
 const contextLost=(e:Event)=>{e.preventDefault();onFail()}
 canvas.addEventListener('webglcontextlost',contextLost)
 function render({p,t,x,y,w,h,portrait,pupil}:Frame,now:number){
  const {stage,iris,shots}=poses(p,t,w/h,x,y,portrait,pupil)
  if(!portrait)stage[1]-=.16*view.immersion*Math.min(1,Math.max(0,7-p))
  if(!images[0]||(iris[0]>0&&!images[1])||shots.some(l=>!meshes.has(l.name)))return false
  if(active&&lastTime){
   const delta=now-lastTime
   if(delta<200){samples++;elapsed+=delta}
   if(elapsed>1550){
    const avg=elapsed/samples
    if(avg>24&&rate>.66)rate=Math.max(.65,rate*.84)
    else if(avg>41&&rate<=.66&&!view.enabled){onFail();return false}
    else if(avg<14&&rate<.96)rate=Math.min(1,rate+.08)
    samples=elapsed=0
   }
  }
  lastTime=now
  const density=Math.min(Math.max(devicePixelRatio,1.25),Math.sqrt(cap/(w*h)),maxDim/Math.max(w,h))*rate
  const W=Math.max(2,Math.round(w*density)),H=Math.max(2,Math.round(h*density))
  g.activeTexture(g.TEXTURE2)
  if(W!==width||H!==height){
   canvas.width=width=W
   canvas.height=height=H
   g.viewport(0,0,W,H)
   g.texImage2D(T,0,g.RGBA8,W,H,0,g.RGBA,g.UNSIGNED_BYTE,null)
  }
  g.bindFramebuffer(g.FRAMEBUFFER,fb)
  g.clear(g.COLOR_BUFFER_BIT)
  g.enable(g.BLEND)
  g.useProgram(first.handle)
  g.uniform4fv(first.stage,stage)
  const phase=Math.sin(p*Math.PI)**2
  const sweep=view.enabled?phase:0
  const zoom=view.zoom*(1+.135*sweep)
  g.uniform3f(first.orbit,view.yaw+.16*sweep*Math.cos(Math.floor(p)*2.3),view.tilt+.095*sweep*Math.sin(Math.floor(p)*2.3),zoom)
  iris[1]*=zoom
  for(const {name,lens,offset,motion} of shots){
   const mesh=meshes.get(name)!
   g.bindVertexArray(mesh.vao)
   g.uniform4fv(first.lens,lens)
   g.uniform4fv(first.offset,offset)
   g.uniform4fv(first.motion,motion)
   g.drawElements(g.TRIANGLES,mesh.count,g.UNSIGNED_INT,0)
  }
  g.bindVertexArray(null)
  g.bindFramebuffer(g.FRAMEBUFFER,null)
  g.generateMipmap(T)
  g.disable(g.BLEND)
  g.useProgram(finish.handle)
  g.uniform4fv(finish.stage,stage)
  g.uniform4fv(finish.iris,iris)
  g.uniform1f(finish.pupil,pupil)
  g.drawArrays(g.TRIANGLES,0,3)
  active=true
  return true
 }
 return {render,dispose(){
  stopped=true
  worker.terminate()
  canvas.removeEventListener('webglcontextlost',contextLost)
  if(!g.isContextLost())g.getExtension('WEBGL_lose_context')?.loseContext()
 }}
}
