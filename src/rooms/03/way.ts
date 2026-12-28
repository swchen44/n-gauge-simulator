import * as T from 'three'
import {PI,offset,pos,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {flexBed,type Update} from '../../render/rails.ts'
import type {Stage} from '../../render/stage.ts'
import {path,folds,flex,inTunnel,tails,tunnels} from './tracks.ts'
import {partial,cuts,toes,straightLength,split,yards} from './alignment.ts'

const sides=[-1,1],railGrey=0x464338
export function track(g:Shop,stage:Stage,updates:Update[]){
  for(const cut of cuts){
    const {line,start,end,length,sections,stock,key}=cut
    const mid=line.at((start+end)/2),mm=length.toFixed(1)
    const item=g.catalog.add(flex,pos(mid),[length,7.34,26.8],length/1000,mid.a,
      [key+' · 第 '+stock+' 支 · '+mm+' mm',key+' · #'+stock+' · '+mm+' mm'],key)
    if(line===path&&inTunnel((start+end)/2))item.underCover=true
    for(const [j,p] of sections.entries())flexBed(g,p,item,!j,j===sections.length-1)
  }
  for(const [i,s] of toes.entries()){
    const p=path.at(s),centre=path.at(s-straightLength*.5)
    const item=g.catalog.add('afr-points',pos(centre),[straightLength,9,37],1,p.a,undefined,'SW-'+(i+1))
    const entry=path.named('ridge'+(i+1)),out=path.named('point'+(i+1))
    flexBed(g,partial(entry,s-straightLength,s),item)
    flexBed(g,partial(out,out.s,out.s+split),item)
    const z=i%2?-1:1
    g.use(item,()=>g.along(p,()=>{
      // Long timber bearers below both rails, counterweight and lever.
      for(let j=0;j<29;j++)g.box(-j*5-2,-3.62,Math.pow(j/28,2)*12.9*z,1.88,1.16,20+25*(j/28)**2,0x453a2e,M.wood)
      g.box(-7,-1.6,-z*16,12,3.4,6,0x273133,M.zinc)
      for(let k=0;k<3;k++)g.box(-7+k*5,-1.8,0,1.22,.61,29,0x342f28,M.steel)
      g.cyl(-8,3.24,-z*15.9,.88,8.4,0x493d26,M.steel)
      g.box(-8,7.29,-z*15.9,3.15,3.91,2.18,0xe1b735,M.paint)
      g.box(-8,7.33,-z*15.9,3.2,1.38,2.2,0x2a211c)
      g.box(-91,-.84,-z*3.3,23,1.7,.47,0x786952,M.rail)
    }))
    const node=new T.Group(),blade=new Shop(g.catalog,g.materials,node,0,item)
    for(const k of sides)blade.box(-22,-.9,k*4.25,45,1.72,.36,0xafa894,M.steel)
    blade.box(-7,-.91,0,1,.91,21,0x826e5c,M.rust)
    blade.finish();stage.moving.add(node)
    node.position.set(...pos(p));node.rotation.y=-p.a
    updates.push(rail=>{
      const t=rail.active
      const branch=t&&(t.s===folds[i]&&t.hold<1.6?t.dir>0:(t.leg??0)>i)
      node.rotation.y=-p.a+(branch?z*.041:0)
    })
  }
  for(const [i,p] of [path.start,path.end,...tails.map(t=>t.end),...yards.flatMap(q=>[q.start,q.end])].entries()){
    const yaw=p.a+((i===0||i>=6&&i%2===0)?PI:0)
    g.kit('afr-end',pos(p),[16,12,23],()=>{
      for(const k of sides){
        g.beam([-8,.83,5*k],[.3,6.6,5*k],1.3,railGrey,M.steel)
        g.box(0,1.76,5*k,2.4,12.13,2.25,0x54584d,M.steel)
      }
      g.box(-.56,5.24,0,2,3.73,18.6,0xb75335,M.wood)
      for(const q of [-2,-1,0,1,2])g.box(-1.67,5.26,q*3.55,.31,3.6,1.32,0xe2d1ae)
      g.box(0,9.37,0,1,4.38,4.38,0xdfdfc8)
      for(const k of sides)g.beam([-.55,7.45,-k*1.88],[-.55,11.28,k*1.88],.58,0x242625)
    },yaw)
  }
  g.finish()
}
function rockLining(g:Shop,a:number,b:number){
  const n=Math.ceil((b-a)/13)
  const arc=(s:number):V3[]=>{
    const p=path.at(s),r=16.34
    const pts=[offset(p,0,-10.9,-r)]
    for(let i=0;i<=14;i++){
      const t=i*PI/14
      pts.push(offset(p,0,17.72+r*Math.sin(t),-r*Math.cos(t)))
    }
    pts.push(offset(p,0,-10.9,r))
    return pts
  }
  let prev=arc(a-3)
  for(let j=1;j<=n;j++){
    const s=a-3+(b-a+6)*j/n,now=arc(s)
    for(let k=0;k<prev.length-1;k++)
      g.face([prev[k],now[k],now[k+1],prev[k+1]],j%6===0?0x625c51:0x575246,M.bore,[[j-1,k],[j,k],[j,k+1],[j-1,k+1]])
    g.face([prev[0],prev.at(-1)!,now.at(-1)!,now[0]],0x413a2d,M.ballast)
    if(j%6===0)for(let k=0;k<now.length-1;k++)g.beam(now[k],now[k+1],.68,0x635c4e,M.concrete)
    for(const side of sides)for(const y of [4.51,6.31])
      g.tube(offset(path.at(s),0,y,15.81*side),offset(path.at(s-(b-a+6)/n),0,y,15.81*side),.4,0x363832,M.steel)
    prev=now
  }
}
function portal(g:Shop,n:number){
  const stone=n%3!==0,grey=stone?0x796f62:0x979582,rim=stone?0xb69772:0xacaa97,r=16.04,y=17.62
  const fac=(u:number,t:number,z:number):V3=>[u,y+t*Math.sin(z),t*Math.cos(z)]
  // In local coordinates the railway enters the tunnel along +X.
  for(const s of sides){
    g.box(1.7,3.67,s*25.88,15,28.03,19.58,grey,stone?M.ashlar:M.concrete)
    g.box(-1.3,20.74,s*33.6,9.54,47.6,6.97,tint(grey,.85),M.concrete)
    g.box(-6.48,17.35,s*25.44,1.71,2.21,18.9,rim,M.ashlar)
    for(let k=0;k<7;k++)g.box(-5.65,16-k*3.68,s*18.39,3.18,3.55,4.9,tint(rim,.887+(k%3)*.046),M.ashlar)
    g.at([0,0,31.2*s],-s*.534,()=>{
      for(const q of sides)g.face([[0,38,q*2.28],[-42,4,q*2.28],[-42,-15,q*2.28],[0,-15,q*2.28]],grey,M.ashlar)
      g.beam([-42,4,0],[0,38,0],1.8,rim,M.concrete,5.93)
      g.box(-42,-4.9,0,3.16,19.14,5.61,grey,M.ashlar)
    })
    for(const t of [0,1,2,3])g.box(-6.1,4+s*.31+t*2.35,s*24.3,1,1.84,3.93,t%2?0xdab74a:0x282824)
  }
  const m=23
  for(let k=0;k<m;k++){
    const a=k*PI/m,b=a+PI/m,t=k===11?6:4.51
    const lo=fac(-5.8,r,a),hi=fac(-5.8,r,b)
    const top=(p:V3):V3=>[p[0],44.23,p[2]]
    g.face([lo,hi,top(hi),top(lo)],grey,stone?M.ashlar:M.concrete)
    g.face([lo,hi,fac(12.67,r,b),fac(12.67,r,a)],0x625849,M.bore)
    const block=[fac(-7,r-.13,a+.003),fac(-7,r-.13,b-.003),fac(-7,r+t,b-.003),fac(-7,r+t,a+.003)]
    g.face(block,tint(rim,.83+.051*(k*3%5)),M.concrete)
    for(let j=0;j<4;j++){
      const l=block[j],q=block[(j+1)%4]
      g.face([l,q,[q[0]+2,q[1],q[2]],[l[0]+2,l[1],l[2]]],grey,M.concrete)
    }
  }
  for(const q of sides)g.box(1.7,31,q*25.35,15,26.7,18.5,grey,stone?M.ashlar:M.concrete)
  g.box(2,45.38,0,19.8,2.71,76.53,rim,M.concrete)
  g.box(5.6,42.63,0,22.2,4.03,72.48,grey,M.concrete)
  g.box(-7.1,41.25,0,1.7,5.11,20.05,0x35362d,M.steel)
  g.sign(-8.12,41.29,0,19.7,4.72,'第 '+n+' 號隧道',{ink:'#f3d9a1',bg:'#1e352e',size:52},[0,-PI/2,0])
}
export function bores(g:Shop){
  for(const [i,[a,b]] of tunnels.entries()){
    const p=path.at((a+b)/2)
    const item=g.catalog.add('afr-bore',pos(p),[b-a,42,38],(b-a)/1000,p.a,undefined,'AL-B'+(i+1))
    item.underCover=true
    g.use(item,()=>rockLining(g,a,b))
    for(const [s,yaw] of [[a,0],[b,PI]]){
      const p=path.at(s)
      g.kit('afr-mouth',pos(p),[16,47,74],()=>portal(g,i+1),p.a+yaw,1,undefined,'AL-T'+(i+1)+(yaw?'B':'A'))
    }
  }
}
