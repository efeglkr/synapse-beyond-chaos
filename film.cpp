#include<bits/stdc++.h>
using namespace std;
using B=unsigned char;
const float tau=6.2831853;
int W,H;B tex[7][4800000],buf[8000000];
float sat(float a){return clamp(a,0.f,1.f);}
float ease(float a){a=sat(a);return a*a*(3-2*a);}
struct RGB{float r,g,b;
 RGB operator*(float v){return {r*v,g*v,b*v};}
 RGB operator+(RGB a){return {r+a.r,g+a.g,b+a.b};}
};
RGB sample(int i,float u,float v){
 int w=i?670:1672,h=i?378:941;
 float x=sat(u)*(w-2),y=sat(v)*(h-2);int X=x,Y=y;x-=X;y-=Y;
 B*p=tex[i]+3*(Y*w+X);auto rgb=[](B*a){return RGB{float(a[0]),float(a[1]),float(a[2])};};
 return (rgb(p)*(1-x)+rgb(p+3)*x)*(1-y)+(rgb(p+w*3)*(1-x)+rgb(p+w*3+3)*x)*y;
}
float time1,ss,cc,pulse;
RGB plate(int i,float x,float y,float z=1,float roll=0,float dx=0,float dy=0){
 float a[]={.666,.54,.733,.731,.49,.24,.63},b[]={.482,.45,.493,.52,.48,.46,.44};
 float u=x-a[i]-dx,v=(y-b[i]-dy)*.5625;
 float r=sqrtf(u*u+v*v);
 float l=1;
 if(i==0){
 z*=.697+.012*ss;roll+=ss*.046;
 float m=ease((.255-r)*17);
 u+=.004*m*(sinf(v*50+time1)+sinf(u*34-time1));
 v+=.004*m*(cosf(u*43+time1)+cosf(v*32-time1));
 l=(.91+.16*pulse+.1*sinf(27*u+13*v+time1*2))*ease((.36-r)*12);
 }else if(i==6){
 z*=1.05+.024*ss+.045*ss*ease((.09-r)*20);roll+=.009*ss;
 l=.98+.14*ease((.22-r)*10)*sinf(time1*3+u*60);
 }else{
 z*=1.115+.07*ss;roll+=.038*ss;
 u+=.013*(cc-1);v+=.006*ss;
 l=.97+.17*sinf(u*33+v*25+time1*3)+.14*pulse;
 }
 float c=cosf(roll),s=sinf(roll);
 float U=(u*c-v*s)/z+a[i],V=(u*s+v*c)/(.5625*z)+b[i];
 if(!i){l*=expf(-45*(max(0.f,U-1)+max(0.f,max(-V,V-1))));}
 return sample(i,U,V)*l;
}
void dot(float X,float Y,float R,RGB color){
 int x0=max(0,int(X-R)),x1=min(W-1,int(X+R)),y0=max(0,int(Y-R)),y1=min(H-1,int(Y+R));
 for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
 float d=sat(1-((x-X)*(x-X)+(y-Y)*(y-Y))/(R*R));B*p=buf+3*(y*W+x);
 RGB q=color*(d*d*d);p[0]=min(255.f,p[0]+q.r);p[1]=min(255.f,p[1]+q.g);p[2]=min(255.f,p[2]+q.b);}
}
int main(int argc,char**argv){
 for(int i=0;i<7;i++){ifstream f("work/"+to_string(i)+".raw",ios::binary);f.read((char*)tex[i],4800000);}
 int k=atoi(argv[1]),N=atoi(argv[2]);W=atoi(argv[3]);H=W*9/16;
 for(int f=0;f<N;f++){
 float t=float(f)/(N-(k>=3&&k!=6)),p=t*6;
 time1=(k==6||k<3?t:k==3?t*2:0)*tau;ss=sinf(time1);cc=cosf(time1);pulse=powf(.5+.5*cosf(time1*4),6);
 for(int j=0;j<H;j++)for(int h=0;h<W;h++){
 float x=float(h)/W,y=float(j)/H,u=x-.72,v=(y-.5)*.5625,r=sqrtf(u*u+v*v);
 RGB q;
 if(k==0||k==1||k==2||k==6)q=plate(k,x,y,1,0,k?0:.055,k?0:.016);
 else if(k==7){
 float s=t*t;float m=ease((t-.36-r*.34)*3.6);
 q=plate(0,x,y,1+11*s*s,.49*s,.055-.23*s,.016)*(1-m)+plate(1,x,y,1+1.2*(1-t),-.38*(1-t))*m+RGB{255,174,72}*(4*m*(1-m));
 }else if(k==8){
 float m=ease((t*1.7-x*.72-y*.18)*1.25);
 q=plate(1,x,y,1+t*1.6,-.47*t,-.33*t)* (1-m)+plate(2,x,y,1+.35*(1-t),.29*(1-t),.22*(1-t))*m+RGB{255,201,111}*powf(4*m*(1-m),18);
 }else if(k==9){
 float m=ease((t-.42-r*.2)*3.5);
 q=plate(2,x,y,1+13*t*t*t,.54*t*t)*(1-m)+plate(3,x,y,1+3*(1-t)*(1-t),-.7*(1-t))*m+RGB{236,26,5}*(3*m*(1-m));
 }else{
 float m=ease((p-1.5-r*.42)*1.45),n=ease((p-2.76+(x-.5)*.6)*1.5),o=ease((p-4.8-r*.4)*1.25);
 if(m<1)q=plate(3,x,y,1+.29*p,.23*p*p,-.052*p)* (1-m);else q={};
 if(m>0&&n<1)q=q+plate(4,x,y,1.4-(p-2)*.16,.42*(p-2.7),.08*(2.5-p))* (m*(1-n));
 float a=max(0.f,p-3.5f);
 if(n>0&&o<1)q=q+plate(5,x,y,1.32+a*a*1.6,-.2+.32*a,-.54*a,-.42*a)*(n*(1-o));
 if(o>0)q=q+plate(6,x,y,1+6*(6-p)*(6-p),-.42*(6-p))*o;
 q=q+RGB{236,142,44}*(.72*ease(1-fabsf(x-p*1.42)*25)+2*n*(1-n)+3*o*(1-o));
 }
 B*out=buf+3*(j*W+h);out[0]=min(q.r,255.f);out[1]=min(q.g,255.f);out[2]=min(q.b,255.f);
 }
 srand(42);auto rnd=[](){return (float)rand()/RAND_MAX;};
 int count=k==0?670:k==6?110:3200;
 for(int i=0;i<count;i++){
 float X=rnd()-.5,Y=rnd()-.5,Z=.18+.86*rnd(),l=rnd();
 float z=Z+.078*ss,ang=.098*ss;
 if(k>=7)z=Z-1.55*t;
 if(k==3){z=Z-.28*p;ang=p*.46;}
 float x=.5+(X*cosf(ang)-Y*sinf(ang)+.023*ss)/z,y=.5+(Y*cosf(ang)+X*sinf(ang)+.018*cc)/z;
 float bright=(.29+.71*powf(sinf(time1+i),2))*l;
 if(k==6){x=.63+X*.29;y=.44+Y*.49;}
 if(k==3)bright*=ease(p*3)*ease((6-p)*4);
 if(k>=7)bright*=sinf(t*tau*.5);
 if(z<.095||x<0||x>1||y<0||y>1)continue;
 float R=W*.00088/z;
 if(i%19==0){R*=4;bright*=.26;}
 dot(x*W,y*H,R*3,RGB{69,34,8}*bright);dot(x*W,y*H,R,RGB{248,166,72}*bright);
 }
 fwrite(buf,1,W*H*3,stdout);
 }
}
