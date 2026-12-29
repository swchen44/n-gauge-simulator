import {Path,curve,line,PI,type Section} from '../../core/geometry.ts'
import type {Circuit} from '../../core/types.ts'

// Dimensions in mm to the railhead. The two KATO ovals share their return centres.
// Leave both approach tangents level for the side-loading plates.
export const width=5000,depth=1500,run=15*248,half=run/2,centerZ=-227
export const front=154,inside=121,spine=(front+inside)/2,base=-7.31
export const niebuell=-1400,westerland=1400
export const boarding=half+niebuell,arrival=half+westerland
export const lineS=(x:number)=>half+x
// Two feeds per oval, one on each straight. The back runs in reverse,
// so the same joint index lands at the opposite X coordinate.
const pieces=(feed:string):Section[]=>Array.from({length:15},(_,i)=>line('20-000',248,i===4?feed:undefined))
function road(id:'A'|'B'):Circuit {
  const a=id==='A',r=a?381:348,step=a?30:45
  const bend=()=>Array.from({length:180/step},()=>curve(a?'20-140':'20-132',r,-step))
  const path=new Path(id,{x:-half,y:0,z:centerZ+r,a:0},[...pieces('live'),...bend(),...pieces('tap'),...bend()])
  const back=run+PI*r
  return {id,path,tunnelFollow:true,stop:{length:842,s:a?boarding:arrival,title:a?['尼比爾','Niebüll']:['韋斯特蘭','Westerland']},
    color:a?'#c03c33':'#037888',speed:a?76:92,
    name:a?['海堤外線','Outer causeway']:['海堤內線','Inner causeway'],
    crossings:[],tunnel:[[back+half-1845,back+half+1845]],
    signals:[{s:lineS(-897),dir:1,side:a?1:-1,id:id+'1'},{s:lineS(897),dir:-1,side:a?1:-1,id:id+'2'}]}
}
export const circuits=[road('A'),road('B')]
export const circuitsById=new Map(circuits.map(c=>[c.id,c]))
export const supply=circuits.flatMap(c=>c.path.pieces.filter(p=>p.name).map((p,i)=>({
  id:'F-'+c.id+(i+1),line:c.id,x:p.origin.x,z:p.origin.z,dist:p.s
})))
