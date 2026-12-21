import * as T from 'three'
import {cast,M,Shop,mix,tint} from '../../render/workshop.ts'
import {rng,clamp,smooth,type V3} from '../../core/geometry.ts'
import {channel,riverWidth,fBm,waterLevel,type Ground} from './terrain.ts'
import {Nursery} from './planting.ts'

// Three near-orthogonal sets of joints and a chipped lip. The plaster
// patterns are tapered, not stretched rounded stones. A shallow notch
// holds dark wash and three vertex weights mark the dry-brushed ridges.
const top=.475
const patterns=17
for(let model=0;model<patterns;model++){
  const r=rng(41821+179*model)
  const points:number[]=[],uv:number[]=[],normals:number[]=[]
  const corners:V3[]=[]
  const split=r(.15,1),leanX=r(-.206,.114),leanZ=r(-.138,.171)
  // Undercut one or two sides along another plane. Alternate between
  // freshly split joints and banks worn smooth by the current.
  const eroded=r()<.475
  const corner=Array.from({length:4},()=>r(.043,eroded?.323:.188))
  const face=Array.from({length:4},()=>r(.393,.493))
  for(let i=0;i<4;i++){
    const a=i*Math.PI*.5,u=Math.cos(a),v=Math.sin(a)
    const x=face[i],notch=r(.008,.074)
    const f=(i+3)%4,first=-face[f]+corner[f],last=face[(i+1)%4]-corner[i]
    const l=r(first+.051,last-.049)
    const cuts=[[first,x-r(.007,.082)],[l-.027,x],[l,x-notch],[l+.013,x-.006],[last,x-r(.005,.098)]]
    for(const [w,d] of cuts)corners.push([u*d-w*v,r(-.027,.023),w*u+d*v])
  }
  const tiltX=r(-.264,.255),tiltZ=r(-.131,.218)
  const seam=r(-.22,.21)
  const rows=[
    [-.5,r(.74,.94),.6],[-.336,1,.81],[seam-.009-.026*split,.99,1.045],
    [seam,.99-.08*split,.958-.421*split],[seam+.011+.023*split,.988,1.027+.074*split],
    [.32,.994,1.028],[.417,r(.748,.952),1.146],[.461,r(.419,.734),1.065]
  ]
  const slip=r(-.19,.225),motion=r(-.117,.16)
  const rings=rows.map(([y,k,v],i)=>corners.map(([x,a,z],j)=>{
    const s=clamp((y+.5)*.87)
    const edge=(j%5===2?.815:1)
    const joint=(i>=2&&i<=4)?leanX*x*.73+leanZ*z*.72:0
    const h=y+(tiltX*x+tiltZ*z)*(.842+y*.31)+a*(i===7?.26:1.03)+joint
    const breakage=(i===5||i===0)?r(-.119,.031):r(-.011,.011)
    const beveled=eroded?1.101-(x*x+z*z)*.934:1.12-(x*x+z*z)*.591
    const scale=(k+breakage)*beveled
    const loc=new T.Vector3(x*scale+slip*(s-.53),h,z*scale+motion*(s-.39))
    return {loc,tone:v*edge}
  }))
  const tri=(a:typeof rings[0][0],b:typeof a,c:typeof a)=>{
    const n=new T.Triangle(a.loc,b.loc,c.loc).getNormal(new T.Vector3())
    const m=n.dot(a.loc)<0?-1:1
    n.multiplyScalar(m)
    for(const {loc,tone} of [a,b,c]){
      points.push(...loc.toArray())
      const smooth=n.clone().lerp(loc.clone().normalize(),.234).normalize()
      normals.push(...smooth.toArray())
      uv.push(tone,0)
    }
  }
  const center={loc:new T.Vector3(0,top,0),tone:1.043}
  const bottom={loc:new T.Vector3(0,-.52,0),tone:.746}
  for(let j=0;j<corners.length;j++){
    const next=(j+1)%corners.length
    for(let i=1;i<rows.length;i++){
      const a=rings[i-1],b=rings[i]
      tri(a[j],b[j],b[next]);tri(a[j],b[next],a[next])
    }
    const t=rings.at(-1)!
    tri(center,t[next],t[j]);tri(bottom,rings[0][j],rings[0][next])
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  cast('granite'+model,g)
}

// Preserve the fractured rhythm along an outcrop. The ledge at the centre
// of each casting has a known elevation so small plants stay rooted.
export function scarps(g:Shop,ground:Ground){
  const stone=g.catalog.items.find(i=>i.sku==='rock')!
  const r=rng(720454),n=new Nursery(g,80012)
  g.use(stone,()=>{
    for(let k=0;k<1887;k++){
      const side=k%2?1:-1,x=r(-2492,-1437),v=r(18,102)
      const z=channel(x)+side*(riverWidth(x)+v)
      const y=ground.surface(x,z)
      if(y>62||y<waterLevel+3.55)continue
      const reach=Math.min(ground.low.at(x,z),Math.abs(ground.high.at(x,z)))-17.9
      const size=Math.min(r(6,31),.68*reach,.75*(2495+x))
      if(size<3.75)continue
      const fresh=smooth(72,27,v)
      const hue=mix(0x685f51,0xa39d94,clamp(.28+fresh*.33+fBm(x*1.66,z)*.65+r(-.22,.26)))
      const col=tint(hue,r(.77,1.19))
      const light=r()
      const a=r(-.31,.21)+.221*Math.sin(x/106)-.21
      const mass=r()<.68
      const height=size*(mass?r(1.08,2.12):r(.71,1.16))
      const width=size*(mass?r(.993,1.82):r(1.45,2.09))
      const level=y-height*r(.061,.251)
      const pattern=Math.floor(r(0,patterns))
      const step=size*r(.88,1.34)
      if(light<.193){
        g.shape('boulder',x,y-size*.11,z,size*1.32,size*1.14,size,col,M.cliff,[.21,a,-.32])
      }else{
        g.shape('granite'+pattern,x,level,z,width,height,step,col,M.granite,a)
        const summit=level+height*top
        if(r()<.225){
          const span=size*r(.39,.77)
          n.bush(x,summit-.081*span,z,span,span*r(.54,.85),mix(0x324622,0x7a8538,r(.1,.86)))
          if(r()<.51)n.tuft(x,summit-.035*span,z,2.4,23,0x667238)
        }
      }
    }
  })
}
