import * as T from 'three'
import type {U} from './particles'
const noise=`
 float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
 float value(vec2 x){
  vec2 i=floor(x),f=fract(x);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float fbm(vec2 p){
  float v=0.,a=.53;
  for(int i=0;i<5;i++){v+=a*value(p);p=mat2(1.68,1.17,-1.17,1.68)*p;a*=.51;}
  return v;
 }`
export function radiance(u:U,size:number,color:number,kind='flare'){
 const lens=kind==='lens'
 const shader=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:lens?T.NormalBlending:T.AdditiveBlending,
  uniforms:{...u,tint:{value:new T.Color(color).convertLinearToSRGB()},angle:{value:0}},
  vertexShader:`varying vec2 coord;
   void main(){
    coord=uv*2.-1.;
    vec4 mid=modelViewMatrix*vec4(0.,0.,0.,1.);
    mid.xy+=position.xy*length(modelMatrix[0].xyz);
    gl_Position=projectionMatrix*mid;
   }`,
  fragmentShader:`varying vec2 coord;
   uniform float time,fade,blast,scatter,angle;
   uniform vec3 tint;
   ${noise}
   void main(){
    vec2 q=coord;
    float r=length(q);
    if(r>1.)discard;
    float a=atan(q.y,q.x);
    float f=fade*max(0.,1.-blast*2.6-scatter*.94)*(1.-smoothstep(.76,1.,r));
    ${lens?`
     float ca=cos(angle),sa=sin(angle);
     q=mat2(ca,sa,-sa,ca)*q;
     float h=.245;
     float rim=exp(-abs(r-h)*255.);
     float x=q.x,y=q.y;
     float bend=sqrt(max(0.,.088-x*x*.76));
     float belt=y+.028*sin(x*5.)-.015*x;
     float d=abs(belt)/(.011+.092*abs(x));
     float top=abs(y-bend)/(.048+.017*sin(a*3.));
     float under=abs(y+.81*bend)/.021;
     float loc=min(d,min(top,under)+smoothstep(.265,.364,abs(x))*3.);
     float clouds=fbm(vec2(loc*5.+.23*sin(a*6.+time),a*2.-.19*time));
     float streak=.25+.96*pow(clouds,2.)+.42*value(vec2(loc*57.,a*3.-time*.34));
     float arc=exp(-loc*1.25)*streak;
     float behind=smoothstep(h-.005,h+.003,r);
     float front=smoothstep(-.19,-.008,-belt)*exp(-d*1.95);
     float energy=arc*behind+front*.09+.09*exp(-loc*.32)*behind;
     energy*=1.3+.66*cos(a+2.5);
     vec3 disk=vec3(1.,.37,.087)*energy*1.9+vec3(1.,.84,.5)*energy*energy;
     disk+=vec3(1.,.77,.47)*rim*1.52+vec3(.67,.25,.075)*exp(-abs(r-h)*23.)*behind;
     disk+=vec3(.24,.1,.04)*exp(-abs(r-h)*6.)*behind;
     float alpha=max(1.-behind,clamp(length(disk)*3.,0.,1.));
     gl_FragColor=vec4(disk,alpha*f);
    `:kind==='sun'?`
     float v=fbm(vec2(a*32.,r*4.-time*.54));
     float p=fbm(vec2(a*11.+v,7.*r-time*.2));
     float plume=exp(-max(0.,r-.46)*(19.-12.*v))*(.2+p*1.6);
     float flame=exp(-abs(r-.46)*55.)*(.38+pow(p*1.6,3.));
     float corona=plume*smoothstep(.43,.48,r);
     gl_FragColor=vec4(vec3(1.,.23,.019)*corona+vec3(1.,.55,.085)*flame,f);
    `:`
     float rays=exp(-abs(q.y)*165.-abs(q.x)*3.)+.31*exp(-abs(q.x)*125.-abs(q.y)*5.);
     float v=.56+.44*value(vec2(a*135.,time*.42));
     float light=exp(-r*22.)*3.+exp(-r*6.)*.6+exp(-r*4.)*v*.42+rays;
     gl_FragColor=vec4(tint*light,f);
    `}
   }`
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(size,size),shader)
 mesh.renderOrder=lens?3:1
 return mesh
}
export function body(u:U,name:string,radius:number){
 const sun=name==='sun'
 const map=new T.TextureLoader().load(import.meta.env.BASE_URL+'sky/'+name+'.jpg')
 map.wrapS=T.RepeatWrapping
 const material=new T.ShaderMaterial({
  uniforms:{...u,surface:{value:map}},transparent:true,
  vertexShader:`
   varying vec3 n,localNormal,light;
   varying vec2 st;
   void main(){
    n=normalMatrix*normal;localNormal=normal;st=uv;
    light=mat3(viewMatrix)*normalize(-modelMatrix[3].xyz+vec3(.001,.001,.001));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 n,localNormal,light;varying vec2 st;
   uniform sampler2D surface;
   uniform float time,fade,blast,scatter;
   ${noise}
   void main(){
    if(fade<.01||blast*3.+scatter>=1.)discard;
    vec3 N=normalize(n);
    float edge=1.-abs(N.z);
    vec3 rgb=texture2D(surface,st).rgb;
    ${sun?`
     float v=fbm(st*86.+time*.08);
     float plasma=fbm(st*218.+v*3.-time*.17);
     float hot=pow(rgb.g,2.)*(.92+plasma*.91)+.15*v;
     rgb=vec3(1.35,.57,.09)*hot+vec3(.43,.032,.004)+vec3(.18,.21,.12)*pow(hot,3.);
     rgb+=vec3(.68,.49,.16)*pow(edge,3.);
    `:`
     float nl=dot(N,normalize(light));
     rgb*=.08+.97*max(0.,nl);
     rgb+=vec3(.35,.58,.84)*pow(edge,3.)*(.14+max(0.,nl));
    `}
    gl_FragColor=vec4(rgb,fade*max(0.,1.-blast*3.-scatter));
   }`
 })
 return new T.Mesh(new T.SphereGeometry(radius,96,64),material)
}
