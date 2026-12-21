import type { Installation } from './types.ts'
import type { Item } from '../render/workshop.ts'

type Placed=[
  sku:string,key:string,x:number,y:number,z:number,w:number,h:number,d:number,
  yaw:number,qty:number,flags?:number,materials?:Installation['materials']|null,
  variant?:string|null,note?:Installation['note']
]

// This snapshot is generated with the opening photograph. Decode it only in
// the paper guide, so 3D visitors do not allocate a second copy of the layout.
export function opening(data:string):Item[]{
  const rows:Placed[]=JSON.parse(data)
  return rows.map(([sku,key,x,y,z,w,h,d,yaw,qty,flags=0,materials,variant,note],i)=>({
    id:i+1,code:0,sku,key:key||sku+'@'+(i+1),pos:[x,y,z],size:[w,h,d],yaw,qty,
    moving:!!(flags&1),underCover:!!(flags&2),materials:materials??undefined,
    variant:variant??undefined,note
  }))
}
