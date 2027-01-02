import {boardingSide,relocate} from './mountain.ts'
import { canBoard,chooseCoach,lengthOf,Railway } from './operation.ts'
import type { Layout } from './types.ts'

export function entryFor(room:Layout,key:string|null){
  if(!key)return
  return room.catalogue.find(e=>e.stock.toLowerCase()===key.toLowerCase())??
    room.catalogue.find(e=>e.id===Number(key))
}

// Ordinary opens go to the photo menu. A shared link may omit the room
// when its train, journey or part already identifies the layout.
export function destination(params:URLSearchParams,rooms:readonly Layout[],ownsSite?:(room:Layout,key:string)=>boolean){
  const explicit=rooms.find(r=>Number(r.id)===Number(params.get('room')))
  if(explicit)return explicit
  const stock=params.get('ride')||params.get('album')
  const journey=params.get('journey'),view=params.get('view'),part=params.get('part')
  const match=rooms.find(r=>stock&&entryFor(r,stock))??
    rooms.find(r=>r.id==='03'&&['sunrise','grove'].includes(params.get('walk')??''))??
    rooms.find(r=>r.circuits.some(c=>c.stations?.some(p=>p.id===params.get('stop'))))??
    rooms.find(r=>r.id==='04'&&params.has('tide'))??
    rooms.find(r=>r.id==='05'&&['street','college','square'].includes(params.get('walk')??''))??
    rooms.find(r=>r.id==='07'&&(params.get('walk')==='aurorawalk'||params.has('ore')))??
    rooms.find(r=>r.id==='08'&&['stallwalk','ferry'].includes(params.get('walk')??''))??
    rooms.find(r=>journey&&r.journeys?.some(j=>j.id===journey))??
    rooms.find(r=>view&&r.shots.some(s=>s.id===view))??
    rooms.find(r=>part&&r.products.some(p=>p.sku===part))??
    rooms.find(r=>part&&ownsSite?.(r,part))
  if(match)return match
  const direct=['guide','space','part','area','album','ride','view','journey','settings',
    'speed','car','aisle','side','freeze','clean','time','flow']
  if(direct.some(key=>params.has(key)))return rooms[0]
}

// Build the first train from the requested album page before the first
// frame. This leaves the room definition unchanged for ordinary launches.
export function launch(room:Layout,params:URLSearchParams){
  const requested=entryFor(room,params.get('ride'))
  const trip=requested?undefined:room.journeys?.find(q=>q.id===params.get('journey'))
  const shot=params.get('view')
  const view=shot==='desk'?'cab':shot??trip?.view??(requested?'window':room.shots[0].id)
  const initial=room.traffic[0],s=room.circuits.find(c=>c.id===initial.circuit)!
  const m=room.stock.find(q=>q.id===requested?.stock)
  const seat=params.has('car')?Number(params.get('car'))-1:trip?.car??-1
  // When boarding an exhibit already running on the layout keep its
  // route, direction and neighbours. A link must not duplicate that train.
  let running=(room.id==='02'||room.id==='04'||room.id==='05'||room.id==='06'||room.id==='07'||room.id==='08')&&requested?room.traffic.find(q=>q.stock===requested.stock):undefined
  const page=m&&m.minRadius<=s.path.minR?requested:undefined
  let traffic=room.traffic
  if(trip?.starts){
    traffic=room.traffic.filter(q=>!trip.single||q.circuit===trip.line).map(q=>{
      const start=trip.starts!.find(s=>s.circuit===q.circuit)
      return start?{...q,...start}:q
    })
  }
  if(room.id==='07'){
    const count=Number(params.get('ore'))
    const freight=m?.vehicles?.[0]?.shell==='of-iore'?m:room.stock.find(q=>
      q.vehicles?.[0]?.shell==='of-iore'&&q.lengths.length-2===count)
    if(freight){
      traffic=traffic.map(q=>{
        if(q.circuit!=='B')return q
        const old=room.stock.find(s=>s.id===q.stock)!
        return {...q,stock:freight.id,center:q.center+q.dir*(lengthOf(old)-lengthOf(freight))*.5}
      })
      if(m===freight)running=traffic.find(q=>q.circuit==='B')
    }
  }
  if(m&&page&&!running){
    const i=Number.isInteger(seat)&&canBoard(m,seat)?seat:canBoard(m,page.car)?page.car:m.window.car
    // At the window, start opposite the same platform sign for all cars.
    // From the outside, put each nose where the opening express would be.
    const first=room.stock.find(q=>q.id===initial.stock)!
    let center=initial.center+initial.dir*(lengthOf(first)-lengthOf(m))*.5
    if(view==='window'){
      const ahead=m.lengths.slice(0,i).reduce((a,b)=>a+b,0)
      center+=initial.dir*(ahead+m.lengths[i]*.5)
    }
    if(s.stations||s.otherStops)center=initial.center
    traffic=[{...initial,stock:m.id,center},...room.traffic.slice(1)]
  }
  const rail=new Railway(room,traffic)
  if(trip){
    // A shared trip on the coast also has a return ticket. Keep a fresh
    // timetable for the ordinary room as there is no prior session.
    if(room.id==='04'||room.id==='05'||room.id==='06'||room.id==='07'||room.id==='08')returns.set(rail,{id:trip.id,base:trafficOf(new Railway(room))})
    rail.selected=trip.line
    // Some journeys open on the approach, inside the distance normally
    // reserved for leaving the previous stop. Arm the platform brake now.
    for(const q of trip.starts??[])if(q.speed>0)rail.trains.get(q.circuit)!.departed=false
    // Keep the chosen line at walking pace for a window tour. The same
    // automatic station braking still applies and the throttle is live.
    if(trip.cruise&&rail.active)rail.active.requested=Math.min(rail.active.requested,trip.cruise)
  }
  if(running)rail.selected=running.circuit
  const t=rail.active
  if(t){
    if(page||Number.isInteger(seat)&&seat>=0)
      chooseCoach(t,Number.isInteger(seat)&&canBoard(t.stock,seat)?seat:page?.car??t.stock.window.car,page?.id)
    const at=t.route.stations?.find(p=>p.id===params.get('stop')||trip?.id==='sunrise'&&p.id==='zhushan')
    if(at){
      relocate(t,at,params.get('direction')==='down'?-1:1)
      rail.updateCrossings(0,t)
    }
    const kmh=Number(params.get('speed'))
    if(params.has('speed')&&Number.isFinite(kmh)&&kmh>=0)rail.throttle(kmh)
  }
  const here=t?.route.stations?.find(p=>p.id===params.get('stop'))
  const side=t&&here?boardingSide(here,t.dir,view==='window'):trip?.side
  return {rail,view:here&&!shot&&!trip&&!requested?'follow':view,side,seatView:trip?.seat,desk:shot==='desk'||!shot&&!!trip?.desk}
}

// A journey is a playable second timetable on the same physical layout.
// The original trains and control states remain parked in memory, without
// retaining meshes, canvases, a second WebGL context or event handlers.
function trafficOf({trains,points,crossings,selected,paused,time}:Railway){
  return {trains,points,crossings,selected,paused,time}
}
const returns=new WeakMap<Railway,{id:string,base:ReturnType<typeof trafficOf>}>()
export const currentJourney=(r:Railway)=>returns.get(r)?.id
export function startJourney(r:Railway,id:string){
  if(!r.layout.journeys?.some(q=>q.id===id))return
  const {rail,...frame}=launch(r.layout,new URLSearchParams({journey:id}))
  returns.set(r,{id,base:returns.get(r)?.base??trafficOf(r)})
  Object.assign(r,trafficOf(rail))
  return frame
}
export function returnFromJourney(r:Railway){
  const trip=returns.get(r)
  if(!trip)return false
  Object.assign(r,trip.base)
  returns.delete(r)
  return true
}
