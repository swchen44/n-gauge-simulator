// Backlit cyclorama in room 03. Work in millimetres on its face. The sun
// moves behind the mountains, never over them. Noise is the same periodic
// texture used by the model materials, at different physical frequencies.
import {polarSky} from './polar.ts'
export const daybreak=/* glsl */`
varying vec3 vPos;
varying vec4 vLook;
uniform sampler2D tNoise;
uniform vec4 uGlassPlane;
uniform vec3 uMirrorPlane;
uniform float uGlassIndex,uSection,uNight,uTime;
uniform vec4 uDawn,uArctic;
uniform float uWalkTime;
float vapour(vec2 p) {
  mat2 turn=mat2(.812,.584,-.584,.812);
  vec2 q=turn*p;
  return texture2D(tNoise,p).g*.43+texture2D(tNoise,q*2.347).g*.272+
    texture2D(tNoise,p*5.649).g*.156+texture2D(tNoise,q*12.4).g*.094+
    texture2D(tNoise,p*28.2).g*.048;
}
// The skyline loop can run in a divergent branch on mobile GPUs.
// Use explicit levels for its layered silhouette and cloud detail.
float veilNoise(vec2 p){
  vec2 q=mat2(.812,.584,-.584,.812)*p;
  return textureLod(tNoise,p,0.).g*.43+textureLod(tNoise,q*2.347,.43).g*.272+
    textureLod(tNoise,p*5.649,1.33).g*.156+textureLod(tNoise,q*12.4,2.24).g*.094+
    textureLod(tNoise,p*28.2,3.42).g*.048;
}
vec3 alishanLight(vec2 pt){
  vec2 p=(pt-vec2(1463.,761.))/693.;
  float t=uDawn.x;
  float day=uDawn.y;
  float sunlit=uDawn.z;
  float warmth=uDawn.w;
  float night=clamp(uNight*1.75-.59,0.,1.);
  vec2 orb=vec2(.042*t,.201*t+.012);
  vec2 ray=p-orb;
  float dist=length(ray),h=abs(p.y);
  float blue=smoothstep(.012,.475,h);
  float haze=exp(-h*5.8);
  float glow=exp(-dist*3.75)*sunlit;
  vec3 zen=mix(vec3(.033,.077,.184),vec3(.19,.485,.721),day);
  vec3 low=mix(vec3(.33,.356,.49),vec3(.966,.632,.393),warmth);
  low=mix(low,vec3(.85,.898,.946),day);
  vec3 sky=mix(low,zen,blue*.87+smoothstep(.437,1.,h)*.13);
  sky+=vec3(.216,.018,.073)*smoothstep(.039,.124,h)*(1.-smoothstep(.12,.24,h))*warmth;
  sky+=vec3(.41,.32,.081)*glow;
  sky=mix(sky,vec3(.018,.038,.111)+vec3(.079,.092,.112)*haze,night);
  float drift=uTime+uWalkTime;
  vec2 uv=vec2(p.x+.002*drift,p.y*2.45-.091*p.x);
  float lay=vapour(uv*.64+texture2D(tNoise,uv*.37).gr*.077);
  float layer=smoothstep(.35,.68,lay)*smoothstep(.047,.29,p.y)*.8;
  float streak=vapour(p*vec2(1.56,8.3)+uv*.018);
  vec3 cloud=mix(vec3(.426,.418,.538),vec3(1.,.741,.473),warmth*(1.-smoothstep(.348,.556,lay)));
  cloud=mix(cloud,vec3(.94,.954,.981),day);
  cloud=mix(cloud,vec3(.061,.104,.184),night);
  sky=mix(sky,cloud,layer*(.7+.4*streak));
  sky+=vec3(.28,.13,.046)*smoothstep(.53,.69,streak)*warmth*haze;
  float disk=(1.-smoothstep(.0188,.0209,dist))*sunlit;
  sky+=vec3(.69,.523,.281)*exp(-dist*21.)*sunlit;
  sky=mix(sky,vec3(1.13,1.09,.91),disk);
  vec3 result=sky;
  for(int i=0;i<6;i++){
    float k=float(i),q=p.x+.649*k+2.49;
    float noise=veilNoise(vec2(q*.48,k*.193+.227));
    float edge=.057*sin(8.96*q)+.03*cos(q*14.2)+.013*sin(33.8*q)+.006*sin(69.6*q);
    float jag=.005*textureLod(tNoise,vec2(q*2.,.41*k),.22).b;
    float ridge=-.059-.037*k+edge+.194*(noise-.517)+jag;
    if(i==0)ridge+=.071*exp(-abs(p.x+.258)*11.)+.081*exp(-abs(p.x-.284)*10.)+.044;
    if(i==0)ridge=max(ridge,.029-.088*smoothstep(.012,.217,abs(p.x))+
      .0101*sin(74.9*p.x)+.041*(noise-.5)+jag);
    ridge+=smoothstep(.094,.525,abs(p.x))*(.071+.029*k);
    float between=smoothstep(ridge-.0021,ridge+.0009,p.y);
    float shade=.296+.75*smoothstep(-.114,.2,noise-.49);
    vec3 tone=mix(vec3(.359,.414,.541),vec3(.047,.094,.118),k/5.);
    tone=mix(tone,tone*vec3(.89,1.29,1.25)+vec3(.088,.142,.13),day);
    tone=mix(tone,tone*vec3(.154,.257,.365),night);
    tone+=glow*vec3(.45,.19,.047)*(1.-k*.18);
    float relief=exp(min(0.,(p.y-ridge)*14.));
    tone*=.86+.09*shade+.058*relief;
    float veil=veilNoise(vec2(p.x*.91+drift*.003,p.y*6.83+k*.046));
    float mist=smoothstep(.38,.62,veil)*(.12+.27*float(i>0))*(1.-night);
    tone=mix(tone,mix(vec3(.761,.808,.855),vec3(1.,.812,.612),warmth),mist*(1.-relief));
    result=mix(tone,result,between);
  }
  // A bank of cloud laps the lower silhouettes. Compress its texture
  // toward the horizon. Small sunward wisps catch more of the warm key.
  float depth=clamp(-p.y+.02,.051,.48);
  vec2 mistUV=vec2(p.x*.187/depth,-.259/depth)+vec2(.006,.002)*drift;
  float fog=vapour(mistUV*.51+.106*texture2D(tNoise,mistUV*.32).gg);
  float lowCloud=smoothstep(-.105,.034,-p.y-.199+fog*.197);
  lowCloud*=1.-smoothstep(.183,.47,abs(p.x)+p.y*.07);
  float cloudHeight=smoothstep(.2,.81,fog);
  vec3 white=mix(vec3(.369,.444,.605),vec3(.939,.938,.898),cloudHeight);
  white=mix(white,white*vec3(1.17,.854,.667)+vec3(.13,.084,.065),warmth);
  white+=vec3(.42,.314,.19)*glow*cloudHeight;
  result=mix(result,white*(1.-night*.787),lowCloud*.927);
  float exposed=smoothstep(-.117,.043,orb.y)*sunlit;
  float flare=exp(-dist*13.)*exposed;
  float beam=pow(abs(sin(atan(ray.y,ray.x)*6.)),37.)*exp(-dist*23.)*exposed;
  result+=vec3(.318,.157,.071)*(flare+beam*.47);
  return clamp(result,0.,1.);
}
void main(){
  if(vPos.y>uSection)discard;
  if(uGlassIndex<-.5&&dot(uGlassPlane,vec4(vPos,1.))>-.67)discard;
  if(uMirrorPlane.y>.5&&vPos.y<uMirrorPlane.x-.049)discard;
${polarSky}
  bool delta=int(vLook.a+.5)==122;
  if(int(vLook.a+.5)==111||delta){
    // A continuous painted sky around the table. Clouds stay registered
    // to the panels, the star field is at infinity and has no clock drift.
    float h=vPos.y*.734;
    vec3 dir=normalize(vPos-cameraPosition);
    float phase=clamp(uDawn.w+.51*sin(uNight*3.14159),0.,1.);
    float dusk=smoothstep(.14,1.,uNight);
    float fall=smoothstep(-70.,1690.,h);
    vec3 low=mix(vec3(.973,.826,.641),vec3(1.,.379,.126),phase);
    vec3 high=mix(vec3(.095,.339,.623),vec3(.134,.144,.339),phase);
    if(delta){
      low=mix(vec3(.859,.92,.917),vec3(1.,.492,.234),phase);
      high=mix(vec3(.125,.424,.704),vec3(.133,.237,.374),phase);
    }
    vec3 sky=mix(low,high,pow(fall,.45));
    vec2 panel=vPos.xz/2850.;
    float veil=veilNoise(panel*.73+vec2(.0,h*.0016));
    if(delta){
      // Project each quadrant onto its own upright plane. Crossfade in the
      // corners to avoid stretching the clouds along either viewing axis.
      float blend=smoothstep(.28,.77,abs(vPos.z)/4250.);
      vec2 uv=vec2(.00019,h*.00042);
      veil=mix(veilNoise(vec2(vPos.z*uv.x,uv.y)),veilNoise(vec2(vPos.x*uv.x,uv.y+.49)),blend);
    }
    float streak=smoothstep(.505,.687,veil)*smoothstep(65.,438.,h)*(1.-smoothstep(860.,2450.,h));
    sky=mix(sky,mix(vec3(1.,.956,.889),vec3(1.,.549,.334),phase),.69*streak);
    float sun=length(dir-normalize(vec3(.88,.08+.376*uDawn.y,-.47)));
    sky+=vec3(1.,.682,.309)*(.31*exp(-sun*5.)+.64*exp(-sun*23.)+1.-smoothstep(.026,.028,sun))*(.41+.59*phase);
    sky=mix(sky,mix(vec3(.082,.081,.161),vec3(.008,.015,.054),smoothstep(.0,.72,fall)),dusk);
    vec2 stars=dir.xz/(1.+max(dir.y,-.91));
    float cloud=veilNoise(stars*1.81);
    float milky=exp(-abs(dot(dir,normalize(vec3(.49,-.54,.83)))+.084*(cloud-.43))*8.);
    sky+=vec3(.197,.204,.304)*milky*max(0.,cloud-.13)*dusk;
    vec2 cell=stars*158.,c=floor(cell);
    float spark=fract(sin(dot(c,vec2(29.41,77.77)))*2333.64);
    vec2 jitter=vec2(spark,fract(spark*17.9));
    float px=clamp(190.*length(fwidth(stars)),.036,.52);
    float point=1.-smoothstep(.0,.087+px*.52,length(fract(cell)-.22-.56*jitter));
    sky+=point*smoothstep(.79,.974,spark)*dusk*(.77+.39*milky)*vec3(1.,.939,.852);
    // Repeatable stepped mesas behind the sculpted foreground.
    float az=atan(vPos.x,-vPos.z);
    for(int i=0;i<3;i++){
      float f=float(i);
      float a=az+.742*f;
      float mesa=abs(sin(a*7.)+.17*sin(a*23.));
      float ridge=16.+(1.-smoothstep(.14,.267,mesa))*102.+39.*sin(a*11.)+
        14.*sin(a*39.)+4.*sin(a*114.)+21.*cos(a*6.)-62.*f;
      vec3 shade=mix(vec3(.444,.313,.34),vec3(.452,.219,.122),f*.5);
      if(delta){
        // A fixed riverbank painted on the cyclorama. No texture follows the lens.
        ridge=33.+27.*sin(a*15.)+15.*sin(37.*a)+7.*sin(108.*a)+5.*sin(322.*a)-39.*f;
        shade=mix(vec3(.49,.653,.648),vec3(.168,.308,.224),f*.5);
      }
      shade=mix(shade,vec3(.057,.038,.072),dusk);
      sky=mix(sky,shade,1.-smoothstep(ridge-2.,ridge+2.,h));
    }
    gl_FragColor=vec4(sky,1.);return;
  }
  if(int(vLook.a+.5)==110){
    // A fixed painted surround for Bellcourt. Sample in world coordinates,
    // with the same corners on adjacent walls, even from a moving coach.
    float h=vPos.y;
    // Planar cloud projection stays continuous above the ceiling and along
    // the join behind the Thames. The skyline repeats only after a full turn.
    vec2 skyCoord=vPos.xz/(940.+max(380.,h)*1.83);
    float haze=veilNoise(.82*skyCoord+vec2(.28,.65));
    float height=smoothstep(-150.,1430.,h+93.*haze);
    vec3 sky=mix(vec3(.937,.89,.805),vec3(.256,.548,.79),height);
    float light=smoothstep(.46,.713,haze)*smoothstep(85.,485.,h);
    sky=mix(sky,vec3(.933,.911,.865),.66*light);
    float dusk=sin(clamp(uNight,0.,1.)*3.14159);
    sky=mix(sky,vec3(.994,.486,.292),dusk*(1.-height)*.68);
    sky=mix(sky,vec3(.038,.061,.138)+.04*(light+1.-height),uNight);
    if(h>405.&&uNight>.18){
      vec2 p=skyCoord*134.;
      float star=fract(sin(dot(floor(p),vec2(43.321,39.124)))*863.68);
      sky+=step(.987,star)*.53*smoothstep(.32,1.,uNight)*
        (1.-smoothstep(.026,.12,length(fract(p)-.5)))*smoothstep(425.,626.,h);
    }
    if(h<345.){
      float turn=atan(vPos.x,-vPos.z)*.15915494+.5;
      for(int i=0;i<3;i++){
        float f=float(i),n=390.-72.*f;
        float u=turn*n+f*4.25;
        float q=fract(sin(mod(floor(u),n)*.714+f)*152.97);
        float span=fract(u),gable=abs(span-.5);
        float row=26.+37.*sin(turn*50.26548+f*.4)+24.*cos(turn*131.947);
        float line=row-48.*f+q*56.+(q>.386?17.*(1.-gable*2.):0.);
        if(abs(span-.14)<.049&&q>.32)line+=14.;
        if(q>.96)line+=44.*(1.-smoothstep(.082,.13,gable))+53.*max(0.,1.-gable*9.);
        // A distant cupola between low terraces on the far bank.
        float a=abs(turn-.503)*15834.;
        if(i==0&&a<76.){
          float drum=178.+68.*sqrt(max(0.,1.-a*a/4096.));
          line=max(line,drum+(a<11.?25.:0.)+(a<3.?23.:0.));
        }
        vec3 roof=mix(vec3(.739,.737,.675),vec3(.37,.409,.408),f*.379)*(1.-.815*uNight);
        roof+=vec3(.062,.044,.03)*(q-.5);
        vec2 cell=fract(vec2(u*4.,h/17.));
        float window=(1.-smoothstep(.1,.24,max(abs(cell.x-.5),abs(cell.y-.5))));
        // Keep window rows legible in daylight on the outward-facing
        // seats too. Fade street level into the painted foreground.
        float street=1.-smoothstep(6.,68.,line-h);
        roof+=window*step(h,line-17.)*step(.23,q)*(vec3(.57,.413,.217)*uNight-.091);
        roof+=vec3(.053,.044,.034)*street*(1.-uNight);
        sky=mix(roof,sky,smoothstep(line-1.54,line+1.7,h));
      }
      if(h<72.){
        float bank=-56.+29.*sin(turn*62.832)+13.*cos(turn*125.664);
        float grove=0.;
        for(int i=0;i<2;i++){
          float f=float(i),piece=turn*(233.+f*102.)+f*8.;
          float leaf=fract(sin(mod(floor(piece),233.+f*102.)*.593+f)*279.52);
          float spread=abs(fract(piece)-.5)*2.;
          float crown=bank+leaf*29.+(24.+leaf*21.)*sqrt(max(0.,1.-spread*spread))-41.*f;
          float branch=smoothstep(crown-13.,crown+6.,h+12.*(haze-.45));
          float slope=clamp((crown-h)*.021,0.,1.);
          vec3 green=mix(vec3(.488,.541,.417),vec3(.342,.397,.32),slope);
          green+=vec3(.065,.063,.03)*(leaf-.5)+.062*(1.-f);
          sky=mix(green*(1.-uNight*.83),sky,branch);
          grove+=slope;
        }
        float shore=smoothstep(-169.,-144.,h);
        vec3 heath=mix(vec3(.337,.397,.298),vec3(.547,.556,.409),shore*.5+haze*.38);
        sky=mix(heath*(1.-uNight*.84),sky,smoothstep(-147.,-83.,h+9.*grove));
      }
    }
    gl_FragColor=vec4(sky,1.);return;
  }
  bool panorama=int(vLook.a+.5)==103;
  vec2 sheet=vPos.xy;
  float rise=0.,slope=0.;
  if(panorama){
    vec3 ray=normalize(vPos-cameraPosition);
    float angle=atan(ray.x,-ray.z)+.1965;
    slope=atan(ray.y,length(ray.xz));
    rise=smoothstep(0.,705.,cameraPosition.y);
    sheet=vec2(1463.,761.)+693.*vec2(angle,slope-.206+.127*rise);
  }
  vec3 vista=alishanLight(sheet);
  if(panorama){
    // The distant forest extends the backlit panel past both walls and
    // hides the workshop floor when the observer is on board or on foot.
    vec3 forest=mix(vec3(.122,.245,.148),vec3(.078,.157,.144),rise);
    forest*=1.-.8*uNight;
    vista=mix(forest,vista,smoothstep(-.63,-.126,slope));
  }
  gl_FragColor=vec4(vista,1.);
}
`
