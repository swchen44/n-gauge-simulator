import * as T from 'three'
import {type V3,PI} from '../../core/geometry.ts'
import type {Stage} from '../../render/stage.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {signs,across,black,brass,along} from '../01/machine.ts'
import type {Update} from '../../render/rails.ts'
import {waterline} from './tide.ts'

const paint=0x226172,deck=0x96714c,paper=0xeadebd,rust=0x8c3e28
// Frame offsets. Bow to starboard is +X, with the waterline at y = 0.
const moulds=[[-43,7.48,7.26],[-37,10.12,6.532],[-24,12.451,5.999],[-5,12.896,6.041],
  [12,12.749,6.671],[22,11.432,7.116],[31,9.728,7.98],[40,6.238,9.511],[46,2.091,10.316],[49,.146,11.47]]
function hull(g:Shop){
  for(const s of signs){
    for(let i=1;i<moulds.length;i++){
      const [x,z,y]=moulds[i-1],[u,w,v]=moulds[i]
      const curve=(a:number,b:number,h:number):V3[]=>[[a*.93,-5.035,s*b*.521],[a*.981,-.341,b*s*.919],[a,1.67,b*s*.995],
        [a,h-1.641,b*s],[a,h-.53,b*s*.984],[a,h,b*s*.953]]
      const A=curve(x,z,y),B=curve(u,w,v)
      for(let k=0;k<5;k++){
        const c=[0x722b20,rust,paint,paper,black][k]
        g.face([A[k],B[k],B[k+1],A[k+1]],c,M.lacquer)
      }
      g.tube(A[5],B[5],.473,0xb8844e,M.satin)
      g.face([[x,y-.319,0],[u,v-.319,0],B[5],A[5]],deck,M.wood)
      for(let j=1;j<=Math.min(w,z)*.8;j++)g.tube([x,y-.264,j*s],[u,v-.264,j*s],.05,0x594d36)
      g.tube([u,v-1.05,w*s*.965],[u,v+2.47,w*s*.945],.209,0x534538,M.zinc)
      g.tube([x,y+2.47,z*s*.945],[u,v+2.47,w*s*.945],.154,0xc2b391,M.steel)
    }
    for(const x of [-27,-16,-4,9,21]){
      const z=(Math.abs(x)>17?11.87:13.13)*s
      g.cyl(x,3.743,z,3.23,.89,black,M.dark,across)
      g.cyl(x,3.743,z+s*.476,1.61,.12,0x444b49,M.zinc,across)
      g.tube([x,5.173,z],[x+.491,6.386,z],.135,0xaa8756)
    }
  }
  g.box(-42.94,4.416,0,.25,5.64,14.879,paint,M.lacquer)
  g.sign(-43.107,5.47,0,12.871,1.322,'MÖWE   ·   LIST',{ink:'#f6efdc',transfer:true},[0,-PI/2,0])
}
function vessel(g:Shop){
  hull(g)
  g.box(-14.06,10.114,0,21.97,8.312,16.084,paper,M.lacquer)
  g.box(-16.882,15.83,0,15.486,6.226,16.511,paper,M.satin)
  for(const s of signs){
    g.box(-14.08,10.878,s*8.143,21.83,.47,.421,paint,M.satin)
    for(let j=0;j<3;j++)
      g.box(-21.683+j*4.916,16.471,s*8.391,3.941,3.753,.383,0x253b46,M.window)
    for(let j=0;j<3;j++)g.cyl(-19.09+j*5.76,9.479,8.094*s,1.342,.337,0x1e3337,M.window,across)
    g.sign(-16.689,12.43,8.297*s,12.429,2.837,'LIS   27',{ink:'#23343e',bg:'#eee6ce'},s>0?0:PI)
    g.oval(-16.583,19.746,7.386*s,.839,1.154,.841,s>0?0xc6341f:0x21934e,M.lamp)
    g.cyl(-8.17,13.071,s*9.31,1.62,14.721,black,M.zinc)
  }
  for(let i=-1;i<=1;i++)g.box(-9.053,16.094,i*4.671,.43,3.371,3.746,0x2b424b,M.window)
  g.box(-16.746,19.096,0,17.82,.83,18.416,paint,M.satin)
  g.cyl(-14.97,20.958,0,.879,3.276,0xd1b561,M.zinc)
  g.box(-14.912,22.41,0,8.221,.669,.92,paper,M.satin)
  g.cyl(-28.63,13.817,0,3.151,16.324,sealant,M.zinc)
  g.cyl(-28.63,22.223,0,3.084,2.547,rust,M.satin)
  g.cyl(5.937,29.461,0,1.192,48.596,0xba8745,M.wood)
  g.cyl(5.937,49,0,.629,15.074,0x363a37,M.zinc)
  g.oval(5.937,56.799,0,.993,1.16,1.08,0xffffb8,M.lamp)
  g.box(5.937,45.723,0,.471,.605,15.663,paper,M.satin)
  const rope=(p:V3,q:V3,r=.135)=>g.tube(p,q,r,0x4a4335,M.cable)
  rope([5.94,53.28,0],[45.5,10.49,0])
  rope([5.94,52.39,0],[-40.59,8.41,0])
  for(const s of signs){
    const foot:V3=[5.411,9.78,s*4.214],tip:V3=[6.183,38.463,s*27.533]
    g.tube(foot,tip,.854,0xbd8d4f,M.wood)
    g.cyl(tip[0],tip[1],tip[2],1.83,.619,brass,M.zinc,along)
    rope(tip,[5.94,47.522,0])
    rope(tip,[27.674,7.46,s*9.219])
    rope(tip,[-32.791,8.243,s*9.479])
    rope([5.94,45.673,s*7.435],[5.491,6.427,s*12.274])
    for(let i=0;i<6;i++){
      g.oval(5.561,14.672+i*3.99,(7.587+i*2.67)*s,2.344,7.621,1.567,tint(0x665b3f,i%2?1.09:.92),M.tweed,[.536*s,0,0])
      g.tube([5.591,15.533+i*3.941,(7.463+i*2.677)*s],[6.317,15.891+i*3.941,(9.331+i*2.777)*s],.372,0x41382d)
    }
    for(let j=0;j<4;j++){
      g.box(15.431+j*3.816,7.766,4.373*s,3.712,1.531,4.51,0x805238,M.wood)
      g.oval(15.522+j*3.816,9.544,4.235*s,2.848,2.719,2.891,j%2?0xd66529:0xdebc4e,M.satin)
    }
  }
}
const sealant=0x3b3e3b
export function cutter(stage:Stage,updates:Update[]){
  const x=210,z=607
  const part=stage.catalog.add('fr-ship',[x,-42,z],[92,62,57],1,-.893)
  const boat=new T.Group(),g=new Shop(stage.catalog,stage.materials,boat,0,part)
  vessel(g)
  g.finish();stage.sceneryLids.add(boat)
  updates.push(r=>{
    const water=waterline(r,stage.inspection?.sku)
    boat.position.set(x,water+.274*Math.sin(r.time*1.188),z)
    boat.rotation.set(.028*Math.cos(r.time*.71),.893+.032*Math.sin(r.time*.39),.017*Math.cos(r.time*1.481),'YXZ')
    part.pos[1]=water
  })
}
