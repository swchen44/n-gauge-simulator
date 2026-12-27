import {PI,smooth,type V3} from '../../core/geometry.ts'

// A cut in the north wall of Felsgalerie, expressed in world millimetres.
// The facade overlaps this rectangular opening at both springings. All
// five arch intrados are solid. No transparent rock or view-dependent mask.
export const gallery={x:232,left:130,right:334,low:64,high:98,face:-689,rear:-651.8,pitch:40}
const {left,right,low,high}=gallery
const planes:[0|1,number,number][]=[[0,left,1],[0,right,-1],[1,low,1],[1,high,-1]]

export function windowLight(x:number,z:number){
  const across=x-gallery.x,falloff=smooth(109,84,Math.abs(across))*smooth(-581,-653,z)
  return 1-falloff*(.57+.095*Math.cos(2*PI*across/gallery.pitch))
}

// For each half-space keep the portion outside and pass the remainder
// to the next plane. Reuse exactly the same interpolated vertex at the
// split so pigment and smoothed normals cross the join without a seam.
export function carve<T extends {p:V3}>(a:T,b:T,c:T,at:(a:T,b:T,f:number)=>T,emit:(a:T,b:T,c:T)=>void){
  let polygon=[a,b,c]
  for(const [axis,edge,dir] of planes){
    const inside:T[]=[],outside:T[]=[]
    let prev=polygon.at(-1)!,d=dir*(prev.p[axis]-edge)
    for(const v of polygon){
      const t=dir*(v.p[axis]-edge)
      if(d*t<0){
        const q=at(prev,v,d/(d-t))
        q.p[axis]=edge
        inside.push(q);outside.push(q)
      }
      if(t>=0)inside.push(v)
      if(t<=0)outside.push(v)
      prev=v;d=t
    }
    for(let i=2;i<outside.length;i++)emit(outside[0],outside[i-1],outside[i])
    if(inside.length<3)return
    polygon=inside
  }
}
