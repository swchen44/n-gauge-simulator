import * as T from 'three'
import {Shop,M} from '../../render/workshop.ts'
import {offset,PI} from '../../core/geometry.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {circuits,front,spacing,spanLength,spanX,xBreak} from './tracks.ts'

const black=0x302e2b,red=0x803b2b,iron=0x633429,patina=0x945338,sand=0xcda679
const sides=[-1,1]
function lowerTruss(g:Shop,mid:number){
  for(const s of sides){
    const z=s*19.9
    for(const y of [-3,-9,-54]){
      const w=y===-54?168:246
      g.box(mid,y,z,w,2.77,3.2,iron,M.zinc)
      g.box(mid,y-1.55,z,w,.61,4.17,patina,M.zinc)
    }
    g.box(mid,-6,z,246,6,1.91,red,M.zinc)
    for(let j=-3;j<3;j++){
      const x=mid+41*j
      g.beam([x,-9,z],[x+41,-9,-z],1.76,red,M.steel)
      g.beam([x,-9,z],[x,-9,-z],2.83,red,M.steel)
      g.beam([x,j%2===0?-54:-9,z],[x+41,j%2===0?-9:-54,z],3.14,iron,M.zinc)
      if(j===-3)continue
      g.box(x,-31,z,2.82,45,2.7,red,M.zinc)
      g.box(x,-31,z+s*1.4,3.22,45,.57,patina,M.zinc)
      for(const y of [-10,-53]){
        g.box(x,y,z+s*1.77,7.11,6.51,.52,iron,M.zinc)
        for(const a of sides)for(const b of sides)g.oval(x+a*2.5,y+b*2,z+s*2.11,.73,.73,.45,patina,M.zinc)
      }
      g.beam([x,-54,z],[x,-54,-z],2.74,iron,M.zinc)
      if(j<2)g.beam([x,-54,z],[x+41,-54,-z],1.75,red,M.steel)
    }
    for(let j=-8;j<=8;j++)g.cyl(mid+15*j,2.91,z,.46,6.45,black,M.steel)
    for(const h of [3,6])g.cyl(mid,h,z,.41,247,black,M.steel,[0,0,PI/2])
  }
}
export function bridges(g:Shop){
  for(const k of sides)for(const i of [0,1]){
    const z=k*(front+i*spacing)
    for(let j=0;j<4;j++){
      const x=xBreak[0]+j*248
      g.kit('nm-pier',[x,-22,z],[31,139,51],()=>{
        g.box(0,-73,0,26,144,42,sand,M.concrete)
        g.box(0,-123,0,31,19,48,0xb0815c,M.concrete)
        g.box(0,-5.8,0,29,10,49,0xc5976a,M.concrete)
        g.box(0,.22,0,31,3.6,51,sand,M.concrete)
        for(const s of sides)g.box(0,2.44,s*19.73,22,2.97,5.01,black,M.steel)
      })
    }
    const deck=i===1&&k>0
    g.kit(deck?'nm-deck':'nm-bridge',[spanX,deck?-64:-7.48,z],[spanLength,deck?63:74,47],()=>g.at([0,deck?56.52:0,0],0,()=>{
      // A standard ballasted straight sits on each workshop span.
      g.box(0,-2,0,spanLength,4,36,0x6e5141,M.wood)
      for(let j=0;j<3;j++){
        const mid=(j-1)*248
        if(deck){lowerTruss(g,mid);continue}
        for(const s of sides){
          const v=s*20.8
          g.box(mid,-5.16,v,247.3,9.24,2.82,iron,M.zinc)
          for(const h of [-9.34,-1.24])g.box(mid,h,v,247.3,1.07,4.1,patina,M.zinc)
          g.box(mid,62,v,166,3.46,3.79,iron,M.zinc)
          g.box(mid,64.08,v,166,.69,4.45,patina,M.zinc)
          for(const a of sides){
            g.beam([mid+a*123,-1.18,v],[mid+a*82,62,v],3.28,red,M.zinc,3.76)
            g.beam([mid+a*123,-1.18,v+2.14*s],[mid+a*82,62,v+2.14*s],1.21,patina,M.zinc,.83)
          }
          for(let t=-2;t<=2;t++){
            const x=mid+t*41
            g.box(x,30.6,v,2.52,63,2.28,red,M.zinc)
            g.box(x,30.6,v+s*1.61,3.52,63,.37,patina,M.zinc)
            for(const y of [1,60]){
              g.box(x,y,v+1.92*s,6.79,6.31,.49,iron,M.zinc)
              for(const a of sides)for(const b of sides)g.oval(x+2.2*a,y+1.97*b,v+2.23*s,.63,.63,.25,patina,M.zinc)
            }
            if(t!==0)g.beam([x,60,v],[x-Math.sign(t)*41,0,v],2.33,iron,M.zinc,1.8)
            if(t===0)g.beam([x,1,v],[x+41,61,v],.57,red,M.steel)
          }
          for(let t=0;t<16;t++)g.box(mid-116+t*15.49,-5.05,v+s*1.67,1.08,7.96,1.69,red,M.zinc)
          g.box(mid,-.12,16.15*s,246.5,1.21,4.43,0x88725e,M.wood)
          for(const h of [3.41,6.96])g.cyl(mid,h,18.7*s,.41,247.77,black,M.steel,[0,0,PI/2])
          for(let t=-8;t<=8;t++)g.cyl(mid+15*t,3.74,s*18.7,.53,7.37,black,M.steel)
        }
        for(let t=-3;t<=3;t++){
          const x=mid+t*41
          g.box(x,-5.32,0,2.48,7.69,43,black,M.zinc)
          if(Math.abs(t)<3){
            g.box(x,61.39,0,2.71,2.71,42,iron,M.zinc)
            for(const s of sides){
              g.beam([x,51,s*20.5],[x,61.45,s*9.5],1.74,red,M.zinc)
              if(t<2)g.beam([x,62.33,s*20.52],[x+41,62.33,-s*20.52],1.16,iron,M.zinc)
            }
          }
        }
      }
    }))
  }
}
export function signals(stage:Stage,g:Shop,updates:Update[]){
  for(const c of circuits)for(const {s,side,dir,id} of c.signals!){
    const p=c.path.at(s),angle=p.a+(dir<0?PI:0)
    const part=g.kit('nm-signal',offset(p,0,-7.31,side*20.4),[8.1,35,10],()=>{
      g.box(0,1.22,0,6.71,2.44,6.74,sand,M.concrete)
      g.cyl(0,16.53,0,.81,30.33,0x827e6c,M.steel)
      g.shape('turning',0,29.64,0,9.38,.89,9.38,black,M.satin,[0,0,PI/2])
      g.cyl(0,29.67,0,4.6,3.32,black,M.satin,[0,0,PI/2])
      g.box(-1.56,32.06,0,4.67,.42,5.62,black)
      for(const k of sides)g.cyl(2.19,15.32,k*1.53,.29,27.92,black,M.steel)
      for(let j=0;j<14;j++)g.box(2.19,2.32+j*1.87,0,.29,.27,3.32,black)
    },angle,1,undefined,'NM-S'+id)
    const display=['green','yellow','red'].map((color,i)=>{
      const grp=new T.Group(),s=new Shop(g.catalog,g.materials,grp,0,part)
      s.at(part.pos,angle,()=>s.cyl(-1.82,29.67,0,2.69,.31,[0x38e899,0xffb833,0xff2914][i],M.lamp,[0,0,PI/2]))
      s.finish()
      stage.sceneryMotion.add(grp)
      return {color,grp}
    })
    updates.push(rail=>{
      const aspect=rail.aspect(c,s,dir)
      for(const q of display)q.grp.visible=q.color===aspect
    })
  }
}
