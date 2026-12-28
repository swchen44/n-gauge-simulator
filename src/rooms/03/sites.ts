import {PI,offset,smooth,type V3} from '../../core/geometry.ts'
import {stationPose,stations,path} from './tracks.ts'

// Plan faces the train: +Z is always the platform edge, even on a
// westbound leg. Lengths here include only the portion with a walkway.
const dimensions:Record<string,[number,number,number]>={
  chiayi:[425,51,58],beimen:[328,45,49],luman:[157,73,38],zhuqi:[337,84,45],
  mulu:[106,53,31],zhangnaoliao:[246,61,50],dulishan:[148,48,31],liyuan:[109,46,28],
  jiaoliping:[132,52,42],shuisheliao:[142,49,39],fenqihu:[410,72,42],duolin:[108,48,36],
  shizilu:[181,54,39],pingzhena:[103,38,25],first:[92,24,17],second:[92,24,17],
  erwanping:[239,56,39],shenmu:[390,51,42],alishan:[396,85,76],zhaoping:[194,82,58],duigaoyue:[127,46,32]
}
export const platforms=stations.filter(p=>p.id!=='zhushan').map(stop=>{
  const [length,back,h]=dimensions[stop.id],side=stop.platformSide
  const p=stationPose(stop.id)
  const a=p.a+(side>0?PI:0),c=Math.cos(a),s=Math.sin(a)
  const curved=['dulishan','liyuan','shizilu'].includes(stop.id)
  const poseAt=(u:number)=>{
    if(!curved)return {...p,x:p.x+u*c,y:p.y+u*(p.incline||0)*(-side),z:p.z+u*s,a,incline:(p.incline||0)*(-side)}
    const r=path.at(stop.s-u*side)
    return {...r,a:r.a+(side>0?PI:0),incline:(r.incline||0)*(-side)}
  }
  const at=(u:number,y=0,z=0):V3=>offset({...poseAt(u),incline:0},0,y,z)
  const margin=(x:number,z:number)=>{
    const dx=x-p.x,dz=z-p.z
    const v=-s*dx+c*dz
    return Math.max(Math.abs(c*dx+s*dz)-length*.5,-back-v,v+11)
  }
  const depth=back-(curved?14:12)
  return {stop,id:stop.id,length,back,h,depth,curved,edge:back-depth,a,p,c,s,side,poseAt,at,margin}
})
export type Platform=typeof platforms[number]
export function stationBed(x:number,z:number,h:number){
  for(const t of platforms){
    const dx=x-t.p.x,dz=z-t.p.z
    if(Math.abs(dz)>161||Math.abs(dx)>260)continue
    const a=t.margin(x,z)
    if(a>=26)continue
    const y=t.p.y-(dx*t.c+dz*t.s)*(t.p.incline||0)*t.side-7.32
    h+=(y-h)*smooth(26,1,a)
  }
  return h
}
