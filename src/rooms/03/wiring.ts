import {pos,type Pose,type V3} from '../../core/geometry.ts'
import {cuts,straightLength,toes} from './alignment.ts'
import {path} from './tracks.ts'

// The terminal joiners replace ordinary pairs at actual rail ends. Leave
// cuts over the trusses and in the tunnel bores free of feed drops.
const feeds=new Set([2,5,10,13,15,18,21,24,27,31,34,38,40].map(i=>'A-'+String(i).padStart(3,'0')))
export const tray:V3=[862,-304,768]
type Pair={route:V3[],anchor:V3,length:number,turnout:false}
export const wiring=new Map<string,Pair>()
export const joints:{key:string,source:string,pose:Pose,feed?:string}[]=[]

function joint(source:string,p:Pose){
  const key='AL-J'+(joints.length+1)
  if(!feeds.has(source)){
    joints.push({key,source,pose:p})
    return
  }
  const anchor:V3=[p.x,-275,p.z],id='AL-W'+(wiring.size+1)
  const route=[tray,anchor,pos(p)]
  const length=Math.hypot(p.x-tray[0],p.z-tray[2],tray[1]+275)+p.y+275
  wiring.set(id,{route,anchor,length,turnout:false})
  joints.push({key,source,pose:p,feed:id})
}
for(const cut of cuts){
  // Includes the first joint of each buffer extension after a reversal.
  if(cut.start>0||cut.line.id.startsWith('R'))joint(cut.key,cut.line.at(cut.start))
}
// Each point also needs the joint between its straight leg and the
// incoming length of flexible track. The two exits were counted above.
toes.forEach((s,i)=>joint('SW-'+(i+1),path.at(s-straightLength)))
export const atJoint=new Map(joints.map(j=>[j.source,j]))
