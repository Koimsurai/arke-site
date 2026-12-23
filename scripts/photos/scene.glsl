#version 300 es
precision highp float;
uniform vec2 uSize; const int uScene=SCENE; uniform vec2 uJitter;
out vec4 o;

float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// value noise with derivatives
vec3 slope(vec2 x){vec2 i=floor(x),f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
  float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),d=h2(i+vec2(1,1));
  return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
float n2(vec2 p){return slope(p).x;}
const mat2 M=mat2(.8,-.6,.6,.8);
float fbm(vec2 p,int oct){float s=0.,a=.5;for(int i=0;i<oct;i++){s+=a*n2(p);p=M*p*2.03;a*=.5;}return s;}
float ridge(vec2 p,int oct){float s=0.,a=.5,w=1.;for(int i=0;i<oct;i++){float n=1.-abs(n2(p)*2.-1.);n*=n;s+=a*n*w;w=clamp(n*1.6,0.,1.);p=M*p*2.05;a*=.48;}return s;}
// mountains that look worn: steep parts carry less detail
float worn(vec2 p,int oct){float s=0.,a=1.;vec2 d=vec2(0);for(int i=0;i<oct;i++){vec3 n=slope(p);d+=n.yz;s+=a*n.x/(1.+dot(d,d));a*=.5;p=M*p*2.;}return s;}

vec3 sunDir(){
  if(uScene==5)return normalize(vec3(-.55,.42,-.65));
  if(uScene==2)return normalize(vec3(-.92,.24,-.32));
  if(uScene==1)return normalize(vec3(-.80,.30,-.42));
  return normalize(vec3(-.72,.34,-.55));}
vec3 sunCol(){
  if(uScene==0)return vec3(1.,.86,.66)*3.0;
  if(uScene==1)return vec3(1.,.74,.50)*3.3;
  if(uScene==2)return vec3(1.,.70,.42)*3.4;
  if(uScene==3)return vec3(1.,.86,.58)*3.1;
  if(uScene==4)return vec3(1.,.78,.50)*3.2;
  return vec3(.62,.74,1.)*.115;}

float wave(vec2 p,float t){float s=0.,a=1.,f=.16;vec2 dir=normalize(vec2(.35,1.));
  for(int i=0;i<9;i++){float w=n2(p*f*.35+float(i)*7.)*3.;float x=dot(p,dir)*f+w+t*sqrt(f);float c=1.-abs(sin(x));s+=a*pow(c,2.6);
    dir=M*dir;dir=normalize(dir+vec2(0.,.55));a*=.56;f*=1.83;}return s;}

const float WATER=0.;
float land(vec2 p,int oct){
  if(uScene==0)return wave(p*vec2(.8,1.)+vec2(4.,1.),3.)*.80*mix(1.,.45,smoothstep(14.,90.,p.y))-1.5;
  if(uScene==1){float far=smoothstep(34.,92.,p.y);float m=worn(p*.040+vec2(3.7,1.4),oct)*22.*far;return m-7.+fbm(p*.09+4.,min(oct,7))*3.4+fbm(p*.6,min(oct,6))*.35;}
  if(uScene==2){vec2 q=p*.045+vec2(.6,2.2);q.x+=.55*n2(q*1.3+3.);float a=fbm(q*vec2(.9,1.6),3);float r=1.-abs(fract(a*2.6)*2.-1.);r=.5*r*r+.5*r;
    return r*5.4-4.+n2(p*.03)*3.-1.4;}
  if(uScene==3){return fbm(p*.045+vec2(5.3,.7),min(oct,5))*11.-7.4+smoothstep(25.,90.,p.y)*4.5*fbm(p*.02+9.,3)+(oct>6?fbm(p*5.,3)*.07:0.);}
  if(uScene==4){float shore=smoothstep(26.,60.,p.y+6.*sin(p.x*.07+1.)+9.*(n2(p*.06)-.5));float side=smoothstep(9.,34.,abs(p.x+3.)-p.y*.16);
    return -.8+max(shore,side*.62)*(worn(p*.043+vec2(8.2,4.7),oct)*15.-2.2)+(oct>6?.12*n2(p*4.):0.);}
  float far=smoothstep(14.,60.,p.y);return fbm(p*.05+vec2(2.,8.),min(oct,6))*7.-5.4+far*worn(p*.045+vec2(11.3,2.),oct)*9.;}

float height(vec2 p){return land(p,8);}
vec3 normalAt(vec2 p,float t){float e=uScene==0?max(.02,.0035*t):max(.004,.0007*t);int k=uScene==0?8:12;
  float h=land(p,k);return normalize(vec3(h-land(p+vec2(e,0),k),e,h-land(p+vec2(0,e),k)));}

float march(vec3 ro,vec3 rd){float t=.3,last=t;for(int i=0;i<520;i++){vec3 p=ro+rd*t;float d=p.y-height(p.xz);if(d<.0006*t){return t;}last=t;t+=max(.0010*t,d*(uScene==0?.34:uScene==2?.22:.30));if(t>260.)break;}return -1.;}
float shadow(vec3 p,vec3 l){float r=1.,t=.12;for(int i=0;i<90;i++){vec3 q=p+l*t;float d=q.y-land(q.xz,7);r=min(r,10.*d/t);if(r<.001)break;t+=clamp(d*.5,.04,2.);if(t>60.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}

vec3 cloudy(vec3 rd,vec3 low,vec3 high,vec3 lit,float cover,float scale){
  float y=max(rd.y,0.)+.045;vec2 p=rd.xz/y*scale;
  vec2 w=vec2(fbm(p*.8+3.,6),fbm(p*.8+17.,6));
  float d=fbm(p*.95+w*.75,10),e=fbm((p+vec2(-.22,-.16))*.95+w*.75,8);
  float body=smoothstep(cover-.12,cover+.20,d);
  // The side towards the light is brighter.
  float bright=clamp((d-e)*3.4+.30,0.,1.);
  vec3 c=mix(low,high,smoothstep(0.,.42,rd.y));
  vec3 cl=mix(low*.30,lit,bright*bright*.95);
  float veil=exp(-max(rd.y,0.)*13.);
  return mix(mix(c,cl,body*.88),low*1.05,veil*.72);}

vec3 stars(vec3 rd){vec3 c=vec3(0);for(int k=0;k<3;k++){float s=90.+70.*float(k);vec2 p=rd.xy/rd.z*s;vec2 i=floor(p),f=fract(p)-.5;vec2 off=(vec2(h2(i+float(k)*9.),h2(i+3.3+float(k)))-.5)*.7;
    float b=pow(h2(i+7.7+float(k)*3.),90.);float r=length(f-off);c+=mix(vec3(.7,.8,1.),vec3(1.,.88,.72),h2(i+1.1))*b*exp(-r*r*(190.-50.*float(k)))*3.4;}return c;}

vec3 sky(vec3 rd){
  if(uScene==0)return cloudy(rd,vec3(.120,.150,.172),vec3(.026,.036,.050),vec3(.300,.300,.295),.46,.50);
  if(uScene==1)return cloudy(rd,vec3(.105,.108,.150),vec3(.018,.023,.042),vec3(.360,.255,.235),.47,.55);
  if(uScene==2)return cloudy(rd,vec3(.098,.088,.105),vec3(.017,.021,.035),vec3(.230,.170,.150),.48,.42);
  if(uScene==3)return cloudy(rd,vec3(.110,.136,.158),vec3(.024,.034,.052),vec3(.330,.325,.310),.45,.60);
  if(uScene==4)return cloudy(rd,vec3(.110,.106,.126),vec3(.020,.025,.042),vec3(.360,.270,.215),.46,.50);
  vec3 c=mix(vec3(.0150,.0230,.0400),vec3(.0022,.0036,.0092),smoothstep(0.,.5,rd.y));
  // The milky way leans over the hills.
  vec2 q=rd.xy/rd.z;float a=dot(q-vec2(-.10,.22),normalize(vec2(.86,-.50)));float along=dot(q,normalize(vec2(.50,.86)));
  float band=exp(-a*a*42.),dust=fbm(vec2(a*7.,along*3.)+4.,8);
  c+=band*(vec3(.026,.027,.036)*smoothstep(.30,.75,dust)+vec3(.022,.017,.014)*smoothstep(.45,.8,fbm(vec2(a*9.,along*4.)+9.,7)));
  c+=stars(rd)*(.35+1.4*band)*smoothstep(.01,.12,rd.y);
  vec3 cl=cloudy(rd,vec3(.0135,.0200,.0340),vec3(.003,.005,.010),vec3(.032,.040,.058),.62,.45);
  return mix(c,cl,.55*smoothstep(.30,.02,rd.y));}

vec3 spec(float t){const vec3 c[7]=vec3[7](vec3(.80,.060,.034),vec3(.88,.215,.030),vec3(.76,.47,.075),vec3(.16,.44,.15),vec3(.045,.37,.43),vec3(.070,.165,.74),vec3(.27,.095,.56));
  float x=clamp(t,0.,1.)*6.;int i=int(min(x,5.));return mix(c[i],c[i+1],smoothstep(0.,1.,x-float(i)));}

// The bow is the same circle in every picture, in widths of the picture from its upper left corner. See bow.ts.
const vec3 BOW=vec3(.10,.889,.93);const float BAND=.054;
vec3 bow(vec2 at){float r=length(at-BOW.xy),k=(BOW.z-r)/BAND;
  float a=smoothstep(-.12,.16,k)*smoothstep(1.16,.80,k);
  vec3 c=spec(k)*a;
  c+=vec3(.055,.056,.058)*smoothstep(.7,1.1,k)*exp(-(k-1.)*.22);
  float k2=(r-BOW.z*1.215)/(BAND*1.75);c+=spec(k2)*smoothstep(-.1,.2,k2)*smoothstep(1.1,.8,k2)*.17;
  return c;}

vec3 shade(vec3 ro,vec3 rd,float t,out float wet){
  vec3 L=sunDir(),S=sunCol(),p=ro+rd*t,n=normalAt(p.xz,t);wet=0.;
  float sh=shadow(p+n*.02,L),dif=max(dot(n,L),0.)*sh;
  vec3 amb=(uScene==5?vec3(.0050,.0070,.0120):sky(vec3(0.,.55,.83))*1.5)*(.55+.45*n.y);vec3 c;
  if(uScene==0){
    float fres=pow(1.-max(dot(n,-rd),0.),5.)*.75+.03;vec3 r=reflect(rd,n);r.y=abs(r.y);
    vec3 deep=vec3(.003,.014,.020),green=vec3(.030,.150,.135);n=normalize(mix(n,vec3(0,1,0),smoothstep(10.,120.,t)*.75));
    float crest=smoothstep(-.35,1.0,p.y);
    float face=clamp(dot(n,normalize(vec3(-.3,.25,-.9))),0.,1.);c=deep*2.4+green*(.25+.75*sh)*(face*face*.95+.10)*(.35+1.5*crest);
    c=mix(c,sky(r)*1.15,fres);
    float foam=smoothstep(.55,1.0,p.y+.9*fbm(p.xz*1.3,7)-.42)*smoothstep(.40,.66,fbm(p.xz*vec2(2.2,1.3),8));
    foam*=exp(-t*.030);foam+=.07*smoothstep(.62,.74,fbm(p.xz*vec2(.9,2.4)+5.,7))*smoothstep(-.4,.5,p.y);
    c=mix(c,vec3(.80,.80,.77)*(S*(.25+.75*sh)*.20+amb*1.5),clamp(foam,0.,1.)*.80);
    c+=vec3(1.,.82,.58)*pow(max(dot(n,normalize(L-rd)),0.),90.)*.55*sh;
    return c;}
  float slope=n.y,var=fbm(p.xz*.9,7);
  if(uScene==1){
    vec3 rock=mix(vec3(.085,.078,.076),vec3(.20,.17,.15),fbm(p.xz*vec2(1.2,1.2)+p.y*2.,7));
    float snow=smoothstep(.50,.68,slope+.18*(var-.5))*smoothstep(1.2,5.4,p.y+4.*(var-.5));
    vec3 grass=mix(vec3(.055,.052,.028),vec3(.13,.095,.042),var);
    vec3 a=mix(mix(grass,rock,smoothstep(.86,.70,slope)),vec3(.78,.80,.84),snow);
    c=a*(S*dif+amb*1.5+vec3(.10,.07,.05)*max(0.,-n.z)*.4);return c;}
  if(uScene==2){
    float rip=sin((p.x*5.+p.z*11.+9.*fbm(p.xz*.35,4)))*.5+.5;float fade=exp(-t*.075);
    vec3 a=mix(vec3(.46,.250,.115),vec3(.60,.355,.175),var)*(1.-.24*rip*fade);
    c=a*(S*dif*1.05+amb*1.15);return c;}
  if(uScene==3){
    float patchy=smoothstep(.40,.62,fbm(p.xz*.16+2.,5)),fine=fbm(p.xz*7.*vec2(1.,.6),6);
    vec3 a=mix(vec3(.060,.115,.022),vec3(.175,.200,.040),patchy);a=mix(a,vec3(.27,.235,.085),smoothstep(.55,.75,fbm(p.xz*.4+8.,6))*.55);
    a*=.62+.80*fine;
    // Woods in the hollows.
    float wood=smoothstep(.56,.60,fbm(p.xz*.23+21.,6))*smoothstep(12.,24.,t);a=mix(a,vec3(.026,.046,.016)*(.5+1.3*fbm(p.xz*2.6,5)),wood);
    c=a*(S*dif+amb*1.35);return c;}
  if(uScene==4){
    float tree=fbm(p.xz*vec2(4.6,3.4),7),tone=fbm(p.xz*.9+3.,7);
    vec3 wood=mix(vec3(.050,.060,.022),mix(vec3(.30,.125,.025),vec3(.36,.215,.035),smoothstep(.42,.62,fbm(p.xz*1.3+6.,5))),smoothstep(.40,.58,tone));
    wood*=.35+1.35*tree;
    vec3 rock=mix(vec3(.10,.095,.095),vec3(.23,.20,.18),fbm(p.xz*1.7+p.y,7));
    vec3 a=mix(wood,rock,max(smoothstep(.72,.55,slope),smoothstep(5.6,7.4,p.y+2.*(var-.5))));
    a=mix(a,vec3(.76,.78,.82),smoothstep(7.4,8.6,p.y+2.4*(var-.5))*smoothstep(.52,.70,slope));
    c=a*(S*dif+amb*1.35);return c;}
  vec3 a=mix(vec3(.10,.115,.13),vec3(.55,.60,.68),smoothstep(.66,.84,slope+.2*(var-.5))*smoothstep(-4.4,-2.4,p.y+2.*(var-.5)));
  c=a*(S*dif+amb*1.1);return c;}

vec3 haze(vec3 c,vec3 rd,float t){
  vec3 far=uScene==0?vec3(.120,.150,.172):uScene==1?vec3(.105,.108,.150):uScene==2?vec3(.098,.088,.105):uScene==3?vec3(.110,.136,.158):uScene==4?vec3(.110,.106,.126):vec3(.0150,.0230,.0400);far*=.9;
  float k=uScene==0?.0090:uScene==1?.0052:uScene==2?.0066:uScene==3?.0072:uScene==4?.0060:.0075;
  return mix(c,far*1.04,1.-exp(-t*k));}

float light(vec2 at,vec2 where,float size){vec2 d=(at-where)/size;return exp(-dot(d,d));}

vec3 picture(vec2 px){
  vec2 at=vec2(px.x,uSize.y-px.y)/uSize.x;
  float hz=uScene==0?.335:uScene==1?.375:uScene==2?.350:uScene==3?.350:uScene==4?.345:.400;
  float foc=uScene==1?.95:uScene==4?.86:.80;
  vec3 rd=normalize(vec3(at.x-.5,hz-at.y,foc));
  vec3 ro=vec3(0.,uScene==0?2.1:uScene==1?1.2:uScene==2?3.2:uScene==3?2.6:uScene==4?1.5:1.4,0.);
  if(uScene>0&&uScene!=4)ro.y+=max(height(ro.xz),-20.);
  if(uScene==4)ro.y=1.6;
  float t=march(ro,rd),wet=0.,ground=1.;vec3 c;
  float tw=uScene==4&&rd.y<0.?(WATER-ro.y)/rd.y:-1.;
  if(tw>0.&&(t<0.||tw<t)){
    // The lake: still, with a breath of wind further out.
    vec3 p=ro+rd*tw;float e=.02;vec2 q=p.xz*vec2(.8,2.4);float amp=.010+.030*smoothstep(.45,.65,fbm(p.xz*.12+4.,4));
    vec3 n=normalize(vec3((fbm(q*2.+vec2(e,0),5)-fbm(q*2.,5))/e*amp,1.,(fbm(q*2.+vec2(0,e),5)-fbm(q*2.,5))/e*amp));
    vec3 r=reflect(rd,n);r.y=abs(r.y)+.001;float tr=march(p+vec3(0,.02,0),r);float w2;
    vec3 m=tr>0.?haze(shade(p,r,tr,w2),r,tr+tw):sky(r);
    // The mirrored bow.
    vec2 up=vec2(at.x+r.x*.0,2.*hz-at.y+(n.z)*.10);if(tr<0.)m+=bow(up)*.34;else m+=bow(up)*.12;
    float f=.30+.62*pow(1.-max(dot(n,-rd),0.),3.);
    c=mix(vec3(.010,.020,.024),m*.86,f);c=haze(c,rd,tw*.5);t=tw;}
  else if(t>0.){c=shade(ro,rd,t,wet);c=haze(c,rd,t);}
  else{c=sky(rd);ground=0.;t=300.;}
  // Rain far away: the bow is brightest against the dark sky and thin in front of what is near.
  float depth=ground>.5?smoothstep(3.,80.,t):1.;
  float strength=(uScene==5?.030:uScene==0?.40:.36)*mix(uScene==0?.22:.10,1.,depth);
  float flick=.82+.36*fbm(at*vec2(5.,5.)+float(uScene)*3.,4);
  vec3 b=bow(at);if(uScene==5)b=mix(b,vec3(dot(b,vec3(.33))),.42);
  c+=b*strength*flick*(ground>.5&&uScene==4&&tw>0.&&t==tw?.15:1.);
  if(uScene==5){
    // One window with the light on.
    c+=vec3(1.,.52,.16)*(light(at,vec2(.292,.437),.0022)*2.6+light(at,vec2(.2965,.437),.0018)*1.8+light(at,vec2(.293,.440),.018)*.10);}
  return c;}

void main(){
  vec3 c=picture(gl_FragCoord.xy+uJitter);
  float ex=uScene==0?1.08:uScene==1?.80:uScene==2?.66:uScene==3?.86:uScene==4?.82:1.9;c*=ex;
  // A film-like curve.
  c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
  vec2 v=gl_FragCoord.xy/uSize-.5;c*=1.-.42*dot(v,v);
  c=pow(clamp(c,0.,1.),vec3(1./2.2));
  o=vec4(c,1.);}
