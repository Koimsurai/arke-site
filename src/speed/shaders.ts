import { COMMON } from '@/home/shaders';

export const SPACE_UNIFORMS = ['uSize', 'uRatio', 'uMoons', 'uLit', 'uTime'] as const;

/** The night around the two moons: a few stars, the dark side of each moon and the light around it. */
export const SPACE = `#version 300 es
precision highp float;uniform vec2 uSize,uLit;uniform float uRatio,uTime;uniform vec3 uMoons[2];out vec4 o;${COMMON}
float star(vec2 p){vec2 g=p/40.,i=floor(g),f=fract(g);vec2 o=.2+.6*vec2(h1(i+3.1),h1(i+7.7))-f;return step(.72,h1(i))*exp(-dot(o,o)*1900.)*(.06+.94*pow(h1(i+1.3),5.));}
void main(){vec2 p=vec2(gl_FragCoord.x,uSize.y*uRatio-gl_FragCoord.y)/uRatio;
  // The first screen ends in the black of the planet, so this one begins there.
  float deep=smoothstep(0.,uSize.y*.2,p.y)*smoothstep(uSize.y*.72,uSize.y*.5,p.y);
  vec3 c=vec3(.00018,.00018,.00022);float open=1.;
  for(int i=0;i<2;i++){vec2 d=(p-uMoons[i].xy)/uMoons[i].z;float r=length(d),lit=uLit[i],px=1./uMoons[i].z;
    float side=mix(.5+.5*d.x/max(r,1e-3),1.,lit*lit);
    if(r>1.){float h=r-1.;
      c+=vec3(.105,.103,.097)*lit*side*exp(-h*8.)+vec3(.0125,.0125,.013)*lit*side*exp(-h*2.6);
      // A full moon behind thin cloud has a corona: the colours of the bow, red outside.
      float t=(h-.10)/.34;if(t>0.&&t<1.)c+=spec(1.-t)*pow(lit,6.)*.085*pow(sin(t*3.1416),1.4);
    }
    // The dark side is just visible, with the finest line around it.
    c+=vec3(.0012,.0012,.0015)*smoothstep(1.+px,1.-px,r);
    c+=vec3(.105,.103,.098)*smoothstep(px*1.1,0.,abs(r-1.))*(.35+.65*lit*side);
    open*=smoothstep(1.,1.02,r);}
  c+=vec3(.62,.61,.58)*star(p+vec2(13.,0.))*deep*open;
  c=pow(c/(1.+c*.35),vec3(1./2.2));
  o=vec4(c+(h1(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.,1);}`;

export const STROKE_UNIFORMS = [
  'uSize',
  'uRatio',
  'uMoon',
  'uStroke',
  'uElapsed',
  'uDuration',
  'uRemoves',
  'uFlight',
] as const;

/** One stroke for each file. It circles the moon on a tilted ring before it lands, or after it leaves. */
export const STROKE_VERTEX = `#version 300 es
precision highp float;layout(location=0) in vec4 aPlace;layout(location=1) in vec2 aTurn;
uniform vec2 uSize,uStroke;uniform vec3 uMoon;uniform float uRatio,uElapsed,uDuration,uRemoves,uFlight;
out vec3 vColor;out vec2 vAt;${COMMON}
const float TURN=6.28318;
// Where the file is at t (0: far out, 1: landed), and whether that is behind the moon.
vec3 way(float t){float k=aTurn.y,e=t*t*(3.-2.*t);
  float r=mix(2.02+.10*sin(k*91.),1.16+.10*k,pow(e,.75)),a=k*TURN*.42+2.5+floor(fract(k*7.)*2.)*3.1416+e*TURN*(.62+.18*fract(k*13.));
  vec2 q=vec2(cos(a),sin(a)*.21)*r;q=mat2(.951,-.309,.309,.951)*q;
  float land=smoothstep(.70,1.,t);return vec3(mix(q,aPlace.xy,land),mix(sin(a),1.,step(.70,t)));}
void main(){float turn=aTurn.x*uDuration,t;
  if(uRemoves>.5)t=1.-clamp((uElapsed-turn)/uFlight,0.,1.);
  else{float flight=max(.001,min(uFlight,turn));t=uElapsed<0.?0.:clamp((uElapsed-turn+flight)/flight,0.,1.);}
  float there=step(1.,t),away=step(t,0.),flying=(1.-there)*(1.-away);
  vec2 along=normalize(vec2(1.,aPlace.z)),at=aPlace.xy;vec2 size=uStroke*vec2(1.,.16+.92*aPlace.w);
  vec3 bone=vec3(.93,.915,.87)*(.16+.84*aPlace.w);
  vec3 col=bone*mix(.055,1.,there);
  if(flying>.5){vec3 w=way(t),n=way(min(1.,t+.012));at=w.xy;vec2 v=n.xy-w.xy;along=length(v)>1e-5?normalize(v):along;
    float hidden=step(w.z,0.)*step(length(at),1.);
    vec3 hue=spec(.08+.84*aTurn.y);hue=pow(hue/max(hue.r,max(hue.g,hue.b)),vec3(.6));
    float near=smoothstep(.62,1.,t);
    size=mix(vec2(max(.016,uStroke.x*2.2),.0021),size,near);
    col=mix(hue*(.34+.5*aTurn.y),bone,near)*smoothstep(0.,.14,t)*(1.-hidden);}
  if(uRemoves>.5&&away>.5)col=bone*.055;
  // Strokes thinner than a pixel get dimmer instead of flickering.
  float px=1./(uMoon.z*uRatio),thin=min(1.,size.y/px);size.y=max(size.y,px);col*=thin;
  vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vAt=corner*(size+px)/size;
  vec2 p=uMoon.xy+uMoon.z*(at+along*corner.x*(size.x+px)+vec2(-along.y,along.x)*corner.y*(size.y+px));
  vColor=col;gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.);}`;

export const STROKE_FRAGMENT = `#version 300 es
precision highp float;in vec3 vColor;in vec2 vAt;out vec4 o;
void main(){vec2 e=fwidth(vAt),a=smoothstep(1.+e*.7,1.-e*.7,abs(vAt));o=vec4(vColor*a.x*a.y,1);}`;
