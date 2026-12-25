import { BOW_INNER, BOW_WIDTH, PLANET_RIM } from './geometry';

const float = (n: number) => n.toFixed(4);

/** Shared by every shader: noise, the colours of the bow, where the sun is, and the way things fall. */
export const COMMON = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 spec(float t){const vec3 c[7]=vec3[7](vec3(.80,.060,.034),vec3(.88,.215,.030),vec3(.76,.47,.075),vec3(.16,.44,.15),vec3(.045,.37,.43),vec3(.070,.165,.74),vec3(.27,.095,.56));
  float x=clamp(t,0.,1.)*6.;int i=int(min(x,5.));return mix(c[i],c[i+1],smoothstep(0.,1.,x-float(i)));}
// Things slide along the arc, lower and lower, and are gone at the planet's rim.
float sunk(float f,float k){float e=clamp(f/(1.15+.55*k),0.,1.);return e*e*(1.6-.6*e);}
vec2 fallp(vec2 p,vec3 c,float f,float k){vec2 d=p-c.xy;float e=sunk(f,k),a=atan(d.x,-d.y)+e*e*(.16+.34*k),r=mix(length(d),c.z,e);return c.xy+r*vec2(sin(a),-cos(a));}
// How much light falls at angle a. The bow, the planet and the window's edge all use the same sun.
float sun(float a){return exp(-pow((a+.34)/.25,2.))+.42*exp(-pow((a-.20)/.17,2.))+.16*exp(-pow((a-.60)/.14,2.));}`;

export const FULLSCREEN = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

export const BLUR_UNIFORMS = ['uFrom', 'uTo', 'uStep'] as const;
export const BLUR = `#version 300 es
precision highp float;uniform sampler2D uFrom;uniform vec2 uTo,uStep;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uTo;vec3 s=vec3(0);float w=0.;for(int i=-8;i<=8;i++){float k=exp(-float(i*i)/26.);s+=texture(uFrom,u+uStep*float(i)).rgb*k;w+=k;}o=vec4(s/w,1);}`;

export const SCENE_UNIFORMS = [
  'uSize',
  'uDegree',
  'uCentreY',
  'uRatio',
  'uTime',
  'uIntro',
  'uWindow',
  'uBow',
  'uNear',
  'uFar',
  'uDawn',
  'uGlass',
  'uGain',
  'uSpin',
  'uRing',
] as const;

/** Space, the planet, the light of the bow and the glass of the window. */
export const SCENE = `#version 300 es
precision highp float;uniform vec2 uSize;uniform float uDegree,uCentreY,uRatio,uTime,uIntro,uDawn,uGlass,uGain,uSpin;uniform vec3 uRing;uniform vec4 uWindow;uniform sampler2D uBow,uNear,uFar;out vec4 o;${COMMON}
const float RIM=${float(PLANET_RIM)};
float mask(float a){return smoothstep(-1.1,-.9,uIntro*2.3-1.1-a);}
float rimGlow(vec2 p){vec2 d=p-uRing.xy;float x=(length(d)/uRing.z-1.)*RIM,a=atan(d.x,-d.y);return (x<0.?exp(x*3.5):exp(-x*1.25))*(.15+.85*min(1.,sun(a)))*mask(a)*uGain;}
float grain(float a,float c){return vn(vec2(a*9.+uSpin,c*.23))*.55+vn(vec2(a*22.+c*7.3+uSpin*1.7,c*1.7))*.30+vn(vec2(a*90.+c*3.1+uSpin*4.,c*5.))*.15;}
float star(vec2 p){vec2 g=p/40.,i=floor(g),f=fract(g);vec2 o=.2+.6*vec2(h1(i+3.1),h1(i+7.7))-f;return step(.72,h1(i))*exp(-dot(o,o)*1900.)*(.06+.94*pow(h1(i+1.3),5.));}
void main(){vec2 p=vec2(gl_FragCoord.x,uSize.y*uRatio-gl_FragCoord.y)/uRatio,uv=gl_FragCoord.xy/(uSize*uRatio);
  vec3 nearL=texture(uNear,uv).rgb,farL=texture(uFar,uv).rgb;
  // Space itself is almost black: what can be seen is lit by the bow and the rim.
  vec2 di=p-uRing.xy;float ri=length(di)/uRing.z*RIM,ai=atan(di.x,-di.y),x=ri-RIM,lt=min(1.,sun(ai)),outside=smoothstep(-.10,.02,x);
  vec3 c=vec3(.0011,.0011,.0013);
  float fy=dot(farL,vec3(.30,.55,.15));c+=nearL*.26+mix(vec3(fy)*vec3(1.,.985,.97),farL,.80)*.27;
  c*=mix(.10,1.,outside);
  c+=rimGlow(p)*vec3(.082,.0805,.077)*mix(.5,1.,outside);
  // The planet is an engraving: lines ring by ring, thicker where there is more light.
  float pitch=.112,row=(ri-RIM)/pitch,ctr=floor(row)+.5,xr=ctr*pitch;
  float prof=step(0.,xr)*exp(-max(0.,xr)*3.2)*smoothstep(3.6,2.2,xr);
  float light=prof*(.24+.76*smoothstep(.25,.72,grain(ai,ctr)))*(.15+.85*lt)*mask(ai);
  if(ctr>0.&&ctr<1.)light=max(light,(.34+.66*lt)*mask(ai)*.95);
  // Its surface shows near the rim only and sinks into the dark further in.
  if(xr<0.){float n=vn(vec2(ai*3.4+uSpin*.5,ctr*.085+9.))*.55+vn(vec2(ai*13.+uSpin*.8,ctr*.23))*.30+vn(vec2(ai*70.+uSpin*1.5,ctr*3.))*.15;light=exp(xr*.17)*(.07+.70*smoothstep(.36,.70,n))*(.12+.88*lt)*mask(ai);}
  float px=1./(uDegree*.112*uRatio),th=light*.80*min(1.3,uGain),e=abs(row-ctr)*2.;
  float ln=smoothstep(th+px*1.4,max(0.,th-px*1.4),e)*smoothstep(0.,px*2.2,th);
  c+=ln*(xr<0.?vec3(.60,.585,.56)+farL*1.6:vec3(.78,.765,.725))*(.16+.84*light);
  vec3 g=texture(uBow,uv).rgb;float gm=max(g.r,max(g.g,g.b));c+=g*(1.-exp(-gm*1.1))/max(gm,1e-4)*.86;
  c+=vec3(.62,.61,.58)*star(p)*outside*(1.-.8*uDawn)*smoothstep(.2,.8,uIntro);
  // Dawn comes from behind the rim and turns deep blue higher up.
  vec3 dw=vec3(0);if(uDawn>0.){float h=max(0.,ri-RIM);dw=mix(vec3(.400,.150,.048),vec3(.120,.052,.064),smoothstep(.3,5.5,h));dw=mix(dw,vec3(.0190,.0215,.0620),smoothstep(3.,11.,h));dw=mix(dw,vec3(.0050,.0085,.0290),smoothstep(9.,18.,h));
    dw*=(.42+.58*exp(-pow((ai+.22)/.42,2.)))*(.88+.24*vn(vec2(ai*5.+uTime*.01,h*.5)))*smoothstep(0.,1.,uDawn*1.8-h*.05);c+=dw*outside;}
  // Towards the bottom it all turns into the black of the next screen, so that nobody sees where this one ends.
  c=mix(c,vec3(.00018,.00018,.00022),smoothstep(.70,.98,p.y/uSize.y));
  // The window: light from behind comes through blurred, and the bow lights its edge.
  vec2 hw=uWindow.zw*.5,cc=uWindow.xy+hw,q=abs(p-cc)-hw+10.;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-10.;
  float in_=clamp(.5-sd*uRatio,0.,1.);
  if(sd<1.){vec2 n=normalize(max(q,0.)+1e-4)*sign(p-cc);if(max(q.x,q.y)<0.)n=vec2(0);
    vec3 glass=vec3(.0034,.0036,.0041)+mix(vec3(fy),farL,.6)*.24+nearL*.05+rimGlow(p)*vec3(.017,.0168,.0162);
    vec2 op=p+n*uDegree*.9;vec2 ou=vec2(op.x/uSize.x,1.-op.y/uSize.y);
    vec3 lit=texture(uFar,ou).rgb*5.2+texture(uNear,ou).rgb*1.6+rimGlow(op)*vec3(.95,.94,.90)+rimGlow(p)*vec3(.55,.54,.52);
    float rim=clamp(1.-abs(sd+.5)*uRatio*.9+.4,0.,1.),soft=exp(sd*.22)*step(sd,0.);
    glass+=dw*.10;glass+=lit*(soft*.055+exp(sd*.035)*step(sd,0.)*.020)+rim*(vec3(.013,.0132,.014)+lit+dw*.5);
    c=mix(c,glass,in_*uGlass);}
  c=pow(max(c,0.),vec3(1./2.2));c+=(h1(gl_FragCoord.xy*.731)+h1(gl_FragCoord.yx*.417+9.)-1.)/255.;o=vec4(c,1);}`;

export const BOW_UNIFORMS = [
  'uSize',
  'uDegree',
  'uCentreY',
  'uRatio',
  'uTime',
  'uIntro',
  'uFall',
  'uFallAll',
  'uGain',
  'uSpan',
  'uSelected',
  'uLit',
  'uRing',
] as const;

/**
 * The bow: one point per file. `aSeed` is random per file, `aPlace` is where it sits along the bow (by date), and
 * `aState` is 0 in the sky, .5 selected, 1 falling or coming back, 2 gone. Deleted files leave a gap.
 */
export const BOW_VERTEX = `#version 300 es
precision highp float;layout(location=0)in vec4 aSeed;layout(location=1)in float aPlace;layout(location=2)in float aState;
uniform vec2 uSize;uniform vec3 uRing;uniform float uDegree,uCentreY,uRatio,uTime,uIntro,uFall,uFallAll,uGain,uSpan,uSelected,uLit;out vec3 vC;out float vA;out vec2 vD;out vec2 vR;${COMMON}
const float LINES=27.,INNER=${float(BOW_INNER)},WIDTH=${float(BOW_WIDTH)};
void main(){float a=(aPlace-.5)*2.*uSpan,band=(floor(clamp(aSeed.x,0.,.9999)*LINES)+.5)/LINES,sn=min(1.,sun(a));
  // Light depends on the place in the bow only, never on which file is there.
  float st=vn(vec2(a*5.+uTime*.030,band*3.1))*.52+vn(vec2(a*11.+band*61.+uTime*.05,band*30.))*.36+vn(vec2(a*34.+band*31.+uTime*.08,band*60.))*.12;
  // The bow is bent a little, as a ribbon of silk is, and shines where it faces the light.
  float fold=.5+.5*sin(band*7.5+vn(vec2(a*2.3+uTime*.028,2.3))*11.+a*1.5);fold*=fold*fold;
  float prof=smoothstep(-.10,.14,band)*smoothstep(1.10,.84,band);
  // A second light on the right, or that half would stay dark.
  float L=prof*(.13+smoothstep(.28,.74,st))*(.60+1.05*fold)*(.15+.85*min(1.,sn+.34*exp(-pow((a-.46)/.20,2.))));
  // Engraved lines again: the brighter, the thicker.
  float r=INNER+band*WIDTH+(aSeed.z-.5)*(WIDTH/LINES)*(.10+.95*min(1.,L));
  float stray=step(.982,aSeed.w);r+=stray*sign(aSeed.z-.5)*pow(abs(aSeed.z-.5)*2.,3.)*2.6;
  // Intro: every point swings in from outside and stops on its line.
  float t=clamp((uIntro*3.1-(a/uSpan*.5+.5)*1.15-aSeed.y*.75)/.95,0.,1.),q=1.-pow(1.-t,2.6),a2=a-(1.-q)*(.75+.6*aSeed.z);
  vec2 p=vec2(uSize.x*.5,uCentreY)+vec2(sin(a2),-cos(a2))*r*(1.+(1.-q)*(.12+.45*aSeed.y))*uDegree;
  float f=max(max(0.,uFall-aSeed.y*.42)*step(.9,aState),max(0.,uFallAll-aSeed.y*.42-(a/uSpan*.5+.5)*.55)),e=sunk(f,aSeed.y);vec2 p0=p;p=fallp(p0,uRing,f,aSeed.y);
  L=mix(L,.40*(.2+.8*sn),stray)*(.85+.3*aSeed.w);
  float g=step(.9975,fract(aSeed.w*37.7))*pow(.5+.5*sin(uTime*.9+aSeed.y*80.),3.)*sn;L+=g*2.4*prof;
  // Selected files light up and the rest step back.
  L*=uGain*mix(1.,abs(aState-.5)<.1?uLit:.07,uSelected);
  float air=max(1.-step(1.,t),step(.001,f));L*=1.+air*.9;L+=air*.09;
  vA=L*smoothstep(0.,.12,t)*(1.-smoothstep(.88,1.,e));
  // Like a real bow, the brightest parts are close to white.
  vC=mix(spec(aSeed.x),vec3(.86,.83,.78),.02+mix(.30,.08,air)*smoothstep(.80,1.75,L)+.5*g);
  float px=1.+.3*(uDegree/22.-1.),lng=mix(6.4,1.,stray);lng=mix(lng,3.6+5.*e,air);
  float thin=(.52+.12*aSeed.w+.5*g)*px;lng=mix(lng,1.,step(.5,g));
  vD=f>.001?normalize(fallp(p0,uRing,f+.03,aSeed.y)-p+1e-4):vec2(cos(a2),sin(a2));vR=vec2(thin*lng,thin);
  gl_PointSize=(vR.x+.5)*2.*uRatio;vR/=vR.x+.5;
  gl_Position=vec4(p/uSize*vec2(2,-2)+vec2(-1,1),0,1);if(vA<.003||aState>1.5)gl_Position=vec4(2,2,2,1);}`;

export const BOW_FRAGMENT = `#version 300 es
precision highp float;in vec3 vC;in float vA;in vec2 vD,vR;out vec4 o;void main(){vec2 c=(gl_PointCoord-.5)*2.;vec2 e=vec2(dot(c,vD),dot(c,vec2(-vD.y,vD.x)))/vR;float k=exp(-dot(e,e)*1.5);if(k<.01)discard;o=vec4(vC*vA*k*.27,1);}`;

export const SHARD_UNIFORMS = [
  'uSize',
  'uCentre',
  'uRing',
  'uImplode',
  'uTime',
  'uRatio',
  'uWindow',
  'uBehind',
] as const;

/** A deleted part of the page, pixel by pixel. The window falls into its own centre; the rest into the planet. */
export const SHARD_VERTEX = `#version 300 es
precision highp float;layout(location=0)in vec3 aDot;layout(location=1)in vec4 aColor;uniform vec2 uSize,uCentre;uniform vec3 uRing;uniform float uTime,uRatio,uImplode;out vec4 vC;out vec2 vP;${COMMON}
void main(){vec2 at=aDot.xy,p;float h=h1(at*.137),k=h1(at.yx*.211+3.7),e,al;
  if(uImplode>.5){e=sunk(max(0.,uTime-h*.5-.45*(1.-length(at-uCentre)/length(uSize)*2.)),k);p=uCentre+(at-uCentre)*(1.-.38*e)+(vec2(h,k)-.5)*70.*e*e;al=1.-smoothstep(.05,.9,e);}
  else{float f=max(0.,uTime-h*.34-clamp((length(at-uRing.xy)-uRing.z)/420.,0.,1.)*.5);e=sunk(f,k);p=fallp(at,uRing,f,k);al=1.-smoothstep(.88,1.,e);}
  vP=p;vC=vec4(aColor.rgb*(1.+.35*e),aColor.a*al);
  gl_PointSize=aDot.z*uRatio*mix(1.,.75,smoothstep(0.,.5,e))+.35;gl_Position=vec4(p/uSize*vec2(2,-2)+vec2(-1,1),0,1);if(vC.a<.01)gl_Position=vec4(2,2,2,1);}`;

export const SHARD_FRAGMENT = `#version 300 es
precision highp float;in vec4 vC;in vec2 vP;uniform vec4 uWindow;uniform float uBehind;out vec4 o;
void main(){vec2 q=abs(vP-uWindow.xy-uWindow.zw*.5)-uWindow.zw*.5;if(uBehind>.5&&max(q.x,q.y)<0.)discard;o=vC;}`;
