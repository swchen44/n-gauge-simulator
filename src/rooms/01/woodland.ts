import { M,Shop,mix,tint } from '../../render/workshop.ts'
import { smooth,rng,clamp,PI } from '../../core/geometry.ts'
import { Ground,channel,riverWidth,fBm } from './terrain.ts'
import { Nursery } from './planting.ts'

// Keep the railway in view through gaps in the woods. Trees are distributed
// in stands, with young growth on the margins and darker cedars on the ridge.
function reserved(x:number,z:number) {
  const a=Math.abs(x)
  if(a<1137 && z>486 && z<919)return true
  if(x>-1135 && x<-967 && z>656)return true
  if(a<1266 && z>-803 && z<-421)return true
  if(x>-732 && x<-408 && z<-1002 && z>-1156)return true
  if(x>1842 && z>-380 && z<304)return true
  if(x>57 && x<636 && z>367 && z<489)return true
  if(a<748 && z>916)return true
  if(x<-1336 && Math.abs(z-channel(x))<riverWidth(x)+31)return true
  if(x<-2258 && z>-323 && z<300)return true
  return false
}
function forestCover(x:number,z:number,y:number) {
  const ridge=smooth(72,184,y)
  const n=fBm(x*1.14+500,z*.79)
  const thicket=fBm(x*2.6-271,z*2.15)
  let density=.36+ridge*.67+n*.85+thicket*.52
  if(Math.abs(x)>1125 && z>-873 && z<921)density+=.24
  if(x<-1450 && Math.abs(z-channel(x))<265)density+=.24
  if(x<-1950 && z>94 && z<401)density*=.38
  if(z>1021||z<-1004)density*=.68
  if(z>329 && z<434 && Math.abs(x)<1100)density*=.57
  return clamp(density,.016,1)
}
export function buildWoodland(g:Shop,n:Nursery,land:Ground) {
  const r=rng(905923)
  const steelGrey=0x80786a
  const outcrops=g.catalog.items.find(t=>t.sku==='rock')!
  const scatter=g.catalog.add('foliage',[0,79,0],[4936,26,2428],0)
  const slots=new Map<number,{x:number,z:number,crown:number}[]>()
  let flakes=0
  // Outcropping granite follows the direction in which the hill was cut.
  g.use(outcrops,()=>{
    for(let i=0;i<900;i++) {
      const x=r(-1787,1714),z=r(-454,631)
      const y=land.surface(x,z),d=land.high.at(x,z)
      if(reserved(x,z)||Math.abs(d)<39||y<1||land.low.at(x,z)<58)continue
      const dx=land.surface(x+8,z)-land.surface(x-8,z),dz=land.surface(x,z+8)-land.surface(x,z-8)
      if(Math.hypot(dx,dz)<12||fBm(x,z)<-.13)continue
      for(let j=0;j<r(3,13);j++){
        const u=x+r(-14,14),v=z+r(-11,11),k=r(6,19)
        const a=land.surface(u,v)
        if(Math.abs(land.high.at(u,v))<32)continue
        g.shape('boulder',u,a-k*.18,v,k*1.64,k*r(1.45,2.57),k*1.21,tint(steelGrey,r(.61,1.23)),M.cliff,
          [r(-.65,.57),Math.atan2(dx,dz)+r(-.38,.46),-.34])
      }
    }
  })
  // Inhibit a neighbourhood once a tree has been planted. It avoids the
  // rigid look of a planting grid without leaving clumps of coincident trunks.
  for(let i=0;i<19660;i++){
    const x=r(-2465,2465),z=r(-1214,1214)
    if(reserved(x,z))continue
    const y=land.surface(x,z)
    if(y<-64)continue
    const dist=Math.min(Math.abs(land.high.at(x,z)),land.low.at(x,z))
    const prob=forestCover(x,z,y)
    if(r()>prob*prob || dist<31)continue
    const evergreen=r()<.21+.45*smooth(56,185,y)+fBm(x-1317,z+865)*.64
    const h0=evergreen?r(63,136):r(32,103)
    const h=h0*(.86+.24*smooth(-.22,.53,fBm(x*2,z*2)))
    const height=clamp(h,evergreen?60:26,evergreen?149:126)
    const radius=(evergreen?.265:.421)*height
    if(dist<radius+15||Math.abs(x)+radius>2488||Math.abs(z)+radius>1238)continue
    const ix=Math.floor(x/80),iz=Math.floor(z/80)
    let ok=true
    for(let u=ix-1;u<=ix+1 && ok;u++)for(let v=iz-1;v<=iz+1 && ok;v++){
      const touch=slots.get(u*100+v)
      if(touch?.some(q=>Math.hypot(q.x-x,q.z-z)<(q.crown+radius)*(.82-.23*prob)))ok=false
    }
    if(!ok)continue
    const key=ix*100+iz
    if(!slots.has(key))slots.set(key,[])
    slots.get(key)!.push({x,z,crown:radius})
    const warm=clamp(.37+fBm(x*.9+711,z*1.51)*.89+r(-.36,.33))
    const vibrant=evergreen?mix(0x1e3826,0x486438,warm):mix(0x334c32,0x828839,warm)
    const clear=Math.min(2492-Math.abs(x),1242-Math.abs(z),dist-17.9)
    n.tree(x,y-.11,z,height,evergreen,(dist<74 || y<-16) && i%4===0,tint(vibrant,r(.82,1.12)),clear)
    const colour=mix(0x38492c,0x717b35,warm)
    g.use(scatter,()=>{
      for(let k=0;k<3;k++){
        const u=x+r(-radius,radius),v=z+r(-radius,radius)
        const dist=Math.min(land.low.at(u,v),Math.abs(land.high.at(u,v)))
        const w=Math.min(r(13,39),dist-17,2495-Math.abs(u),1245-Math.abs(v))
        if(dist<21||w<2)continue
        const y=land.surface(u,v)
        n.cluster(u,y+1.22,v,w,.61*w,tint(colour,r(.89,1.25)),3)
        flakes+=w*w*w*.000063
      }
    })
  }
  g.use(scatter,()=>{
    for(let i=0;i<9887;i++){
      const x=r(-2481,2481),z=r(-1230,1230)
      if(reserved(x,z))continue
      const y=land.surface(x,z)
      const distance=Math.min(land.low.at(x,z),Math.abs(land.high.at(x,z)))
      if(distance<22||y<-74||r()>.38+forestCover(x,z,y)*.65)continue
      const w=Math.min(r(9,32),distance-17,2495-Math.abs(x),1245-Math.abs(z)),h=w*r(.36,.78)
      const c=mix(0x33461f,0x909837,r(.02,.89))
      n.cluster(x,y+h*.26,z,w,h,c,4)
      flakes+=w*w*h*.000126
    }
  })
  scatter.qty=flakes
}
