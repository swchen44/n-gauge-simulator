// Full-size furnishings use different length scales from a tiny chalet.
// Units in this shader are millimetres, including the widths of the boards.
// These finishes only run on the alpine room's wall and joinery materials.
export const furnishing=/* glsl */`
  if(m==87){
    vec2 local=vLocal.xz*vec2(vX.w,vZ.w);
    vec2 ctr=vPos.xz-local;
    vec4 seed=textureLod(tNoise,ctr/271.,0.);
    vec2 st=local+seed.rg*590.;
    // Flat-sawn boards. A changing depth to the heart of the tree bends
    // the latewood near the ends. Let pores run around an occasional knot.
    // Most boards are clear. Let the cut miss the pith, with just a few
    // knots showing in the middle of a board or trailing off one edge.
    vec2 k=local-vec2((seed.a-.5)*vX.w,(seed.g-.5)*414.);
    float knot=length(k*vec2(.54,1.))*(.69+1.41*seed.b);
    float shift=texture2D(tNoise,st/vec2(2187.,215.)).g-.5;
    float a=texture2D(tNoise,st/vec2(3911.,870.)).g;
    float warp=(1.-smoothstep(3.,70.,knot))*k.y*.64;
    float layer=local.y+warp+4.37*shift+7.*a+281.*seed.a-140.+local.x*(seed.r-.5)*.093;
    float heart=22.+13.*a+seed.g*19.+(22.+72.*seed.b)*square(local.x*.001+seed.r-.48);
    float depth=length(vec2(layer,heart));
    float jitter=texture2D(tNoise,vec2(st.x*.00158,depth*.046)).g;
    float ring=depth*(.167+.172*seed.g)+.219*jitter+.087*shift+.32*sin(depth*.181+a);
    float aa=1.-smoothstep(.129,.763,fwidth(ring));
    float band=1.-smoothstep(.046,.237,abs(fract(ring)-.5));
    float pore=texture2D(tNoise,vec2(st.x*.0036,layer*.071)).g-.5;
    float burl=1.-smoothstep(3.,16.,knot+sin(.845*knot)*1.3);
    float tone=.948+.142*(a-.5)+.178*shift-.119*(band-.25)*aa+.219*pore+.154*(jitter-.5);
    tone-=burl*(.209+.136*noise);
    base*=tone;
    base+=vec3(.071,.019,-.004)*(a-.5+.62*pore);
    vec2 seam=(.5-abs(vLocal.xz))*vec2(vX.w,vZ.w);
    float gap=min(seam.x,seam.y);
    base*=.79+.21*smoothstep(0.,2.5,gap+.44);
    N=normalize(N+vec3(.014*noise,0.,.046*pore+.022*(band-.5)*aa));
    spec=.037;sharp=51.;refl=.009+.052*fres;
  }else if(m==100){
    // Stained faces and end panels. The grain direction changes at the
    // edging strip. Use millimetres even on a narrow moulding.
    bool upright=vY.w>vX.w&&abs(N.y)<.87;
    vec2 st=abs(N.y)>.87?vPos.xz:abs(N.x)>.72?vPos.zy:vPos.xy;
    if(upright)st=st.yx;
    vec2 origin=vPos.xy-vLocal.xy*vec2(vX.w,vY.w);
    st+=textureLod(tNoise,origin/842.,0.).ba*581.;
    float drift=texture2D(tNoise,st/vec2(2088.,309.)).g-.5;
    float curl=texture2D(tNoise,st/vec2(748.,87.)).g-.5;
    float y=st.y+drift*13.+curl*1.72;
    float pore=texture2D(tNoise,vec2(st.x/185.,y/25.)).g-.5;
    float stripe=texture2D(tNoise,vec2(st.x/863.,y/10.+.08*pore)).g-.5;
    float stain=.978+.14*drift+.195*curl+.214*pore+.152*stripe+.037*fine;
    base*=mix(stain,1.,.53*step(base.r,base.g));
    spec=.063;sharp=47.;refl=.01+.059*fres;
  }else if(m==88){
    // White satin on the moving leaves. The shaded edge under each slat
    // stays ivory in daylight and takes the blue tint of evening.
    base*=.999+.035*cloud+.018*noise;
    if(vX.w>352.&&vX.w<375.&&vZ.w>74.){
      base*=.86+.15*smoothstep(-.45,.1,vLocal.z);
      base*=.789+.211*smoothstep(.0,.114,.5-abs(vLocal.x));
    }
    spec=.042;sharp=17.;refl=.022+.086*fres;
  }else if(m==89){
    float roller=texture2D(tNoise,coord/vec2(151.,510.)).g-.5;
    base*=1.+.077*roller+.033*fine+.028*noise;
    N=normalize(N+vec3(.013*noise,.015*roller,.015*fine));
    spec=.048;sharp=52.;refl=.039+.122*fres;
  }else if(m==90){
    float plaster=texture2D(tNoise,coord/1510.).g;
    float roller=texture2D(tNoise,coord/vec2(554.,1876.)).g;
    base*=.99+.067*(plaster-.5)+.038*(roller-.5)+.027*fine;
    spec=.007;
  }else if(m==91){
    emit=.45*day+max(uCeiling.x,max(uCeiling.y,uCeiling.z))*1.7;
    spec=.001;
  }
`

// The walls are outside the track shadow maps. Rectangular occluders give
// the deep frames, the shelf brackets and the shutter casing a soft contact
// penumbra even when looking along a wall through a coach window.
export const joineryLighting=/* glsl */`
  if(m==87){
    vec2 xy=vPos.xz;
    vec2 baseDist=abs(vec2(abs(xy.x)-1018.,xy.y+64.))-vec2(229.,359.);
    float under=1.-smoothstep(-4.,125.,max(baseDist.x,baseDist.y));
    float foot=1.-smoothstep(-3.,17.,max(baseDist.x,baseDist.y));
    vec2 skirting=uBounds.zw-abs(xy);
    float wall=1.-smoothstep(11.,166.,min(skirting.x,skirting.y));
    vec2 xz=abs((xy-vec2(1730.,-53.))/vec2(695.,915.));
    float pool=exp(-dot(xz,xz));
    float inside=1.-smoothstep(-288.,144.,max(abs(xy.x)-1418.,abs(xy.y)-616.));
    light*=1.028-.391*inside;
    light+=mix(uSky,vec3(.981,.951,.889),.37)*pool*(.023+.414*day)*uRoomLight;
    vec3 ray=reflect(-V,N);
    float reach=(uBounds.z-vPos.x)/max(.065,ray.x);
    vec2 source=vPos.zy+ray.zy*reach;
    float splay=1.-smoothstep(495.,1053.,abs(source.x));
    float pane=splay*(1.-smoothstep(495.,984.,abs(source.y-142.)));
    light+=pane*day*uSky*vec3(.231,.29,.324)*uRoomLight*(1.-inside);
    light*=(1.-.414*under)*(1.-.553*foot)*(1.-.448*wall);
    spec*=1.-.84*under;
    refl*=1.-.618*inside;
  }else if(m==100){
    // Light from the window is cut off by the worktop. A broad penumbra
    // and warm floor bounce replace the razor-sharp miniature sun shadow.
    float inner=1.-smoothstep(679.,897.,abs(vPos.x));
    float lip=1.-smoothstep(0.,291.,-258.-vPos.y);
    float kick=1.-smoothstep(7.,155.,vPos.y+906.);
    float opening=smoothstep(-327.,371.,vPos.z);
    float penumbra=(.712-.283*inner+.199*opening)*(1.-.496*lip)*(1.-.518*kick);
    vec3 diffuseWindow=mix(uSky,vec3(1.01,.864,.692),.5);
    vec3 bounced=diffuseWindow*day*uRoomLight*(.299+.118*N.x+.036*N.y)+uCeiling*.39;
    light=(.286*light+bounced)*penumbra;
    spec*=.64*penumbra;
    refl*=.72*penumbra;
  }else if(m==89){
    float rail=1.-smoothstep(-241.,-169.,vPos.y);
    float edge=1.-smoothstep(0.,18.,abs(vPos.y+228.));
    light=(.69*light+.124*uSky*day*uRoomLight+.16*uCeiling)*(1.-.24*rail-.055*edge);
  }else if(m==90){
    vec2 d=uBounds.zw-abs(vPos.xz);
    float corner=1.-smoothstep(-10.,535.,max(d.x,d.y));
    float skirting=1.-smoothstep(-801.,-706.,vPos.y);
    float sight=1.-smoothstep(1471.,1673.,vPos.y);
    float nearBench=1.-smoothstep(-118.,567.,vPos.y);
    float area=exp(-square((vPos.x-1762.)/1730.)-square((vPos.y-477.)/1431.));
    float pen=0.;
    if(abs(N.z)>.9){
      float x=vPos.z<0.?vPos.x:-vPos.x;
      float centre=vPos.z<0.?min(min(abs(x+1230.),abs(x+480.)),min(abs(x-270.),abs(x-1440.))):abs(x+1007.);
      float y=vPos.z<0.?768.:682.;
      vec2 v=vec2(centre-215.,abs(vPos.y-y+5.)-273.);
      float edge=length(max(v,vec2(0.)))+min(max(v.x,v.y),0.);
      pen+=.244*(1.-smoothstep(-6.,37.,edge));
      if(vPos.z<0.){
        float shelf=max(abs(x+1178.)-506.,abs(vPos.y-266.)-74.);
        float fall=max(abs(x+1161.)-521.,abs(vPos.y-226.)-87.);
        pen+=.131*(1.-smoothstep(-8.,90.,shelf))+.154*(1.-smoothstep(-12.,132.,fall));
        float printEdge=max(abs(x-610.)-1169.,abs(vPos.y+95.)-341.);
        pen+=.233*(1.-smoothstep(-6.,32.,printEdge));
      }else{
        float door=max(abs(x-1220.)-466.,vPos.y-1232.);
        pen+=.37*(1.-smoothstep(-3.,81.,door));
      }
    }else if(vPos.x<0.){
      float centre=abs(vPos.z);
      vec2 v=vec2(min(centre,abs(centre-805.))-215.,abs(vPos.y-774.)-273.);
      float edge=length(max(v,vec2(0.)))+min(max(v.x,v.y),0.);
      pen+=.244*(1.-smoothstep(-6.,37.,edge));
    }else{
      float edge=max(abs(vPos.z)-893.,abs(vPos.y-142.)-884.);
      pen+=.31*(1.-smoothstep(-6.,137.,edge));
    }
    light*=.853+.14*sight-.19*nearBench;
    light+=day*(.078+.283*area)*uRoomLight*uSky;
    light*=(1.-.34*corner)*(1.-.354*skirting)*(1.-pen)*(.81+.19*sight);
  }else if(m==88){
    if(vPos.x>uBounds.z-192.&&vPos.y>-766.&&vPos.y<1050.){
      float wash=1.-smoothstep(671.,934.,abs(vPos.z));
      light=light*mix(.519,.26,wash)+(.349+.362*wash)*uRoomLight*uSky*day;
    }
  }
`
