import {M, Shop, tint} from '../../render/workshop.ts'
import type { Stage } from '../../render/stage.ts'
import {PI} from '../../core/geometry.ts'
import {awning,cooler,darkWood,facadeWindow,gable,linen,mincho,sides} from './joinery.ts'
import { Nursery } from './planting.ts'

import {hex,signs,store} from './shopfront.ts'

function balcony(g:Shop,w:number,y:number,z:number,c:number){
  g.box(0,y,z,w+.87,.62,4.48,c,M.wood)
  for(const q of sides)g.box(q*w/2,y+2.66,z,.48,5.83,4.56,c,M.wood)
  for(let x=-w/2;x<w/2;x+=1.69)g.box(x,y+2.61,z+2.02,.29,5.22,.43,c,M.wood)
  for(const h of [1.28,5.21])g.box(0,y+h,z+2.08,w,.48,.57,c,M.wood)
}
export {corner} from './corner.ts'
function merchantLoft(g:Shop,wood:number,k:number,tiles:number){
  const inn=k===1||k===10,traditional=inn||k===0||k===9||k===11||k===5
  const [head,small,,,accent]=signs[k]
  const dark=tint(wood,.74),trim=tint(wood,1.21)
  const f=inn?.52:k===9?.87:1
  for(const y of [23.13,40.87,44.96])g.box(0,y,.67,60.86,1.33,1.43,wood,M.wood)
  if(k===0||k===2||inn){
    // Soot-dark screens under a projecting second floor, with retractable
    // timber shutters stacked at the sides of the opening.
    for(let j=-1;j<=1;j++)
      facadeWindow(g,j*15.631,32.817,.933,15.486,14.804,k===0?5:8,dark,
        [k===0?2:1,inn?3:0,k===2?3:0][j+1],inn||k===2)
    for(const s of sides){
      g.box(s*26.52,32.52,1.57,6.49,16.953,1.1,darkWood,M.wood)
      for(let t=-3;t<4;t++)g.box(s*26.58,32.5+t*2.19,2.1,5.592,2.064,.41,wood,M.wood)
      g.box(s*29.82,33.92,1.526,1.242,22.163,3.413,inn?linen:wood,inn?M.plaster:M.wood)
    }
  }else{
    const bars=k===6||k===8?3:k===11?10:5
    for(let j=-2;j<=2;j++)g.box(j*14.86,33.142,.632,1.211,24.5,1.183,wood,M.wood)
    for(const q of sides){
      const col=k===6||k===8?0x897f6e:wood
      facadeWindow(g,q*14.31,k===8?34.21:32.067,.956,k===5||k===8?19.641:25.96,
        k===5||k===8?10.752:13.589,bars,col,(k+(q<0?2:0))%4,k===9)
    }
    if(!traditional)awning(g,0,40.46,1.81,53.357,4.3,tiles)
    if(k===11||k===5){
      const sd=k===5?1:-1
      for(let j=0;j<19;j++){
        const y=37.981-j*.528
        g.box(sd*14.31,y,1.937,20.23,.49,.44,j%3?0x947452:0x8b633f,M.wood)
      }
    }
  }
  if(inn||k===0||k===7||k===11)balcony(g,inn?46.261:52.818,25.373,2.57,dark)
  for(let i=-7;i<=7;i++){
    const x=4.11*i
    g.box(x,45.727,2.957,1.259,1.271,4.973,dark,M.wood)
    g.box(x,45.723,5.542,.976,.973,.312,trim,M.wood)
    if(traditional)g.beam([x,43.779,.75],[x,45.42,4.42],.752,wood,M.wood)
  }
  const eaveHeight=inn?21.02:k===5?19.91:20.34
  const trimColor=inn||k===0||k===11?tiles:accent
  if(traditional){
    // Shallow tiled hood and small projecting battens over the ground floor.
    g.box(0,eaveHeight-1.267,2.54,65.94,.845,8.27,tint(trimColor,.62),M.wood,[.259,0,0])
    g.face([[-33.03,eaveHeight+.233,-1.46],[-33.03,eaveHeight-1.923,6.555],[33.03,eaveHeight-1.923,6.555],[33.03,eaveHeight+.233,-1.46]],
      trimColor,M.kawara,[[0,8.3],[0,0],[66.06,0],[66.06,8.3]])
    for(let j=-8;j<=8;j++){
      const x=j*3.848
      g.tube([x,eaveHeight+.06,-.36],[x,eaveHeight-1.689,6.731],.411,tint(trimColor,1.14),M.roof)
      if(inn)g.box(x,eaveHeight-.459,3.232,.551,.452,7.544,trim,M.wood,[.263,0,0])
    }
    g.tube([-33,eaveHeight-2.079,6.418],[33,eaveHeight-2.079,6.418],.683,0x3d4140,M.zinc)
  }else awning(g,0,eaveHeight,2.57,61.852,8.22,accent,k===2||k===3?0xddd0ab:undefined)
  const w=inn?27.68:k===6?45.27:k===0?40.21:32.361
  const raised=k===0||k===9
  const h=(raised?5.467:5.281)*f+.566
  const p=k===5?-8:k===3?7:0
  const y=eaveHeight+(raised?3.223:1.579)
  const bg=hex(accent)
  if(raised){
    // Deep, framed board above the hood with a softer, rubbed outer rim.
    for(const s of sides)g.box(s*w*.339,y-.691,2.613,1.27,h+2.139,1.688,wood,M.wood)
  }
  g.box(p,y,4.47,w+.96,h+.573,1.464,darkWood,M.wood)
  g.sign(p,y,5.303,w,h,head,{bg,ink:'#ffedc8',font:mincho,size:74,border:'#bc9a66'},0,1)
  for(const s of sides)for(const u of sides)
    g.cyl(p+s*(w/2-.643),y+u*(h/2-.617),5.356,.299,.217,0xcaa15a,M.steel,[PI/2,0,0])
  if(inn||k===5||k===6||k===11||k===0){
    const x=(k===5||k===1?-1:1)*26.586
    const h=inn?18.312:15.617
    g.box(x,32.077,3.059,4.615,h+.474,1.121,0x493628,M.wood)
    for(const f of sides)g.box(x,32.19+h*.37*f,1.671,2.946,.598,3.416,0x4a3327,M.steel)
    g.sign(x,32.077,3.708,4.365,h,small,{bg:inn?'#583320':'#e3d0ae',ink:inn?'#f4d785':'#6b2a22',font:mincho,size:47},0,1)
  }
}

export function merchant(g:Shop,stage:Stage,n:Nursery,x:number,y:number,z:number,k:number,yaw=0) {
  const [,,zh,en,,wall]=signs[k],inn=k===1||k===10
  const wood=inn?0x4b3223:[0x553925,0x654533,0x634430,0x4a3227,0x736051,0x432e22,0x6c5b42][k%7]
  const tiles=[0x515555,0x41474c,0x674239,0x627174,0x505862,0x344342,0x535d64,0x7b483d][k%8]
  // GM 2161 instructions, parts 17/24 along the eaves. Repurpose alternate
  // sashes, storefront, signs and projecting counter on the same footprint.
  g.kit('2161',[x,y,z],[70,64,55],()=>{
    g.shadow(0,.141,0,87,74,.63)
    g.box(0,.617,0,70,1.234,55,0xafa58e,M.concrete)
    g.box(0,33.112,0,60.39,26.213,41.04,wall,M.plaster)
    g.box(0,10.864,-8.483,60.13,19.72,24.373,wood,M.wood)
    g.box(0,20.126,.416,61.218,1.472,41.95,tint(wood,.813),M.wood)
    for(const s of sides){
      g.at([s*30.14,0,0],-s*PI/2,()=>{
        for(const h of [7,20.6,25,41.42,45.6])g.box(0,h,0,41.627,1.03,1.54,wood,M.wood)
        for(let j=-2;j<=2;j++)g.box(j*10.1,23.5,.43,1.23,45.5,1.17,wood,M.wood)
        facadeWindow(g,s*6.096,32.65,.61,13.413,10.11,5,wood,k%3)
        for(let i=0;i<9;i++)g.box(0,2.069+2.194*i,.42,40.682,.19,.4,tint(wood,.61),M.wood)
      })
      g.at([0,0,20.52*s],s===1?0:PI,()=>{
        if(s===1){merchantLoft(g,wood,k,tiles);return}
        for(const h of [2.54,19.97,24,41.39,45.43])g.box(0,h,.65,61,1.56,1.05,wood,M.wood)
        for(let j=-2;j<=2;j++)g.box(j*14.923,23.46,.67,1.27,45.5,1.19,wood,M.wood)
        facadeWindow(g,0,12,.83,29,12,6,wood,2)
        for(const q of sides)facadeWindow(g,q*14.956,32.043,.953,19.71,11.57,6,wood,k%3,inn)
        cooler(g,[19,1.241,3],0)
      })
      g.tube([s*31.652,1,-20.671],[s*31.652,45.514,-20.671],.745,0x675e50,M.zinc)
      g.tube([s*31.652,45.514,-20.671],[s*31.652,46.482,-25.74],.745,0x675e50,M.zinc)
      if(k===0||k===1||k===11){
        for(let j=0;j<=9;j++)g.box(s*31.811,24.406,-17.938+j*3.054,1.831,.444,1.094,0x6a4631,M.wood)
      }
    }
    g.at([0,0,19.586],0,()=>store(g,k,wood,k+19))
    gable(g,46.76,66.945,52.181,15.017,tiles,wood)
    const p=k===0||k===9||k===7?-21.642:21.538
    if(k!==6)n.garden(p,1.236,24.327,k===7?8.4:12.611,3.729,true,k)
    stage.light(g.world(3,14.381,14.17),24.67)
  },yaw,1,[zh,en])
}

export {house} from './homes.ts'
