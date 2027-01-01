import * as T from 'three'
import {rng,smooth} from '../../core/geometry.ts'
import type {Railway} from '../../core/operation.ts'
import {currentJourney} from '../../core/launch.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'

export const snowfalls=['clear','light','heavy','storm'] as const
export type Snowfall=typeof snowfalls[number]
export type Weather={summer:boolean,snow:Snowfall,aurora:boolean}
const climates=new WeakMap<Railway,Weather>()
export function weather(rail:Railway){
  let state=climates.get(rail)
  if(!state){
    state={summer:false,snow:'light',aurora:true}
    climates.set(rail,state)
  }
  return state
}
// One wide field over the model and a finer periodic field around the
// rider. Re-centre only beyond the soft edge. A flake in sight is always
// at the same world coordinate for any camera rotation or translation.
const vertex=/*glsl*/`
attribute float seed;
uniform float uTime,uWalkTime,uHeight,uNight,uInside,uDarkBore;
uniform vec4 uArctic,uTrainLights[8];
uniform int uBeams;
varying float alpha,slant,light;
void main(){
  float wind=uArctic.y;
  bool nearView=seed>1.;
  float k=fract(seed);
  vec3 bounds=nearView?vec3(425.,366.,425.):vec3(5380.,1010.,2460.);
  vec3 anchor=nearView?cameraPosition:vec3(0.,360.,0.);
  float t=(uTime+uWalkTime)*(.63+.73*k);
  vec3 drift=vec3((3.+wind*wind*114.)*t+sin(t+k*41.)*4.2,-(23.+wind*31.)*t,(1.5+7.*wind)*t+sin(t*2.1+k*95.)*1.2);
  vec3 p=mod((position-.5)*bounds+drift-anchor+bounds*.5,bounds)-bounds*.5+anchor;
  vec4 eye=viewMatrix*vec4(p,1.);
  float r=length(p-cameraPosition);
  float fade=nearView?1.-smoothstep(124.,178.,r):smoothstep(92.,182.,r);
  fade*=smoothstep(5.+uInside*11.,17.+uInside*24.,r);
  if(!nearView)fade*=1.-smoothstep(606.,865.,p.y);
  if(uInside>.5 && (uDarkBore>.35||r<23.))fade=0.;
  if(abs(p.x)>2699.||abs(p.z)>1239.||p.y< -145.||p.y>875.)fade=0.;
  // The covered sections share their plan footprints with the 3D model.
  if((p.x> -1455.&&p.x< -885.&&p.z< -456.&&p.y<156.)||
     (p.x> -863.&&p.x< -665.&&p.z>536.&&p.z<666.&&p.y<56.))fade=0.;
  float px=(.338+.44*k+.145*wind)*uHeight*projectionMatrix[1][1]/max(1.,-2.*eye.z);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=clamp(px*(.92+wind*.58),1.78+wind*.24,10.5);
  if(fade<=0.)gl_Position=vec4(2.,2.,2.,1.);
  light=0.;
  for(int i=0;i<4;i++){
    if(i>=uBeams)break;
    vec3 d=p-uTrainLights[2*i].xyz;
    vec3 v=uTrainLights[2*i+1].xyz;
    float z=dot(v,d);
    float lamp=(1.-smoothstep(.08,.32,length(d-v*z)/max(.01,z)))*(1.-smoothstep(50.,220.,z));
    if(z>0.)light+=lamp;
  }
  slant=wind*wind;
  alpha=fade*(.52+.45*k)*(.86+light*.96)*clamp(.74+px*.236,0.,1.);
}`
const fragment=/*glsl*/`
uniform float uNight;
varying float alpha,slant,light;
void main(){
  vec2 p=gl_PointCoord-.5;
  float w=1.-smoothstep(.08,.52,length(vec2(p.x-slant*p.y*.65,p.y)));
  gl_FragColor=vec4(mix(vec3(.93,.965,1.),vec3(.73,.872,1.),uNight)+vec3(.7,.55,.21)*light,w*alpha);
}`
export function atmosphere(stage:Stage,rail:Railway,updates:Update[]){
  const climate=weather(rail),g=new T.BufferGeometry(),random=rng(1825)
  const points=48000,coords=new Float32Array(points*3),seeds=new Float32Array(points)
  for(let i=0;i<points;i++){
    seeds[i]=random()+(i%3===0?1:0)
    for(let j=0;j<3;j++)coords[3*i+j]=random()
  }
  g.setAttribute('position',new T.BufferAttribute(coords,3))
  g.setAttribute('seed',new T.BufferAttribute(seeds,1))
  const m=new T.ShaderMaterial({uniforms:stage.uniform,vertexShader:vertex,fragmentShader:fragment,transparent:true,
    depthTest:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
  const cloud=new T.Points(g,m)
  cloud.frustumCulled=false
  const field=stage.weather=new T.Scene()
  field.add(cloud)
  stage.roomCleanup=()=>{g.dispose();m.dispose()}
  const u=stage.uniform.uArctic.value
  let key=''
  updates.push(()=>{
    const {summer,snow,aurora}=climate
    const intensity=summer?0:snowfalls.indexOf(snow)
    const warmth=summer?1-smooth(0,1,stage.uniform.uDawn.value.y):0
    // Let the first curtains brighten as the middle coach clears the
    // shed. Use the train's position so a pause holds the reveal as well.
    const a=rail.trains.get('A'),exit=a?.route.tunnel?.[0]?.[1]
    const reveal=currentJourney(rail)==='aurora'&&a&&!a.laps&&exit!==undefined
      ?.14+.86*smooth(exit-90,exit+125,a.s):1
    u.set(summer?0:1,[0,.17,.59,1][intensity],aurora&&!summer?reveal:0,warmth)
    const state=[summer,snow,aurora,stage.profile].join('/')
    if(state===key)return
    key=state
    field.visible=intensity>0
    const count=[0,9400,26600,points][intensity]
    g.setDrawRange(0,Math.round(count*(stage.profile==='eco'?.42:stage.profile==='high'?1:.72)))
    stage.backdropChanged()
  })
}
