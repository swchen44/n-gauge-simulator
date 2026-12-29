import type {RollingWorkshop} from '../01/rolling.ts'
import {motion,prussian,tender} from './steam.ts'
import {coach} from './coach.ts'
import {diesel} from './diesel.ts'
import {carDeck,axleSets,movable} from './decks.ts'

export const rolling:RollingWorkshop={
  paint(g,m,i,lamp,riders){
    const v=m.vehicles![i],last=i===m.lengths.length-1
    switch(v.shell){
      case 'p8':prussian(g,lamp.front);break
      case 'p8coal':tender(g);break
      case 'bpmmz':case 'prussia':coach(g,v,i,lamp,riders,last);break
      case 'br218':case 'oceanDE': diesel(g,v,lamp);break
      case 'autoflat':case 'laeks':carDeck(g,v,i,riders,lamp.back,last);break
    }
    return true
  },
  drive(shell,group,body,v){
    if(shell==='p8')return motion(v,group,body)
    if(shell==='laeks')return axleSets(v,group)
  },
  instrument:movable
}
