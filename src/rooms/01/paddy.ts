import * as T from 'three'
import {Shop,M,tint,cast} from '../../render/workshop.ts'
import {PI,rng} from '../../core/geometry.ts'
import {bank,sides} from './joinery.ts'
import {Nursery} from './planting.ts'
import {elevation} from './tracks.ts'

const deck=elevation-7.3
// A small strip of planted fibres. Tips splay away from the root of each
// hill of rice, with a few bent to the same side. Duplicate strips can be
// turned end-for-end. Heights and shades are set separately for every row.
function sow(name:string,seed:number,wet:boolean) {
  const r=rng(seed),v:number[]=[],n:number[]=[],uv:number[]=[],idx:number[]=[]
  const plants=wet?6:7
  for(let i=0;i<plants;i++){
    const x=r(-.075,.075),z=(i+r(.38,.62))/plants-.5
    const h=r(.67,1.11)
    for(let j=0;j<8;j++){
      const a=j*2.4+r(-.34,.34)+1.13*i
      const reach=r(.14,.53),rise=h*(1.16-.72*reach)
      const c=Math.cos(a),s=Math.sin(a)
      const w=r(.036,.105)*(wet?.78:1.12)
      const point=(a:number,b:number,y:number,t:number)=>{
        v.push(x+c*a+s*b+y*.048,y,z+(a*s-b*c)*.202)
        n.push(.51*c,.9,.74*s)
        uv.push(t,y)
      }
      const k=v.length/3
      point(0,-w*.65,0,0)
      point(0,w*.65,0,1)
      point(reach*.39,-w,rise*.617,0)
      point(reach*.39,w,rise*.617,1)
      point(reach,0,rise,.5)
      idx.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  cast(name,geo)
}
sow('rice',157111,true)
sow('crops',2056,false)

export function paddy(g:Shop,n:Nursery,x:number,y:number,z:number,w:number,d:number,i:number){
  const r=rng(413+i*103+Math.abs(x))
  const wet=[0,1,5,6,7,9,10,11,13,16].includes(i)
  const c=wet?[0x88a638,0x89a648,0x80a24d,0xafb953,0x98ad41][i%5]:
    [0x79933b,0x708737,0x638641,0x96ae41,0x68803a,0x758b43][i%6]
  const part=g.kit('fields',[x,y,z],[w,y-deck,d],()=>{
    const h=y-deck+1.72
    g.box(0,-h*.5,0,w,h,d,0x756240,M.soil)
    g.box(0,.06,0,w-6,.38,d-6,wet?0x685138:0x6f5536,M.soil)
    for(const s of sides){
      g.box(0,.487,(d/2-1.58)*s,w,1.212,3.16,0x879047,M.flock)
      g.box((w/2-1.75)*s,.621,0,3.5,1.566,d,0x8b814b,M.flock)
    }
    const count=Math.floor((w-10)/(wet?2.89:3.89))
    const left=5-w/2,end=d/2-3
    if(wet)g.face([[left,.721,-end],[left,.721,end],[-left,.721,end],[-left,.721,-end]],
      0x7f9075,M.water,[[.019,0],[.031,0],[.008,0],[.003,0]])
    const height=wet?r(1.69,2.83):r(2.1,3.22),segments=6
    const length=(d-10)/segments
    for(let k=0;k<count;k++){
      const u=left+(k+.5)*((w-10)/count)+r(-.095,.095)
      const tone=tint(c,r(.92,1.07))
      if(!wet)g.box(u,.36,0,2.23,.49,d-9.24,0x735b41,M.soil)
      for(let j=0;j<segments;j++){
        if(r()<.008)continue
        const v=(j+.5-segments/2)*length
        const drift=.26*Math.sin(.077*v+.35*i)+r(-.111,.111)
        const tall=height*r(.86,1.16)
        g.shape(wet?'rice':'crops',u+drift,wet?.207:.5,v,wet?2.42:3.49,tall,length,
          tint(tone,r(.936,1.058)),M.crop,(j+k)%2===0?PI:0)
      }
    }
    if(i%3!==0)bank(g,[0,-8.58,-d*.5],w,8.76,PI,0x797365,1)
    else bank(g,[0,-h,-d*.5],w,h,PI,0x7d7967,1)
    for(let k=0;k<6;k++){
      const u=r(-w*.47,w*.47)
      n.bush(u,1.01,d*.5-1,r(3.1,8.22),r(2.1,5.43))
    }
    // Small islands of greener growth soften the edges of the bund.
    for(let j=0;j<73;j++){
      const u=r(-w*.48,w*.48),v=(d/2-r(1.12,2.11))*(j%2?1:-1)
      const span=r(.87,1.36)
      g.shape('crops',u,1.06,v,span,r(.67,1.31),r(1.09,4.35),
        tint(0x6c8733,r(.73,1.18)),M.crop,PI*.5+r(-.39,.39))
    }
  },0,w*d*60/1e6)
  const wall=i%3===0?4.72:8.76
  part.materials=[{sku:'masonry',qty:w*(wall+3)*1.08/1e6}]
  if(wet)part.materials.push({sku:'water',qty:(w-10)*(d-6)*.471/1000})
}
