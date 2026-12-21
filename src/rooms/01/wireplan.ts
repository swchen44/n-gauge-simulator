import { offset,type Path,type V3 } from '../../core/geometry.ts'
import type { Circuit } from '../../core/types.ts'

type Mount='ground'|'platform'|'abutment'|'girder'|'portal'|'shared'|'end'
export type Support={
  mount: Mount, s:number, base:V3, contact:V3, hanger:V3, heading:number, arm:number,
  steel:boolean, offset:number, pull:number
}
export const wireHeight=35.17
export function supports(c:Circuit,path:Path):Support[]{
  const spur=!path.loop,outer=c.id==='A',high=c.id==='C'
  const anchors=new Map<number,Mount>()
  const site=(s:number,mount:Mount='ground')=>{
    if(path.loop&&Math.abs(s-path.length)<.0001)s=0
    anchors.set(Math.round(s*1e6)/1e6,mount)
  }
  if(spur){
    site(0,'shared')
    if(outer)for(const x of [627,367,128,-105,-382])site(path.project(x,path.end.z).s)
    site(path.length-20,'end')
  }else{
    for(const [begin,end] of c.tunnel){
      site(begin-26)
      site(begin,'portal')
      site(end,'portal')
      site(end+26)
    }
    // Drill the five B line sockets through the side platform. They are
    // set back from the tactile paving and miss the station and canopy.
    if(!high){
      const bank=outer?[-880,-680,-473,-242,38,260,494,703,914]:
        [-873,-628,-400,-139,111,322,527,784]
      for(const x of bank)site(c.stop.s+x,!outer&&Math.abs(x)<590?'platform':'ground')
      for(const q of c.crossings){site(q-61);site(q+61)}
    }
    if(c.siding){
      site(c.siding.joint)
      site(c.siding.joint+c.siding.sign*167)
    }
  }
  // Use an equal number of short chords per factory arc, including the
  // first and last joint, to bound wire displacement on the sharpest bends.
  for(const p of path.pieces){
    if(p.radius){
      const step=Math.ceil(p.length/(p.radius>600?99:p.radius>360?74:66))
      for(let j=0;j<=step;j++)if(!spur||p.s||j)site(p.s+p.length*j/step)
    }
    if(p.name==='girder1'){site(p.s,'girder');site(p.s+p.length,'girder')}
    if(p.name==='girder2')site(p.s+p.length,'girder')
    if(p.name==='truss'){site(p.s-13,'abutment');site(p.s+p.length+13,'abutment')}
  }
  const keys=()=>Array.from(anchors.keys()).sort((a,b)=>a-b)
  const ends=keys()
  if(path.loop)ends.push(path.length)
  for(let i=1;i<ends.length;i++){
    const a=ends[i-1],b=ends[i]
    if(anchors.get(a)==='portal'&&anchors.get(b)==='portal')continue
    const steps=Math.ceil((b-a)/283)
    for(let j=1;j<steps;j++)site(a+(b-a)*j/steps)
  }
  return keys().map((s,index)=>{
    const mount=anchors.get(s)!
    const q=path.at(s),bridge=mount==='girder',deck=mount==='platform'
    let side=outer||high?1:-1
    // Place posts away from converging stock on both sides of the points.
    if(spur)side=-1
    else if(outer&&q.z>996&&q.x>932&&q.x<1430)side=-1
    else if(!outer&&!high&&q.z< -930&&q.x> -230&&q.x<1410)side=1
    const atBend=path.pieces.find(p=>p.radius&&s>=p.s-.0001&&s<=p.s+p.length+.0001)
      ??(path.loop && !s && path.pieces.at(-1)?.radius?path.pieces.at(-1):undefined)
    // A rectangular envelope through the end of a 171.25 mm vehicle
    // sweeps farther outside the R315 than a local 135 mm car. Extend
    // posts sideways without moving the contact wire or changing its stagger.
    // At the first post beyond the tangent the rear truck can still be
    // on the preceding curve. Include that approach at both tunnel ends.
    const sharp=path.pieces.some(p=>p.radius&&p.radius<=381&&s>=p.s-72&&s<=p.s+p.length+72)
      ||atBend?.radius && atBend.radius<=381
    const curb=bridge?16.79:deck?21.79:mount==='abutment'?17.87:
      sharp?(side<0?19.64:high?21.54:20.28):17.36
    const pull=mount==='shared'||mount==='portal'||c.siding&&Math.abs(s-c.siding.joint)<.01?0:
      atBend?-Math.sign(atBend.sweep)*.76:(index%2?.57:-.54)
    const isSteel=bridge||deck||mount==='abutment'||Math.abs(q.x)<990&&q.z>900||index%4===1
    const drop=bridge?-17.8:deck?5.98:-7.3
    const base=offset(q,0,drop,side*curb)
    const level=mount==='portal'||mount==='abutment'?38.47:42.77
    return {mount,s,base,contact:offset(q,0,wireHeight,pull),hanger:offset(q,0,level,pull),pull,
      heading:q.a,arm:pull-side*curb,steel:isSteel,offset:side*curb}
  })
}
