import { COMMON } from '@/home/shaders';

export const BACK_UNIFORMS = ['uSize', 'uRatio', 'uTime', 'uReach', 'uWindow', 'uNear', 'uFar'] as const;

/**
 * Black space, a few stars, the glow of the bow, and the glass of the window in front of it. The canvas starts
 * `uReach` pixels above its own screen; up there it only adds light to the screen before.
 */
export const BACK = `#version 300 es
precision highp float;uniform vec2 uSize;uniform float uRatio,uTime,uReach;uniform vec4 uWindow;uniform sampler2D uNear,uFar;out vec4 o;${COMMON}
vec3 tone(vec3 c){return pow(c/(1.+c*.35),vec3(1./2.2));}
float star(vec2 p){vec2 g=p/40.,i=floor(g),f=fract(g);vec2 o=.2+.6*vec2(h1(i+3.1),h1(i+7.7))-f;return step(.72,h1(i))*exp(-dot(o,o)*1900.)*(.06+.94*pow(h1(i+1.3),5.));}
vec2 uvOf(vec2 p){return vec2(p.x/uSize.x,1.-p.y/uSize.y);}
void main(){vec2 p=vec2(gl_FragCoord.x,uSize.y*uRatio-gl_FragCoord.y)/uRatio;
  vec3 near=texture(uNear,uvOf(p)).rgb,far=texture(uFar,uvOf(p)).rgb;
  vec2 h=uWindow.zw*.5,m=uWindow.xy+h,q=abs(p-m)-h+12.;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-12.;
  vec2 s=p-vec2(0.,uReach);float high=uSize.y-uReach;
  // It starts with the black that the second screen ends with.
  vec3 space=vec3(.0004,.0004,.0005)*mix(.44,1.,smoothstep(0.,300.,s.y)),c=space+near*.46+far*.26;
  c=mix(space,c,smoothstep(0.,220.,uSize.y-p.y));
  if(s.y<0.){c=(tone(c)-tone(space))*smoothstep(0.,60.,p.y);o=vec4(c,max(c.r,max(c.g,c.b)));return;}
  c+=vec3(.62,.61,.58)*star(s+vec2(29.,0.))*smoothstep(high*.95,high*.5,s.y)*exp(-dot(far,vec3(30.)));
  // The glass is almost opaque, but the bow behind it shows as a soft light, and stronger along the edge.
  vec3 glass=vec3(.0050,.0053,.0060)+far*.055;
  float rim=smoothstep(1.2,0.,abs(d+.4));
  vec3 edge=vec3(.014)+near*.75+far*.9;
  c=mix(c,glass+edge*exp(min(d,0.)*.20)*.06,smoothstep(.5,-.5,d))+edge*rim;
  o=vec4(tone(c)+(h1(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.,1);}`;

export const RIBBON_UNIFORMS = [
  'uSize',
  'uEye',
  'uFocus',
  'uTime',
  'uRatio',
  'uWindow',
  'uNames',
  'uState',
  'uLanes',
  'uAcross',
  'uPeriod',
  'uTravel',
  'uShare',
  'uAsked',
  'uMix',
  'uGlow',
] as const;

/** The ribbon hangs in space and sways a little, slowly, like something very large. */
export const RIBBON_VERTEX = `#version 300 es
precision highp float;layout(location=0) in vec3 aPoint;layout(location=1) in vec3 aHeading;layout(location=2) in vec3 aAcross;layout(location=3) in float aAlong;
uniform vec2 uSize,uEye;uniform float uFocus,uTime,uLanes;out vec2 vAt;out float vSlope;
void main(){float side=float(gl_VertexID&1),s=aAlong/uLanes;
  vec3 up=aAcross,out_=normalize(cross(aHeading,up));
  // Far away the waves are so close together that they would look like creases.
  float calm=1./(1.+s*s*.02),turn=calm*(.13*sin(s*.55+uTime*.23)+.07*sin(s*1.3+uTime*.41));
  vec3 across=up*cos(turn)+out_*sin(turn);
  vec3 p=aPoint+up*calm*(.030*sin(s*.8+uTime*.31)+.012*sin(s*2.1+uTime*.5))+across*(side-.5);
  vAt=vec2(aAlong,side);vSlope=turn;
  vec2 at=vec2(uEye.x+uFocus*p.x/p.z,uEye.y-uFocus*p.y/p.z);
  gl_Position=vec4((at/uSize*2.-1.)*vec2(1.,-1.)*p.z,0.,p.z);}`;

/**
 * Lines of file names in the colours of the bow, all on their way to the visitor. Up close they can be read; far
 * away each lane becomes a line of light. With a query, the names it found stay bright and the others step back.
 */
export const RIBBON_FRAGMENT = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 vAt;in float vSlope;out vec4 o;
uniform sampler2D uNames,uState;uniform vec4 uWindow;uniform vec2 uSize;uniform float uTime,uRatio,uLanes,uAcross,uPeriod,uAsked,uMix,uGlow;uniform float uTravel[28];uniform vec2 uShare[28];${COMMON}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uSize.y*uRatio-gl_FragCoord.y)/uRatio,w=abs(p-uWindow.xy-uWindow.zw*.5)-uWindow.zw*.5;
  if(uGlow<.5&&max(w.x,w.y)<-.5)discard;
  // Red is on top, as in the sky, which puts it on the left where the ribbon comes down, as on the second screen.
  float row=clamp(vAt.y,0.,.99999)*uLanes,f=fract(row),lane=uLanes-1.-floor(row),each=uLanes/7.,kind=floor(lane/each),line=kind*4.+lane-kind*each;
  vec2 dx=vec2(dFdx(vAt.x)/uPeriod,-dFdx(vAt.y)*uLanes/uAcross),dy=vec2(dFdy(vAt.x)/uPeriod,-dFdy(vAt.y)*uLanes/uAcross);
  float u=vAt.x/uPeriod+uTravel[int(line)];
  float ink=textureGrad(uNames,vec2(u,(line+1.-f)/uAcross),dx,dy).r;
  // Where many names share a pixel, their lane shines as much as there are names found in it.
  float crowd=max(abs(dx.x),abs(dy.x))*uPeriod;
  vec2 state=mix(textureGrad(uState,vec2(u,(line+.5)/uAcross),vec2(0.),vec2(0.)).rg,uShare[int(line)],smoothstep(.6,3.,crowd));
  float tall=1./max(1e-5,length(vec2(dFdx(vAt.y),dFdy(vAt.y)))*uLanes)/uRatio;
  // Too small to read, a lane is drawn as an engraved line instead, as thick as it is bright.
  float place=fract(u)*uPeriod,grain=vn(vec2(place*.09,line*3.1))*.55+vn(vec2(place*.32+line*7.,line*9.))*.45;
  // Finer than a pixel it would only flicker.
  grain=mix(grain,.5,smoothstep(.35,1.4,max(length(dx),length(dy))*uPeriod*.32));
  // Up close light passes over the names; far away it breaks up into streaks like those on the second screen.
  float light=vn(vec2(vAt.x*.035+uTime*.22+line*.05,line*.21+3.)),streak=vn(vec2(place*.06+line*11.,line*5.3));
  float wave=smoothstep(.22,.80,mix(streak,light,smoothstep(1.8,4.5,tall))*.65+grain*.35);
  float far=1.-smoothstep(4.,9.,tall),thick=.16+.62*wave,e=.75/max(tall*uRatio,.01);
  float engraved=mix(thick,smoothstep(thick+e,thick-e,abs(f-.5)*2.),smoothstep(2.,3.6,tall*uRatio))*(.30+.70*wave);
  float a=mix(ink*(.42+.80*wave),engraved*.62,far);
  float lit=mix(state.r,state.g,uMix);
  vec3 hue=spec(1.-row/uLanes),pure=pow(hue/max(hue.r,max(hue.g,hue.b)),vec3(.82));
  vec3 calm=mix(pure,vec3(.92,.90,.86),.10)*.78;
  // Together these are about as bright as the names without a query, so a search does not light up the page.
  vec3 dark=mix(pure,vec3(.80,.79,.76),.35)*.24;
  vec3 shine=mix(pure,vec3(1.,.98,.94),.26)*1.04;
  vec3 c=mix(calm,mix(dark,shine,lit),uAsked)*a;
  if(uGlow>.5)c=mix(calm*a*.8,mix(dark*a*.8,shine*(a*1.25+.03)*(1.-.3*far),lit),uAsked);
  // The ribbon itself: just enough to tell that the names are on something, brighter where it turns to the light.
  c+=hue*(.012+.05*max(0.,vSlope))*mix(1.,.45,uAsked)*(.6+.8*wave);
  float edge=min(vAt.y,1.-vAt.y),soft=fwidth(vAt.y);
  // It is gone where the next screen begins, or its names would be cut off there in a straight line.
  c*=smoothstep(0.,soft*1.5+.004,edge)*smoothstep(0.,220.,uSize.y-p.y);o=vec4(c,max(c.r,max(c.g,c.b)));}`;
