import * as T from 'three'
import {offset,smooth} from '../../core/geometry.ts'
import {circuits,width,depth,vaultFlare} from './tracks.ts'
import type {Stage} from '../../render/stage.ts'
import {windowLight} from './aperture.ts'

// Board counts are a purchase estimate per building, not a count of GLSL
// lights. A board may illuminate several windows through one diffuser.
// Lamps on platforms, street lights, signals and coaches are separate.
export const houseBoards:Record<string,number>={
  chalet:1,'232232':2,'232234':1,hotel:2,haus:2,'37410':3,'23-245A':2,mill:1,schuppen:1,kirche:2,burg:3
}
export function houseLights(stage:Stage){
  for(const item of stage.catalog.items){
    const qty=houseBoards[item.sku]
    if(!qty)continue
    ;(item.materials??=[]).push({sku:'6006',qty})
    const {sku,pos:[x,y,z],yaw:a,size:[w,,d]}=item
    const light=(u:number,v:number,s:number,r:number)=>stage.light(offset({x,y,z,a},u,v,s),r)
    // Keep the warm falloff tight around the eaves. Station windows and
    // shop displays already have their own interior sources.
    if(sku==='chalet'||sku==='232234'||sku==='232232'||sku==='hotel'&&d<70)
      light(-.18*w,11.2,d*.5-3,sku==='232232'?31:23)
    if(sku==='mill')light(11,12,30,25)
    if(sku==='schuppen')light(5,9,7,13)
    if(sku==='kirche')light(-52,58,5,25)
    if(sku==='burg'){
      light(36,54,-5,28)
      light(-13,26,10,22)
    }
  }
  stage.arrangeLights()
  stage.uniform.tBores.value=tunnelLight()
}

// Four elevation ranges overlap in plan. Store cover and railhead height
// per range, so the first 60 mm of a bore cannot darken an upper bridge.
// Both the full shader and the economy headlight pass sample this same map.
export function tunnelLight(){
  const w=608,d=304
  const layer=4*w*d,data=new Uint8Array(2*layer)
  const step=width/w
  for(const route of circuits)for(const [a,b] of route.tunnel){
    for(let s=a-12;s<=b+12;s+=3){
      const p=route.path.at(s)
      const channel=p.y<30?0:p.y<100?1:p.y<220?2:3
      const u=(p.x+width/2)/step-.5,v=(p.z+depth/2)/step-.5
      const r=28+23.4*vaultFlare(route,s)
      const sn=Math.sin(p.a),cs=Math.cos(p.a)
      // The height extends beyond the footprint to keep its boundary
      // stable under bilinear filtering at a sloping portal.
      const range=(r+9)/step
      for(let i=Math.max(0,Math.ceil(u-range));i<=Math.min(w-1,u+range);i++)
        for(let j=Math.max(0,Math.ceil(v-range));j<=Math.min(d-1,v+range);j++){
          const at=4*(j*w+i)+channel
          const dx=(i-u)*step,dz=(j-v)*step,along=cs*dx+sn*dz
          if(Math.abs(along)>2.15)continue
          const z=Math.abs(cs*dz-sn*dx)
          data[layer+at]=Math.round(p.y/2)
          if(z>r)continue
          const t=s+along,shade=smooth(r,r-5.5,z)
          const daylight=channel===1&&p.z< -565?windowLight(p.x+dx,p.z+dz):1
          const dark=smooth(-4,94,Math.min(t-a,b-t))*daylight
          data[at]=Math.max(data[at],Math.round(shade*dark*255))
        }
    }
  }
  const map=new T.DataTexture(data,w,d*2,T.RGBAFormat,T.UnsignedByteType)
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
