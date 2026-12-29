import * as T from 'three'
import {PI,type V3,smooth} from '../../core/geometry.ts'
import type {Update} from '../../render/rails.ts'
import {M,Shop} from '../../render/workshop.ts'
import {signs,black,aluminium} from '../01/machine.ts'
import {front,base,niebuell,westerland} from './tracks.ts'
import {upper} from './stock.ts'
import {rideOf,pilotOffset,carY,roadTop,clear} from './voyage.ts'
import {blood,white} from './fittings.ts'

const steel=0x676d6c,umber=0x52443a,amber=0xe8ad42
const edge=17.41
function railings(g:Shop,x:number,dx:number,z:number,s:number){
  const h=(j:number)=>carY(x+dx*j)
  g.box(x,h(0)+2.876,z,.592,6.21,.584,steel,M.steel)
  for(const y of [3.34,6.01]){
    g.tube([x,h(0)+y,z],[x+dx,h(1)+y,z],.315,aluminium,M.steel)
  }
  if(s%2===0)g.box(x,h(0)+5.661,z,.695,.785,.659,amber,M.satin)
}
export function ramp(g:Shop,modern:T.Group,updates:Update[],island:boolean){
  const mid=(island?westerland:niebuell)+pilotOffset,d=island?1:-1
  const item=g.kit('fr-ramp',[mid+d*137,0,front+clear],[313,35,33],()=>{
    g.at([-d*137,0,-clear],0,()=>{
      const deck=(x:number):V3=>[x,carY(x),edge]
      const asphalt=(x:number):V3=>[x,carY(x),44.5]
      for(let i=0;i<23;i++){
        const x=i*12*d,u=x+12*d,y=carY(x)
        g.face([deck(x),deck(u),asphalt(u),asphalt(x)],i%2?0x76797a:0x707475,M.zinc)
        for(const z of [edge+.59,43.82]){
          const yy=carY(u)
          g.face([[x,y,z],[u,yy,z],[u,yy-2.177,z],[x,y-2.177,z]],blood,M.satin)
          g.beam([x,y+.106,z],[u,yy+.105,z],.476,z<20?amber:white,M.satin,.64)
          g.beam([x,y-2.176,z],[u,yy-2.176,z],.523,steel,M.zinc,.947)
          if(i%2===0&&y>base+3.2){
            g.box(x,(base+y-2.3)/2,z,1.57,y-2.22-base,1.53,steel,M.zinc)
            if(i<15)g.beam([x,base+.3,z],[x+d*24,carY(u+d*12)-2.4,z],.478,umber,M.steel)
            g.box(x,base+.39,z,3.45,.721,3.42,steel,M.concrete)
          }
          if(z>31||i>=6)railings(g,x,u-x,z,i)
        }
        for(const z of [clear-4.5,clear+4.5])g.beam([x,y+.045,z],[u,carY(u)+.045,z],.085,0x575552,M.asphalt,2.11)
        if(i%2===1)g.beam([x,y+.08,clear],[x+d*6,carY(x+d*6)+.08,clear],.155,white,M.satin,.842)
      }
      // The lower run-out meets the paved road. An overhead sign is set
      // beyond the rise, leaving room for the car to pass underneath.
      g.box(d*288,roadTop-.157,clear,26,.379,27.122,0x6d7072,M.asphalt)
      const postX=d*263
      for(const z of [16.53,45.86]){
        g.box(postX,base+12.67,z,.997,25.32,1.113,0x727a78,M.steel)
        g.box(postX,base+2.262,z,2.31,4.51,2.15,blood,M.satin)
      }
      g.box(postX,base+22.436,clear,1.23,6.25,32.114,blood,M.satin)
      for(const s of signs){
        g.sign(postX+.642*s,base+22.436,clear,30.63,5.46,island?'Westerland   ↑':'↑   Sylt Shuttle',{bg:'#b7271c',ink:'#f8f5e6',weight:700},[0,PI/2*s,0],1)
      }
      g.box(d*128,10.47,44.3,61.31,6.741,.65,blood,M.satin)
      g.sign(d*128,10.47,44.69,59.21,6.372,island?'Westerland    ·    Sylt':'DB    Sylt Shuttle',{ink:'#fff9ea',bg:'#ba231d'},0,1)
    })
  })
  const apron=new T.Group(),plate=new Shop(g.catalog,g.materials,apron,0,item)
  apron.position.set(mid,upper,front+edge)
  plate.box(d*30,-.27,-4.49,72.471,.53,9.073,steel,M.zinc)
  for(let i=0;i<26;i++){
    const x=d*(i*2.77-4.68)
    plate.box(x,.061,-4.49,.38,.121,9,i%2?0xd3c293:aluminium,M.steel)
    plate.box(x,.081,-8.604,2.73,.25,.692,i%2?black:amber,M.satin)
  }
  plate.finish()
  modern.add(apron)
  apron.rotation.x=PI*.483
  updates.push(r=>{
    const trip=rideOf(r.trains.get('A'))
    const open=trip&&(island?(trip.phase==='unload'||trip.phase==='landed'):trip.phase==='load')
    const a=open?0:PI*.483
    if(trip?.phase==='unload'&&island)apron.rotation.x=(1-smooth(0,.75,trip.elapsed))*PI*.483
    else if(trip?.phase==='ready'&&!island)apron.rotation.x=smooth(0,1.12,trip.elapsed)*PI*.483
    else apron.rotation.x=a
  })
}
