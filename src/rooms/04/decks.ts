import type {Group} from 'three'
import type {Shop} from '../../render/workshop.ts'
import {M,tint} from '../../render/workshop.ts'
import {PI,type V3} from '../../core/geometry.ts'
import {sample,type Train,type Car} from '../../core/operation.ts'
import type {Vehicle} from '../../core/types.ts'
import {type Fittings,serviceTruck,signs,sideOn,lens,across,seal} from '../01/machine.ts'
import {type Rider,type MakeGroup,wheel} from '../01/rolling.ts'
import {buffers,marine} from './fittings.ts'
import {upper,lower,pilotIndex} from './stock.ts'
import {axle,motor,paints,yellow} from './car.ts'
import {position,rideOf,steering} from './voyage.ts'

const beam=0xb0231c
export function axleSets(v:Vehicle,group:MakeGroup){
  // Two rigid half-bodies share a single centre wheelset. Keep that axle
  // on the track at the articulation, even when the couplers swing.
  const fore=v.variant==='pilot'||v.variant==='front'
  const trucks=(fore?[31,-v.length/2]:[-31]).map(x=>{
    const frame=group(g=>serviceTruck(g,0,1))
    const pair=group(g=>wheel(g),frame)
    pair.position.y=2.93
    return {frame,pair,x}
  })
  return (mm:number,c:Car,t:Train)=>{
    for(const {frame,pair,x} of trucks){
      const p=sample(t,c.s+x*t.orientation)
      frame.position.set(p.x,p.y,p.z)
      frame.rotation.y=-p.a
      pair.rotation.z=-mm/2.93*t.orientation
    }
  }
}
function camper(g:Shop,c:number){
  g.scale(1.46,1.2,1.13,()=>motor(g,c))
  g.box(-3,10.07,0,28.62,8.46,11.866,c,M.lacquer)
  g.box(-3,14.31,0,28.7,.79,11.77,0xede7dc,M.zinc)
  for(const s of signs){
    g.box(-2.17,10.31,s*5.972,24.68,3.71,.089,0x283435,M.window)
    for(const x of [-9,-2.1,4.1])g.box(x,10.28,s*6.058,.383,4,.151,seal,M.satin)
    g.box(-2.7,6.19,s*5.969,28.14,.77,.141,0x3a6573,M.satin)
  }
  g.box(-9,14.861,0,6.39,.61,6.67,0x585859,M.zinc)
  g.box(-9,15.377,0,6.79,.51,7.1,0xeee6d7,M.zinc)
  g.box(11.376,11.557,0,1.13,4.899,10.986,0xe1e2d7,M.satin)
}
function carried(g:Shop,riders:Rider[],car:number,p:V3,k:number,camperVan=false,star=false){
  const sku=camperVan?'fr-van':'066952'
  const item=g.kit(sku,p,camperVan?[39,16,13]:[26.2,9.4,11.8],()=>{
    if(camperVan)camper(g,0xf1eadb)
    else motor(g,star?yellow:paints[k%paints.length],star)
  })
  item.moving=true
  // A paint swatch can recur on both levels. Address the physical bay
  // instead, keeping the vehicle index at the end for turn-by-turn tracking.
  const tier=star||p[1]===upper?'U':p[1]===lower?'L':'F'
  const bay=tier+(star||p[0]<0?1:tier==='F'&&p[0]>1?3:2)
  const deck=tier==='U'?['上層車位','Upper deck']:tier==='L'?['下層車位','Lower deck']:['單層車位','Open deck']
  const name=tier==='F'?['藍色運車列車','Blue AUTOZUG']:['敘爾特運車列車','Sylt Shuttle']
  item.key=g.source.key+'-auto'+bay+'-'+car
  item.note=star?['上層的黃車・點「窗邊」入座。','Yellow car on the upper deck. Select Window to sit inside.']:
    [`${name[0]}・第 ${car+1} 車・${deck[0]} ${bay}`,`${name[1]} · Car ${car+1}  ${bay}  ${deck[1]}`]
  const ride:Rider={part:item,car,at:item.pos,yaw:0}
  riders.push(ride)
  return ride
}

function floor(g:Shop,x:number,y:number,len:number,c:number){
  g.box(x,y-.512,0,len,1.021,17.82,0x555757,M.zinc)
  g.box(x,y-.12,0,len,.23,13.41,0x797870,M.zinc)
  for(const s of signs){
    g.box(x,y-.096,s*4.29,len,.224,3.648,0x918e81,M.steel)
    g.box(x,y+.128,s*6.63,len,.46,.44,0xb9b7aa,M.steel)
    g.box(x,y-.541,s*8.573,len,1.332,.693,c,M.satin)
    for(let j=0;j<Math.floor(len/3.01);j++){
      g.box(x-len*.5+1.213+j*3.01,y+.044,s*4.38,.259,.089,3.308,0x413c35,M.zinc)
    }
  }
}
function upperRail(g:Shop,s:number,x:number,len:number){
  const z=s*8.86
  for(const y of [upper+2.92,upper+5.61])g.box(x,y,z,len,.211,.251,y>24?0xc6c4b7:0x8c8c84,M.steel)
  for(let j=0;j<5;j++)g.box(x+(j-2)*len/4,upper+2.64,z,.32,5.99,.319,0x949899,M.steel)
}
export function carDeck(g:Shop,v:Vehicle,car:number,riders:Rider[],bank:Fittings['back'],last:boolean){
  const flat=v.shell==='autoflat',len=v.length-3.5,l=len/2,c=flat?marine:beam
  const y=flat?8.51:lower
  const joint=v.variant==='front'||v.variant==='pilot'?-1:1
  floor(g,0,y,len,c)
  if(!flat)floor(g,0,upper,len,c)
  for(const s of signs){
    const z=s*8.891
    g.box(0,y-1.167,z,len,1.628,.711,c,M.satin)
    g.box(0,y-1.831,z,len,.279,.983,tint(c,.78),M.zinc)
    for(let i=-3;i<=3;i++){
      const u=i*(len-2)/6
      g.box(u,y-.935,z+s*.39,.352,1.869,.21,tint(c,.74),M.satin)
      g.cyl(u,y-.49,z+s*.54,.195,.133,0xbcb4a3,M.steel,across)
      if(!flat)g.box(u,upper-.509,z+s*.286,.571,1.57,.26,c,M.satin)
    }
    if(flat){
      for(let k=0;k<=9;k++)g.box((k/9-.5)*len,y+3.789,z,.438,8.06,.462,c,M.satin)
      for(let j=1;j<=3;j++)g.box(0,y+j*2.516,z,len,.231,.346,c,M.zinc)
      g.box(0,y+2.11,z,len,4.42,.39,c,M.satin)
      g.sign(0,y+2.34,z+s*.213,16.13,3.37,'AUTOZUG    Sylt',{ink:'#fcf6e9',transfer:true},sideOn(s))
      g.box(0,y-2.37,z,len-32,3.32,.48,c,M.satin)
      g.sign(0,y-1.7,z+s*.54,24,1.36,'D–RDC  25 80  4363 104-6     Laaers',{ink:'#fcf6ea',transfer:true},sideOn(s))
    }else{
      for(const [j,u] of [-l+.9,-.35,l-.9].entries()){
        g.box(u,13.06,z,1.056,13.88,.72,c,M.satin)
        g.box(u,13.1,z+s*.39,.211,13.63,.237,tint(c,1.13),M.satin)
        g.box(u,18.23,z+s*.03,1.868,2.76,.958,c,M.satin)
        g.cyl(u,17.77,z+s*.58,.52,.151,0xb6b2a8,M.steel,across)
        g.box(u,10.036,z+s*.561,.584,.94,.081,j===1?0xefe6d8:0xefa84a)
      }
      if(s<0||!(v.variant==='pilot'||v.variant==='turn'))upperRail(g,s,0,len)
      g.box(0,y-1.746,z,len-21,2.211,.408,c,M.satin)
      g.box(0,y+1.398,z,len,.307,.37,c,M.satin)
      g.box(0,upper-1.213,z,len,.49,.685,c,M.satin)
      g.sign(5.2,y-1.184,z+s*.437,22.41,1.09,'21 80 43 64 058-1     Laeks   552',{ink:'#ede5d4',transfer:true},sideOn(s))
      g.sign(-15.21,y-1.284,z+s*.437,2.801,1.566,'DB',{ink:'#c52221',bg:'#fff6e7'},sideOn(s))
      if(joint<0){
        g.box(19.5,upper-1.13,z,20.34,2.61,.68,beam,M.satin)
        g.sign(19.5,upper-1.13,z+s*.36,18.34,2.16,'Sylt Shuttle',{ink:'#fff2de',transfer:true},sideOn(s))
      }
    }
    for(const u of [-l+4.16,l-4.16])g.box(u,y-1.26,z+s*.479,.83,1.41,.19,0xf4ce5d,M.satin)
    if(flat||s!==joint)g.at([0,0,0],sideOn(s),()=>buffers(g,l-.779,true))
  }
  if(last)g.at([0,0,0],PI,()=>{
    for(const s of signs)lens(g,bank,l,y+1.79,s*7.94,.78,1.07,'tail',false)
  })
  if(flat){
    carried(g,riders,car,[-33,y,0],car*4)
    carried(g,riders,car,[.14,y,0],car*4+1)
    carried(g,riders,car,[34,y,0],car*4+2,car%2===1)
  }else{
    for(const s of signs){
      carried(g,riders,car,[s*19.35,y,0],car*5+s)
      if(v.variant!=='pilot'&&v.variant!=='turn')
        carried(g,riders,car,[s*19.35,upper,0],car*5+s+2)
    }
  }
}

export function movable(v:Vehicle,group:MakeGroup,body:Group,riders:Rider[]){
  if(v.variant!=='pilot'&&v.variant!=='turn')return
  const rail=group(g=>upperRail(g,1,0,v.length-3.5),body)
  let rider:Rider
  const pilot=v.variant==='pilot'?group(g=>{rider=carried(g,riders,pilotIndex,[0,0,0],0,false,true)},body):undefined
  const tyres=pilot?signs.map(s=>{
    const wheel=group(g=>g.use(rider.part,()=>axle(g)),pilot)
    wheel.position.set(s*8.13,1.943,0)
    return wheel
  }):[]
  const parked=position(0)
  return (t:Train)=>{
    const crossing=rideOf(t),p=crossing?.pose??parked
    rail.visible=!crossing||crossing.phase==='cross'||crossing.phase==='ready'
    if(pilot){
      pilot.position.set(p.x,p.y,p.z)
      pilot.rotation.set(0,-p.yaw,p.pitch,'YZX')
      const {angle,roll}=steering(p.x-parked.x)
      tyres[0].rotation.z=roll
      tyres[1].rotation.set(0,-angle,roll,'YXZ')
      rider.at=[p.x,p.y,p.z]
      rider.yaw=p.yaw
    }
  }
}
