import * as T from 'three'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {PI,rng,offset,type V3} from '../../core/geometry.ts'
import {person,type Action} from '../01/figures.ts'
import {across,signs} from '../01/machine.ts'
import {base,circuits} from './tracks.ts'

const wood=0x754627,metal=0x434240,linen=0xe9dec6,red=0xb3392e
const paint=[0x30414e,0xe6d8b1,0x644639,0xbca28a,0x67695c,0x583d47,0x343f4c,0x9c5736,0x363532]
function cart(g:Shop){
  g.box(0,3.33,0,12.14,.931,6.814,wood,M.wood)
  g.cyl(0,2.68,0,.846,9.16,metal,M.zinc,across)
  for(const s of signs){
    g.box(2.829,4.006,s*3.07,18.919,.588,.583,wood,M.wood)
    for(let j=0;j<3;j++)g.box(0,4.481+j*.982,s*3.141,11.941,.867,.314,wood,M.wood)
    for(const k of signs)g.box(k*5.044,5.165,s*3.031,.438,3.69,.586,metal,M.zinc)
    g.cyl(0,2.682,s*4.292,.917,1.194,wood,M.wood,across)
    const rim=(a:number):V3=>[2.521*Math.cos(a),2.682+2.521*Math.sin(a),s*4.144]
    for(let j=0;j<16;j++){
      const angle=j*PI/8
      if(j%2===0)g.tube([0,2.682,s*4.144],rim(angle),.199,0x80543a,M.wood)
      g.tube(rim(angle),rim(angle+PI/8),.37,metal,M.zinc)
    }
  }
  for(const j of [-1,0,1]){
    const u=j*3.771,h=j===0?4.814:3.352
    g.box(u,4.213+h*.5,0,3.448,h,5.175,j===0?0x9a5634:0x684732,M.upholstery)
    for(const s of signs)g.box(u,4.211+h*.5,s*1.68,3.51,h+.061,.177,0xb89754,M.upholstery)
    g.box(u,4.429+h,0,.179,.407,1.536,metal,M.steel)
  }
}
export function ceremony(stage:Stage){
  const event=new T.Group()
  const g=new Shop(stage.catalog,stage.materials,event,0)
  stage.sceneryLids.add(event)
  const r=rng(19270601)
  g.kit('fr-fest',[-1006,4.36,81],[166,34,39],()=>{
    for(let j=-2;j<=2;j++){
      const x=j*38
      g.cyl(x,14.125,-12,1.09,28.29,wood,M.wood)
      g.oval(x,28.291,-12,1.857,1.996,1.857,0xe7c991,M.zinc)
      if(j===2)break
      const sag=(t:number):V3=>[x+38*t,27.489-4.663*Math.sin(t*PI),-12]
      for(let k=0;k<12;k++){
        const p=sag(k/12),q=sag((k+1)/12)
        g.tube(p,q,.389,0x314223,M.wood)
        g.shape('bead',p[0],p[1]-.062,-12,4.89,1.912,2.336,tint(0x435932,r(.65,1.17)),M.hedge)
        g.face([p,[p[0]+1.394,p[1]-r(3.66,5.68),-11.31],q],[0x385983,linen,red][k%3],M.upholstery)
      }
    }
    g.sign(56.6,19.491,-11.48,41.41,5.822,'1. JUNI 1927',{ink:'#632f1d',bg:'#f1ddab',font:'Georgia'})
    for(const s of signs){
      g.tube([s*18.1+56.6,22.04,-11.48],[s*18.1+56.6,27.151,-12],.181,wood,M.wood)
    }
    const actions:Action[]=['wave','child','wave','wait','guard','wave','bag','clerk','wait']
    for(let i=0;i<32;i++){
      // Leave the nameboard and the stationmaster's lamp visible.
      const x=(i-15.5)*4.498+r(-.51,.52)
      if(Math.abs(x+42)<11||Math.abs(x+6.8)<2.23)continue
      const mode=actions[i%actions.length]
      person(g,[x,.102,r(12.142,15.113)],r(-.67,.24),mode,paint[Math.floor(r(0,paint.length))],undefined,undefined,true)
      if(i%3===2){
        const y=mode==='child'?9.393:13.739
        g.cyl(x+1.248,y-3.71,14,.134,7.477,wood,M.wood)
        for(let j=0;j<3;j++)g.box(x+2.981,y-j*.755,14,3.587,.775,.092,[0x385983,linen,red][j],M.upholstery)
      }
    }
    g.at([-64,0,.22],.079,()=>cart(g))
    person(g,[-49.623,0,-3],-.78,'porter',0x394333,undefined,undefined,true)
    person(g,[67.581,0,-.91],.82,'camera',0x382c24,undefined,undefined,true)
  })
  g.finish()
  return event
}

// Aspect detection is shared with the overhead railway diagram. The signal
// masts stand outside both loading gauges, never in the 33 mm gap.
export function departures(g:Shop,modern:T.Group,updates:Update[]){
  const ink=0x272a27,steel=0x969388
  for(const c of circuits)for(const {s,dir,side,id} of c.signals??[]){
    const p=c.path.at(s),yaw=p.a+PI*dir/2
    const pos=offset(p,0,base,side*18.99)
    const item=g.kit('fr-signal',pos,[7,37,6.21],()=>{
      g.box(0,.341,0,6.455,1.411,5.936,steel,M.concrete)
      g.cyl(0,14,0,1.207,28,0x677065,M.steel)
      g.box(0,29.551,.911,5.317,14.629,1.812,ink,M.satin)
      g.box(0,15.138,.782,2.061,7.112,.361,linen,M.satin)
      g.box(0,15.138,.997,1.883,3.33,.19,red,M.satin)
      g.sign(0,20.771,1.142,4.234,2.171,id,{bg:'#221e1a',ink:'#fff4de'})
      for(let i=0;i<3;i++){
        g.cyl(0,25.29+4.37*i,1.97,2.613,.43,0x131617,M.dark,across)
        g.box(0,26.969+4.37*i,3.11,3.451,.447,3.111,ink,M.satin,[.121,0,0])
      }
      for(const k of signs)g.cyl(k*1.112,14.89,-1.111,.312,26.317,steel,M.steel)
      for(let k=0;k<12;k++)g.box(0,2.71+2.119*k,-1.141,2.412,.267,.341,steel,M.steel)
    },yaw)
    const bulbs=['yellow','red','green'].map((aspect,i)=>{
      const node=new T.Group(),b=new Shop(g.catalog,g.materials,node,0,item)
      const col=[0xffad23,0xff3023,0x26ffac][i],h=25.29+4.37*i
      b.cyl(0,h,2.273,2.017,.412,col,M.lamp,across)
      b.shape('plane',0,h,2.56,12.317,12.317,1,col,M.sprite)
      b.finish();modern.add(node)
      node.position.set(...pos);node.rotation.y=-yaw
      return {aspect,node}
    })
    updates.push(r=>{
      const state=r.aspect(c,s,dir)
      for(const b of bulbs)b.node.visible=b.aspect===state
    })
  }
}
