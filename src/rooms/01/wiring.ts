import { type V3,lerp } from '../../core/geometry.ts'
import { Shop,M } from '../../render/workshop.ts'
import type { Layout } from '../../core/types.ts'

import {controllers,packY,packZ,junction,switchOffset,westBypass,centreBypass,eastBypass} from './bench.ts'
export type CableRun={id:string,turnout:boolean,path:V3[],run:number,extensions:number,lead:number}
function distances(path:V3[]){
  let length=0
  return path.map(([x,y,z],i)=>{
    if(i>0)length+=Math.hypot(x-path[i-1][0],y-path[i-1][1],z-path[i-1][2])
    return length
  })
}
// Under the cross members. Detour clear of the three hatch openings that
// would lie across a direct run. The same path drives the drawing and count.
export function harness(layout:Layout){
  const runs:CableRun[]=[]
  for(const [i,c] of layout.circuits.entries()){
    for(const p of c.path.pieces){
      const turnout=p.name==='turnout'
      if(!turnout && !p.name?.startsWith('feed'))continue
      const t=c.path.at(p.s+(turnout?p.length/2:p.length))
      const x=controllers[i]+(turnout?switchOffset:p.name==='feed1'?-10.1:10.1)
      const vx=t.z>=0?t.x:t.x>1100?eastBypass:t.x< -780?westBypass:centreBypass
      const y=-278-i*5-(turnout?14:p.name==='feed1'?0:2)
      const z=874+i*18+(turnout?12:p.name==='feed1'?0:6)
      const start:V3=turnout?[x,packY+15,packZ-54]:[x,junction.y,junction.z-9.61]
      const path:V3[]=[start,[x,start[1],z],[x,y,z],[vx,y,z],[vx,y,t.z]]
      if(vx!==t.x)path.push([t.x,y,t.z])
      path.push([t.x,t.y-(turnout?6:1.4),t.z])
      const run=distances(path).at(-1)!
      // Ignore any free lead on the motor until measured. Leave 10 percent
      // for dressing and slack. The 24-818's factory lead is 900 mm long.
      const lead=turnout?0:900
      const extensions=Math.max(0,Math.ceil((run*1.1-lead)/900))
      runs.push({id:c.id+'-'+p.name,turnout,path,run,extensions,lead})
    }
  }
  return runs
}
export function underTable(g:Shop,layout:Layout){
  for(const x of controllers){
    g.kit('24-833',[x,junction.y,junction.z],[28,8,31],()=>{
      for(const d of [-1,0,1]){
        g.box(d*10.1,0,0,8.7,7.23,19,0xeee7ce,M.paint)
        g.box(d*10.1,0,-9.6,6.34,5.33,.24,0x494b4c)
        for(const q of [-1,1]){
          const c=q>0?0x274da4:0xe7e7dd
          g.tube([d*10.1+q*2,0,9.4],[q*2,-12,81],1.31,c)
          if(!d)g.tube([q*2,-12,81],[q*2,packY-junction.y+17,packZ-junction.z-62],1.31,c)
        }
      }
    })
  }
  for(const [key,{sku,anchor,length,note,route,turnout}] of cableSegments(layout)){
    const item=g.catalog.add(sku,anchor,[length,4,7],1,0,note,key)
    g.use(item,()=>{
      for(const d of [-1,1]){
        const tint=turnout?(d>0?0xb74c31:0x272225):(d>0?0x235384:0xe4e0d4)
        const lead=route.map(([x,y,z]):V3=>[x+d*.88,y+d*.77,z+d*.66])
        if(sku==='24-818'){
          const [x,y,z]=anchor
          // Turn out under the roadbed to reach the two rail shoes. Keep
          // the upper face below rail height even on the elevated loop.
          lead.pop()
          while(lead.length>1&&lead.at(-1)![1]>y-10)lead.pop()
          const end=z+4.775*d
          lead.push([x+d*.88,y-10,z+d*.66],[x,y-6,end],[x,y-1.39,end])
          g.box(x,y+.11,end,4.49,1.28,1.38,0x989997,M.steel)
          g.box(x,y-.64,end,4.77,.24,1.66,0x817059,M.clip)
          for(const side of [-1,1])g.box(x,y-.01,end+side*.75,4.54,.79,.137,0xc3b795,M.zinc)
          g.cyl(x,y-1.25,end,1.59,1.14,0x916744,M.steel)
        }
        for(let j=1;j<lead.length;j++){
          if(Math.hypot(...lead[j].map((x,k)=>x-lead[j-1][k]))<.001)continue
          g.tube(lead[j-1],lead[j],1.48,tint)
          if(j<lead.length-1)g.oval(...lead[j],1.5,1.5,1.5,tint)
        }
      }
      const [a,b]=route,angle=Math.atan2(a[0]-b[0],b[2]-a[2])
      g.at(a,angle,()=>{
        const colour=turnout?0x32383b:0xf5efd9,edge=turnout?0x161c21:0xb8ae97
        g.box(0,0,0,7.31,6.12,16.65,colour,M.satin)
        g.box(0,0,-6.27,7.74,6.49,.78,edge,M.satin)
        g.box(0,0,-5.87,7.82,6.58,.41,colour,M.satin)
        g.box(0,3.41,.27,3.1,.77,9.5,colour,M.satin)
        g.box(0,3.86,-3.97,3.19,.42,1.68,edge,M.satin)
        for(const d of [-1,1]){
          g.box(d*1.59,0,-8.36,2.18,2.83,.17,0x272626)
          g.box(d*1.59,0,-8.47,.78,2.09,.19,0xad9152,M.steel)
          g.box(3.66*d,.37,3.39,.19,2.61,3.14,edge)
        }
        for(let i=0;i<4;i++)g.box(0,3.87,i*1.14+.27,3.17,.27,.53,edge)
      })
    })
  }
}

type Segment={sku:string,anchor:V3,length:number,note:[string,string],route:V3[],turnout:boolean}
const cached=new WeakMap<Layout,Map<string,Segment>>()

// The same breaks and bends are used for the meshes, pins and printed map.
export function cableSegments(layout:Layout){
  const old=cached.get(layout)
  if(old)return old
  const segments=new Map<string,Segment>()
  for(const {id,path,run,lead,turnout,extensions} of harness(layout)){
    const dist=distances(path)
    const cuts=extensions+(turnout?0:1)
    const pitches=[...Array<number>(extensions).fill(900),...(lead?[lead]:[])]
    function at(s:number):V3 {
      let i=1
      while(i<path.length-1 && dist[i]<s)i++
      const f=(s-dist[i-1])/(dist[i]-dist[i-1])
      return path[i].map((x,k)=>lerp(path[i-1][k],x,f)) as V3
    }
    const sku=turnout?'24-841':'24-825'
    const last=path.at(-1)!
    const note:[string,string]=[id+' 配線約 '+Math.ceil(run)+' mm，另留 10% 裕度。',id+' cable run ≈ '+Math.ceil(run)+' mm plus 10% slack.']
    for(let i=0;i<cuts;i++){
      const lo=run*i/cuts,hi=run*(i+1)/cuts
      const isFeed=lead>0&&i===cuts-1
      const route=[at(lo),...path.filter((_,k)=>dist[k]>lo&&dist[k]<hi),at(hi)]
      segments.set(id+'-'+i,{sku:isFeed?'24-818':sku,anchor:isFeed?last:at((lo+hi)*.5),length:pitches[i],note,route,turnout})
    }
  }
  cached.set(layout,segments)
  return segments
}
