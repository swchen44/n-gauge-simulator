import * as T from 'three'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {signs,across,along,black,sideOn} from '../01/machine.ts'
import {person} from '../01/figures.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {cottonwood,floor,ground} from './land.ts'
import {car} from './highway.ts'
import {ivory,wood,iron,brick,dark} from './station.ts'

const rail=0xb4865a,trim=0xe7c994,wire=0x38312c,red=0x9a3d2c
function fence(g:Shop,x:number,z:number,d:number,a=0){
  const n=Math.ceil(d/17)
  g.at([x,0,z],a,()=>{
    for(let j=0;j<=n;j++){
      const x=j/n*d
      g.box(x,4,0,1.14,9.45,1.22,wood,M.wood)
      for(const h of [3.18,5.39,7.46])if(j<n)g.box(x+d*.5/n,h,.74,d/n+.08,.78,.47,rail,M.wood)
    }
  })
}
function cow(g:Shop,x:number,z:number,a:number,i:number){
  const c=[0x8a432a,0x502d1c,0x9c562e,0x3b312a,0x692d18][i%5],p=i%3?0xf6e2c6:c
  g.kit('nm-cattle',[x,floor+.18,z],[15,9.7,5],()=>{
    g.shadow(0,.33,0,18,8,.69)
    g.oval(-.31,5.93,0,11.97,5.58,4.63,c,M.tweed)
    g.oval(-3.38,6.31,0,5.71,5.01,4.31,c,M.tweed)
    for(const s of signs){
      for(const k of signs){
        const j=k*3.73+(i%2?s*k*.72:.0)
        g.oval(j,4.51,s*1.16,2.32,4.58,1.87,c,M.tweed)
        g.tube([j,3.29,s*1.19],[j-.28*k,.62,s*1.24],.94,c,M.satin)
        g.cyl(j-.25*k,.46,s*1.25,1.12,.97,dark,M.satin)
      }
      if(p!==c){
        g.oval(1.37,5.54,s*1.53,2.51,2.32,1.34,trim,M.tweed)
        g.oval(-2.77,5.71,s*1.46,2.31,2.44,1.48,trim,M.tweed)
      }
    }
    g.at([3.71,6.57,0],[0,.06,i%3?-.25:-1.03],()=>{
      g.oval(1.33,.32,0,5.39,4.04,3.36,c,M.tweed)
      g.oval(3.33,.06,0,3.49,3.47,3.03,p,M.tweed)
      g.oval(4.72,-.91,0,1.72,1.84,2.43,0xbd8970,M.satin)
      for(const s of signs){
        g.oval(3.96,.32,1.38*s,.56,.55,.38,black,M.satin)
        g.oval(2.68,.86,1.73*s,1.42,.68,1.57,c,M.tweed)
        g.tube([2.9,1.17,s],[3.05,1.65,s*2.39],.37,ivory,M.satin)
        g.tube([3.05,1.65,s*2.39],[3.34,2.43,s*2.79],.23,ivory,M.satin)
      }
    })
    g.tube([-5.17,7.34,0],[-6.54,4.27,.34],.42,c,M.satin)
    g.oval(-6.53,3.23,.34,.68,2.29,.71,dark,M.tweed)
  },a)
}
function barn(g:Shop){
  g.shadow(0,.13,0,185,131,.93)
  g.box(0,22,0,141,44,82,red,M.timberWall)
  const points:[number,number][]=[[-48,43],[-28,68],[0,77],[28,68],[48,43]]
  for(const s of signs){
    for(let i=-17;i<=17;i++)g.box(i*4,22,41.15*s,.64,44,1.12,tint(red,i%2?1.21:.93),M.wood)
    g.box(0,41,s*41,142,3.11,2.22,trim,M.wood)
    g.at([0,0,41.82*s],sideOn(s),()=>{
      g.box(0,17,0,45,34,.64,dark,M.dark)
      for(const k of signs){
        const x=k*13
        g.box(x,17,.74,19,34,.93,brick,M.timberWall)
        for(const t of signs){
          g.beam([x-t*9,.6,1.26],[x+t*9,33.32,1.26],1.01,trim,M.wood)
          g.box(x+t*9,17,1.46,1.5,33.7,1.26,trim,M.wood)
        }
        g.box(x,34,1.43,20,1.19,1.11,trim,M.wood)
        for(const a of [36,56]){
          g.box(a*k,24,.24,14,14,1.36,trim,M.wood)
          g.box(a*k,24,1.01,11.81,11.81,.75,black,M.window)
          for(const b of signs)g.box(a*k+2*b,24,1.42,.66,11.81,.65,ivory)
          g.box(a*k,24,1.42,11.91,.67,.52,ivory)
        }
      }
    })
    g.at([70.51*s,0,0],-s*PI/2,()=>{
      for(let j=1;j<5;j++){
        const [x,h]=points[j-1],[u,y]=points[j]
        g.face([[x,43,0],[u,43,0],[u,y,0],[x,h,0]],red,M.timberWall)
        g.beam([x,h,2.61],[u,y,2.61],2.6,trim,M.wood)
      }
      g.box(0,51,1.19,21,21,1.67,trim,M.wood)
      g.box(0,51,2.14,18,18,.73,dark,M.dark)
      for(const k of signs)g.box(k*40,21,0,1.82,43,2.67,trim,M.wood)
    })
  }
  for(let j=1;j<5;j++){
    const [z,y]=points[j-1],[v,h]=points[j]
    g.face([[-75,y,z],[-75,h,v],[75,h,v],[75,y,z]],0x6d655a,M.zinc)
    for(let k=-15;k<=15;k++)g.beam([k*5,y+.3,z],[k*5,h+.3,v],.62,0x8d8576,M.zinc)
  }
  g.cyl(0,77,0,2.13,153,iron,M.steel,along)
  g.box(0,80,0,18,16,19,trim,M.wood)
  g.shape('cone',0,90,0,32,9,32,iron,M.zinc)
  g.cyl(0,96,0,.66,11,iron,M.steel)
  g.box(0,99,0,11,.54,.64,dark)
  g.box(-4,99,0,3.23,2.83,.27,brick)
}
function windpump(stage:Stage,g:Shop,updates:Update[],x:number,z:number){
  const a=.57,h=76
  const part=g.kit('nm-mill',[x,floor,z],[46,99,22],()=>{
    g.shadow(0,.32,0,31,30)
    for(let j=0;j<4;j++)g.at([0,0,0],j*PI/2,()=>{
      const p=(t:number,s:number):V3=>[s*(9-7*t),t*h,9-7*t]
      g.beam(p(0,1),p(1,1),1.05,iron,M.steel)
      for(let k=0;k<5;k++){
        g.beam(p(k/5,1),p(k/5,-1),.81,iron,M.steel)
        for(const s of signs)g.beam(p(k/5,s),p((k+1)/5,-s),.37,iron,M.steel)
      }
    })
    g.box(0,h-6,0,11,.97,11,rail,M.wood)
    g.cyl(0,h*.46,0,.98,h*.92,0x806652,M.steel)
    g.cyl(0,h,0,3.11,12,iron,M.zinc,across)
    g.beam([0,h,-3],[0,h+4,-28],.87,iron,M.steel)
    g.box(0,h+4,-23,.65,10,10.64,0xb4ae9d,M.zinc)
    g.box(0,h+4,-28,.74,10.16,2.01,red,M.satin)
  },a)
  const base=new T.Group(),rotor=new T.Group()
  base.position.set(x,floor+h,z);base.rotation.y=-a;base.add(rotor);stage.sceneryMotion.add(base)
  const m=new Shop(stage.catalog,stage.materials,rotor,0,part)
  const n=18,arc=2*PI/n
  m.cyl(0,0,6,4.12,4,red,M.satin,across)
  for(let j=0;j<n;j++)m.at([0,0,6],[0,0,j*arc],()=>{
    m.beam([0,0,0],[0,18,0],.45,iron,M.steel)
    for(const r of [8,17])m.beam([0,r,0],[Math.sin(arc)*r,Math.cos(arc)*r,0],.44,iron,M.steel)
    m.face([[-.17,8,.28],[2.18,8,-.46],[5.77,21,-1.04],[-.6,21,.51]],0xc5bca5,M.zinc)
    m.face([[-.6,21,.51],[5.77,21,-1.04],[6.03,22,-1.12],[-.65,22,.55]],red,M.satin)
  })
  m.finish()
  updates.push(r=>{rotor.rotation.z=-r.time*1.25})
}

function tank(g:Shop,x:number,z:number){
  g.kit('nm-tower',[x,floor,z],[60,93,60],()=>{
    g.shadow(0,.41,0,88,84,.76)
    for(let k=0;k<8;k++)g.at([0,0,0],k*PI/4,()=>{
      g.box(0,20,21,3.64,40,3.64,wood,M.wood)
      g.box(0,3,21,5.4,6,5.4,0xb39071,M.concrete)
      g.beam([0,5,21],[14.84,38,14.84],1.74,wood,M.wood)
      g.beam([0,38,21],[14.84,5,14.84],1.74,wood,M.wood)
    })
    g.shape('dial',0,40,0,62,2,62,wood,M.wood)
    g.shape('dial',0,58,0,54,35,54,0x926443,M.wood)
    for(let j=0;j<68;j++)g.at([0,0,0],j*PI/34,()=>g.box(0,58,27,.18,35,.28,wood,M.wood))
    for(let j=0;j<6;j++)g.shape('dial',0,42+j*6.36,0,54.91,1.2,54.91,iron,M.steel)
    g.shape('cone',0,81,0,62,11,62,0x56493e,M.shingle)
    g.shape('cone',0,89,0,26,5,26,0x493a32,M.shingle)
    g.cyl(0,91,0,4.61,2.88,wood,M.zinc)
    g.box(0,59,27.44,28,9,2,wood,M.wood)
    g.sign(0,59,28.49,27,8,'SANTA  FE',{ink:'#dacfb3',bg:'#6d4734',font:'Georgia',size:45})
    for(const s of signs)g.cyl(27.85,37,s*2.35,.53,74,iron,M.steel)
    for(let j=0;j<32;j++)g.cyl(27.85,j*2.23+4,0,.52,4.92,iron,M.steel,across)
    g.tube([0,32,16],[0,32,37],3.63,iron,M.steel)
    g.tube([0,32,37],[0,27,40],3.63,iron,M.steel)
  })
}
function telegraph(g:Shop,xs:number[],z:number){
  let last:V3|undefined
  for(const x of xs){
    const y=ground(x,z)-1.81
    g.kit('nm-pole',[x,y,z],[4,49,18],()=>{
      g.cyl(0,24,0,1.66,48,wood,M.wood)
      for(const h of [38,44]){
        g.box(0,h,0,1.42,1.21,16,rail,M.wood)
        for(const s of signs){
          g.tube([0,h-5,0],[0,h,5*s],.46,iron,M.steel)
          for(const k of [3,6.61]){
            g.cyl(0,h+1.23,k*s,.38,1.61,wire,M.steel)
            g.cyl(0,h+2.01,k*s,1.19,1.4,0x73b5b3,M.polished)
          }
        }
      }
      if(last){
        const dx=last[0]-x,h=last[1]-y
        for(const v of [-6.61,6.61]){
          const cord=(t:number):V3=>[t*dx,46+t*h-6.48*Math.sin(PI*t),v]
          for(let j=0;j<7;j++)g.tube(cord(j/7),cord((j+1)/7),.16,wire,M.dark)
        }
      }
    })
    last=[x,y,z]
  }
}
export function ranch(stage:Stage,g:Shop,updates:Update[]){
  const x=-2073,z=102,r=rng(62991)
  g.kit('nm-ranch',[x,floor,z],[350,102,261],()=>{
    g.box(0,.24,0,351,.42,260,0xb98c5f,M.grit)
    g.at([-31,.5,-74],0,()=>barn(g))
    fence(g,-171,-126,340)
    fence(g,-171,-126,252,PI/2)
    fence(g,169,-126,159,PI/2)
    fence(g,169,71,55,PI/2)
    fence(g,-171,126,340)
    fence(g,85,-126,252,PI/2)
    fence(g,-171,9,256)
    for(const [u,v] of [[29,26],[-81,104]]){
      g.box(u,2.1,v,29,3.26,8,wood,M.wood)
      g.box(u,3.78,v,27,.2,6.3,0x6f8d88,M.water)
    }
    for(let j=0;j<24;j++)g.box(15+(j%6)*7,2.43+Math.floor(j/12)*3.81,-31+Math.floor(j/6%2)*11,6.9,3.97,10.42,0xd4a247,M.flock)
    person(g,[42,.66,60],1.48,'guard',0x73503b)
    person(g,[120,.49,-33],.49,'walk',0x8e473e)
  })
  for(let j=0;j<17;j++)cow(g,x-144+j%6*34+r(-6,6),z+29+31*Math.floor(j/6)+r(-7,8),r(-PI,PI),j)
  windpump(stage,g,updates,x+104,z-71)
  tank(g,-1814,501)
  tank(g,-771,-617)
  car(g,x+138,z+52,PI,7,floor+.49)
  for(let j=0;j<12;j++)cottonwood(g,r,x+r(-163,155),floor,z-145+r(-12,12),r(38,64))
  telegraph(g,[-2045,-1866,-1669,-1498,-1333,-1172,-995,-826,-656,-485,-302,-117,81,222],-841)
  telegraph(g,[1074,1263,1439,1625,1803,1994],-839)
  telegraph(g,[1158,1339,1518,1654,1874],665)
}
