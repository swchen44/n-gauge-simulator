import { Shop,M,tint } from '../../render/workshop.ts'
import type { Stage } from '../../render/stage.ts'
import { PI,rng,type V3 } from '../../core/geometry.ts'
import { edges,parkLots } from './outskirts.ts'
import { upperStreet } from './hillstreet.ts'
import { sides } from './joinery.ts'
import { car,person,vending,cycle,bench } from './life.ts'
import { kanban } from './kanban.ts'
import { merchant,corner } from './buildings.ts'
import { Nursery } from './planting.ts'

const asphalt=0x817f76,pavers=0xb2a995,paint=0xe9e5d5
export function utilityPole(g:Shop,p:V3,last?:V3,poster=true) {
  g.kit('23-215',p,[17,62,14],()=>{
    const c=0x746f64
    g.shape('pipe',0,29,0,1.77,60,1.77,c,M.concrete)
    for(const h of [55,49.52,45,30.62]){
      g.box(0,h,0,.66,.68,12.63,0x5a554d,M.zinc)
      g.box(0,h,0,2.53,1.06,2.04,0x4c4941,M.zinc)
      for(const s of sides) {
        g.cyl(0,h+.78,s*5.41,1.23,1.47,0xcac0ab)
        g.beam([0,h-3,0],[0,h,4*s],.36,0x48453d,M.zinc)
      }
    }
    if(p[0]%2===0)for(const s of sides){
      g.cyl(1.2,39,s*2.69,4.37,6.69,0x76766d,M.zinc)
      g.cyl(1.2,42.36,s*2.69,4.66,.52,0x46423d,M.zinc)
      g.tube([1,42.6,s*2.66],[0,45,s*5.28],.25,0x24201c)
    }
    for(let k=0;k<6;k++)g.cyl(0,3.09+k*1.59,0,1.89,1.48,k%2?0xca9325:0x312819)
    if(poster)g.sign(0,15.33,.97,1.96,8.41,'水瀬医院',{bg:'#295464',ink:'#ffebc7'})
  })
  if(last){
    const [x,y,z]=p,[u,v,w]=last, len=Math.hypot(x-u,y-v,z-w)
    const wire=g.catalog.add('wire',p,[len,21,12],len*5/1000)
    g.use(wire,()=>{
      for(const [h,k] of [[56.36,5.31],[56.36,-5.31],[50.62,5.31],[46.18,-5.31],[31.73,5.31]]){
        const anchor=(t:number):V3=>[x+(u-x)*t,y+h+(v-y)*t-14.81*t*(1-t),z+(w-z)*t+k]
        for(let i=0;i<8;i++)g.tube(anchor(i/8),anchor((i+1)/8),h===31.73?.31:.14,0x393731,M.cable)
      }
    })
  }
}
function busStop(g:Shop,x:number,y:number,z:number,taxi=false) {
  g.kit('23-216',[x,y,z],[5,16,3.89],()=>{
    g.cyl(0,.57,0,3.24,1.04,0x575751,M.concrete)
    g.cyl(0,7.83,0,.58,15.38,0x5a544a,M.zinc)
    g.cyl(0,14,0,5.63,.81,0x9e2826,M.paint,[PI/2,0,0])
    g.cyl(0,14,.43,5.05,.34,0xf8e9c9,M.paint,[PI/2,0,0])
    g.sign(0,14,.67,4.58,1.97,taxi?'タクシー':'のりば',{ink:'#fff4d1',bg:taxi?'#1a564a':'#ba3321',size:49})
    g.box(0,8.6,.2,4.82,5.92,.46,0xf0e3c8)
    for(let j=0;j<7;j++)g.box(0,6.39+j*.55,.475,4.16,.131,.11,0x53483d)
    g.sign(0,10.69,.51,4.52,1.18,'水瀬川駅',{bg:'#efead4',ink:'#191d1c',size:48})
  },0,1,taxi?['計程車招呼站','Taxi rank']:['公車站牌','Bus stop']).variant=taxi?'taxi':'bus'
}
function curb(g:Shop,x:number,y:number,z:number,w:number){
  const n=Math.ceil(w/7.34)
  for(let i=0;i<n;i++)g.box(x-w*.5+(i+.5)*w/n,y,z,w/n-.13,1.12,1.73,tint(pavers,.92+.09*Math.sin(i*263)),M.concrete)
}
function zebra(g:Shop,x:number,y:number,z:number,w:number,d:number) {
  for(let j=-d*.5+2;j<d*.5;j+=4.35)g.box(x,y+.059,z+j,w,.095,2.49,paint,M.asphalt)
}
function roadLight(g:Shop,stage:Stage,x:number,y:number,z:number,s:number){
  g.kit('23-215',[x,y,z],[3,33,8],()=>{
    g.cyl(0,14,0,.77,28,0x615e55,M.zinc)
    g.cyl(0,2.69,0,1.73,5.31,0x766d58,M.zinc)
    g.tube([0,28,0],[0,31,4.17*s],.73,0x6d6c60,M.zinc)
    g.box(0,31,5.61*s,2.34,.86,5.61,0x716d62,M.zinc)
    g.box(0,30.36,5.61*s,1.78,.61,4.13,0xffebbb,M.lamp)
    stage.light(g.world(0,30.02,5.61*s),72)
  },0,1,['同盒街燈，併入電柱包數','Street light from the utility pole set']).variant='lamp'
}
function streets(g:Shop,stage:Stage,n:Nursery){
  const r=rng(3110)
  g.kit('road',[0,0,0],[2200,10,197],()=>{
    g.box(-51.5,-3.23,760,2047,10.47,166,asphalt,M.asphalt)
    g.box(0,-3.32,857.3,1200,10.64,89,0x918c80,M.asphalt)
    for(const s of sides){
      g.box(s*346,-2.7,872,564,11.42,60,0x89826f,M.asphalt)
      curb(g,s*350,2.71,843,554)
      for(let i=0;i<12;i++){
        const x=s*(77+17.82*i)
        g.box(x,3.06,871,.56,.11,31.7,paint)
      }
      g.box(s*174,3.04,887,195,.1,.77,paint)
    }
    // Footpaths at the two commercial blocks and a sloping lane between.
    for(const [x,w] of [[-460.5,1137],[569,806]]) {
      g.box(x,-2.32,711.83,w,11.38,102.3,pavers,M.concrete)
      curb(g,x,3.11,763.51,w)
      g.box(x,2.072,766.24,w,.1,.89,paint)
    }
    g.box(-29,2.05,808.62,2002,.081,.9,paint)
    for(let x=-1020;x<967;x+=28.4){
      if(Math.abs(x-135)>47)g.box(x,2.094,787.5,12.45,.117,.82,paint)
      if(r()<.51) {
        g.box(x,2.15,764.81,4.2,.11,1.82,0x434640,M.steel)
        for(let j=0;j<7;j++)g.box(x-1.66+j*.54,2.25,764.81,.18,.09,1.76,0x8d8f86,M.zinc)
      }
    }
    for(const x of [99,174,-298,-1008])zebra(g,x,2.01,787,13,43.18)
    for(const x of [87,187,-311,-995])g.box(x,2.09,798,1.39,.11,17.71,paint)
    for(const x of [-717,-253,277,796]){
      g.box(x,2.11,798,5.52,.15,5.52,0x565751,M.steel)
      g.cyl(x,2.27,798,4.41,.19,0x797a72,M.zinc)
    }
    for(const s of sides){
      g.box(137+s*25,2.632,755.51,8.15,1.46,15.04,pavers,M.concrete)
      g.cyl(137+s*23.45,4.96,749.69,.944,4.85,0x7f795e,M.zinc)
    }
    for(let i=0;i<7;i++)g.box(119+i*6.07,2.13,757.3,3.33,.18,11.87,paint)
  },0,.83)
  edges(g,n)
  upperStreet(stage,g,n)
  for(let j=0;j<17;j++){
    const x=j===9?168:j===7?-40.3:-800+j*104
    roadLight(g,stage,x,3.36,760.41,1)
    if(j%2===0)n.garden(x+15,3.41,760.13,13.93,4.1,true,2)
  }
  let prev:V3|undefined
  for(let i=0;i<14;i++){
    const p:V3=[i===5?-210+3.46:i===6?-107.56:-1008+153*i,3.36,(i===5||i===6?759.8:754.3)+r(-1,1)]
    utilityPole(g,p,prev)
    prev=p
  }
}
export function buildStreet(stage:Stage,g:Shop,n:Nursery) {
  const r=rng(393)
  streets(g,stage,n)
  parkLots(g,n)
  corner(g,stage,n,75,3.37,708.2,true)
  corner(g,stage,n,199,3.37,708.2,false)
  for(const [x,k] of [[7,0],[-65,1],[-129,2],[-235,3],[-302,6],[268,5],[341,7],[406,8],[521,4],[-375,11],[-449,8],[-524,9],[696,3]]) {
    const z=r(711.7,718.8)
    if(x===-129)kanban(g,stage,n,x,3.37,716,'cafe')
    else if(x===-235)kanban(g,stage,n,x,3.37,716,'hobby')
    else if(x===406)kanban(g,stage,n,x,3.37,706,'camera')
    else if(x===521)kanban(g,stage,n,x,3.37,704,'post')
    else merchant(g,stage,n,x,3.37,z,k)
  }
  for(const x of [-722,-566,-195,-166,467,649]){
    const alley=x===-566||x===-166||x===649
    n.tree(x,3.34,x===-166?713:r(699,727),alley?r(29,56):r(45,74),false,true,undefined,alley?14:32)
    for(let j=0;j<5;j++)n.bush(x+r(-9,9),3.41,737+r(-7,7),r(7,13),r(4,11))
  }
  for(const x of [-451,-319,-184,285,324,474,603,888,-642]){
    n.tree(x,2.06,827.6,r(42,68),false,true)
    n.garden(x+11,2.03,823,14.41,5.5,true)
  }
  for(const x of [-493,-338,-224,169,227,390,488]){
    n.tree(x,3.11,887,r(36,61),false,true)
  }
  person(g,[101,3.39,757],-.6,'travel',0xd79a35,['和菓子店轉角，正在等公車','Waiting at the corner by the sweet shop'])
  busStop(g,95.3,3.37,758)
  busStop(g,-142,2.01,813)
  busStop(g,54,2.01,827,true)
  vending(g,-190,3.35,737.92,true,'L')
  vending(g,-181,3.35,737.92,false,'M')
  vending(g,435,3.35,744.34,false,'S')
  for(const [x,w] of [[-72,14],[-55,14],[45,12]])g.kit('bench',[x,2.07,825],[w,5,3],()=>bench(g,0,0,0,PI,w)).variant=String(w)
  g.kit('bike',[-110,2.05,833.43],[35,12,5],()=>{
    g.box(0,.64,0,35,1.22,5,0x7f7d73,M.zinc)
    g.box(0,4.21,0,35,1.47,2,0x275852)
    for(let i=0;i<6;i++)g.box((i-2.5)*5.58,3.03,0,1.3,6.02,2.11,0x65736d,M.zinc)
    g.box(-16.33,6.11,0,2.31,12,1.47,0x235550)
    g.sign(-5,10.27,.87,22.31,3.53,'貸 自 転 車',{bg:'#235550',ink:'#efd8ab'})
  },0,0,['隨附停車架','Rack included'])
  for(let i=0;i<6;i++)cycle(g,[-110+(i-2.5)*5.58,2.05,824.4],PI*.48,[0x8d2c24,0x577a76,0x9a9279][i%3])
  for(const [x,z,d] of [[62,817,PI-.06],[98,818,PI+.13]])car(g,[x,2.01,z],d,x<80?0xfff4ce:0x234036,true)
  car(g,[-100,2.006,797.61],PI,0xe7dec3,false,true)
  for(const [x,d] of [[334,PI],[-389,0],[-614,PI],[559,0],[-861,0]])car(g,[x,2.006,d?798.1:776.6],d,d?0xefe9dd:0x443a35)
  for(const x of [-267,-253,-195,97,132,151,258])car(g,[x,3.017,872.61],PI/2,x<0?0x244135:0x262d30)
  // Give each party a purpose. Space the queue at the kerb so a suitcase
  // cannot overlap a bicycle, a bench or an adjacent passenger.
  for(const [x,z,a,act] of [
    [-143,756,1.37,'walk'],[-135,755,1.18,'child'],[-116,751,-1.86,'ticket'],
    [-104,757,.87,'walk'],[-79,751,-2.21,'phone'],[-46,756,1.47,'bag'],
    [-27,757,-1.3,'walk'],[-1,748.9,-2.76,'wait'],[18,757,-1.16,'walk'],
    [37,752,1.13,'wait'],[53,756,-1.41,'child'],[59,754,-.84,'bag'],[85,757,.52,'phone'],
    [178,757,.4,'wait'],[194,754,-1.29,'walk'],[271,753,-.64,'walk'],
    [299,754,1.45,'wait'],[-265,756,-.29,'travel'],[-275,757,1.41,'walk'],
    [-325,756,-1.19,'walk'],[-365,757,-2.24,'ticket'],[390,756,1.53,'walk']
  ] as const)person(g,[x,3.398,z],a,act)
  for(const [x,z,a,act] of [
    [-130,811,3.34,'wait'],[-135,815,2.45,'bag'],[-77,812,2.37,'travel'],[-68,814,3.03,'ticket'],
    [-64,818,1.921,'child'],[-56,815,1.489,'walk'],[-71,825.23,PI,'sit'],[-54,825,PI,'read'],
    [36,816,2.28,'bag'],[45,825,PI,'sit'],[119,819,.77,'phone'],[123,830,1.29,'walk']
  ] as const)person(g,[x,2.031,z],a,act)

}
