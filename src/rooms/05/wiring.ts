import {offset,type V3} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import {feeders} from './tracks.ts'

type Run={route:V3[],turnout:false,anchor:V3,length:number,extension:number}
export const wiring=new Map<string,Run>()
for(const [i,{at,id}] of feeders.entries()){
  const {x,z}=at,u=593+i*22,y=-279-4*i,b=847-8*i
  const route:V3[]=[[u,-311,978],[u,y,b],[x,y,b],[x,y,z],[x,-1.8,z]]
  const length=route.reduce((l,[a,b,c],k)=>l+(k?Math.hypot(a-route[k-1][0],b-route[k-1][1],c-route[k-1][2]):0),0)
  const run:Run={route,turnout:false,anchor:offset(at,0,-1.8),length,extension:0}
  wiring.set(id,run)
  wiring.set('X-'+id,run)
}
export function cables(g:Shop){
  for(const {at,id,path} of feeders){
    const colour=path.id==='A'?0xb63424:0x306c94
    const {anchor,route,length}=wiring.get(id)!
    const feed=g.kit('bc-feed',anchor,[10,5,17],()=>{
      for(const k of [-1,1]){
        g.box(0,.34,k*4.775,9,.8,1.5,0x977254,M.steel)
        g.tube([0,.26,k*4.78],[k*.68,-8,k*.67],.85,k>0?colour:0x282734)
      }
    },at.a,1,undefined,id)
    feed.underCover=true
    const p=route[2],lead=g.catalog.add('bc-lead',p,[40,7,58],length*1.1/1000,0,undefined,'X-'+id)
    g.use(lead,()=>{
      for(const k of [-1,1]){
        const wire=route.map(([x,y,z]):V3=>[x+k*.68,y+k*.7,z+k*.67])
        for(let i=1;i<wire.length;i++)g.tube(wire[i-1],wire[i],1.49,k>0?colour:0x283649,M.cable)
      }
      for(const [x,y,z] of route.slice(1,-1))g.box(x,y-2,z,8,3,9,0xbda783,M.zinc)
    })
  }
  g.kit('bc-board',[670,-318,1037],[280,100,166],()=>{
    g.box(0,0,0,280,100,166,0x68462e,M.veneer)
    g.box(0,0,84,257,81,5,0x1d3d34,M.casework)
    // Two separate dials and feed banks, one for each DC loop.
    g.box(0,0,87,1,73,1,0xe2bd6b,M.steel)
    for(const [i,name] of ['A','B'].entries()){
      const x=i?63:-63
      const colour=i?'#862e25':'#17483e'
      g.sign(x,26,87,106,16,'BELLCOURT   •   '+name,{ink:'#f2db9a',bg:colour,border:'#dfb767',font:'Georgia'})
      g.cyl(x-31,-6,96,39,21,0x1a2122,M.steel,[Math.PI/2,0,0])
      g.cyl(x-31,-6,107,34,1.92,i?0x742824:0x216254,M.lacquer,[Math.PI/2,0,0])
      g.box(x-31,5,109,3.1,13,2,0xefdeba)
      for(let j=0;j<4;j++){
        const u=x+j*14+3
        g.cyl(u,-3,88,6.82,7,0xffaf61,M.lamp,[Math.PI/2,0,0])
        g.sign(u,-16,87,13,9,name+(j+1),{ink:'#fff6d4',bg:colour})
      }
    }
  })
}
