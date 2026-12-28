import {Shop} from '../../render/workshop.ts'
import type {Stage,Assembly} from '../../render/stage.ts'
import type {Railway} from '../../core/operation.ts'
import type {Update} from '../../render/rails.ts'
import {stoneTexture} from '../02/strata.ts'
import {gravelTexture} from '../02/granules.ts'
import {castings} from '../02/castings.ts'
import {Fleet} from '../01/rolling.ts'
import {rolling} from './rolling.ts'
import {Land} from './land.ts'
import {fields} from './fields.ts'
import {town} from './town.ts'
import {forest} from './forest.ts'
import {water} from './water.ts'
import {caveLight} from './lighting.ts'
import {cypresses} from './giants.ts'
import {depots} from './depots.ts'
import {zhushan} from './zhushan.ts'
import {bench} from './bench.ts'
import {track,bores} from './way.ts'
import {viaducts,roadCrossing} from './bridges.ts'
export {room} from './room.ts'
export {default as photographs} from './album.generated.json' with {type:'json'}

export async function furnish(stage:Stage,rail:Railway,progress:Assembly){
  castings()
  stage.uniform.tStone.value=stoneTexture()
  await progress(.11)
  stage.uniform.tGravel.value=gravelTexture()
  stage.terrainRadius=2310
  const g=new Shop(stage.catalog,stage.materials,stage.fixed)
  const scenery=new Shop(stage.catalog,stage.materials,stage.sceneryLids)
  const fleet=new Fleet(stage,rolling),updates:Update[]=[]
  bench(stage,g,rail.layout)
  const ground=new Land()
  await progress(.17)
  await ground.mesh(scenery,x=>progress(.17+x*.235))
  track(g,stage,updates)
  await progress(.49)
  bores(scenery)
  viaducts(g,ground)
  roadCrossing(g,stage,updates)
  await progress(.55)
  zhushan(scenery,stage)
  depots(scenery,stage)
  await progress(.64)
  town(scenery,stage)
  cypresses(scenery,ground)
  water(scenery,ground)
  caveLight(stage)
  scenery.finish()
  await forest(scenery,ground,progress)
  fields(scenery,stage,ground)
  await progress(.865)
  g.finish();scenery.finish()
  ground.sight(stage.catalog.items)
  stage.obstacle=ground.solid
  stage.arrangeLights()
  return {fleet,updates,ground}
}
