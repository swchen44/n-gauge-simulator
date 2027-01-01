import type {Stage,Assembly} from '../../render/stage.ts'
import {Shop} from '../../render/workshop.ts'
import type {Update} from '../../render/rails.ts'
import type {Railway} from '../../core/operation.ts'
import {Fleet} from '../01/rolling.ts'
import {castings} from '../02/castings.ts'
import {stoneTexture} from '../02/strata.ts'
import {gravelTexture} from '../02/granules.ts'
import {bench} from './bench.ts'
import {bores,catenary,permanent} from './permanent.ts'
import {crossing} from './bridge.ts'
import {terrain,height,clearField} from './land.ts'
import {docks} from './harbour.ts'
import {stations} from './stations.ts'
import {town,houses} from './town.ts'
import {forest} from './forest.ts'
import {rolling} from './rolling.ts'
import {weather,atmosphere} from './weather.ts'
export {room} from './room.ts'
export {default as photographs} from './album.generated.json' with {type:'json'}

export async function furnish(stage:Stage,rail:Railway,progress:Assembly){
  castings()
  stage.uniform.tStone.value=stoneTexture()
  await progress(.11)
  stage.uniform.tGravel.value=gravelTexture()
  stage.terrainRadius=3020
  stage.servicePlane=-330 // Snow basin and apron hang below the ordinary joists.
  const fleet=new Fleet(stage,rolling),updates:Update[]=[]
  const fixed=new Shop(stage.catalog,stage.materials,stage.fixed)
  const land=new Shop(stage.catalog,stage.materials,stage.sceneryLids,460)
  stage.moving.add(stage.sceneryMotion)
  bench(stage,fixed,updates)
  await progress(.2)
  permanent(fixed)
  fixed.finish()
  await progress(.34)
  terrain(land)
  await progress(.52)
  crossing(land)
  catenary(stage,land,updates)
  docks(stage,land)
  await progress(.61)
  stations(stage,land,updates)
  town(stage,land,updates)
  await progress(.7)
  forest(land)
  land.finish()
  bores(stage)
  atmosphere(stage,rail,updates)
  const cleanup=stage.roomCleanup
  stage.roomCleanup=()=>{cleanup?.();clearField()}
  stage.obstacle=(x,z)=>{
    let y=height(x,z)
    for(const b of houses)if(Math.abs(x-b.x)<b.w*.61&&Math.abs(z-b.z)<b.d*.74)y=Math.max(y,b.h*1.5+5)
    return y
  }
  for(const update of updates)update(rail,0)
  stage.arrangeLights()
  await progress(.83)
  return {fleet,updates,ground:{height,climate:weather(rail)}}
}
