import {lampParts,scraps} from './fittings.ts'
import {PI,TAU,rng,offset,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {Nursery} from '../01/planting.ts'
import {person} from './travellers.ts'
import {roof,flowerbox,windowFrame,brass,walnut,sides} from './craft.ts'
import {railing} from './pastures.ts'
import {circuits} from './tracks.ts'
import {spanAt,crossAt,Relief} from './relief.ts'

const hutFloor=-5.67,oak=0x806048,iron=0x494940,foliage=[0x516129,0x647d33,0x839239,0x3e652b,0x7d7a36]
function shed(g:Shop){
  const r=rng(5326)
  const part=g.kit('schuppen',[-794,hutFloor,667],[32,21,24],()=>{
    g.box(0,-.23,0,29,1.72,21,0x787362,M.ashlar)
    g.box(0,7.43,0,26,13.61,18,0x8c6146,M.timberWall)
    for(const s of sides){
      for(const t of sides){
        g.box(12.76*s,7.63,8.93*t,1.16,14.64,1.06,walnut,M.wood)
        g.box(12.78*s,3.21,3.08*t,1.26,4.17,1.17,walnut,M.wood)
      }
      g.box(0,1.47,9*s,25.61,1.66,.67,walnut,M.wood)
      g.at([5.76,0,9.12*s],s>0?0:PI,()=>{
        windowFrame(g,0,8.31,6.44,6.14,481)
        flowerbox(g,0,4.96,1.02,7.3,517)
      })
      g.at([-5.47,0,s*9.23],s>0?0:PI,()=>{
        g.box(0,6.42,0,7.17,12.42,.39,walnut,M.wood)
        for(let k=-3;k<=3;k++)g.box(k*.93,6.29,.33,.89,11.82,.34,tint(oak,r(.88,1.12)),M.wood)
        for(const y of [2.38,10.46])g.box(0,y,.61,6.86,.81,.44,walnut,M.wood)
        g.beam([-3.07,2.61,.59],[3.01,10.31,.59],.82,walnut,M.wood,.44)
        g.cyl(2.62,6.19,1.04,.63,.58,brass,M.steel,[PI/2,0,0])
      })
    }
    roof(g,14.1,26,18,4.62,0x5a6062,2.24)
    g.cyl(15.73,3.53,6.25,5.28,7.14,0x465a4a,M.zinc)
    for(const h of [1.3,5.74,7.08])g.cyl(15.73,h,6.25,5.59,.41,iron,M.steel)
    g.cyl(15.73,7.34,6.25,4.83,.14,0x354448,M.lampLens)
    for(let j=0;j<3;j++)for(let k=-4;k<5;k++)
      g.cyl(-14.27,1.46+j*1.27,k*1.46,1.28,r(2.74,3.73),tint(0x966f4c,r(.74,1.23)),M.wood,[0,0,PI/2])
    // A ladder left against the shingle eave.
    for(const d of sides)g.tube([3+d*1.51,.33,14.42],[3+d*1.51,14.02,11.44],.32,nickel,M.steel)
    for(let k=1;k<=8;k++)g.box(3,1.62*k,14.44-k*.36,3.04,.26,.34,iron,M.steel)
  })
  part.materials=[{sku:'shed',qty:.0024},{sku:'stripwood',qty:.16},{sku:'flowers',qty:.055}]
}
const nickel=0x949993
function plots(g:Shop,n:Nursery){
  const rand=rng(848)
  for(let i=0;i<5;i++){
    const x=-944+i*26.46
    g.kit('beet',[x,hutFloor,667],[22,7,23.4],()=>{
      g.box(0,.22,0,21,1.56,23.18,0x543e2b,M.soil)
      for(const d of sides){
        g.box(d*10.41,.87,0,.68,1.81,23.46,oak,M.wood)
        g.box(0,.92,d*11.53,21.27,1.78,.57,oak,M.wood)
      }
      for(let j=-2;j<=2;j++){
        const z=j*4.29
        g.shape('wadding',0,1.04,z,19.86,1.16,3.51,0x4b301e,M.soil)
        for(let k=-2;k<=2;k++){
          const u=k*3.98+rand(-.38,.42),v=z+rand(-.37,.41)
          const cabbage=i%2===0||j<0
          const c=tint(cabbage?[0x93a845,0x52803f,0x977393][i%3]:0x698338,rand(.71,1.19))
          if(cabbage){
            g.shape('bead',u,2.09,v,1.92,1.86,1.91,c,M.leaf)
            for(let t=0;t<5;t++){
              const a=TAU*t/5+i+k
              g.oval(u+1.07*Math.sin(a),2.03,v+1.07*Math.cos(a),1.73,.75,1.89,tint(c,.88),M.hedge,[-.6,a,.32])
            }
          }else{
            g.cyl(u,4.04,v,.24,5.83,oak,M.wood)
            for(let t=0;t<3;t++){
              n.cluster(u+.35*Math.cos(t*2.4),2.71+t*1.23,v,2.46,2.26,tint(c,1.05))
              g.oval(u+1.04*Math.sin(k),3.74+t*.54,v+1.17*Math.cos(t),.86,.83,.87,
                t===1?0xc63b18:0xe3832b,M.bloom)
            }
          }
        }
      }
    }).materials=[{sku:'stripwood',qty:.098},{sku:'foliage',qty:1.73}]
  }
  for(let j=0;j<4;j++)n.garden(-751+j*23.45,hutFloor,665,20,8,false,j)
  for(const x of [-966,-649])railing(g,[x,hutFloor,652],[x,hutFloor,686])
  for(const [a,b] of [[-966,-811],[-780,-649]])railing(g,[a,hutFloor,685],[b,hutFloor,685])
  person(g,[-954,hutFloor,650],.37,'bag',0x546e45)
  person(g,[-798,hutFloor,683],1.36,'walk',0x884331)
}

function wayman(g:Shop,x:number,y:number,z:number,angle=0){
  g.kit('blockbox',[x,y,z],[7.2,9.03,4.61],()=>{
    g.box(0,.54,0,7.48,2.54,4.87,0x898471,M.concrete)
    g.box(0,5,0,6.61,6.44,3.97,0x6f756c,M.zinc)
    g.box(0,8.36,0,7.19,.43,4.54,0x5a6257,M.steel)
    for(const s of sides)g.at([0,0,1.96*s],s<0?PI:0,()=>{
      g.box(0,5.12,0,5.98,5.72,.21,0x555b56,M.zinc)
      g.box(0,5.09,.11,5.72,5.54,.19,0x909487,M.zinc)
      for(let k=0;k<4;k++)g.box(0,2.87+k*.36,.24,3.35,.16,.19,0x484a42,M.zinc,[.26,0,0])
      g.sign(0,6.58,.26,3.54,1.09,'RhB',{bg:'#84291b',ink:'#f5deb6',size:34},0)
      g.box(2.23,5.12,.36,.31,1.21,.34,iron,M.steel)
    })
  },angle).materials=scraps.cabinet()
}
function trackside(g:Shop,n:Nursery,land:Relief){
  const r=rng(2939)
  // Scattered rather than uniformly spaced, leaving the platform ends and
  // the sight lines to the red departure signals unobstructed.
  const start=-1055,end=-630
  for(let x=start;x<end;){
    const w=r(21,54)
    const a=Math.min(end,x+w),z=641
    railing(g,[x,land.height(x,z),z],[a,land.height(a,z),z],true)
    x=a+r(1.62,4.06)
  }
  for(let j=0;j<23;j++){
    const x=r(-1065,-639),z=r(644.5,646.81),y=land.height(x,z)
    if(j%3===0)n.hydrangea(x,y-.59,z,false,j%5===0?1:j%2===0?2:0)
    else n.bush(x,y-.74,z,r(6.5,14),r(3,6.19),n.pick(foliage))
  }
  for(const [x,z] of [[-1061,643],[-912,634],[-733,635],[-609,640],[-667,540],[-1119,634],[1357,213],[1457,164]]){
    wayman(g,x,land.height(x,z),z)
  }
  for(const [x,z,h] of [[-1142,639,41],[-1093,659,26],[-1015,679,35],[-982,669,23],[-634,666,34],[-572,646,27]]){
    n.tree(x,land.height(x,z)-1.22,z,h,false,true,n.pick(foliage))
  }
  for(let x=-1080;x< -637;x+=r(1.65,4.11)){
    const z=r(629,639.37),y=land.height(x,z),w=r(1.62,3.8)
    g.kit('24-410',[x,y,z],[2*w,2.43,2*w],()=>{
      n.tuft(0,.12,0,w,32,n.pick([0x97883b,0x7a853d,0x8f964a]))
      if(r()<.53)for(let k=0;k<3;k++)g.shape('flower',r(-w,w),r(.69,1.81),r(-w,w),
        .64,.46,.67,k===0?0xf9edbd:0xe2bb48,M.bloom)
    },0,w*.026)
  }
}
function edges(g:Shop,n:Nursery,land:Relief){
  const r=rng(4282)
  for(const c of circuits){
    for(let s=0;s<c.path.length;s+=r(14,35)){
      if(c.tunnel.some(([a,b])=>s>a-28&&s<b+28)||spanAt(c,s)>-12||
        Math.abs(s-c.stop.s)<c.stop.length*.5+21)continue
      const p=c.path.at(s)
      for(const d of sides){
        if(r()>.43)continue
        const [x,,z]=offset(p,0,0,d*r(13.96,15.11)),y=land.height(x,z)
        if(y>p.y-3.8||y<p.y-9.3)continue
        // Narrow shoulder of loose stone and sun-bleached tufts overtaking
        // the cork. Individual chunks remain outside the sleeper ends.
        const w=r(7.2,15.5)
        const part=g.kit('gravel',[x,y-.11,z],[w,1.3,3.63],()=>{
          for(let j=0;j<11;j++){
            const q=r(.36,1.64)
            g.shape('bead',r(-w*.5,w*.5),.46,r(-1.5,1.7),q*1.04,q*.62,q*.89,
              tint(0x857868,r(.62,1.33)),M.grit,r(0,PI))
          }
          n.tuft(r(-3,3),.47,d*.99,r(1.13,2.13),11,0x877a47)
        },p.a,.0043*w)
        part.materials=[{sku:'24-410',qty:.007}]
      }
    }
  }
}
// The old goods yard has a few lights left along the allotment fence.
// Stand the columns outside the cable run, reaching over the ballast.
function yardLights(g:Shop,stage:Stage,land:Relief){
  for(const x of [-1008,-919,-809,-726.18]){
    const z=637.8,y=land.height(x,z)
    g.kit('laterne',[x,y,z],[11,32,8],()=>{
      g.cyl(0,.82,0,2.92,2.84,0x797571,M.concrete)
      g.cyl(0,2.98,0,1.85,3.47,0x425451,M.zinc)
      g.cyl(0,17.16,0,.8,28.14,0x405353,M.steel)
      g.cyl(0,30.74,0,1.07,1.49,0x777061,M.zinc)
      g.tube([0,30.71,0],[7.6,30.71,-4],.59,iron,M.steel)
      g.tube([0,24.08,0],[4.7,30.71,-2.47],.32,iron,M.steel)
      g.cyl(7.6,29.88,-4,.72,2.11,brass,M.steel)
      g.shape('cone',7.6,28.53,-4,4.94,1.33,4.94,0x405749,M.zinc)
      g.cyl(7.6,27.82,-4,5.02,.13,0xebdebe,M.zinc)
      g.oval(7.6,27.33,-4,2.13,1.56,2.13,0xffdfb1,M.lamp)
      stage.light(g.world(7.6,26.89,-4),49.2)
    }).materials=lampParts(31.23,true)
  }
}
export function verge(g:Shop,land:Relief,stage:Stage){
  const n=new Nursery(g,5618)
  plots(g,n)
  shed(g)
  trackside(g,n,land)
  yardLights(g,stage,land)
  edges(g,n,land)
  g.finish()
}
