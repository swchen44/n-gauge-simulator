// Precompute the sparse cantilever sites. No spatial search is needed
// to load the room on a low-powered phone.
import {writeFile} from 'node:fs/promises'
import {supports} from '../src/rooms/02/frameplan.ts'
import {planOf} from '../src/rooms/02/risers.ts'
const frames=supports()
await writeFile('src/rooms/02/risers.generated.json',JSON.stringify(planOf(frames))+'\n')
console.log(frames.length,'frames,',frames.flatMap(f=>f.offsets).length,'feet,',frames.reduce((a,b)=>a+b.area,0).toFixed(4),'m²')
