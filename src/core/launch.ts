import { canBoard,chooseCoach,lengthOf,Railway } from './operation.ts'
import type { Layout } from './types.ts'

export function entryFor(room:Layout,key:string|null){
  if(!key)return
  return room.catalogue.find(e=>e.stock.toLowerCase()===key.toLowerCase())??
    room.catalogue.find(e=>e.id===Number(key))
}

// Build the first train from the requested album page before the first
// frame. This leaves the room definition unchanged for ordinary launches.
export function launch(room:Layout,params:URLSearchParams){
  const requested=entryFor(room,params.get('ride'))
  const view=params.get('view')??(requested?'window':room.shots[0].id)
  const initial=room.traffic[0],s=room.circuits.find(c=>c.id===initial.circuit)!
  const m=room.stock.find(q=>q.id===requested?.stock)
  const seat=Number(params.get('car'))-1
  const page=m&&m.minRadius<=s.path.minR?requested:undefined
  let layout=room
  if(m&&page){
    const i=Number.isInteger(seat)&&canBoard(m,seat)?seat:canBoard(m,page.car)?page.car:m.window.car
    // At the window, start opposite the same platform sign for all cars.
    // From the outside, put each nose where the opening express would be.
    const first=room.stock.find(q=>q.id===initial.stock)!
    let center=initial.center+initial.dir*(lengthOf(first)-lengthOf(m))*.5
    if(view==='window'){
      const ahead=m.lengths.slice(0,i).reduce((a,b)=>a+b,0)
      center+=initial.dir*(ahead+m.lengths[i]*.5)
    }
    layout={...room,traffic:[{...initial,stock:m.id,center},...room.traffic.slice(1)]}
  }
  const rail=new Railway(layout),t=rail.active
  if(t){
    if(page||Number.isInteger(seat)&&seat>=0)
      chooseCoach(t,Number.isInteger(seat)&&canBoard(t.stock,seat)?seat:page?.car??t.stock.window.car,page?.id)
    const kmh=Number(params.get('speed'))
    if(params.has('speed')&&Number.isFinite(kmh)&&kmh>=0)rail.throttle(kmh)
  }
  return {rail,view}
}
