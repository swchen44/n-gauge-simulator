import {M,tint,type Shop} from '../../render/workshop.ts'
import {PI,rng,type V3} from '../../core/geometry.ts'
import type {Stage} from '../../render/stage.ts'
import {person} from '../01/figures.ts'
import {car} from '../01/vehicles.ts'
import {gable,lattice,door,post,lantern,depotHouse,rainPipe} from './architecture.ts'
import {railing,iron,timber,cream,benchSeat} from './veranda.ts'
import {stationPose} from './tracks.ts'
import type {Land} from './land.ts'

const floor=2.82,rust=0x864126,ink=0x242725,sides=[-1,1]
const signs=['#8d3021','#26534a','#342619','#c56628','#294653','#884429','#805337']
const paint=[0xb0977b,0xd3c6a6,0x8d8e7c,0xb5a690,0x8c9e95,0xa36548,0xcabca0,0x8c6c52]
const roof=[0x4d5b57,0x906044,0x394a48,0x617c79,0x465955,0x6a5041]

function scooter(g:Shop,p:V3,a:number,c:number){
  g.kit('scooter',p,[13.1,8.29,4.3],()=>{
    g.shadow(0,.12,0,16,6.72,.74)
    for(const s of sides){
      const x=s*4.36
      g.cyl(x,1.36,0,2.77,1.21,0x211f20,M.satin,[PI/2,0,0])
      g.cyl(x,1.36,0,1.72,1.37,0xc5b7a7,M.zinc,[PI/2,0,0])
      g.cyl(x,1.36,0,.69,1.54,iron,M.steel,[PI/2,0,0])
      g.beam([x,1.3,s*.78],[x-.5*s,3.25,s*.78],.27,0x89847a,M.steel)
      g.tube([3.02,5.87,s*1.63],[2.81,7.36,s*2.02],.107,iron,M.steel)
      g.oval(2.8,7.46,2.18*s,.33,.63,1,0xb8c2bd,M.steel)
    }
    g.box(.2,1.99,0,8.44,.63,3.12,ink,M.satin)
    g.oval(-3.18,3.59,0,6.53,2.71,3.88,c,M.coach)
    g.oval(-2.65,4.9,0,6.42,1.29,3.66,ink,M.satin)
    g.oval(3.44,4.36,0,1.92,4.72,3.58,c,M.coach,[0,0,.17])
    g.oval(4.43,2.96,0,3.66,.97,2.29,c,M.coach)
    g.tube([3.14,6.12,2.26],[3.14,6.12,-2.26],.42,ink,M.satin)
    g.cyl(4.11,5.48,0,1.35,.49,cream,M.crystal,[0,0,PI/2])
    g.box(-6.09,3.97,0,.44,.64,2.19,0xaa231e,M.satin)
    g.box(-6.24,3.2,0,.29,.96,1.89,0xe6ddc9,M.paint)
  },a)
}

function shop(g:Shop,stage:Stage,p:V3,a:number,w:number,levels:number,i:number,name:string,wood=false){
  const h=levels*19.5,col=wood?0x785034:paint[i%paint.length],c=wood?0x4e301c:i%3===1?0x545347:0x877561
  const sign=signs[i%signs.length],q=roof[(i*5+1)%roof.length]
  g.kit(wood?'timberhut':'townhouse',p,[w,h+12.76,47],()=>{
    g.box(0,-.36,1.28,w+1,2.54,49.8,0x978976,M.concrete)
    g.box(0,10,-5,w,19.94,31.5,col,wood?M.timberWall:M.stucco)
    g.box(0,h*.5+9.53,-.5,w,h-18.84,40.5,col,wood?M.timberWall:M.stucco)
    for(const s of sides){
      if(i%2||wood)lattice(g,s*w*.294,9.17,10.93,w*.31,9.73,c,4,2,i%3===0||s===1)
      else{
        g.box(s*w*.293,8.35,11,w*.365,14.87,.64,0x697472,M.zinc)
        for(let j=0;j<11;j++)g.box(s*w*.293,j*1.29+1.82,11.36,w*.361,.117,.24,iron,M.steel)
      }
      post(g,s*(w*.5-1.6),20.64,18.78,c,wood?1.41:1.92)
    }
    door(g,0,11,c,i%4>1)
    for(let j=1;j<levels;j++){
      const y=j*19.5
      for(const s of sides){
        lattice(g,s*w*.246,y+9.6,20,w*.39,9.94,c,3+i%2,2,i%3===0&&s===1)
        g.at([s*w*.5,y,-1],-s*PI/2,()=>lattice(g,0,9.53,.06,15.23,8.76,c,4,2))
      }
      if(j===1||wood){
        g.box(0,y+.67,22.13,w+.6,1.04,6.95,0x988675,M.concrete)
        railing(g,[-w/2,y+1.28,25.28],[w/2,y+1.28,25.28],5.22,wood?0x6a3a23:0x484c4b,6.49,!wood)
      }
      if(!wood&&i%2===0){
        g.box(-w*.273,y+3.36,21.88,5.61,3.9,3.72,0xe3dbc3,M.zinc)
        g.cyl(-w*.28,y+3.42,23.89,3.02,.43,0x656f6f,M.steel,[PI/2,0,0])
        for(let k=0;k<5;k++)g.box(-w*.28,y+3.42,24.18,.114,3.14,.08,0xc6b8a4,M.zinc,[0,0,PI*k/5])
      }
    }
    if(wood){
      gable(g,0,h+1,0,w+2.51,48.38,8.27,q,c,col)
      rainPipe(g,w/2-1.08,h+1.26,20.94,1)
    }else{
      g.box(0,h+.78,0,w+.66,1.73,43,0x837966,M.concrete)
      for(const s of sides)g.box(0,h+2.37,20.88*s,w+1.24,2.21,1.43,col,M.stucco)
      if(i%3!==1){
        const x=w*.27
        for(const s of sides)g.box(x+4.12*s,h+3.12,-7.72,.74,3.62,8.87,iron,M.steel)
        g.cyl(x,h+9.66,-7.72,10.54,10.22,0xb3b1a4,M.steel)
        for(let j=0;j<5;j++)g.cyl(x,h+5.43+j*2.13,-7.72,10.91,.6,0x92958e,M.steel)
        g.cyl(x,h+15,-7.72,5.1,.81,0xd9d1c2,M.zinc)
      }
      if(i%2)g.box(-w*.237,h+4.62,-6,w*.414,6.93,21.43,col,M.stucco)
      else gable(g,-w*.22,h+4.22,-2,w*.48,31,3.22,q,c,col,true)
    }
    g.box(0,17.8,21.4,w-.61,5.44,1.71,c,M.wood)
    g.sign(0,17.8,22.32,w-1.27,4.95,name,{size:68,bg:sign,ink:'#fff0c4',border:'#d4ae73'},0,1)
    if(i%2===0){
      g.box(-w*.5+2.7,27.8,26.76,1.31,15.2,5.42,iron,M.steel)
      for(const s of sides)g.sign(-w*.5+2.7+s*.699,27.81,26.76,5.01,14.66,name.slice(0,4),{size:60,bg:sign,ink:'#fff3ce',vertical:true},-s*PI/2,1)
    }
    if(wood||i%4===1){
      for(const s of sides)lantern(g,stage,s*(w*.395),11.52,20.33,i%2?'茶':'福')
    }else{
      for(let j=0;j<10;j++){
        const width=(w-4)/10
        g.box((j-4.5)*width,13.42,21.86,width+.04,.41,8.26,j%2?0xe1d6ab:i%4===2?0x34574c:0x953c23,M.satin,[.297,0,0])
      }
    }
    g.box(0,15,15,17.6,.46,.77,cream,M.lamp)
    stage.light(g.world(0,12,16),29.63)
  },a)
}
function street(g:Shop,stage:Stage,x:number,z:number,w:number,d:number,y=floor,a=0,quiet=false){
  g.kit('road',[x,y,z],[w,1.7,d],()=>{
    g.box(0,-.83,0,w,1.86,d,quiet?0x81776d:0x5a5954,quiet?M.walk:M.asphalt)
    for(const k of sides){
      g.box(0,.47,(d/2-3)*k,w,1.22,6,0xb3a490,M.concrete)
      if(!quiet)g.box(0,.154,(d/2-6.89)*k,w,.094,.53,0xece7ce,M.paint)
    }
    if(!quiet)for(let i=-w/2+10;i<w/2-8;i+=23)g.box(i,.164,0,11.9,.12,.63,0xd9bb56,M.paint)
    const lamps=Math.max(1,Math.ceil(w/139))
    for(let i=0;i<lamps;i++){
      const x=w*((i+.32)/lamps-.5),z=d/2-2.48
      g.cyl(x,12.81,z,.72,25.62,0x514c42,M.steel)
      g.cyl(x,2.35,z,1.29,4.7,0x817a6a,M.concrete)
      g.beam([x,22.92,z],[x,26.48,z-6.12],.48,iron,M.steel)
      g.box(x,26.47,z-7.37,1.76,.73,4.58,iron,M.steel)
      g.box(x,26.05,z-7.37,1.58,.29,4.45,0xffeba4,M.streetLight)
      stage.light(g.world(x,24,z-7.37),42.14)
    }
  },a,w*d*1.07e-6)
}

function chiayi(g:Shop,stage:Stage){
  const c=0xe6d4a7,green=0x4c6358,concrete=0x99917f
  g.kit('chiayi-hall',[-1638,floor,628],[272,64,63],()=>{
    g.box(0,18.24,0,264,36.48,51.6,c,M.stucco)
    g.box(0,1.02,0,269,2.13,57.61,concrete,M.concrete)
    for(const s of sides){
      g.at([89*s,0,0],0,()=>{
        gable(g,0,35.21,0,93,56,8.95,0x53615b,0x6b6346,c)
        for(let i=-2;i<=2;i++){
          lattice(g,16*i,14.33,25.92,12.79,19.76,green,4,5,i%2===1)
          lattice(g,16*i,29.8,25.92,10.17,4.46,green,3,1)
        }
        g.box(0,33.76,26.52,89,1.47,1.38,cream,M.plaster)
        g.box(0,2.89,26.69,89,3.93,1.38,0xa87552,M.ashlar)
        rainPipe(g,s*41,34.64,26.14,s,2.09)
        for(const k of sides)post(g,k*43,35.4,26,c,2.36)
      })
    }
    g.box(0,24,0,87,48,56,0xdec694,M.stucco)
    for(const z of [-28,28]){
      for(let i=-2;i<=2;i++)lattice(g,i*16,30,z,11,16.26,green,3,4,i===1)
      g.box(0,41,z,91,1.26,2,cream,M.plaster)
      for(const s of sides){
        g.box(32*s,24,z,5.24,48,4.17,cream,M.plaster)
        g.box(32*s,48,z,6.29,1.75,5.74,c,M.ashlar)
      }
    }
    g.box(0,48,0,91,3.11,59,c,M.plaster)
    g.box(0,52,22,58,9.9,14,c,M.plaster)
    g.box(0,57.18,22,61,1.52,17,cream,M.plaster)
    g.sign(0,51.34,29.25,50,8.39,'嘉　義　車　站',{bg:'#dfc493',ink:'#2f453a',size:93})
    for(const x of [-17,0,17])door(g,x,28,green,true,14.23,17.86)
    g.box(0,20,34,96.8,2.1,17.41,0x86775d,M.concrete)
    g.sign(0,18.98,42.84,44,4.98,'CHIAYI  STATION',{bg:'#245041',ink:'#f4eed4',size:53},0,1)
    for(const s of sides)post(g,s*37,19.9,38,c,2.81)
    stage.light(g.world(0,15,37),39.81)
  })
  street(g,stage,-1652,702,595,51)
  for(const x of [-1718,-1423,-1867])car(g,[x,floor+.16,692],0,x===-1718?0xd5a32f:0xa7aaa6)
  for(let i=0;i<4;i++)scooter(g,[-1567+i*6.52,floor+1.11,679],PI*.41,i%2?0x952926:0xece4c8)
  for(const x of [-1747,-1641,-1524,-1478,-1361])person(g,[x,floor+1.12,679],.33,'walk')
  shop(g,stage,[-1871,floor,640],0,61,3,3,'嘉義旅社')
  shop(g,stage,[-1403,floor,640],0,64,2,0,'火雞肉飯')
  shop(g,stage,[-1473,floor,642],0,58,2,5,'山城茶行',true)
}
function timberYard(g:Shop,stage:Stage){
  const r=rng(8234)
  g.kit('sawmill',[-1210,floor,643],[217,40,87],()=>{
    g.box(0,-.42,0,220,1.21,89.6,0x90826c,M.grit)
    gable(g,-47,27,0,117,73,11.21,0x6c7774,0x483321,0x7d4829,true)
    for(let x=-98;x<=5;x+=17){
      for(const z of [-29,29]){
        post(g,x,27.44,z,0x74432c,2.31)
        g.beam([x,20.24,z],[x,26.41,z*.66],1.38,timber,M.wood)
      }
      g.box(x,26.19,0,1.77,2.02,62,0x4a2b18,M.wood)
      g.box(x,24.83,0,1.17,.89,14.6,cream,M.lamp)
      if(x%2)stage.light(g.world(x,22,0),41)
    }
    g.box(-47,13,-29,107,26,1.42,0x855333,M.timberWall)
    for(const x of [-80,-52,-21])lattice(g,x,15,-28.51,21,11,0x4b3828,4,3)
    g.sign(-48,24.34,30.45,51.22,5.02,'北 門　製 材 所',{bg:'#544330',ink:'#f4e5b9',size:64})
    for(const [x,z]of [[-64,9],[-64,-13],[33,-11],[66,12],[70,-24]]){
      for(let i=0;i<5;i++)for(let j=0;j<5-i;j++){
        const mid=x+r(-2,3),b=z+3.49*(j-2+i*.5),rad=r(2.89,3.67),y=2.08+3.19*i
        const len=r(31,43.73)
        g.tube([mid-len*.5,y,b],[mid+len*.5,y,b],rad,tint(0x64432f,r(.82,1.14)),M.wood)
        for(const s of sides)g.cyl(mid+s*len*.5,y,b,rad*.89,.14,0xd3aa78,M.wood,[0,0,PI/2])
      }
    }
    g.cyl(-93,21,-36,7.31,42,0x8a513a,M.ashlar)
    g.cyl(-93,42.06,-36,8,.94,0x65422e,M.ashlar)
  })
  g.at([-1013,floor,642],0,()=>{
    g.kit('timberhut',[0,0,0],[103,33,47],()=>{
      g.box(0,.48,0,105,.98,51.32,0x908570,M.concrete)
      depotHouse(g,stage,'北 門 驛','BEIMEN',98.17,42.5,0x795039,0x4b331f)
    })
  })
  // Two stationary skeleton cars give the yard a use. Each log is held
  // between steel stanchions and banded at the bolsters.
  for(let i=0;i<2;i++)g.kit('log-car',[-1233+i*64.8,10,707],[63,20,16.6],()=>{
    g.box(0,5.34,0,62.4,2.41,14.62,0x573b30,M.wood)
    for(const s of sides){
      for(const x of [-24,-16,16,24]){
        g.cyl(x,2.3,s*3.95,4.74,1.11,0x282626,M.steel,[PI/2,0,0])
        g.cyl(x,2.3,s*5.6,1.84,2.2,iron,M.zinc,[PI/2,0,0])
      }
      for(const x of [-20,20]){
        g.box(x,2.92,5.91*s,14.33,2.53,.96,0x44322a,M.steel)
        g.box(x,10.96,s*7.46,.88,12.38,1.22,iron,M.rust)
      }
    }
    for(let j=0;j<3;j++)for(let k=0;k<3-j;k++){
      const y=8.7+j*3.73,z=4.29*(k-1+j/2)
      g.tube([-30,y,z],[30,y,z],4.19,tint(0x805634,r(.8,1.24)),M.wood)
      for(const s of sides)g.cyl(s*30,y,z,4.01,.12,0xd6b579,M.wood,[0,0,PI/2])
    }
  })
}
function crossingStreet(g:Shop,stage:Stage){
  for(const s of sides){
    const len=s===1?85:126,z=815+s*(82+len/2)
    street(g,stage,-894,z,len,44,3.19,PI/2)
    g.kit('road',[-894,3.29,815+66*s],[44,7,34],()=>{
      const surface=(x:number):V3=>[x,6.36,-15.2*s],foot=(x:number):V3=>[x,0,16.16*s]
      g.face([surface(-22*s),foot(-22*s),foot(22*s),surface(22*s)],0x5a5954,M.asphalt)
      for(const k of sides){
        const X=22*k
        g.face([surface(X),foot(X),[X,-1,16.16*s],[X,-1,-15.2*s]],0x8c877c,M.concrete)
        g.box(15.11*k,3.25,.48*s,.51,.081,32,0xd5d0bc,M.concrete,[s*.2,0,0])
        g.box(19.02*k,3.59,.48*s,5.95,1.26,32,0xb2a58e,M.concrete,[s*.2,0,0])
      }
      g.box(0,3.27,.48*s,.64,.1,18,0xe8c85a,M.paint,[s*.2,0,0])
    },0,.00143)
    car(g,[-894-9.66*s,3.41,815+s*107],s>0?-PI/2:PI/2,s>0?0xf3ead9:0x5b626e)
    scooter(g,[-894-14.36*s,3.41,815+s*89.59],s>0?-PI/2:PI/2,s>0?0xc43324:0x323739)
    person(g,[-894+18.72*s,4.37,815+s*121],s>0?3:.08,'walk')
  }
  const names=['林鐵食堂','鳳梨酥','阿里山茶','米行','木工所']
  for(let i=0;i<names.length;i++)shop(g,stage,[-828+i*56.5,floor,631],0,54.2,2+i%2,3+i,names[i],i===2)
  street(g,stage,-703,681,331,41.63)
  car(g,[-664,floor+.2,687.32],PI,0x363d45)
  for(let i=0;i<6;i++)scooter(g,[-822+i*18.72,floor+1.19,663],.822,i%2?0x704231:0x9ba6a8)
  for(const x of [-853,-936]){
    g.kit('utility',[x,floor,919],[12,62,196],()=>{
      for(const z of [-196,0]){
        g.cyl(0,30,z,1.72,60,0x958e7c,M.concrete)
        for(let i=0;i<7;i++)g.cyl(0,2.15+i*1.53,z,2.05,1.54,i%2?0x31251e:0xf4ba38,M.satin)
        for(const y of [50,57])g.box(0,y,z,14.36,1.19,1.17,0x624f3c,M.wood)
      }
      for(const u of [-5,0,5])for(let i=0;i<12;i++){
        const at=(t:number):V3=>[u,57.53-4.25*Math.sin(t*PI),-196*t]
        g.tube(at(i/12),at((i+1)/12),.19,0x292824,M.cable)
      }
    })
  }
}

function oldStreet(g:Shop,stage:Stage){
  const {y}=stationPose('fenqihu'),h=y-7.1
  const names=['老茶行','奮起湖餅','山葵店','鐵路便當','愛玉冰','百年老街','山產行','檜木工房']
  for(let i=0;i<names.length;i++){
    const x=-900+i*57.6
    shop(g,stage,[x,h,221+(i%2)*1.72],0,53.29,i%3===2?3:2,i+1,names[i],i%3!==1)
    if(i%2===0)person(g,[x+16,h+1.19,251],i%3,'walk')
  }
  street(g,stage,-699,264.4,448,37.11,h,0,true)
  for(const x of [-832,-757,-593,-512]){
    g.kit('town-steps',[x,h,284.92],[29,15,21.14],()=>{
      for(let i=0;i<10;i++){
        const u=.62+1.21*i
        g.box(0,u*.5,-18.27+i*2,24.29,u,2.06,0x9c9380,M.concrete)
        g.box(0,u+.032,-18.89+i*2,24.48,.146,.53,0x716754,M.zinc)
      }
      for(const s of sides)railing(g,[s*12,1,-19],[s*12,12,1],6.25,iron,7.4,true)
    })
  }
  for(let i=0;i<4;i++)scooter(g,[-788+i*6.3,h+1.12,248.36],1.06,i%2?0x39404f:0x96321d)
  for(const [x,z] of [[-718,261],[-672,256],[-578,262],[-513,253]])person(g,[x,h+.21,z],PI/2,'bag')
  // Sloping roofs in a second lane rise directly from the hillside.
  for(let i=0;i<6;i++){
    const x=-920+i*79.5,z=150+(i%3)*6.16
    const floor=h+46+11*Math.sin((x+885)*.019)
    g.kit('timberhut',[x,floor,z],[57,41,40],()=>{
      g.box(0,-23.6,0,56,48,39,0x77695b,M.ashlar)
      depotHouse(g,stage,'','',55,38,i%2?0xaf9877:0x815236,0x69472b,roof[i])
    })
  }
}
export function town(g:Shop,stage:Stage){
  chiayi(g,stage)
  timberYard(g,stage)
  crossingStreet(g,stage)
  oldStreet(g,stage)
}
