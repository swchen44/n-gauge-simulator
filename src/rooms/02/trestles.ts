import {circuits} from './tracks.ts'
import {makeRiser} from './risers.ts'
import record from './risers.generated.json' with {type:'json'}

// Preserve the installation key across geometry, plan, and machining list.
export const frames=Object.entries(record).map(([id,[s,skew,...offsets]])=>
  makeRiser(id,circuits.find(c=>c.id===id[2])!,s,skew,offsets))
export const byFrame=new Map(frames.map(q=>[q.id,q]))
