import * as T from 'three'
import { pantograph,bulbs,serviceTruck,type Fittings } from './machine.ts'
import { person } from './figures.ts'
import { carParts,lighting,passengers } from './allocations.ts'
import { finish } from './liveries.ts'
import { headrest,localFittings } from './seating.ts'
import { coach } from './coachwork.ts'
import { locomotive } from './motive.ts'
import { valveGear } from './steam.ts'
import { panoramicCab,gangwayCab,lights } from './cabs.ts'
import { localSaloon } from './boarding.ts'
import { Shop, M, tint, type Item } from '../../render/workshop.ts'
import type { Stage } from '../../render/stage.ts'
import { cars, carPin, bodyPoint, lengthOf, type Train, type Railway } from '../../core/operation.ts'
import { PI, rng, pos, type V3, type Pose } from '../../core/geometry.ts'
import type { Stock, Vehicle } from '../../core/types.ts'

const bright=0xecece1,steel=0xb3b6b4,band=0x10121c,seal=0x313339,orange=0xf06a0e,
      glass=0x24405a, rubber=0x242325,grey=0x777b7b,aluminium=0xc7c8c9
const sides=[-1,1]
const writeOn=(s:number)=>s>0?0:PI
const numbers=['クロ383-9','モハ383-9','サハ383-9','モハ383-109','サハ383-109','クモハ383-9']
function underframe(g:Shop,m:Stock,i:number,ext:number){
  const x0=i===m.lengths.length-1?-ext+3.2:-ext,x1=i===0?ext-(m.id==='313'?3.2:7.6):ext
  g.box((x0+x1)/2,7.41,0,x1-x0,1.01,18.39,rubber,M.dark)
  g.box(0,5.94,0,m.pivot-19,2.2,14,0x383936,M.dark)
  for(const s of sides){
    let x=-34.5
    for(let j=0;j<7;j++){
      const w=[9.2,11,7.5,10.5,14,8,6][(j+(i%3))%7]
      const color=tint(0x868b89,1-(j%3)*.078)
      g.box(x+w/2,4.86,s*5.35,w,4-(j%2)*.7,4.6,color,M.paint)
      g.box(x+w/2,4.86,s*7.73,w-.48,3.33-(j%2)*.7,.25,tint(color,.87),M.zinc)
      if(j%2===0){
        for(let k=0;k<5;k++)g.box(x+w/2,3.6+k*.55,s*7.89,w*.83,.15,.23,0x3d4344)
      }else for(const q of sides)g.box(x+w/2+q*(w*.38),5.31,s*7.89,.49,.72,.28,0x979b97,M.zinc)
      x+=w+.46
    }
    g.tube([-34,6.84,s*8.06],[34,6.84,s*8.06],.44,0x5a5a51,M.zinc)
  }
}
export function wheel(g:Shop){
  g.cyl(0,0,0,1.16,12,0x595951,M.steel,[PI/2,0,0])
  for(const s of sides){
    const wheel=(r:number,z:number,w:number,c:number,m:number)=>g.shape('turning',0,0,s*z,2*r,w,2*r,c,m,[PI/2,0,0])
    wheel(2.93,4.83,1.54,0xb2aa94,M.steel)
    wheel(2.9,5.54,.21,0xd1c7b2,M.steel)
    wheel(3.26,4.12,.33,0x878369,M.steel)
    wheel(2.56,5.63,.21,0x55524b,M.dark)
    wheel(2.12,5.78,.15,0x68675f,M.zinc)
    wheel(1.58,5.88,.14,0x353934,M.steel)
    wheel(.74,6.05,.2,0x8c896f,M.steel)
    for(let j=0;j<3;j++){
      const a=PI*2*j/3
      g.cyl(1.82*Math.cos(a),1.82*Math.sin(a),6.02*s,.45,.23,0x1a1c19,M.dark,[PI/2,0,0])
    }
  }
}
function bogie(g:Shop,wb:number){
  const a=wb/2
  g.box(0,5.41,0,18.1,1.6,13.6,0x434442)
  g.box(0,4.13,0,5.7,2.8,12.8,0x555854,M.dark)
  for(const s of sides){
    g.box(0,4.84,s*7.41,19.75,1.24,1.56,0x656665,M.zinc)
    g.box(0,3.10,s*7.48,6.55,1.27,1.72,0x7c8080,M.zinc)
    g.cyl(0,4.73,s*7.32,3.83,2.46,0x363a3a)
    for(let i=0;i<4;i++)g.cyl(0,3.74+i*.49,s*7.32,3.99,.21,0x80817a,M.zinc)
    for(const q of sides) {
      g.beam([q*2.86,2.96,s*7.65],[q*5.41,5.1,s*7.65],.94,0x7b7d72,M.zinc,1.75)
      g.box(q*a,3.48,s*7.38,3.68,2.5,1.72,0x747775,M.zinc)
      g.cyl(q*a,3.32,s*8.36,2.04,.86,0x474e4b,M.zinc,[PI/2,0,0])
      g.cyl(q*a,3.32,s*8.89,1.31,.41,0x878981,M.zinc,[PI/2,0,0])
      g.tube([q*(a-.94),4.34,s*8.52],[q*(a-2.3),3.48,s*8.58],.24,0x9e9f93,M.zinc)
      g.tube([q*(a-2.3),3.48,s*8.58],[q*2.18,3.54,s*8.58],.23,0x9a9d94,M.zinc)
      g.box(q*(a-.11),4.77,s*8.24,2.33,.3,.32,0x8f9594,M.zinc)
      for(let k=0;k<5;k++){
        const ang=k*PI*.4
        g.cyl(q*a+.77*Math.cos(ang),3.32+.77*Math.sin(ang),s*8.9,.231,.28,0xaaa69b,M.zinc,[PI/2,0,0])
      }
      g.box(q*9.27,3.12,s*7.53,.61,1.53,1.21,0x41423d)
      for(const w of [2.14,4.7,8.39])g.cyl(q*w,w>3?4.91:3.09,s*8.5,.44,.47,0x9e9d92,M.zinc,[PI/2,0,0])
    }
  }
}
function roof(g:Shop,x0:number,x1:number,local:boolean,pan:boolean){
  // Tangent-continuous rolled shoulders on the roof, with raised seams.
  const profile:V3[]=[]
  for(let j=0;j<=24;j++){
    const a=j*PI/24
    profile.push([0,22.61+2.26*Math.sin(a),9.57*Math.cos(a)])
  }
  const normal=(i:number):V3=>[0,Math.sin(i*PI/24),.24*Math.cos(i*PI/24)]
  for(let j=0;j<24;j++){
    const [,a,z]=profile[j],[,b,q]=profile[j+1],na=normal(j),nb=normal(j+1)
    g.face([[x0,a,z],[x1,a,z],[x1,b,q],[x0,b,q]],0xadaeab,M.zinc,undefined,[na,na,nb,nb])
  }
  g.box((x0+x1)/2,22.42,0,x1-x0,1.11,18.85,0x929796,M.zinc)
  for(const s of sides){
    g.tube([x0,23.03,9.5*s],[x1,23.03,9.5*s],.28,0xd3d1c4,M.steel)
    g.box((x0+x1)/2,24.41,5.38*s,x1-x0,.27,.29,0xe2e3da,M.zinc)
    for(let i=0;i<(pan?3:1);i++)g.tube([x0+1,24.54,6.12*s+s*i*.48],[x1-1,24.54,6.12*s+s*i*.48],.22,0x78796f,M.zinc)
  }
  for(const x of local?[0]:[-17.7,17.7]){
    const w=local?31:26
    g.box(x,25.5,0,w,1.67,11.2,0x9b9f9b,M.zinc)
    g.box(x,26.48,0,w-.97,.63,10.84,0xc6c9c1,M.zinc)
    for(const s of sides) {
      g.box(x+s*w*.234,26.84,0,w*.31,.16,8.3,0x5b625f)
      g.cyl(x+s*w*.234,26.94,0,6.65,.24,0x3c4242,M.zinc)
      for(let k=-4;k<=4;k++)g.box(x+s*w*.234+k*.87,27.12,0,.29,.12,8.29,0xb3b8b2,M.zinc)
      for(let k=0;k<10;k++)g.box(x+k*.91-4.16,25.63,s*5.65,.39,1.04,.12,0x535752)
      g.box(x+s*w*.48,25.4,0,.42,1.2,10.8,aluminium,M.zinc)
    }
  }
}
export type Rider={part:Item,car:number,at:V3,yaw:number}
function cabin(g:Shop,x0:number,x1:number,local:boolean,i:number,m:Stock,riders:Rider[]) {
  const center=(x0+x1)/2,w=x1-x0
  g.box(center,9.1,0,w,2,18.17,0x615453,M.seat)
  g.box(center,21.73,0,w-.3,.22,16.92,0xd5cec1,M.seat)
  localFittings(g,x0,x1,local,i)
  // Place the local's seat groups between the three vestibules. The end
  // offsets differ between the two coaches because their cabs face out.
  const rows=local?
    sides.flatMap(q=>[13.69,21.50,29.31,52.84].map(d=>center+q*d)):
    Array.from({length:18},(_,j)=>x0+7+j*8.02).filter(x=>x>x0+(i?20.63:33.3)&&x<x1-(i?10.24:5))
  for(const x of rows){
    for(const s of sides)for(let q=0;q<2;q++){
      const z=s*(3.57+q*3.27)
      if(!q){
        g.box(x,11.24,s*5.21,2.27,2.31,3.27,0x454544,M.seat)
        g.box(x,10.28,s*5.21,3.27,.34,4.12,0x343735,M.satin)
        g.box(x,12.36,s*5.21,3.56,.34,6.13,0x393e42,M.seat)
        g.box(x,14.31,s*5.21,3.01,.28,.21,0x575756,M.seat)
      }
      g.box(x,13,z,4.03,1.14,3.11,local?0x235368:0x304965,M.upholstery)
      g.box(x-1.68,15,z,.9,4.9,3.1,local?0x24657c:i?0x444c60:0x534b65,M.upholstery,[0,0,.12])
      if(local)g.box(x-1.84,17.14,z,.99,.9,2.56,0x738891,M.seat)
      else{
        const cover=i?0x364466:0x574766
        headrest(g,x-1.86,17.33,z,1,3.10,cover)
        g.box(x-2.21,15.19,z,.18,1.83,2.6,0x32384a,M.seat,[0,0,.12])
        g.box(x-2.32,15.19,z,.11,1.64,2.44,i?0xadaba3:0xbba38d,M.seat,[0,0,.12])
        g.box(x-2.49,16.04,z,.13,.41,.24,aluminium,M.satin)
        g.box(x-2.06,13.71,z,.16,.12,2.58,0x222d3c,M.seat,[0,0,.12])
      }
      if(q===1)g.box(x,14.37,s*8.35,3.66,.34,.34,0x404344,M.seat)
      if(q===0){
        g.box(x+.84,13.51,s*1.89,.43,1.59,.19,0x757067,M.satin)
        g.box(x,14.39,s*1.86,3.72,.32,.32,local?0x4f5655:0x6a5039,M.wood)
      }
    }
  }
  // Keep both sight lines free on the player's row. A traveller one row
  // further down the aisle appears in the reflection or as we turn.
  const window=m.windowPositions?.[i]??m.window.x
  const options=rows.filter(x=>Math.abs(x-window)>5.92)
  const rand=rng(6093+i*7481+(local?9142:0))
  // Sight from the side inspection camera to each person's face. Omit
  // seats hidden behind vestibules or window posts at that obliquity.
  const clear=({x,z}:{x:number,z:number})=>{
    const face=x+.59+(9.31-Math.abs(z))*.36
    if(local){
      const u=Math.abs(face-center)
      return u>8.91&&u<34.29&&Math.abs(u-15.4)>1.17&&Math.abs(u-27.6)>1.17
    }
    const a=x0+(i?19:31.8),b=x1-(i?9.6:2.36)
    const pitch=(b-a)/(i?7:6)
    const u=(face-a)%pitch
    return face<b&&u>1.15&&u<pitch-(i?1.72:2.57)-1.15
  }
  const seats=options.flatMap(x=>sides.flatMap(s=>[0,1].map(q=>({
    x,z:s*(3.57+q*3.27),order:rand()+q*.14
  })))).filter(clear).sort((a,b)=>b.order-a.order)
  const nearest=seats.filter(p=>Math.abs(p.x-window)<12&&p.z<0)
  if(nearest.length)seats.unshift(...seats.splice(seats.indexOf(nearest[0]),1))
  for(let j=0;j<passengers(m,i);j++){
    const {x,z}=seats[j],read=(i+j)%4===1
    const desc=read?['攤開一本書','Reading a paperback']:['坐車的旅客','Seated traveller']
    const part=person(g,[x-.034,10.143,z],-PI/2,read?'read':'sit',undefined,
      [m.title[0]+' · 第 '+(i+1)+' 車 · '+desc[0],m.title[1]+' · Car '+(i+1)+' · '+desc[1]])
    part.key=g.source.key+'-seat'+(j+1)+'-'+i
    part.moving=true
    riders.push({part,car:i,at:part.pos,yaw:-PI/2})
  }
}
function walls(g:Shop,x0:number,x1:number,local:boolean,index:number) {
  const len=x1-x0,middle=(x0+x1)*.5
  const z0=local?9.8:9.7
  for(const s of sides){
    const z=s*z0
    const side=(x:number,y:number,w:number,h:number,c:number,d=.56,f=0,m=0)=>g.box(x,y,z+s*(f-d/2),w,h,d,c,m)
    side(middle,10.57,len,6.13,aluminium,1,0,M.zinc)
    side(middle,22.03,len,1.39,local?steel:band,1,0,local?M.satin:M.lacquer)
    side(middle,13.92,len,.64,local?steel:band,.96)
    const num=local?(index?'クハ312-3012':'クモハ313-3012'):numbers[index]
    for(const y of [8.15,9.32,10.48]){
      side(middle,y,len,.092,0xf0efe1,.115,.066,M.zinc)
      side(middle,y-.137,len,.085,0x808780,.11,.049,M.zinc)
    }
    const stripe=local?11.58:12.61
    side(middle,stripe,len,local?1.66:1.19,orange,.09,.06)
    side(middle,stripe-1.07,len,.21,orange,.09,.062)
    side(middle,stripe+.69+(local?.28:0),len,.17,0xfffae5,.078,.07)
    if(local)side(middle,22.12,len,.71,orange,.11,.068)
    const inside=local?0xd2cfbf:0xddd2b9
    side(middle,12.18,len,4.11,inside,.136,-1,M.seat)
    side(middle,21.57,len,.48,inside,.136,-1,M.seat)
    side(middle,21.22,len,.28,0xb3aa9b,.54,-.97,M.seat)
    let last=x0
    const panel=local?steel:band
    function solid(to:number){
      side((to+last)/2,17.81,to-last,7.12,panel,1,0,local?M.zinc:M.lacquer)
      side((to+last)/2,17.81,to-last,7.14,inside,.135,-1,M.seat)
    }
    function opening(a:number,b:number){
      solid(a)
      side((a+b)/2,14.16,b-a+.37,.21,local?0xb8b9b4:0x9b775a,.61,-.96,M.seat)
      side((a+b)/2,17.81,b-a,7.16,glass,.22,-.46,M.glass)
      for(const y of [14.32,21.22])side((a+b)/2,y,b-a,.26,rubber,.56,.094,M.lacquer)
      for(const x of [a,b]){
        side(x,17.74,.32,7.13,rubber,.56,.097)
        side(x,17.74,.109,7.04,0xbdbbb0,.18,.112,M.zinc)
      }
      last=b
    }
    // Cut the vestibule lights through both skins. Most of the low-level
    // bodywork is continuous, so the exterior lettering and bands can stay.
    function doorway(x:number){
      const half=local?4.64:3.09,c=local?17.85:17.8
      const w=local?2.69:2.59,h=local?6.21:5.4,pane=local?4.46:half*2
      solid(x-half)
      const sill=c-h*.5,lintel=c+h*.5
      for(const d of local?sides:[0]){
        const u=x+pane*.5*d,post=(pane-w)*.5
        const sheet=local?0xbfc2bf:band
        const edging=local?0xaeb2ad:0xc3b9a7
        // Metal stiles front and back, with a dark rubber strip at the light.
        for(const hand of sides){
          const a=u+hand*(pane-post)*.5
          side(a,c,post,h,sheet,1.36,.235,local?M.zinc:M.lacquer)
          side(a,c,post,h,edging,.15,-1.12,M.seat)
          side(u+hand*(w*.5+.081),c,.162,h+.31,rubber,1.61,.29)
        }
        for(const [a,b] of [[14.21,sill],[lintel,21.36]]){
          side(u,(a+b)/2,pane,b-a,sheet,1.36,.235,local?M.zinc:M.lacquer)
          side(u,(a+b)/2,pane,b-a,edging,.15,-1.12,M.seat)
        }
        for(const hand of sides)side(u,c+hand*(h*.5+.077),w,.154,rubber,1.61,.29)
        side(u,c,w,h,glass,.21,-.45,M.glass)
        side(u,12.15,pane,4.25,edging,.15,-1.12,M.seat)
        side(u,21.47,pane,.29,edging,.15,-1.12,M.seat)
        side(u,10.34,pane,.22,seal,.11,-1.25)
        side(u,11.19,pane,.1,steel,.1,-1.25,M.zinc)
        side(u,11.05,pane,.078,steel,.1,-1.25,M.zinc)
        side(u,10.99,pane,.046,seal,.1,-1.25)
      }
      for(const d of local?[-1,0,1]:sides)side(x+d*half,15.03,.154,14.43,rubber,1.65,.268)
      for(const d of sides){
        const px=x+d*(half+.58)
        g.cyl(px,15.98,s*(z0-1.65),.155,7.13,aluminium,M.steel)
        for(const y of [12.42,19.54])side(px,y,.19,.19,aluminium,.67,-1.08,M.steel)
      }
      g.box(x,10.18,s*8.07,2*half+.19,.13,.91,aluminium,M.satin)
      g.box(x,10.25,s*7.73,2*half+.14,.044,.22,0xe1ad42,M.seat)
      last=x+half
    }
    if(local) {
      const doors=[middle-43,middle,middle+43]
      for(const [j,x] of doors.entries()){
        if(j){
          const a=doors[j-1]+7.5,b=x-7.5
          opening(a,b)
          for(const div of [a+7.9,b-7.9])side(div,17.8,.49,7.10,seal,.48,.05)
          side((a+b)/2,19.14,b-a,.29,0x6f7979,.18,.068,M.zinc)
        }
        doorway(x)
        for(const d of sides){
          const u=x+2.23*d
          side(u,11.07,4.31,6.49,0xbfc2bf,.24,.24,M.zinc)
          side(u,21.72,4.31,.81,0xbfc2bf,.24,.24,M.zinc)
          side(u,11.51,4.31,1.65,orange,.16,.34)
          side(u,8.65,4.22,.21,seal,.16,.35)
        }
        side(x,7.77,9.5,.38,0x7b7771,1.39,.48,M.steel)
      }
    }else{
      const d=x0+(index===0?21.83:9)
      doorway(d)
      side(d,11.07,5.81,6.45,steel,.15,.19,M.zinc)
      side(d,21.70,5.81,.76,band,.15,.19,M.lacquer)
      side(d,12.61,5.85,1.19,orange,.13,.27)
      side(d,11.54,5.85,.21,orange,.13,.27)
      side(d,7.85,6.2,.5,0xb9b6a6,1.4,.37,M.steel)
      const a=x0+(index===0?31.8:19),b=x1-(index===0?2.36:9.6)
      const count=index===0?6:7
      const pitch=(b-a)/count
      for(let i=0;i<count;i++)opening(a+i*pitch,a+(i+1)*pitch-(index===0?2.57:1.72))
      for(const y of [14.7,15.73,16.76,17.79,18.82,19.85,20.88]){
        side(x0+9.29,y,18.4,.083,0x808581,.11,.067,M.zinc)
        side(x1-(index===0?1.22:5.37),y,index===0?2.33:10.42,.082,0x808581,.11,.067,M.zinc)
      }
    }
    solid(x1)
    if(!local){
      g.sign(index===0?x0+13:x0+15,18.16,z+s*.14,4.4,2.18,(index+1)+' 号車',{ink:'#f4e7c7',bg:'#18202a'},writeOn(s),1)
      if(index===0)g.sign(x0+28.39,17.93,z+s*.2,3.04,3.07,'✣',{ink:'#fffdeb',bg:'#4d8b43'},writeOn(s))
    }
    g.sign(middle+13,8.92,z+s*.13,7.46,1.12,num,{ink:'#1b2528',bg:'#b0b3b4',size:36},writeOn(s))
  }
}
export function carModel(g:Shop,m:Stock,i:number,riders:Rider[]){
  const {x0,x1,local,front,end,ext,scale}=localSaloon(m,i)
  underframe(g,m,i,ext)
  const pan=m.pantos.includes(i)
  const h=7.44*(1-scale),reference=24.87*scale+h
  g.at([0,h,0],0,()=>g.scale(1,scale,1,()=>{
    cabin(g,x0,x1,local,i,m,riders)
    walls(g,x0,x1,local,i)
    roof(g,x0,x1,local,pan)
  }))
  if(pan){
    pantograph(g,local?31:45,-1,reference,m.tilt?.shoe)
    if(local)pantograph(g,-43,1,reference)
  }
  for(const s of sides) {
    const hasCab=s===1?front:end
    if(hasCab){
      g.at([0,0,0],s===1?0:PI,()=>!local&&front?panoramicCab(g,ext):gangwayCab(g,ext,local))
    }else{
      g.box(s*(ext-.1),15.36,0,.48,15.65,19.04,0x878e92,M.zinc)
      g.box(s*(ext+.66),15.14,0,1.38,14.51,11.04,rubber,M.dark)
      for(let n=0;n<4;n++)g.box(s*(ext+.21+n*.37),15.16,0,.18,15.19,11.72,0x414242)
    }
  }
}
type Truck={group:T.Group,axles:T.Group[],radius:number}
type Built={
  slot:number,body:T.Group,trucks:Truck[],head:T.Group,tail:T.Group,
  drive?:ReturnType<typeof valveGear>
  instrument?:(t:Train)=>void
}
function pose(g:T.Group,p:Pose){g.position.set(...pos(p));g.rotation.set(0,-p.a,p.incline??0,'YZX')}
export type MakeGroup=(fn:(g:Shop)=>void,parent?:T.Group)=>T.Group
// Long, unlit rakes can share instanced moulds without using one cab
// lighting / temporal history slot per car. They still use cars() and
// have one inventory record, pose, pick ID and pin per vehicle.
export type Rake={first:number,update:(state:ReturnType<typeof cars>,train:Train)=>void}
export type RollingWorkshop={
  rake?:(stage:Stage,root:T.Group,train:Train,items:Item[])=>Rake|undefined
  paint:(g:Shop,m:Stock,i:number,lamp:Fittings,riders:Rider[])=>boolean
  drive?:(shell:string,group:MakeGroup,body:T.Group,vehicle:Vehicle)=>Built['drive']
  instrument?:(v:Vehicle,group:MakeGroup,body:T.Group,riders:Rider[])=>Built['instrument']
}
class Model {
  root=new T.Group()
  parts:Built[]=[]
  drawbars:T.Group[]=[]
  items:Item[]=[]
  riders:Rider[]=[]
  train:Train
  state
  rake?:Rake
  constructor(stage:Stage,t:Train,workshop?:RollingWorkshop){
    this.train=t
    const m=t.stock,local=m.id==='313'
    this.state=cars(t)
    this.rake=workshop?.rake?.(stage,this.root,t,this.items)
    for(const [i,l] of m.lengths.entries()){
      if(this.rake && i>=this.rake.first)break
      const v=m.vehicles?.[i],last=i===m.lengths.length-1
      const {sku,width,qty,note,materials}=carParts(m,i)
      const item=stage.catalog.add(sku,[0,0,0],[l,34.1,width],qty,0,note,t.route.id+'-'+m.id+'-'+i)
      item.moving=true;item.materials=materials
      this.items[i]=item
      const body=new T.Group()
      this.root.add(body)
      const slot=stage.trackBody(body,l/2-2.8,(v?.pivot??m.pivot)/2,width)
      const group:MakeGroup=(fn,parent=this.root)=>{
        const node=new T.Group()
        const g=new Shop(stage.catalog,stage.materials,node,0,item)
        g.motion=slot
        fn(g)
        if(g.cells.size)parent.add(g.finish())
        return node
      }
      const lamp:Fittings={front:[],back:[]}
      group(g=>{
        if(workshop?.paint(g,m,i,lamp,this.riders))return
        if(!v)carModel(g,m,i,this.riders)
        else if(finish(v))coach(g,v,i,last,lamp)
        else locomotive(g,v,lamp)
      },body)
      const wb=v?.wheelbase??m.wheelbase,axles=v?.axles??2
      const isSteam=v?.shell==='pacific',tender=v?.shell==='tender',tiny=v?.shell==='kiso'
      const customDrive=v&&workshop?.drive?.(v.shell,group,body,v)
      const trucks=(customDrive?[]:[1,-1]).map((end:number)=>{
        const count=isSteam?(end===1?2:1):axles
        const base=isSteam?9.12:wb
        const radius=isSteam?2.46:tiny?2.55:v?.sku==='TT-03R'?2.8:v?.sku==='5711'||v?.sku==='5713'?2.85:2.93
        const truck=group(g=>{
          if(count===2)g.scale(base/14.5,(tender||isSteam)?.86:1,tiny?.8:isSteam?.9:v?.saloon||v?.shell==='ge644'?width/19.65:1,()=>bogie(g,14.5))
          else if(v?.shell!=='puff')g.scale(1,1,width<18?.84:1,()=>serviceTruck(g,base,count))
        })
        const wheels=(v?.shell==='puff'?[]:count===1?[0]:count===3?[-1,0,1]:sides).map(s=>{
          const axle=group(g=>g.scale(radius/2.93,radius/2.93,1,()=>wheel(g)),truck)
          axle.position.set(base*s*.5,radius,0)
          return axle
        })
        return {group:truck,axles:wheels,radius}
      })
      const lamps=(forward:boolean)=>group(g=>{
        if(!v){
          if(i===0||last)g.at([0,0,0],i===0?0:PI,()=>lights(g,l/2-2.8,local,!local&&i===0,forward===(i===0)))
        }else{
          if(!i)bulbs(g,lamp.front,forward)
          if(last)g.at([0,0,0],PI,()=>bulbs(g,lamp.back,!forward))
        }
      },body)
      const part:Built={slot,body,trucks,head:lamps(true),tail:lamps(false),drive:customDrive}
      if(v)part.instrument=workshop?.instrument?.(v,group,body,this.riders)
      if(isSteam||v?.shell==='puff')part.drive=valveGear(group,body,isSteam)
      this.parts.push(part)
      if(i>0)this.drawbars.push(group(g=>{
        g.box(0,4.01,0,13.2,1.42,1.35,0x3f4242,M.zinc)
        g.box(0,4.12,0,2.42,1.97,2.74,grey,M.zinc)
        if(!v||v.seat&&m.vehicles?.[i-1].seat&&v.shell!=='landau'&&v.shell!=='bernina')g.box(0,13.74,0,4.21,tiny?9.54:12.34,6.34,rubber,M.dark)
      }))
    }
    stage.moving.add(this.root)
  }
  dispose(stage:Stage){
    stage.moving.remove(this.root)
    for(const p of this.parts)stage.releaseBody(p.slot)
    for(const item of this.items)stage.catalog.release(item)
    for(const {part} of this.riders)stage.catalog.release(part)
    this.root.traverse(object=>{
      const mesh=object as T.InstancedMesh
      if(mesh.isInstancedMesh){
        // Only the look, tag and instance data belong to this train. Do not
        // invalidate the common mould's buffers in the scenery's VAOs.
        mesh.dispose()
        for(const name of ['position','normal','uv'])mesh.geometry.deleteAttribute(name)
        mesh.geometry.setIndex(null)
      }
      if(mesh.isMesh)mesh.geometry.dispose()
    })
  }
  update(stage:Stage){
    const t=this.train,forward=t.orientation===t.dir
    this.state=cars(t)
    this.rake?.update(this.state,t)
    this.state.forEach((c,i)=>{
      const p=this.parts[i],item=this.items[i]
      item.pos=pos(c.pose);item.yaw=c.pose.a
      if(!p)return
      p.body.rotation.set(c.roll,-c.pose.a,c.pose.incline??0,'YZX')
      p.body.position.set(...bodyPoint(c))
      p.head.visible=t.headlights&&forward
      p.tail.visible=t.headlights&&!forward
      stage.uniform.uCabin.value[p.slot]=t.interior?1:0
      if(t.headlights && (forward?i===0:i===this.state.length-1)){
        const car=t.stock.vehicles?.[i]
        const tailOnly=!!car&&!forward&&['blue','chu','kiso','future','hopper','panorama','landau','bernina','ew1','laeks','autoflat','bpmmz','prussia','pullman'].includes(car.shell)
        if(!tailOnly)stage.headlamp(bodyPoint(c,(c.length*.5-1.8)*(forward?1:-1),13.7),c.pose.a+(forward?0:PI),1,(c.pose.incline??0)*(forward?1:-1))
      }
      p.trucks.forEach((truck,j)=>{
        pose(truck.group,c.bogies[j])
        for(const axle of truck.axles)axle.rotation.z=-t.travelled*t.orientation/truck.radius
      })
      p.drive?.(t.travelled*t.orientation,c,t)
      p.instrument?.(t)
      if(i>0){
        const u=carPin(this.state[i-1],-1),v=carPin(c,1)
        const bar=this.drawbars[i-1]
        bar.position.set((u[0]+v[0])/2,(u[1]+v[1])/2,(u[2]+v[2])/2)
        bar.rotation.set(0,-Math.atan2(u[2]-v[2],u[0]-v[0]),
          Math.atan2(u[1]-v[1],Math.hypot(u[2]-v[2],u[0]-v[0])),'YZX')
      }
    })
    for(const {part,car,at,yaw} of this.riders){
      const c=this.state[car]
      part.pos=bodyPoint(c,...at);part.yaw=c.pose.a+yaw
    }
  }
}
export class Fleet {
  stage:Stage
  models=new Map<string,Model>()
  workshop?:RollingWorkshop
  constructor(stage:Stage,workshop?:RollingWorkshop){this.stage=stage;this.workshop=workshop}
  update(r:Railway) {
    let changed=false
    this.stage.uniform.uBeams.value=0
    for(const [id,m] of this.models){
      const next=r.trains.get(id)
      if(next?.stock===m.train.stock)m.train=next
      if(r.trains.get(id)!==m.train){
        changed=true;m.dispose(this.stage);this.models.delete(id)
      }
    }
    for(const [id,t] of r.trains){
      if(!this.models.has(id)){
        changed=true
        this.models.set(id,new Model(this.stage,t,this.workshop))
      }
      this.models.get(id)!.update(this.stage)
    }
    if(changed)lighting([...this.models.values()].flatMap(m=>m.items))
    return changed
  }
}
