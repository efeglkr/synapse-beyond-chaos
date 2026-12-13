#version 300 es
precision highp float;
uniform highp sampler2D field,eye;
uniform vec4 stage,iris;
uniform float pointerPupil;
in vec2 uv;
out vec4 dst;
vec3 soft(vec2 coord,float level){
 vec2 d=vec2(exp2(level)*.48)/vec2(textureSize(field,0));
 return .25*(textureLod(field,coord+d,level).rgb+textureLod(field,coord-d,level).rgb+
   textureLod(field,coord+vec2(-d.x,d.y),level).rgb+textureLod(field,coord+vec2(d.x,-d.y),level).rgb);
}
vec3 cornea(vec2 p){
 float t=stage.z;
 vec2 center=vec2(1098.,441.);
 vec2 L=vec2(1672.,941.);
 // Ray intersection on the curved cornea. Project the rotated, radial iris behind it.
 vec2 q=p*.995;
 float rr=dot(q,q);
 float z=sqrt(max(0.,1.-rr*.64));
 vec3 ray=vec3(q*.8,z);
 bool tracking=pointerPupil>=0.;
 vec2 idleGaze=vec2(.023*sin(t*.89)+.037*tanh(4.*sin(t*1.26)),
               .016*sin(t*1.25)+.018*tanh(3.*sin(t*.91)));
 vec2 gaze=tracking?clamp(vec2(iris.z,-iris.w),vec2(-1.),vec2(1.))*vec2(.17,.108):idleGaze;
 // Keep eyelids and reflections fixed. Only the moving pupil and its
 // immediate iris participate in this continuous inverse mapping.
 float mask=1.-smoothstep(.34,.86,length(q*vec2(1.,1.18)));
 vec2 focal=q-gaze*mask;
 float R=length(focal);
 vec2 D=focal/max(.001,R);
 float idlePupil=.258+.049*sin(t*1.53)+.028*sin(t*2.2);
 float pupil=(tracking?mix(.195,.311,pointerPupil):idlePupil)+(tracking?.055:.083)*smoothstep(1.,3.,iris.y);
 float r=R<pupil?.244*R/pupil:.244+(R-pupil)*(.756/(1.-pupil));
 vec2 fibers=D*max(.0,r);
 float edge=1.-smoothstep(.48,.86,length(q*vec2(1.,1.18)));
 vec2 src=mix(q,fibers,edge);
 vec2 texCoord=(center+src*vec2(420.,-414.))/L;
 vec3 skin=texture(eye,texCoord).rgb;
 float phi=atan(focal.y,focal.x);
 float energy=pow(.5+.5*cos(phi*42.+sin(phi*23.)*3.+sin(phi*71.)*1.4+sin(6.*r+phi*15.-t)),9.);
 float streaks=energy*exp(-7.*abs(r-.42-.07*sin(3.*t-phi*4.)));
 float contraction=smoothstep(.24,.265,r)*(1.-smoothstep(.55,.92,r));
 skin*=1.+(.12+.19*sin(18.*r-2.*t)+.8*streaks)*contraction;
 skin+=vec3(.92,.45,.09)*streaks*contraction*.46;
 float spec=pow(max(0.,dot(ray,normalize(vec3(.444+.044*sin(t*.56),.319,.89)))),166.);
 skin+=vec3(1.,.86,.67)*spec*.25*edge;
 // Fade the photographic margins before the texture can clamp.
 vec2 border=min(texCoord,1.-texCoord);
 return skin*smoothstep(.0,.065,min(border.x,border.y));
}
void main(){
 vec2 p=(uv-vec2(stage.y,.5))*vec2(stage.x,1.)*2.;
 float r=length(p);
 vec3 bg=vec3(.012,.010,.009)+vec3(.064,.026,.009)*exp(-r*r*1.38);
 if(iris.x>0.)bg=mix(bg,cornea(p/iris.y)*vec3(1.,1.04,1.06),iris.x);
 vec3 raw=mix(textureLod(field,uv,0.).rgb,textureLod(field,uv,1.).rgb,.147);
 vec3 core=soft(uv,2.);
 vec3 mid=soft(uv,4.);
 vec3 halo=soft(uv,6.);
 vec3 e=raw+core*.13+mid*.075+halo*.047;
 float warm=pow(max(e.r-.023,0.),1.48)*1.2,hot=pow(max(e.g-.017,0.),1.36),shine=pow(e.b,1.4)*1.45;
 vec3 rgb=vec3(1.76, .632,.072)*warm+vec3(1.75,.039,.017)*hot+vec3(.94,1.08,1.19)*shine;
 rgb+=vec3(.66,.62,.48)*warm*warm+vec3(.58,.19,.071)*hot*hot;
 rgb+=vec3(.75,.49,.29)*shine*shine;
 rgb+=vec3(.18,.067,.012)*(core.r+.98*mid.r+.72*halo.r);
 rgb+=vec3(.19,.013,.004)*(core.g+mid.g+halo.g);
 rgb+=vec3(.1,.06,.027)*(mid.b+halo.b);
 vec3 col=1.-(1.-bg)*exp(-rgb*1.34);
 col+=vec3(.06,.073,.105)*smoothstep(.56,1.24,max(warm,hot)+shine);
 col*=1.-.49*smoothstep(.77,1.86,length(p*vec2(.8,1.)));
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 dst=vec4(col+.009*(noise-.5),1.);
}
