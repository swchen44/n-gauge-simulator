import {pos,type V3} from '../../core/geometry.ts'
import {cuts} from './cuts.ts'
import {circuits} from './tracks.ts'

export const feeds=new Set(['A-02','A-05','A-08','A-11','B-01','B-03',
  'C-01','C-03','C-06','C-08','D-01','D-03','D-06','D-08'])
export const xs=[-249,-83,83,249],deck=-438,packZ=565
type Pair={route:V3[],anchor:V3,length:number,turnout:false}
function plan(){
  const cables=new Map<string,Pair>(),branches=[0,0,0,0]
  for(const cut of cuts){
    if(!feeds.has(cut.id))continue
    const i=circuits.findIndex(c=>c.id===cut.line),j=branches[i]++
    const [x,y,z]=pos(circuits[i].path.at(cut.start))
    const u=xs[i]-29-21.27+j*14.18,h=-266-i*5.3,k=338+i*6.71
    // One pair to each feed, plus a service loop and the controller lead.
    // No credit for the wire supplied with the terminal rail joiner.
    const route:V3[]=[[x,y-6,z],[x,h,z],[x,h,k],[u,h,k],[u,deck+6.41,k],[u,deck+6.41,384]]
    const length=route.slice(1).reduce((d,p,t)=>d+Math.hypot(p[0]-route[t][0],p[1]-route[t][1],p[2]-route[t][2]),110)
    cables.set('W-'+cut.id,{route,anchor:route[3],length,turnout:false})
  }
  return cables
}
export const wiring=plan()
