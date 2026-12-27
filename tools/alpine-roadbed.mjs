// Regenerate after the support and bridge plans.
import {writeFile} from 'node:fs/promises'
import {design} from '../src/rooms/02/bedplan.ts'
import {portion} from '../src/rooms/02/roadbed.ts'
const record=design()
const pieces=Object.entries(record).map(([id,q])=>({...portion(id,q.a,q.b),...q}))
console.log(pieces.length,'strips,',pieces.reduce((a,b)=>a+b.length,0).toFixed(3),'mm,',
  (pieces.reduce((a,b)=>a+b.width*b.height,0)/1e6).toFixed(4),'m²,',
  Math.max(...pieces.map(q=>q.x+q.width)),'×',Math.max(...pieces.map(q=>q.z+q.height)),'mm')
await writeFile('src/rooms/02/beds.generated.json',JSON.stringify(record)+'\n')
