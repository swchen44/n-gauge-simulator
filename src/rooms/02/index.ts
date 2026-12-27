import type {Assembly,Stage} from '../../render/stage.ts'
import type {Railway} from '../../core/operation.ts'
import {Shop} from '../../render/workshop.ts'
import type {Update} from '../../render/rails.ts'
import {trackBeds,tunnels} from './tunnels.ts'
import {woodland} from './woods.ts'
import {hillside} from './pastures.ts'
import {village} from './town.ts'
import {gardens} from './gardens.ts'
import {stations} from './stations.ts'
import {castle} from './landmarks.ts'
import {castings} from './castings.ts'
import {bridges} from './bridges.ts'
import {Relief} from './relief.ts'
import {Canopy} from './sight.ts'
import {stoneTexture} from './strata.ts'
import {gravelTexture} from './granules.ts'
import {mountains} from './terrain.ts'
import {creeks} from './waterway.ts'
import {cascade} from './cascade.ts'
import {bench} from './bench.ts'
import {Fleet} from '../01/rolling.ts'
import {rolling} from './rolling.ts'
import {supply} from './supply.ts'
import {overhead} from './overhead.ts'
import {signals} from './signals.ts'
import {houseLights} from './lighting.ts'
import {verge} from './verge.ts'
export {room} from './room.ts'
import visitors from '../01/album.generated.json' with {type:'json'}
import swiss from './album.generated.json' with {type:'json'}
export const photographs={...visitors,...swiss}

export async function furnish(stage:Stage,rail:Railway,progress:Assembly){
  castings()
  stage.uniform.tStone.value=stoneTexture()
  await progress(.14)
  stage.uniform.tGravel.value=gravelTexture()
  const g=new Shop(stage.catalog,stage.materials,stage.fixed)
  const caps=new Shop(stage.catalog,stage.materials,stage.sceneryLids)
  const fleet=new Fleet(stage,rolling),updates:Update[]=[]
  stage.terrainRadius=1810
  const ground=new Relief()
  bench(stage,g,rail.layout)
  const canopy=new Canopy()
  await progress(.19)
  const turf=await mountains(caps,ground,canopy,q=>progress(.19+q*.31))
  await progress(.5)
  creeks(caps,ground,stage.resin,turf)
  cascade(caps,ground,turf)
  trackBeds(g)
  bridges(g)
  tunnels(caps,stage)
  await progress(.56)
  woodland(caps,ground,turf)
  await progress(.65)
  castle(caps,stage)
  hillside(caps,stage,ground)
  stations(g,stage)
  village(caps,stage,ground,updates)
  gardens(caps,ground,stage)
  verge(caps,ground,stage)
  await progress(.72)
  supply(g,stage,updates)
  await progress(.8)
  overhead(g)
  signals(g,stage,ground,updates)
  g.finish()
  caps.finish()
  canopy.plant(stage.catalog.items)
  stage.obstacle=canopy.height
  houseLights(stage)
  return {fleet,updates,ground}
}
