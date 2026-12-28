// Backlit cyclorama in room 03. Work in millimetres on its face. The sun
// moves behind the mountains, never over them. Noise is the same periodic
// texture used by the model materials, at different physical frequencies.
export const daybreak=/* glsl */`
varying vec3 vPos;
varying vec4 vLook;
uniform sampler2D tNoise;
uniform vec4 uGlassPlane;
uniform vec3 uMirrorPlane;
uniform float uGlassIndex,uSection,uNight,uTime;
uniform vec4 uDawn;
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
