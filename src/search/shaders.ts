import { COMMON } from '@/home/shaders';

export const DISCS = 9;
/** All discs lie in the same plane: seen from a little above, and leaning. */
export const FLATTEN = 0.4;
export const LEAN = -0.3;
/** How far a found file rises from its disc, in pixels: at least, and at most on top of that. */
export const RISE: [number, number] = [10, 34];
/** Turns of the inner and the outer files, in radians per second. */
export const TURN: [number, number] = [0.034, 0.02];

const PLANE = `
const float FLATTEN=${FLATTEN.toFixed(3)},LEAN=${LEAN.toFixed(3)};
vec2 onto(vec2 v){v.y*=FLATTEN;float c=cos(LEAN),s=sin(LEAN);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
vec2 from(vec2 v){float c=cos(LEAN),s=sin(LEAN);v=vec2(c*v.x+s*v.y,-s*v.x+c*v.y);v.y/=FLATTEN;return v;}
// Light on a grooved disc: two bright wedges that stay in place while the files turn through them.
float wedge(float a){return pow(abs(cos(a-.85)),16.)+.45*pow(abs(cos(a-2.25)),26.);}
vec3 pure(float t){vec3 c=spec(t);return pow(c/max(c.r,max(c.g,c.b)),vec3(.62));}`;

export const BACK_UNIFORMS = ['uSize', 'uRatio', 'uTime', 'uDiscs', 'uWindow', 'uAsked'] as const;

/** Black space, a few stars, the thin circles between the years and the glass edge of the window. */
export const BACK = `#version 300 es
precision highp float;uniform vec2 uSize;uniform float uRatio,uTime,uAsked;uniform vec4 uWindow,uDiscs[${DISCS}];out vec4 o;${COMMON}${PLANE}
float star(vec2 p){vec2 g=p/44.,i=floor(g),f=fract(g);vec2 o=.2+.6*vec2(h1(i+3.1),h1(i+7.7))-f;return step(.76,h1(i))*exp(-dot(o,o)*2100.)*(.05+.9*pow(h1(i+1.3),5.));}
void main(){vec2 p=vec2(gl_FragCoord.x,uSize.y*uRatio-gl_FragCoord.y)/uRatio;
  vec3 c=vec3(.00018,.00018,.00022)+vec3(.62,.61,.58)*star(p);
  for(int i=0;i<${DISCS};i++){vec4 d=uDiscs[i];vec2 v=from(p-d.xy)/d.z;float r=length(v);if(r>1.3)continue;
    float px=1./(d.z*FLATTEN),a=atan(v.y,v.x),light=.16+.84*wedge(a);
    c+=vec3(.92,.90,.86)*light*.010*exp(-r*r*2.2);
    for(int y=0;y<=5;y++){float at=.2+.8*float(y)/5.2;float w=abs(r-at);c+=vec3(.92,.90,.86)*(.012+.10*light)*smoothstep(px*1.1,0.,w)*(y==0?1.5:1.);}
  }
  vec2 h=uWindow.zw*.5,q=abs(p-uWindow.xy-h)-h+12.;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-12.;
  if(d>0.)c*=mix(1.,smoothstep(0.,70.,d),.55);
  c+=(vec3(.020)+vec3(.05,.022,.006)*uAsked)*smoothstep(1.1,0.,abs(d));
  c=pow(c/(1.+c*.35),vec3(1./2.2));o=vec4(c+(h1(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.,1);}`;

export const FILE_UNIFORMS = ['uSize', 'uRatio', 'uTime', 'uDiscs', 'uAsked', 'uMix', 'uLight'] as const;

/** One short stroke for each file, on the circle of its date. Found files light up in their colour and rise. */
export const FILE_VERTEX = `#version 300 es
precision highp float;layout(location=0) in vec4 aFile;layout(location=1) in vec2 aFound;
uniform vec4 uDiscs[${DISCS}];uniform vec2 uSize;uniform float uRatio,uTime,uAsked,uMix,uLight;
out vec3 vColor;out vec2 vAt;flat out vec2 vHalf;flat out float vGlow;${COMMON}${PLANE}
void main(){vec4 disc=uDiscs[int(floor(aFile.w/16.))];float kind=mod(aFile.w,16.),k=aFile.z,r=aFile.y;
  float a=aFile.x+uTime*mix(${TURN[0]},${TURN[1]},r);
  float found=mix(aFound.x,aFound.y,smoothstep(0.,1.,clamp(uMix*1.6-.6*k,0.,1.)));
  vec2 at=disc.xy+onto(vec2(cos(a),sin(a))*r*disc.z),along=normalize(onto(vec2(-sin(a),cos(a))));
  float near=min(1.,disc.z/170.);
  at.y-=found*near*(${RISE[0].toFixed(1)}+${RISE[1].toFixed(1)}*k);
  vec3 hue=pure(kind/6.);
  float light=.045+.62*wedge(a);
  vec3 rest=mix(vec3(.92,.90,.86),hue,.16)*light*(.25+.75*k)*mix(1.,.42,uAsked)*(.45+.55*near);
  vec3 lit=mix(hue,vec3(1.),.14)*(.55+.45*k)*uLight*(.25+.75*near);
  vColor=mix(rest,lit,found);
  vec2 size=mix(vec2(1.1+2.6*near*(.4+k),.42),vec2(1.7+3.4*k,mix(.42,.95,uLight*uLight))*(.55+.45*near),found);
  float px=1./uRatio;vColor*=min(1.,size.y/px*1.2);size.y=max(size.y,px*.8);
  vGlow=found;vHalf=size;vec2 room=size+px+found*7.;
  vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vAt=corner*room;
  vec2 p=at+along*vAt.x+vec2(-along.y,along.x)*vAt.y;
  gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.);}`;

export const FILE_FRAGMENT = `#version 300 es
precision highp float;uniform float uRatio;in vec3 vColor;in vec2 vAt;flat in vec2 vHalf;flat in float vGlow;out vec4 o;
void main(){vec2 e=vec2(.6/uRatio),a=smoothstep(vHalf+e,vHalf-e,abs(vAt));
  o=vec4(vColor*(a.x*a.y+vGlow*.13*exp(-dot(vAt,vAt)*.11)),1);}`;

export const LINE_UNIFORMS = ['uSize', 'uRatio', 'uTime', 'uPath', 'uPathEnd', 'uKind', 'uGrown', 'uPower'] as const;
export const LINE_STEPS = 72;

/** The light from a found file to its row in the list. */
export const LINE_VERTEX = `#version 300 es
precision highp float;uniform vec4 uPath,uPathEnd;uniform vec2 uSize;out float vAlong;out float vAcross;
vec2 at(float t){float r=1.-t;return r*r*r*uPath.xy+3.*r*r*t*uPath.zw+3.*r*t*t*uPathEnd.xy+t*t*t*uPathEnd.zw;}
void main(){float t=float(gl_VertexID>>1)/${LINE_STEPS.toFixed(1)},side=float(gl_VertexID&1)*2.-1.;
  vec2 v=normalize(at(min(1.,t+.005))-at(max(0.,t-.005))+1e-5);vec2 p=at(t)+vec2(-v.y,v.x)*side*5.;vAlong=t;vAcross=side*5.;
  gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.);}`;

export const LINE_FRAGMENT = `#version 300 es
precision highp float;uniform float uTime,uKind,uGrown,uPower,uRatio;in float vAlong,vAcross;out vec4 o;${COMMON}${PLANE}
void main(){float w=abs(vAcross),core=smoothstep(.55+.7/uRatio,.55-.5/uRatio,w),glow=exp(-w*w*.32);
  float head=exp(-pow((vAlong-uGrown)*16.,2.))*(1.-smoothstep(.96,1.,uGrown));
  float run=pow(.5+.5*cos((vAlong-uTime*.35-uKind*.17)*6.2832),10.);
  float there=smoothstep(uGrown+.002,uGrown-.004,vAlong);
  o=vec4(mix(pure(uKind/6.),vec3(1.),.10+.5*head)*uPower*there*(core*(.24+.42*run+.9*head)+glow*(.045+.06*run+.3*head)),1);}`;
