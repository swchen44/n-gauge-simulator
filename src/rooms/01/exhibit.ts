import * as T from 'three'
import { PI, rng, type V3 } from '../../core/geometry.ts'
import { M, Shop,tint } from '../../render/workshop.ts'
import { Stage } from '../../render/stage.ts'
import type { Layout } from '../../core/types.ts'
import { bents,hatches,cradles,cradleArea } from './bench.ts'
import { enamel,shoji,regulator,roomLighting } from './interior.ts'
import { controlTray } from './power.ts'
import type {Update} from '../../render/rails.ts'
import { mincho,sides } from './joinery.ts'

const walnut=0x462616,dark=0x27160e,gold=0xb48a48
function plaque(g:Shop,x:number,y:number,z:number,title:string,sub:string) {
  g.box(x,y,z,417,67,4,dark,M.veneer)
  g.box(x,y,z+3,410,62,3,gold,M.steel)
  g.sign(x,y+.42,z+4.73,398,55,title,{bg:'#19332f',ink:'#ecd99e',border:'#b9a377',font:mincho,size:120,secondary:sub})
  for(const s of sides)for(const t of sides)g.cyl(x+200*s,y+25*t,z+4.77,4.07,1.53,0xc8a45b,M.steel,[PI/2,0,0])
}
function boards(g:Shop,W:number,D:number){
  let start=-W/2
  for(const [i,h] of hatches.entries()){
    const west=h.x-h.w/2,east=h.x+h.w/2
    const north=h.z-h.d/2,south=h.z+h.d/2
    g.box((west+start)/2,-144,0,west-start,18,D,walnut,M.veneer)
    g.box(h.x,-144,(north-D/2)/2,h.w,18,north+D/2,walnut,M.veneer)
    g.box(h.x,-144,(south+D/2)/2,h.w,18,D/2-south,walnut,M.veneer)
    // Close-fitting lift-out covers, supported by ledges below the deck.
    g.box(h.x,-144,h.z,h.w-3.6,18,h.d-3.6,0x735142,M.veneer)
    g.sign(h.x,-153.49,h.z,220.71,51.42,'MINASE  /  '+(i+1)+'    ↑',{bg:'#283f36',ink:'#ecd6af'},[PI/2,0,0])
    for(const s of sides){
      g.box(h.x+s*h.w/2,-162.31,h.z,41,18,h.d+62,dark,M.veneer)
      for(const t of sides){
        g.box(h.x+t*116,-162.45,h.z+s*h.d/2,22,17,63,0x6b716a,M.zinc)
        g.cyl(h.x+t*116,-172.94,h.z+s*h.d/2,14,6,0xb89750,M.steel)
      }
    }
    start=east
  }
  g.box((W/2+start)/2,-144,0,W/2-start,18,D,walnut,M.veneer)
}
export function buildExhibit(stage:Stage,g:Shop,layout:Layout,updates:Update[]) {
  const r=rng(2292),[W,H,D]=layout.table
  const [rw,rh,rd]=layout.room
  const u=W/2,v=D/2
  g.kit('timber',[0,0,0],[W,H,D],()=>{
    boards(g,W,D)
    for(const s of sides){
      g.at([0,0,v*s],s===1?0:PI,()=>{
        g.box(0,-103,-8,W,145,15,walnut,M.veneer)
        g.box(0,-149,-11,W,43,22,dark,M.veneer)
        g.box(0,-138,-.72,W,3.2,1.4,gold,M.zinc)
        g.box(0,-32,-4.96,W,6.1,9.6,tint(walnut,1.26),M.veneer)
        g.box(0,-39,-1.02,W,1.71,1.81,gold,M.steel)
        for(let i=-4;i<=4;i++){
          const x=i*550
          g.cyl(x,-106,-.52,10.9,1,gold,M.steel,[PI/2,0,0])
          g.box(x,-106,-.021,6.23,.81,.11,0x453536,M.zinc,[0,0,r(0,PI)])
        }
        plaque(g,-298,-84,-5,'木 曽　・　水 瀬 川 駅','MINASEGAWA    /    1 : 150')
        for(const x of [-1780,-770,770,1780])g.box(x,-85,-.56,1.6,106.49,1.09,0x251814)
      })
      g.box(s*(u-8),-121,0,15,104,D,walnut,M.veneer)
      g.box(s*(u-2),-135,0,4,2.5,D,gold,M.steel)
      g.box(0,-207,s*(v-154),W-231,102,54,dark,M.veneer)
      g.box(0,-823,s*(v-154),W-231,81,54,0x472d20,M.veneer)
      for(const x of bents){
        const z=(v-154)*s
        g.box(x,-563,z,79,827,79,walnut,M.veneer)
        g.box(x,-978,z,87,27,87,0x363738,M.zinc)
        g.cyl(x,-994,z,65,12,0x191c1b)
        g.shadow(x,-H+.55,z,540,360,.76)
        g.beam([x,-466,z],[x,-236,z-s*295],46,dark,M.veneer)
        if(s===1)g.box(x,-205,0,67,108,D-308,dark,M.veneer)
      }
    }
    for(const {x,z,along,w} of cradles){
      g.at([x,-153,z],along?0:PI/2,()=>{
        for(const s of sides)g.box(0,-73,s*(w/2+9),18,146,18,dark,M.veneer)
        g.box(0,-155,0,18,18,w+36,walnut,M.veneer)
        for(const s of sides)g.cyl(0,-165,s*(w/2+9),5,2,0xb5936a,M.steel)
      })
    }
    controlTray(g,stage,updates)
  },0,1.15*(W*D/1e6+2*(W+D)*.17/1000+.18+cradleArea
    +hatches.reduce((n,h)=>n+2*41*(h.d+62)/1e6,0)
    +8*.827*.079*5+4*(W-231)*.10*3/1000+4*(D-308)*.11*4/1000+8*.384*.045*3))
  // The room is viewed as a cutaway when the orbit camera leaves it.
  const floor=g.catalog.add('shell',[0,-H,0],[rw,rh,rd],rw*rd/1e6)
  g.use(floor,()=>{
    g.box(0,-H-30,0,rw+14,57,rd+14,0x4a392e,M.room)
    const tiles=Math.ceil(rd/130)
    for(let i=0;i<tiles;i++){
      const d=rd/tiles
      const breaks=[-rw/2,-rw/2+560+i%3*400,-rw/2+2231+i%3*354,-rw/2+3754+i%3*429,rw/2]
      for(let k=0;k<4;k++){
        const x=(breaks[k]+breaks[k+1])/2
        g.box(x,-H-1,-rd/2+(i+.5)*d,breaks[k+1]-breaks[k]-1.8,2,d-1.49,tint(0xa88969,r(.79,1.088)),M.room)
      }
    }
  })
  for(let i=0;i<4;i++){
    const group=new T.Group(),shop=new Shop(stage.catalog,stage.materials,group,0,floor)
    const len=i%2?rd:rw,depth=(i%2?rw:rd)/2,rot=i*PI/2
    group.rotation.y=-rot
    group.position.set(Math.sin(rot)*depth,0,-Math.cos(rot)*depth)
    stage.wall(group,new T.Plane(new T.Vector3(Math.sin(rot),0,-Math.cos(rot)),153-depth))
    shop.box(0,rh/2-H,-23,len+30,rh,46,0xb4c9cc,i===2?M.emulsion:M.gallery)
    shop.box(0,-H+48,5,len,96,13,walnut,M.veneer)
    const trim=i===2?682:421
    shop.box(0,trim,8,len,17.62,16.5,0x80624e,M.veneer)
    for(const s of sides)shop.box(s*(len/2-22),rh/2-H,15,44,rh,35,0x614635,M.veneer)
    if(i!==2){
      shop.box(0,-479,11,len,891,20,0x435c58,M.gallery)
      shop.box(0,-25,22,len,43,54,0x795542,M.veneer)
      const n=i===0?14:9
      for(let j=0;j<=n;j++)shop.box(len*(j/n-.5),-475,26,28,881,18,0x354b46,M.gallery)
    }
    shop.box(0,rh-H-78,0,len,161,88,0xe3dccc,M.plaster)
    if(i===2){
      const dx=-layout.door.x
      shop.box(dx,46,7,layout.door.width,2092,28,0x66432d,M.veneer)
      shop.box(dx,531,26,517,533,18,0x273435,M.glass)
      shop.box(dx-303,-13,48,118,18,69,0xafa899,M.steel)
    }
    if(i===0)enamel(shop,819)
    if(i===1)shoji(shop)
    if(i===3)regulator(shop)
    shop.finish()
  }
  roomLighting(stage,floor,rw,rh-H,rd)
}
