import {test} from 'node:test'
import assert from 'node:assert/strict'
import {frames} from '../src/rooms/02/trestles.ts'
import {planOf,cap,sole,bedBottom,shoe,leg,thick} from '../src/rooms/02/risers.ts'
import {supports} from '../src/rooms/02/frameplan.ts'
import {crossAt,spanAt,Relief} from '../src/rooms/02/relief.ts'
import {circuits,vaultFlare} from '../src/rooms/02/tracks.ts'
import {wiring} from '../src/rooms/02/wiring.ts'
import {offset} from '../src/core/geometry.ts'
import {riserCSV,pierCSV} from '../src/rooms/02/schedule.ts'
import {bridgePlans,postHeight,postWidth,shoeHeight} from '../src/rooms/02/bridgeplan.ts'
import {parseQuoted} from '../tools/read-csv.mjs'
import {tileAt,tileName} from '../src/rooms/02/template.ts'

test('Re-solving all four lines gives the stored frame schedule, with supports before and after each span',()=>{
  assert.deepEqual(planOf(supports()),planOf(frames))
  assert.equal(frames.length,238)
  assert.equal(frames.flatMap(r=>r.feet).length,240)
  assert.equal(riserCSV(1).trim().split('\r\n').length,frames.length+1)
  for(const c of circuits){
    const list=frames.filter(r=>r.line===c)
    for(const [i,r] of list.entries()){
      assert(spanAt(c,r.s)<-11.99)
      const end=list[i+1]?.s??list[0].s+c.path.length
      if(spanAt(c,(r.s+end)/2)<0)assert(end-r.s<137,r.id+' to '+end)
    }
  }
})

function box(r,centre,L,W){
  const c=Math.cos(r.yaw),s=Math.sin(r.yaw)
  const axes=[[c,s],[-s,c]],sizes=[L/2,W/2]
  const project=([x,z])=>axes.reduce((n,[a,b],i)=>n+Math.abs(x*a+z*b)*sizes[i],0)
  return {axes,centre,project}
}
function overlap(a,b){
  const x=a.centre[0]-b.centre[0],z=a.centre[2]-b.centre[2]
  return [...a.axes,...b.axes].every(d=>Math.abs(x*d[0]+z*d[1])<a.project(d)+b.project(d)-.001)
}
const at=(r,x,z)=>offset({...r.rail,a:r.yaw},x,0,z)
const head=r=>box(r,at(r,0,(r.left+r.right)/2),thick,r.right-r.left)

test('All 35 bridge shoes clear each other, the 240 riser feet, feeder holes and lower crossheads',()=>{
  const sites=bridgePlans.flatMap(p=>p.supports)
  assert.equal(sites.length,35)
  const [header,...items]=parseQuoted(pierCSV(1))
  assert.equal(items.length,sites.length)
  const base=p=>box(p,p.foot,p.length,p.width)
  for(const [i,p] of sites.entries()){
    const [x,y,z]=p.foot,q=items[i]
    assert.equal(q.length,header.length)
    assert.equal(q[0],p.id)
    assert.equal(q[1],tileName(tileAt(x,z)))
    assert(Math.abs(+q[4]-x-1524)<.0051&&Math.abs(+q[5]-z-762)<.0051)
    assert.equal(y,sole)
    assert(postHeight(p)>0&&Math.abs(sole+shoeHeight(p)+postHeight(p)-p.top)<1e-9)
    assert(Math.abs(+q[9]-postHeight(p))<.0051)
    for(const f of sites.slice(0,i))assert(!overlap(base(p),base(f)),p.id+' / '+f.id)
    for(const {route:[v]} of wiring.values())assert(!overlap(base(p),box({yaw:0},v,8,8)),p.id)
    for(const r of frames){
      const pair=p.id+' / '+r.id
      for(const v of r.feet)assert(!overlap(base(p),box(r,v,thick,34)),pair)
      if(r.top-cap<p.top)assert(!overlap(box(p,p.foot,p.length,postWidth(p)),head(r)),pair)
    }
  }
})

test('Frame parts meet the base, miss lower tracks, clear feeder holes and stay inside the hillside',()=>{
  const terrain=new Relief()
  for(const [i,r] of frames.entries()){
    assert(r.post>0)
    assert(Math.abs(r.rail.y-bedBottom-r.top)<.00001)
    assert(Math.abs(r.top-r.post-shoe-cap-sole)<.00001)
    const h=head(r)
    for(const pt of r.feet){
      const [x,y,z]=pt
      assert.equal(y,sole)
      for(const q of crossAt(x,z,83))if(q.pose.y<r.top-24){
        const lining=23+23.4*vaultFlare(q.route,q.s)
        assert(q.d>lining+Math.hypot(thick,leg)*.5,r.id+' alongside '+q.route.id)
      }
      for(const {route:[v]} of wiring.values()){
        assert(Math.hypot(x-v[0],z-v[2])>=23.99)
        if(v[1]>r.top-cap)assert(!overlap(h,box(r,v,8,8)),r.id)
      }
    }
    const n=Math.ceil((r.right-r.left)/4)
    for(let k=0;k<=n;k++)for(const edge of [-thick/2,0,thick/2]){
      const [x,,z]=at(r,edge,r.left+(r.right-r.left)*k/n)
      assert(terrain.height(x,z)>r.top,r.id)
      for(const q of crossAt(x,z,55))if(q.pose.y<r.top-24&&q.d<23+24*vaultFlare(q.route,q.s))
        assert(r.top-cap-q.pose.y>46,r.id+' above '+q.route.id)
    }
    for(const other of frames.slice(0,i)){
      if(Math.hypot(other.rail.x-r.rail.x,other.rail.z-r.rail.z)>360)continue
      const key=r.id+' / '+other.id
      if(Math.abs(r.top-other.top)<cap)assert(!overlap(h,head(other)),key)
      for(const [a,b] of [[r,other],[other,r]])for(const p of a.feet){
        for(const q of b.feet)assert(!overlap(box(a,p,thick,34),box(b,q,thick,34)),key)
        if(b.top<a.top)assert(!overlap(head(b),box(a,p,thick,leg)),key)
      }
    }
  }
})
