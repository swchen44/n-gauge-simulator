import {clamp,PI,type Pose} from './geometry.ts'
import type {Train} from './operation.ts'
import type {CallingPoint,Circuit} from './types.ts'

// s always increases uphill. The train stays in the same order in world
// space at a switchback. Only its numbering along the next leg reverses.
export function alignTrain(t:Train){
  const {folds=[],stations}=t.route
  if(!stations?.length)return
  t.s=clamp(t.s,stations[0].s,stations.at(-1)!.s)
  t.leg=folds.filter(s=>s<t.s||s===t.s&&t.dir<0).length
  t.orientation=t.leg%2?-1:1
}
export function mountainPose(t:Train,s:number):Pose{
  const {folds=[],path}=t.route,leg=t.leg??0
  const lo=folds[leg-1],hi=folds[leg]
  if(!(s<lo||s>=hi))return path.at(s)
  // Wheelsets can pass the centre mark by half a train. Do not fold them
  // back over the other half of the train. Extend the current tangent.
  const end=s<lo?lo:hi,p=path.at(end)
  const a=s<lo?p.a:p.a-PI
  return {x:p.x+(s-end)*Math.cos(a),y:p.y,z:p.z+(s-end)*Math.sin(a),a}
}
export function nextCall(route:Circuit,s:number,dir:number,local=true){
  const list=route.stations!
  for(let i=0;i<list.length;i++){
    const p=list[dir>0?i:list.length-1-i]
    if((p.s-s)*dir>1e-6&&(p.fold||local&&p.dwell>0||i===list.length-1))return p
  }
}
export function atTerminus(t:Train){
  const pts=t.route.stations
  return !!pts&&(t.dir>0?t.s>=pts.at(-1)!.s-1e-6:t.s<=pts[0].s+1e-6)
}
export function beginAscentOrDescent(t:Train){
  if(atTerminus(t))t.dir*=-1
}
function stopAt(t:Train,call:CallingPoint){
  t.s=call.s;t.v=0;t.braking=false;t.lastStop='station'
  if(atTerminus(t)){
    t.laps++
    // The passenger at the top chooses when to return to the train.
    if(t.dir>0||!t.auto){
      t.auto=false;t.requested=0;t.hold=0;t.door=1
      return
    }
  }
  t.hold=Math.max(2,call.dwell)
  t.door=call.dwell>0?1:0
}
// Independent of the player's lighting time multiplier. Even accelerated
// trips are subdivided by Railway.tick and use the same braking distance.
export function advanceMountain(t:Train,dt:number,factor:number){
  if(t.hold>0){
    t.hold=Math.max(0,t.hold-dt)
    t.door=t.door?clamp((t.hold-.35)*2):0
    if(t.hold<=0&&t.auto)beginAscentOrDescent(t)
    return
  }
  if(!t.v&&!t.requested)return
  if(atTerminus(t)){t.requested=t.v=0;return}
  const {folds=[]}=t.route
  let k=t.leg??0
  if(t.dir>0&&t.s===folds[k])k++
  else if(t.dir<0&&t.s===folds[k-1])k--
  if(t.leg!==k){
    t.leg=k;t.orientation*=-1;t.travelled*=-1
  }
  const p=nextCall(t.route,t.s,t.dir,t.auto)
  if(!p){t.requested=t.v=0;return}
  const distance=(p.s-t.s)*t.dir
  const decel=15,limit=Math.sqrt(Math.max(0,2*decel*distance/factor))
  const target=Math.min(t.requested,limit)
  t.braking=t.v>target+.01
  t.v=clamp(target,Math.max(0,t.v-decel*dt),t.v+dt*(t.auto?6:10))
  const d=Math.min(distance,dt*t.v*factor)
  t.s+=d*t.dir;t.travelled+=d*t.dir;t.door=0
  if(d>0)t.lastStop=undefined
  if(distance-d<=1e-4&&(t.requested>0||d>0))stopAt(t,p)
}

// A jump in the station guide retains the train, light switches and chosen
// seat. There is no traversal of the intervening scenery on a jump.
export function relocate(t:Train,station:CallingPoint,direction=1,park=false){
  if(!t.route.stations?.includes(station))throw new RangeError('Unknown station')
  t.s=station.s
  t.dir=direction<0?-1:1
  t.v=t.travelled=0
  t.onSpur=t.braking=false
  alignTrain(t)
  if(atTerminus(t)&&t.dir<0)t.dir=1
  t.auto=!park&&!atTerminus(t)
  t.hold=t.auto?Math.max(station.dwell,4):0
  t.requested=t.auto?Math.min(t.route.speed,t.stock.limit??120):0
  t.door=1
  t.lastStop='station'
  t.departed=false
}
// Both directions enter a reversing platform from the same end.
export function boardingSide(call:CallingPoint,dir:number,window:boolean){
  return window?call.platformSide*(call.fold?1:dir):-dir
}
export function callsAround(t:Train){
  const list=t.route.stations!
  let here=list[0],index=0
  const next=t.dir<0?[...list].reverse():list
  for(const [i,call] of next.entries()){
    if((t.s-call.s)*t.dir<0)break
    here=call;index=i
  }
  return {here,next:next[index+1],stopped:t.v===0&&Math.abs(t.s-here.s)<.01}
}
