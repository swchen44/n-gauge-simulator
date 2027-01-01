import * as T from 'three'
import {rng,PI,type V3} from '../../core/geometry.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {M,Shop,cast,tint} from '../../render/workshop.ts'
import {controllerBank} from '../01/power.ts'
import {room} from './room.ts'
import {width,depth,feeders,controlX} from './tracks.ts'
import {base} from './land.ts'

const oak=0x986449,pine=0xc79160,iron=0x343335,brass=0xae8444,ink=0x173642
const sides=[-1,1]
cast('of-sky',new T.CylinderGeometry(.5,.5,1,160))
function hearth(g:Shop){
  const rnd=rng(596)
  g.box(0,319,152,1120,688,324,0x443d38,M.ashlar)
  g.box(0,223,317,803,499,16,0x1d1713,M.dark)
  for(let j=0;j<6;j++){
    const span=100+24*(j%2)
    for(const k of sides)g.box(k*(550-span/2),63+116*j,314,span,111,68,tint(0x96847a,rnd(.63,1.2)),M.ashlar)
  }
  for(let j=0;j<4;j++)g.box(-318+212*j,602,316,207,166,75,tint(0x998577,rnd(.81,1.1)),M.ashlar)
  g.box(0,722,232,1298,86,402,oak,M.veneer)
  g.box(0,23,311,1464,45,516,0x5a544f,M.ashlar)
  g.box(0,398,337,816,33,33,iron,M.zinc)
  for(let i=-4;i<=4;i++)g.cyl(i*87,243,396,10,386,iron,M.zinc)
  for(let i=0;i<8;i++){
    g.tube([rnd(-323,-160),80+i*6,333],[rnd(156,341),91+i*4,363],59,0x37211b,M.wood)
    g.shape('reed',rnd(-266,266),201,352,88,rnd(164,319),95,i%2?0xf58431:0xffcc41,M.ember,[0,0,rnd(-.48,.45)])
  }
  g.cyl(0,1891,125,215,2269,iron,M.zinc)
}
function windowBay(g:Shop,v:Shop,x:number){
  g.box(x,938,32,1467,1168,78,0x312421,M.veneer)
  // A deep, illuminated winter view between the muntins.
  v.box(x,957,76,1379,1050,4,0xffffff,M.polarSky)
  for(let j=-2;j<=2;j++)g.box(x+345*j,951,104,28,1090,44,pine,M.veneer)
  for(let j=-1;j<=1;j++)g.box(x,951+533*j,117,1421,28,41,pine,M.veneer)
  g.box(x,402,99,1552,52,197,oak,M.veneer)
  for(const k of sides){
    const q=x+k*577
    g.cyl(q,469,138,71,78,0xeee2c3,M.plaster)
    g.shape('reed',q,631,138,164,297,146,0x374733,M.hedge)
    g.oval(q,778,138,29,35,29,0xffb55b,M.lamp)
  }
}
export function bench(stage:Stage,g:Shop,updates:Update[]){
  const [w,h,d]=room.room,floor=-room.table[1],rnd=rng(360)
  const enclosure=g.catalog.add('shell',[0,floor,0],room.room,w*d/1e6)
  const lodge=new T.Group(),dome=new T.Group(),glow={...g.materials,solid:stage.backdrop}
  const floorShop=new Shop(g.catalog,g.materials,lodge,0,enclosure)
  for(let i=0;i<28;i++)floorShop.box(0,floor-12,-d/2+80+i*160,w,24,159.1,tint(oak,rnd(.85,1.12)),M.parquet)
  floorShop.finish()
  for(let i=0;i<4;i++){
    const angle=i*PI/2,l=i%2?d:w,r=(i%2?w:d)/2
    const wall=new T.Group(),s=new Shop(g.catalog,g.materials,wall,0,enclosure),v=new Shop(g.catalog,glow,wall,0,enclosure)
    wall.position.set(Math.sin(angle)*r,0,-Math.cos(angle)*r);wall.rotation.y=-angle
    stage.wall(wall,new T.Plane(new T.Vector3(Math.sin(angle),0,-Math.cos(angle)),90-r))
    for(let j=0;j<24;j++)s.box(0,floor+(j+.5)*h/24,-24,l,h/24-2,44,tint(pine,rnd(.8,1.064)),M.veneer)
    for(const k of [-1,0,1])s.box(k*(l*.5-56),613,13,110,h,72,oak,M.veneer)
    for(const y of [floor+48,2131])s.box(0,y,43,l,96,75,oak,M.veneer)
    if(i===0){
      s.at([-1960,floor,62],0,()=>hearth(s))
      windowBay(s,v,1605)
      s.box(-128,1060,52,964,491,32,iron,M.steel)
      s.sign(-128,1060,73,947,478,'N A R V I K',{bg:'#192b39',ink:'#f5e0ab',border:'#b9a574',font:'Georgia'})
    }else if(i===1){
      s.at([657,floor,54],0,()=>hearth(s))
      windowBay(s,v,-917)
    }else if(i===2){
      const x=-room.door.x
      s.box(x,61,52,1000,2060,56,0x402f22,M.veneer)
      s.box(x,58,96,room.door.width,2018,61,ink,M.casework)
      s.oval(x+375,52,168,64,64,103,brass,M.steel)
      windowBay(s,v,-1470)
    }else for(const k of sides)windowBay(s,v,k*1032)
    s.finish();v.finish()
  }
  const ceiling=new T.Group(),f=new Shop(g.catalog,g.materials,ceiling,0,enclosure)
  stage.wall(ceiling,new T.Plane(new T.Vector3(0,1,0),-1758))
  f.box(0,2242,0,w,36,d,0xd7b28c,M.parquet)
  for(let j=-2;j<=2;j++){
    f.box(j*1390,2147,0,128,149,d,oak,M.veneer)
    for(const k of sides){
      const x=j*1390,z=k*711
      f.cyl(x,1862,z,8,431,iron,M.zinc)
      f.shape('cone',x,1639,z,395,177,395,ink,M.satin)
      f.cyl(x,1555,z,402,18,brass,M.steel)
      f.cyl(x,1542,z,354,16,0xffda9f,M.softbox)
      f.oval(x,1519,z,119,123,119,0xffca73,M.lamp)
    }
  }
  f.finish();lodge.add(...stage.roomSet.children.slice())
  const sky=new Shop(g.catalog,glow,dome,0,enclosure)
  sky.shape('of-sky',0,0,0,9100,8490,9100,0xffffff,M.polarSky)
  sky.finish();dome.visible=false;stage.roomSet.add(lodge,dome)
  stage.panorama=inside=>{
    const p=stage.camera.position
    const show=inside&&p.y<804&&Math.abs(p.x)<3214&&Math.abs(p.z)<2120
    if(dome.visible===show)return
    dome.visible=show;lodge.visible=!show
    stage.backdropChanged()
  }
  const plank=g.catalog.add('timber',[0,base-11,0],[width,165,depth],
    (width*depth+2*(width+depth)*180+5*depth*94+10*4*91*666+414*256)/1e6)
  g.use(plank,()=>{
    g.box(0,base-9,0,width,18,depth,oak,M.veneer)
    for(const x of [-2390,-1195,0,1195,2390]){
      g.box(x,base-65,0,81,94,depth,oak,M.veneer)
      for(const k of sides){
        g.box(x,-622,994*k,91,666,91,oak,M.veneer)
        g.box(x,-932,994*k,116,46,116,ink,M.casework)
      }
    }
    for(const k of sides)for(const q of [0,1]){
      const l=q?depth:width
      g.at(q?[k*(width/2+4),0,0]:[0,0,k*(depth/2+4)],q?PI/2:0,()=>{
        g.box(0,base-52,0,l+16,172,10,ink,M.casework)
        for(const h of [base+30,base-132])g.box(0,h,0,l+18,8,13,brass,M.steel)
        for(let i=-4;i<=4;i++)g.cyl(l*.11*i,base-110,0,8,12,brass,M.steel,[PI/2,0,0])
      })
    }
    g.box(809,-243,1257,892,128,22,brass,M.satin)
    g.sign(809,-243,1269,875,117,'07   ·   O F O T B A N E N     1902',{bg:'#193747',ink:'#fbdda4',font:'Georgia'})
    g.box(-144,-480,1248,414,17,256,oak,M.veneer)
    for(const x of [-330,42])g.box(x,-382,1140,42,196,55,ink,M.casework)
  })
  controllerBank(g,stage,updates,controlX,-471,1334,'OFOTEN',{tagged:true})
  for(const [i,x] of controlX.entries()){
    g.kit('of-bus',[x,-435,1180],[52,15,24],()=>{
      g.box(0,0,0,52,14,24,0x2a373e,M.satin)
      for(const j of [-1.5,-.5,.5,1.5])for(const k of sides){
        g.box(j*7,6.8,k*5.7,6.3,1.9,9.5,k<0?0xb13620:0x245688,M.satin)
        g.cyl(j*7,8.3,k*5.7,3.6,1.58,brass,M.steel)
        g.box(j*7,9.12,k*5.7,2.85,.11,.58,0x50331e,M.dark,j*.57)
      }
      // The short input pair is part of the terminal block kit. Its two
      // insulated leads run to the rear of the matching power pack.
      for(const k of sides){
        const c=k<0?0xbb371c:0x215a99
        const tail:V3[]=[[-20,0,5*k],[-32,0,5*k],[-39,-3,17+k*4],[-39,-12,42+k*3],
          [-31,-14,63+k*3],[-27+k*2,-15,75],[-27+k*2,-15,93]]
        for(let j=1;j<tail.length;j++)g.tube(tail[j-1],tail[j],2.5,c,M.satin)
      }
      g.box(-27,-15,89,12,9,10,0x182630,M.satin)
      g.box(0,7,0,1,1,23,0xe3e3de,M.paint)
    },0,1,undefined,'Bus-'+(i?'B':'A'))
  }
  for(const {id,route,anchor,length,p} of feeders){
    const part=g.catalog.add('of-feed',anchor,[8,6,13],length*.0011,p.a,undefined,id)
    g.use(part,()=>{
      for(const k of sides){
        const cable=route.map(([x,y,z]):V3=>[x+k*1.37,y,z+k*1.1])
        cable[cable.length-1]=[p.x-k*4.775*Math.sin(p.a),p.y-2,p.z+k*4.775*Math.cos(p.a)]
        for(let j=1;j<cable.length;j++)g.tube(cable[j-1],cable[j],1.58,k<0?0xc34629:0x3874a9,M.satin)
      }
    })
  }
}
