import {PI,type V3} from '../../core/geometry.ts'
import type {Vehicle} from '../../core/types.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {along,aluminium,brass,seal,black,lens,knuckle,wiper,signs,sideOn,faceOn,type Fittings} from '../01/machine.ts'
import {coach,roof,under,dashboard} from './saloon.ts'
import type {RollingWorkshop} from '../01/rolling.ts'
const red=0xbe241a,ivory=0xf9efd2,steel=0x434443
function diesel(g:Shop,v:Vehicle,bank:Fittings['back'],blue:boolean){
  const main=blue?0x1e488b:red
  const x=28.13
  under(g,v)
  g.box(0,7.34,0,56.81,1.19,16.42,0x333333,M.steel)
  g.box(-8.3,12.48,0,38.83,9.6,11.81,main,M.lacquer)
  g.box(-8.3,17.49,0,38.83,.67,12.15,tint(main,1.21),M.lacquer)
  g.box(24.03,10.58,0,7.85,5.38,14.49,main,M.lacquer)
  g.box(24.05,13.31,0,7.92,.28,14.79,tint(main,1.1),M.satin)
  for(const k of signs){
    for(let i=0;i<7;i++){
      const a=-24.49+5.17*i
      g.box(a,12.69,k*5.991,4.95,8.49,.29,tint(main,1.04),M.lacquer)
      for(let j=0;j<8;j++)g.box(a,13.63+j*.366,k*6.18,3.68,.195,.24,tint(main,.526),M.steel)
      for(const y of [9.53,14.81])g.box(a-2.13,y,6.26*k,.26,.72,.22,0x6e544c,M.steel)
      g.box(a+1.97,10.41,k*6.31,.1,1.29,.12,aluminium,M.steel)
    }
    g.box(-8.41,12.72,k*6.28,38.81,.943,.093,ivory,M.satin)
    if(k===1)for(const n of [-16.9,-3.5,7.8]){
      g.box(n,17.92,0,6.32,.34,9.3,0x853c32,M.steel)
      for(let i=0;i<13;i++)g.box(n-2.83+i*.466,18.09,0,.22,.23,8.58,main,M.steel)
    }
    for(let n=-26;n<=8;n+=6.8)g.box(n,10.69,k*7.97,.22,6.33,.22,0xb9aa91,M.steel)
    for(const y of [10.8,13.86])g.tube([-27,y,k*7.97],[10,y,k*7.97],.234,0xe3d8aa,M.steel)
    g.tube([25.87,7.79,k*7.59],[25.87,12.53,k*7.59],.31,aluminium,M.steel)
    g.tube([10.62,8.9,k*8.47],[10.62,16.63,k*8.47],.22,ivory,M.zinc)
    g.tube([20.13,9.69,k*8.47],[20.13,16.55,k*8.47],.22,ivory,M.zinc)
    for(let i=0;i<4;i++)g.box(4.02+i*1.08,10.37,k*8.17,.58,.46,.24,0xab976a,M.steel)
  }
  g.box(15.26,10.68,0,10.68,6.68,16.29,main,M.lacquer)
  for(const a of [10.19,20.27]){
    g.box(a,17.49,0,.22,6.98,15.92,0x193745,M.windshield)
    g.box(a,17.47,0,.56,7.07,.97,ivory,M.satin)
    for(const y of [13.96,20.93])g.box(a,y,0,.55,.61,16.39,main,M.lacquer)
    for(const k of signs){
      g.box(a,17.34,7.57*k,.76,7.05,.96,main,M.paint)
      if(a>15)wiper(g,a+.46,14.23,k*3.91,k,4.87)
    }
  }
  for(const k of signs){
    g.box(15.2,17.41,k*8.08,10.03,6.71,.21,0x263d44,M.glass)
    g.box(15.34,17.44,k*8.13,.49,6.88,.33,aluminium,M.steel)
    g.box(15.34,12.77,k*8.23,10.79,.91,.23,ivory,M.satin)
    g.sign(15.37,10.14,k*8.33,6.21,1.98,v.code,{ink:'#fff8dc',bg:'#272627',border:'#dfa971'},sideOn(k))
    for(const y of [14.42,20.48])g.box(15.26,y,k*8.14,10.1,.36,.38,ivory,M.satin)
    g.cyl(13.06,19.73,k*3.5,.61,3.39,aluminium,M.zinc,along)
    g.box(23.91,12.64,k*7.26,8.11,.88,.21,ivory,M.satin)
    for(let j=0;j<4;j++){
      const t=j*.25,b=t+.25
      const edge=(u:number,high:number):V3=>[x+.053,8.26+high+4.03*(2*u-u*u),k*7.29*u]
      g.face([edge(t,0),edge(t,.91),edge(b,.91),edge(b,0)],blue?0xeb7022:ivory,M.satin)
    }
    g.cyl(x,12.69,k*5.75,2.63,.53,black,M.zinc,along)
    lens(g,bank,x+.28,12.69,k*5.75,1.985)
    lens(g,bank,x+.19,10.13,k*5.75,.85,.85,'tail')
    g.box(x+.23,7.04,k*6.81,.72,1.278,2.93,aluminium,M.steel)
    for(let j=0;j<4;j++)g.box(x+.26,4.46,2.14*k+j*k*1.32,.52,3.49,.84,
      j%2?0xf8c632:0x1a1f22,M.satin,[.34*k,0,0])
    g.tube([x+.17,6.11,k*4.49],[x+1.27,2.04,k*4.13],.478,0x2c2926,M.dark)
    g.cyl(x+1.3,2.04,k*4.13,.69,.76,0x876454,M.zinc)
  }
  dashboard(g,18.47,v.code)
  roof(g,9.07,21.48,8.81,21.45,1.31,main)
  g.box(15.42,22.69,0,6.22,.52,7.9,0xb0aaa2,M.zinc)
  g.box(x,10.41,0,.14,5.83,14.47,main,M.lacquer)
  g.box(x,5.44,0,.43,3.52,16.39,steel,M.steel)
  g.sign(x+.166,11.87,0,4.54,1.33,v.code,{ink:'#eddfa1',bg:'#25211c',border:'#cfab66'},faceOn)
  knuckle(g,x-.46)
  g.cyl(3,19.34,0,1.67,4.24,0x4d4943,M.steel)
  g.cyl(3,21.25,0,1.96,.52,0x32302d,M.steel)
  for(const y of [0,1,2])g.cyl(-1,18.82+y*.53,0,3.31,.53,steel,M.zinc)
}
function shay(g:Shop,v:Vehicle,lamp:Fittings['back']){
  under(g,v)
  g.box(0,7.24,0,66,1.22,15.3,steel,M.steel)
  g.cyl(14.71,14.44,-.93,10.84,32.59,0x2b2926,M.satin,along)
  for(let i=0;i<7;i++)g.cyl(30.83-i*4.89,14.44,-.93,11.06,.51,0x4e4c44,M.steel,along)
  g.cyl(31.42,14.44,-.93,11.05,1.22,0x1a1b19,M.steel,along)
  g.cyl(32.2,14.44,-.93,8.69,.56,0x343735,M.steel,along)
  g.cyl(32.61,14.44,-.93,3.8,.51,brass,M.zinc,along)
  g.sign(32.96,14.44,-.93,3.12,2.04,'31',{ink:'#e1c679',bg:'#883228'},faceOn)
  for(let j=0;j<16;j++){
    const t=j*PI/8
    g.cyl(32.1,14.44+4.92*Math.sin(t),-.93+4.92*Math.cos(t),.49,.49,0x756750,M.zinc,along)
  }
  for(const x of [6.07,16.14]){
    g.cyl(x,20.71,-.93,5.51,5.55,black,M.steel)
    g.oval(x,23.24,-.93,5.65,2.71,5.65,0x393733,M.steel)
    g.cyl(x,19.61,-.93,6.17,.72,brass,M.zinc)
  }
  g.cyl(25,21,-.93,3.31,5.71,0x3d3935,M.steel)
  g.shape('cone',25,25.52,-.93,7.07,5,7.07,0x252622,M.steel,[PI,0,0])
  g.cyl(25,28.04,-.93,7.61,.63,0x393b36,M.satin)
  g.cyl(25,28.39,-.93,6.16,.22,black)
  g.box(-24.41,13.15,0,16.32,11.45,15.17,0x262829,M.steel)
  g.box(-7.71,11.05,0,16.75,7.49,16.8,0x32302b,M.lacquer)
  for(const k of signs){
    g.box(-7.75,18.23,k*8.03,16.01,7.83,.08,0x313839,M.glass)
    for(let i=0;i<4;i++)g.box(.26-i*5.33,18.23,k*8.07,.88,7.91,.88,0x242521,M.steel)
    g.sign(-7.62,11.56,k*8.48,5.33,2.79,'31',{ink:'#dcba79',bg:'#2e3029',size:49},sideOn(k))
    g.sign(-24.23,12.65,k*7.64,11.66,2.17,'阿里山林業鐵路',{ink:'#e0c577',bg:'#262829'},sideOn(k))
    for(let j=0;j<4;j++)g.tube([.41,9+j*1.38,k*6.03],[28,9+j*1.38,k*6.03],.36,j===2?brass:steel,M.zinc)
    for(let j=0;j<5;j++)g.tube([-29+j*2.48,18.89,k*4.74],[-29+j*2.48,20.26,k*4.74],.17,black)
    g.box(-24,20.29,k*4.74,14,.31,.32,0x3a3d32,M.steel)
    lens(g,lamp,32.61,7.69,k*5.46,.86,.86,'tail')
  }
  roof(g,-18.11,2.08,9.18,22.29,1.32,black)
  for(const x of [-15.39,.06])g.box(x,18.57,0,.19,7.42,15.99,0x3c4142,M.windshield)
  for(let j=0;j<3;j++){
    const x=-2-j*3.04
    g.cyl(x,10.18,8.11,2.73,5.78,0x262622,M.steel)
    for(const y of [7.34,12.76])g.cyl(x,y,8.11,2.96,.4,brass,M.steel)
    g.cyl(x,5.72,8.11,.55,3.63,aluminium,M.steel)
  }
  g.cyl(31,20.38,-.94,3.46,2.91,black,M.steel,along)
  lens(g,lamp,32.61,20.38,-.94,2.71)
  g.box(31.81,5.56,0,2.7,3.12,17.42,0x882f24,M.paint)
  knuckle(g,32)
}
export const rolling:RollingWorkshop={
  paint(g,m,i,lamps){
    const v=m.vehicles![i]
    if(v.shell==='dl25')g.at([0,0,0],PI,()=>diesel(g,v,lamps.back,m.id==='VIVID'))
    else if(v.shell==='shay31')g.at([0,0,0],PI,()=>shay(g,v,lamps.back))
    else coach(g,v,i,lamps)
    return true
  },
  instrument(v,group,body){
    if(v.shell!=='shay31')return
    const shaft=group(g=>{
      g.cyl(0,0,0,.72,55,0x857c66,M.steel,along)
      for(const n of [-1,1])for(const j of [-1,1]){
        const x=n*(v.pivot+j*v.wheelbase)/2
        g.cyl(x,0,0,2.78,1.04,brass,M.zinc,along)
        for(let t=0;t<10;t++)g.box(x,Math.sin(t*PI/5)*1.41,Math.cos(t*PI/5)*1.41,1.17,.39,.38,steel,M.steel,[t*PI/5,0,0])
      }
      for(let j=0;j<3;j++)g.cyl(2+j*3.04,.52,0,1.1,1.82,0xbcaa83,M.steel,along)
    },body)
    shaft.position.set(0,3.76,-8.11)
    return t=>{shaft.rotation.x=t.travelled*t.orientation*.62}
  }
}
