import {clamp,lerp} from '../../core/geometry.ts'
import type {Installation} from '../../core/types.ts'
import {circuits,spans,width,depth,hallRoof,cafeRoof} from './tracks.ts'

// A light height map for the camera. Reuse the mountain vertices already
// sampled for the mesh. The slopes are too steep to infer from a map view
// of the tracks alone. Trees have a tapered crown, houses a pitched roof.
const step=8,nx=width/step+3,nz=Math.ceil(depth/step)+3
export const heightGrid={step,nx,nz,x0:-width/2-step,z0:-depth/2-step}
const roofs=new Set(['37410','23-245A','232232','232234','272530','chalet','hotel','haus','kirche','burg','mill','schuppen','halle','fenster'])
const trees=new Set(['24-564','24-565','24-566','24-567'])
const u=(x:number)=>(x+width/2)/step+1,v=(z:number)=>(z+depth/2)/step+1

export class Canopy {
  private map=new Float32Array(nx*nz).fill(-200)
  private put(i:number,j:number,y:number){
    const k=i+j*nx
    if(this.map[k]<y)this.map[k]=y
  }
  ground(x:number,y:number,z:number){
    this.put(Math.round(u(x)),Math.round(v(z)),y)
  }
  plant(items:Installation[]){
    // A grass tuft has only a few mm of relief. A sight line that crosses
    // the nearest raised track bed will show just the side of the rail.
    for(const c of circuits)for(let s=0;s<c.path.length;s+=4){
      if(c.tunnel.some(([a,b])=>s>a&&s<b)||spans.some(q=>q.route===c&&s>=q.from&&s<=q.to))continue
      const p=c.path.at(s),sn=Math.sin(p.a),cs=Math.cos(p.a)
      for(const d of [-6,0,6])this.ground(p.x-d*sn,p.y+.6,p.z+d*cs)
    }
    for(const {sku,pos:[x,y,z],size:[a,h,b],yaw} of items){
      const tree=trees.has(sku)
      if(!tree&&!roofs.has(sku))continue
      const pine=sku==='24-566'||sku==='24-567'
      // A broadleaf crown has an almost horizontal shoulder. Include one
      // half cell for the protruding sprays beyond the nominal tree size.
      const crown=a*(pine?.52:.559)+(pine?1.8:3.9)
      const radius=tree?crown:Math.hypot(a+12,b+12)*.53,cs=Math.cos(yaw),sn=Math.sin(yaw)
      const x0=u(x),z0=v(z)
      for(let i=Math.ceil(u(x-radius));i<=u(x+radius);i++)
        for(let j=Math.ceil(v(z-radius));j<=v(z+radius);j++){
          const dx=(i-x0)*step,dz=(j-z0)*step
          if(sku==='23-245A'){
            const along=dx*cs+dz*sn,across=dz*cs-dx*sn
            const q=hallRoof,c=cafeRoof,l=Math.abs(across-q.z)
            if(Math.abs(along-q.x)<=q.w*.5+q.eave+5 && l<=q.d*.5+q.eave+5){
              const rise=q.rise*clamp(1-l/(q.d*.5+q.eave))
              this.put(i,j,y+q.h+rise+8)
            }
            if(Math.abs(along-c.x)<=c.w*.5+5 && Math.abs(across-c.z)<=c.d*.5+5)
              this.put(i,j,y+c.h+2)
            continue
          }
          const dist=tree?Math.hypot(dx,dz)/crown:2*Math.max(Math.abs(dx*cs+dz*sn)/(a+12),Math.abs(dz*cs-dx*sn)/(b+12))
          if(dist<=1)this.put(i,j,y+h*(1-(pine?.56*dist:tree?.29*dist**3:.2*dist)))
        }
    }
  }
  height=(x:number,z:number)=>{
    const a=u(x),b=v(z)
    if(a<0||a>=nx-1||b<0||b>=nz-1)return -200
    const i=Math.floor(a),j=Math.floor(b),k=i+nx*j,m=this.map
    return lerp(lerp(m[k],m[k+1],a-i),lerp(m[k+nx],m[k+nx+1],a-i),clamp(b-j))
  }
}
