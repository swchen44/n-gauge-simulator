// Dimensions are in model mm. Filter the joints out individually below
// one pixel, preserving the colour variation across a whole roof or wall.
export const coastFinishes=/* glsl */`
  case 106: {
    vec2 p=vec2(abs(N.x)>abs(N.z)?vPos.z:vPos.x,vPos.y);
    vec2 st=p/vec2(1.621,.542);
    vec2 dw=clamp(.61*fwidth(st),.002,.53);
    st.x+=mod(floor(st.y),2.)*.5;
    vec2 cell=floor(st),sg=fract(st)-.5;
    vec2 line=1.-smoothstep(vec2(.021,.067)-dw,vec2(.039,.087)+dw,.5-abs(sg));
    vec2 fade=1.-smoothstep(.18,.56,dw);
    line=mix(vec2(.056,.147),line,fade);
    float pale=texture2D(tNoise,cell*vec2(.01261,.0261)).r-.5;
    float rust=texture2D(tNoise,cell*vec2(.0171,.0378)).b-.5;
    float mortar=max(line.x,line.y);
    base*=(.947+noise*.138+fine*.157+cloud*.21+.44*pale)*vec3(1.+rust*.21,1.-rust*.39,1.-.23*rust);
    base=mix(base,vec3(.715,.638,.542)*(.934+.21*fine),mortar*.642);
    N=normalize(N+vec3(N.z*sg.x*line.x*.35,sg.y*line.y*.55,N.x*sg.x*line.x*.35)*fade.y);
    spec=.014;
  }break;
  case 107: {
    vec2 p=vUv;
    float ridge=texture2D(tNoise,p/vec2(36.,149.)).g-.5;
    float fibre=texture2D(tNoise,p/vec2(14.,111.)+ridge*.006).r-.5;
    float spike=texture2D(tNoise,p/vec2(48.,266.)+fibre*.008).b-.5;
    base*=.962+fibre*.71+spike*.292+noise*.13+ridge*.35+fine*.14+cloud*.27;
    base+=vec3(.097,.037,-.023)*(fibre+ridge);
    N=normalize(N+vec3(.34*fibre,.17*ridge,.19*spike));
    spec=.009;
  }break;
  case 108: {
    vec2 uv=vUv/vec2(1.62,1.94);
    float fade=1.-smoothstep(.12,1.34,length(fwidth(uv)));
    float cut=fract(uv.y);
    float arch=cos(6.28318*uv.x);
    float tile=texture2D(tNoise,(floor(uv)+.5)*.0271).r-.5;
    base*=.944+.195*noise+.221*fine+.35*tile+.233*cloud+
      fade*(.115*arch+.134*cut-.353*(1.-smoothstep(.0,.182,cut)));
    N=normalize(N+vec3(.27*sin(uv.x*6.283),cut*.27-.13,N.z*.12*arch)*fade);
    spec=.043;sharp=34.;
  }break;
  case 109: {
    vec2 p=vPos.xz;
    float dist=length(fwidth(p));
    float s=texture2D(tNoise,p/162.+.182*cloud).g-.5;
    float textureBand=texture2D(tNoise,p/vec2(152.,41.)+vec2(.02*s,.037*cloud)).r-.5;
    float strip=sin(p.y*1.314+.58*p.x+2.1*sin(p.x*.128+p.y*.032)+noise*1.44+s*5.89+3.23*cloud);
    float sheen=1.-smoothstep(-43.,-26.,vPos.y);
    float aa=1.-smoothstep(.6,3.47,dist);
    base*=.876+.146*fine+.129*noise+.262*textureBand+.13*s+aa*.051*strip;
    base=mix(base,vec3(.346,.329,.29),sheen*.362);
    N=normalize(N+vec3(textureBand*.109,0.,strip*.076)*aa);
    sharp=36.;spec=.052+.144*sheen;refl=.028+.164*sheen;
  }break;
`
