import * as T from 'three'
import type {Stage,Assembly} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import type {Railway} from '../../core/operation.ts'
import {Shop} from '../../render/workshop.ts'
import {stoneTexture} from '../02/strata.ts'
import {gravelTexture} from '../02/granules.ts'
import {castings} from '../02/castings.ts'
import {Fleet} from '../01/rolling.ts'
import {plume} from '../04/plume.ts'
import {rolling} from './rolling.ts'
import {Builder} from './builder.ts'
import {bench,landscape} from './bench.ts'
import {permanentWay} from './permanent.ts'
import {cables} from './wiring.ts'
import {city} from './city.ts'
import {details} from './details.ts'
import {riverside} from './riverside.ts'
import {exhibits,timeBall} from './diorama.ts'
import {width,depth,railLevel,spacing,trackZ} from './tracks.ts'

export {room} from './room.ts'
export {default as photographs} from './album.generated.json' with {type:'json'}

function tunnelDarkness(stage:Stage){
  const w=1000,h=440,density=new Uint8Array(w*h*8)
  // Same two-plane lookup as the mountain rooms. Rail elevation is zero.
  for(let j=Math.floor((trackZ-25)/5);j<Math.ceil((trackZ+spacing+25)/5);j++)for(let i=650;i<704;i++)
    density[4*(j*w+i)]=Math.min(255,31*(i-649),31*(704-i))
  const image=new T.DataTexture(density,w,h*2)
  image.minFilter=image.magFilter=T.LinearFilter
  image.needsUpdate=true
  stage.uniform.tBores.value=image
}
export async function furnish(stage:Stage,rail:Railway,progress:Assembly){
  castings()
  stage.uniform.tStone.value=stoneTexture()
  await progress(.11)
  stage.uniform.tGravel.value=gravelTexture()
  stage.terrainRadius=2800
  const fixed=new Shop(stage.catalog,stage.materials,stage.fixed)
  stage.moving.add(stage.sceneryMotion)
  const scenery=new Builder(stage)
  const fleet=new Fleet(stage,rolling),updates:Update[]=[]
  const state=exhibits(rail)
  bench(stage,fixed,rail.layout)
  cables(fixed)
  await progress(.2)
  permanentWay(fixed)
  fixed.finish()
  await progress(.31)
  landscape(scenery)
  await progress(.39)
  const {roof,spin}=city(scenery)
  await progress(.57)
  const {drop,stars}=riverside(scenery)
  await progress(.68)
  details(scenery,updates)
  scenery.finish()
  tunnelDarkness(stage)
  const height=(x:number,z:number)=>{
    x+=width/2;z+=depth/2
    if(x>3246&&x<3524&&z>1447&&z<1836)return 198-railLevel
    // The station tracking shot runs under the intact roof. The obstacle
    // scan only needs the stalls and platforms below the cross braces.
    if(x>618&&x<1661&&z>1408&&z<1715){
      if(z>1564&&z<1596||z<1485)return 101-railLevel
      return 71-railLevel
    }
    if(x>691&&x<1529&&z>=1715&&z<1834)return 231-railLevel
    if(x>3547&&x<4454&&z>480&&z<1346)return 152-railLevel
    if(x>3722&&x<4039&&z>=1346&&z<1613)return 151-railLevel
    if(x>1740&&x<2500&&z>580&&z<1970&&Math.abs(x-2105)>39&&(z<trackZ-58||z>trackZ+spacing+58))return 4
    return z>trackZ-31&&z<trackZ+spacing+37?0:-railLevel
  }
  stage.obstacle=height
  plume(stage,updates,{STAR:[24.55,28],POST:[24.55,28],FINCH:[17.4,26.7]},rail.layout.circuits.length)
  updates.push(r=>{
    const visible=stage.sceneryLids.visible
    const part=stage.inspection?.sku
    const lift=part==='bc-shed'?false:state.lift||part==='bc-platform'||part==='bc-buffer'||part==='bc-goods'
    state.roofOpen=lift
    if(roof.visible===lift){
      roof.visible=!lift
      stage.farValid=stage.nearValid=false
      stage.pausedFrame.invalidate()
      stage.still.clear()
    }
    state.ball=state.event??timeBall(state.minute)
    spin(r.time*.018,visible)
    drop(state.ball,visible)
    stars.visible=visible
    stars.rotation.y=r.time*.167
  })
  for(const update of updates)update(rail,0)
  stage.arrangeLights()
  await progress(.82)
  return {fleet,updates,ground:{height,state}}
}
