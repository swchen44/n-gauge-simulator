import {offset,type V3} from '../../core/geometry.ts'
import type {Circuit} from '../../core/types.ts'
import {circuits,vaultFlare} from './tracks.ts'
import {bank} from './outline.ts'
import {crossAt,Relief,spanAt} from './relief.ts'
import {wiring} from './wiring.ts'
import {bridgePlans} from './bridgeplan.ts'

import {sole,bedBottom,cap,thick,makeRiser,type Riser} from './risers.ts'

function sides(x:number,z:number){
  return crossAt(x,z,83).map(v=>{
    // Keep the loading gauge, the masonry, and room for trackside posts.
    const gallery=23.4*vaultFlare(v.route,v.s)
    const mouth=Math.abs(v.cover)<26
    const r=mouth?35:v.buried?23+gallery:24
    const h=mouth?56:v.buried?46+gallery*.2:42
    return {x:v.d-r,y:v.pose.y+h}
  })
}

export function supports(land=new Relief()){
  const frames:Riser[]=[],legs:V3[]=[],cables=[...wiring.values()].map(p=>p.route[0])
  const piers=bridgePlans.flatMap(q=>q.supports)
  // Start with the lower pair. A cantilever on a higher turn must have
  // somewhere to put its foot, clear of existing soles and feeder holes.
  for(const i of [2,3,0,1]){
    const line=circuits[i],path=line.path,n=Math.ceil(path.length/(i===1?97:103))
    let count=0
    function solve(s:number,skew:number):Riser|undefined{
      const gap=spanAt(line,s)
      if(gap> -12)return
      const rail=path.at(s),top=rail.y-bedBottom
      const yaw=rail.a+skew,axis={...rail,a:yaw}
      if(cables.some(([x,,z])=>Math.hypot(x-rail.x,z-rail.z)<16))return
      const heights=new Map<number,{under:number,above:number}>()
      function height(off:number){
        let data=heights.get(off)
        if(!data){
          const [x,,z]=offset(axis,0,0,off)
          const below=sides(x,z).filter(v=>v.y<rail.y+6&&v.x<11)
          data={under:Math.max(-Infinity,...below.map(q=>q.y)),above:land.height(x,z)}
          heights.set(off,data)
        }
        return data
      }
      const toe=(k:number):V3=>{
        const [x,,z]=offset(axis,0,0,k)
        return [x,sole,z]
      }
      function foot(k:number){
        const [x,,z]=toe(k)
        if(bank(x,z)<24||legs.some(p=>Math.hypot(p[0]-x,p[2]-z)<37)||
            cables.some(p=>Math.hypot(p[0]-x,p[2]-z)<24))return false
        // Reserve space for the full shoe on the bottom board, including
        // the first post outside each approach. Test both local axes.
        for(const pier of piers){
          const dx=x-pier.foot[0],dz=z-pier.foot[2]
          if(Math.abs(dx)>43||Math.abs(dz)>43)continue
          const separate=[yaw,yaw+Math.PI/2,pier.yaw,pier.yaw+Math.PI/2].some(t=>{
            const reach=(a:number,l:number,w:number)=>(Math.abs(Math.cos(a-t))*l+Math.abs(Math.sin(a-t))*w)/2
            return Math.abs(Math.cos(t)*dx+Math.sin(t)*dz)>reach(yaw,thick,34)+reach(pier.yaw,pier.length,pier.width)+2
          })
          if(!separate)return false
        }
        if(sides(x,z).some(v=>v.y<rail.y+6&&v.x<15))return false
        // The head block passes above the lower tunnel. Refuse a long
        // arm that would be visible in the finished cliff face.
        for(let d=Math.min(0,k)-14;d<=Math.max(0,k)+14;d+=4){
          const {under,above}=height(d)
          if(under>top-cap-.43||above<top+1.25)return false
        }
        return true
      }
      let offsets:number[]=[]
      if(foot(0))offsets=[0]
      else{
        const arms:number[]=[]
        for(const side of [-1,1]){
          for(let k=6;k<=186;k+=4)if(foot(k*side)){arms.push(k*side);break}
        }
        if(!arms.length)return
        arms.sort((a,b)=>Math.abs(a)-Math.abs(b))
        offsets=Math.abs(arms[0])>=42&&Math.abs(arms[1])<=Math.abs(arms[0])+47?arms:[arms[0]]
      }
      const left=Math.min(0,...offsets)-14,right=Math.max(0,...offsets)+14
      // Test both corners of an oblique crosshead against the finished
      // terrain. A centreline test alone can leave a tip in the open.
      if(offsets[0]||skew){
        const m=Math.ceil((right-left)/4)
        for(let i=0;i<=m;i++)for(const edge of [-9,9]){
          const [x,,z]=offset(axis,edge,0,left+i*(right-left)/m)
          if(land.height(x,z)<top+1.36)return
        }
      }
      const feet=offsets.map(toe)
      for(const r of frames){
        if(Math.abs(r.rail.x-rail.x)>330||Math.abs(r.rail.z-rail.z)>330)continue
        if(Math.abs(r.top-top)<cap+1){
          const a=offset(axis,0,0,(right+left)/2)
          const b=offset({...r.rail,a:r.yaw},0,0,(r.right+r.left)/2)
          const shadow=(t:number,span:number)=>Math.abs(Math.cos(t))*thick/2+Math.abs(Math.sin(t))*span/2
          const separate=[yaw,yaw+Math.PI/2,r.yaw,r.yaw+Math.PI/2].some(t=>
            Math.abs(Math.cos(t)*(a[0]-b[0])+Math.sin(t)*(a[2]-b[2]))>
              shadow(yaw-t,right-left)+shadow(r.yaw-t,r.right-r.left)+1)
          if(!separate)return
        }
        const under=r.top<top,head=under?r.rail:rail,angle=under?r.yaw:yaw
        const l=under?r.left:left,h=under?r.right:right
        const c=Math.cos(angle),u=Math.sin(angle)
        for(const [x,,z] of under?feet:r.feet){
          const dx=x-head.x,dz=z-head.z,d=c*dz-u*dx
          if(Math.abs(c*dx+u*dz)<24&&d>l-15&&d<h+15)return
        }
      }
      return makeRiser('',line,s,skew,offsets)
    }
    for(let j=0;j<n;j++){
      const at=(j+.5)*path.length/n
      if(spanAt(line,at)>=0)continue
      let best:Riser|undefined,score=Infinity
      for(const skew of [0,.5,-.5,.91,-.91,1.22,-1.22,1.39,-1.39,.74,-.74,.25,-.25,.38,-.38,.62,-.62]){
        if(skew&&score<47)break
        for(const d of [0,-12,12,-24,24,-33,33,-40,40]){
          if(Math.abs(d)*1.32>score)break
          const r=solve(at+d,skew)
          if(!r)continue
          const cost=Math.abs(r.offsets[0])+Math.abs(d)*1.32+Math.abs(skew)*31
          if(cost<score){best=r;score=cost}
        }
      }
      if(!best)continue
      best.id='R-'+line.id+String(++count).padStart(2,'0')
      frames.push(best);legs.push(...best.feet)
    }
  }
  return frames.sort((a,b)=>a.line.id.localeCompare(b.line.id)||a.s-b.s)
}
