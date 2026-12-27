import assert from 'node:assert/strict'
import test from 'node:test'
import {diff} from '../src/core/geometry.ts'
import {Bill} from '../src/core/bill.ts'
import {opening} from '../src/core/opening.ts'
import {room} from '../src/rooms/02/room.ts'
import plan from '../src/rooms/02/plan.generated.json' with {type:'json'}
import record from '../src/rooms/02/beds.generated.json' with {type:'json'}
import {relatedSites} from '../src/rooms/02/assemblies.ts'
import {design} from '../src/rooms/02/bedplan.ts'
import {beds} from '../src/rooms/02/beds.ts'
import {flatten,margin} from '../src/rooms/02/roadbed.ts'
import {spanLimits} from '../src/rooms/02/bridgeplan.ts'
import {stockSVG,stripA4,pageCount,stockUse} from '../src/rooms/02/patterns.ts'
import {circuits,spans,installed} from '../src/rooms/02/tracks.ts'
import {cuts} from '../src/rooms/02/cuts.ts'
import {bedBottom,bedTop,bedThick,bedWidth,panelStock} from '../src/rooms/02/risers.ts'
import {frames,byFrame} from '../src/rooms/02/trestles.ts'
import {wiring} from '../src/rooms/02/wiring.ts'
const sum=(rows,fn)=>rows.reduce((a,b)=>a+fn(b),0)
const close=(a,b,eps=1e-6)=>assert(Math.abs(a-b)<eps,`${a} ≠ ${b}`)
const here=opening(plan.items),links=relatedSites(here)
const sites=id=>links.get(id).map(t=>t.key)

test('Plywood strips and seven bridge decks tile four graded closed circuits exactly once',()=>{
  assert.deepEqual(design(),record)
  assert.equal(beds.length,63)
  for(const line of circuits){
    const wood=beds.filter(q=>q.line===line),decks=spans.filter(q=>q.route===line)
    const L=line.path.length
    const d=[...wood.map(q=>[q.start,q.end]),...decks.map(t=>[t.from,t.to])]
    // Split the two valley pieces that straddle the origin at s=0.
    const spansInLap=d.flatMap(([s,e])=>e>L+1e-6?[[s,L],[0,e-L]]:[[s,e]]).sort((a,b)=>a[0]-b[0])
    let last=0
    for(const [a,b] of spansInLap){
      close(a,last)
      assert(b>a)
      last=b
    }
    close(last,L)
    close(sum(wood,q=>q.length)+sum(decks,t=>installed(line.path,t.from,t.to)),installed(line.path),.003)
  }
  const seams=beds.filter(q=>byFrame.has(q.a))
  assert.equal(seams.length,56)
  for(const q of seams){
    const r=byFrame.get(q.a)
    assert.equal(r.rail.a,r.yaw)
    close(q.start,r.s)
    close(r.top+bedThick+bedTop,r.rail.y)
    assert.equal(beds.filter(t=>t.b===q.a).length,1)
    for(const c of cuts.filter(c=>c.line===q.line.id))assert(Math.abs(diff(c.start-r.s,r.line.path.length))>=35)
  }
  for(const e of spanLimits){
    const match=beds.filter(q=>q.a===e.id||q.b===e.id)
    assert.equal(match.length,1)
    assert(sites(e.site).includes(match[0].id))
  }
  for(const f of frames){
    const on=beds.filter(q=>q.near.includes(f))
    assert.equal(on.length,on.some(q=>q.a===f.id)?2:1)
    assert.deepEqual(sites(f.id),on.map(q=>q.id))
  }
  for(const id of wiring.keys())assert.equal(sites(id).filter(k=>k.startsWith('L-')).length,1)
})

test('All developments preserve the length, carry marks and fit on one sheet with saw gaps',()=>{
  close(bedBottom,11.36)
  for(const [i,q] of beds.entries()){
    const d=flatten(q),{width,height,axis,rim}=d
    assert.equal(width,q.width)
    assert.equal(height,q.height)
    assert(q.x>=10&&q.z>=10&&q.x+width<=panelStock.width-10&&q.z+height<=panelStock.height-10)
    for(const r of beds.slice(i+1))assert(q.x+width+3<=r.x||r.x+r.width+3<=q.x||q.z+height+3<=r.z||r.z+r.height+3<=q.z)
    for(const {x,z} of rim)assert(x>=margin-1e-6&&x<=width-margin+1e-6&&z>=margin-1e-6&&z<=height-margin+1e-6)
    let len=0
    for(let j=0;j<axis.length;j++){
      const a=rim[j],b=rim.at(-1-j)
      close(Math.hypot(a.x-b.x,a.z-b.z),bedWidth)
      close((a.x+b.x)/2,axis[j].x)
      close((a.z+b.z)/2,axis[j].z)
      if(j)len+=Math.hypot(axis[j].x-axis[j-1].x,axis[j].z-axis[j-1].z)
    }
    close(q.length,len,.006)
    for(const r of [...q.near,...q.above])assert(sites(q.id).includes(r.id))
    assert.equal(d.spots.length,q.taps.length+q.near.length)
    for(const r of q.near)assert(Math.abs(q.station(r.s)-q.stamp)>26)
    for(const r of q.taps){
      assert(Math.abs(q.station(r.start)-q.stamp)>26)
      assert(sites(q.id).includes('W-'+r.id))
    }
  }
  const book=new Bill(room.products,here)
  const sheet=book.rows.get(panelStock.sku),rib=book.rows.get('rib')
  assert.equal(rib.locations.length,beds.length)
  assert.equal(sheet.packs,1)
  assert.equal(sheet.locations.length,beds.length)
  close(stockUse,sheet.used)
  close(sheet.spare,2.9768-stockUse)
  close(rib.used,sum(beds,q=>q.length)/1000)
  for(const q of beds){
    const t=sheet.locations.find(t=>t.key===q.id)
    assert.equal(t.sku,'rib')
    close(t.qty,q.length/1000)
    const p=q.line.path.at(q.start+q.span/2)
    close(t.pos[1],p.y-bedTop-bedThick/2,.0001)
    close(t.materials[0].qty,q.area)
  }
})

test('Each blank is drawn to size. All pages for one strip fit within three landscape A4 sheets',()=>{
  const svg=stockSVG(0)
  assert.equal(svg.match(/<g id="L-/g).length,beds.length)
  assert(svg.includes('width="2440mm" height="1220mm"'))
  assert(!/NaN|undefined|Infinity|<image/.test(svg))
  let pages=0
  for(const q of beds){
    const count=pageCount(q)
    assert(count<=3&&count*255>=q.width)
    for(let i=0;i<count;i++){
      const plate=stripA4(q,i,1)
      assert.match(plate,/width="297mm" height="210mm"/)
      assert(plate.includes(q.id)&&plate.includes(q.a)&&plate.includes(q.b))
      assert.equal(plate.match(/>100 mm</g).length,2)
      assert(!/NaN|undefined|Infinity/.test(plate))
      pages++
    }
  }
  assert.equal(pages,130)
})
