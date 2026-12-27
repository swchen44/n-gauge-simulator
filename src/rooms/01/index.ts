import type { Assembly,Stage } from '../../render/stage.ts'
import { Shop } from '../../render/workshop.ts'
import type { Railway } from '../../core/operation.ts'
import { buildStation } from './station.ts'
import { Nursery } from './planting.ts'
import { buildOverhead } from './masts.ts'
import { buildStreet } from './street.ts'
import { Ground,buildGround } from './terrain.ts'
import { buildRiver } from './river.ts'
import { buildTunnels } from './tunnels.ts'
import { underTable } from './wiring.ts'
import { buildExhibit } from './exhibit.ts'
import { buildFarms } from './farms.ts'
import { buildSignals } from './signals.ts'
import { buildVerges } from './verges.ts'
import { buildPark } from './park.ts'
import { buildWoodland } from './woodland.ts'
import {median,front,town,upper,highX,highZ,elevation} from './tracks.ts'
import { Fleet } from './rolling.ts'
import { buildTrack, type Update } from '../../render/rails.ts'
export { room } from './room.ts'
export { default as photographs } from './album.generated.json' with {type:'json'}

export async function furnish(stage:Stage, rail:Railway, progress:Assembly) {
  const shop=new Shop(stage.catalog,stage.materials,stage.fixed)
  const fleet=new Fleet(stage)
  const updates:Update[]=[]
  const nursery=new Nursery(shop)
  const ground=new Ground()
  buildExhibit(stage,shop,rail.layout,updates)
  underTable(shop,rail.layout)
  await progress(.14)
  buildGround(shop,ground)
  await progress(.29)
  buildTrack(stage,shop,rail,updates)
  buildOverhead(shop,rail.layout.circuits)
  shop.finish()
  await progress(.37)
  buildStation(stage,shop,nursery)
  // Projection mid-planes, in mm. Clip each strip on the near side of the
  // stock so a reflection contains the opposite platform or bridge steel.
  stage.reflections.add([0,17,median+4],0,1510,53,19,26)
  stage.reflections.add([0,17,median-4],Math.PI,1510,53,19,26)
  stage.reflections.add([0,26,town-31],0,1750,70,20,188)
  stage.reflections.add([0,18,front+60],Math.PI,1750,62,47,161)
  stage.reflections.add([350,elevation+20,upper-31],0,612,65,20,76)
  for(const s of [-1,1])stage.reflections.add([-highX+15.75*s,elevation+18,highZ],Math.PI/2*s,304,64,5,6)
  buildStreet(stage,shop,nursery)
  buildFarms(shop,nursery,ground)
  await progress(.47)
  const caps=new Shop(stage.catalog,stage.materials,stage.sceneryLids)
  buildTunnels(shop,ground,nursery,caps)
  caps.finish()
  await progress(.51)
  buildRiver(shop,ground,nursery,stage.resin)
  await progress(.58)
  buildWoodland(shop,nursery,ground)
  await progress(.65)
  buildVerges(shop,nursery,ground)
  await progress(.8)
  buildPark(stage,shop,ground)
  buildSignals(stage,shop,nursery,rail,updates)
  shop.finish()
  for(const item of stage.catalog.items){
    if(['2161','23-475','23-476','23-477','23-478'].includes(item.sku)){
      const corner=item.sku!=='2161'
      item.materials=[{sku:'shed',qty:corner?.0016:.0024},{sku:'greenhouse',qty:corner?.00116:.0006}]
    }
    if(item.sku==='23-241'&&item.qty>0)
      item.materials=[{sku:'shed',qty:.00165},{sku:'greenhouse',qty:.00024}]
    if(item.sku==='24-039')item.materials=[{sku:'24-391',qty:item.qty*.32}]
    if(item.sku==='rock')item.qty*=1150
    if(item.sku==='flowers')item.qty*=.06
    if(item.sku==='wire')item.qty*=1.15
  }
  return {fleet,updates,ground}
}
