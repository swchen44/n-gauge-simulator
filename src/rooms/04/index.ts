import * as T from 'three'
import {Shop} from '../../render/workshop.ts'
import type {Stage,Assembly} from '../../render/stage.ts'
import type {Railway} from '../../core/operation.ts'
import {buildTrack,type Update} from '../../render/rails.ts'
import {stoneTexture} from '../02/strata.ts'
import {gravelTexture} from '../02/granules.ts'
import {castings} from '../02/castings.ts'
import {Fleet} from '../01/rolling.ts'
import {rolling} from './rolling.ts'
import {Coast} from './relief.ts'
import {land,edges} from './land.ts'
import {wildlife,groynes} from './wildlife.ts'
import {cutter} from './cutter.ts'
import {dunes} from './dunes.ts'
import {lighthouse} from './beacon.ts'
import {terminals} from './terminal.ts'
import {plume} from './plume.ts'
import {ceremony,departures} from './history.ts'
import {marsh} from './marsh.ts'
import {village} from './village.ts'
import {stations} from './stations.ts'
import {ramp} from './ramp.ts'
import {bench} from './bench.ts'
import {sea} from './ocean.ts'
export {room} from './room.ts'
export {default as photographs} from './album.generated.json' with {type:'json'}

export async function furnish(stage:Stage,rail:Railway,progress:Assembly){
  castings()
  stage.uniform.tStone.value=stoneTexture()
  await progress(.11)
  stage.uniform.tGravel.value=gravelTexture()
  stage.terrainRadius=2585
  const g=new Shop(stage.catalog,stage.materials,stage.fixed)
  const scenery=new Shop(stage.catalog,stage.materials,stage.sceneryLids)
  const fleet=new Fleet(stage,rolling),updates:Update[]=[]
  const ground=new Coast()
  await progress(.21)
  const {dyke,highArea}=land(scenery,ground)
  const panels=sea(stage,ground,highArea,updates)
  bench(stage,g,scenery,rail.layout,panels)
  await progress(.36)
  buildTrack(stage,g,rail,updates)
  await progress(.47)
  scenery.use(dyke,()=>edges(scenery,ground))
  await progress(.56)
  const modern=new T.Group()
  const terminal=new Shop(stage.catalog,stage.materials,modern)
  stage.sceneryLids.add(modern)
  plume(stage,updates)
  const historic=ceremony(stage)
  departures(terminal,modern,updates)
  terminals(terminal,stage)
  for(const island of [false,true])ramp(terminal,modern,updates,island)
  updates.push(r=>{
    const past=r.trains.size===1&&r.active?.stock.id==='DEICH27'
    const sku=stage.inspection?.sku
    const showPeople=past||sku==='fr-fest'
    const showTerminal=!past||!!sku&&['fr-signal','fr-ramp','fr-gate','fr-wind','066952','road'].includes(sku)
    if(showPeople!==historic.visible||showTerminal!==modern.visible){
      stage.farValid=stage.nearValid=false
      stage.pausedFrame.invalidate()
      stage.still.clear()
    }
    historic.visible=showPeople
    modern.visible=showTerminal
  })
  stations(scenery,stage)
  dunes(scenery,ground)
  lighthouse(scenery,ground,stage,updates)
  cutter(stage,updates)
  await progress(.63)
  groynes(scenery,ground)
  wildlife(scenery,ground,stage,updates)
  stage.obstacle=ground.height
  await progress(.7)
  village(scenery,terminal,stage)
  marsh(scenery,terminal,modern,updates)
  await progress(.8)
  terminal.finish()
  g.finish();scenery.finish()
  for(const update of updates)update(rail,0)
  stage.arrangeLights()
  return {fleet,updates,ground}
}
