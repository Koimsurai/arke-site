import { COMMON } from '@/home/shaders';

export const BACK_UNIFORMS = ['uSize', 'uRatio', 'uWindows', 'uFull', 'uFlow', 'uTime'] as const;

/**
 * Black space, a few stars, and the light the files throw on the edges of the two windows. The canvas begins a little
 * above its own screen; that part stays empty, for the files that come from there.
 */
export const BACK = `#version 300 es
precision highp float;uniform vec2 uSize,uFull,uFlow;uniform float uRatio,uTime;uniform vec4 uWindows[2];out vec4 o;${COMMON}
float star(vec2 p){vec2 g=p/40.,i=floor(g),f=fract(g);vec2 o=.2+.6*vec2(h1(i+3.1),h1(i+7.7))-f;return step(.72,h1(i))*exp(-dot(o,o)*1900.)*(.06+.94*pow(h1(i+1.3),5.));}
void main(){vec2 p=vec2(gl_FragCoord.x,uSize.y*uRatio-gl_FragCoord.y)/uRatio;
  if(p.y<0.){o=vec4(0);return;}
  vec3 c=vec3(.00018,.00018,.00022);float open=1.;
  for(int i=0;i<2;i++){vec4 w=uWindows[i];vec2 h=w.zw*.5,m=w.xy+h,q=abs(p-m)-h+10.;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-10.;
    float x=clamp((p.x-w.x)/w.z,0.,1.),top=smoothstep(w.y+w.w*.7,w.y-20.,p.y);vec3 hue=spec(x);
    // Falling files light the top edge; a full window glows all around.
    float lit=uFlow[i]*top*exp(-pow((x-.5)/.30,2.))+uFull[i]*.55;
    // Nothing of it reaches the first screen, or one would see where that ends.
    lit*=smoothstep(0.,uSize.y*.12,p.y);
    if(d>0.)c+=hue*lit*(.10*exp(-d*.055)+.05*exp(-d*.014));
    c+=(vec3(.018)+hue*lit*.9)*smoothstep(1.1,.0,abs(d));
    if(d<0.)c+=vec3(.0042,.0043,.0048)*smoothstep(0.,-1.,d);
    open*=smoothstep(0.,2.,d);}
  c+=vec3(.62,.61,.58)*star(p+vec2(13.,0.))*open*smoothstep(0.,uSize.y*.2,p.y)*smoothstep(uSize.y*.7,uSize.y*.45,p.y);
  c=pow(c/(1.+c*.35),vec3(1./2.2));o=vec4(c+(h1(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.,1);}`;

export const FILE_UNIFORMS = [
  'uSize',
  'uRatio',
  'uWindow',
  'uTank',
  'uStroke',
  'uSide',
  'uSpread',
  'uElapsed',
  'uDuration',
  'uRemoves',
  'uFlight',
  'uTime',
  'uBloom',
  'uLight',
  'uTexts',
  'uReach',
  'uRise',
  'uFade',
  'uLoop',
  'uHead',
] as const;

/**
 * One stroke for each file. All come down together from the first screen as one band of the bow's colours, part above
 * the title, and fall into their window, where they settle in layers behind the list. Deleting runs the same way
 * backwards.
 *
 * They come into view `uRise` above the screen, where the window of the first screen covers their beginning. Without
 * that window they come from further up and get brighter over a length of `uFade`, out of the dark of the planet.
 *
 * With `uLoop` the task has not begun: the files that will land first go round and round on the same way, at the same
 * speed, and can be seen as far as `uHead`. When the clock gets to 0 exactly these are in the air, each in its place,
 * so that nobody can see the task begin.
 */
export const FILE_VERTEX = `#version 300 es
precision highp float;layout(location=0) in vec4 aFile;
uniform vec4 uWindow,uTank;uniform vec2 uSize,uStroke;uniform float uRatio,uSide,uSpread,uElapsed,uDuration,uRemoves,uFlight,uTime,uBloom,uLight,uReach,uRise,uFade,uLoop,uHead;uniform vec4 uTexts[3];
out vec3 vColor;out vec2 vAt;${COMMON}
// Files dim as they pass behind the title and the clocks.
float behindText(vec2 p){float open=1.;for(int i=0;i<3;i++){vec4 w=uTexts[i];vec2 q=max(vec2(0.),max(w.xy-p,p-w.xy-w.zw));open*=mix(.10,1.,smoothstep(2.,34.,length(q)));}return open;}
// In the narrow windows on a phone the names have no room beside the falling files, so these step back there.
float overList(vec2 p){return mix(1.,.38,smoothstep(uTank.y-12.,uTank.y+14.,p.y)*step(uTank.z,300.));}
vec2 fall(float t){float u=aFile.x-.5,k=aFile.w,mid=uSize.x*.5,wx=uWindow.x+uWindow.z*.5;
  // The band sways a little, strand by strand.
  float lane=u+.05*(fract(k*37.)-.5)+.030*sin(t*9.+k*4.+uTime*.7+uSide)*(1.-t);
  vec2 a=vec2(mid+lane*uSize.x*.085,-60.-uRise),b=vec2(mid+uSide*uSize.x*.045+lane*uSize.x*.080,uSize.y*.115),
       c=vec2(wx-uSide*uWindow.z*.02+lane*uSpread*1.25,uSize.y*.03),d=vec2(wx+lane*uSpread,uTank.y);
  float s=min(1.,t/.80);s=s*(.72+.28*s);float r=1.-s;
  vec2 q=r*r*r*a+3.*r*r*s*b+3.*r*s*s*c+s*s*s*d;
  // Inside, a file drops onto the pile and runs along its surface to its own place, like water finding its level.
  vec2 home=uTank.xy+aFile.xy*uTank.zw;float e=clamp((t-.80)/.20,0.,1.);
  return mix(q,vec2(mix(d.x,home.x,smoothstep(.30,1.,e)),mix(d.y,home.y,pow(min(1.,e/.55),1.4))),step(.80,t));}
void main(){float turn=aFile.z*uDuration,t;
  // Deleted files leave at their own pace, or the first ones would rise as one straight edge.
  if(uRemoves>.5)t=1.-clamp((uElapsed-turn)/(uFlight*(.62+.76*fract(aFile.w*53.))),0.,1.);
  else if(uLoop>.5)t=turn<uFlight?fract((uElapsed-turn)/uFlight):0.;
  else t=clamp((uElapsed-turn+uFlight)/uFlight,0.,1.);
  vec2 at=fall(t),v=fall(min(1.,t+.01))-fall(max(0.,t-.01));
  float there=step(1.,t);
  vec2 along=there>.5||length(v)<1e-4?vec2(1.,0.):normalize(v);
  float grain=vn(vec2(aFile.x*7.+aFile.y*2.,aFile.y*13.))*.6+vn(vec2(aFile.x*40.,aFile.y*60.))*.4;
  vec3 hue=spec(.04+.92*aFile.x);vec3 pure=pow(hue/max(hue.r,max(hue.g,hue.b)),vec3(.62));
  // Settled files keep their colour but step back, so the list in front stays readable.
  float fresh=uRemoves>.5?0.:exp(-max(0.,uElapsed-turn)*2.2);
  vec3 rest=mix(pure,vec3(.8),.10)*(.05+.21*smoothstep(.25,.75,grain)+.30*fresh);
  vec3 moving=mix(pure,vec3(.92,.90,.86),.16)*(.20+.62*aFile.w*aFile.w+.25*step(.97,aFile.w))*uLight*behindText(at)*overList(at)
    *smoothstep(-uRise-1.,-uRise+uFade,at.y);
  // Strand by strand the head ends at another height, until it lands.
  float seen=1.;if(uLoop>.5){float end=mix(uHead*(.74+.26*vn(vec2(aFile.x*14.+uTime*.12,uTime*.2+uSide))),1.2,smoothstep(.85,1.,uHead));seen=smoothstep(end,end-.18,t);moving*=seen;}
  float speed=length(v)*50.;
  vec2 size=mix(vec2(clamp(speed*.017,2.2,26.),.34+.30*aFile.w),uStroke*vec2(1.12,.30+.62*grain),there);
  vec3 col=mix(moving,rest,there)*step(1e-5,t);
  if(uBloom>.5){size=size*vec2(1.5,1.)+vec2(5.,6.);col*=(1.-there)*.022;}
  float px=1./uRatio,thin=min(1.,size.y/px);size.y=max(size.y,px);col*=thin;
  vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vAt=corner*(size+px)/size;
  vec2 p=at+along*corner.x*(size.x+px)+vec2(-along.y,along.x)*corner.y*(size.y+px);
  vColor=col;gl_Position=t<=0.||seen<.004?vec4(2.,2.,0.,1.):vec4(p.x/uSize.x*2.-1.,1.-(p.y+uReach)/(uSize.y+uReach)*2.,0.,1.);}`;

export const FILE_FRAGMENT = `#version 300 es
precision highp float;uniform float uBloom;in vec3 vColor;in vec2 vAt;out vec4 o;
void main(){vec2 e=fwidth(vAt),a=smoothstep(1.+e*.7,1.-e*.7,abs(vAt));float r=length(vAt);
  vec3 c=vColor*(uBloom>.5?exp(-r*r*3.)*smoothstep(1.,.7,r):a.x*a.y);o=vec4(c,max(c.r,max(c.g,c.b)));}`;
