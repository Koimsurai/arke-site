import { COMMON } from '@/home/shaders';

export const BACK_UNIFORMS = ['uSize', 'uRatio', 'uTime', 'uWindow', 'uLit'] as const;

/** Black space, a few stars, and the glass edge of the window with the light of the bow on it. */
export const BACK = `#version 300 es
precision highp float;uniform vec2 uSize;uniform float uRatio,uTime,uLit;uniform vec4 uWindow;out vec4 o;${COMMON}
float star(vec2 p){vec2 g=p/40.,i=floor(g),f=fract(g);vec2 o=.2+.6*vec2(h1(i+3.1),h1(i+7.7))-f;return step(.72,h1(i))*exp(-dot(o,o)*1900.)*(.06+.94*pow(h1(i+1.3),5.));}
void main(){vec2 p=vec2(gl_FragCoord.x,uSize.y*uRatio-gl_FragCoord.y)/uRatio;
  vec3 c=vec3(.00018,.00018,.00022);
  vec2 h=uWindow.zw*.5,q=abs(p-uWindow.xy-h)-h+12.;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-12.;
  float top=smoothstep(uWindow.y+uWindow.w*.6,uWindow.y-20.,p.y);
  c+=(vec3(.018)+vec3(.05,.048,.044)*top*(.35+.65*uLit))*smoothstep(1.1,0.,abs(d));
  c+=vec3(.62,.61,.58)*star(p+vec2(29.,0.))*smoothstep(0.,2.,d)*smoothstep(0.,uSize.y*.1,p.y)*smoothstep(uSize.y*.72,uSize.y*.45,p.y);
  c=pow(c/(1.+c*.35),vec3(1./2.2));o=vec4(c+(h1(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.,1);}`;

export const FILE_UNIFORMS = [
  'uSize',
  'uRatio',
  'uTime',
  'uBow',
  'uSpan',
  'uAsked',
  'uMix',
  'uRoom',
  'uLight',
  'uBloom',
] as const;

/**
 * The bow of the first screen, engraved but without its colours: one stroke for each file, along the bow by date and
 * across it by kind. Only what was found gets its colour, in a wave that runs through the years.
 */
export const FILE_VERTEX = `#version 300 es
precision highp float;layout(location=0) in vec4 aFile;layout(location=1) in vec2 aFound;
uniform vec4 uBow;uniform vec2 uSize;uniform float uRatio,uTime,uSpan,uAsked,uMix,uRoom,uLight,uBloom;
out vec3 vColor;out vec2 vAt;${COMMON}
const float LINES=36.;
void main(){float a=(aFile.x-.5)*2.*uSpan,k=aFile.z,band=(floor(min(aFile.y,.9999)*LINES)+.5)/LINES;
  // The same grain at the same scale as on the first screen, where the bow has a radius of 1100 pixels.
  float w=a*uBow.z/1100.,sn=min(1.,sun(w)+.10);
  float st=vn(vec2(w*6.+uTime*.022,band*3.1))*.50+vn(vec2(w*15.+band*61.+uTime*.035,band*30.))*.32+vn(vec2(w*60.+band*31.,band*60.))*.18;
  float prof=smoothstep(-.10,.14,band)*smoothstep(1.10,.84,band);
  float L=prof*(.14+1.05*smoothstep(.28,.74,st))*(.30+.70*sn);
  float found=mix(aFound.x,aFound.y,smoothstep(0.,1.,clamp(uMix*1.8-.8*(aFile.x*.8+k*.2),0.,1.)));
  vec3 hue=spec(band),pure=pow(hue/max(hue.r,max(hue.g,hue.b)),vec3(.70));
  vec3 rest=mix(vec3(.86,.84,.79),hue,.10)*L*.105*uRoom*(.6+.8*k)*mix(1.,.34,uAsked);
  // The grain of the bow stays in the light of what was found, and a few strokes stand out.
  vec3 lit=mix(pure,vec3(.92,.90,.86),.08+.25*step(.96,k))*(.22+.55*k*k+.5*step(.96,k))*(.35+.75*smoothstep(.25,.75,st))*(.55+.45*prof)*uLight*1.25;
  float r=uBow.z+(band+(aFile.w-.5)/LINES*(.10+.85*min(1.,mix(L,1.,found))))*uBow.w;
  vec2 size=mix(vec2(4.6,.46+.10*aFile.w),vec2(5.+13.*k*k,mix(.40,.72,uLight*uLight)),found);
  vColor=mix(rest,lit,found);
  if(uBloom>.5){size=size*vec2(1.4,1.)+vec2(7.);vColor=lit*found*.040;}
  float px=1./uRatio;vColor*=min(1.,size.y/px);size.y=max(size.y,px);
  vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vAt=corner*(size+px)/size;
  vec2 along=vec2(cos(a),sin(a)),p=uBow.xy+vec2(sin(a),-cos(a))*r+along*corner.x*(size.x+px)+vec2(-along.y,along.x)*corner.y*(size.y+px);
  gl_Position=uBloom>.5&&found<.01?vec4(2.,2.,0.,1.):vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.);}`;

export const FILE_FRAGMENT = `#version 300 es
precision highp float;uniform float uBloom;in vec3 vColor;in vec2 vAt;out vec4 o;
void main(){if(uBloom>.5){float r=length(vAt);o=vec4(vColor*exp(-r*r*3.)*smoothstep(1.,.7,r),1);return;}
  vec2 e=fwidth(vAt),a=smoothstep(1.+e*.7,1.-e*.7,abs(vAt));o=vec4(vColor*a.x*a.y,1);}`;
