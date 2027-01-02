import type {Stage,Assembly} from '../../render/stage.ts'
import {Shop} from '../../render/workshop.ts'
import type {Update} from '../../render/rails.ts'
import type {Railway} from '../../core/operation.ts'
import {Fleet} from '../01/rolling.ts'
import {castings} from '../02/castings.ts'
import {stoneTexture} from '../02/strata.ts'
import {gravelTexture} from '../02/granules.ts'
import {bench} from './bench.ts'
import {permanent} from './permanent.ts'
import {terrain,height} from './land.ts'
import {stations} from './stations.ts'
import {waterways} from './boats.ts'
import {temple} from './temple.ts'
import {saltworks} from './salt.ts'
import {grove} from './grove.ts'
import {town} from './town.ts'
import {stalls} from './stalls.ts'
import {rolling} from './rolling.ts'
export {room} from './room.ts'
export {default as photographs} from './album.generated.json' with {type:'json'}

export async function furnish(stage:Stage,rail:Railway,progress:Assembly){
  castings()
  stage.uniform.tStone.value=stoneTexture()
  await progress(.11)
  stage.uniform.tGravel.value=gravelTexture()
  stage.terrainRadius=2560
  stage.servicePlane=-185
  const fleet=new Fleet(stage,rolling),updates:Update[]=[]
  const fixed=new Shop(stage.catalog,stage.materials,stage.fixed)
  const land=new Shop(stage.catalog,stage.materials,stage.sceneryLids,460)
  stage.moving.add(stage.sceneryMotion)
  bench(stage,fixed,updates)
  await progress(.2)
  permanent(fixed)
  fixed.finish()
  await progress(.34)
  terrain(stage,land)
  await progress(.47)
  stalls(stage,land,updates)
  await progress(.61)
  stations(stage,land,updates)
  waterways(stage,land,updates)
  town(land)
  temple(stage,land)
  saltworks(stage,land,updates)
  await progress(.71)
  grove(land)
  await progress(.78)
  land.finish()
  stage.obstacle=height
  for(const update of updates)update(rail,0)
  stage.arrangeLights()
  await progress(.83)
  return {fleet,updates,ground:{height}}
}
