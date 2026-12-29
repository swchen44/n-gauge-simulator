import * as T from 'three'
import {kit,random,ink,ash,black,green,brass,cream,lit} from './workshop.js'
import {pitches,pose,plan as P,vehicles,length} from './layout.js'

const PI=Math.PI,along=[0,0,PI/2],cross=[PI/2,0,0]
export function permanentWay(g){
  const count=Math.round(length/4.5),step=length/count,r=random(2114)
  // The 9 mm clear gauge is measured between inner rail faces.
  for(let i=0;i<count;i++){
    const {x,z,a}=pose(i*step)
    g.box(x,P.rail-2.15,z,1.86,1.45,17.7,r()<.48?0x514437:0x604f41,a)
    if(i%3)continue
    g.at(x,0,z,a,()=>{
      g.box(0,P.rail-4.65,0,step*3+.55,3.8,26,0x72695f)
      for(const t of [-1,1]){
        g.box(0,P.rail-.86,t*4.91,step*3+.24,1.12,.79,0x854e32)
        g.box(0,P.rail-.17,t*4.91,step*3+.28,.34,.82,0xcec7b6,0,'metal')
      }
      if(z===P.front&&x>610&&x<4410)return
      g.box(0,28.7,0,step*3+1.7,58,32,0x876652)
      g.box(0,56,0,step*3+2,5,36,0xb8a482)
    })
  }
  // Non-running display roads terminate inside the station.
  for(const z of [1510,1545]){
    g.box(1140,59.25,z,935,4,25,0x696055)
    for(let i=0;i<209;i++)g.box(680+i*4.4,61.8,z,1.7,1.5,17.7,0x534035)
    for(const s of [-1,1]){
      g.box(1140,63.3,z+s*4.91,924,1.4,.8,ash)
      g.box(1140+s*454,68,z,3,11,18,0xb04030)
    }
  }
}
const coachBody=0x995126,engine=0x134936,red=0xb63024
function wheel(g,x,r,drive){
  for(const s of [-1,1]){
    g.cyl(x,r,s*4.31,2*r,.99,0x443c32,cross)
    g.cyl(x,r,s*5.03,r*1.79,.58,drive?green:ash,cross)
    g.cyl(x,r,s*5.5,r*.41,1.42,brass,cross,'metal')
    if(drive)g.cyl(x,r,s*5.36,r*.61,.5,green,cross)
  }
}
function gear(g,len){
  g.box(0,6.45,0,len-3,2.3,17.7,black)
  for(const sign of [-1,1]){
    g.box(sign*(len/2-1.6),7.3,0,.85,2,17,red)
    for(const t of [-1,1])g.cyl(sign*(len/2-1.08),7.4,t*5.67,2.6,1.52,black,along)
  }
}
function engineBody(g){
  gear(g,78)
  for(const x of [18.7,29.6])wheel(g,x,3.73,false)
  for(const x of [-17,-1])wheel(g,x,6.33,true)
  g.box(-30,14.6,0,13,14.1,18.8,engine)
  g.box(-30,22,0,15.6,1.5,20.7,ash)
  g.cyl(4,14.62,0,12.32,54,engine,along)
  g.cyl(28,14.62,0,12.87,10.6,black,along)
  g.cyl(33.39,14.62,0,11.9,.73,ash,along)
  g.cyl(34.13,14.62,0,1.78,1.14,brass,along,'metal')
  for(let i=0;i<18;i++)g.orb(33.92,14.62+5.11*Math.cos(i*PI/9),5.11*Math.sin(i*PI/9),.38,0x9f8962,'metal')
  g.cyl(28,26.14,0,4.62,.56,brass,0,'metal')
  g.cyl(-12.4,21.72,0,3.5,3.53,0xa67932,0,'metal')
  g.cyl(-12.4,23.3,0,4.5,.66,brass,0,'metal')
  for(let i=-2;i<3;i++)g.cyl(10*i+1,14.62,0,12.64,.56,brass,along,'metal')
  g.cyl(28,23.1,0,3.85,7.6,black)
  g.cyl(28,26.92,0,5,1.06,ash)
  g.cyl(2,21.4,0,5.92,3.1,brass,0,'metal')
  g.orb(2,22.37,0,5.66,brass,'metal')
  for(const s of [-1,1]){
    const z=s*9.68
    g.box(-30,16.7,z,8.71,6,1,black)
    for(const y of [8.4,20.42])g.box(-30,y,z,13.1,.46,.34,brass)
    g.rod([-23,15,s*6.5],[30,15,s*6.5],.37,brass,'metal')
    g.box(2,8.2,s*8.8,64,.72,.64,brass)
    g.cyl(15.5,6,s*6.96,3.62,8.3,green,along)
    g.cyl(12,6,s*6.96,3.85,.66,brass,along,'metal')
    g.rod([21,14.51,s*6.81],[30,14.51,s*6.81],.29,brass)
    g.rod([34,15.87,s*4.61],[34,12.21,s*4.61],.29,brass)
    g.rod([34.64,14.62,0],[34.64,14.05,s*1.87],.34,brass)
    g.box(-30,16.71,z,1.02,6.72,1.04,brass)
    g.box(-30,20.05,z,10.72,.5,1.04,brass)
    g.box(-30,11.47,z,9.53,3.31,.59,0x873829)
    g.cyl(34.41,7.13,s*5.4,2.47,3.86,black,along)
    g.orb(34.5,9.58,z*.71,2.86,lit,'glow')
  }
}
function tender(g){
  gear(g,44)
  for(const x of [-12,0,12])wheel(g,x,3.97,false)
  g.box(0,12.94,0,38,10.5,18.6,engine)
  g.box(0,17.68,0,39,1,19.6,brass)
  for(const s of [-1,1]){
    g.box(0,12.8,s*9.45,35.8,8.4,.5,brass)
    g.box(0,12.8,s*9.72,35.2,7.8,.36,engine)
    g.at(0,12.84,s*10,s>0?0:PI,()=>g.enamel(0,0,0,5.8,5.8,'★'))
  }
  const r=random(224)
  for(let i=0;i<85;i++)g.place('leaf',r(-17,17),18+r(0,1.6),r(-7,7),3.3,3.38,3.89,black,r(0,5))
}
function carriage(g,lamps){
  gear(g,112)
  for(const t of [-36,36]){
    g.box(t,5,0,21,3.8,12.2,black)
    for(const x of [-6.3,6.3])wheel(g,t+x,3.55,false)
  }
  g.box(0,15.6,0,108,15.4,18.45,coachBody)
  g.box(0,23.9,0,109,1.7,20.02,0xe2dac6)
  g.box(0,25.05,0,101,1.25,12.96,0xbbae90)
  for(const s of [-1,1]){
    for(const y of [8.81,13.3,21.7])g.box(0,y,s*9.44,107,.5,.64,0xe0a658)
    for(let i=0;i<8;i++){
      const x=-46.2+i*13.2
      g.box(x,17.61,s*9.42,9.7,7.63,.53,cream)
      g.box(x,17.61,s*9.81,8.72,6.95,.37,i%3===1?0xba9159:0x394448)
      lamps.box(x,17.61,s*10.016,8.6,6.75,.04,i%3?0xffbc5e:0xffdc93,0,'glow')
      g.box(x,19.12,s*10.08,8.78,.41,.17,coachBody)
      if(i%3!==2)g.box(x-1.09,17.5,s*10.08,.27,7.21,.2,coachBody)
      g.box(x+4.94,14.95,s*9.72,.51,12.41,.68,0xd9a873)
      g.box(x,11.25,s*9.49,7.5,2.82,.58,0x82411c)
      g.box(x+3.5,13.1,s*9.82,1.63,.51,.48,brass)
    }
  }
  for(let i=0;i<6;i++)g.cyl(i*17.3-43,26.02,0,2.3,.9,ash)
}
export function train(root){
  const cars=pitches.map((_,i)=>{
    const body=new T.Group(),g=kit(body)
    if(i===0)engineBody(g)
    else if(i===1)tender(g)
    else{
      const light=new T.Group(),lamps=kit(light)
      light.name='compartment'
      carriage(g,lamps);lamps.finish();body.add(light)
    }
    g.finish()
    root.add(body)
    return body
  })
  const spin=couplingRods(cars[0])
  return (s)=>{
    const frames=vehicles(s)
    spin(s)
    for(const [i,p] of frames.entries()){
      cars[i].position.set(p.x,P.rail,p.z)
      cars[i].rotation.y=p.a
      if(i>=2)cars[i].getObjectByName('compartment').visible=p.x>P.arch[0]-13
    }
    return frames
  }
}

// Drive the wheel spokes and both linked rods from actual rail distance.
function couplingRods(body){
  function group(make){
    const part=new T.Group(),g=kit(part)
    make(g);g.finish()
    body.add(part)
    return part
  }
  const sides=[-1,1].map(sign=>{
    const z=sign*5.77
    const spokes=[-17,-1].map(x=>{
      const wheel=group(g=>{
        for(let i=0;i<8;i++)g.box(0,0,0,8.57,.42,.34,0x99a373,[0,0,i*PI/8])
      })
      wheel.position.set(x,6.33,z)
      return wheel
    })
    const rod=group(g=>{
      g.box(0,0,0,16,1.08,.53,0xc8c0a2,0,'metal')
      for(const x of [-8,8])g.cyl(x,0,0,1.86,.76,brass,cross,'metal')
    })
    const piston=group(g=>g.box(.5,0,0,1,.84,.54,0xaaa990,0,'metal'))
    return s=>{
      const a=-s/6.33+sign*PI/4
      for(const wheel of spokes)wheel.rotation.z=a
      const dx=3.31*Math.cos(a),y=6.33+3.31*Math.sin(a)
      rod.position.set(-9+dx,y,sign*6.27)
      piston.position.set(-1+dx,y,sign*6.94)
      piston.scale.x=Math.hypot(13-dx,6-y)
      piston.rotation.z=Math.atan2(6-y,13-dx)
    }
  })
  return s=>sides.forEach(turn=>turn(s))
}
// Wisps are translucent volumes rising from earlier points on the track.
// A paused or scrubbed journey can be drawn at exactly the same position.
export function exhaust(root){
  const r=random(468)
  const seed=Array.from({length:48},(_,i)=>[i/48,r(-1,1),r(-1,1),r(.74,1.23)])
  const vapour=new T.InstancedMesh(new T.SphereGeometry(.5,12,9),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying float edge;
      void main(){
        vec4 point=modelViewMatrix*instanceMatrix*vec4(position,1.);
        edge=max(0.,dot(normalize(normalMatrix*normal),normalize(-point.xyz)));
        gl_Position=projectionMatrix*point;
      }`,
    fragmentShader:`varying float edge;
      void main(){
        gl_FragColor=vec4(.94,.918,.85,.165*edge*edge*edge);
      }`
  }),seed.length)
  vapour.frustumCulled=false
  root.add(vapour)
  const mat=new T.Matrix4()
  return s=>{
    for(const [i,[t0,dx,dz,scale]] of seed.entries()){
      const t=(t0+s/139)%1
      const p=pose(s-11-t*121)
      const d=(3.7+t*23.8)*scale
      const fade=Math.min(1,(1-t)*5.8)
      mat.makeScale(1.24*d*fade,d*fade,d*fade)
      mat.setPosition(p.x+dx*t*11,P.rail+27.5+Math.pow(t,.81)*51+dx*t*5,p.z+dz*d*.37)
      vapour.setMatrixAt(i,mat)
    }
    vapour.instanceMatrix.needsUpdate=true
  }
}
