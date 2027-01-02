import * as T from 'three'
import {PI,rng} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {a,b,gateX,front,mae} from './tracks.ts'
import {S as sides,H,teak as oak,brass,blue,green as ink,red,iron,cream,navy,brown,roof,
  flag,slats,lantern,visitor,thai,signboard,garland} from './craft.ts'

function bench(g:Shop,x:number,z:number){
  for(const k of sides)for(const s of sides)g.box(x+k*6,1.41,z+1.3*s,.71,3.1,.7,ink,M.zinc)
  for(const k of [-1,0,1]){
    g.box(x,3.14,z+k*1.33,16,1,1.25,oak,M.wood)
    g.box(x,5.63+k*.96,z-1.9,16,.86,.86,oak,M.wood)
  }
  for(const k of sides)g.box(x+k*6.1,5,z-2,.58,4.72,.74,ink,M.steel)
}
function stationSign(g:Shop,x:number,z:number,name:string,latin:string){
  for(const k of sides){
    g.box(x+k*22,10.1,z,1.31,20.2,1.54,0x634837,M.wood)
    g.box(x+k*22,20.41,z,1.72,.85,1.97,0x96382b,M.coach)
    g.box(x+k*22,.86,z,2.24,1.72,2.24,0x9c9384,M.concrete)
  }
  g.box(x,13.67,z,48.37,12.86,1.38,cream,M.wood)
  g.box(x,20.41,z,51.17,.96,2.81,red,M.coach)
  for(const k of sides)g.at([x,13.67,z],k<0?PI:0,()=>{
    g.sign(0,0,.71,47.21,12.17,name,{secondary:latin,bg:'#fff7dc',ink:'#1c201b',border:'#212e29',size:105,font:thai,weight:800})
  })
}
function ticketOffice(g:Shop,title:string,latin:string,c:number,wide:boolean){
  const w=wide?141:109
  g.box(0,10.89,-12.61,w,21.78,25.25,c,M.timberWall)
  g.box(0,1.83,-12.61,w+.19,3.72,25.53,brown,M.wood)
  for(let j=-5;j<=5;j++)g.box(j*w/11,11.14,.19,.83,21.74,.74,oak,M.wood)
  g.box(0,9.62,.51,24.66,10.06,.83,iron,M.dark)
  g.box(0,10.46,.99,23.52,7.42,.25,0x52675f,M.window)
  g.box(0,6.11,1.67,26.51,.82,3.64,oak,M.wood)
  for(const j of [-1,0,1])g.box(8.14*j,10.3,1.33,.58,7.51,.49,cream,M.wood)
  for(const k of sides){
    slats(g,k*22.35,11.59,.85,12.33,11.34,ink)
    g.box(k*36.17,8.57,.76,10.12,17.11,1.06,oak,M.wood)
    g.box(k*36.17,11.91,1.34,8.09,7.43,.32,0x3e5450,M.window)
    g.cyl(k*39.72,7.26,1.77,.57,.61,brass,M.steel,[H,0,0])
    if(wide){
      slats(g,k*52.37,11.81,.87,12.34,11.53,ink)
      lantern(g,k*44.71,17.22,3.61,red,1.06)
    }
    g.box(k*w*.5,10.88,-12.84,1.11,21.74,24.76,oak,M.wood)
    g.at([k*(w*.5+.83),11.75,-12.84],-k*H,()=>slats(g,0,0,0,12.21,11.31,ink))
  }
  signboard(g,0,17.62,1.41,31.24,4.31,'จำหน่ายตั๋ว','#144934')
  roof(g,0,21.58,-12.61,w+8.17,34.34,11.39,0x9b412f,oak,0,true)
  g.box(0,27.77,-5.89,48.47,12.65,29.78,0xe0c593,M.timberWall)
  roof(g,0,33.47,-5.38,36.61,53.32,12.83,red,ink,H,true)
  g.box(0,29.12,9.34,49.66,10.31,.94,ink,M.coach)
  g.sign(0,29.14,9.83,48.82,9.62,title,{secondary:latin,bg:'#154937',ink:'#fff0c4',weight:800,size:109,font:thai,border:'#f1ca75'},0,1)
  g.cyl(0,38.2,13.29,6.73,.88,brown,M.satin,[H,0,0])
  g.cyl(0,38.2,13.84,5.84,.29,0xffedba,M.clock,[H,0,0])
  flag(g,0,54.7,-2.11,1.54,-.48)
}
export const stops=[
  {p:a.path.at(mae),name:'แม่กลอง',latin:'MAE KLONG',length:510,angle:0,code:'MK'},
  {p:a.path.at(a.pier),name:'บ้านแหลม',latin:'BAN LAEM',length:486,angle:H,code:'BL'},
  {p:b.path.at(b.pier),name:'มหาชัย',latin:'MAHA CHAI',length:486,angle:-H,code:'MC'},
  {p:b.path.at(b.run/2),name:'วงเวียนใหญ่',latin:'WONGWIAN YAI',length:510,angle:0,code:'WY'}
]
// All four platforms use the same side of the local X axis. At the two
// landings this places the exit on the river side, without crossing tracks.
function platform(stage:Stage,g:Shop,stop:typeof stops[number],i:number){
  const {name,latin,angle,code,p,length:w}=stop
  const pier=i===1||i===2
  const rnd=rng(3815+i),colour=[0xe0c58f,0xacc3b2,0xf1cf8b,0xdb9a6b][i]
  const mark=g.catalog.add('mk-station',[p.x+Math.sin(angle)*31,3.65,p.z-Math.cos(angle)*31],[w,50,67],1,angle,
    [name+' · '+latin,latin],'MK-'+code)
  g.use(mark,()=>g.at([p.x,3.65,p.z],angle,()=>{
    const line=11.88
    g.box(0,-5.68,-line-16.32,w,11.36,32.64,0x8e806b,M.platformWall)
    g.box(0,-1.03,-line-16.32,w+.37,2.04,32.74,0xc5b598,M.platform)
    g.box(0,-.86,-line,w+.35,1.24,.33,cream,M.paint)
    for(let j=0;j<w-1;j+=10.2)g.box(-w/2+5+j,-.91,-line+.19,5.1,.86,.14,red,M.satin)
    g.box(0,.047,-line-2.57,w,.152,1.48,0xf8d243,M.tactile)
    for(const k of sides){
      stationSign(g,k*(w*.5-38),-30.11,name,latin)
      bench(g,k*163,-30.44)
      visitor(g,[k*160,.11,-30.03],0,'sit',i%2?red:navy)
      for(const x of [108,197]){
        const u=x*k
        g.cyl(u,12.41,-38,.88,24.82,ink,M.zinc)
        g.tube([u,24.16,-38],[u,28.26,-31.79],.81,ink,M.zinc)
        g.shape('cone',u,27.61,-31.88,4.07,1.51,4.07,ink,M.satin)
        g.oval(u,26.71,-31.88,2.32,1.67,2.32,0xffda92,M.lamp)
        stage.light(g.world(u,25.53,-31.74),56)
      }
    }
    const cx=pier?-87:0
    g.box(cx,-5.83,-53.31,160,11.58,32.84,0xa99377,M.ashlar)
    g.at([cx,0,-38.21],0,()=>ticketOffice(g,name,latin,colour,!pier))
    // Shallow canopies let a cab see beneath the eaves and a passing train
    // clear its handrails. Cast brackets hold up the corrugated roof.
    for(let j=-6;j<=6;j++){
      const x=j*22
      for(const z of [-18.87,-36.44]){
        g.box(x,10.46,z,1.28,20.92,1.26,ink,M.wood)
        g.box(x,2.34,z,1.74,4.68,1.78,brown,M.wood)
        for(const k of sides)g.beam([x,16.19,z],[x+4.26*k,20.87,z],.71,oak,M.wood)
      }
      g.box(x,20.43,-27.86,1.35,1.07,23.11,oak,M.wood)
      if(j%2===0){
        g.box(x+5.71,19.71,-22.46,9.08,.75,1.31,iron,M.zinc)
        g.box(x+5.71,19.18,-22.46,8.47,.58,.83,0xffe8b1,M.lamp)
        stage.light(g.world(x+5.71,18.2,-22.46),46)
        garland(g,[x,16.42,-18.11],.84)
      }
    }
    roof(g,0,21.31,-27.26,287,29.56,3.11,i%2?0x52685e:0x963c2c,cream,0,true)
    for(let j=-2;j<=2;j++){
      const x=j*50+9
      g.sign(x,17.49,-16.43,25,4.47,name,{bg:'#f9eecb',ink:'#292317',border:'#32231a',font:thai,size:65})
      for(const k of sides)g.tube([x+k*8,19.46,-16.92],[x+k*8,21.76,-16.92],.16,iron,M.zinc)
    }
    // Open passage beside the ticket office leads directly to the river.
    for(let j=0;j<10;j++)g.box(pier?2:106,-.51-j*.54,-45.84-j*2.24,20.44,1.06,2.26,0xc2b196,M.concrete)
    for(let j=0;j<23;j++){
      const x=-208+18.51*j+rnd(-4,4)
      visitor(g,[x,.086,rnd(-29,-20.69)],rnd(-1.13,1.13),(['bag','phone','wait','walk','camera','travel','ticket'] as const)[(i+j)%7])
      if(j%3===0)g.box(x+3.47,1.76,-27.52,2.39,3.52,1.81,j%2?blue:brown,M.satin)
    }
    visitor(g,[101.71,.06,-18.49],-.45,'guard')
  }))
}

function crossing(stage:Stage,g:Shop,updates:Update[]){
  const part=g.catalog.add('mk-cross',[gateX,-.22,front],[83,23,79],1,0,undefined,'MK-X')
  g.use(part,()=>g.at([gateX,0,front],0,()=>{
    for(const k of sides){
      g.box(0,-4.1,k*23.91,81.8,7.53,36.03,0x8c8272,M.asphalt)
      g.box(0,-1.12,k*6.33,81.93,1.56,1.88,0x63524b,M.wood)
      for(let j=-3;j<=3;j++)g.box(j*11.68,-.16,k*7.54,11.51,.26,.81,0x977760,M.wood)
      const grade=Math.atan(6.64/25)
      g.box(0,-4.81,k*54.12,61.07,2.21,26.21,0x847a6d,M.asphalt,[k*grade,0,0])
      g.box(0,-.31,k*31.51,43.51,.15,1.34,cream,M.paint)
      for(let j=-2;j<=2;j++)g.box(j*8,-.28,k*37.23,3.94,.15,5.01,cream,M.paint)
    }
    for(let j=-3;j<=3;j++)g.box(j*11.68,-1.36,0,11.51,1.64,6.96,0x885f43,M.wood)
    for(const side of sides)g.at([side*26,0,side*21],side>0?0:PI,()=>{
      g.box(0,.67,0,4.67,2.17,4.84,0x888278,M.concrete)
      g.cyl(0,10.13,0,1.01,20.26,iron,M.zinc)
      for(let j=0;j<5;j++)g.cyl(0,2.87+j*1.78,0,1.08,.88,cream,M.paint)
      g.box(0,6.21,0,4.21,5.74,3.93,0xd68b23,M.zinc)
      for(const k of sides){
        g.box(0,19.56,0,13.19,1.47,.42,cream,M.paint,[0,0,k*.55])
        for(const d of sides)g.box(d*4.61,19.56+d*k*2.84,.26,1.34,1.49,.19,red,M.paint,[0,0,k*.55])
        g.cyl(k*2.01,14.17,0,3.16,1.87,iron,M.zinc,[H,0,0])
        g.cyl(k*2.01,14.17,.94,2.32,.25,0x591b16,M.lampLens,[H,0,0])
      }
      g.box(0,14.17,-.55,6.96,1.26,.85,iron,M.zinc)
      const lights=sides.map(k=>{
        const node=new T.Group(),lamp=new Shop(stage.catalog,g.materials,node,0,part)
        lamp.cyl(k*2.01,14.17,1.16,2.08,.28,0xff2916,M.lamp,[H,0,0])
        lamp.oval(k*2.01,14.17,1.33,1.48,1.48,.49,0xff7540,M.lamp)
        node.position.set(...g.world());node.rotation.y=side>0?0:PI
        stage.sceneryMotion.add(lamp.finish())
        return node
      })
      const bar=new T.Group(),s=new Shop(g.catalog,g.materials,bar,0,part)
      for(let j=0;j<14;j++)s.box(-j*3.57-1.78,0,0,3.59,.92,.71,j%2?cream:red,M.coach)
      s.box(1.73,0,0,4.12,1.56,1.08,iron,M.zinc)
      bar.position.set(...g.world(0,7.18,-2.18));bar.rotation.y=side>0?0:PI
      stage.sceneryMotion.add(s.finish())
      updates.push(r=>{
        const alarm=r.crossings[0]
        bar.rotation.z=-1.47*(1-alarm.gate)
        lights.forEach((node,j)=>node.visible=alarm.alarm&&Math.floor(r.time*3.24)%2===j)
      })
      stage.light(g.world(0,14.16,1.1),14)
    })
  }))
}
export function stations(stage:Stage,g:Shop,updates:Update[]){
  stops.forEach((q,i)=>platform(stage,g,q,i))
  crossing(stage,g,updates)
}
