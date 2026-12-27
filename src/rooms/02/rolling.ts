import type {RollingWorkshop} from '../01/rolling.ts'
import {panorama} from './glacier.ts'
import {ge644} from './savognin.ts'
import {tachometer} from './console.ts'
import {unit} from './allegra.ts'
import {cabMeter} from './abe-cab.ts'
import {heritage} from './heritage.ts'
import {bernina} from './bernina.ts'
import {heidi,heidiGear} from './heidi.ts'
import {centreBody} from './ge415.ts'
import {articulated} from './crocodile.ts'
import {greenCars} from './ew1.ts'

export const rolling:RollingWorkshop={
  instrument:(v,group,body)=>v.shell==='ge644'?tachometer(group,body):
    v.shell==='abe8'&&v.desk?cabMeter(group,body,v.direction):undefined,
  drive:(shell,group,body)=>shell==='heidi'?heidiGear(group,body):shell==='croc'?articulated(group):undefined,
  paint(g,m,i,lamp,riders){
    const v=m.vehicles?.[i]
    switch(v?.shell){
      case 'ge644':ge644(g,v,lamp,riders);break
      case 'heidi':heidi(g,lamp,riders);break
      case 'croc':centreBody(g);break
      case 'van4220':case 'ew1':greenCars(g,m,i,lamp,riders);break
      case 'panorama':panorama(g,m,i,lamp,riders);break
      case 'abe8':unit(g,m,i,lamp,riders);break
      case 'bernina':case 'landau':
        if(!i&&v.shell==='bernina')bernina(g,m,lamp,riders)
        else heritage(g,m,i,lamp,riders)
        break
      default:return false
    }
    return true
  }
}
