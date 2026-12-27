import {PI} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {sides,brass,dark,walnut,iron,linen,roof,windowFrame,clockFace,chimney,door,typeface,flowerbox} from './craft.ts'
import {chaletStop,hallRoof,cafeRoof} from './tracks.ts'
import {booth} from './terrace.ts'
import {person} from './travellers.ts'

// KATO gives the 181 × 78 mm base. The timber elevations, trim, platform
// adaptor and heights are estimates for this particular mountain setting.
// Local +Z is the platform face, -Z the mountain path and the access ramp.
const red=0xb34e35,cedar=0x795037,deep=0x523323,stone=0x93897d,porch=0xd2c8ad
const sign={ink:'#fbfbf4',bg:'#133961',size:64,weight:600}
const {width:w,depth:d,along,edge}=chaletStop

function foundation(g:Shop){
  // The low platform is supplied with the station. The separate stone
  // plinth below is part of the scratch-built mounting bed.
  g.box(0,-1.47,0,w,2.94,d,stone,M.concrete)
  g.box(-1.5,-.23,3.12,177,.48,68.19,0xb9b09f,M.platform)
  for(let i=0;i<14;i++){
    const x=w*((i+.5)/14-.5)
    g.box(x,-.47,37.78,w/14-.097,1.08,2.44,tint(0xbdb6a8,.93+.016*(i%5)),M.concrete)
    g.box(x,-2.04,38.49,w/14-.065,2.04,.91,0x9d978f,M.concrete)
  }
  g.box(0,.049,36.18,w,.089,.84,0xe8deb4,M.tactile)
  g.box(0,.047,35.38,w,.083,.23,0xe3b44f,M.paint)
  // Three steps and a shallow ramp along the road face. The landing and
  // handrails are separate from the dry-stone wall behind the terrace.
  for(let j=0;j<3;j++)g.box(-68,-2.86+.96*j,-37.91+2.2*j,42,1.79,2.28,stone,M.concrete)
  g.box(-.7,-1.26,-35.12,92,2.23,7.26,0x918979,M.concrete)
  g.box(-.7,-.946,-35.12,91,.56,6.46,0xb1aa9a,M.concrete,[0,0,-.022])
  for(const u of [0,2.69,5.12])g.tube([-46,u,-38.16],[43,u-1.95,-38.16],.47,porch,M.steel)
  for(let j=0;j<=10;j++)g.cyl(-46+j*8.9,2.41-.2*j,-38.16,.49,5.45,porch,M.steel)
  g.shadow(10,.034,-3,156,65,.85)
}

function hall(g:Shop){
  const q=hallRoof
  g.at([q.x,0,q.z],0,()=>{
    g.box(0,1.29,0,121,2.7,41,0xa19886,M.concrete)
    g.box(0,10.34,0,119,16.37,40,cedar,M.timberWall)
    g.box(0,25.9,0,119.58,14.81,40.31,0x69422c,M.timberWall)
    for(const t of sides){
      g.box(0,18.48,20.23*t,120.7,1.33,.89,deep,M.wood)
      g.box(0,32.61,20.26*t,122,1.02,1.05,dark,M.wood)
      g.at([0,0,t*20.17],t===1?0:PI,()=>{
        for(let j=-3;j<=3;j++)g.box(j*16.44,18.07,.49,1.36,.91,1.71,tint(walnut,1.3),M.wood)
        for(const k of [-42,-17.7,15.6,40.71])windowFrame(g,k,25.24,7.83,8.04,k*13,red,t===1&&k!==15.6,linen)
        if(t===1){
          door(g,-38,.36,9.14,14.07,deep)
          door(g,-5,.36,9.14,14.07,0x496050)
          door(g,9,.36,9.14,14.07,walnut)
          windowFrame(g,-22,8.77,9.42,7.4,12,0,false,linen)
          windowFrame(g,23.81,8.77,9.42,7.4,63,0,false,linen)
          for(const s of sides)door(g,43+6.21*s,2.41,11.89,12.71,deep,false)
          g.box(43.38,1.36,2.27,31,2.41,4.45,0x83613f,M.wood)
          g.box(2.1,16.21,1.11,28,3.72,1.02,iron,M.satin)
          g.sign(2.1,16.21,1.664,27.5,3.51,'Belvedere',sign,0,1)
          g.sign(-22,14.21,1.15,11.43,2.3,'Billette',sign)
          g.box(-22,4.61,1.74,12.63,.58,3.69,0xbc925e,M.wood)
          g.box(47,16.91,1,24,.674,1.13,iron,M.zinc)
          g.sign(29.12,16.08,.73,6,2.62,'POST',{ink:'#221c0b',bg:'#e9c161',size:38})
        }else{
          door(g,38,.25,9.17,13.45,deep)
          for(const x of [-41,-26])windowFrame(g,x,9.42,6.36,7.89,3,0,false,walnut)
          for(const s of sides)door(g,8.22*s,1.17,8.67,12.92,walnut,false)
          g.sign(10.61,16.38,.86,21.7,3.08,'BELVEDERE',{...sign,font:typeface,ink:'#3d3423',bg:'#efd9ac'})
        }
        for(const k of [-57.61,-30.16,31.3,57.61]){
          g.box(k,17.4,1.53,1.13,.58,3.11,iron,M.zinc)
          g.box(k,16.87,2.35,3.07,.74,1.56,0xffe0a1,M.lamp)
        }
      })
      g.at([59.71*t,0,0],-t*PI/2,()=>{
        for(const v of sides)windowFrame(g,8.41*v,25.47,6.81,8.07,v+7,red,false)
        if(t<0){
          balconyRail(g)
          door(g,-7.84,.26,7.97,13.92,deep)
          windowFrame(g,6.16,9.34,8.21,7.26,63,0,false)
        }else{
          door(g,0,2.69,15.42,12.66,deep,false)
          g.box(0,1.33,3.93,23,2.73,8.21,stone,M.concrete)
        }
        g.box(0,33.97,.78,22.6,4.68,.91,0x322619,M.wood)
        g.sign(0,33.97,1.29,22.18,4.29,'Belvedere',sign,0,1)
      })
    }
    roof(g,q.h,q.w,q.d,q.rise,0xaf4f36,q.eave,walnut,cedar)
    chimney(g,-25.23,37.88,-7.27,13.07,0xb2a291)
    chimney(g,39.66,35.37,12.19,11.37,0xb29576)
    // Snow bars supported at every third rafter.
    for(const s of sides){
      g.tube([-63,34.31,21.19*s],[63,34.31,21.19*s],.65,0x6f5144,M.steel)
      for(let j=-5;j<=5;j++)g.box(12*j,33.92,21.12*s,.43,1.93,1.38,0x775949,M.zinc)
    }
  })
}
function balconyRail(g:Shop){
  g.box(0,18.59,3.12,35.19,1.06,6.51,deep,M.wood)
  for(const s of sides)g.box(17.17*s,21.05,3.11,.82,5.2,6.43,cedar,M.wood)
  for(let j=-11;j<=11;j++)g.box(j*1.48,21.03,6.36,1.29,4.98,.54,walnut,M.wood)
  g.box(0,23.52,6.38,35.9,.83,.96,0x956947,M.wood)
}

function refreshment(g:Shop,stage:Stage){
  g.at([cafeRoof.x,0,cafeRoof.z],0,()=>{
    const fascia=0xc3b398
    for(const t of sides){
      for(const k of sides){
        const x=15.43*k,z=t*19
        g.box(x,8.85,z,.95,17.68,1.24,porch,M.wood)
        g.box(x,1.62,z,1.64,3.16,1.8,iron,M.zinc)
        g.beam([x,12.5,z],[x-5.57*k,17.71,z],.65,porch,M.wood)
        g.beam([x,12.5,z],[x,17.71,z-5.57*t],.65,porch,M.wood)
      }
      g.box(0,17.3,t*19,32.38,1.51,1.3,fascia,M.wood)
      g.box(0,18.4,t*10.3,cafeRoof.w,.78,cafeRoof.d-20.6,0xbbb69f,M.zinc,[.052*t,0,0])
      g.box(0,4.26,t*18.9,30.91,.56,1.28,porch,M.wood)
      for(let k=-9;k<=9;k++)g.box(k*1.58,2.24,t*18.9,1.23,4.22,.57,porch,M.wood)
    }
    for(let j=-5;j<=5;j++)for(const t of sides)g.box(j*3.44,18.87,t*10.22,.15,.46,20.48,0xb7ac96,M.zinc,[t*.052,0,0])
    g.box(0,17.76,0,32,.81,1.29,porch,M.wood)
    g.box(0,17.4,0,7.32,.69,1.84,0xffdb9c,M.lamp)
    g.box(0,20.61,19,24,4.07,.85,iron,M.steel)
    g.sign(0,20.61,19.48,23.57,3.79,'Café  •  Terrasse',{...sign,ink:'#fff2c7',bg:'#a03126',font:typeface})
    for(const t of sides)booth(g,t*7.56,9.73,t===1?1:0)
    // The narrow counter keeps the entrance to the station clear.
    g.box(-3.91,3.24,-15.26,19.67,6.48,4.57,walnut,M.timberWall)
    g.box(-3.91,6.44,-15.26,20.16,.71,5.23,0xbd966a,M.wood)
    for(const j of [-1,0,1]){
      const x=j*5.23-3.91
      g.cyl(x,.182,-10.81,3.34,.34,iron,M.steel)
      g.cyl(x,2.21,-10.81,.531,4.37,brass,M.steel)
      g.cyl(x,4.52,-10.81,2.77,.613,0x78362b,M.satin)
      g.cyl(x,6.84,-15.14,1.83,.17,linen,M.satin)
      g.cyl(x,7.34,-15.14,1.03,.97,linen,M.satin)
    }
    for(const x of [-8.12,8.12])flowerbox(g,x,4.95,19.67,10.71,32+x)
    stage.light(g.world(2,14.2,5),30)
  })
}

export function belvedere(g:Shop,stage:Stage,h:number){
  const z=-edge-d/2
  const base=g.kit('bahnsteig',[along,0,z],[w,h+4,d],()=>{
    g.box(0,(h-11.75)/2,0,w,h+5.86,d-.37,0x907d68,M.ashlar)
    g.box(0,h-3.46,0,w,.98,d-.15,0x544a39,M.concrete)
  },0,1,['站舍底座下的石砌墊層','Stone support under the station base'],'B-pad')
  base.materials=[{sku:'masonry',qty:(w+d)*.000024},{sku:'shed',qty:w*d*.00000114}]
  g.kit('23-245A',[along,h,z],[w,56,d],()=>{
    foundation(g)
    hall(g)
    refreshment(g,stage)
    g.at([-27,0,18.1],0,()=>{
      g.box(0,18.72,2.16,.59,.97,6.77,iron,M.steel)
      for(const t of sides)g.at([-.39*t,15.88,4.72],PI/2*t,()=>clockFace(g,0,0,0,6.29))
    })
    for(const x of [-25,27])stage.light(g.world(x,11.66,15.94),37)
    person(g,[22.71,.086,23.7],2.71,'ticket')
    person(g,[-7.9,.086,21.73],2.92,'travel')
    person(g,[-3,.086,22.21],1.39,'child')
    person(g,[-86.1,.086,26.01],-.76,'walk')
  },0,1,undefined,'B-cafe').materials=[{sku:'flowers',qty:.17}]
}
