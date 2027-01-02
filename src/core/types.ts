import type { V3, Bilingual, Path } from './geometry.ts'
export type Stop={ s:number, length:number, title:Bilingual }
export type Siding={ path:Path, joint:number, sign:number, title:Bilingual }
export type CallingPoint=Stop & {
  id:string, altitude:number, km:number, dwell:number, fold?:boolean, story:Bilingual,
  /** Side of the platform relative to the uphill arriving train. */
  platformSide:-1|1
}
export type Circuit={
  /** Open, end-to-end line. Each fold has a level runout beyond its stop. */
  stations?:CallingPoint[], folds?:number[]
  id:string, name:Bilingual, path:Path, color:string, stop:Stop, siding?:Siding,
  tunnel:[number,number][], crossings:number[], speed:number
  /** Other stopping platforms on a loop, in the same chainage as stop. */
  otherStops?:Stop[]
  signals?:{s:number,dir:number,side:number,id:string}[]
  tunnelFollow?:boolean
  /** Speed in km/h, measured from first axle approach through tail clearance. */
  slowSections?:{from:number,to:number,speed:number}[]
  /** A glazed station needs camera clearance without darkening the cars. */
  shed?:[number,number]
  /** Local camera range and rotation around the leading vehicle. */
  chase?:(s:number,leg:number)=>{range:number,turn:number}
  /** Physical rail lengths, sorted by start chainage, when they span several path elements. */
  railCuts?:{start:number,id:string}[]
}
export type Region='JP'|'TW'|'DE'|'CH'|'GB'|'US'|'NO'|'SE'|'TH'|'workshop'
export type StockKind='engine'|'set'|'coach'|'freight'|'service'
export type CatalogueEntry={
  id:number, stock:string, car:number, region:Region, kind:StockKind,
  title:Bilingual, year:string, subtitle:Bilingual, story:Bilingual, sources:string[]
}
export type Voice='steam'|'steamlet'|'chime'|'air'|'reed'|'electric'|'bullet'|'diesel'|'warbonnet'|'bell'|'shunter'
export type ViewSeat={car:number,x:number,y:number,z:number}
export type LowFloor={half:number,run:number,drop:number}
export type Vehicle={
  shell:string, code:string, length:number, pivot:number, wheelbase:number, axles:1|2|3,
  sku:string, direction:number, width:number, pantos:number[], seat?:Omit<ViewSeat,'car'>,
  materials?:{sku:string,qty:number}[], variant?:string, packUnits?:number
  /** A rigid driving frame, with axle positions relative to the body centre in mm. */
  drivers?:{radius:number,centers:readonly number[]}
  /** Observer's eye next to the driver in a modelled cab, in car mm. */
  desk?:V3
  saloon?:{minX:number,maxX:number,high:number,aisle:number,shelf?:{z:number,y:number},back:number,ahead:number,standing?:number,low?:number,well?:LowFloor}
}
export type Stock={
  id:string, title:Bilingual, detail:Bilingual, sku:string, livery:string,
  lengths:number[], pivot:number, wheelbase:number, width:number, window:ViewSeat, pantos:number[], minRadius:number, estimated:boolean
  tilt?:{leverage:number,maxDegrees:number,axis:number,shoe:number}
  windowPositions?:Record<number,number>, vehicles?:Vehicle[], voice?:Voice, pitch?:number, scale?:number, limit?:number, custom?:boolean, facts?:Bilingual
}
export type Traffic={stock:string, circuit:string, center:number, dir:number, speed:number, hold:number}
// Optional departures used by the local illustrated route guide. Each one
// describes only the trains whose starting positions differ from the room.
export type SeatFraming={lateral:number,turn:number,tilt:number,zoom:number}
export type Journey={id:string,title:Bilingual,view:string,line:string,side?:-1|1,starts?:Omit<Traffic,'dir'>[],seat?:SeatFraming,cruise?:number,desk?:boolean,single?:boolean,car?:number}
export type Shot={id:string, name:Bilingual, eye:V3, target:V3, fov:number, focus?:number, aperture?:number, night?:boolean, cutaway?:boolean, below?:boolean,
  /** Optional sightline to a unique installation, also used by the parts guide. */
  subject?:string,frameAspect?:number,panorama?:boolean}
export type Installation={
  key:string, sku:string, pos:V3, yaw:number, size:V3, qty:number, note?:Bilingual,
  moving?:boolean, animated?:boolean, underCover?:boolean, variant?:string, materials?:{sku:string,qty:number}[], exhibit?:number
}
export type Category='rails'|'turnouts'|'bridge'|'power'|'station'|'town'|'life'|'plants'|'land'|'trains'
export type Unit='piece'|'car'|'m'|'m²'|'m³'|'g'|'ml'|'tree'|'figure'|'animal'|'vessel'|'turbine'|'vehicle'|'building'|'set'
export type Supply='listed'|'order'|'absent'|'unknown'|'custom'|'reserve'|'existing'|'handmade'
export type Component={id:string,pack:number,title:Bilingual}
export type Product={
  maker:string, sku:string, cat:Category, ja:string, title:Bilingual, size:string, pack:number, contents:Bilingual,
  source:string, outlet:string, region:string, checked:string, availability:Supply,
  note:Bilingual, unit:Unit, estimated?:boolean, number?:string, components?:Component[], loose?:boolean
  /** Extra stock needed to fabricate the installed length, in the same unit. */
  allowance?:number
  intro?:Bilingual
}
export type Layout={
  id:string, title:Bilingual, scale:number, gauge:number, table:V3, room:V3,
  postmark?:string, door:{x:number,width:number}, light:{sun:V3, strength:number, fill:number,keyColor?:V3,skyColor?:V3},
  outline?:[number,number][]
  /** Optional full-length keep-clear strip, measured in mm from the right wall. */
  rightReserve?:number
  circuits:Circuit[], stock:Stock[], traffic:Traffic[], shots:Shot[], products:Product[]
  journeys?:Journey[]
  signs:[string,string,string][], shortcuts:string[], catalogue:CatalogueEntry[]
}
