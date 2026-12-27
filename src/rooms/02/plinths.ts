import type {V3} from '../../core/geometry.ts'
import {M,type Shop} from '../../render/workshop.ts'
import {sole,thick} from './risers.ts'
import type {BridgePlan} from './bridgeplan.ts'

// Each seat is supplied by the stone shoe in the bridge builder. Follow its
// real bottom, including grade and the irregular height of the river bed.
export function foundation(g:Shop,{span,seats,supports,level,carrier}:BridgePlan){
  const bent=span.style==='wood'
  const c=seats[Math.floor(seats.length/2)].base[0]
  const postTop=Math.max(...seats.flatMap(f=>f.base.map(q=>q[1])))
  const h=postTop-sole
  const item=g.catalog.add('plinth',[c[0],sole+h/2,c[2]],[span.to-span.from,h,30],1,
    seats[Math.floor(seats.length/2)].p.a,[span.id,span.id],'Base-'+span.id)
  item.underCover=true
  let board=0,blocks=0
  g.use(item,()=>{
    const oak=0x976e47,larch=0xaf8258
    function column(x:number,z:number,y:number,a:number,width=20){
      const height=y-sole
      g.at([x,sole,z],a,()=>{
        g.box(0,9,0,thick,18,width+10,oak,M.veneer)
        g.box(0,(height+18)/2,0,thick,height-18,width,larch,M.veneer)
        for(const end of [-1,1]){
          g.box(0,height-13,width*.5*end,16,22,3.5,oak,M.veneer)
          g.cyl(0,height-12,(width*.5+2.12)*end,3.16,1.35,0x826952,M.zinc,[Math.PI/2,0,0])
        }
      })
      board+=height*width+180+154
    }
    if(bent){
      // Retain a sawn, curved carrier under the model piles when the
      // mountain lifts off. The legs support a continuous edgewise strip.
      for(const [i,{base,p}] of seats.entries()){
        const [x,,z]=carrier[i]
        if(i){
          const [u,,v]=carrier[i-1]
          g.beam([x,level-12,z],[u,level-12,v],24,oak,M.veneer,thick)
          board+=Math.hypot(x-u,z-v)*24
        }
        for(const [u,y,v] of base){
          g.at([u,level,v],p.a,()=>{
            g.box(0,(y-level)/2,0,12,y-level,base.length===1?16:7,0x9b9485,M.concrete)
          })
          blocks+=(y-level)*12*(base.length===1?16:7)
        }
      }
    }
    for(const {foot:[u,,v],yaw:a,width,length,top,seat,kind} of supports){
      const [x,y,z]=seats[seat].base[0],dy=top-sole
      // The lower helix sits directly beneath the first and fourth
      // masonry piers. Take the load beside the lining, never through it.
      if(kind==='cantilever'){
        const end:V3=[x,y-5,z]
        g.box(u,sole+dy/2,v,length,dy,width,larch,M.veneer)
        g.beam(end,[u,top-2,v],12,oak,M.veneer,thick)
        board+=dy*length+35*12
      }else if(kind==='block'){
        g.box(u,sole+dy/2,v,length,dy,width,0x8f816e,M.ashlar)
        g.box(u,y-5,v,8.16,13.34,12.43,0xa29480,M.ashlar)
        blocks+=(y-sole)*length*width
      }else{
        column(u,v,top,a,width-10)
        if(bent)continue
        g.at([x,y,z],a,()=>g.box(0,-4,0,thick,10,24,oak,M.veneer))
        board+=10*24
      }
    }
  })
  item.materials=[{sku:'timber',qty:board*1.12e-6}]
  if(blocks)item.materials.push({sku:'rock',qty:blocks*.00129})
}
