import {rng,type V3} from '../../core/geometry.ts'
import {Shop,M,tint,mix} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {width,depth,river,bridgeLeft,bridgeRight,front,back,canalX,gateX} from './tracks.ts'
import {S,H,teak,steel} from './craft.ts'

export const ground=-7.28,water=-26
export const channels=[[bridgeLeft,bridgeRight],river] as const
export function height(x:number,z:number){
  if(Math.abs(z)>depth/2||Math.abs(x)>width/2)return -195
  if(channels.some(([a,b])=>x>a&&x<b))return water
  return Math.abs(z-front)<51&&x>=-1730&&x< -456?0:ground
}
function surface(stage:Stage,g:Shop,a:number,b:number,i:number){
  const x=(a+b)/2,w=b-a,r=rng(681+i),y=water
  const item=g.catalog.add('water',[x,water,0],[w,1,depth],w*depth/1000)
  g.use(item,()=>{
    const edge=i?0x879378:0x7c8d61,deep=i?0x416f70:0x476d56
    g.box(x,y-.48,0,w,.77,depth,deep,M.lacquer)
    // Modelled gel stops exactly at the polished vertical fascia.
    const rows=54,cols=9
    const at=(u:number,v:number):V3=>[a+w*u/cols,y,-depth/2+v*depth/rows]
    const pigment=(u:number,v:number)=>tint(mix(edge,deep,Math.min(1,Math.min(u,cols-u)/2.39)),1+.037*Math.sin(v*.86+u*.63))
    for(let v=0;v<rows;v++)for(let u=0;u<cols;u++){
      const corners=[[u,v],[u,v+1],[u+1,v+1],[u+1,v]]
      g.face(corners.map(([u,v])=>at(u,v)),corners.map(([u,v])=>pigment(u,v)),M.water,[[.126,0],[.123,0],[.14,0],[.13,0]])
    }
    for(let j=0;j<12;j++)stage.resin.include(a,-depth/2+j*depth/12,b,-depth/2+(j+1)*depth/12,y)
    for(const k of S){
      const l=x+k*(w*.5-1.04)
      g.box(l,-17.16,0,2.07,19.24,depth,0x907662,M.shoring)
      g.box(l,-7.52,0,2.14,.89,depth,0xb4a790,M.concrete)
      for(let j=0;j<95;j++){
        const s=(j-47)*19.63
        g.box(l-1.41*k,-16.83,s,1.15,18.61,1.44,0x5f5744,M.wood)
        if(j%3===1&&!i){
          for(let q=0;q<6;q++)g.shape('boulder',l-k*r(3,5.47),water+1,s+q*1.61,r(3,8),r(1,4),r(2,6),tint(0x4b6326,r(.72,1.21)),M.hedge)
        }
      }
    }
  })
}
function span(g:Shop,z:number,n:number){
  const len=bridgeRight-bridgeLeft
  g.kit('mk-span',[canalX,-4.21,z],[len,19.5,33.4],()=>{
    for(const k of S){
      g.box((len/2-4.8)*k,-11.02,0,9.51,22.02,35.64,0xa89879,M.ashlar)
      g.box(k*len/2,-5.26,0,3.5,4.86,33.71,0xc4af90,M.concrete)
      g.box(0,-2.67,k*6.38,len,5.31,1.35,0x406275,M.zinc)
      for(const h of [-5.31,-.11])g.box(0,h,k*6.38,len,.39,2.81,0x4f7480,M.zinc)
      g.box(0,.16,k*13.48,len,1.1,6.17,teak,M.wood)
      for(let j=0;j<=18;j++){
        const x=(j/18-.5)*(len-1.61)
        g.box(x,3.41,k*16.14,.59,6.46,.55,steel,M.zinc)
        g.box(x,-2.61,k*7.37,.57,5.16,1.27,0x5d7885,M.zinc)
        g.box(x,-.59,k*8.53,.98,.71,16.64,0x3d5261,M.zinc)
        g.beam([x,-4.73,k*7.61],[x,-.78,k*15.47],.51,steel,M.zinc)
      }
      for(const h of [3.82,6.57])g.box(0,h,k*16.13,len,.43,.56,steel,M.steel)
    }
  },0,1,undefined,'MK-K'+n)
}
export function lane(g:Shop,x:number,z:number,w:number,d:number,lines=true,axis=false){
  const l=axis?d:w,b=axis?w:d
  g.kit('mk-lane',[x,ground,z],[l,1.11,b],()=>{
    g.box(0,.17,0,l,.34,b,0x736e68,M.asphalt)
    for(const k of S){
      g.box(0,.53,k*(b/2-2.38),l,1.01,4.76,0xc1b09a,M.concrete)
      g.box(0,.37,k*(b/2-6.74),l,.084,.51,0xf7e1ba,M.paint)
    }
    if(lines)for(let j=-l*.5+13;j<l*.5-12;j+=24)g.box(j,.37,0,13,.083,.83,0xe6c07c,M.paint)
  },axis?H:0,l/1000)
}
export function terrain(stage:Stage,g:Shop){
  for(const [a,b] of [[-width/2,bridgeLeft],[bridgeRight,river[0]],[river[1],width/2]]){
    const w=b-a,x=(a+b)/2
    g.kit('mk-land',[x,ground,0],[w,19.52,depth],()=>{
      g.box(0,-9.78,0,w,19.56,depth,a<900?0x849145:0x919451,M.flock)
      for(const side of S)g.box(0,-10.16,side*(depth/2-.04),w,19.72,.126,0x735134,M.veneer)
    },0,w*depth/1e6)
  }
  channels.forEach(([a,b],i)=>surface(stage,g,a,b,i))
  span(g,front,1);span(g,back,2)
  // Recesses in town are paved independently from the removable shophouses.
  for(const [x,z,w,d,c] of [
    [-1340,474,1152,313,0xb8ae92],[-796,651,719,386,0xb5a68d],[-1840,35,436,455,0xcbb98b],
    [463,-41,343,609,0xab9b83],[1151,-77,470,576,0xada18e],[1550,491,719,298,0xbbae96],
    [1594,-172,1003,752,0xb2ad95],[-1821,711,506,319,0xb8a982]
  ])g.kit('mk-paving',[x,ground,z],[w,.17,d],()=>g.box(0,.064,0,w,.13,d,c,M.concrete),0,w*d/1e6)
  lane(g,-1334,367,1344,59)
  lane(g,-935,735,1374,62)
  lane(g,gateX,432,61,139,true,true)
  lane(g,gateX,709,61,206,true,true)
  lane(g,-1864,18,67,544,true,true)
  lane(g,445,-44,61,625,true,true)
  lane(g,1110,-61,62,502,true,true)
  lane(g,1576,667,895,70)
  lane(g,1564,308,922,65)
  lane(g,1631,-246,956,69)
  lane(g,1451,2,66,925,true,true)
  lane(g,1814,32,66,875,true,true)
}
