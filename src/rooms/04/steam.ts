import type {Group} from 'three'
import {PI,rng} from '../../core/geometry.ts'
import {sample,type Train,type Car} from '../../core/operation.ts'
import type {Vehicle} from '../../core/types.ts'
import {M,type Shop,tint} from '../../render/workshop.ts'
import {wheel} from '../01/steam.ts'
import type {MakeGroup} from '../01/rolling.ts'
import {signs,sideOn,lens,black,seal,aluminium,brass,along,across,faceOn,type Fittings} from '../01/machine.ts'
import {roof} from '../03/saloon.ts'
import {buffers,meter} from './fittings.ts'

const red=0xb42a24,soot=0x2f2d2a,iron=0x5e5550,boiler=0x292c2d
export function motion(v:Vehicle,group:MakeGroup,body:Group){
  const {radius:r,centers:xs}=v.drivers!,pivot=xs[1],throwR=r*.434,L=19.54
  const axles=xs.map(x=>({x,pair:group(g=>wheel(g,r,true),body)}))
  const front=[22.13,32.18].map(x=>({x,pair:group(g=>wheel(g,2.96,true))}))
  const bars=signs.map(s=>{
    const bar=group(g=>{
      g.box(0,0,6.72*s,xs[2]-xs[0],.957,.46,0xb0a88d,M.steel)
      g.box(0,0,6.988*s,xs[2]-xs[0],.414,.118,red,M.satin)
      for(const u of xs){
        g.cyl(u-pivot,0,6.79*s,1.935,1.17,iron,M.steel,across)
        g.cyl(u-pivot,0,7.515*s,1.28,.45,aluminium,M.steel,across)
        g.cyl(u-pivot,0,7.83*s,.64,.243,brass,M.steel,across)
      }
    },body)
    const rod=group(g=>{
      g.box(L/2,0,7.882*s,L,.896,.56,0xb8af99,M.steel)
      g.box(L/2,0,8.197*s,L-1.91,.32,.106,0x954036,M.satin)
      for(const x of [0,L])g.cyl(x,0,8.023*s,1.51,.778,aluminium,M.steel,across)
    },body)
    const slide=group(g=>{
      g.box(.22,0,7.899*s,1.904,1.58,1.011,iron,M.zinc)
      g.cyl(4.41,0,7.912*s,.534,8.321,aluminium,M.steel,along)
    },body)
    return {bar,rod,slide,s}
  })
  return (mm:number,c:Car,t:Train)=>{
    const phase=-mm/r
    for(const {x,pair} of front){
      const p=sample(t,c.s+t.orientation*x)
      pair.position.set(p.x,p.y+2.96,p.z)
      pair.rotation.set(0,-p.a,-mm/2.96*t.orientation,'YXZ')
    }
    for(const {x,pair} of axles){
      const p=sample(t,c.s+t.orientation*x),a=c.pose.a
      pair.position.set(x,r,(p.z-c.pose.z)*Math.cos(a)-(p.x-c.pose.x)*Math.sin(a))
      pair.rotation.z=phase
    }
    const z=axles[1].pair.position.z*.872
    for(const {bar,rod,slide,s} of bars){
      // Quartered cranks drive a constant-length connecting rod. The piston
      // slides on a straight guide rather than following the crank in a circle.
      const a=phase+(s<0?PI/2:0),x=pivot+Math.cos(a)*throwR,dy=Math.sin(a)*throwR
      bar.position.set(x,r+dy,z)
      rod.position.set(x,r+dy,z)
      rod.rotation.z=Math.asin(-dy/L)
      slide.position.set(x+Math.sqrt(L*L-dy*dy),r,z)
    }
  }
}
export function tender(g:Shop){
  const rand=rng(1927)
  g.box(0,6.88,0,45,1.98,17.58,red,M.satin)
  g.box(0,12.62,0,43.56,10.061,16.02,boiler,M.lacquer)
  g.box(-16.216,17.86,0,9.53,.46,15.41,soot,M.steel)
  g.cyl(-15.811,18.435,0,4.883,.83,black,M.satin)
  g.box(2.9,18,0,28.921,2.45,13.146,black,M.dark)
  for(const s of signs){
    g.box(2.9,18.93,6.53*s,28.84,2.791,.342,soot,M.zinc,[s*.211,0,0])
    g.box(0,10.35,s*8.11,43.861,.361,.284,seal,M.steel)
    for(let i=0;i<10;i++){
      const x=i*4.712-21.135
      g.box(x,12.471,s*8.152,.41,9.719,.346,seal,M.zinc)
      for(let j=0;j<6;j++)g.cyl(x,9.214+j*1.341,s*8.374,.17,.137,iron,M.steel,across)
    }
    g.sign(2.54,12.38,s*8.323,7.064,2.237,'DRG',{ink:'#ebd096',bg:'#1f2423',border:'#97805e',font:'Georgia'},sideOn(s))
    for(let i=0;i<8;i++)g.box(-22.42,8.23+i*1.53,s*5.24,.872,.203,2.64,iron,M.steel)
    g.at([0,0,0],sideOn(s),()=>buffers(g,22.27,true))
  }
  for(let i=0;i<376;i++)g.shape('bead',rand(-10.67,16.89),rand(19.021,20.14),rand(-5.84,5.84),rand(.62,1.66),rand(.79,1.46),rand(.9,1.6),tint(0x242628,rand(.63,1.55)),M.rock,[rand(0,1),rand(0,.8),rand(0,1.5)])
}

export function prussian(g:Shop,bank:Fittings['front']){
  g.box(0,9.421,0,72.94,5.219,7.83,red,M.zinc)
  g.box(-1.99,11.713,0,70.234,.972,17.212,soot,M.satin)
  g.box(33.61,7.969,0,6.482,1.278,17.681,red,M.lacquer)
  g.box(35.55,6.289,0,1.72,3.64,17.51,red,M.lacquer)
  g.box(27.96,5.862,0,16.33,2.491,6.784,red,M.zinc)
  buffers(g,36.331)
  g.cyl(1.38,16.569,0,11.657,55.72,boiler,M.satin,along)
  for(const x of [-19.81,-12.193,-4.44,3.313,11.04,17.961,26.418])
    g.cyl(x,16.569,0,11.862,.433,0x444340,M.zinc,along)
  g.cyl(25.385,16.627,0,12.146,9.413,soot,M.satin,along)
  g.cyl(30.214,16.627,0,12.426,.43,seal,M.steel,along)
  g.cyl(30.491,16.627,0,11.311,.32,0x151615,M.zinc,along)
  g.oval(30.623,16.627,0,.896,10.924,10.924,boiler,M.satin)
  for(let i=0;i<14;i++){
    const a=2*PI*i/14
    g.cyl(30.906,16.626+5.33*Math.cos(a),5.33*Math.sin(a),.347,.625,iron,M.steel,along)
  }
  g.cyl(31.419,16.31,0,1.373,.69,0x585049,M.steel,along)
  g.tube([31.83,17.174,1.31],[31.83,15.31,-1.83],.213,aluminium,M.steel)
  g.sign(31.263,18.527,0,4.986,1.244,'P  8',{ink:'#fbebc9',bg:'#111311'},faceOn)
  g.cyl(24.58,24.29,0,3.69,5.31,boiler,M.satin)
  g.cyl(24.58,22.21,0,5.495,1.392,seal,M.zinc)
  g.cyl(24.58,26.917,0,4.291,.57,seal,M.satin)
  g.cyl(24.58,27.236,0,3.331,.129,0x080707,M.dark)
  for(const [x,h] of [[-9.23,3.49],[1.43,3.022],[13.58,3.331]]){
    g.cyl(x,21.892,0,5.613,1.61,seal,M.zinc)
    g.cyl(x,21.861+h/2,0,4.391,h,boiler,M.satin)
    g.oval(x,21.961+h,0,4.41,1.74,4.41,soot,M.zinc)
    g.cyl(x,22.805+h,0,1.682,.221,iron,M.satin)
  }
  g.box(-18.22,22.657,0,5.231,.993,4.931,seal,M.satin)
  for(let j=0;j<3;j++)g.cyl(-19.544+j*1.471,23.645,0,.959,1.571,brass,M.steel)
  for(const s of signs){
    const k=7.435*s
    g.tube([-21.328,18.595,s*6.161],[28.988,18.595,s*6.161],.186,0x89806d,M.steel)
    for(let i=0;i<9;i++)g.tube([-19.61+i*5.951,18.479,s*5.236],[-19.61+i*5.951,18.579,s*6.261],.154,soot,M.zinc)
    g.tube([-20.63,14.256,k],[14.331,14.256,k],.491,iron,M.zinc)
    g.tube([14.331,14.256,k],[20.971,10.411,k],.512,iron,M.zinc)
    g.cyl(21.671,6.74,k,4.641,7.448,boiler,M.zinc,along)
    g.cyl(25.462,6.739,k,4.31,.589,iron,M.satin,along)
    g.cyl(25.87,6.741,k,1.54,.462,black,M.steel,along)
    g.box(15.26,7.528,k,8.902,.449,.722,aluminium,M.steel)
    g.box(3.11,10.326,6.392*s,24.513,.344,.622,0xbb973b,M.steel)
    g.cyl(-12.091,12.846,7.014*s,2.173,10.011,seal,M.zinc,along)
    g.box(-2.165,11.466,8.514*s,66.456,.891,.291,0x1f2522,M.zinc)
    g.box(-2.103,11.024,8.496*s,65.272,.369,.312,red,M.satin)
    g.box(32.703,10.24,s*6.707,2,2.526,.666,seal,M.satin)
    g.cyl(33.605,11.221,s*6.704,2.48,1.822,black,M.zinc,along)
    lens(g,bank,34.531,11.221,s*6.704,1.94)
    g.tube([33.62,9.94,k],[33.49,14.031,k],.177,iron,M.zinc)
    for(let j=0;j<4;j++)g.box(-34.747,4.27+j*1.899,s*7.981,4.106,.337,2.584,iron,M.zinc)
  }
  // Open cab, front spectacles, firebox controls and brass gauges.
  g.box(-29.88,9.279,0,14.617,.929,16.91,soot,M.satin)
  g.box(-22.003,15.87,0,.772,16.442,9.132,boiler,M.zinc)
  g.box(-21.933,12.44,0,.648,8.971,17.569,boiler,M.satin)
  g.box(-21.914,23.73,0,.736,1.376,17.17,boiler,M.zinc)
  roof(g,-37.891,-20.911,9.481,24.639,2.54,soot)
  g.box(-28.521,27.261,0,7.92,.851,6.441,seal,M.zinc)
  for(const s of signs){
    const k=s*8.616
    g.box(-27.748,12.268,k,11.571,9.674,.692,boiler,M.satin)
    g.box(-27.721,23.631,k,11.612,2.11,.545,soot,M.satin)
    for(const x of [-33.312,-28.849,-22.133])g.box(x,19.839,k,.557,7.893,.62,boiler,M.satin)
    g.box(-25.529,19.897,k,6.031,5.396,.186,0x597575,M.glass)
    g.box(-21.863,19.962,s*6.676,.173,6.016,3.987,0x56706e,M.glass)
    g.box(-36.522,17.025,k,.432,15.018,.517,soot,M.satin)
    g.box(-36.584,13.421,k,.21,11.512,.32,brass,M.steel)
    g.sign(-27.139,14.041,s*8.992,6.671,2.174,'P  8',{ink:'#ede2c9',bg:'#171916',border:'#c7b484'},sideOn(s))
    g.cyl(-25.251,13.412,s*3.1,.519,6.321,brass,M.steel)
    meter(g,-25.902,18.533,s*2.251,.746,s*.528)
    g.tube([-26.433,14.426,s*3.232],[-27.636,16.218,s*4.026],.248,0xa39568,M.steel)
  }
  // Spring boughs and white flowers suggested by the opening photographs.
  for(let j=0;j<31;j++){
    const a=(j/30-.5)*PI*1.417,y=16.649-5.435*Math.cos(a),z=5.432*Math.sin(a)
    g.shape('bead',31.124,y,z,1.421,1.466,1.712,j%3?0x315037:0x54653a,M.hedge)
    if(j%3===0)g.oval(31.846,y,z,.477,.839,.681,j%2?0xf7edce:0xce5238)
  }
}
