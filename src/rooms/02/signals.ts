import * as T from 'three'
import {PI,offset,type V3} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {circuits} from './tracks.ts'
import type {Relief} from './relief.ts'

const steel=0x777972,dark=0x272c2a,black=0x161918,cream=0xe5ded0,sides=[-1,1]
// This miniature two-aspect circuit maps caution to a closed signal.
export function signals(g:Shop,stage:Stage,land:Relief,updates:Update[]){
  for(const c of circuits)for(const {id:label,s,dir,side} of c.signals??[]){
    const p=c.path.at(s)
    const [x,y,z]=offset(p,0,0,side*(c.id==='B'?21.84:20.43)),ang=p.a+dir*PI/2
    const pos:V3=[x,Math.max(land.height(x,z)-.83,y-10),z]
    const item=g.kit('413601',pos,[5.67,36.89,5.44],()=>{
      g.box(0,.97,0,4.95,3.42,4.91,0x867c6c,M.concrete)
      g.box(0,2.81,0,4.51,.51,4.28,dark,M.steel)
      g.cyl(0,15.38,0,1.32,25.3,steel,M.zinc)
      for(const t of sides)g.cyl(t*1.06,14.35,-1.35,.24,23,steel,M.steel)
      for(let k=0;k<15;k++)g.box(0,4.33+k*1.47,-1.35,2.14,.18,.21,steel,M.zinc)
      g.box(0,21.31,.14,3.04,5.84,1.34,cream,M.satin)
      g.sign(0,21.34,.84,2.72,5.12,label,{bg:'#e8e5d9',ink:'#181d1b',size:48},0)
      g.box(0,25.27,-.64,5.29,.61,4.07,steel,M.zinc)
      g.box(0,30.87,0,5.86,10.51,1.77,black,M.satin)
      g.box(0,30.87,.91,5.61,10.21,.21,cream,M.satin)
      g.box(0,30.87,1.06,5.09,9.66,.23,black,M.dark)
      for(const a of sides){
        const u=30.88+2.29*a
        g.cyl(0,u,1.39,3.7,1.11,dark,M.zinc,[PI/2,0,0])
        g.cyl(0,u,1.98,3.23,.14,a<0?0x3c2121:0x1e3434,M.lampLens,[PI/2,0,0])
        g.box(0,u+1.61,2.43,3.78,.3,2.85,black,M.zinc,[.18,0,0])
        for(const t of sides)g.box(t*1.83,u+1.14,2.39,.2,1.01,2.56,dark,M.zinc,[.26,0,0])
      }
    },ang,1,[c.name[0]+' · '+label,c.name[1]+' · '+label],'S-'+label)
    const lights=sides.map((d,k)=>{
      const lamp=new T.Group(),h=new Shop(stage.catalog,stage.materials,lamp,0,item)
      const col=k?0x55f5ae:0xff3516
      h.cyl(0,0,0,2.71,.19,col,M.lamp,[PI/2,0,0])
      h.shape('plane',0,0,.39,11.22,11.22,1,col,M.sprite)
      h.finish()
      lamp.position.set(...offset({x,y:pos[1],z,a:ang},0,30.88+2.29*d,2.19))
      lamp.rotation.y=-ang
      stage.moving.add(lamp)
      return lamp
    })
    updates.push(r=>{
      lights[1].visible=r.aspect(c,s,dir)==='green'
      lights[0].visible=!lights[1].visible
    })
  }
  g.finish()
}
