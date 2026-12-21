export const vertex = /* glsl */`
uniform float uHeight,uSolo;
attribute vec4 iLook;
attribute vec2 iTag;
varying vec4 vLook;
varying vec2 vTag,vUv;
varying vec3 vPos,vN,vLocal;
varying vec4 vX,vY,vZ;
void main(){
  // Keep the original object, including each of its instanced fittings.
  // All vertices of a face share the same installation identifier.
  if(uSolo>.5 && abs(iTag.x-uSolo)>.5){
    gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
  mat4 model=modelMatrix;
  #ifdef USE_INSTANCING
    model=model*instanceMatrix;
  #endif
  vec4 world=model*vec4(position,1.);
  mat3 basis=mat3(model);
  vN=normalize(basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
  vX=vec4(normalize(basis[0]),length(basis[0]));
  vY=vec4(normalize(basis[1]),length(basis[1]));
  vZ=vec4(normalize(basis[2]),length(basis[2]));
  vTag=iTag;vLook=vec4(iLook.rgb/255.,iLook.w);vUv=uv;vLocal=position;
  vPos=world.xyz;
  if(iLook.w==42. && projectionMatrix[3][3]==0.){
    // Preserve the fractional coverage of stretched wire down to one pixel.
    float mmPerPx=max(.001,-2.*(viewMatrix*world).z/(uHeight*projectionMatrix[1][1]));
    float visible=max(vX.w,1.27*mmPerPx);
    vTag.y=clamp(vX.w/visible,.045,1.);
    world.xyz+=(visible-vX.w)*(vX.xyz*position.x+vZ.xyz*position.z);
  }
  gl_Position=projectionMatrix*viewMatrix*world;
}
`

const varyings=/* glsl */`
varying vec4 vLook;
varying vec2 vTag,vUv;
varying vec3 vPos,vN,vLocal;
varying vec4 vX,vY,vZ;
uniform sampler2D tLeaves,tPine;
uniform float uSection;
float sat(float x){return clamp(x,0.,1.);}
vec4 mask(int m){
  vec4 l=vec4(1.);
  if(m==17)l=vUv.x<0.?vec4(.35,.35,.35,1.):texture2D(tLeaves,vUv,-.39);
  if(m==18)l=texture2D(tPine,vUv);
  return l;
}
`
export const shadow = varyings+/* glsl */`
void main(){
  if(vPos.y>uSection)discard;
  int m=int(vLook.w+.5);
  if(m==24||m==5||m==34||m==32||m==21||m==36)discard;
  if(mask(m).a<.395)discard;
  gl_FragColor=vec4(1.);
}
`
export const picking = varyings+/* glsl */`
uniform float uInside,uMeasure;
void main(){
  if(vPos.y>uSection)discard;
  int m=int(vLook.w+.5);
  if(m==24||m==32)discard;
  if(uInside>.5&&(m==5||m==36)&&length(vPos-cameraPosition)<22.)discard;
  if(mask(m).a<.395)discard;
  float i=uMeasure>.5?floor(max(.0,-(viewMatrix*vec4(vPos,1.)).z)*256.+.5):floor(vTag.x+.5);
  gl_FragColor=vec4(mod(i,256.),mod(floor(i/256.),256.),floor(i/65536.),255.)/255.;
}
`
const trackOcclusion=/* glsl */`
// An analytic soft contact approximation. The sleepers, fastenings and rail
// webs receive occlusion from the underside even when it is off camera.
// The planes at the wheelsets and at the sill have different penumbrae.
float trackAO(vec3 p){
  float ao=1.;
  for(int i=0;i<36;i++){
    if(i>=uCars)break;
    vec4 vehicle=uUnder[2*i];
    vec3 v=p-vehicle.xyz;
    if(abs(v.y)>9. || abs(v.x)>91. || abs(v.z)>91.)continue;
    vec3 axis=uUnder[2*i+1].xyz;
    vec2 d=abs(vec2(dot(v.xz,axis.xy),dot(v.zx,axis.xy*vec2(1.,-1.))));
    float ends=1.-smoothstep(vehicle.w-8.,vehicle.w+7.,d.x);
    float body=(1.-smoothstep(3.8,18.6,d.y))*ends;
    float wheel=(1.-smoothstep(5.6,12.,d.y))*(1.-smoothstep(7.,16.,abs(d.x-axis.z)));
    ao*=max(.107,(1.-body*.72)*(1.-wheel*.63));
  }
  return ao;
}
`
export const fragment = varyings+/* glsl */`
precision highp sampler2DShadow;
uniform sampler2D tNoise,tAtlas,tRiver,tFlock;
uniform mat4 uReflectedVP,uGlassVP;
uniform sampler2D tCabin;
uniform vec4 uGlassPlane;
uniform float uGlassIndex,uDarkBore;
uniform vec3 uMirrorPlane;
uniform sampler2DShadow tNear,tFar;
uniform sampler2D tSelected;
uniform mat4 uNear,uFar;
uniform vec3 uSun;
uniform vec3 uSunColor,uSky,uRoomLight,uCeiling;
uniform float uUnlit;
uniform float uLamp,uBudget,uStatic;
uniform float uSelected,uTime,uNight,uDetail,uRange,uGlobal,uFill,uDirect,uInside,uExposure,uSolo;
uniform vec4 uBounds;
uniform vec4 uLights[24];
uniform int uCount,uCars;
uniform vec4 uUnder[72];
uniform vec4 uCabin[10],uTrainLights[6];
uniform int uBeams;
${trackOcclusion}
uniform int uSurroundings;
uniform sampler2D tSurroundings;
uniform vec4 uMirror[16];
vec3 localReflection(vec3 room,vec3 p,vec3 r,float rough){
  float best=10000.;
  vec4 result=vec4(0.);
  for(int i=0;i<8;i++){
    if(i>=uSurroundings)break;
    vec4 origin=uMirror[2*i],side=uMirror[2*i+1];
    vec3 n=vec3(-side.y,0.,side.x);
    float reach=dot(p-origin.xyz,n),facing=-dot(r,n);
    if(reach<.09||reach>side.w+21.||facing<.043)continue;
    float t=reach/facing;
    if(t>best || t>216.)continue;
    vec3 hit=p-origin.xyz+t*r;
    vec2 st=vec2(dot(hit.xz,side.xy)/origin.w,hit.y/side.z);
    if(any(greaterThanEqual(abs(st),vec2(.499,.485))))continue;
    vec2 uv=vec2(st.x+.5,(float(i)+.5+st.y)/8.);
    vec4 pixel=textureLod(tSurroundings,uv,clamp(.12+3.5*rough+.43*log2(t*.053),0.,2.72));
    float feather=1.-smoothstep(.399,.481,abs(st.y));
    pixel.a*=feather*(1.-smoothstep(.43,.49,abs(st.x)))*(1.-smoothstep(132.,216.,t));
    if(pixel.a>.03){result=pixel;best=t;}
  }
  vec3 light=result.rgb*result.rgb;
  light=light*(1.-.83*uNight)+vec3(.96,.54,.18)*uLamp*smoothstep(.70,.91,light.g);
  return mix(room,light*1.54,result.a*.94);
}
float readMap(highp sampler2DShadow map,vec3 p,float spread,float softness){
  float result=0.;
  if(uBudget>1.5)result=textureLod(map,p,0.);
  else if(uBudget>.5){
    vec3 d=vec3(spread*.41,spread*.29,-softness*.61);
    result=.25*(textureLod(map,p+d,0.)+textureLod(map,p+vec3(-d.xy,d.z),0.)+
      textureLod(map,p+vec3(-d.y,d.x,d.z),0.)+textureLod(map,p+vec3(d.y,-d.x,d.z),0.));
  }else{
  // Segmented Poisson footprint. Filtering is locked to the light's texel
  // grid so a wire doesn't sparkle as the viewer or the carriage moves.
  float s=0.;
  vec2 dx=vec2(spread,0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.2041241,p.z-softness*0.2041241),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.3535534,p.z-softness*0.3535534),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.4564355,p.z-softness*0.4564355),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.5400617,p.z-softness*0.5400617),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.6123724,p.z-softness*0.6123724),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.6770032,p.z-softness*0.6770032),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.7359801,p.z-softness*0.7359801),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.7905694,p.z-softness*0.7905694),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.8416254,p.z-softness*0.8416254),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.8897565,p.z-softness*0.8897565),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.9354143,p.z-softness*0.9354143),0.);
  dx=mat2(-.73737,.67549,-.67549,-.73737)*dx;
  s+=textureLod(map,vec3(p.xy+dx*0.9789450,p.z-softness*0.9789450),0.);
    result=s/12.;
  }
  return result;
}
float visibility(vec3 w,vec3 n,float cosine){
  vec3 p=(uNear*vec4(w+n*.42+uSun*.35,1.)).xyz*.5+.5;
  float d=max(abs(p.x-.5),abs(p.y-.5));
  float value=0.;
  if(d<.499 && uGlobal<.5){
    float r=(uDetail>.5?3.65:.65)/uRange;
    value=readMap(tNear,p,r,(1.-cosine)*.00027);

  }
  vec3 g=(uFar*vec4(w+n*1.36+uSun*1.05,1.)).xyz*.5+.5;
  float approx=1.;
  if((d>=.433 || uGlobal>.5) && max(abs(g.x-.5),abs(g.y-.5))<.499)
    approx=readMap(tFar,g,.00069,.00039*(1.-cosine));
  return uGlobal>.5?approx:mix(value,approx,smoothstep(.433,.499,d));
}
vec2 coords(vec3 p,vec3 n){
  vec3 f=abs(n);
  return f.y>max(f.x,f.z)?p.xz:f.x>f.z?p.zy:p.xy;
}
float square(float x){return x*x;}
// A broad luminous ceiling, two long softboxes and a higher bank of windows.
// All distances are in model-room millimetres. No repeated ceiling grid.
vec3 roomReflection(vec3 p,vec3 r,float rough){
  float sky=smoothstep(-.12,.55,r.y);
  vec3 color=mix(vec3(.079,.076,.054),vec3(.243,.251,.271),sky);
  float strip=1.-smoothstep(.014,.046+rough*.07,abs(r.y-.117+.036*r.x));
  float glow=exp(-abs(r.y-.22)*4.);
  vec2 ceiling=p.xz+r.xz*(1690.-p.y)/max(.15,r.y);
  float feather=42.+470.*rough;
  vec2 a=abs(ceiling-vec2(-775.,-330.));
  float soft=(1.-smoothstep(1840.-feather,1840.+feather,a.x))*(1.-smoothstep(295.-feather,295.+feather,a.y));
  vec2 b=abs(ceiling-vec2(390.,1210.));
  soft+=.63*(1.-smoothstep(1600.-feather,1600.+feather,b.x))*(1.-smoothstep(155.-feather,155.+feather,b.y));
  color+=vec3(1.,.975,.922)*soft*smoothstep(.14,.56,r.y)*(.99-.29*rough);
  color+=vec3(.83,.89,1.)*(.123*glow+(.21-.16*rough)*strip);
  float panel=1.-smoothstep(.008,.025+rough*.057,abs(r.y-.289+.065*r.x));
  float arc=1.-smoothstep(.31,.47+rough*.2,abs(r.x-.5));
  float panel2=1.-smoothstep(.011,.023+rough*.074,abs(r.z+.47));
  color+=vec3(.55,.59,.63)*(panel*arc+panel2*smoothstep(.05,.32,r.y))*(1.-rough);
  float w=exp(-abs(r.x+.45)*12.)*smoothstep(-.18,.3,r.y)*(1.-smoothstep(.36,.85,r.y));
  color+=w*vec3(.40,.46,.54);
  return mix(color*mix(uSky,uSunColor,.36),color*vec3(.085,.117,.21)+vec3(.028,.019,.013)*glow,uNight);
}
vec3 mapped(vec3 x){
  vec3 y=max(x*1.065,vec3(0.));
  return pow(mix(y,.515+.485*(1.-exp(-max(y-.515,0.)/.485)),step(.515,y)),vec3(.468));
}
void main(){
  int m=int(vLook.a+.5);
  if(vPos.y>uSection)discard;
  if(uGlassIndex<-.5&&(m==5||m==36||dot(uGlassPlane,vec4(vPos,1.))>-.67))discard;
  if(uMirrorPlane.y>.5&&(m==21||vPos.y<uMirrorPlane.x-.049))discard;
  vec3 base=vLook.rgb;
  float alpha=1.;
  vec3 V=normalize(cameraPosition-vPos);
  vec3 N=normalize(vN);
  if(vTag.y<-.5 && uDetail>.5 && uBudget<1.5){
    // A very small paint fillet on rectangular mouldings. Diminish below
    // pixel size to keep distant steel edges from flashing in motion.
    vec3 scale=vec3(vX.w,vY.w,vZ.w);
    vec3 inset=(.5-abs(vLocal))*scale;
    float w=min(m==60?2.85:m==9||m==10||m==64||m==66?.27:m==0||m==2||m==25||m==40?.19:.087,min(scale.x,min(scale.y,scale.z))*.32);
    float pixels=max(.001,max(length(dFdx(vPos)),length(dFdy(vPos))));
    float r=max(.003,w+pixels*.33);
    vec3 edge=max(vec3(0.),1.-inset/r);
    vec3 gradient=sign(vLocal)*edge*edge;
    vec3 roundN=normalize(mat3(vX.xyz,vY.xyz,vZ.xyz)*gradient);
    N=normalize(mix(N,roundN,sat(w/pixels*1.78)));
  }
  if(dot(V,N)<0.)N=-N;
  vec4 plant=mask(m);
  if(plant.a<.395)discard;
  if(m==24){
    vec2 v=vUv*2.-1.;
    float a=pow(max(1.-dot(v,v),0.),1.7)*base.x;
    gl_FragColor=vec4(.055,.041,.038,a);return;
  }
  if(m==32){
    vec2 v=vUv*2.-1.;
    gl_FragColor=vec4(base,pow(max(1.-length(v),0.),3.)*uLamp*.9);return;
  }
  vec2 coord=coords(vPos,N);
  vec4 grains=texture2D(tNoise,coord/34.);
  vec4 patches=texture2D(tNoise,coord/182.);
  float fine=grains.r-.5, noise=grains.g-.5,cloud=patches.g-.5;
  float spec=.022,sharp=28.,refl=0.,emit=0.;
  float viewcos=abs(dot(V,N));
  float fres=pow(sat(1.-viewcos),4.);
  float day=1.-uNight;
  int carIndex=clamp(int(abs(vTag.y)-.5),0,39);
  float lamp=carIndex>0?uNight:uLamp;
  float cabin=uCabin[carIndex/4][carIndex%4];
  bool leafy=m==17||m==18||m==16;
  if(leafy){
    // Follow the local axes of the branch so the curving edge never
    // becomes a bright flat card. Two sub-grain scales suggest chopped foam.
    vec2 local=m==17 && vUv.x<0.?coord:(vUv-.5)*vec2(vX.w,vY.w);
    vec4 grain=texture2D(tFlock,local/35.)-.5;
    vec3 q=texture2D(tNoise,(local+vPos.y*.25)/71.).rgb-.5;
    vec2 jitter=.91*grain.gb+.43*q.rb;
    vec3 canopy=vX.xyz*(vUv.x-.5)+vY.xyz*(vUv.y-.5);
    vec3 normal=m==18?N*.21+vec3(0.,.59,0.)+canopy*.68:vN*.513+vec3(0.,.67,0.);
    N=m==16?normalize(mix(N,vec3(0.,1.,0.),.27)):
      normalize(normal+vec3(jitter.x,grain.r*.46,jitter.y));
    float tip=m==18?.77+.45*vUv.y:1.;
    base*=tip*(.532+.702*plant.r+.253*q.g+.23*noise+.77*grain.r+.19*grain.w+.37*q.z);
    if(m==17){
      float flock=texture2D(tNoise,(local+q.bg*.55)/41.).b-.5;
      base*=.818+.189*sat(.5+vLocal.y)+.69*flock;
      base=mix(base,vec3(.233,.288,.184),.125);
    }
    spec=.007;
  }else if(m==19 || m==20 || m==33){
    base*=texture2D(tAtlas,vUv).rgb;
    if(abs(vTag.y)<1.5 && m!=33)base*=.993+.053*noise+.116*cloud+.071*fine;
    emit=m==19?0.:(m==20?.87:1.64)*lamp;
    spec=.012;
  }else if(m==3||m==4||m==29||m==31){
    bool mirror=m==3||m==29;
    spec=mirror?.45:.11;
    sharp=m==3?95.:m==31?45.:63.;
    refl=m==29?.15+fres*.36:mirror?.57+fres*.26:.135+fres*.15;
    base*=1.+(.028*fine+.058*noise)*(m==29?.24:1.);
  }else if(m==42){
    alpha=min(vTag.y*2.28,1.);spec=.56;sharp=37.;refl=.61;
    float grey=smoothstep(.07,.47,abs(vY.y));
    base=mix(base*1.27+vec3(.051,.072,.089),base,grey);
  }else if(m==43){
    // A narrow, buffed running strip over the tarnished edge of code 80 rail.
    spec=.83;sharp=138.;refl=.36+fres*.32;
    base*=.96+.042*fine+.068*noise+.14*cloud;
    base*=.74+.40*abs(N.y);
  }else if(m==44||m==46){
    float patina=smoothstep(.09,.38,cloud+noise*.56);
    base*=1.+.15*fine+.23*noise+.23*cloud;
    base+=patina*vec3(.105,.044,.018);
    spec=m==44?.018:.062;sharp=44.;refl=m==44?.016:.063;
  }else if(m==45){
    vec2 cut=vec2(vLocal.x*vX.w,vLocal.z*vZ.w);
    float streaks=texture2D(tNoise,vec2(cut.x*.78,cut.y*.025)+.026*noise).r;
    base*=1.+.27*fine+.12*noise+.14*cloud+.32*(streaks-.5);
    spec=.045;sharp=63.;refl=.031;
  }else if(m==37||m==40){
    spec=m==37?.44:.16;sharp=m==37?138.:55.;
    refl=(m==37?.104:.07)+fres*.36;
    base*=1.+.018*fine+.021*noise;
  }else if(m==38||m==39){
    spec=.012;
    base*=.73+.034*noise;
    if(m==38)emit=uNight*1.75;
  }else if(m==41){
    spec=.86;refl=.35+fres*.51;sharp=217.;
  }else if(m==5||m==6||m==34||m==36){
    spec=.43;sharp=110.;
    refl=m==6?.25+fres*.31:.37+fres*.44;
    if(m!=6)alpha=m==34?.27+fres*.2:.49+fres*.33;
    if(m==36){spec=.65;sharp=181.;refl=.213+fres*.52;alpha=.36+fres*.42;}
    if(m==5){
      alpha=.301+fres*.52;
      if(abs(vTag.y)>1.5){
        alpha=.355+fres*.558;
        refl=.535+fres*.417;
        N=normalize(N+vX.xyz*(vLocal.x*.032)+vY.xyz*(vLocal.y*.044));
      }
    }
    if(m==6)emit=lamp*(.24+.45*base.r);
    if((m==5||m==36) && uInside>.5 && length(vPos-cameraPosition)<22.){
      refl=.042;spec=.023;alpha=.113+fres*.059;
    }
  }else if(m==7||m==8){
    emit=(m==7?1.7:.9)*lamp+(m==7?.8:.09)*(carIndex>0?1.:max(day*(1.-uUnlit),lamp));
    spec=.07;
  }else if(m==28||m==60){
    // Workshop millimetres. Grain runs along each plank, with a thin,
    // rubbed clear coat. Quieter than the texture on a miniature shop.
    vec2 st=coord;
    if(m==60&&vTag.y<-.5){
      vec3 sizes=vec3(vX.w,vY.w,vZ.w);
      if(sizes.y>max(sizes.x,sizes.z)&&abs(N.y)<.78)st=st.yx;
      st+=vX.xy*67.+vPos.yy*.013;
    }
    vec4 figure=texture2D(tNoise,st/vec2(1278.,191.));
    vec4 fibre=texture2D(tNoise,st/vec2(528.,36.)+figure.rr*.16);
    vec2 ripple=vec2(0.,.31*figure.g+.118*fibre.g);
    float streak=texture2D(tNoise,st/vec2(179.,12.)+ripple).g;
    base*=.982+.116*(figure.r-.5)+.137*(fibre.g-.5)+.123*(streak-.5)+.017*fine;
    base+=vec3(.061,.006,-.021)*(fibre.r-.5);
    spec=m==28?.073:.128;sharp=m==28?34.:68.;
    if(m==60)refl=.018+.107*fres;
  }else if(m==61||m==63){
    float plaster=texture2D(tNoise,coord/1715.).g;
    float roller=texture2D(tNoise,coord/vec2(273.,1574.)).r;
    base*=.985+.049*(plaster-.5)+.032*(roller-.5)+.019*fine;
    if(m==63){
      float seam=texture2D(tFlock,coord/62.).r;
      base*=.955+.101*seam;
      emit=.54*day+.031;
    }
    spec=.005;
  }else if(m==62){
    emit=1.63*day+.008;
    spec=.003;
  }else if(m==2){
    vec2 st=coord*vec2(.006,.145);
    float stripe=texture2D(tNoise,st+cloud*.015).g;
    base*=1.+.19*(stripe-.5)+.043*fine+.086*cloud;
    spec=.024;
  }else if(m==56){
    // Wash on the long plaster wall behind the walkway. Pigment and
    // sponge marks are fixed on the exhibition room, not on the screen.
    vec2 surface=vPos.xy;
    float level=smoothstep(-108.,583.,surface.y);
    vec3 horizon=mix(vec3(.928,.914,.815),vec3(.411,.627,.813),sqrt(level));
    float roll=texture2D(tNoise,surface/vec2(3140.,1190.)).g-.5;
    float stipple=texture2D(tNoise,surface/vec2(731.,331.)).g-.5;
    float wash=smoothstep(.045,.315,roll+.5*stipple+.216*cloud)*.458;
    vec3 paint=mix(horizon,vec3(.979,.957,.889),wash)*(.986+.055*noise+.016*fine);
    float band=smoothstep(-481.,-118.,surface.y)*(1.-smoothstep(664.,688.,surface.y));
    base=mix(base,paint,band);
    emit=band*(.39*day+.008*level);
    spec=.005;
  }else if(m==66){
    // The concrete lip sheds water down the face through the joints in
    // its precast blocks. Steam and brake dust settle on the bottom row.
    float h=vPos.y-(vPos.y>60.?76.:0.);
    vec2 face=vPos.xy+vec2(0.,.019*vPos.z);
    float chalk=texture2D(tNoise,face/vec2(23.,184.)+.005*noise).g-.5;
    float seam=abs(mod(vPos.x+.082*noise+3.875,7.75)-3.875);
    float streak=(1.-smoothstep(.035,.644,seam))*(1.-smoothstep(.22,.99,fwidth(vPos.x)));
    float low=1.-smoothstep(-6.03,1.67,h+cloud*3.62+noise*1.48);
    float lip=smoothstep(-.48,2.69,h);
    float wet=smoothstep(.067,.386,chalk+.159*cloud+.059*noise);
    float wash=wet*(.21+.13*low)+streak*(.053+.209*lip);
    base*=1.017-.135*low-.144*lip+.148*cloud+.176*fine+.135*noise-wash;
    base+=vec3(.019,.012,-.038)*low+vec3(.029,.033,.039)*sat(-chalk*2.-.34);
    spec=.01+wash*.029;
  }else if(m==64){
    // Abraded stone at a tunnel mouth. Narrow downward wash marks survive
    // the wider noise on individual blocks. Fade them on the capstones.
    vec2 surface=vPos.xy;
    float height=vPos.y-(vPos.y>66.?76.:0.);
    float run=texture2D(tNoise,surface/vec2(19.2,116.)+.014*cloud).g;
    float edge=texture2D(tNoise,surface/vec2(47.,94.)).b-.5;
    float baseWet=1.-smoothstep(-3.,17.5,height+edge*8.);
    float topWet=smoothstep(24.,54.,height+edge*9.+cloud*4.);
    float seep=pow(abs(run-.46)*2.,1.83)*(.28+.69*topWet+.27*baseWet);
    float stain=smoothstep(.27,.65,.45+cloud+.43*noise)*(.76*baseWet+.338*topWet);
    base*=1.+.158*noise+.163*cloud+.154*fine-.39*seep-.159*topWet-.118*baseWet;
    base=mix(base,vec3(.162,.187,.091)*(.89+.35*noise),stain*.66);
    spec=.013;
  }else if(m==65){
    // The low vaulted roof and its drainage stains continue all the way
    // through the hidden sections. Concrete pour joints, not brick courses.
    float join=abs(mod(vPos.z+11.3,21.7)-10.85);
    float aa=max(.036,fwidth(vPos.z));
    float mark=1.-smoothstep(.116-aa,.116+aa,join);
    float wet=texture2D(tNoise,vPos.zy/vec2(20.,85.)).g;
    base*=.935+.24*noise+.22*fine+.31*cloud-.29*mark-.217*wet;
    spec=.015+wet*.027;
  }else if(m==59){
    base*=.69+.42*clamp(vUv.y,.03,1.)+.138*noise+.158*cloud+.09*fine;
    N=normalize(vec3(.89*N.x,abs(N.y)+.33,.26*N.z));
    spec=.018;sharp=13.;
  }else if(m==58){
    vec2 panelXY=vPos.xy;
    vec2 repeatUnit=vec2(15.2,12.667);
    vec2 centre=mod(panelXY+vec2(344.,7.3),repeatUnit)-repeatUnit*.5;
    vec2 local=abs(centre)-vec2(4.69,3.573);
    float blur=max(.062,.71*length(fwidth(panelXY)));
    float drain=1.-smoothstep(.365-blur,.365+blur,length(centre));
    float tie=1.-smoothstep(.177-blur,.177+blur,length(local));
    float line=texture2D(tNoise,panelXY/vec2(18.32,318.45)).g;
    float streak=exp(-pow(abs(centre.x+.36*noise)*.74,2.))*smoothstep(0.,6.,-centre.y);
    float wet=(1.-smoothstep(1.,15.,vPos.y+5.+6.*line))+.59*smoothstep(56.,71.,vPos.y);
    float wear=clamp(.21+.93*(cloud+.56*noise)+line*.46,0.,1.);
    float holes=(.73*drain+.38*tie)*(1.-smoothstep(.18,1.17,blur));
    base*=1.+.14*cloud+.101*noise+.157*fine+.11*(line-.54)-.146*streak-.21*wet*wear-holes;
    base+=vec3(-.012,.005,-.067)*wet*wear;
    spec=.01;
  }else if(m==57){
    vec4 sand=texture2D(tNoise,coord/19.1+.045*cloud);
    float scuff=texture2D(tNoise,coord/75.).g-.5;
    base*=.797+.428*(sand.b-.49)+.24*noise+.159*fine+.143*cloud+.18*scuff;
    base+=vec3(.038,.012,-.031)*(sand.a-.471);
    spec=.018;sharp=27.;
  }else if(m==54){
    base*=.89+.21*cloud+.26*fine;
    spec=.027;sharp=47.;
  }else if(m==12||m==53||m==26){
    bool ballast=m!=26;
    vec2 xy=m==53?vUv:coord;
    vec2 uv=xy*(ballast?.0376:.0131)+.013*texture2D(tNoise,coord/11.9).gg;
    vec4 gravel=texture2D(tNoise,uv);
    vec4 powder=texture2D(tNoise,mat2(.729,.685,-.685,.729)*uv*1.59);
    base*=.997+(gravel.b-.48)*.79+.36*(powder.b-.48)+.16*noise+.18*cloud+fine*.22;
    base+=vec3(.074,.013,-.053)*(gravel.a-.5)+vec3(.023,.016,-.011)*(powder.a-.5);
    float influence=1.-smoothstep(.18,.68,length(fwidth(coord)));
    vec2 grainN=vec2(texture2D(tNoise,uv+vec2(.002,0.)).b,texture2D(tNoise,uv+vec2(0.,.002)).b)-gravel.bb;
    N=normalize(N-vec3(grainN.x,0.,grainN.y)*1.35*influence);
    if(ballast){
      float rust=texture2D(tNoise,vPos.xz/155.+.034*cloud).g;
      vec3 warm=vec3(.102,.032,-.014)*(rust-.41);
      base=base*(.936+.082*noise+.19*cloud)+warm;
      if(m==53){
        float wash=smoothstep(8.,15.6,vUv.x+.36*rust);
        base+=vec3(.029,.007,-.009)*(1.-wash)-vec3(.017,.005,.026)*wash;
        base*=1.-.12*smoothstep(15.,18.,vUv.x);
      }
    }
    spec=.017;sharp=57.;
  }else if(m==13||m==22||m==30){
    vec2 p=vPos.xz+vPos.y*vec2(.22,-.47);
    vec2 st=mat2(.761,.649,-.649,.761)*p;
    vec4 pile=texture2D(tFlock,p/42.+cloud*.051)-vec4(.476,.5,.5,.5);
    vec4 felt=texture2D(tFlock,st/126.)-vec4(.476,.5,.5,.5);
    vec4 fleck=texture2D(tNoise,st/335.);
    float stain=texture2D(tNoise,(p+74.*fleck.g)/871.).g-.5;
    float small=texture2D(tNoise,st/14.).g-.5;
    float scatter=.184*fine+.156*noise+.199*cloud+.111*small+.129*stain+.145*(fleck.r-.5);
    float fiber=.93*pile.r+.61*felt.r+.16*(fleck.g-.5);
    float straw=.53*pile.w+.38*felt.w+.23*stain+.36*small+.4*noise;
    float mottling=smoothstep(-.15,.48,cloud+.64*stain+.64*noise+small*.45);
    if(m==22){
      base*=.964+scatter+fiber*.48;
    }else{
      float amt=m==30?.62:1.;
      base=mix(base,vec3(.354,.358,.224),amt*.239*(1.-mottling));
      base*=.976+amt*(scatter+fiber);
      base+=amt*(vec3(.091,.038,-.019)*straw+vec3(.028,.069,.015)*(mottling-.5));
      if(m==30)base*=.98+.069*sin(coord.x*1.45+.25*sin(.05*coord.y));
    }
    vec2 tuft=.86*pile.yz+.53*felt.zy;
    N=normalize(N+vec3(tuft.x,small*.23,tuft.y));
    spec=.006;
  }else if(m==14||m==15||m==55){
    // Mica flakes in a light plaster wash. Project the splits in space
    // across consecutive castings but vignette individual stone faces.
    vec3 mineral=texture2D(tNoise,coord/10.76+.024*cloud).rgb-.5;
    float chips=.354*mineral.b+.531*fine+.31*mineral.g;
    float stain=.219*noise+.326*cloud+chips*.74+.126*mineral.r;
    float wet=1.-smoothstep(.32,5.31,vPos.y-uMirrorPlane.x+.5*cloud+noise);
    vec2 bed=vec2(dot(vPos,vec3(.061,.011,-.049)),dot(vPos,vec3(.004,.071,.009)));
    vec2 drift=texture2D(tNoise,coord/60.).rg-.5;
    bed+=vec2(.13,.085)*cloud+.022*drift.y+.031*noise+.013*mineral.g;
    vec2 near=fract(bed+.5)-.5;
    vec2 w=min(fwidth(bed),vec2(.18));
    vec2 cut=1.-smoothstep(.001+w*.02,.022+w*.61,abs(near));
    cut*=.027/(w+.027);
    vec2 lip=exp(-abs(near-.027)*45.)*(1.-smoothstep(.026,.157,w));
    float joint=dot(.414*cut-.119*lip,vec2(.84,.91));
    if(m!=15){
      base*=1.-joint*sat(noise+.61+cloud*.63);
      base+=vec3(.053,.014,-.047)*sat(.81*noise-cloud);
    }
    if(m==55)base*=.053+.966*vUv.x;
    base*=1.+stain;
    float moss=smoothstep(.147,.421,cloud+.54*noise+.302*chips)*(.814-wet*.571);
    base=mix(base,vec3(.241,.29,.143)*(.948+.655*chips),moss);
    base*=1.-wet*.356;
    N=normalize(N+vec3(mineral.b+.18*noise,.53*fine,drift.x-.164*noise)*.409);
    spec=.012+wet*.092;sharp=64.;
  }else if(m==47){
    // Tile laps and rolled edges are local to the roof plane. The normal
    // variation fades continuously from macro photography to a room view.
    vec2 pitch=vUv/vec2(1.826,1.57);
    vec2 p=fract(pitch);
    vec2 footprint=fwidth(pitch);
    float fade=1.-smoothstep(.26,.85,max(footprint.x,footprint.y));
    float barrel=cos(p.x*6.283185);
    float groove=sin(p.x*6.283185)*(.31+.22*barrel);
    float lip=exp(-abs(p.y-.078)*22.);
    vec3 dx=dFdx(vPos),dy=dFdy(vPos);
    vec2 tx=dFdx(vUv),ty=dFdy(vUv);
    float det=sign(tx.x*ty.y-ty.x*tx.y);
    vec3 T=normalize(dx*ty.y-dy*tx.y)*det;
    vec3 B=normalize(dy*tx.x-dx*ty.x)*det;
    float tile=texture2D(tNoise,(floor(pitch)+.5)/512.).r-.5;
    base*=.999+.155*cloud+.072*fine+.043*noise+fade*(.094*tile+.056*barrel-.24*lip+.091*p.y);
    N=normalize(N+fade*(T*groove+B*(.087-.428*lip)));
    spec=.099;sharp=95.;refl=.061+fres*.098;
  }else if(m==48){
    spec=.012;
    base*=1.+.131*fine+.105*noise+.206*cloud;
  }else if(m==49){
    base*=1.+.175*fine+.127*noise+.191*cloud;
    spec=.007;
  }else if(m==51){
    float depth=sat((length(vLocal)-.27)*3.72);
    vec3 blotch=texture2D(tNoise,coord/13.07).rgb-.5;
    base=mix(base*.69,base*1.23+vec3(.049),depth);
    base*=.973+.38*blotch.x+.173*blotch.y+.31*blotch.z;
    spec=.041;sharp=51.;
  }else if(m==52){
    base*=1.+.19*fine+.29*noise+.27*cloud;
    spec=.027;sharp=61.;
  }else if(m==50){
    spec=.045;
    emit=.56*lamp;refl=.13;
  }else if(m==9||m==10||m==1||m==11||m==27){
    base*=1.+(noise*.076+cloud*.135+fine*.117)*(m==1?.61:1.);
    if(m==11||m==27){
      float fade=1.-smoothstep(.15,.92,length(fwidth(coord)));
      float crest=sin(coord.x*3.85);
      float ridge=smoothstep(.85,1.,sin(coord.y*3.75));
      base*=1.+fade*(crest*.09-.17*ridge);
      spec=.04;
    }else spec=.011;
  }else if(m==21){
    vec2 st=vPos.xz;
    vec2 bend=vec2(texture2D(tNoise,st/131.).g,texture2D(tNoise,st.yx/79.).g)-.5;
    vec2 t=st+vec2(bend.x*4.,bend.y*2.);
    vec2 wf=vec2(texture2D(tNoise,t/vec2(11.,7.)).g,texture2D(tNoise,t.yx/vec2(9.,23.)).g)-.5;
    vec4 surface=texture2D(tNoise,t/vec2(133.,76.)+.0035*wf);
    vec4 surf2=texture2D(tNoise,t.yx/vec2(23.,42.)+.006*bend);
    float wet=vUv.x;
    vec2 wave=wf*.31+vec2(surface.b-.5,surf2.b-.5)*.38+vec2(surf2.g-.5,surface.g-.5)*.14;
    vec3 n=normalize(vec3(wave.x*(.18+.83*wet),1.,wave.y*(.21+.88*wet)));
    float light=visibility(vPos,n,sat(dot(n,uSun)));
    vec3 ray=reflect(-V,n);
    vec3 studio=roomReflection(vPos,ray,.036);
    vec3 above=studio;
    if(uMirrorPlane.z>0.&&vPos.y<0.){
      float lambda=clamp(21.+.13*length(cameraPosition-vPos),25.,108.);
      vec4 projected=uReflectedVP*vec4(vPos+vec3(n.x,0.,n.z)*lambda,1.);
      vec2 uv=projected.xy/projected.w*.5+.5;
      float edge=max(abs(uv.x-.5),abs(uv.y-.5));
      vec3 reflected=texture2D(tRiver,uv,-.65).rgb;
      float balance=uMirrorPlane.z*(1.-smoothstep(.453,.498,edge));
      above=mix(above,reflected*reflected*.93+.096*studio,balance);
    }
    float ang=pow(sat(1.-dot(V,n)),4.);
    float foam=vUv.y*(.65*surf2.b+.43*surface.b+.48*wf.x+.26*noise+.18*fine+.29);
    float froth=smoothstep(.639,1.24,foam)*.796;
    vec3 tint=base*base*(.49+.65*light+.17*noise+.41*cloud)*(.09+day*.95);
    vec3 color=mix(tint,above,.185+.694*ang);
    float rim=pow(sat(dot(ray,uSun)),69.);
    float streak=pow(sat(1.-abs(dot(ray,vec3(.01,.32,.38))-.359)),144.);
    float glints=smoothstep(1.183,1.595,1.29*length(wave)+surface.b+.37*surf2.b+.19*fine+.27*wet+.28*cloud);
    color+=vec3(.86,.935,1.)*(.26*rim+streak*.22+glints*(.28+wet*.71))*(.026+day*.95)*(.34+.66*light);
    color=mix(color,vec3(.78,.91,.91)*(.42+.64*light)*(.09+day*.94),froth);
    color*=uRoomLight*mix(uSky,uSunColor,.24);
    if(uSelected>.5){
      int id=int(vTag.x+.5);
      float mark=texelFetch(tSelected,ivec2(id%256,id/256),0).r;
      if(mark>.1)color+=mark*vec3(.49,.207,.021);
    }
    gl_FragColor=vec4(mapped(color*uExposure),sat(.398+.584*ang+froth*.73+.56*glints));
    return;
  }else if(m==23){
    spec=.002;base*=.88;
  }else if(m==25){
    base*=.924+.06*noise;spec=.024;emit=lamp*1.54;
  }else{
    spec=.055;sharp=42.;refl=.055+fres*.10;
  }
  float sunDot=sat(dot(N,uSun));
  float vis=visibility(vPos,N,sunDot);
  if(uSolo>.5)vis=.72+.28*vis;
  float occ=m==23?.63:m==39?.53:1.;
  float hemi=sat(N.y*.5+.5);
  vec3 bounce=mix(vec3(.41,.34,.27),vec3(.92,.96,1.06),hemi)*uFill*occ*(.81+.19*vis);
  vec3 key=vec3(1.04,1.,.912)*uDirect*sunDot*vis;
  if(uDetail<.5){
    key=vec3(1.,.984,.94)*1.01*sunDot*vis;
    bounce=vec3(.44);
    spec=.029;refl=.035;
  }
  vec3 light=((key*uSunColor+bounce*uSky)*day+(vec3(.054,.087,.162)*(.56+.44*hemi)*uSky+key*vec3(.058,.078,.125))*uNight)*uRoomLight;
  // An independently dimmable ceiling fixture lights the bench even when
  // the window and the town are dark. Keep shop lights on their own circuit.
  light+=uCeiling*(.28+.87*hemi)*(.82+.18*vis)*occ;
  if(uLamp>.001||uNight>.001){
    for(int i=0;i<24;i++){
      if(i>=uCount)break;
      vec3 L=uLights[i].xyz-vPos;
      float d2=dot(L,L);
      float fall=sat(1.-d2/square(uLights[i].w));
      vec3 tint=uLights[i].w>0.?vec3(1.25,.72,.31):vec3(.73,.91,1.05);
      light+=uLamp*tint*(.23+sat(dot(normalize(L),N)))*fall*fall;
    }
    for(int i=0;i<3;i++){
      if(i>=uBeams)break;
      vec4 origin=uTrainLights[i*2];
      vec3 d=vPos-origin.xyz;
      float z=dot(d,uTrainLights[i*2+1].xyz);
      if(z<0.||z>168.)continue;
      vec3 lateral=d-uTrainLights[i*2+1].xyz*z;
      float spot=1.-smoothstep(.18,1.,dot(lateral,lateral)/square(8.+z*.288));
      light+=uNight*origin.w*spot*vec3(1.84,1.53,1.08)*square(1.-z/168.)*(.35+.65*sat(dot(-normalize(d),N)));
    }
  }
  if(m==28){
    // Integrate a wider rectangular occluder for the shadow below the
    // bench. Preserve the sharp contact dots at the adjustable feet.
    vec2 edge=abs(vPos.xz)-uBounds.xy;
    vec2 over=abs(vPos.xz)-uBounds.zw;
    float inside=1.-smoothstep(-840.,198.,max(edge.x,edge.y));
    float corner=1.-smoothstep(-161.,-8.,max(over.x,over.y));
    vec2 gl=abs(vPos.xz-vec2(uBounds.z-312.,0.))/vec2(1392.,1734.);
    float spot=exp(-dot(gl,gl));
    light*=.82-.48*inside-.178*corner;
    light+=day*vec3(.33,.314,.268)*spot*uRoomLight*uSunColor;
    light+=vec3(.061,.044,.025)*day*uRoomLight;
  }else if(m==61||m==56){
    vec2 room=abs(vPos.xz)/uBounds.zw;
    float corner=smoothstep(.76,.994,min(room.x,room.y));
    float sconce=exp(-square((vPos.y-1011.)/881.));
    float lid=1.-smoothstep(1231.,1880.,vPos.y);
    float wash=(.76+.22*sconce)*(.98-.302*corner)*(.76+.24*lid);
    light*=wash;
    light+=day*vec3(.164,.168,.182)*sconce*(1.-corner)*uRoomLight*uSky;
  }
  vec3 diffuse=base*base;
  vec3 color=diffuse*light;
  vec3 R=reflect(-V,N);
  if(refl>.001){
    float rough=m==36?.055:m==37||m==5?.072:m==29?.16:m==4||m==31?.68:.44;
    vec3 env=roomReflection(vPos,R,rough);
    if(uBudget<1.5&&abs(vTag.y)>1.5&&(m==5||m==36||m==37||m==29||m==41))
      env=localReflection(env,vPos,R,rough);
    color=mix(color,(env*uRoomLight+uCeiling*.21)*(.56+.66*diffuse)*(.70+.30*vis),refl);
  }
  vec3 halfVec=normalize(V+uSun);
  color+=spec*pow(sat(dot(halfVec,N)),sharp)*vis*(.08+day*.98)*vec3(1.,.98,.93)*uSunColor*uRoomLight;
  if(m==36||m==37||m==41||m==5||m==40||m==43){
    // Long, narrow reflections of lights above the display case. These are
    // evaluated in reflection space instead of pasted onto the texture.
    float width=m==40?.064:.014;
    float strip=1.-smoothstep(.0,width+fwidth(R.z),abs(R.z+.28-.048*R.x));
    strip*=smoothstep(.3,.51,R.y);
    float rim=1.-smoothstep(.0,width+fwidth(R.y),abs(R.y-.90+.023*R.x));
    float rail=m==43?.55:1.;
    float weight=m==40?.18:m==36?1.14:.46;
    color+=rail*weight*(strip*1.13+rim*.57)*vec3(.96,.985,1.)*(.24+.76*vis)*(.1+.9*day)*uRoomLight;
  }
  if(carIndex>0&&m==1)emit=uNight*1.18;
  if(carIndex>0 && (m==1||m==8||m==6||m==20||m==25||m==38||m==50)){
    if(m==1 || m==25 || m==38){
      // A seat receives the stippled light of the strip above it. From
      // inside, allow the eye to adapt without clipping the white covers.
      float indoor=uInside*(1.-smoothstep(13.,28.,length(vPos-cameraPosition)));
      emit*=mix(.67+.51*hemi,.061+.236*hemi,indoor);
      color*=1.-indoor*uNight*.38;
    }
    emit=cabin*(emit+day*(m==8?.31:.13));
    if(m==8||m==50||m==38||m==25)diffuse*=vec3(1.06,.98,.8);
    if(cabin<.5 && (m==8||m==50))color*=.46;
  }
  color+=diffuse*emit*((m==56||m==62||m==63)?uRoomLight*mix(uSky,uSunColor,.54):vec3(1.));
  if(m==6)color+=cabin*lamp*base*vec3(.48,.23,.071);
  if(m==8)color+=vec3(.16,.07,.015)*lamp*cabin;
  float accent=0.;
  bool rails=(m>=43&&m<=46)||m==12||m==53||m==54;
  if(uSelected>.5){
    int instance=int(vTag.x+.5);
    accent=texelFetch(tSelected,ivec2(instance%256,instance/256),0).r;
    if(accent>.1&&uStatic<.5)color+=accent*vec3(.48,.221,.018)*(.80+.20*cos(uTime*4.));
  }
  if(rails&&uStatic<.5)color*=trackAO(vPos);
  if(uStatic>.5)alpha=1.-(rails?.55:0.)-accent*.30;
  float distanceFade=smoothstep(800.,5200.,length(cameraPosition-vPos));
  color=mix(color,mix(vec3(.78,.83,.91),vec3(.09,.12,.20),uNight),distanceFade*.018);
  if(alpha==1. && abs(vTag.y)>1.5)alpha=1.-(abs(vTag.y)-1.)/40.;
  vec3 rgb=mapped(color*uExposure);
  if((m==5||m==36)&&uGlassIndex>.5&&abs(uGlassIndex-float(carIndex))<.5){
    vec4 q=uGlassVP*vec4(vPos,1.);
    vec2 uv=q.xy/max(.01,q.w)*.5+.5;
    vec3 reflected=textureLod(tCabin,uv,.72).rgb;
    float dim=max(uNight*.509,uDarkBore);
    float amount=mix(.052,.194,dim)*mix(1.-max(uNight,uDarkBore)*.86,1.,cabin);
    float mask=1.-smoothstep(.462,.503,max(abs(uv.x-.5),abs(uv.y-.5)));
    float a=mask*amount*(1.+fres*.52);
    float tint=.061+fres*.04;
    alpha=tint+a;
    rgb=(rgb*tint+reflected*a)/alpha;
  }
  gl_FragColor=vec4(rgb,alpha);
}
`

export const fullscreen=/* glsl */`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`
// With a stationary camera in Economy mode, reuse only opaque static
// colour and depth. Track occlusion, headlights, highlights and transparency
// remain live. The layer is discarded whenever the framing changes.
export const recompose=/* glsl */`
uniform sampler2D tStatic,tSurface;
uniform mat4 inverseView;
uniform int uCars,uBeams;
uniform vec4 uUnder[72],uTrainLights[6];
uniform float uNight,uTime;
varying vec2 st;
${trackOcclusion}
void main(){
  float depth=texture2D(tSurface,st).r;
  vec4 pixel=texture2D(tStatic,st);
  gl_FragDepth=depth;
  vec3 rgb=pixel.rgb;
  if(depth<1.){
    bool rails=pixel.a<.55;
    float mark=((rails?.45:1.)-pixel.a)/.30;
    vec4 q=inverseView*vec4(st*2.-1.,depth*2.-1.,1.);
    vec3 p=q.xyz/q.w;
    if(uNight>.001){
      for(int i=0;i<3;i++){
        if(i>=uBeams)break;
        vec4 origin=uTrainLights[i*2];
        vec3 d=p-origin.xyz;
        float z=dot(d,uTrainLights[i*2+1].xyz);
        if(z<=0.||z>=168.)continue;
        vec3 side=d-uTrainLights[i*2+1].xyz*z;
        float radius=8.+z*.288;
        float spot=1.-smoothstep(.18,1.,dot(side,side)/(radius*radius));
        float fall=1.-z/168.;
        // Approximate the receiver's albedo under the dark room fill.
        // Adding energy in linear light keeps the beam on ballast visible.
        vec3 albedo=clamp(rgb/vec3(.31,.36,.49),vec3(.12),vec3(.81));
        float incidence=.37+.63*max(0.,-d.y/max(length(d),.001));
        vec3 beam=uNight*origin.w*spot*vec3(1.84,1.53,1.08)*fall*fall*incidence;
        rgb=sqrt(rgb*rgb+albedo*albedo*beam);
      }
    }
    if(mark>.1)rgb=sqrt(rgb*rgb+mark*vec3(.48,.221,.018)*(.80+.20*cos(uTime*4.)));
    if(rails)rgb*=sqrt(trackAO(p));
  }
  gl_FragColor=vec4(rgb,1.);
}
`
export const combine=/* glsl */`
uniform sampler2D history;
uniform mat4 reproject[40];
uniform float mixHistory,sequence;
uniform sampler2D colorTex,depthTex;
uniform vec2 px;
uniform float zMin,zMax,focus,aperture,focalPx,quality,evening,detail;
varying vec2 st;
float depthAt(vec2 p){
  float z=texture2D(depthTex,p).r;
  return zMin*zMax/(zMax-z*(zMax-zMin));
}
vec3 eye(vec2 uv,float z){return vec3((uv-.5)*z/(px*focalPx),-z);}
vec3 shorter(vec3 a,vec3 b){return dot(a,a)<dot(b,b)?a:b;}
float hash(vec2 p){return fract(52.982*(fract(dot(p,vec2(.06711,.00584)))));}
float occlusion(vec2 uv,float z,float rnd){
  vec3 center=eye(uv,z);
  vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
  vec3 a=shorter(eye(uv+dx,depthAt(uv+dx))-center,center-eye(uv-dx,depthAt(uv-dx)));
  vec3 b=shorter(eye(uv+dy,depthAt(uv+dy))-center,center-eye(uv-dy,depthAt(uv-dy)));
  vec3 N=normalize(cross(a,b));
  float total=0.;
  float rad=min(69.,focalPx/z*13.8);
  vec2 dir=vec2(cos(rnd*6.283),sin(rnd*6.283));
  float samples=quality<1.5?8.:16.;
  for(int i=0;i<int(samples);i++){
    dir=mat2(-.737,.675,-.675,-.737)*dir;
    float u=(float(i)+rnd)/samples;
    vec2 t=uv+dir*px*(1.65+u*u*rad);
    vec3 d=eye(t,depthAt(t))-center;
    float r=length(d);
    float c=max(dot(N,d)/max(.04,r)-.088,0.);
    total+=c*max(0.,1.-r/14.);
  }
  return min(.55,1.89*total/samples);
}
void main(){
  float z=depthAt(st);
  float rnd=hash(gl_FragCoord.xy+sequence);
  vec4 source=texture2D(colorTex,st);
  vec3 rgb=source.rgb;
  int id=clamp(int((1.-source.a)*40.+.5),0,39);
  float ao=0.;
  if(detail>.5 && z<zMax*.999)ao=occlusion(st,z,rnd);
  // Reproject static geometry. A neighbourhood bound rejects silhouettes
  // entering a pixel, e.g. a bright light or the edge of a moving coach.
  if(mixHistory>0.){
    vec4 q=reproject[id]*vec4(st*2.-1.,texture2D(depthTex,st).r*2.-1.,1.);
    vec2 uv=q.xy/q.w*.5+.5;
    if(q.w>0. && all(lessThan(abs(uv-.5),vec2(.5)))){
      vec4 old=textureLod(history,uv,0.);
      vec3 north=texture2D(colorTex,st+vec2(0.,px.y)).rgb;
      vec3 south=texture2D(colorTex,st-vec2(0.,px.y)).rgb;
      vec3 east=texture2D(colorTex,st+vec2(px.x,0.)).rgb;
      vec3 west=texture2D(colorTex,st-vec2(px.x,0.)).rgb;
      vec3 low=min(rgb,min(min(north,south),min(east,west)));
      vec3 high=max(rgb,max(max(north,south),max(east,west)));
      vec3 avg=(north+south+east+west+rgb*4.)*.125;
      vec3 diff=abs(old.rgb-avg);
      float change=dot(diff,vec3(.28,.57,.15));
      float travel=length((uv-st)/px);
      float w=mixHistory*(1.-smoothstep(.113,.322,change)*.966)*(1.-smoothstep(.7,32.,travel)*.42);
      rgb=mix(rgb,clamp(old.rgb,low-.024,high+.024),w);
      ao=mix(ao,clamp(old.a,ao-.154,ao+.154),w);
    }
  }
  gl_FragColor=vec4(rgb,ao);
}
`

// Premultiply nearby colours before filtering. Downsample a full resolution
// quad instead of the resolved mean depth, retaining single-pixel filaments.
export const foreground=/* glsl */`
uniform sampler2D sharpTex,depthTex;
uniform vec2 px;
uniform float zMin,zMax,focus,aperture,focalPx;
varying vec2 st;
vec4 source(vec2 p){
  float d=texture2D(depthTex,p).r;
  float inv=(zMax-d*(zMax-zMin))/(zMin*zMax);
  float radius=focalPx*aperture*(focus*inv-1.)/max(65.,focus);
  float weight=smoothstep(1.9,9.77,radius);
  if(weight<.0001)return vec4(0.);
  vec4 history=texture2D(sharpTex,p);
  vec3 c=history.rgb*(1.-history.a);
  return vec4(c*c,1.)*weight;
}
void main(){
  vec2 d=px*.5;
  gl_FragColor=.25*(source(st-d)+source(st+d)+source(st-d*vec2(1.,-1.))+source(st+d*vec2(1.,-1.)));
}
`
export const post=/* glsl */`
uniform sampler2D sharpTex,depthTex,discTex;
uniform vec2 px;
uniform float blended,zMin,zMax,focus,aperture,focalPx,quality,evening,detail,isolated;
varying vec2 st;
float depthAt(vec2 p){
  float z=texture2D(depthTex,p).r;
  return zMin*zMax/(zMax-z*(zMax-zMin));
}
float hash(vec2 p){return fract(52.982*(fract(dot(p,vec2(.06711,.00584)))));}
vec3 sampleLight(vec2 uv,float level){
  vec4 val=textureLod(sharpTex,uv,level);
  return val.rgb*(1.-val.a*step(.5,quality));
}
void main(){
  float z=depthAt(st);
  float rnd=hash(gl_FragCoord.xy);
  float amount=focalPx*aperture/max(65.,focus);
  float coc=(focus-z)/z*amount;
  float blur=min(abs(coc),11.6);
  vec3 rgb=sampleLight(st,0.);
  if(blur>.39){
    float angle=rnd*.88;
    vec2 dir=vec2(cos(angle),sin(angle));
    float weight=mix(1.,.15,blended*smoothstep(3.,8.,blur));
    vec3 sum=rgb*rgb*weight;
    float level=clamp(log2(blur*.285),0.,1.78);
    // Compile a bounded disc per profile. Some shader compilers unroll
    // branches inside this kernel and exhaust their stack.
    const float taps=float(DISC_SAMPLES);
    for(int i=0;i<DISC_SAMPLES;i++){
      dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      float radius=sqrt((float(i)+.51)/taps)*blur;
      vec2 t=st+px*dir*radius;
      float other=depthAt(t);
      float spread=abs(other-focus)/other*amount;
      float w=other>z*.93?1.:smoothstep(radius*.32,radius*1.02+.18,spread);
      if(blended>.5 && other<focus && other<z-.11)
        w*=1.-smoothstep(1.9,9.77,spread)*(1.-smoothstep(1.9,9.77,coc));
      vec3 c=sampleLight(t,level);
      sum+=c*c*w;weight+=w;
    }
    rgb=sqrt(sum/weight);
  }
  if(blended>.5 && coc<9.77){
    // The additional scatter approximates the part of the aperture masked
    // by a nearer object. Apply it only to its background, to avoid a second
    // filter on a surface which already used its full circle of confusion.
    vec4 coverage=textureLod(discTex,st,3.64);
    if(coverage.a>.001){
      vec4 total=textureLod(discTex,st,1.3);
      vec2 dir=vec2(1.,0.);
      for(int i=0;i<12;i++){
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
        float distance=sqrt((float(i)+1.)/12.5)*10.65;
        total+=textureLod(discTex,st+dir*px*distance,1.38);
      }
      total*=(1.-smoothstep(1.9,9.77,coc))/13.;
      rgb=sqrt(rgb*rgb*(1.-total.a)+total.rgb);
    }
  }
  if(evening>.002&&isolated<.5&&quality>.5){
    vec3 a=max(sampleLight(st,1.76)-.54,vec3(0.));
    vec3 b=max(sampleLight(st,3.37)-.31,vec3(0.));
    vec3 c=max(sampleLight(st,4.76)-.25,vec3(0.));
    rgb+=(a*.23+b*.203+c*.102)*evening;
  }
  // Neutral sweep outside the cutaway room, fading gently into slate.
  if(z>=zMax*.999){
    float edge=dot(st-.5,st-.5);
    if(isolated>.5)rgb*=(1.045+.107*st.y-.085*edge);
    else rgb*=max(.24,1.37-1.86*edge-.58*(1.-st.y))*(1.-.58*evening);
  }
  #if DISC_SAMPLES == 7
    // Resolve one-pixel patterns in rails, roof tiles and overhead wire.
    // Reject flat patches and choose neighbours along the gentler gradient.
    if(blur<1.25){
      vec3 n=texture2D(sharpTex,st+vec2(0.,px.y)).rgb;
      vec3 s=texture2D(sharpTex,st-vec2(0.,px.y)).rgb;
      vec3 e=texture2D(sharpTex,st+vec2(px.x,0.)).rgb;
      vec3 w=texture2D(sharpTex,st-vec2(px.x,0.)).rgb;
      vec3 l=vec3(.26,.6,.14);
      vec3 v=.5*(n+s),h=.5*(e+w);
      float dy=abs(dot(n-s,l)),dx=abs(dot(e-w,l));
      float edge=abs(dot(rgb-.5*(v+h),l));
      float aa=smoothstep(.028,.225,edge)*(1.-smoothstep(.36,1.25,blur));
      vec3 along=mix(h,v,(dx+.055)/(dx+dy+.11));
      rgb=mix(rgb,along,.405*aa);
    }
  #endif
  float luma=dot(rgb,vec3(.26,.6,.14));
  rgb=mix(vec3(luma),rgb,1.042);
  rgb=rgb*1.045-.018;
  rgb*=1.017-.168*dot(st-.5,st-.5);
  rgb+=(rnd-.5)*.011;
  gl_FragColor=vec4(rgb,1.);
}
`
