import type { V3, Bilingual, Path } from './geometry.ts'
export type Stop={ s:number, length:number, title:Bilingual }
export type Siding={ path:Path, joint:number, sign:number, title:Bilingual }
export type Circuit={
  id:string, name:Bilingual, path:Path, color:string, stop:Stop, siding?:Siding,
  tunnel:[number,number][], crossings:number[], speed:number
}
export type Region='JP'|'TW'|'DE'|'workshop'
export type StockKind='engine'|'set'|'coach'|'freight'|'service'
export type CatalogueEntry={
  id:number, stock:string, car:number, region:Region, kind:StockKind,
  title:Bilingual, year:string, subtitle:Bilingual, story:Bilingual, sources:string[]
}
export type Voice='steam'|'steamlet'|'chime'|'air'|'reed'|'electric'|'bullet'|'diesel'|'bell'|'shunter'
export type ViewSeat={car:number,x:number,y:number,z:number}
export type Vehicle={
  shell:string, code:string, length:number, pivot:number, wheelbase:number, axles:1|2|3,
  sku:string, direction:number, width:number, pantos:number[], seat?:Omit<ViewSeat,'car'>,
  materials?:{sku:string,qty:number}[], variant?:string, packUnits?:number
}
export type Stock={
  id:string, title:Bilingual, detail:Bilingual, sku:string, livery:string,
  lengths:number[], pivot:number, wheelbase:number, width:number, window:ViewSeat, pantos:number[], minRadius:number, estimated:boolean
  tilt?:{leverage:number,maxDegrees:number,axis:number,shoe:number}
  windowPositions?:Record<number,number>, vehicles?:Vehicle[], voice?:Voice, pitch?:number, scale?:number, limit?:number, custom?:boolean, facts?:Bilingual
}
export type Traffic={stock:string, circuit:string, center:number, dir:number, speed:number, hold:number}
export type Shot={id:string, name:Bilingual, eye:V3, target:V3, fov:number, focus?:number, aperture?:number, night?:boolean, cutaway?:boolean}
export type Installation={
  key:string, sku:string, pos:V3, yaw:number, size:V3, qty:number, note?:Bilingual,
  moving?:boolean, underCover?:boolean, variant?:string, materials?:{sku:string,qty:number}[]
}
export type Category='rails'|'turnouts'|'bridge'|'power'|'station'|'town'|'life'|'plants'|'land'|'trains'
export type Unit='piece'|'car'|'m'|'m²'|'m³'|'g'|'ml'|'tree'|'figure'|'vehicle'|'building'|'set'
export type Supply='listed'|'order'|'absent'|'unknown'|'custom'|'reserve'|'existing'
export type Component={id:string,pack:number,title:Bilingual}
export type Product={
  maker:string, sku:string, cat:Category, ja:string, title:Bilingual, size:string, pack:number, contents:Bilingual,
  source:string, outlet:string, region:string, checked:string, availability:Supply,
  note:Bilingual, unit:Unit, estimated?:boolean, number?:string, components?:Component[], loose?:boolean
}
export type Layout={
  id:string, title:Bilingual, scale:number, gauge:number, table:V3, room:V3,
  postmark?:string, door:{x:number,width:number}, light:{sun:V3, strength:number, fill:number},
  circuits:Circuit[], stock:Stock[], traffic:Traffic[], shots:Shot[], products:Product[]
  signs:[string,string,string][], shortcuts:string[], catalogue:CatalogueEntry[]
}
