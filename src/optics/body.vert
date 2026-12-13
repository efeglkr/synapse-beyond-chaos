#version 300 es
precision highp float;
layout(location=0) in vec4 point;
layout(location=1) in vec4 pivot;
layout(location=2) in vec4 props;
uniform highp sampler2D tissue;
uniform vec4 stage; // aspect, image center, time, story
uniform vec3 orbit;
uniform vec4 lens; // yaw, pitch, roll, opacity
uniform vec4 offset; // world offset and scale
uniform vec4 motion; // scene, seed, phase, chromatic bias
out vec3 local;
out vec3 view;
out vec4 info;
out vec4 atr;
out float activeWave;
mat2 spin(float t){float a=cos(t),b=sin(t);return mat2(a,b,-b,a);}
float sq(float v){return v*v;}
float tex(vec2 p){return textureLod(tissue,p,2.0).r-.5;}
void main(){
 float id=motion.x;
 float seed=motion.y;
 float t=stage.z+seed;
 float phase=motion.z;
 vec3 p=point.xyz,c=pivot.xyz;
 float mat=point.w;
 local=p;
 float w=pivot.w;
 float u=props.x;
 vec3 dir=p-c;
 float pulse=sin(t*1.55);
 float swell=pow(.5+.5*pulse,5.0);
 float wave=0.;
 float relief=0.;
 if(mat==4.){
  // Cortical sulci are displaced in 3D, with a separate cerebellar fold direction.
  vec3 n=normalize(dir/vec3(.96,.61,.37));
  vec2 uv=vec2(atan(n.z,n.x)*.318309886+1.,acos(clamp(n.y,-1.,1.))*.318309886);
  float gy=textureLod(tissue,uv*vec2(1.,1.)+vec2(.016,.03),1.).a;
  if(u>.5)gy=.3*gy+.7*(.5+.5*cos(119.*dir.y+2.*sin(18.*dir.x)));
  float fold=tex(p.xy*.52+p.z*.18);
  relief=gy;
  p+=normalize(dir)*((gy-.59)*mix(.099,.041,u)+.056*fold);
  p*=1.+.016*swell;
  local=p;
  wave=.9*pow(max(0.,cos(4.4*p.x-3.7*p.y+2.5*p.z-1.86*t+fold*2.)),6.);
 }else if(mat<1.5){
  float r=props.w;
  vec3 n=dir/r;
  vec3 q=n;
  q.yz=spin(t*.19+w)*q.yz;
  q.xz=spin(.38*sin(t*.54+w))*q.xz;
  float broad=sin(q.x*4.5+.94*t+w)*cos(3.7*q.y-.76*t)+.72*cos(4.2*q.z+q.y*3.+t*.67);
  float height=tex(q.xy*.26+q.z*.07+vec2(w,.037*t))+.53*tex(q.zy*.48-vec2(.042*t,w));
  float amplitude=(id==6.?.6:1.)*(mat==0.?1.:.79);
  float d=(.067*broad+.157*height)*amplitude;
  if(id==0.&&r>.69)d+=.038*broad+.074*height;
  p+=dir*(d+.042*swell);
  relief=height+.25*broad;
  wave=.5+.5*sin(q.x*4.+q.y*3.-t*2.1);
 }else{
  wave=pow(.5+.5*cos(u*9.-3.4*t+w*.37),7.);
 }
 if(id<1.5){
  p.yz=spin(.21*sin(t*.69)+.28*p.x)*p.yz;
  p.x+=.043*sin(4.1*p.y+1.2*t+3.*p.z);
  p.y+=.049*sin(4.*p.x-1.05*t+2.*p.z);
  if(id==1.){
   p.y+=.174*sin(3.1*p.x-1.25*t)*smoothstep(.1,1.8,p.x);
   p.z+=.23*cos(2.5*p.x-1.62*t);
  }else{
   // Elongate the whole cell along the division axis before it separates.
   p.xy=spin(-.62)*p.xy;
   p.xy*=vec2(1.+.29*phase,1.-.18*phase*exp(-6.*p.x*p.x));
   p.xy=spin(.62)*p.xy;
  }
 }else if(id==2.){
  p.yz=spin(.5*sin(.83*t+p.x*1.44)+t*.54+phase*2.)*p.yz;
  p.z+=.23*sin(p.x*1.1+.72*t);
  p.y+=.12*cos(p.x*1.63-.85*t);
  wave=pow(.5+.5*cos(15.*u-2.03*t),11.);
 }else if(id==3.){
  float d=length(p);
  float fire=pow(max(0.,cos(4.3*d-t*3.1)),7.);
  wave=fire;
  p*=1.+.04*swell+.043*fire;
  p.xy=spin(.185*sin(2.95*d-1.1*t)*smoothstep(.12,1.5,d)+phase*.62)*p.xy;
  p.z+=.156*sin(4.9*p.x+1.3*t)*sin(p.y*2.7-t*.5);
  p.xyz+=.052*sin(p.yzx*5.6+t*1.36)*min(1.,d);
 }else if(id==5.){
  p.yz=spin(.44*sin(p.x*1.3-1.2*t)+t*.19+phase*1.74)*p.yz;
  p.y+=.17*sin(3.1*p.x-1.65*t);
  p.z+=.21*cos(2.7*p.x-1.6*t);
  wave=pow(.5+.5*cos(p.x*3.3-3.54*t),16.);
 }else if(id==6.){
  float d=length(p.yz);
  float f=.5+.5*sin(1.84*t);
  p.yz=spin(.46*sin(p.x*3.+t*.7))*p.yz;
  p.x+=sign(p.x)*((.21*f+.024)*smoothstep(.08,.34,abs(p.x))+.035*sin(p.y*5.+t));
  p.z+=.096*sin(p.x*4.+t);
  p.y+=.07*cos(p.x*3.+t);
  wave=pow(.5+.5*cos(p.x*4.-3.68*t+1.5),8.)*(1.5-.5*d);
 }else if(id==7.){
  p.xz=spin(.032*sin(5.*p.y-.92*t))*p.xz;
 }
 p.yz=spin(lens.y)*p.yz;
 p.xz=spin(lens.x)*p.xz;
 p.xy=spin(lens.z)*p.xy;
 p=p*offset.w+offset.xyz;
 p.xz=spin(orbit.x)*p.xz;
 p.yz=spin(orbit.y)*p.yz;
 view=p;
 p.xy*=orbit.z;
 float dist=4.55-p.z;
 gl_Position=vec4((4.34*p.x/stage.x+(2.*stage.y-1.)*dist),4.34*p.y,.5*dist-.1,dist);
 info=vec4(mat,relief,w,seed);
 atr=props;
 activeWave=wave;
}
