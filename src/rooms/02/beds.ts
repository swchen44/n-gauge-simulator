import {portion} from './roadbed.ts'
import record from './beds.generated.json' with {type:'json'}

// The layout consumes one blank for each run between supported seams.
// Drawing the development itself can wait until the template is opened.
export const beds=Object.entries(record).map(([id,q])=>({
  ...portion(id,q.a,q.b),...q,area:q.width*q.height/1e6
}))
export type Bed=typeof beds[number]
export const byBed=new Map(beds.map(q=>[q.id,q]))
