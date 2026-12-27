import type { Installation } from './types.ts'
import type { Item } from '../render/workshop.ts'

type Placed=[
  sku:string,key:string,x:number,y:number,z:number,w:number,h:number,d:number,
  yaw:number,qty:number,flags?:number,materials?:Installation['materials']|null,
  variant?:string|null,note?:Installation['note']
]

// Legacy links may give a placement code without the room number. Only
// inspect the corresponding snapshot if a named site actually occurs in it.
export function hasSite(data:string,key:string){
  if(!data.includes(JSON.stringify(key)))return false
  return (JSON.parse(data) as Placed[]).some(row=>row[1]===key)
}

// Materialise the placement records only in the paper guide.
export function opening(data:string):Item[]{
  const rows:Placed[]=JSON.parse(data)
  return rows.map(([sku,key,x,y,z,w,h,d,yaw,qty,flags=0,materials,variant,note],i)=>({
    id:i+1,code:0,sku,key:key||sku+'@'+(i+1),pos:[x,y,z],size:[w,h,d],yaw,qty,
    moving:!!(flags&1),underCover:!!(flags&2),materials:materials??undefined,
    variant:variant??undefined,note
  }))
}
