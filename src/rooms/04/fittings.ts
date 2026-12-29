import {type V3,PI,TAU} from '../../core/geometry.ts'
import {type Shop,M} from '../../render/workshop.ts'
import {along,black,seal,aluminium,signs,knuckle} from '../01/machine.ts'

export const white=0xf4eee3,blood=0xb91e1a,ruby=0x93181b,marine=0x125796,chassis=0x414143
export function buffers(g:Shop,x:number,low=false){
  const s=low?5.35:6.41
  g.box(x-.48,s,0,.92,low?1.56:3.03,16.55,chassis,M.satin)
  for(const z of signs){
    g.cyl(x+.52,s,z*5.45,1.93,1.86,seal,M.zinc,along)
    g.cyl(x+1.341,s,z*5.45,1.29,1.07,0x70716b,M.steel,along)
    g.box(x+1.891,s,z*5.45,.28,2.33,3.01,black,M.satin)
    g.oval(x+2.03,s,z*5.45,.11,1.78,2.37,seal,M.steel)
    if(low)continue
    g.tube([x,s+.45,z*2.6],[x+1.32,s+.35,z*2.71],.38,aluminium,M.zinc)
    g.tube([x+1.32,s+.35,z*2.71],[x+1.51,s-2,z*2.56],.39,black)
    g.tube([x+1.51,s-2,z*2.56],[x+.57,s-3.81,z*3.66],.41,black)
    g.cyl(x+1.23,s+.21,z*2.76,1.01,.47,z>0?blood:0xc69c33,M.satin)
  }
  if(!low)knuckle(g,x-.4)
}

export function wheel(g:Shop,x:number,y:number,z:number,r:number,up=false,brass=false){
  const turn:V3=up?[0,0,0]:along
  g.cyl(x,y,z,r*.41,.46,black,M.zinc,turn)
  const coord=(a:number):V3=>[x+(up?r*Math.sin(a):0),y+(up?0:r*Math.sin(a)),z+r*Math.cos(a)]
  for(let i=0;i<24;i++)g.tube(coord(i*PI/12),coord((i+1)*PI/12),r*.127,black,M.dark)
  for(let i=0;i<3;i++)g.tube([x,y,z],coord((i+.27)*TAU/3),r*.166,brass?0xb8a26e:seal,M.satin)
}
export function meter(g:Shop,x:number,y:number,z:number,r:number,ang:number){
  g.cyl(x,y,z,r*2.29,.16,0xa3a291,M.steel,along)
  g.cyl(x-.09,y,z,r*2,.12,0x141919,M.dark,along)
  for(let i=0;i<=10;i++){
    const a=(i-5)*.453
    g.box(x-.17,y+Math.cos(a)*r*.793,z+Math.sin(a)*r*.793,.05,r*.175,r*.055,i>8?0xc6382a:0xeee9ce,M.interior,[a,0,0])
  }
  g.tube([x-.211,y,z],[x-.211,y+r*.802*Math.cos(ang),z+r*.802*Math.sin(ang)],r*.067,0xffdfb3,M.lamp)
}

export function dash(g:Shop,x:number,modern=false){
  const paper=0xe6d8b9,stone=0x66665e
  g.box(x-1.81,13.46,0,2.83,4.32,16.68,stone,M.interior)
  g.box(x-2.09,15.77,0,3.06,.32,16.8,0x303736,M.satin)
  g.box(x-2.24,16.48,.24,1.38,1.62,13.84,0x2e3434,M.interior,[0,0,-.157])
  for(const k of [1,2.85,4.64])meter(g,x-3.073,16.42,k,.77,k*.64-1.73)
  g.box(x-2.98,16.35,-4.83,.14,1.89,2.91,0x111515,M.satin)
  g.box(x-3.07,16.35,-4.83,.07,1.55,2.66,modern?0x3c7376:0x758979,M.interior)
  for(let i=0;i<4;i++)g.box(x-3.119,15.87+i*.27,-5.02,.036,.079,i%2?1.33:2.05,paper,M.interior)
  g.box(x-4.17,15.21,.1,2.89,.38,15,0x383a35,M.interior)
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
    const z=-.48-i*.443
    g.cyl(x-3.91-j*.586,15.46,z,.328,.27,0x151619,M.zinc)
    g.cyl(x-3.91-j*.586,15.61,z,.253,.09,[blood,0xd8c023,0x6e964f,paper][(j*2+i)%4],M.interior)
  }
  g.cyl(x-4.45,15.69,3.18,.42,1.04,black)
  wheel(g,x-4.45,16.23,3.18,1.66,true)
  g.cyl(x-4.65,16.55,4.66,.253,.55,aluminium,M.steel)
  g.oval(x-4.65,16.86,4.66,.4,.37,.44,black,M.satin)
  g.tube([x-4.12,15.39,6.66],[x-4.48,17.24,6.59],.182,0xac9d7c,M.steel)
  g.oval(x-4.53,17.18,6.56,.76,.47,.4,0x603820,M.wood)
  const ticket:V3=[-PI/2,0,0]
  g.sign(x-4,15.436,-5.19,1.92,1.46,'Niebüll  –  Sylt',{bg:'#e7deb9',ink:'#2c3133'},ticket)
  for(const z of [-3.05,3.14]){
    g.cyl(x-9.51,9.84,z,1.42,3.21,black)
    g.box(x-9.62,11.91,z,4.01,1,4.17,0x212b2e,M.upholstery)
    g.box(x-11.59,14.45,z,1.13,5.17,4.14,0x213235,M.upholstery,[0,0,.095])
    g.box(x-11.52,17.64,z,1.06,1.84,3.17,0x2b393a,M.upholstery)
  }
}
