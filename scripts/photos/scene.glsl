#version 300 es
// The six landscapes. Behind the camera the sun is low, as it has to be for a bow, and ahead a shower goes away.
precision highp float;
uniform vec2 uSize; const int uScene=SCENE; uniform vec2 uJitter;
out vec4 o;

const int SEA=0,PEAKS=1,DUNES=2,MEADOW=3,LAKE=4,NIGHT=5;

// ---- Noise ----

float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
// With derivatives.
vec3 slope(vec2 x){vec2 i=floor(x),f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
  float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),d=h2(i+vec2(1,1));
  return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
float n2(vec2 p){return slope(p).x;}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat2 M=mat2(.8,-.6,.6,.8);
const mat3 M3=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec2 p,int oct){float s=0.,a=.5;for(int i=0;i<oct;i++){s+=a*n2(p);p=M*p*2.03;a*=.5;}return s;}
float fbm3(vec3 p,int oct){float s=0.,a=.5;for(int i=0;i<oct;i++){s+=a*n3(p);p=M3*p*2.02;a*=.5;}return s;}
// Worn by water: steep parts carry less detail.
float worn(vec2 p,int oct){float s=0.,a=1.;vec2 d=vec2(0);for(int i=0;i<oct;i++){vec3 n=slope(p);d+=n.yz;s+=a*n.x/(1.+dot(d,d));a*=.5;p=M*p*2.;}return s;}

// ---- Light ----

vec3 sunDir(){
  if(uScene==NIGHT)return normalize(vec3(-.72,.40,-.40));
  if(uScene==DUNES)return normalize(vec3(-.90,.25,-.22));
  if(uScene==PEAKS)return normalize(vec3(-.88,.27,-.30));
  if(uScene==MEADOW)return normalize(vec3(-.90,.23,-.28));
  if(uScene==LAKE)return normalize(vec3(-.80,.30,-.42));
  return normalize(vec3(-.80,.26,-.46));}
vec3 sunCol(){
  if(uScene==SEA)return vec3(1.,.80,.56)*3.6;
  if(uScene==PEAKS)return vec3(1.,.63,.40)*4.4;
  if(uScene==DUNES)return vec3(1.,.66,.40)*5.0;
  if(uScene==MEADOW)return vec3(1.,.76,.46)*4.6;
  if(uScene==LAKE)return vec3(1.,.72,.44)*4.4;
  return vec3(.60,.74,1.)*.20;}
// The air far away.
vec3 air(){
  if(uScene==SEA)return vec3(.120,.152,.178);
  if(uScene==PEAKS)return vec3(.118,.124,.172);
  if(uScene==DUNES)return vec3(.128,.118,.142);
  if(uScene==MEADOW)return vec3(.120,.146,.176);
  if(uScene==LAKE)return vec3(.126,.134,.166);
  return vec3(.0165,.0250,.0430);}
vec3 zenith(){
  if(uScene==PEAKS)return vec3(.030,.040,.076);
  if(uScene==DUNES)return vec3(.034,.036,.060);
  if(uScene==NIGHT)return vec3(.0024,.0040,.0100);
  return vec3(.032,.046,.072);}
vec3 ambient(vec3 n){vec3 up=uScene==NIGHT?vec3(.0080,.0115,.0200):mix(air(),zenith(),.35)*1.9;
  vec3 ground=uScene==DUNES?vec3(.12,.06,.03):uScene==NIGHT?vec3(.003,.004,.006):vec3(.045,.040,.026);
  return mix(ground,up,.5+.5*n.y);}

// ---- Land ----

const float WATER=0.;
float base(vec2 p,int oct){
  if(uScene==PEAKS){float far=smoothstep(26.,96.,p.y);
    return worn(p*.036+vec2(3.7,1.4),oct)*25.*far-7.5+fbm(p*.055+4.,min(oct,5))*4.6+(oct>8?fbm(p*1.1,4)*.16:0.);}
  if(uScene==DUNES){vec2 q=p*.021+vec2(.95,1.1);q.x+=.30*sin(q.y*2.1+1.)+.42*(n2(q*1.5+3.)-.5);
    // A long side to the wind, a steep one behind the crest.
    float x=q.x*1.35-q.y*.62+.5*n2(q*.9+20.),f=fract(x),r=f<.70?f/.70:(1.-f)/.30;r=mix(r,r*r*(3.-2.*r),.45);
    float big=.30+1.0*n2(vec2(floor(x)*3.7,q.y*1.5));
    return r*big*mix(5.,15.,smoothstep(8.,95.,p.y))-5.+n2(p*.012+4.)*6.*smoothstep(10.,70.,p.y)+(oct>8?.10*fbm(p*.5,3):0.);}
  if(uScene==MEADOW){float s=fbm(p*vec2(.020,.026)+vec2(5.3,1.9),3)*21.-13.6;
    s+=(fbm(p*.085+3.,min(oct,4))-.5)*3.0;return s+smoothstep(60.,230.,p.y)*fbm(p*.013+7.,5)*20.+(oct>8?fbm(p*3.1,3)*.05:0.);}
  if(uScene==LAKE){float shore=smoothstep(30.,72.,p.y+7.*sin(p.x*.06+1.)+13.*(n2(p*.05)-.5)),side=smoothstep(10.,40.,abs(p.x+4.)-p.y*.20);
    return -1.0+max(shore,side*.55)*(worn(p*.031+vec2(8.2,4.7),oct)*21.-2.4);}
  if(uScene==NIGHT){float far=smoothstep(20.,84.,p.y);return fbm(p*.045+vec2(2.,8.),min(oct,6))*8.-6.1+far*worn(p*.034+vec2(11.3,2.),oct)*17.;}
  return 0.;}

// How tall trees get.
const float TALL=uScene==LAKE?.80:uScene==MEADOW?.66:uScene==PEAKS?.95:uScene==NIGHT?1.05:0.;
// Where they grow.
float grows(vec2 p,float ground){
  if(uScene==LAKE)return smoothstep(.10,.30,ground)*smoothstep(8.6,5.0,ground+4.*(n2(p*.21)-.5))*smoothstep(.20,.36,fbm(p*.13+3.,3));
  if(uScene==MEADOW){float copse=smoothstep(.555,.60,fbm(p*vec2(.055,.075)+21.,4)),row=smoothstep(.030,.012,abs(fbm(p*.030+vec2(40.,3.),3)-.47))*.85;
    return max(copse,row)*smoothstep(46.,68.,p.y);}
  if(uScene==PEAKS)return smoothstep(2.9,.4,ground+2.4*(n2(p*.2)-.5))*smoothstep(.40,.50,fbm(p*.07+11.,4))*smoothstep(15.,26.,p.y);
  if(uScene==NIGHT)return smoothstep(3.4,.6,ground+2.4*(n2(p*.2)-.5))*smoothstep(.43,.51,fbm(p*.075+5.,4))*smoothstep(12.,20.,p.y);
  return 0.;}
// Height, which one it is, and how far up in it.
vec3 tree(vec2 p,float ground){
  vec3 best=vec3(0.);float wood=grows(p,ground);if(wood<=.01)return best;
  bool crown=uScene==MEADOW;float cell=crown?.58:uScene==LAKE?.29:.46;vec2 q=p/cell,i=floor(q),f=fract(q);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=vec2(x,y),id=i+k;float a=h2(id+3.1);if(a>wood)continue;
    vec2 d=k+.5+.62*(vec2(h2(id+7.),h2(id+13.))-.5)-f;float size=mix(.50,1.,h2(id+23.)),r=length(d);
    // Larches turn yellow, and stand together.
    bool leafy=crown||(uScene==LAKE&&h2(id+41.)<smoothstep(.36,.56,fbm(id*cell*.17+8.,3))*.90+.06);float tall;
    if(crown){float w=r/(.62*mix(.7,1.,size));tall=w<1.?TALL*size*.82*pow(1.-w*w,.42):0.;}
    else{float w=r/(.50*mix(.75,1.,size));tall=w<1.?TALL*size*(1.-w):0.;}
    if(tall>best.x)best=vec3(tall,h2(id+57.)*.5+(leafy?.5:0.),tall/(TALL*size));}
  if(best.x>0.)best.x*=crown?.66+.42*n2(p*11.)+.26*n2(p*31.):.60+.44*n2(p*17.)+.34*n2(p*41.);
  return best;}
float height(vec2 p,int oct){float g=base(p,oct);return TALL>0.?g+tree(p,g).x:g;}
vec3 normalAt(vec2 p,float t){float e=max(.006,.0008*t);float h=height(p,12);
  return normalize(vec3(h-height(p+vec2(e,0),12),e,h-height(p+vec2(0,e),12)));}

float march(vec3 ro,vec3 rd,float far){float t=.4;
  for(int i=0;i<900;i++){vec3 p=ro+rd*t;float d=p.y-base(p.xz,9);
    if(TALL>0.&&d<TALL*1.25)d-=tree(p.xz,p.y-d).x;else d-=TALL;
    if(d<.0005*t)return t;
    t+=max(.0007*t,d*(TALL>0.&&d<.6?.20:.32));if(t>far||p.y>34.)break;}return -1.;}
float shadow(vec3 p,vec3 l){float r=1.,t=.05;
  for(int i=0;i<110;i++){vec3 q=p+l*t;float g=base(q.xz,7),d=q.y-g;if(TALL>0.&&d<TALL*1.25)d-=tree(q.xz,g).x;
    r=min(r,14.*d/t);if(r<.002)break;t+=clamp(d*.42,.035+.01*t,2.4);if(t>80.||q.y>32.)break;}
  r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
// The clouds behind the camera let the sun through in places.
float gaps(vec2 p){float s=fbm(p*vec2(.026,.017)+vec2(uScene==MEADOW?13.4:2.7,uScene==LAKE?7.3:4.4),4);
  return mix(uScene==DUNES?.30:.085,1.,smoothstep(.40,.56,s+(uScene==PEAKS?.07:uScene==NIGHT?.10:.035)));}

// ---- Sky ----

float cloudAt(vec3 p,int oct){
  float cover=uScene==NIGHT?.60:uScene==DUNES?.50:.455,y=clamp((p.y-15.)/13.,0.,1.);
  vec3 q=p*vec3(.050,.085,.050)+vec3(uScene)*7.3;float d=fbm3(q+.6*fbm3(q*.7+4.,2),oct);
  return smoothstep(cover,cover+.24,d-abs(y-.35)*.13);}
vec3 stars(vec3 rd){vec3 c=vec3(0);for(int k=0;k<3;k++){float s=120.+95.*float(k);vec2 p=rd.xy/rd.z*s,i=floor(p),f=fract(p)-.5;
    vec2 off=(vec2(h2(i+float(k)*9.),h2(i+3.3+float(k)))-.5)*.7;float b=pow(h2(i+7.7+float(k)*3.),70.),r=length(f-off);
    c+=mix(vec3(.66,.79,1.),vec3(1.,.84,.66),h2(i+1.1))*b*exp(-r*r*(150.-30.*float(k)))*2.6;}return c;}
vec3 backdrop(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(air(),zenith(),smoothstep(0.,.46,y));
  if(uScene==NIGHT){
    // The milky way.
    vec2 q=rd.xy/rd.z;float a=dot(q-vec2(-.13,.24),normalize(vec2(.86,-.50))),l=dot(q,normalize(vec2(.50,.86)));
    float band=exp(-a*a*30.),dust=fbm(vec2(a*6.,l*3.)+4.,8),core=exp(-a*a*150.);
    float lanes=smoothstep(.40,.62,fbm(vec2(a*11.,l*3.6)+vec2(9.,2.),7));
    c+=band*mix(vec3(.030,.034,.050),vec3(.060,.048,.042),core)*(.35+1.3*dust)*mix(1.,.22,lanes*exp(-a*a*60.));
    c+=stars(rd)*(.40+1.3*band)*smoothstep(.02,.14,y);}
  return c;}
// Rain that hangs from the clouds far away.
float rain(vec3 rd){float x=rd.x/rd.z;float s=fbm(vec2(x*4.+rd.y*1.6+float(uScene)*2.3,.5),4)*.88+.12*n2(vec2(x*30.+rd.y*12.,1.));
  return smoothstep(.36,.62,s)*smoothstep(.40,.10,rd.y);}
vec3 sky(vec3 rd,int steps){
  rd.y=max(rd.y,.004);vec3 c=backdrop(rd),L=sunDir(),S=sunCol(),A=air();
  c=mix(c,A*(uScene==NIGHT?.72:.50),rain(rd)*(uScene==DUNES?.25:uScene==NIGHT?.35:.62));
  float t0=15./rd.y,t1=min(28./rd.y,t0+90.);float near=smoothstep(400.,170.,t0);if(near<=0.)steps=0;
  float dt=(t1-t0)/float(max(steps,1)),t=t0+dt*h2(gl_FragCoord.xy+uJitter*61.),through=1.;vec3 sum=vec3(0);
  for(int i=0;i<steps;i++){vec3 p=rd*t;float d=cloudAt(p,6)*near;
    if(d>.01){float k=0.;for(int j=1;j<=5;j++)k+=cloudAt(p+L*float(j)*1.15,4);
      float lit=exp(-k*.95)+.22*exp(-k*.26),up=clamp((p.y-15.)/13.,0.,1.);
      vec3 e=S*lit*(uScene==NIGHT?.16:.135)+mix(A*.20,A*.80,up);float a=1.-exp(-d*dt*.20);
      e=mix(e,A,1.-exp(-t*.0062));sum+=through*a*e;through*=1.-a;if(through<.02)break;}
    t+=dt;}
  vec3 all=c*through+sum;return mix(all,A*(uScene==NIGHT?1.:1.12),exp(-rd.y*(uScene==NIGHT?16.:19.))*.86);}

// ---- Bow ----

vec3 spec(float t){const vec3 c[7]=vec3[7](vec3(.80,.060,.034),vec3(.88,.215,.030),vec3(.76,.47,.075),vec3(.16,.44,.15),vec3(.045,.37,.43),vec3(.070,.165,.74),vec3(.27,.095,.56));
  float x=clamp(t,0.,1.)*6.;int i=int(min(x,5.));return mix(c[i],c[i+1],smoothstep(0.,1.,x-float(i)));}
// The bow is the same circle in every picture, in widths of the picture from its upper left corner. See bow.ts.
const vec3 BOW=vec3(.10,.889,.93);const float BAND=.054;
vec3 bow(vec2 at){float r=length(at-BOW.xy),k=(BOW.z-r)/BAND;
  vec3 c=spec(k)*smoothstep(-.12,.16,k)*smoothstep(1.16,.80,k);
  // It is brighter inside.
  c+=vec3(.060,.062,.066)*smoothstep(.7,1.1,k)*exp(-(k-1.)*.20);
  float k2=(r-BOW.z*1.215)/(BAND*1.75);c+=spec(k2)*smoothstep(-.1,.2,k2)*smoothstep(1.1,.8,k2)*.17;
  return c;}

// ---- Sea ----

float swell(vec2 p,int oct){float s=0.,w=1.,all=0.,f=.17,turn=0.;p+=vec2(11.,3.);
  for(int i=0;i<oct;i++){vec2 d=vec2(sin(turn)*.9,cos(turn));float x=dot(d,p)*f+float(i)*1.7+1.3*n2(p*f*.22+float(i));
    float e=exp(sin(x)-1.);p-=d*e*cos(x)*w*.62/f*.16;s+=e*w;all+=w;w*=.80;f*=1.19;turn+=1232.399963;}
  return s/all;}
float seaAt(vec2 p,int oct){return (swell(p,oct)-.44)*6.4*mix(1.,.70,smoothstep(20.,120.,p.y));}
vec3 sea(vec3 ro,vec3 rd,out float t){t=(3.0-ro.y)/rd.y;t=max(t,.2);
  for(int i=0;i<160;i++){vec3 p=ro+rd*t;float d=p.y-seaAt(p.xz,14);if(d<.0012*t)break;t+=max(d*.55,.001*t);}
  vec3 p=ro+rd*t;float e=max(.006,.0016*t),h=seaAt(p.xz,34);
  vec3 n=normalize(vec3(h-seaAt(p.xz+vec2(e,0),34),e,h-seaAt(p.xz+vec2(0,e),34)));
  n=normalize(mix(n,vec3(0,1,0),.78*smoothstep(8.,170.,t)));
  vec3 L=sunDir(),S=sunCol(),r=reflect(rd,n);r.y=abs(r.y);float sun=mix(1.,gaps(p.xz),smoothstep(14.,40.,t));
  float fres=.02+.98*pow(1.-max(dot(n,-rd),0.),5.);
  // Light that has come through the tops of the waves is green.
  float top=smoothstep(-.6,2.3,h),through=pow(clamp(dot(rd,vec3(L.x,0.,-L.z))*.5+.5,0.,1.),2.);
  vec3 c=vec3(.004,.020,.030)*1.6+vec3(.012,.128,.118)*(top*top*(.30+1.7*sun)*(.45+through)+.05);
  c+=vec3(.030,.105,.100)*max(dot(n,L),0.)*sun;
  c+=S*.10*pow(max(dot(n,normalize(L-rd)),0.),60.)*sun;
  c=mix(c,sky(r,14)*1.05,min(fres,.44));
  float lace=fbm(p.xz*vec2(2.1,1.5)+1.6*vec2(n2(p.xz*1.1),n2(p.xz*1.1+9.)),8),foam=smoothstep(1.95,2.8,h+1.7*lace)*smoothstep(.42,.60,lace);
  foam+=.35*smoothstep(.60,.70,fbm(p.xz*vec2(.55,1.5)+7.,8))*smoothstep(.1,1.5,h);foam*=exp(-t*.012);
  c=mix(c,vec3(.80)*(S*.26*sun*(.35+.65*max(dot(n,L),0.))+ambient(n)),clamp(foam,0.,.92));
  return c;}

// ---- Materials ----

vec3 shade(vec3 ro,vec3 rd,float t){
  vec3 L=sunDir(),S=sunCol(),p=ro+rd*t,n=normalAt(p.xz,t);float g=base(p.xz,12);vec3 w=TALL>0.?tree(p.xz,g):vec3(0);
  float sun=shadow(p+n*.015*(1.+t*.02),L)*gaps(p.xz),dif=max(dot(n,L),0.)*sun;
  vec3 amb=ambient(n);float var=fbm(p.xz*.9,7),fine=fbm(p.xz*6.3,6);vec3 a;
  if(w.x>.02){float id=fract(w.y*2.);bool leafy=w.y>=.5;
    if(uScene==LAKE)a=leafy?mix(vec3(.250,.112,.022),vec3(.370,.205,.034),id):mix(vec3(.022,.038,.022),vec3(.044,.060,.028),id);
    else if(uScene==MEADOW)a=mix(vec3(.040,.066,.018),vec3(.120,.118,.026),id*id);
    else if(uScene==PEAKS)a=mix(vec3(.022,.034,.022),vec3(.046,.056,.030),id);
    else a=mix(mix(vec3(.030,.040,.044),vec3(.052,.064,.070),id),vec3(.46,.50,.56),smoothstep(.45,.75,n.y+.5*(n2(p.xz*17.)-.5))*.75);
    a*=.45+1.1*n2(p.xz*31.);float inner=smoothstep(0.,.75,w.z);
    // Leaves let some of the light through.
    return a*(S*(dif*.85+.20*sun*max(dot(-rd,-L)*.5+.5,0.))*(.35+.65*inner)+amb*1.25*inner);}
  if(uScene==PEAKS){
    vec3 rock=mix(vec3(.070,.064,.064),vec3(.190,.160,.142),fbm(vec2(p.x*.9+p.z*.4,p.y*2.6),7));rock*=.7+.6*fine;
    vec3 grass=mix(vec3(.062,.050,.024),vec3(.165,.112,.042),smoothstep(.30,.66,var))*(.62+.8*fine);
    float snow=smoothstep(.52,.66,n.y+.26*(var-.5))*smoothstep(2.2,6.6,p.y+4.6*(var-.5));
    a=mix(mix(grass,rock,smoothstep(.84,.66,n.y)),vec3(.80,.83,.88),snow);
    return a*(S*dif*(snow>.5?.80:1.)+amb*(1.+.35*snow));}
  if(uScene==DUNES){
    // Ripples follow the wind and fade with the distance.
    float x=p.x*8.5+p.z*3.+9.*fbm(p.xz*.30,5),rip=sin(x)*.5+.5,near=exp(-t*.045);
    a=mix(vec3(.50,.262,.118),vec3(.66,.385,.185),var)*(.90+.2*fine);
    dif*=1.-near*.55*rip*rip;return a*(S*dif+amb*1.05+vec3(.10,.045,.018)*(1.-sun)*.6);}
  if(uScene==MEADOW){
    float tone=smoothstep(.34,.64,fbm(p.xz*vec2(.060,.085)+2.,5));
    a=mix(vec3(.068,.112,.022),vec3(.205,.190,.044),tone);a=mix(a,vec3(.330,.250,.085),smoothstep(.54,.68,fbm(p.xz*.11+8.,5))*.72);
    a*=.52+.98*mix(fine,fbm(p.xz*vec2(24.,9.),4),exp(-t*.06));
    return a*(S*(dif*.94+.05*sun)+amb*1.1);}
  if(uScene==LAKE){
    vec3 rock=mix(vec3(.085,.080,.082),vec3(.215,.185,.165),fbm(vec2(p.x+p.z*.5,p.y*2.4),7))*(.7+.6*fine);
    vec3 heath=mix(vec3(.085,.058,.024),vec3(.225,.125,.038),var)*(.6+.8*fine);
    a=mix(heath,rock,smoothstep(.82,.62,n.y));a=mix(a,vec3(.78,.81,.86),smoothstep(9.4,11.6,p.y+4.*(var-.5))*smoothstep(.50,.66,n.y));
    a=mix(vec3(.115,.100,.082)*(.6+.8*fine),a,smoothstep(.06,.28,p.y));
    return a*(S*dif+amb*1.1);}
  float snow=smoothstep(.58,.74,n.y+.22*(var-.5));a=mix(mix(vec3(.050,.056,.064),vec3(.105,.115,.130),fine),vec3(.62,.68,.78),snow);
  return a*(S*dif+amb*1.1);}

vec3 haze(vec3 c,vec3 rd,vec3 p,float t){
  float k=uScene==SEA?.0040:uScene==PEAKS?.0050:uScene==DUNES?.0046:uScene==MEADOW?.0056:uScene==LAKE?.0054:.0052;
  c=mix(c,air()*1.10,1.-exp(-t*k));
  // Mist lies in the valleys.
  float low=uScene==MEADOW?.62:uScene==LAKE?.46:uScene==PEAKS?.50:uScene==NIGHT?.62:0.;
  if(low>0.){float level=uScene==LAKE?1.5:uScene==MEADOW?-1.2:-.4,m=smoothstep(level+2.6*fbm(p.xz*vec2(.035,.06)+3.,4),level-1.6,p.y)*smoothstep(uScene==LAKE?26.:22.,70.,t);
    c=mix(c,air()*(uScene==NIGHT?1.7:1.35)+sunCol()*(uScene==NIGHT?.05:.030),m*low);}
  return c;}

float light(vec2 at,vec2 where,float size){vec2 d=(at-where)/size;return exp(-dot(d,d));}

vec3 picture(vec2 px){
  vec2 at=vec2(px.x,uSize.y-px.y)/uSize.x;
  float hz=uScene==SEA?.345:uScene==PEAKS?.395:uScene==DUNES?.330:uScene==MEADOW?.315:uScene==LAKE?.350:.420,foc=uScene==PEAKS?1.05:uScene==MEADOW?1.0:uScene==DUNES?.95:.90;
  vec3 rd=normalize(vec3(at.x-.5,hz-at.y,foc)),ro=vec3(0.,1.7,0.),c;float t,depth=1.;
  if(uScene==SEA){ro.y=3.9;if(rd.y<-.0004){c=sea(ro,rd,t);c=haze(c,rd,ro+rd*t,t);depth=smoothstep(10.,160.,t);}else c=sky(rd,40);}
  else{
    if(uScene!=LAKE)ro.y=base(ro.xz,9)+(uScene==MEADOW?5.4:uScene==DUNES?5.2:uScene==PEAKS?3.0:3.2);
    t=march(ro,rd,320.);float tw=uScene==LAKE&&rd.y<0.?(WATER-ro.y)/rd.y:-1.;
    if(tw>0.&&(t<0.||tw<t)){
      // The lake is still, with a breath of wind further out.
      vec3 p=ro+rd*tw;vec2 q=p.xz*vec2(1.1,3.2);float e=.03,amp=.0035+.030*smoothstep(.46,.62,fbm(p.xz*vec2(.05,.16)+4.,4)),z=fbm(q*2.,5);
      vec3 n=normalize(vec3((fbm(q*2.+vec2(e,0),5)-z)/e*amp,1.,(fbm(q*2.+vec2(0,e),5)-z)/e*amp)),r=reflect(rd,n);r.y=abs(r.y)+.001;
      float tr=march(p+vec3(0,.02,0),r,260.);vec3 m=tr>0.?haze(shade(p,r,tr),r,p+r*tr,tr+tw):sky(r,20);
      vec2 up=vec2(at.x,2.*hz-at.y+n.z*.10);m+=bow(up)*(tr<0.?.30:.10);
      float f=.10+.88*pow(1.-max(dot(n,-rd),0.),2.6);c=mix(vec3(.006,.014,.018),m*.92,f);c=haze(c,rd,p+vec3(0,3,0),tw*.5);depth=.0;}
    else if(t>0.){c=haze(shade(ro,rd,t),rd,ro+rd*t,t);depth=smoothstep(12.,130.,t);}
    else c=sky(rd,40);}
  float strength=(uScene==NIGHT?.034:.40)*mix(.05,1.,depth),flick=.80+.40*fbm(at*vec2(5.,5.)+float(uScene)*3.,4);
  vec3 b=bow(at);if(uScene==NIGHT)b=mix(b,vec3(dot(b,vec3(.33))),.36);
  c+=b*strength*flick;
  if(uScene==NIGHT){
    // One window with the light on.
    c+=vec3(1.,.50,.15)*(light(at,vec2(.292,.447),.0019)*3.2+light(at,vec2(.2962,.447),.0016)*2.2+light(at,vec2(.294,.449),.012)*.22+light(at,vec2(.294,.450),.045)*.035);}
  return c;}

void main(){
  vec3 c=picture(gl_FragCoord.xy+uJitter);
  c*=uScene==SEA?1.04:uScene==PEAKS?.86:uScene==DUNES?.74:uScene==MEADOW?1.0:uScene==LAKE?.95:2.1;
  // A film-like curve.
  c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
  vec2 v=gl_FragCoord.xy/uSize-.5;c*=1.-.45*dot(v,v);
  c=pow(clamp(c,0.,1.),vec3(1./2.2));
  if(uScene==SEA)c=mix(c,c*c*(3.-2.*c),.55);
  o=vec4(c,1.);}
