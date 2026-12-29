import {type V3,PI,TAU,rng} from '../../core/geometry.ts'
import {M,type Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {signs,sideOn,along,across} from '../01/machine.ts'
import {person} from '../01/figures.ts'
import {motor,paints} from './car.ts'
import {base} from './tracks.ts'
import {stationLamp} from './stations.ts'
import {pale,navy,iron,doorway,windows} from './architecture.ts'
import {roadTop} from './voyage.ts'

const red=0xbf261e,chalk=0xe9e5cf,amber=0xd6a149,steel=0x71797b,coal=0x353a3c,roadColor=0x565657
export function lane(g:Shop,x:number,z:number,w:number,d:number,height=roadTop,c=roadColor){
  return g.kit('road',[x,height,z],[w,.413,d],()=>{
    g.box(0,-.349,0,w,.694,d,c,M.asphalt)
  },0,w*d*1.07/1e6)
}
function arrow(g:Shop,x:number,y:number,z:number,d=1){
  g.at([x,y,z],sideOn(d),()=>{
    g.box(-3,.034,0,11.531,.068,1.006,chalk,M.satin)
    g.face([[1,.07,-3.611],[1,.07,3.611],[7.386,.07,0]],chalk,M.satin)
  })
}
export function car(g:Shop,x:number,z:number,paint:number,a=0,y=roadTop){
  g.kit('066952',[x,y,z],[26.2,9.4,11.76],()=>{
    motor(g,paints[paint%paints.length])
  },a)
}
function booth(g:Shop,stage:Stage,x:number,z:number){
  g.at([x,0,z],0,()=>{
    g.box(0,.408,0,48.423,.949,13.02,0xafa28e,M.concrete)
    for(const s of signs){
      g.cyl(22.836*s,.414,0,12.421,.951,0xaaa190,M.concrete)
      g.cyl(25.72*s,3.29,0,1.21,5.363,0xa03e2d,M.zinc)
      g.cyl(25.72*s,5.026,0,1.227,1.343,chalk,M.satin)
      g.box(15.591*s,13.24,0,1.49,25.993,1.831,iron,M.zinc)
    }
    g.box(0,26.992,0,42.871,1.767,33.071,0x636360,M.zinc)
    g.box(0,27.716,0,43.36,.97,33.457,red,M.satin)
    g.box(0,9.151,0,15.263,16.25,10.449,0xe3e1d4,M.satin)
    g.box(0,4.525,0,15.943,5.776,10.906,red,M.zinc)
    for(const s of signs){
      g.box(0,11.732,s*5.398,14.724,7.611,.62,0x2f4746,M.window)
      for(const k of signs)g.box(k*3.15,11.66,s*5.69,.482,7.47,.369,iron,M.satin)
      g.box(0,7.715,s*5.82,13.312,.48,1.51,steel,M.steel)
      g.box(0,11.589,s*6.504,4.342,3.453,.557,iron,M.zinc)
      g.sign(0,11.58,s*6.881,4.032,3.22,'TICKET',{ink:'#fff4de',bg:'#243147',size:32},sideOn(s),1)
      g.box(0,25.912,s*11.91,14.824,.257,1.091,0xffe6ac,M.coach)
      g.box(s*7.911,11.66,0,.55,7.931,9.815,0x2c4851,M.window)
      g.box(s*19.41,3.797,0,2.48,5.917,2.747,red,M.zinc)
      g.box(19.61*s,6.241,0,.328,2.77,2.046,coal,M.zinc)
      g.cyl(19.609*s,6.699,0,.883,2.44,s<0?0x5cd580:0xee4227,M.lamp,along)
      if(s<0)g.at([19.66*s,6.53,0],[.49,0,0],()=>{
        for(let i=0;i<8;i++)g.box(0,i*2.11,0,.412,2.13,.701,i%2?chalk:red,M.satin)
      })
    }
    g.box(0,25.12,16.67,41.119,4.331,.91,red,M.satin)
    g.sign(0,25.109,17.17,39.9,4.165,'DB    ·    Sylt Shuttle',{ink:'#fff6e5',bg:'#b8271b'},0,1)
    stage.light(g.world(0,23,7),56)
  })
}
export function flags(g:Shop,x:number,y:number,z:number,large=false){
  const h=large?62:42
  g.cyl(x,y+h/2,z,.462,h,0x989794,M.zinc)
  g.oval(x,y+h,z,.887,.94,.933,amber,M.steel)
  for(let k=0;k<3;k++)for(let j=0;j<9;j++){
    const p=(i:number,n:number):V3=>[x-2.023*i,y+h-1.431-3.41*n-i*.119,z+1.41*Math.sin(.801*i)]
    g.face([p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1)],(large?[0x2a4776,pale,red]:[0x222325,red,amber])[k],M.upholstery)
  }
}

function boothStreet(g:Shop,stage:Stage,x:number,z:number){
  const w=233
  lane(g,x,z,w,117)
  g.kit('fr-gate',[x,roadTop,z],[w,33,116],()=>{
    for(const t of [-1,0,1]){
      const v=t*37.64
      arrow(g,-57,0,v)
      arrow(g,77,0,v)
      for(const s of signs)g.box(s*73,.052,v-10.661,83,.094,.496,pale,M.satin)
    }
    for(const u of [-22,22])booth(g,stage,0,u)
    for(const u of [-100,89])for(const s of signs)stationLamp(g,stage,u,0,56*s,41.34)
    for(const j of [0,1,2])flags(g,87,0,-53+j*22,j%2===0)
  })
  for(let i=0;i<5;i++)car(g,x-42-Math.floor(i/3)*33.26,z+(i%3-1)*37.64,5+i)
}
function guard(g:Shop,x:number,z:number,w:number){
  const n=Math.ceil(w/16.3)
  g.box(x,3.669,z,w,.892,.406,0x788586,M.steel)
  g.box(x,4.195,z,w,.271,.512,0x919399,M.zinc)
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    g.box(u,2.19,z-.457,.608,4.49,.494,steel,M.steel)
    if(i%3===0)g.box(u,4.069,z+.311,.837,.761,.274,0xe4c498,M.satin)
  }
}

export function terminals(g:Shop,stage:Stage){
  const rand=rng(7761)
  for(const [a,b] of [[-1850,-1060],[1100,1978]]){
    const x=(a+b)/2,w=b-a
    const surface=lane(g,x,237,w,130)
    g.use(surface,()=>{
      g.at([0,roadTop,0],0,()=>{
        for(const v of [174.321,202.456,226.623,250.79,274.96,299.13]){
          if(v<205&&a<0)g.box(a+118,.044,v,231,.085,.607,chalk,M.satin)
          else if(v<205)g.box(b-102,.044,v,201,.085,.607,chalk,M.satin)
          else{
            g.box(x,.052,v,w-44.18,.094,.657,chalk,M.satin)
            for(let j=0;j<Math.floor(w/53)-2;j++)g.box(a+58+j*53,.066,v-4.83,.563,.122,9.451,chalk)
          }
        }
        for(let j=0;j<3;j++){
          const z=213.96+24.181*j
          for(const u of [a+28,b-36,x+41,x-106])arrow(g,u,.066,z)
          g.sign(x+109,.126,z,7.042,9.641,String(j+1),{transfer:true,ink:'#f6eedb'},[-PI/2,PI/2,0])
        }
        for(const u of [x-274,x-103,x+95,x+314])stationLamp(g,stage,u,0,298.49,43.1)
        for(const u of [x-123,x+147])guard(g,u,300.39,244.61)
      })
    })
    for(let j=0;j<(a>0?5:19);j++){
      const z=213.76+j%4*24.13,X=a+47+Math.floor(j/4)*41.8+(j%3)*11.4
      car(g,X,z,Math.floor(rand(0,paints.length)))
      if(j===6||j===3)person(g,[X+6.15,roadTop,z+7.487],-.631,'phone')
    }
    const res=lane(g,a<0?a-77.45:b+72,302,a<0?155:144,260.1,roadTop-.021)
    g.use(res,()=>{
      g.at([a<0?a-77:b+72,roadTop,302],0,()=>{
        g.shape('dial',0,.423,0,78,.897,78,0xb5ad99,M.concrete)
        g.shape('dial',0,.981,0,73,.41,73,0x76864b,M.flock)
        for(let i=0;i<23;i++){
          const u=i*TAU/23
          g.box(Math.sin(u)*55.5,.083,Math.cos(u)*55.5,6.77,.104,.663,pale,M.satin,-u)
          g.shape('bead',Math.sin(u)*27,2.079,Math.cos(u)*27,9.431,5.782,8.735,tint(0x616a31,rand(.83,1.38)),M.hedge)
        }
        stationLamp(g,stage,0,0,0,54)
        for(const s of signs)flags(g,s*15,1.06,0,s<0)
        for(let i=-4;i<5;i++)g.box(i*5.82,.119,98,2.772,.167,8.91,pale)
      })
    })
  }
  for(let j=0;j<4;j++)car(g,-1743-j*29.782,185,11-j)
  car(g,1929,185,3)
  car(g,1958,186,10)
  boothStreet(g,stage,-1681,373.489)
  lane(g,-1886.43,373.489,177.44,117,roadTop-.056)
  lane(g,-1371,373.489,387,117,roadTop-.056)
  for(const s of signs){
    const x=s<0?-2000:2050
    for(let i=0;i<4;i++)car(g,x+47,354.22-40.463*i,i+4,PI/2)
  }
  g.kit('fr-gate',[1779,roadTop,257],[64,60,54],()=>{
    g.box(0,1,0,65,2,51,0xaaa69b,M.concrete)
    g.box(0,10.251,0,53,17.531,36,0xceccbd,M.stucco)
    g.box(0,19.59,0,59,2,39.46,0x696c68,M.zinc)
    g.box(0,19.42,19.55,59.51,3.334,.78,red,M.satin)
    g.sign(0,19.431,20.018,53.234,3.139,'W E S T E R L A N D',{ink:'#fff4ec',bg:'#b52e22'},0,1)
    for(const s of signs)windows(g,s*16,11.11,18,13,7.744,3,2,iron)
    doorway(g,0,2,18,9.98,13.43,iron)
    flags(g,-28,1,12,true)
    person(g,[6,2.071,22.14],0,'guard')
  })
}
