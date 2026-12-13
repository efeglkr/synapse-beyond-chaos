#version 300 es
precision highp float;
uniform highp sampler2D tissue;
uniform vec4 stage,lens,offset,motion;
in vec3 local;
in vec3 view;
in vec4 info;
in vec4 atr;
in float activeWave;
out vec4 energy;
float sq(float v){return v*v;}
float gauss(float v){return exp(-v*v);}
void main(){
 vec3 V=normalize(vec3(0.,0.,4.55)-view);
 vec3 N=normalize(cross(dFdx(view),dFdy(view)));
 float vn=abs(dot(V,N));
 float mat=info.x,relief=info.y;
 float t=stage.z+info.w;
 float red=clamp(atr.y+motion.w,0.,1.);
 float power=atr.z;
 float id=motion.x;
 float w=info.z;
 float wave=activeWave;
 float b=0.,shine=0.;
 float focus=1.-smoothstep(.58,2.15,abs(view.z-.23));
 float nd=1.-vn;
 float edge=pow(nd,2.4);
 float front=gl_FrontFacing?1.:.72;
 if(mat<1.5||mat==4.){
  vec3 q=local/(mat==4.?1.:atr.w);
  vec2 uv=vec2(q.x+q.z*.57,q.y-q.z*.38);
  vec2 st=vec2(q.z+q.y*.44,q.x-q.y*.47);
  vec4 h=texture(tissue,uv*.426+vec2(.6,w*.38+t*.011));
  vec4 h2=texture(tissue,st*.357+vec2(w*.13,-t*.013));
  vec4 gr=texture(tissue,uv*1.35+vec2(t*.018,w));
  vec3 normal=normalize(N+vec3(h.b-.5,h2.b-.5,gr.b-.5)*.18);
  vec3 R=reflect(-V,normal);
  float fres=pow(max(0.,1.-abs(dot(V,normal))),2.5);
  float light=max(0.,dot(normal,normalize(vec3(.61,.73,.24))));
  float rib=gauss((R.y-.72+.15*R.x+.12*R.z)*13.)+gauss((R.y-.84)*33.)*.55;
  float strip=gauss((R.x-.72+.28*R.y)*21.)+.67*gauss((R.x+.78-.18*R.y)*28.);
  float spec=(rib+.60*strip)*(.2+.8*smoothstep(-.5,.78,R.z))+.32*light*light;
  float veins=(h.g+.87*h2.g+.32*gr.g);
  float scatter=(.16+.6*h.r+.25*h2.r+.26*gr.b);
  float caustic=pow(max(.0,.5+.5*cos(20.*h.r+12.*h2.r+4.*relief+1.2*t)),10.);
  float film=.022+.2*caustic+1.4*veins*veins;
  if(mat==4.){
   float rim=pow(1.-vn,1.4);
   float gy=smoothstep(.06,.97,relief);
   float exposed=smoothstep(-.48,.26,view.z);
   b=.46*exposed*(.015+.16*gy*(.2+.8*light)+.17*rim+.13*spec+.04*caustic+veins*(.31+.43*gy))*(.77+wave*1.93);
   shine=spec*exposed*(.09+.16*gy);
   red+=.68*wave;
  }else{
   float nucleus=mat;
   float k=mix(.47,.53,nucleus);
   b=front*k*(.014+.012*wave+.33*film+1.17*edge+.88*fres+spec*.39)*scatter;
   b*=.15+.57*h2.r+.84*light+.16*wave+.01*nucleus;
   b+=.24*(edge+.04)*caustic;
   b+=veins*veins*veins*.29;
   b*=1.-nucleus*.27;
   shine=front*(spec*(.02+.7*edge)+.07*pow(veins,3.)+.25*fres*light);
   red+=.07*(1.-light)*h2.r;
   if(atr.w>.69){
     float hot=pow(.5+.5*sin(8.*q.x-12.*q.y+3.*h.r+2.*sin(3.*q.z+t*.76)),32.);
     b+=hot*(.31+edge*.6)*h2.r;
     shine+=hot*spec*.32;
   }
  }
 }else{
  float f=sqrt(max(0.,vn));
  float key=max(0.,dot(N,vec3(.38,.84,.38)));
  float spec=pow(key,6.);
  float pat=.55+.31*cos(57.*atr.x+w*27.)+.14*sin(94.*atr.x+w);
  if(mat==5.){
   b=.06+edge*.61+spec*.46+.08*wave;
   shine=spec*.35+edge*.07;
  }else{
   float axon=mat>2.5?1.:0.;
   float tex=texture(tissue,vec2(.33*atr.x+.17*w,.53*local.y+local.x*.1)).b;
   b=.045+spec*.19+nd*.25+.25*pat+.11*tex;
   b*=mix(.71,1.0,axon)*(.31+.69*pat);
   if(mat==6.)b+=.14*key;
   if(id==5.)b*=.69;
   if(id==6.&&abs(local.x)<.48)b*=.33;
   shine=spec*(.08+.09*pat);
  }
  b*=.56+wave*2.7;
  if(mat>2.5&&mat<4.5){
   vec4 fluid=texture(tissue,vec2(local.x+local.z*.76,local.y+local.z*.42)*1.75+vec2(.027*t,-.048*t));
   b*=.112+.11*fluid.b+.51*fluid.g+.64*fluid.r*fluid.r;
   b+=.20*fluid.g*fluid.g;
   shine*=.42;
  }
  if(id==7.){b*=.39;shine*=.35;}
 }
 float fade=pow(focus,.65)*.78+.22;
 float attenuation=fade*smoothstep(-4.,-.53,view.z)*(1.-smoothstep(1.83,3.91,view.z));
 float mul=power*lens.w*attenuation;
 if(mat<1.5&&id==0.){
  mul*=.81;
  if(atr.w>.68)mul*=1.25;
  if(atr.w<.25)mul*=1.26;
 }
 if(id==2.)mul*=(mat==3.)?1.32:(mat==2.?.47:.68);
 if(id==3.&&mat==3.)mul*=1.28;
 if(id==1.)mul*=1.42;
 if(id==6.&&mat==3.&&abs(local.x)<.52)mul*=1.6;
 if(id==3.&&mat<1.5)mul*=.88;
 if(id==7.&&mat==4.)mul*=.63;
 if(id==6.&&mat==3.&&abs(local.x)<.48)mul*=.46;
 red=clamp(red,0.,1.);
 energy=vec4((1.-red)*b,b*red,shine,1.)*mul;
}
