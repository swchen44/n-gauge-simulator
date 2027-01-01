// Coordinates belong to the fixed surround, not the viewer. Both the
// curtains and the ridges have parallax from the leading and trailing cars.
export const polarSky=/* glsl */`
  if(int(vLook.a+.5)==114){
    vec3 d=normalize(vPos);
    float az=atan(d.x,-d.z),h=d.y;
    float night=uNight*uArctic.x,storm=uArctic.y;
    float t=(uTime+uWalkTime)*.071;
    vec2 horizon=d.xz;
    float sun=length(d-normalize(vec3(.365,.071,.93)));
    // A polar texture parameterization avoids the vertical streaks at
    // east and west caused by a planar projection onto the surround.
    vec2 cloudPt=normalize(horizon+vec2(1.e-6))*(1.34-.83*h);
    float dust=veilNoise(cloudPt+vec2(.06,.02));
    float glow=(1.-uArctic.x)*uArctic.w;
    vec3 low=mix(vec3(.938,.963,1.),vec3(1.,.602,.318),glow);
    vec3 high=mix(vec3(.098,.385,.64),vec3(.175,.249,.54),glow);
    vec3 sky=mix(low,high,pow(smoothstep(-.065,.79,h),.39));
    sky+=vec3(.5,.39,.219)*glow*(.69*exp(-sun*5.)+1.5*exp(-sun*37.)+1.-smoothstep(.021,.023,sun));
    vec3 dark=mix(vec3(.119,.209,.302),vec3(.007,.023,.085),smoothstep(-.08,.54,h));
    dark+=vec3(.085,.067,.114)*max(0.,dust-.41)*2.;
    sky=mix(sky,dark,night);
    vec2 sphere=horizon/max(.25,1.+h);
    vec2 star=sphere*188.,cell=floor(star);
    float n=fract(sin(dot(cell,vec2(23.47,45.7)))*30461.75);
    float px=clamp(length(fwidth(star)),.049,.55);
    float sparkle=1.-smoothstep(.016,.101+px*.4,length(fract(star)-vec2(.2+n*.6,.25+.5*fract(n*13.))));
    sky+=sparkle*smoothstep(.908,.995,n)*night*vec3( .65,.773,.89)*(1.-.83*storm);
    float haze=smoothstep(.5-.17*storm,.78-.25*storm,dust+.096*(.5-h));
    sky=mix(sky,mix(vec3(.915,.923,.94),vec3(.092,.142,.203),night),haze*(.62+.29*storm));
    // Three independent folds. The lower edge is sharp; the taller, violet
    // rays diffuse upwards. Integer frequencies close at the north seam.
    for(int i=0;i<3;i++){
      float f=float(i),a=az+f*1.87;
      float r=a+.052*sin(9.*a+1.54*t)+.018*sin(23.*a-.94*t)+.026*sin(t*.41+f);
      float base=.093+.154*f+.083*sin(3.*r+t*.77)+.035*cos(8.*r-t)
        +.011*sin(23.*r+1.63*t)+.026*cos(5.*a-t*.36);
      float u=h-base;
      float fold=sin(23.*r-t)*.23+.69+.19*sin(5.*a+t);
      vec2 sampleAt=vec2(sin(r+h*.073),cos(r+h*.073));
      float fil=textureLod(tNoise,sampleAt*.276+vec2(.007*t),.3).r;
      float curtain=textureLod(tNoise,sampleAt*.058-vec2(.021*t),.44).g;
      float intensity=clamp(.78+1.78*(curtain-.46)+.85*(fil-.5),.12,1.52);
      float ray=smoothstep(-.017,.013,u)*exp(-max(0.,u)*(8.7-2.8*fil))*intensity;
      float rim=exp(-abs(u)*50.)*.247;
      vec3 hue=mix(vec3(.096,.981,.588),vec3(.081,.56,.596),f*.4);
      hue=mix(hue,vec3(.682,.21,.784),smoothstep(.062,.26,u+.031*f));
      float band=(ray*.74+rim+.108*exp(-abs(u)*5.))*max(fold,.19)*(1.-.148*f);
      sky+=hue*band*uArctic.z*night*(1.-.87*storm);
    }
    // Successive contours of a distant fjord. Strata and narrow snow
    // gullies survive at eye level without a blurred band at the skyline.
    vec2 relief=textureLod(tNoise,cloudPt*2.44,0.).rg;
    float grit=textureLod(tNoise,cloudPt*5.83,.13).r-.5;
    for(int i=0;i<3;i++){
      float f=float(i),a=az+.754*f;
      float line=.046+.043*cos(6.*a)+.032*abs(sin(14.*a))+.011*sin(37.*a)+.005*sin(97.*a)+.002*sin(a*264.)-.039*f;
      float gully=a+.016*sin(a*13.+h*19.)+.005*cos(a*34.-h*41.)+.004*(relief.x-.5);
      float chutes=sin(gully*81.+h*54.+.8*cos(a*147.))*.26+.15*sin(gully*261.-h*201.)+
        .16*cos(a*113.-h*12.)+.76*(relief.y-.5)+.22*grit;
      line+=.0016*sin(a*581.)+.001*cos(a*1357.)+.0004*cos(a*2791.);
      float crest=smoothstep(.008,.014,line-h+.032*chutes+.019*grit);
      float facing=.75+.051*sin(17.*a)+.196*chutes+.116*grit;
      vec3 paint=mix(mix(vec3(.625,.625,.615),vec3(.932,.981,.997),uArctic.x),vec3(.356,.472,.571)-.064*f,crest);
      paint=mix(paint*.84,paint*facing,1.-.135*f);
      paint=mix(paint,paint*vec3(.164,.256,.42)+.022-.008*f,night);
      sky=mix(sky,paint,1.-smoothstep(line-.0008,line+.0008,h));
    }
    gl_FragColor=vec4(clamp(sky,0.,1.),1.);return;
  }
`
export const polarSurfaces=/* glsl */`
  case 115: case 116: case 117: case 118: case 121:{
    vec3 grain=texture2D(tNoise,coord*.08).rgb-.5;
    vec3 mottled=texture2D(tNoise,(vPos.xz+vPos.y*.23)/294.).rgb-.5;
    float steep=1.-abs(N.y);
    float threshold=m==115?.37:.78;
    float shelf=smoothstep(threshold-.139,threshold+.12,abs(N.y)+cloud*.32+fine*.11+mottled.g*.31);
    float snow=m==117?1.:shelf;
    if(m==118){
      vec4 flock=texture2D(tFlock,(vPos.xz+vPos.y*.63)/43.)-.5;
      vec3 foliage=normalize(N*.34+vec3(flock.g,.53,flock.r)+grain*.65);
      snow=.23+.76*smoothstep(.29,.87,foliage.y+.57*noise+1.08*flock.b-.19*(1.-vUv.y));
      N=foliage;
      base*=.627+.49*plant.r+vUv.y*.49+flock.g*.72;
    }
    if(m==121)snow=1.;
    if(m==116||m==115){
      vec2 t=vec2(vPos.x*.92+vPos.z*.67,vPos.y+vPos.x*.29+vPos.z*.23);
      vec4 vein=texture2D(tStone,t/vec2(158.,101.))-.5;
      vec3 stone=vec3(.346,.362,.397)*(.86+.38*noise+.34*cloud+.95*vein.b);
      vec3 heath=base*(.93+.57*cloud+.33*grain.r+.48*noise);
      base=mix(stone,heath,smoothstep(.61,.85,abs(N.y)+mottled.g*.23)*(m==115?1.:.13));
      N=normalize(N+(vec3(vein.r,.49*vein.g,vein.g)*.87+grain*.226)*(1.-shelf*.94));
    }
    vec3 powder=vec3(.868,.912,.961)*(.978+.065*cloud+.073*mottled.g+.079*grain.g+.037*fine);
    powder*=1.-steep*.089;
    if(m==118)powder*=.668+.217*vUv.y+.181*plant.r+.32*grain.g;
    base=mix(base,powder,snow*uArctic.x);
    N=normalize(N+grain*.079);
    spec=.015+.078*snow*uArctic.x;sharp=52.;
    emit=(m==118?.008:.024)*snow*dark*uArctic.x;
  }break;
  case 119:{
    vec2 w=vPos.xz;
    vec3 swell=texture2D(tNoise,w/vec2(194.,55.)).rgb-.5;
    vec3 rip=texture2D(tNoise,w/vec2(54.,11.)).rgb-.5;
    float streak=smoothstep(.16,.46,swell.g*.43+rip.r);
    N=normalize(vec3(.152*swell.x+.086*rip.x,1.,.118*swell.z+.134*rip.g));
    base*=.95+cloud*.325+swell.g*.165;
    base+=vec3(.079,.128,.165)*(1.-viewcos)+.058*streak;
    spec=.168;sharp=118.;refl=.019;
    float gleam=.074*streak+.17*fres+.059;
    base+=vec3(.021,.257,.174)*dark*uArctic.z*(1.-uArctic.y)*(.5+.5*cos(vPos.x*.004+swell.y));
    emit=gleam*(.5+dark);
  }break;
  case 120:{
    emit=1.24+.36*sin((uTime+uWalkTime)*8.7+vPos.x*1.1)+.35*cos((uTime+uWalkTime)*16.5+vPos.z);
    spec=0.;
  }break;
`
