import * as T from 'three'
import {type Coast,cols,rows,seaLeft,seaRight,seaBack,seaFront,step,fitWaterSection} from './relief.ts'
import {type Item,Shop} from '../../render/workshop.ts'
import {rng,clamp} from '../../core/geometry.ts'
import {type Stage} from '../../render/stage.ts'
import {vertex} from '../../render/shaders.ts'
import {type Update} from '../../render/rails.ts'
import {high,waterline} from './tide.ts'

export const waterMode=104,muralMode=105,backdropMode=111
const waterCut=110
const coastFragment=/* glsl */`
varying vec4 vLook;
varying vec2 vTag,vUv;
varying vec3 vPos,vLocal;
uniform sampler2D tSelected,bed,weather;
uniform highp sampler2DShadow tFar;
uniform mat4 uFar;
uniform float uTime,uNight,uLamp,uSection,uSelected,uExposure;
uniform vec4 uDawn;
uniform vec3 uSun,uRoomLight,uSky;
float noise(vec2 p){return texture2D(weather,p/256.).r;}
float skies(vec2 st){
  mat2 b=mat2(1.753,-1.17,1.17,1.753);
  float f=.507*noise(st);
  st=b*st;f+=.261*noise(st);
  st=b*st;f+=.139*noise(st);
  st=b*st;f+=.073*noise(st);
  return f+.04*noise(b*st);
}
// Fixed projection centre over the layout. Each point on the paintwork
// keeps its colour as the viewer moves, while the room light can change.
vec3 mural(vec3 point,bool backdrop){
  vec3 p=point-vec3(0.,9.,278.);
  vec3 ray=normalize(p);
  float h=max(.0,ray.y);
  float evening=uDawn.w;
  vec3 sun=normalize(vec3(mix(-.6,.61,step(4.,uDawn.x)),.078+.55*uDawn.y,-1.));
  float glow=max(0.,dot(sun,ray));
  float light=smoothstep(.96,.999,glow);
  float dark=smoothstep(.23,1.06,uNight);
  vec3 sky=vec3(0.);
  if(ray.y<0.){
    float y=-ray.y,crease=noise(vec2(ray.x*51.,ray.y*452.));
    vec3 sea=mix(vec3(.563,.708,.748),vec3(.234,.466,.538),smoothstep(.0,.189,y));
    sky=(sea+crease*.062)*(1.-dark*.831)+light*vec3(.78,.281,.047)*evening*crease;
  }else{
    vec3 horizon=mix(vec3(.851,.894,.895),vec3(1.,.616,.336),evening);
    sky=mix(horizon,mix(vec3(.177,.443,.704),vec3(.32,.333,.52),evening),1.-exp(-4.81*h));
    // Independent artwork on the narrow, removable backscene. Compress
    // cloud spacing near its horizon without stretching the ends. The
    // larger room print wraps continuously across walls and ceiling.
    vec2 w=backdrop?vec2(p.x*.0055,2.-12.*log(1.+p.y*.007))
                   :ray.xz/(h+.132)*2.23+vec2(16.,4.);
    float clouds=skies(w+vec2(4.,21.));
    float edge=skies(w*2.08+vec2(47.,130.));
    float alpha=(backdrop?1.:.73)*smoothstep(.472,.685,.88*clouds+.12*edge)*smoothstep(0.,.14,h);
    vec3 grey=mix(vec3(.725,.784,.838),vec3(.99,.98,.931),smoothstep(.416,.594,edge));
    vec3 cloud=mix(grey,vec3(.96,.632,.532)*(.3+edge),evening);
    sky=mix(sky,cloud,alpha)+vec3(.342,.193,.053)*pow(glow,13.);
    sky=mix(sky,vec3(.047,.079,.171)+.059*clouds+vec3(.146,.185,.194)*exp(-11.*h),dark);
    // Keep the low sun on the table print, with a diffuse glow above it.
    float disc=backdrop?1.:smoothstep(.42,.5,sun.y);
    sky+=vec3(.46,.29,.12)*(light*(backdrop?.4:.12)+disc*smoothstep(.9994,.9999,glow))*(1.-dark);
    float line=.0007+.0007*sin(ray.x*224.);
    // A distant row of dunes breaks the otherwise level North Sea horizon.
    float dunes=.018*noise(vec2(36.*ray.x+27.*ray.z,147.));
    sky=mix(vec3(.427,.521,.501)*(1.-dark*.74),sky,smoothstep(dunes,dunes+.004,ray.y+line));
  }
  return sky;
}
void main(){
  if(vPos.y>uSection)discard;
  vec3 col;
  int mode=int(vLook.w+.5);
  if(mode==${waterCut}){
    // The exposed cut is polished tinted resin. A thin meniscus at the
    // waterline gives way to more absorption towards the channel bed.
    float depth=max(0.,-vLocal.y);
    float px=max(.25,fwidth(depth));
    vec3 surface=mix(vec3(.42,.67,.71),vec3(.84,.54,.32),uDawn.w);
    vec3 deep=vec3(.105,.298,.344);
    col=mix(deep,surface,exp(-depth*.065));
    col+=vec3(.225,.214,.174)*(1.-smoothstep(.0,.95+px,depth))*min(1.,1.2/px);
    col*=mix(vec3(1.),vec3(.256,.31,.403),uNight);
  }else if(mode!=${waterMode}){
    col=mural(vPos,mode==${backdropMode});
  }else{
    vec3 ray=normalize(vPos-cameraPosition);
    vec2 p=vPos.xz;
    vec2 map=(p+vec2(1102.5,532.5))/vec2(2205.,1285.);
    float floorY=texture2D(bed,map).r*100.-78.;
    float depth=max(.0,vPos.y-floorY);
    vec2 breeze=vec2(.784,-.623);
    mat2 spin=mat2(breeze,vec2(-breeze.y,breeze.x));
    vec2 q=spin*p;
    vec2 sweep=vec2(uTime*.94,uTime*.17);
    float swell=noise(q*vec2(.075,.021)+sweep*.254);
    float drift=noise(q*vec2(.032,.049)-sweep*.35);
    float chop=noise(q*vec2(.35,.102)+sweep+drift*.75);
    float small=noise(q*vec2(.72,.23)-sweep*1.43);
    float crest=.5+.5*sin(q.x*1.41+q.y*.261+swell*9.+drift*6.+small*1.53+uTime*3.14);
    float fade=smoothstep(.1,1.67,length(fwidth(p)));
    float ripples=(.35*crest+.4*chop+.25*small-.5)*(1.-.89*fade);
    float fresnel=pow(1.-clamp(-ray.y+.172*ripples,.0,1.),3.);
    float white=smoothstep(.55,.743,chop*.51+small*.26+crest*.23);
    float wet=smoothstep(.38,4.43,depth+.35*swell);
    vec3 deep=mix(vec3(.159,.342,.369),vec3(.118,.38,.456),drift);
    vec3 lit=mix(vec3(.278,.494,.498),deep,smoothstep(3.61,24.,depth));
    vec3 shallow=mix(vec3(.564,.523,.407),vec3(.617,.636,.532),swell);
    col=mix(shallow,lit,wet);
    vec3 light=mix(vec3(.683,.793,.844),vec3(1.,.619,.376),uDawn.w);
    float peak=pow(max(.0,1.-abs(ripples-.238)*4.02),5.);
    col=mix(col,light,.087+.657*fresnel+.063*swell+.069*white);
    col+=.241*ripples+.068*(drift-.5)+.023*(swell-.5);
    float foam=(1.-smoothstep(.13,1.42,depth+.23*chop))*(.09+.39*white);
    col=mix(col,vec3(.891,.859,.736),foam);
    vec3 rt=normalize(vec3(ray.x*.92+.11*ripples,-ray.y,ray.z));
    float strike=pow(max(.0,dot(rt,uSun)),13.);
    float sunset=smoothstep(.94,.998,dot(normalize(vec2(ray.x,ray.z+.001)),normalize(vec2(.62,-1.))))*uDawn.w;
    float glint=peak*(.041+strike*.32+sunset*.5)*(1.-fade);
    col+=glint*vec3(1.,.992,.916)+sunset*(.25+.17*white)*vec3(.865,.371,.154);
    vec3 sc=(uFar*vec4(vPos+vec3(0.,1.3,0.),1.)).xyz*.5+.5;
    col*=mix(.786,1.,texture(tFar,sc-vec3(0.,0.,.00036)));
    col=mix(col,col*vec3(.256,.31,.403),uNight);
    float trail=exp(-.019*abs(p.x-629.+ripples*61.))*(1.-smoothstep(-43.,81.,p.y));
    col+=vec3(.47,.268,.096)*trail*uLamp*white;
    // Match the water to the painted return cover at every tide. Leave
    // exposed sand and the near shoreline untouched.
    if(p.y< -408.){
      float seam=smoothstep(408.,528.,-p.y)*smoothstep(.0,3.6,depth);
      col=mix(col,mural(vPos,true),seam);
    }
  }
  col*=mix(vec3(.756),vec3(1.),clamp(uRoomLight*.91,.0,1.));
  int id=int(vTag.x+.5);
  if(uSelected>.5)col+=texelFetch(tSelected,ivec2(id%256,id/256),0).r*vec3(.414,.238,.048);
  gl_FragColor=vec4(col*sqrt(max(.05,uExposure)),1.);
}
`

export function sea(stage:Stage,ground:Coast,area:number,updates:Update[]){
  const bed=new T.DataTexture(Uint8Array.from(ground.data,v=>Math.round(clamp((v+78)/100)*255)),cols+1,rows+1,T.RedFormat)
  bed.minFilter=bed.magFilter=T.LinearFilter;bed.unpackAlignment=1;bed.needsUpdate=true
  const r=rng(17899)
  const weather=new T.DataTexture(Uint8Array.from({length:65536},()=>r(0,256)),256,256,T.RedFormat)
  weather.minFilter=T.LinearMipmapLinearFilter;weather.magFilter=T.LinearFilter
  weather.generateMipmaps=true;weather.wrapS=weather.wrapT=T.RepeatWrapping;weather.needsUpdate=true
  const solid=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:coastFragment,side:T.DoubleSide,
    blending:T.NoBlending,uniforms:{...stage.uniform,bed:{value:bed},weather:{value:weather}}})
  stage.roomCleanup=()=>{solid.dispose();weather.dispose();bed.dispose()}
  const surface=stage.catalog.add('water',[0,-35,322],[seaRight-seaLeft,.9,seaFront-seaBack],Math.ceil(area*.001))
  const canvas=(group:T.Group,item:Item)=>new Shop(stage.catalog,{...stage.materials,solid},group,0,item)
  const waves=new T.Group()
  const water=canvas(waves,surface)
  // Keep the section first in this single live mesh so its vertex range
  // can follow the tide. The visible and pick passes use identical edges.
  // Set the culling bound once for the deepest channel at high water.
  const bottom=Math.min(...ground.data.subarray(rows*(cols+1)))-high
  for(let i=0;i<cols;i++){
    const x=seaLeft+i*step
    water.face([[x,0,seaFront],[x,bottom,seaFront],[x+step,bottom,seaFront],[x+step,0,seaFront]],0x215363,waterCut)
  }
  // Two horizontal faces, either side of the dry track formation.
  for(const [a,b] of [[seaBack,104],[171,seaFront]]){
    water.face([[seaLeft,0,a],[seaLeft,0,b],[seaRight,0,b],[seaRight,0,a]],0x215363,waterMode)
  }
  const mesh=water.finish().children[0] as T.Mesh
  const positions=mesh.geometry.getAttribute('position') as T.BufferAttribute
  positions.setUsage(T.DynamicDrawUsage)
  mesh.geometry.computeBoundingSphere()
  const setLevel=(y:number)=>{
    if(y===waves.position.y)return
    waves.position.y=surface.pos[1]=y
    fitWaterSection(ground,y,positions.array as Float32Array)
    positions.needsUpdate=true
  }
  stage.sceneryLids.add(waves)
  setLevel(surface.pos[1])
  updates.push(r=>setLevel(waterline(r,stage.inspection?.sku)))
  return canvas
}
