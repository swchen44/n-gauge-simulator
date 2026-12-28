import * as T from 'three'
import type {Stage} from '../../render/stage.ts'
import {smooth} from '../../core/geometry.ts'
import {width,depth,tunnels,path} from './tracks.ts'

// Shade by height as well as plan coordinates so a train in the spiral
// cannot darken a second train or a roof on a different level. Each
// upper texel encodes 2.5 mm, enough for the topmost bore at 522 mm.
export function caveLight(stage:Stage){
  const w=640,d=320,res=width/w,size=w*d*4
  const data=new Uint8Array(2*size)
  for(const [a,b] of tunnels)for(let s=a-9;s<b+10;s+=2.68){
    const p=path.at(s)
    const u=(p.x+width/2)/res-.5,v=(p.z+depth/2)/res-.5,si=Math.sin(p.a),co=Math.cos(p.a)
    const ch=p.y<137?0:p.y<300?1:p.y<410?2:3
    for(let i=Math.ceil(u-5);i<=u+5;i++)for(let j=Math.ceil(v-5);j<=v+5;j++){
      const dx=(i-u)*res,dz=(j-v)*res
      const across=Math.abs(dx*si-dz*co),along=dx*co+dz*si
      if(Math.abs(along)>1.82||across>31.01)continue
      const idx=4*(i+j*w)+ch
      data[size+idx]=Math.round(p.y/2.5)
      const dark=smooth(-5,74,Math.min(s+along-a,b-s-along))*smooth(24,17,across)
      data[idx]=Math.max(data[idx],Math.round(255*dark))
    }
  }
  const map=new T.DataTexture(data,w,d*2,T.RGBAFormat,T.UnsignedByteType)
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  stage.uniform.tBores.value=map
  stage.uniform.uBoreScale.value.z=637.5
}
