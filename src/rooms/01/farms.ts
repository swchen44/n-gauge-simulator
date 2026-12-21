import {Shop,M,tint} from '../../render/workshop.ts'
import {rng,PI,type V3} from '../../core/geometry.ts'
import {Ground} from './terrain.ts'
import {retainingWall} from './embankment.ts'
import {paddy} from './paddy.ts'
import {Nursery} from './planting.ts'
import {village,farmWires} from './hamlet.ts'
import {fence,gable,sides} from './joinery.ts'
import {person,car} from './life.ts'
import {elevation} from './tracks.ts'
const deck=elevation-7.3
function greenhouse(g:Shop,x:number,z:number,angle:number){
  g.kit('greenhouse',[x,deck,z],[49,25,135],()=>{
    g.box(0,.17,0,48,.88,134,0x584830,M.soil)
    for(let i=0;i<8;i++){
      g.box(-20.2+i*5.8,1.45,0,4.49,2.41,128,0x63903c,M.field)
    }
    const rib=(i:number,j:number):V3=>{
      const a=PI*i/14
      return [24*Math.cos(a),23*Math.sin(a),-67+j*134/16]
    }
    for(let i=0;i<14;i++) {
      for(let j=0;j<=16;j++)g.tube(rib(i,j),rib(i+1,j),.69,0xb6b39d,M.zinc)
      g.face([rib(i,0),rib(i+1,0),rib(i+1,16),rib(i,16)],0xd5e1d9,M.transparent)
    }
    for(const k of [4,7,10])g.tube(rib(k,0),rib(k,16),.64,0xaab1a8,M.zinc)
    for(const s of sides){
      const zz=67*s
      g.face(Array.from({length:15},(_,i)=>rib(i,s>0?16:0)),0xcbddd7,M.transparent)
      for(const q of sides)g.box(q*7.53,8.5,zz,.84,17.04,.74,0xc4bfa8,M.zinc)
      g.box(0,17,zz,16.53,.78,.77,0x878e7e,M.zinc)
      g.box(0,8.41,zz+.38*s,14.73,16.9,.85,0xb4c2ae,M.zinc)
    }
  },angle,(Math.PI*24*134+Math.PI*24*24)*1.12/1e6)
}

export function buildFarms(g:Shop,n:Nursery,land:Ground) {
  const r=rng(38122)
  retainingWall(g)
  const plots=[[-1094,192],[-867,251],[-562,304],[283,279],[568,265],[1021,254]]
  for(const [k,[x,w]] of plots.entries()){
    for(let j=0;j<3;j++){
      paddy(g,n,x+r(-2.61,2.61),deck+3+8.24*j,-659+j*80.7,w,80.7,k*3+j)
    }
  }
  for(let i=0;i<3;i++)greenhouse(g,737+56*i,-582,.016)
  village(g)
  farmWires(g)
  g.kit('road',[0,deck,-743],[2500,1,38],()=>{
    g.box(0,.16,0,2480,.64,37,0x8e897e,M.asphalt)
    for(const s of sides)g.box(0,.51,14*s,2466,.08,.59,0xe0dac3,M.concrete)
    for(const x of [-1218,1218])g.box(x,.15,127,22,.648,222,0x91897a,M.sand)
    g.box(706,.22,142,10,.65,247,0x998d77,M.sand)
    g.box(795,.199,40,174,.691,22,0xa19274,M.sand)
    for(const x of [-1177,-934,-733,-519,251,429,896,1032]){
      fence(g,x,.06,19.351,76,4.242,0xb0b09a,0,11)
    }
    for(let k=0;k<43;k++){
      const x=k*54-1120
      g.box(x,.49,0,15.78,.076,.51,0xe6ddbb)
    }
  },0,.118)
  for(let i=0;i<3;i++){
    const x=[-440,-166,498][i]
    car(g,[x,deck+.52,-751.3],0,i===0?0xf6e9d6:0x212827)
  }
  for(const x of [-342,-237,13,205,621,1019]){
    person(g,[x,deck+.48,-757.4],-1.3,'walk')
  }
  for(let i=0;i<40;i++){
    const x=r(-1160,1134)
    if((x>100&&x<167)||(x>-453&&x<-329))continue
    n.tree(x,deck,-783+r(-8,10),r(29,61),false,false)
  }
  for(const x of [-1140,-825,-360,57,297,740,927,1118]){
    n.tree(x,deck,-448,r(53,82),false,true)
  }
  // A ventilated freight shed at the buffer end, clear of the siding.
  g.kit('shed',[-527,-7.3,-1068],[103,40,63],()=>{
    g.box(0,15,0,96,30,47,0x9a8769,M.wood)
    gable(g,30,102,55,11,0x6b6b60,0x473729)
    for(const x of [-33,0,33]){
      g.box(x,11.9,-24,24,22.8,1.47,0x654933,M.wood)
      for(let i=0;i<8;i++)g.box(x-10.5+3*i,11.86,-24.82,.32,22.84,.47,0x4a3627,M.wood)
    }
    g.sign(0,26.2,-24.34,28.4,4.47,'木曽倉庫',{bg:'#382d23',ink:'#f8efcf'},PI)
  },0,.021)
  for(let i=0;i<18;i++){
    const x=r(-670,-578),z=r(-1115,-1038)
    g.kit('shed',[x,-7.3,z],[9,7,8],()=>{
      g.box(0,3.52,0,8,7,7.6,tint(0x94673e,r(.87,1.15)),M.wood)
      for(const s of sides)g.box(s*2.48,3.52,0,.56,7.26,7.79,0x513822,M.wood)
    },0,.00045)
  }
}
