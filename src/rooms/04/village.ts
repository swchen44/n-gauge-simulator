import {PI,rng} from '../../core/geometry.ts'
import {M,type Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {signs,sideOn} from '../01/machine.ts'
import {person} from '../01/figures.ts'
import {roof,pale,stone,block,windows,doorway,chimney} from './architecture.ts'
import {base} from './tracks.ts'
import {bloom,hedge,tree,trees,shrubs} from './greenery.ts'
import {stationLamp} from './stations.ts'
import {car,lane} from './terminal.ts'

const green=0x2d574a
function wall(g:Shop,x:number,z:number,width:number){
  const p=rng(39*x+z*4208)
  g.kit('rock',[x,0,z],[width,5.35,3.56],()=>{
    g.box(0,1.696,0,width,3.322,2.169,0x544833,M.soil)
    for(let i=0;i<width/2.7;i++){
      const X=-width*.5+1.04+i*2.7
      for(let j=0;j<2;j++){
        const c=[0x736b58,0x69615b,0x535349,0x968674][Math.floor(p(0,4))]
        g.shape('bead',X+1.24*j,.846+j*1.841,p(-.27,.28),p(3.81,4.972),p(2.37,3.17),4.184,c,M.rock,[p(-.65,.654),p(-.56,.578),.177])
      }
      g.shape('bead',X,3.886,0,4.321,1.061,3.563,tint(0x73814a,p(.61,1.1)),M.hedge)
    }
  },0,width*.031)
}

export function cottage(g:Shop,x:number,z:number,width=113,a=0,colour=0x62432d,index=0){
  const b=width/2,d=39.876,shutters=index%3===0,c=index===1?0x924f38:0xeae2cd
  const cover=index===1?M.brick:M.stucco
  g.kit('fr-house',[x,base,z],[width+8,51,54],()=>{
    g.shadow(0,.131,0,width*1.31,86,.883)
    g.box(0,8.797,0,width,17.57,d,c,cover)
    g.box(0,1.065,0,width+.573,2.13,d+.38,0x77705c,M.brick)
    roof(g,0,18.95,0,width+9.171,d+10.447,27.166,colour,14.1,true)
    for(const s of signs){
      // Small panes are recessed into the whitewash beneath a deep thatch.
      g.at([0,0,0],sideOn(s),()=>{
        for(let j=0;j<4;j++){
          const u=(j<2?-1:1)*(j%2?b*.77:b*.411)
          windows(g,u,8.54,d/2+.21,9.293,8.592,3,3,pale,false)
          if(shutters)for(const q of signs){
            g.box(u+q*6.32,8.529,d/2+.716,2.748,8.856,.296,green,M.wood)
            for(let k=0;k<9;k++)g.box(u+q*6.352,5.436+k*.784,d/2+.893,2.391,.29,.127,0x457063,M.wood)
          }
        }
      })
      g.at([s*b,0,0],[0,s*PI/2,0],()=>{
        for(const u of [-9.56,9.56])windows(g,u,8.487,.18,8.63,8.36,3,3,pale,false)
      })
    }
    const cx=-2.341
    g.box(cx,11.329,20.669,19.813,22.683,7.853,c,cover)
    g.face([[cx-9.89,22.337,24.646],[cx+9.89,22.337,24.646],[cx,36.204,24.646]],c,cover)
    g.at([cx,0,16.113],PI/2,()=>roof(g,0,23.68,0,23.398,22.782,13.439,colour,0,true))
    doorway(g,cx,0,24.68,9.473,14.188,index%2?0x315a68:green)
    windows(g,cx,23.861,24.673,7.232,6.277,2,2,pale,false)
    chimney(g,-b*.433,44.051,.592)
    if(width>112)chimney(g,b*.452,42.95,-1.697)
    g.box(cx,.139,35.07,13.782,.267,23.198,0xab9680,M.setts)
    for(const s of signs){
      wall(g,cx+s*(b+11.37)/2,45.77,b-3)
      g.box(cx+8.362*s,2.681,45.72,2.519,5.287,2.374,0xaca493,M.ashlar)
      g.box(cx+8.362*s,5.517,45.72,2.923,.438,2.93,0xb19774,M.concrete)
      g.box(cx+4.23*s,2.411,45.777,6.783,4.111,.313,green,M.wood)
      bloom(g,s*b*.661,.186,26.24,25.511,s>0?0xb43e41:0xe2acc0)
      hedge(g,s*(b+2),15.38,57.83,7.67,5.81,.04,PI/2)
    }
    g.sign(cx+6.823,10.39,24.96,2.23,1.822,String(6+index*2),{bg:'#1f3944',ink:'#ffffde'})
    if(index%2===0){
      person(g,[6.524,.021,35.41],-.474,'bag')
      person(g,[10.457,.016,37.351],-.971,'child')
    }
  },a)
}
const names=['Bäckerei','Teestube','Pension','Post','Hotel','Café','Gasthof','Bücher','Fischhaus','Apotheke']
export function townHouse(g:Shop,x:number,z:number,n:number,w=62,d=44,a=0,levels=2){
  const step=18.717,h=step*levels+2,c=[0x8d422c,0x783a29,0x9c593c,0xaa6045,0x82432e][n%5]
  const tile=[0x59372a,0x654339,0x494443,0x723327][n%4]
  const shop=names[n%names.length],cloth=n%2?green:0x873226
  g.kit('fr-brick',[x,base,z],[w,h+23,d+9],()=>{
    g.shadow(0,.168,0,w*1.432,d*1.858,.772)
    block(g,0,0,w,d,h,c)
    roof(g,0,h+.84,0,w+4.4,d+5.213,d*.483,tile,4.323)
    chimney(g,-w*.264,h+d*.457,-1.188)
    for(const s of signs){
      const bx=s*w/2
      g.face([[bx,h,-d/2],[bx,h,d/2],[bx-s*2.43,h+d*.47,0]],c,M.brick)
      g.at([bx,0,0],[0,s*PI/2,0],()=>{
        for(let j=0;j<levels;j++)for(const u of [-d/4,d/4])windows(g,u,j*step+9.69,.563,6.795,9.149,2,3,pale,false)
      })
      g.at([0,0,0],sideOn(s),()=>{
        for(let j=1;j<levels;j++){
          for(let i=0;i<4;i++)windows(g,w*(i-1.5)*.222,j*step+9.801,d/2+.058,7.424,10.251,2,3,pale,false)
          g.box(0,j*step+.775,d/2+.021,w+.68,.419,.68,tint(c,1.33),M.brick)
        }
        doorway(g,0,0,d/2,8.841,14.36,cloth)
        for(const k of signs)windows(g,k*w*.29,8.069,d/2+.186,w*.272,11.76,3,3,pale,false)
      })
    }
    g.box(0,16.352,d/2+.71,w*.79,3.161,1.201,cloth,M.satin)
    g.sign(0,16.342,d/2+1.391,w*.744,3.041,shop,{bg:n%2?'#274b45':'#763125',ink:'#fff2cc',font:'Georgia'},0,1)
    for(const s of signs)for(let j=0;j<9;j++){
      const u=w*.292*s+(j-4)*w*.036
      g.box(u,13.271,d/2+3.723,w*.036,.459,6.094,j%2?pale:cloth,M.upholstery,[.287,0,0])
      g.box(u,11.879,d/2+6.57,w*.036,1.21,.291,j%2?pale:cloth,M.upholstery)
    }
  },a)
}

function street(g:Shop,stage:Stage,x:number,z:number,w:number,gaps:number[]=[]){
  const y=base+.36,cement=0xb7a78d
  const road=lane(g,x,z,w,34,y,0x676361)
  g.use(road,()=>{
    for(const s of signs){
      let last=x-w/2
      for(const end of [...gaps.map(a=>a-17),x+w/2]){
        const span=end-last
        g.box(end-span*.5,y-.131,z+s*23.761,span,.779,13.523,cement,M.setts)
        g.box(end-span*.5,y+.268,z+s*17.353,span,.352,.693,stone,M.concrete)
        last=end+34
      }
    }
    for(let X=x-w/2+25;X<x+w/2-7;X+=28){
      if(gaps.some(a=>Math.abs(a-X)<32))continue
      g.box(X,y+.034,z,10.05,.068,.847,0xd7d5c7,M.satin)
    }
    for(let X=x-w/2+53;X<x+w/2;X+=153){
      if(gaps.some(a=>Math.abs(a-X)<23))continue
      stationLamp(g,stage,X,y+.236,z+20,26,true)
    }
  })
}
function junction(g:Shop,x:number,start:number,end:number){
  const d=end-start-34,y=base+.34
  const r=lane(g,x,(start+end)/2,34,d,y,0x666466)
  g.use(r,()=>{
    for(const s of signs){
      g.box(x+17.382*s,y+.164,(start+end)/2,.81,.353,d,stone,M.concrete)
      if(d>64)for(let i=0;i<7;i++)g.box(x+i*4.433-13.296,y+.063,s<0?start+25:end-25,2.058,.126,9.549,0xe3dfd2,M.concrete)
    }
  })
}
function island(g:Shop,modern:Shop,stage:Stage){
  const r=rng(321)
  // Keitum. The road behind Westerland leads to a row of thatched houses.
  street(g,stage,1550,-165,1074,[1044,1612,2045])
  street(g,stage,1548,-62,1070,[1044,1612,2045])
  street(g,stage,1548,-356,1070,[1044,1612,2045])
  for(const x of [1044,1612,2045]){
    junction(g,x,-356,-165)
    junction(g,x,-165,-62)
  }
  for(const [i,x] of [1138,1317,1506,1127,1302,1494].entries()){
    const z=i<3?-241:-432
    const colour=[0x5a422e,0x73563d,0x4a3828,0x7a6142][i%4]
    cottage(g,x,z,[101,119,105,98,115,104][i],i%2?0:-.043,colour,i<2?0:i%3)
    hedge(g,x,z-43,129,9,8)
    const X=x+76
    tree(g,X,z-6,r(36,62),i%4===0,base,i===1)
    shrubs(g,X,base,z+9,18,62,23,11)
    if(i!==2)tree(g,X+14,z-27,r(24,39))
    if(i%2===0)bloom(g,X+3,base,z+40,24,0xe6bf61)
  }
  trees(g,r,1074,-304,1573,-303,19,23,48,.27)
  trees(g,r,929,-454,986,-194,14,33,68,.41)
  for(const [j,z] of [-229,-421].entries()){
    for(let k=0;k<5;k++)townHouse(g,1678+k*76,z,k+j*5,60,48,0,k===2?3:2)
    for(let k=0;k<4;k++)tree(g,1716+k*76,z+23,r(26,46))
    hedge(g,1830,z-39,387,9)
    for(let i=0;i<6;i++)person(g,[r(1678,1989),base+.611,z+41],r(-.7,1.23),i%2?'walk':'coffee')
  }
  for(const [x,z,i] of [[1802,-157,3],[1223,-70,1],[1779,-364,5],[1981,-70,6],[1328,-348,2],[1090,-157,1],[1533,-173,7]])car(modern,x,z,i,i%2?0:PI)
  for(const [x,z] of [[1366,-189],[1382,-187],[1268,-141],[1890,-376],[1199,-38]])person(g,[x,base+.609,z],r(-1.88,2.1),'walk')
  trees(g,r,1002,-508,1850,-507,35,26,66,.29)
  trees(g,r,1081,-115,1544,-119,17,23,46)
  trees(g,r,1660,-114,1981,-111,10,28,57)
  trees(g,r,1585,-24,1813,29,13,36,62)
  trees(g,r,955,-127,1002,32,9,22,44)
  trees(g,r,1059,-20,1213,16,9,25,48)
  shrubs(g,1128,base,31,178,25,57)
  shrubs(g,1728,base,21,309,47,94,16)
  shrubs(g,2045,base,7,113,86,48,12)
  trees(g,r,2108,-363,2133,-128,15,25,55,.69)
}
function promenade(g:Shop,modern:Shop,stage:Stage){
  const r=rng(8176),z=567
  street(g,stage,2064,z,870,[2051,2372])
  junction(g,2051,414,z)
  junction(g,2051,z,767)
  junction(g,2372,z,767)
  junction(g,2372,-767,z)
  for(const [i,x] of [1672,1754,1856,1947,2126,2212,2290].entries()){
    townHouse(g,x,499,i+4,65,52,0,i%4===0?3:2)
    if(i!==3&&i!==6)tree(g,x+42,521,r(28,47))
    if(i%2===1)bloom(g,x,base,535,53,i===1?0xe25954:0xe3a2b9)
    if(i%2===0)car(modern,x-5,z+8,i,0)
  }
  for(const [i,x] of [1714,1910,2176,2288].entries()){
    cottage(g,x,643,i===3?89:104,PI,0x533c25,i%3)
    trees(g,r,x-80,709,x+64,721,7,24,52,.21)
  }
  trees(g,r,1587,392,1971,423,16,29,56)
  trees(g,r,2173,411,2335,401,12,22,47)
  trees(g,r,2252,312,2310,134,9,26,68,.53)
  trees(g,r,2438,-628,2459,687,42,32,62,.4)
  for(let i=0;i<10;i++)person(g,[r(1650,1977),base+.61,544+r(-2.3,2.3)],r(-1.7,1.61),i%3?'walk':'travel')
  for(const [z,i] of [[-337,7],[132,1],[259,4],[665,2]])car(modern,2372+(i%2?8:-8),z,i,i%2?-PI/2:PI/2)
  car(modern,2043,491,6,PI/2)
}

function mainland(g:Shop,modern:Shop,stage:Stage){
  const r=rng(943)
  street(g,stage,-1534,-61,1062,[-2010,-1701])
  street(g,stage,-1881,-304,368,[-2010,-1701])
  for(const x of [-2010,-1701])junction(g,x,-304,-61)
  for(let j=0;j<3;j++){
    const x=-1780-j*85
    townHouse(g,x,-127,j+2)
    townHouse(g,x,-372,5+j,63,48,0,j===1?3:2)
    tree(g,x+36,-101,r(33,51))
    car(modern,x-3,-53,j+7)
  }
  hedge(g,-1854,-169,235)
  cottage(g,-1848,-227,126,0,0x604732,1)
  trees(g,r,-1224,-28,-1102,28,7,27,51)
  trees(g,r,-1654,-21,-1999,22,17,31,60)
  trees(g,r,-1578,-112,-1010,-107,20,26,51)
  trees(g,r,-2088,-407,-2125,-134,15,39,64,.48)
  trees(g,r,-1988,-457,-1714,-483,16,31,71)
  shrubs(g,-1096,base,-23,215,28,73)
  shrubs(g,-1765,base,27,411,33,80)
  trees(g,r,-1727,-513,-938,-508,32,22,47)
  car(modern,-1507,-69,5,PI)
  car(modern,-1121,-53,3)
  // Rejoin the access road on the mainland side of the terminal.
  street(g,stage,-2161,566,678,[-2391,-1927])
  junction(g,-1927,414,566)
  junction(g,-1927,566,767)
  junction(g,-2391,-767,566)
  for(const [j,x] of [-2280,-2139,-2010].entries()){
    cottage(g,x,490,102,0,j%2?0x4f3623:0x715039,1)
    if(j<2)tree(g,x+66,505,r(33,62))
    townHouse(g,x,633,j+6,72,52,PI)
    trees(g,r,x-63,712,x+58,713,6,26,57)
  }
  trees(g,r,-2011,418,-2337,419,14,24,58)
  trees(g,r,-2140,301,-2275,131,12,27,54)
  trees(g,r,-2460,517,-2448,-728,43,19,64,.52)
  trees(g,r,-1851,504,-1815,719,11,29,51)
  for(const [z,i] of [[-420,3],[-80,4],[281,2]])car(modern,-2391+(i%2?8:-8),z,i,i%2?-PI/2:PI/2)
  car(modern,-2122,574,2);car(modern,-2305,558,7,PI)
}
function outerBends(g:Shop){
  const r=rng(846)
  for(const s of signs){
    for(let k=0;k<40;k++){
      const t=r(.012,.984),a=t*PI,b=r(433,469)
      const x=1860+Math.sin(a)*b,z=-227+Math.cos(a)*b
      if(z>158&&x<2144)continue
      tree(g,x*s,z,r(27,63),r()<.33)
      shrubs(g,x*s,base,z,27,46,10,13)
    }
    trees(g,r,2198*s,-653,2351*s,-702,9,28,50)
    trees(g,r,2211*s,-574,2326*s,-530,8,27,46)
    for(let j=0;j<10;j++){
      const a=j*.301+.173,b=293
      const x=1860+Math.sin(a)*b,z=-227+Math.cos(a)*b
      if(x<2080&&z<0&&z> -394)continue
      shrubs(g,x*s,base,z,41,51,24,14)
    }
  }
}
export function village(g:Shop,modern:Shop,stage:Stage){
  island(g,modern,stage)
  promenade(g,modern,stage)
  mainland(g,modern,stage)
  outerBends(g)
}
