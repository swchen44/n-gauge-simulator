import '../01/paddy.ts'
import {Nursery} from '../01/planting.ts'
import {M,mix,tint,type Shop} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {person} from '../01/figures.ts'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {Garden} from './forest.ts'
import {tuft} from './foliage.ts'
import {Land,riverX,wash} from './land.ts'
import {depotHouse} from './architecture.ts'
import {railing} from './veranda.ts'

const sides=[-1,1],sin=Math.sin,cos=Math.cos
function crop(g:Shop,x:number,z:number,w:number,d:number,i:number){
  const wet=i%3!==1,rand=rng(11360+31*i)
  const colour=wet?i%2?0x95ab41:0xacb53e:0x6c8c35
  const item=g.kit('fields',[x,3.41,z],[w,4,d],()=>{
    g.box(0,-1.94,0,w,3.88,d,0x675638,M.soil)
    for(const s of sides){
      g.box(0,.52,(d/2-1.52)*s,w,1.45,3.06,0x8f9148,M.flock)
      g.box((w/2-1.54)*s,.51,0,3.12,1.52,d,0x94894d,M.flock)
    }
    const a=w/2-3,b=d/2-3
    if(wet)g.face([[-a,.44,-b],[-a,.44,b],[a,.44,b],[a,.44,-b]],0x697b67,M.water,[[.012,0],[.014,0],[.008,0],[.003,0]])
    const n=Math.floor((w-8)/(wet?2.97:3.87)),m=Math.ceil((d-9)/14),dx=(w-8)/n,dy=(d-9)/m
    for(let j=0;j<n;j++){
      const c=tint(colour,rand(.92,1.11)),u=(j+.5-n/2)*dx
      if(!wet)g.box(u,.2,0,2.64,.48,d-6.71,0x84653e,M.soil)
      for(let k=0;k<m;k++){
        const h=rand(2.49,4.05)
        g.shape(wet?'rice':'crops',u+.18*sin(k*.51+j*.03),.31,(k+.5-m/2)*dy,wet?2.36:3.39,h,dy,
          tint(c,rand(.91,1.09)),M.crop,(j+k)%2?PI:0)
      }
    }
    for(let j=0;j<61;j++){
      const v=Math.sign(rand(-1,1))*(d/2-1.6)
      g.shape('crops',rand(-a,a),1,v,rand(.91,2.27),rand(.49,1.83),rand(1.41,4.46),0x7d8a3a,M.crop,1.54)
    }
  },0,w*d*60e-6)
  if(wet)item.materials=[{sku:'water',qty:(w-6)*(d-6)*.00047}]
}
function plains(g:Shop,stage:Stage,b:Garden){
  const r=b.r
  for(const [x,z,w,d,i] of [
    [-731,918,212,131,0],[-506,923,203,119,1],[-339,937,104,104,2],[-738,721,181,29,3],
    [-450,676,137,132,4],[-471,777,171,45,5],[-215,658,156,97,6],
    [-1688,941,216,86,7],[-1873,941,135,86,8],[-1301,927,149,95,9]
  ])crop(g,x,z,w,d,i)
  for(const [x,z,w,d,i] of [
    [-1527,912,47,35,0],[-1461,945,52,37,1],[-1107,942,66,36,2],[-1023,951,52,43,3],[-122,920,71,35,2],
    [-95,659,38,38,0]
  ]){
    g.kit('timberhut',[x,2.84,z],[w+8,29,d+7],()=>{
      depotHouse(g,stage,'','',w,d,i%2?0xc3ad84:0x825438,0x623e27,[0x3c4142,0x835240,0x4f655e,0x59524d][i])
    },PI)
  }
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=-1119+i*45+r(-4,5),z=855+j*43+r(-4,4)
    if(j===2||i===0&&j===1)continue
    b.plant('longan',x,z,r(31,44),r(28,43),true)
  }
  for(const [x,z] of [[-1669,662],[-1778,677],[-1330,641],[-1344,701],[-1298,674],[-958,665],[-914,650],[-865,746],[-386,708],[-74,725],[-308,755],[-1974,854],[-1469,987],[-772,845],[-626,844],[-37,866]]){
    b.plant('camphor',x,z,r(48,78),r(31,52),true)
  }
  for(const [x,z] of [[-790,741],[-568,711],[-307,651],[-85,882],[-1427,689],[-1810,652],[-963,971],[-33,667]]){
    for(let i=0;i<4;i++)b.plant('palm',x+r(-11,14),z+i*8.42,r(78,115),r(29,44))
  }
  for(let i=0;i<13;i++)b.plant('palm',-815+16.33*i,711+r(-4.3,8.4),r(75,123),r(29,42))
  for(const x of [-779,-614,-523,-367,-276,-249,-61])b.plant('palm',x,976,r(81,104),r(24,38))
  for(const x of [-806,-729,-434,-1888])person(g,[x,4.67,x===-1888?899.2:855.1],1.6,'walk')
  const n=new Nursery(g,2027)
  for(const [x,z] of [[-1660,767],[-1517,767],[-358,785],[-95,780],[-1073,779]]){
    n.garden(x,14.81,z,22,4.9,true)
  }
  for(const [x,z] of [[-1352,628],[-952,734],[-382,661],[-262,733],[-93,767],[-284,703],[-1485,690]])n.garden(x,2.82,z,25,6.43,false)
  // Scattered verge plants and hand-laid grass tufts continue the green
  // line alongside both rails, interrupted at the road crossing.
  for(let i=0;i<466;i++){
    const x=r(-1936,-42),z=r(834,847)
    if(Math.abs(x+894)<47)continue
    g.kit('foliage',[x,2.97,z],[9,3,9],()=>{
      if(i%4===0)n.bush(0,0,0,r(5,17),r(3,7),r()<.5?0x74813b:0x50612a)
      n.tuft(0,0,0,4.55,22)
    },0,.129)
  }
  for(let j=0;j<2;j++){
    const x=j?-738:-1653
    g.kit('low-fence',[x,2.74,849],[j?228:561,6.44,1.09],()=>{
      const length=j?228:561
      railing(g,[-length/2,0,0],[length/2,0,0],15,0x797469,5.67,true)
    },0,j?.228:.561)
  }
}
function tea(g:Shop,b:Garden){
  const {land,r}=b
  // Curving, clipped hedges climb the hillside next to the horseshoe.
  for(let m=0;m<4;m++)for(let n=0;n<2;n++){
    const x=-1643+134*m,z=57+123*n,off=(m%2)*14
    const area=g.catalog.add('tea',[x,land.height(x,z),z],[128,9,116])
    g.use(area,()=>{
      for(let j=0;j<8;j++){
        const col=mix(0x4d732d,0x8b9b38,r(.13,.93))
        let prev:V3|undefined
        for(let k=0;k<=20;k++){
          const v=z+(k-10)*5.57+off,u=x+(j-3.5)*14.87+sin(.021*v+.72*m)*12
          const y=land.height(u,v),p:V3=[u,y+3.81,v]
          if(land.gap(u,v)<43||land.slope(u,v)>1.68){prev=undefined;continue}
          if(prev)g.tube(prev,p,9.06,tint(col,.92),M.hedge)
          tuft(g,r,u,y+5.69,v,9.11,7.02,tint(col,r(1,1.28)))
          prev=p
        }
      }
    })
  }
  for(let i=0;i<17;i++)b.plant('sugi',-1717+i*33.7,-27+r(-5,7),r(86,162),r(31,48),true)
}
function slope(g:Shop,b:Garden){
  const {land,r}=b
  // Mix low trees and creeping growth in front of the exposed cut. A
  // varied line of foliage breaks up the edge of the vertical scenery.
  for(let i=0;i<98;i++){
    const x=-1961+i*24.44+r(-5,5),z=579+r(-7,17)
    if(Math.abs(x-riverX(z))<97)continue
    b.plant(i%4===2?'bamboo':'camphor',x,z,r(75,108),r(32,55))
  }
  for(let i=0;i<682;i++){
    const x=r(-1964,411),z=r(454,573),v=wash(x*.28,z*.19)
    if(v<-.54||Math.abs(x-riverX(z))<76)continue
    const h=land.height(x,z),size=r(13,43)
    if(h>320||h<17||land.gap(x,z)<38)continue
    if(i%5===2)b.plant('camphor',x,z,r(33,63),size*1.09)
    else b.shrub(x,z,size,size*r(.73,1.47),mix(0x3f5328,0x7a8d3d,r()))
  }
  for(let i=0;i<144;i++){
    const x=r(-1801,-1212),z=r(-848,-844)
    if(i%4===1&&x< -1250)b.plant('red',x,z,r(71,158),r(28,51))
  }
}
export function fields(g:Shop,stage:Stage,land:Land){
  plains(g,stage,new Garden(g,land,764))
  slope(g,new Garden(g,land,279))
  tea(g,new Garden(g,land,120))
}
