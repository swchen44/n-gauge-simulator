import * as T from 'three'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {Shop,M,cast,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {S,H,lightwood,cream,teak,iron,brown,green,roof,visitor} from './craft.ts'
import {ground} from './land.ts'

const salt=0xf5f4ea,sand=0xc4ae85
cast('mk-heap',new T.ConeGeometry(.5,1,16))
function heap(g:Shop,x:number,y:number,z:number,s:number){
  g.shape('mk-heap',x,y+s*.185,z,s,s*.497,s*.91,salt,M.plaster)
  g.oval(x,y+s*.051,z,s*.883,s*.197,s*.813,0xece7d7,M.plaster)
  g.oval(x,y+s*.369,z,s*.128,s*.105,s*.156,0xf9f5e6,M.plaster)
}
function pool(g:Shop,x:number,z:number,w:number,d:number,n:number){
  const r=rng(n*296+591),dry=n%5===2
  const c=[0x789c94,0xbaaca1,0xe1d6c2,0x8ca9a0,0x8fa5a6][n%5]
  g.kit('mk-pan',[x,ground,z],[w,6.1,d],()=>{
    g.box(0,.26,0,w+.08,.52,d+.08,0xaa8962,M.soil)
    g.box(0,.57,0,w-4.93,.14,d-4.93,c,M.lacquer)
    if(!dry){
      // Use low-gloss mineral film in the pans. Their height differs from
      // the navigable canal, which has a separate live reflection pass.
      for(let j=0;j<14;j++){
        const u=-w/2+8+j*(w-12)/14
        g.box(u,.661,r(-d*.33,d*.33),r(1.12,3.42),.041,r(5,23),tint(c,r(.969,1.11)),M.lacquer)
      }
    }
    for(let j=0;j<4;j++){
      const side=j%2?1:-1,along=j<2,len=along?w:d
      g.at(along?[0,0,(d/2-2)*side]:[(w/2-2)*side,0,0],along?0:H,()=>{
        g.box(0,1.04,0,len,2.04,4.01,sand,M.soil)
        g.box(0,2.19,0,len,.37,2.93,0xc5aa78,M.sand)
        for(let k=0;k<len/9;k++)g.shape('bead',-len/2+4+k*9,1.36,.27,10.33,r(1.46,2.53),r(4.94,6.57),tint(sand,r(.86,1.07)),M.soil)
      })
    }
    for(let j=0;j<4;j++){
      const u=-w*.44+j*w*.269
      g.cyl(u,6.11,d/2-2,.51,r(9,16),lightwood,M.wood)
      if(n%3===0)g.tube([u,8.3,d/2-2],[u+w*.269,8.16,d/2-2],.11,cream,M.cable)
    }
    if(dry||n%5===4){
      const lines=dry?3:1
      for(let j=0;j<lines;j++)for(let i=0;i<9;i++){
        const u=(i-4)*20+r(-1,1),v=-d*.5+16+j*25+r(-1.16,1.16)
        heap(g,u,.77,v,r(13.91,18.21))
      }
      visitor(g,[31,.83,d*.29],.97,'wait',green,true)
      g.beam([30,6.83,d*.28],[38,.89,d*.31],.34,teak,M.wood)
      g.box(38,1.39,d*.31,.83,.98,7.21,teak,M.wood)
    }
  })
}
function windpump(stage:Stage,g:Shop,x:number,z:number,i:number,updates:Update[]){
  const yaw=i%2?.43:-.22
  const it=g.kit('mk-mill',[x,ground,z],[103,112,38],()=>{
    for(const k of S){
      g.tube([k*8,0,-4.71],[0,61.62,-4.74],2.64,teak,M.wood)
      g.tube([k*11,0,-18.6],[0,54,-4.74],1.92,brown,M.wood)
      g.tube([k*2,59.87,-9],[k*2,59.87,2],2.68,iron,M.steel)
    }
    g.tube([0,60.19,-15],[0,60.19,2],2.49,brown,M.wood)
    g.box(0,51.44,-6.19,11.44,1.21,8.26,lightwood,M.wood)
    for(let j=0;j<15;j++)g.box(-3,3.9+j*3.19,-2.87,6.21,.81,.7,teak,M.wood)
    g.tube([0,56,-11],[0,3.76,-12],.61,iron,M.steel)
    // A timber channel and buckets suggest the pond-to-pond lift.
    g.cyl(0,5.86,-11,5,3.71,teak,M.wood,[H,0,0])
    for(const k of S)g.beam([0,5.36,-11+2.17*k],[27,1.41,-11+k*2.17],.88,lightwood,M.wood)
    for(let j=0;j<11;j++)g.box(1.61+j*2.31,5.2-j*.32,-11,.56,1.28,4.14,teak,M.wood)
  },yaw)
  const rotor=new T.Group(),s=new Shop(stage.catalog,stage.materials,rotor,0,it)
  s.cyl(0,0,0,6.93,4.13,0x69513e,M.wood,[H,0,0])
  for(let j=0;j<6;j++)s.at([0,0,0],[0,0,j*PI/3],()=>{
    const c=tint(0xe1b779,1-.037*(j%4))
    s.tube([0,0,0],[0,48.21,0],.81,teak,M.wood)
    s.tube([0,47.82,0],[-41.42,23.91,0],.17,lightwood,M.cord)
    s.tube([1.72,6,.18],[21.71,35.27,-1.41],.21,brown,M.cord)
    s.tube([0,46.24,.28],[21.74,35.29,-1.41],.36,teak,M.wood)
    for(let q=0;q<6;q++){
      const p=(k:number,t:number):V3=>[1.03+(k*3.51-.91)*t,6.61+t*(39.41-k*1.76),.76-.35*k*t+1.92*t*Math.sin(k*PI/6)]
      s.face([p(q,0),p(q,1),p(q+1,1)],tint(c,.976+.02*q),M.awning)
    }
  })
  rotor.position.set(x,ground+60.19,z)
  rotor.rotation.order='YXZ';rotor.rotation.y=-yaw
  stage.sceneryMotion.add(s.finish())
  updates.push(r=>rotor.rotation.z=r.time*(.42+i*.037)+i*1.61)
}
export function saltworks(stage:Stage,g:Shop,updates:Update[]){
  let n=0
  for(const [z,d] of [[-858,112],[-744,112],[-426,123],[-301,123]])
    for(let j=0;j<7;j++)pool(g,-1776+j*204,z,202,d,n++)
  for(const [j,p] of [[-1607,-683],[-1018,-487],[-445,-686],[-1869,-359]].entries())windpump(stage,g,p[0],p[1],j,updates)
  for(const [x,z] of [[-1407,-537],[-734,-654],[-1791,-551],[-420,-526]]){
    g.kit('mk-shed',[x,ground,z],[124,44,51],()=>{
      g.box(0,14.44,0,116,28.89,42.16,brown,M.timberWall)
      roof(g,0,27.41,0,124,47.63,16.73,0x814e36,teak,0,true)
      for(const k of S){
        for(let i=-5;i<=5;i++)g.box(i*11,13.34,21.92*k,.92,26.71,1.82,lightwood,M.wood)
        g.box(0,9.26,k*22.3,27.11,18.51,2.26,0x34281f,M.dark)
      }
      for(let i=0;i<6;i++)heap(g,-34+i*13,1,23.76,14+i%3)
    })
  }
}
