import {clamp,lerp,offset,type Pose,type V3} from '../../core/geometry.ts'
import {abutments,Relief} from './relief.ts'
import {spans,type Span} from './tracks.ts'
import {sole,thick} from './risers.ts'

// A single survey of the relief is shared by the visible bridge, the
// hidden supports, the cutting list and the full-size templates.
export const halfBent=(y:number)=>9.2-y*.068
export const halfArch=101.3
export const spanId=(span:Span)=>'S'+(1+spans.findIndex(q=>q.id===span.id))
export type Bearing={
  p:Pose,base:V3[],f:number,legs:{w:number,footing:number}[]
}
export type Pier={
  id:string,seat:number,foot:V3,yaw:number,length:number,width:number,top:number,
  kind:'post'|'cantilever'|'block'
}
export const shoeHeight=(p:Pier)=>p.kind==='post'?18:0
export const postHeight=(p:Pier)=>p.top-sole-shoeHeight(p)
export const postWidth=(p:Pier)=>p.width-(p.kind==='post'?10:0)

// The plywood cap measures 18 × 24 mm. Include a half-millimetre edge
// margin and sink it another 4.5 mm below the lowest part of the bank.
// This leaves room for the 1 mm overlap and for the sculpted triangles.
function capDepth(land:Relief,p:Pose,initial:number){
  let depth=initial
  const [x,,z]=offset(p,0,-initial)
  for(let j=-5;j<=5;j++)for(let i=-4;i<=4;i++){
    const [a,,b]=offset({x,y:0,z,a:p.a},i*2.375,0,j*2.5)
    depth=Math.max(depth,p.y-land.height(a,b)+4.5)
  }
  return depth
}
function bearings(span:Span,land:Relief):Bearing[]{
  const {route,from,to,style}=span,path=route.path
  const high=route.id==='A'
  if(style==='wood'){
    const n=high?26:14
    return Array.from({length:n+1},(_,i)=>{
      const p=path.at(lerp(from,to,i/n))
      const floor=Math.max(...[-7,0,7].map(k=>{
        const [x,,z]=offset(p,0,0,k)
        return p.y-land.height(x,z)
      }))
      const f=clamp(floor-1.4,12,high?146:111.5)
      if(!i||i===n)return {p,f,legs:[],base:[offset(p,0,-28.7)]}
      const legs=[-1,-.352,.352,1].map(u=>{
        const w=halfBent(-f)*u,[x,y,z]=offset(p,0,-f,w)
        return {w,footing:Math.max(4.4,y-land.height(x,z)+2)}
      })
      const base=legs.slice(1,3).map(({w,footing})=>offset(p,0,2.04-f-footing,w))
      return {p,f,legs,base}
    })
  }
  if(style==='lattice'){
    return Array.from({length:4},(_,i)=>{
      const p=path.at(lerp(from,to,i/3)),f=capDepth(land,p,p.y-land.height(p.x,p.z)+13)
      return {p,f,legs:[],base:[offset(p,0,-f+.4)]}
    })
  }
  if(style==='iron'){
    const ends=[from,to].map(s=>{
      const p=path.at(s)
      return {p,f:41.27,legs:[],base:[offset(p,0,-41.27)]}
    })
    const p=path.at((from+to)/2)
    const arch=[-halfArch,halfArch].map(x=>{
      const lowest=Math.min(...[-10,0,10].map(k=>land.height(x+p.x,k+p.z)-p.y))
      const f=Math.max(16,-lowest-79,...[-11,11].flatMap(u=>[-18,18].map(v=>
        p.y-land.height(x+p.x+u,p.z+v)-89)))
      return {p,f,legs:[],base:[offset(p,x,-100-f)]}
    })
    return [...ends,...arch]
  }
  return Array.from({length:8},(_,i)=>{
    const p=path.at(lerp(from,to,i/7))
    const start=12+Math.max(52,...[-10,0,10].map(k=>{
      const [x,,z]=offset(p,0,0,k)
      return p.y-land.height(x,z)
    }))
    // Seat 0 has an offset beam across the helix. Seat 3 sits on a
    // narrow masonry block. Neither has the rectangular wooden cap.
    const f=i===0?start+5:i===3?start:capDepth(land,p,start)
    return {p,f,legs:[],base:[offset(p,0,-f)]}
  })
}

function survey(span:Span,land:Relief){
  const seats=bearings(span,land),key=spanId(span)
  const level=Math.min(...seats.flatMap(f=>f.base.map(p=>p[1])))-14
  const supports:Pier[]=[]
  const carrier:V3[]=[]
  for(const [seat,{p,base}] of seats.entries()){
    const [x,y,z]=base[0],id=key+'-'+String(supports.length+1).padStart(2,'0')
    if(span.style==='wood'){
      // A continuous edgewise strip bridges the gaps between columns.
      const u=(x+base.at(-1)![0])/2,v=(z+base.at(-1)![2])/2
      carrier.push([u,level,v])
      if(seat%4===1||seat===seats.length-2)
        supports.push({id,seat,foot:[u,sole,v],yaw:p.a,length:thick,width:27,top:level-23,kind:'post'})
    }else if(span.style==='stone'&&seat===0){
      // The helix lining below the viaduct forces an offset support.
      supports.push({id,seat,foot:[345,sole,-102],yaw:0,length:10,width:thick,top:y-18,kind:'cantilever'})
    }else if(span.style==='stone'&&seat===3){
      supports.push({id,seat,foot:[539,sole,-15],yaw:0,length:8,width:12,top:y-9,kind:'block'})
    }else supports.push({id,seat,foot:[x,sole,z],yaw:p.a,length:thick,width:28,top:y-8,kind:'post'})
  }
  return {span,key,seats,supports,level,carrier}
}
const land=new Relief()
export const bridgePlans=abutments.map(s=>survey(s,land))
export type BridgePlan=typeof bridgePlans[number]
// S3 and S4 cross the lap seam on a continuous masonry structure.
export const spanLimits=bridgePlans.flatMap(({key,span:{id,route,from,to}})=>[
  {id:key+'a',line:route,s:from,sign:1,site:'Span-'+id},
  {id:(key==='S3'?'S4':key)+'b',line:route,s:to,sign:-1,site:'Span-'+id}])
export const bridgesByKey=new Map(bridgePlans.flatMap(q=>[
  ['Span-'+q.span.id,q] as const,['Base-'+q.span.id,q] as const]))
