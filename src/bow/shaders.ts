import { COMMON } from '@/home/shaders';

export const STRAND_UNIFORMS = [
  'uSize',
  'uRatio',
  'uTop',
  'uTime',
  'uPart',
  'uWindow',
  'uOpen',
  'uGrown',
  'uPulse',
  'uGain',
] as const;

/**
 * One piece of the band between two points of its way. `uPart` is 1 for the red half, -1 for the violet half, and 0 for
 * the soft light around both.
 */
export const STRAND_VERTEX = `#version 300 es
precision highp float;layout(location=0) in vec4 aHere;layout(location=1) in vec4 aBand;layout(location=2) in vec4 aNext;layout(location=3) in vec4 aBandNext;
uniform vec2 uSize;uniform float uTop,uPart;out float vOff;out vec4 vBand;
void main(){float far=float(gl_VertexID&1),side=float(gl_VertexID>>1);
  vec4 p=mix(aHere,aNext,far);vBand=mix(aBand,aBandNext,far);
  vOff=uPart==0.?(side*2.-1.)*(vBand.x*2.6+vBand.y*.5):uPart*(vBand.y*.5+side*vBand.x*.5);
  vec2 at=p.xy+p.zw*vOff-vec2(0.,uTop);
  gl_Position=vec4(at/uSize*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;

/** The engraved lines of the bow, with light that runs along them towards the button. */
export const STRAND_FRAGMENT = `#version 300 es
precision highp float;in float vOff;in vec4 vBand;out vec4 o;
uniform vec2 uSize;uniform float uRatio,uTime,uPart,uOpen,uGrown,uPulse,uGain;uniform vec4 uWindow;${COMMON}
void main(){vec2 p=vec2(gl_FragCoord.x,uSize.y*uRatio-gl_FragCoord.y)/uRatio,w=abs(p-uWindow.xy-uWindow.zw*.5)-uWindow.zw*.5;
  float wide=vBand.x,gap=vBand.y*.5,along=vBand.z,away=abs(vOff),q=clamp(.5-sign(vOff)*(away-gap)/wide,0.,1.);
  // It passes behind the window, until a photo is open: then it runs over it.
  float glass=smoothstep(.5,-.5,max(w.x,w.y)),covered=glass*(1.-uOpen);
  float there=vBand.w*smoothstep(0.,220.,uGrown-along),head=exp(-pow((along-uGrown+110.)/120.,2.)),pulse=exp(-pow((along-uPulse)/190.,2.));
  vec3 hue=spec(q),c;
  if(uPart==0.){
    // A wide glow, and a narrow one that is as bright as the light which passes there.
    float d=max(0.,max(away-gap-wide*.5,gap-away))/wide,flow=vn(vec2(along*.0042-uTime*.11,4.7));
    c=hue*(exp(-d*d*1.5)*(.022+.05*pulse+.05*head)+exp(-d*5.5)*.062*(.35+1.1*flow))*(1.-covered)*uGain;}
  else{
    float line=q*27.,row=floor(line),e=fwidth(line);
    float light=vn(vec2(along*.0042-uTime*.11,row*3.1))*.5+vn(vec2(along*.013-uTime*.30+row*7.,row*1.7))*.32+vn(vec2(along*.06-uTime*.8,row*5.3))*.18;
    // The band is bent a little, as a ribbon of silk is, and shines where it faces the light.
    float fold=.5+.5*sin(q*7.5+vn(vec2(along*.0030-uTime*.045,2.3))*11.+along*.0016);fold*=fold*fold;
    float L=(.16+1.05*smoothstep(.28,.74,light))*(.66+.88*fold)+1.4*pulse+head,thick=.10+.72*min(1.,L);
    // Lines finer than a pixel become an even tone, or they would flicker.
    float ink=mix(smoothstep(thick+e,thick-e,abs(fract(line)-.5)*2.),thick*.8,smoothstep(.5,1.1,e));
    vec3 pure=mix(hue,vec3(1.,.95,.87),.04+.32*smoothstep(.85,1.75,L)+.2*pulse);
    c=(pure*ink*L*.68+hue*(.028+.065*fold))*(1.-covered)*uGain;}
  // A little noise, or the glow would end in steps.
  c=pow(c*there,vec3(1./2.2));c+=(h1(gl_FragCoord.xy)-.5)/255.*step(.002,c.r+c.g+c.b);o=vec4(c,max(c.r,max(c.g,c.b)));}`;

export const STAR_UNIFORMS = ['uSize', 'uRatio', 'uWindow'] as const;

/** A few stars, none of them over the window. */
export const STAR_VERTEX = `#version 300 es
precision highp float;uniform vec2 uSize;uniform float uRatio;uniform vec4 uWindow;out float vLight;${COMMON}
void main(){float i=float(gl_VertexID);vec2 p=vec2(h1(vec2(i,3.7)),h1(vec2(i,9.1)))*uSize,w=abs(p-uWindow.xy-uWindow.zw*.5)-uWindow.zw*.5;
  vLight=(.10+.60*pow(h1(vec2(i,5.3)),4.))*step(4.,max(w.x,w.y));
  gl_PointSize=3.*uRatio;gl_Position=vec4(p/uSize*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;

export const STAR_FRAGMENT = `#version 300 es
precision highp float;in float vLight;out vec4 o;void main(){vec2 d=gl_PointCoord*2.-1.;float a=vLight*exp(-dot(d,d)*4.5);o=vec4(vec3(.93,.92,.89)*a,a);}`;
