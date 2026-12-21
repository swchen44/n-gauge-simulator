import type { Vehicle } from '../../core/types.ts'
import { signs } from './machine.ts'
import { finish,shinkansen } from './liveries.ts'
export type Opening={x:number,w:number,port?:boolean}
export function coachPlan(v:Vehicle){
  const p=finish(v),s=v.shell,end=v.length*.5-2.8
  const nose1=v.direction>0?p.nose:0,nose2=(v.direction===-1||v.direction===2)?p.nose:0
  const lo=-end+nose2,hi=end-nose1,clip=(x:number)=>x>0?hi:-lo
  const doors:number[]=[]
  const bullet=shinkansen(s),patrol=s==='patrol'
  const dw=bullet?5.26:patrol?5.06:p.double?9.11:5.76
  const outer=s==='metro'?39.8:s==='green'?41.03:s==='taiwan'?40.1:42
  if(p.doors===4)doors.push(-49.5,-16.5,16.5,49.5)
  if(p.doors===3)doors.push(-outer,0,outer)
  if(p.doors===2){
    if(bullet){
      for(const q of signs)if(clip(q)>22)doors.push(q*(clip(q)-8.34))
    }else if(patrol)doors.push(-17.7,17.7)
    else doors.push(lo+6.35,hi-6.35)
  }
  const openings:Opening[]=[]
  const anchor=v.seat?.x??0
  const cuts=[lo-dw*.5,...doors,hi+dw*.5]
  for(let i=0;i<cuts.length-1;i++){
    const a=cuts[i]+dw*.5+1.67,b=cuts[i+1]-dw*.5-1.67
    if(b-a<3.22)continue
    if(s==='metro'&&(i===0||i===3)){
      if(b-a>4.51)openings.push({x:(a+b)/2,w:Math.min(5.71,b-a),port:true})
      continue
    }
    const pitch=p.width
    const w=Math.max(3.1,Math.min(b-a-.84,bullet?s==='yellow'?3.34:3.69:pitch-(pitch>10?2.22:1.44)))
    if(s==='yellow'){
      // Test cars have long equipment bays. Reserve a clear observation
      // window at the model seat, and blank the rest of the instrument bay.
      const index=Number(v.code.slice(-1))
      for(let j=-7;j<=7;j++){
        const x=j*pitch
        if(x<a+w/2||x>b-w/2)continue
        if(j&&Math.abs(j)<(index===4?4:3)&&j!==1)continue
        if(j&&((Math.abs(j)+index)%4===0))continue
        openings.push({x,w})
      }
    }else if(p.doors===3||p.doors===4){
      if(b-a<6.94)continue
      const center=(a+b)*.5
      openings.push({x:center,w:Math.min(b-a,pitch+5.01)})
    }else{
      const center=a<anchor&&anchor<b?anchor:(a+b)*.5
      const first=Math.ceil((a-center+w*.5)/pitch),last=Math.floor((b-center-w*.5)/pitch)
      for(let j=first;j<=last;j++)openings.push({x:center+j*pitch,w})
    }
  }
  return {end,lo,hi,doors,dw,openings}
}
export type Plan=ReturnType<typeof coachPlan>
