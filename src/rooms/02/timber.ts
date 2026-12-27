import * as T from 'three'
import {type V3,PI,rng,offset} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {type Bent,type BridgeWood,type Member,type Use,allowances,capTop} from './carpentry.ts'
import {linden} from './linden.ts'

const patina=0x43382c,oxide=0x644236,iron=0x534b3c,washer=0x594d42
const woodTone:Record<Use,number>={
  cap:0x62432f,sill:0x543b2c,post:0x725035,brace:0x916340,tie:0x65432b,
  girt:0x674631,wall:0x855d3f,packer:0x5f422f,stringer:0x62432d,edge:0x775139,walk:0x917156
}
const vec=(p:V3)=>new T.Vector3(...p)
const vertex=(p:T.Vector3)=>p.toArray() as V3
const axis=new T.Vector3(0,0,1)
const mat=new T.Matrix4(),rot=new T.Quaternion()

// Local length axis plus the two axes of the stock. Mitre the beams at
// the tangent plane of each bent. A post with batter needs a level end.
export function section(t:Member,bridge:BridgeWood){
  const [thickness,width]=linden[t.sku]
  const a=vec(t.a),b=vec(t.b),x=b.clone().sub(a).normalize()
  const y=vec(t.normal).cross(x).normalize(),z=x.clone().cross(y)
  const miter=(end:number)=>{
    const p=bridge.plan.seats[t.front?t.index:t.index+end].p
    if(t.use==='post')return vec(offset(p,0,1,0)).sub(vec(offset(p)))
    if(t.use==='stringer'||t.use==='edge'||t.use==='walk'||t.use==='girt')
      return vec(offset(p,1,0,0)).sub(vec(offset(p)))
    return x
  }
  const nA=miter(0),nB=miter(1)
  const end=(second:boolean,u:number,v:number)=>{
    const n=second?nB:nA
    const shift=-(u*y.dot(n)+v*z.dot(n))/x.dot(n)
    return (second?b:a).clone().addScaledVector(y,u).addScaledVector(z,v).addScaledVector(x,shift)
  }
  return {width,thickness,a,b,x,y,z,end}
}

function bolt(g:Shop,at:T.Vector3,normal:T.Vector3,r:number,plate:number){
  rot.setFromUnitVectors(axis,normal)
  g.at(vertex(at),rot,()=>{
    g.box(0,0,.051,plate,plate,.107,washer,M.rust,[0,0,.071])
    g.cyl(0,0,.182,r,.196,iron,M.zinc,[PI/2,0,0])
    g.cyl(0,0,.311,r*.59,.147,0x88745b,M.steel,[PI/2,0,0])
  })
}

function timber(g:Shop,t:Member,b:BridgeWood,rand:ReturnType<typeof rng>){
  const sectionData=section(t,b)
  const {width,thickness,a,x,y,z,end}=sectionData
  const w=width*.5,h=thickness*.5,k=Math.min(w,h)*.096
  const corners=[[-w+k,-h],[w-k,-h],[w,-h+k],[w,h-k],[w-k,h],[-w+k,h],[-w,h-k],[-w,-h+k]]
  const A=corners.map(([u,v])=>vertex(end(false,u,v)))
  const B=corners.map(([u,v])=>vertex(end(true,u,v)))
  const base=tint(woodTone[t.use],rand(.828,1.174)*(b.id==='S1'?.937:1.031))
  const tail=tint(base,.763)
  const uv=corners.map(([u,v])=>[u,v])
  g.face(A.slice().reverse(),tail,M.wood,uv.slice().reverse())
  g.face(B,tail,M.wood,uv)
  // Leave a narrow hand-sanded edge. UV coordinates use actual mm
  // along the member, including on a diagonal in a curved bay.
  const phase=rand(0,83)
  let v=rand(0,64)
  for(let i=0;i<8;i++){
    const j=(i+1)%8,v1=v+Math.hypot(corners[j][0]-corners[i][0],corners[j][1]-corners[i][1])
    const t0=phase+t.length
    g.face([A[i],A[j],B[j],B[i]],i%2?tint(base,1.126):base,M.trestle,[[phase,v],[phase,v1],[t0,v1],[t0,v]])
    v=v1
  }
  if(t.use==='wall'||t.use==='brace'||t.use==='tie'){
    const d=t.side,z1=z.clone().multiplyScalar(d)
    const back=t.use==='tie'?1.32:.615
    for(const s of [back,t.length-back]){
      bolt(g,a.clone().addScaledVector(x,s).addScaledVector(z,d*h),z1,.431,.747)
    }
  }
  if(t.use==='post'){
    for(const u of [-1,1]){
      const p=a.clone().addScaledVector(z,h*u).addScaledVector(x,.561)
      bolt(g,p,z.clone().multiplyScalar(u),.431,.741)
    }
    // A short blackened steel shoe around the bottom of the pile.
    const p=a.clone().addScaledVector(x,t.length-.444)
    rot.setFromRotationMatrix(mat.makeBasis(x,y,z))
    g.at(vertex(p),rot,()=>{
      g.box(0,0,0,.634,width+.121,thickness+.121,oxide,M.rust)
      for(const f of [-1,1])g.cyl(0,0,(h+.127)*f,.374,.184,iron,M.zinc,[PI/2,0,0])
    })
  }
}

function bent(g:Shop,b:BridgeWood,t:Bent,rand:ReturnType<typeof rng>){
  const {p,f,legs}=b.plan.seats[t.index],center=offset(p,0,-f-1.5)
  const item=g.catalog.add('bent',center,[5.343,f+1.5-capTop,2*legs[3].w+5.52],1,p.a,
    [b.plan.span.id,b.plan.span.id],t.site)
  item.materials=allowances(t.members)
  // Sight lines through the gorge. At its shallow western lip the bank
  // rises above the sill on both outer faces. Look between the tracks.
  const west=t.index<=3,high=b.id==='S1',rear=b.id==='S6'
  const drop=-(f+capTop)*.508
  const [u,v,w]=high?[t.index===7||t.index===24?13:-16,8,56]:
    rear&&t.index===13?[-15,5,24]:
    west?[14,4,rear?25:-25]:
    rear?[Math.max(-34,Math.min(78,58-p.x*.53)),13,-Math.min(79,f*1.25)]:
    [Math.max(-58,Math.min(43,-p.x*.416)),23,Math.min(136,f*1.03)]
  const fov=360/Math.PI*Math.atan2(Math.max(17.5,f*.574),Math.hypot(u,v,w)-11)
  item.inspection={id:'inspect',name:['木棧橋排架','Timber trestle bent'],eye:offset(p,u,drop+v,w),
    target:offset(p,0,drop,0),fov,aperture:Math.hypot(u,v,w)*.0012}
  g.use(item,()=>{
    for(const m of t.members)timber(g,m,b,rand)
    g.along(p,()=>{
      const wet=b.id!=='S1'&&f>106
      for(const {w,footing} of legs){
        const top=-f-1.485,bottom=1.14-f-footing
        g.box(0,(top+bottom)/2,w,wet?7.87:5.9,top-bottom,wet?8.12:5.33,0x898376,wet?M.ashlar:M.concrete)
        if(wet)g.box(0,top-.713,w,8.51,1.419,8.71,0xaea68f,M.concrete)
        g.box(0,top,w,3.547,.276,3.577,patina,M.rust)
        for(const s of [-1,1])g.cyl(s*1.61,top+.234,w,.374,.436,iron,M.steel)
      }
    })
  })
}

export function timberwork(g:Shop,b:BridgeWood){
  const {seats,span}=b.plan,rand=rng(1183+seats.length+(b.id==='S5'?14:0))
  const timbers=b.bay.flat()
  for(const m of timbers)timber(g,m,b,rand)
  for(const frame of b.bents)bent(g,b,frame,rand)
  for(const {p} of [seats[0],seats.at(-1)!])g.along(p,()=>{
    g.box(0,-20.101,0,8.7,19.251,27,0x938979,M.ashlar)
    g.box(0,-capTop-1.153,0,10,2.319,29,0xb9af97,M.concrete)
  })
  g.source.materials=[...allowances(timbers),{sku:'wire',qty:.0028*(span.to-span.from)}]
}
