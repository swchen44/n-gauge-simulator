import type {Railway} from '../../core/operation.ts'
import {river,depth,bridgeLeft,bridgeRight,marketCount,marketX,front,dockZ,marketEnd,marketStart} from './tracks.ts'
import {crossing,market} from './experience.ts'

// All painter coordinates are tabletop millimetres. Even at phone scale
// there is visible water between the two independently powered railways.
export function drawDelta(g:CanvasRenderingContext2D,r:Railway,u:number){
  const box=(x:number,z:number,w:number,h:number,c:string)=>{
    g.fillStyle=c;g.fillRect(x-w/2,z-h/2,w,h)
  }
  const disc=(x:number,z:number,w:number,c:string)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,z,w,0,2*Math.PI);g.fill()
  }
  g.save()
  box(-817,48,1042,471,'#bfce9c')
  box(322,0,562,depth,'#c6d6af')
  for(const [l,h] of [[bridgeLeft,bridgeRight],river])box((l+h)/2,0,h-l,depth,'#81b7b9')
  box(1561,-91,939,842,'#d4ceb5')
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)box(1221+j*227,-388+k*297,154,176,'#c1b69b')
  for(let j=0;j<7;j++)for(let k=0;k<2;k++){
    box(-1776+j*204,-858+k*114,193,101,'#b5d0cc')
    box(-1776+j*204,-426+k*125,193,107,'#b5d0cc')
  }
  box(-1578,12,447,337,'#f6e4b7')
  disc(-1675,-15,66,'#d6a052')
  box(-1490,-1,118,178,'#b9542a')
  const state=market(r)
  box((marketStart+marketEnd)/2,front,marketEnd-marketStart,164,'#d4bba1')
  for(let j=0;j<marketCount;j++)for(const k of [-1,1])
    box(marketX(j),front+k*(31+21*state.folded[j]),23,49-26*state.folded[j],['#ac4f32','#c38832','#2a867d'][Math.floor(j/3)%3])
  const ship=crossing(r.time+state.trip)
  g.setLineDash([2.9/u,2.2/u]);g.lineWidth=1.23/u;g.strokeStyle='#f8f2db'
  g.beginPath();g.moveTo(river[0],dockZ);g.lineTo(river[1],dockZ);g.stroke();g.setLineDash([])
  for(const x of river)box(x,dockZ,42,58,'#986837')
  const w=Math.max(47,5.8/u)
  g.translate(ship.pos[0],ship.pos[2]);g.rotate(ship.yaw)
  box(0,0,w*1.34,w*.74,'#134a47');box(0,0,w,w*.46,'#ffedb1')
  g.restore()
}
