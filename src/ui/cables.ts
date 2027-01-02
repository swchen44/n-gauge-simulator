import { cableSegments } from '../rooms/01/wiring.ts'
import { wiring as thai } from '../rooms/08/tracks.ts'
import { wiring as ofoten } from '../rooms/07/tracks.ts'
import { wiring as mesa } from '../rooms/06/tracks.ts'
import { wiring as london } from '../rooms/05/wiring.ts'
import { wiring as coast } from '../rooms/04/wiring.ts'
import { wiring as feeders } from '../rooms/03/wiring.ts'
import { wiring } from '../rooms/02/wiring.ts'
import type { Installation,Layout } from '../core/types.ts'
import type { V3 } from '../core/geometry.ts'

type Project=(p:V3)=>[number,number]|null

// Keep the geometry in millimetres. Only stroke widths on the map are
// enlarged, so a wire stays legible even in the whole-table view.
export function cableLines(g:CanvasRenderingContext2D,layout:Layout,parts:Installation[],
    active:Installation,project:Project,width=1){
  const cables=layout.id==='08'?thai:layout.id==='07'?ofoten:layout.id==='06'?mesa:layout.id==='05'?london:layout.id==='04'?coast:layout.id==='03'?feeders:layout.id==='02'?wiring:cableSegments(layout)
  if(!cables.has(active.key))return
  g.save()
  g.lineJoin=g.lineCap='round'
  const line=(part:Installation,selected:boolean)=>{
    const section=cables.get(part.key)
    if(!section)return
    g.beginPath()
    for(const pt of section.route){
      const at=project(pt)
      if(!at)return
      g.lineTo(...at)
    }
    g.lineWidth=width*(selected?5.6:3.5)
    g.strokeStyle=selected?'#16392e':'#fffbdfd8'
    g.stroke()
    g.lineWidth=width*(selected?2.8:1.7)
    g.strokeStyle=selected?'#ffd169':section.turnout?'#bc3927':'#1e658a'
    g.stroke()
  }
  for(const p of parts)if(p!==active)line(p,false)
  line(active,true)
  g.restore()
}
