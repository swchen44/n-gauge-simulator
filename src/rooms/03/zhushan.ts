import {M,tint,type Shop} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {offset,lerp,PI,rng,type V3} from '../../core/geometry.ts'
import {person} from '../01/figures.ts'
import {local,path,site,summit} from './tracks.ts'
import {height,railing,stationBoard,benchSeat,stationClock,instructions,iron,cream} from './veranda.ts'

const s=site('zhushan').s
const pos=(u:number,v:number,w:number)=>local(s,u,v,w)
const bearing=(u:number)=>path.at(s+u).a
const start=pos(120,height,-62),rise=40
const end:V3=[1540,summit+rise,-884]
const sides=[-1,1],bronze=0xa36234,ash=0x9c8873,stainless=0xb9c1c2
export const sunrisePath:V3[]=[
  pos(58,height,-19),pos(80,height,-21.5),pos(98,height,-25.9),pos(110,height,-40),pos(119,height,-53),start,
  end,[1550,end[1],-901],[1582,end[1],-921],[1596,end[1],-939],[1598,end[1],-958]
]

function shelter(g:Shop,stage:Stage){
  const curve=(u:number)=>(u/224)
  const y=(u:number,w:number)=>42.2+10.8*Math.sin(curve(u)*PI*1.34+.82)-2.87*Math.cos((w+33)*PI/55)
  const panel=(u:number,w:number,v=0)=>pos(u,y(u,w)+v,w)
  // The platform, expansion joints and roof are each formed on their
  // own concentric arcs. The timber soffit follows both curvatures.
  for(let i=0;i<80;i++){
    const a=-220+5.5*i,b=a+5.5
    g.face([pos(a,height,-54),pos(a,height,-12.6),pos(b,height,-12.6),pos(b,height,-54)],i%4?0xa29787:0x9b9388,M.platform)
    for(const w of [-54,-12.6]){
      g.face([pos(a,-9,w),pos(b,-9,w),pos(b,height,w),pos(a,height,w)],0x83786a,M.platformWall)
    }
    for(const w of [-13,-16.1,-48]){
      const d=w===-16.1?1.99:.55
      g.face([pos(a,height+.07,w-d),pos(a,height+.07,w),pos(b,height+.07,w),pos(b,height+.07,w-d)],w===-16.1?0xe6a02c:w===-48?0x82766b:0xf2c168,w===-16.1?M.tactile:M.concrete)
    }
    for(let j=0;j<4;j++){
      const l=-62+15.75*j,r=l+15.75
      g.face([panel(a,l),panel(a,r),panel(b,r),panel(b,l)],tint(0x93877d,.94+.018*(i%5)),M.zinc)
      g.face([panel(b,l,-2),panel(b,r,-2),panel(a,r,-2),panel(a,l,-2)],0x874826,M.wood)
      g.beam(panel(a,l,.06),panel(a,r,.06),.29,stainless,M.zinc)
      if(i%2===0)g.beam(panel(a,l,-2.14),panel(a,r,-2.14),.68,0x5d3725,M.wood)
    }
    for(const w of [-62,1]){
      g.tube(panel(a,w,-.87),panel(b,w,-.87),2.83,0xdedcd3,M.steel)
      g.tube(panel(a,w,-2.34),panel(b,w,-2.34),.42,iron,M.zinc)
    }
    for(const w of [-24,-44]){
      g.beam(panel(a,w,-2.6),panel(b,w,-2.6),1.88,0x673c24,M.wood)
      if(!(i%4)){
        const p=panel(a,w+3,-2.2)
        g.cyl(...p,1.89,.48,iron,M.steel)
        g.cyl(...panel(a,w+3,-2.48),1.45,.16,0xffdeb3,M.lamp)
        if(w===-24)stage.light(panel(a,w+3,-4.2),48)
      }
    }
  }
  for(const u of [-220,220]){
    g.face([pos(u,-9,-54),pos(u,-9,-12.6),pos(u,height,-12.6),pos(u,height,-54)],ash,M.platformWall)
    for(let j=0;j<4;j++)g.tube(panel(u,-62+j*15.75,-.87),panel(u,-46.25+j*15.75,-.87),2.83,0xdedcd3,M.steel)
  }
  for(let i=0;i<11;i++){
    const u=i*40-200
    g.at(pos(u,height,-32),bearing(u),()=>{
      for(let k=0;k<5;k++){
        const b=8.42-k*.77
        g.box(0,.86+k*1.731,0,b,1.745,b,0xdbd0b9,M.concrete)
      }
      g.box(0,9.08,0,5.76,.95,5.76,0x464542,M.steel)
      g.shadow(0,.07,0,14,13)
    })
    for(const b of sides){
      const a=pos(u,height+9,-32),tip=panel(u+b*13,-32,-2)
      for(const w of [-3,3]){
        g.beam(pos(u,height+9,w-32),panel(u+b*13,w-32,-2),2.22,bronze,M.wood,2.93)
      }
      g.beam(a,tip,2.86,bronze,M.wood)
      for(const w of [-6.2,4.8]){
        g.beam(panel(u+b*13,-32,-3.38),panel(u+b*13,-32+w*4,-2.67),2.08,0x754123,M.wood)
      }
    }
    if(u<80||u>160)railing(g,pos(u-20,height,-53.1),pos(u+20,height,-53.1),10,0x4b4440,7.26,true)
    if(i%2===0){
      g.at(pos(u,24,-20),bearing(u)-PI/2,()=>{
        for(const s of sides)g.sign(0,0,s*.63,4.7,6,'1',{bg:'#412d22',ink:'#fff3cc',border:'#efd5a6',size:60},s===1?0:PI,1)
        g.box(0,0,0,4.92,6.12,1.17,iron,M.steel)
        g.box(0,0,-4.1,.68,.63,8,iron,M.steel)
      })
    }
  }
  for(const u of [-148,-29,56,193])stationBoard(g,...pos(u,height,-45),bearing(u),'祝山','Zhushan',2451)
  for(const u of [-176,-120,-76,-4,27,169])benchSeat(g,...pos(u,height,-46.9),bearing(u))
  for(const u of [101,139]){
    g.at(pos(u,height,-48),bearing(u),()=>{
      g.box(0,3.74,0,3.14,7.48,4.1,iron,M.zinc)
      g.box(0,7.61,0,3.27,.47,4.35,stainless,M.steel)
      g.box(0,7.87,1,1.48,.14,1.51,0x98d9aa,M.lamp)
      for(const v of sides)g.tube([0,3.25,0],[v*3.97,2.38,0],.29,stainless,M.steel)
    })
  }
  instructions(g,...pos(120,24,-48),bearing(120),'↑  出口　觀日坪','EXIT  •  SUNRISE TERRACE',29)
  stationClock(g,...pos(85,22,-29),bearing(85)-1.17)
  for(const u of [108,132])g.tube(pos(u,25,-48),panel(u,-48,-2),.31,iron,M.steel)
  const rand=rng(2471)
  for(const u of [-185,-179,-162,-116,-82,-61,-49,-16,-11,11,16,44,49,78,91,146,151,180,198]){
    const standing=u<57||u>130
    person(g,pos(u,height,standing?rand(-31,-20):-39),bearing(u)+(standing?rand(-1.48,1.4):-2.28),
      u===78?'guard':u===49?'child':u%2?'travel':'walk')
  }
}

function lift(g:Shop){
  g.at([1441,summit-7.34,-895],.19,()=>{
    g.box(0,5.9,0,27.4,12,28,ash,M.concrete)
    g.box(0,38.6,0,20.2,58,21.2,0x295253,M.window)
    g.box(0,39.1,0,24.5,57,24.5,0x4c8888,M.glass)
    for(let i=-2;i<=2;i++)for(const s of sides){
      g.box(i*6.05,38.8,s*12.26,.49,59,.58,0x7a9087,M.steel)
      g.box(s*12.26,38.8,i*6.05,.58,59,.49,0x7a9087,M.steel)
    }
    for(let i=0;i<7;i++)g.box(0,12.3+i*9.03,0,24.98,.5,24.98,stainless,M.steel)
    for(const s of sides){
      g.box(s*2.64,18.9,12.71,5.2,13.44,.49,0x8f908c,M.zinc)
      g.box(s*2.64,20.8,13,3.1,5.44,.2,0x354449,M.window)
    }
    g.box(0,69,0,26.8,3.9,26.8,0xd6d7cf,M.steel)
    g.box(0,71.3,0,28,.99,28,0x545650,M.zinc)
    instructions(g,0,65.8,12.88,0,'祝 山','ZHUSHAN • 2451 m',17)
    g.box(0,5.65,25.44,29,12.2,27,0xa79889,M.concrete)
  })
}

function stairs(g:Shop,stage:Stage){
  const [x,y,z]=start,a=Math.atan2(end[2]-z,end[0]-x),n=35,len=Math.hypot(end[2]-z,end[0]-x)
  const p={x,y,z,a}
  const at=(d:number,w:number,v=0)=>offset(p,d*len,d*(end[1]-y)+v,w)
  const info=g.catalog.add('steps',at(.5,0,-19),[len+9,69,34],1,a)
  g.use(info,()=>{
    // The staircase runs diagonally across the two platform edges. Flat
    // landings close the wedges without raising the first or last tread.
    for(const top of [false,true]){
      const t=top?1:0
      const edge=(k:number):V3=>top?[1543+k*20,end[1],-897.06]:pos(120+16*k,height,-53)
      const corners=[at(t,-14.5),at(t,14.5),edge(1),edge(-1)]
      const foot=corners.map(([x,y,z]):V3=>[x,y-1.46,z])
      g.face(top?corners:[...corners].reverse(),0x998f85,M.concrete)
      g.face(top?[...foot].reverse():foot,0x786959,M.concrete)
      for(const [j,k] of [[0,3],[1,2]]){
        g.face([corners[j],corners[k],foot[k],foot[j]],0x967862,M.concrete)
        railing(g,corners[j],corners[k],8,bronze,7.28,true)
      }
    }
    for(let j=0;j<n;j++){
      g.at(at((j+.5)/n,0,-.55),a,()=>{
        g.box(0,0,0,len/n+1.16,1.3,29,0x9c958a,M.concrete)
        g.box(len/n*.45,.679,0,.48,.129,28.93,j%5?0x6b665d:0xd4ac61,M.zinc)
      })
    }
    for(const side of sides){
      for(const z of [13.85,5])g.beam(at(0,z*side,-2.7),at(1,z*side,-2.7),2.64,iron,M.steel,3.1)
      for(let j=1;j<=4;j++){
        const [x,y,z]=at(j*.2,side*12.23),h=y-summit+7
        g.box(x,y-h*.5-1.8,z,3.95,h,3.95,0x67625c,M.concrete,a)
        g.beam(at(j*.2,side*13.8,-3),at(j*.2,-side*13.8,-3),2.1,iron,M.steel)
      }
      railing(g,at(0,side*14.24),at(1,side*14.24),9,bronze,7.28,true)
      for(let j=0;j<5;j++){
        const t=j*.187
        g.tube(at(t,15.01*side,-2),at(t,15.01*side,24.57),1.79,bronze,M.wood)
        g.tube(at(t,15.01*side,22),at(t,8*side,24.57),.95,bronze,M.wood)
        g.tube(at(t,0,24.57),at(t,17*side,24.57),1.42,0x693b20,M.wood)
        g.cyl(...at(t,11*side,23.88),1.85,.6,0xffdda3,M.lamp)
      }
    }
    for(let i=0;i<26;i++){
      const u=i/32,v=(i+1)/32
      for(const h of [25.5,26.9]){
        g.face([at(u,-17,h),at(u,17,h),at(v,17,h),at(v,-17,h)],h<26?bronze:0x91857a,h<26?M.wood:M.zinc)
      }
      g.tube(at(u,-17,26.94),at(u,17,26.94),.29,stainless,M.steel)
    }
    for(const z of [-17,17])g.tube(at(0,z,26.44),at(26/32,z,26.44),1.97,stainless,M.steel)
    for(const t of [.13,.46,.76])stage.light(at(t,5,19),33)
    person(g,at(.29,6,.27),a-PI/2,'walk',0xd74e33)
    person(g,at(.53,-8,.26),a-PI/2,'walk',0x698c8b)
  })
}

function terrace(g:Shop,stage:Stage){
  const rand=rng(191249)
  const deck=summit+rise
  g.kit('lookout',[1598,deck,-937],[242,19,82],()=>{
    for(let i=-5;i<=5;i++){
      for(const s of sides){
        const x=22.89*i
        g.box(x,-26.6,s*34.2,6.21,48,6.21,0x6e5a40,M.wood)
        g.box(x,-45.1,s*34.2,8.98,13.68,8.98,0x938b7a,M.concrete)
        if(i!==5)for(const w of sides){
          g.beam([x+10.92+w*11.2,-34,s*34.2],[x+10.92-w*11.2,-8,s*34.2],2.6,0x5e4030,M.wood)
        }
      }
      g.box(i*22.89,-4.3,0,3.66,4.5,80,0x4b3225,M.wood)
    }
    for(let i=-3;i<=3;i++)g.box(0,-2.62,i*12.97,242,3.61,2.85,0x573626,M.wood)
    for(const s of sides){
      g.box(0,-3.4,s*40.07,242,5.98,1.46,0x825234,M.wood)
      railing(g,[s*120,0,-39.94],[s*120,0,39.94])
    }
    // A dark backing remains visible through the joints between boards.
    g.box(0,-.42,0,242,.43,81.42,0x392a21,M.wood)
    // Every board is independent. Stagger the narrow joints along the
    // walk. The occasional brass screw gives a point of reflected light.
    for(let j=0;j<41;j++){
      const n=j%3===0?3:4
      for(let i=0;i<n;i++){
        const x=(i+.5)*242/n-121,z=(j-20)*1.995
        g.box(x,-.59,z,242/n-.091,1.18,1.909,tint(0x895a3f,rand(.82,1.16)),M.wood)
        if(n===3)for(const s of sides)g.cyl(x+s*(121/n-1.13),.026,z,.184,.071,0xb8a680,M.zinc)
      }
    }
    railing(g,[-120,0,39.94],[-75,0,39.94])
    railing(g,[-35,0,39.94],[120,0,39.94])
    railing(g,[-120,0,-39.94],[120,0,-39.94])
    for(const s of sides){
      for(let k=0;k<3;k++){
        const x=s<0&&k===0?-8:s*(45+30*k)
        benchSeat(g,x,0,24.23,PI)
        g.box(x,2.17,32.14,1.94,4.34,1.94,0x4d3731,M.wood)
        g.box(x,4.54,32.14,2.08,.64,2.08,0xfddfa6,M.lamp)
        g.box(x,5.05,32.14,2.32,.31,2.32,iron,M.steel)
        stage.light(g.world(x,4.81,32.1),14.53)
      }
    }
    // A timber destination marker and etched horizon guide, offset from
    // the main sightline to the morning sun.
    g.at([66,0,4],-.19,()=>{
      g.box(0,10,0,9.3,20,6.61,0x704129,M.wood)
      g.box(0,20.51,0,10.67,1.48,7.28,0x362c21,M.zinc)
      g.sign(0,10.84,3.36,6.29,16,'祝山觀日坪',{size:96,ink:'#fff4cb',bg:'#683f26',vertical:true})
      g.sign(0,1.96,3.37,7.82,2.05,'2451 m',{size:47,ink:'#f2dec2',bg:'#683f26'})
    })
    for(const s of sides)g.box(-61+s*9,3,-18,.81,6,.81,iron,M.steel)
    g.at([-61,6.57,-18],[-.848,0,0],()=>{
      g.box(0,0,0,24.68,7,.82,0x2f3535,M.satin)
      g.sign(0,0,.46,23.58,6.4,'玉山山脈',{size:143,bg:'#23353d',ink:'#fbe3ac',secondary:'YUSHAN RANGE   •   EAST'})
    })
    for(const [x,z] of [[-97,-36],[-89,-35],[-74,-33],[-57,-35],[-52,-34],[-41,-33],[-25,-35],[-21,-33],[-17,-32],[11,-35],[16,-35],[24,-31],[33,-35],[38,-34],[49,-29],[65,-36],[70,-35],[88,-32],[106,-34],[88,-1],[-79,-2]]){
      person(g,[x,0,z],PI-.14+rand(-.31,.31),x%3===0?'camera':x===-17?'child':x%2?'wait':'phone')
    }
    for(const [x,z] of [[-22,-36.7],[19,-36.7],[47,-33.6]]){
      for(let i=0;i<3;i++)g.tube([x,9.75,z],[x+Math.sin(i*PI/1.5)*2.26,0,z+Math.cos(i*PI/1.5)*2.26],.18,iron,M.steel)
      g.box(x,10.34,z,1.81,1.37,.94,0x262626,M.satin)
      g.tube([x,10.44,z],[x-.24,10.54,z-2.02],1.03,iron,M.zinc)
    }
  })
}
export function zhushan(g:Shop,stage:Stage){
  const part=g.catalog.add('stop-zhushan',pos(0,0,-33),[448,67,78],1,bearing(0))
  g.use(part,()=>{shelter(g,stage);lift(g)})
  stairs(g,stage)
  terrace(g,stage)
}
