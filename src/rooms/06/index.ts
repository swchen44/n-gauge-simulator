import type {Stage,Assembly} from '../../render/stage.ts'
import {Shop} from '../../render/workshop.ts'
import {buildTrack,type Update} from '../../render/rails.ts'
import type {Railway} from '../../core/operation.ts'
import {Fleet} from '../01/rolling.ts'
import {castings} from '../02/castings.ts'
import {stoneTexture} from '../02/strata.ts'
import {gravelTexture} from '../02/granules.ts'
import {plume} from '../04/plume.ts'
import {bench,electrical} from './bench.ts'
import {bridges,signals} from './bridge.ts'
import {landscape,height} from './land.ts'
import {highway} from './highway.ts'
import {ranch} from './ranch.ts'
import {town,buildings} from './town.ts'
import {stations} from './station.ts'
import {rolling} from './rolling.ts'
export {room} from './room.ts'
export {default as photographs} from './album.generated.json' with {type:'json'}

export async function furnish(stage:Stage,rail:Railway,progress:Assembly){
  castings()
  stage.uniform.tStone.value=stoneTexture()
  await progress(.12)
  stage.uniform.tGravel.value=gravelTexture()
  stage.terrainRadius=2970
  const fleet=new Fleet(stage,rolling),updates:Update[]=[]
  const fixed=new Shop(stage.catalog,stage.materials,stage.fixed)
  const land=new Shop(stage.catalog,stage.materials,stage.sceneryLids,495)
  stage.moving.add(stage.sceneryMotion)
  bench(stage,fixed)
  electrical(fixed,stage,updates)
  await progress(.21)
  buildTrack(stage,fixed,rail,updates)
  fixed.finish()
  await progress(.33)
  landscape(land)
  await progress(.56)
  bridges(land);signals(stage,land,updates)
  await progress(.63)
  stations(stage,land)
  highway(land)
  await progress(.7)
  town(stage,land)
  ranch(stage,land,updates)
  land.finish()
  // Follow the actual planted positions, including the trees inside station kits.
  const crowns=stage.catalog.items.filter(p=>p.sku==='nm-cottonwood'||p.sku==='nm-tower')
    .map(({pos:[x,y,z],size:[w,h,d]})=>({x,z,top:y+h*1.1,r:Math.max(w,d)*.62}))
  stage.obstacle=(x,z)=>{
    let y=Math.max(height(x,z),buildings(x,z))
    for(const q of crowns)if(q.top>y&&Math.abs(x-q.x)<q.r&&Math.abs(z-q.z)<q.r)y=q.top
    return y
  }
  plume(stage,updates,{'2926':[38,32]},rail.layout.circuits.length)
  for(const update of updates)update(rail,0)
  stage.arrangeLights()
  await progress(.83)
  return {fleet,updates,ground:{height}}
}
