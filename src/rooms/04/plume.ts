import * as T from 'three'
import {bodyAt,lengthOf,isInside,toSpeed} from '../../core/operation.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'

// Billows leave the stack at the engine's earlier position and then travel
// with the breeze. All running engines share one instanced draw call.
type Stacks=Record<string,[number,number]>
export function plume(stage:Stage,updates:Update[],stacks:Stacks={DEICH27:[24.58,28]},capacity=1){
  const n=25,plane=new T.PlaneGeometry()
  plane.setAttribute('iLook',new T.BufferAttribute(new Uint8Array(Array.from({length:4},()=>[0,0,0,32]).flat()),4))
  plane.setAttribute('iTag',new T.BufferAttribute(new Float32Array(8),2))
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:stage.uniform,
    vertexShader:/* glsl */`
      varying vec2 tex;
      varying float age,seed;
      uniform float uSolo;
      void main(){
        tex=uv;
        age=instanceMatrix[1][1];
        seed=float(gl_InstanceID);
        vec4 p=viewMatrix*instanceMatrix[3];
        p.xy+=position.xy*vec2(1.,.851)*instanceMatrix[0][0];
        gl_Position=uSolo>.5?vec4(2.,2.,2.,1.):projectionMatrix*p;
      }`,
    fragmentShader:/* glsl */`
      varying vec2 tex;
      varying float age,seed;
      uniform sampler2D tNoise;
      uniform float uNight,uSection;
      void main(){
        if(uSection<29.)discard;
        vec2 p=tex-.5;
        vec2 flow=p*.129+vec2(7.137*seed,.079*age);
        float fog=texture2D(tNoise,flow).g+.52*texture2D(tNoise,flow*2.45).b-.767;
        float edge=1.-smoothstep(.094,.436,length(p)+fog*.183);
        float a=edge*(1.-smoothstep(.031,.985,age))*(.34+fog*.244);
        vec3 tint=mix(vec3(.471,.443,.409),vec3(.93,.931,.926),.35+age-.179*fog);
        gl_FragColor=vec4(tint*(1.-uNight*.713),a);
      }`
  })
  const smoke=new T.InstancedMesh(plane,mat,n*capacity)
  smoke.name='steam-plumes'
  smoke.instanceMatrix.setUsage(T.DynamicDrawUsage)
  smoke.frustumCulled=false;smoke.renderOrder=2;smoke.layers.enable(2)
  stage.moving.add(smoke)
  const cleanup=stage.roomCleanup
  stage.roomCleanup=()=>{mat.dispose();cleanup?.()}
  const m=new T.Matrix4()
  updates.push(r=>{
    smoke.visible=false
    if(!stage.sceneryLids.visible)return
    let count=0,index=0
    for(const t of r.trains.values()){
      if(!stacks[t.stock.id])continue
      if(index===capacity)break
      const lead=t.stock.lengths[0],s=t.s+t.orientation*(lengthOf(t.stock)-lead)/2
      const [stack,top]=stacks[t.stock.id]
      const velocity=toSpeed(t.v,r.layout.scale)*t.dir
      for(let i=0;i<n;i++){
        const age=(r.time*.574+index*.413+i/n)%1
        const k=age*1.336
        const back=s-velocity*k
        if(isInside(t,back+stack*t.orientation))continue
        const p=bodyAt(t,back,lead).pose
        const breath=Math.sin(i*1.716)
        const x=p.x+stack*Math.cos(p.a)+k*(16+breath*4.25)
        const z=p.z+stack*Math.sin(p.a)-k*(6+breath*3.44)
        const y=p.y+top+k*(40+Math.cos(i*5.44)*6.76)
        const size=5.41+k*(42.68+9*breath)
        m.makeScale(size,age,1).setPosition(x,y,z)
        smoke.setMatrixAt(count++,m)
      }
      index++
    }
    smoke.count=count;smoke.visible=count>0;smoke.instanceMatrix.needsUpdate=true
  })
}
