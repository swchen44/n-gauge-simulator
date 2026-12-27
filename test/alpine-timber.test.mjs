import test from 'node:test'
import assert from 'node:assert/strict'
import {opening} from '../src/core/opening.ts'
import {Bill} from '../src/core/bill.ts'
import {charge} from '../src/core/purchase.ts'
import {room} from '../src/rooms/02/room.ts'
import snapshot from '../src/rooms/02/plan.generated.json' with {type:'json'}
import {lindenLength,boards,blade,trim} from '../src/rooms/02/linden.ts'
import {bentByKey,timberBridges,timberCut,lindenStock} from '../src/rooms/02/carpentry.ts'
import {bentA4,bentProfile,lindenCSV,lumber} from '../src/rooms/02/bent-drawing.ts'
import {templateAt,tileAt,tileName} from '../src/rooms/02/template.ts'
import {width,depth} from '../src/rooms/02/tracks.ts'
import {relatedSites} from '../src/rooms/02/assemblies.ts'
import {languages,lexicon,tr} from '../src/i18n/index.ts'
import {joints} from '../tools/alpine-joints.mjs'

const members=timberBridges.flatMap(b=>b.members)
const bill=new Bill(room.products,opening(snapshot.items))
const nearly=(a,b,e=1e-6)=>assert(Math.abs(a-b)<e,`${a} differs from ${b}`)
test('51 numbered frames have exactly four posts each, end grain and a common saw list',()=>{
  assert.equal(bentByKey.size,51)
  assert.equal(timberCut.size,members.length)
  for(const b of timberBridges){
    assert.equal(b.bay.length,b.bents.length+1)
    assert.equal(b.plan.seats.length,b.bents.length+2)
    for(const t of b.bents){
      assert.equal(t.members.filter(x=>x.use==='cap').length,1)
      assert.equal(t.members.filter(x=>x.use==='sill').length,1)
      assert.equal(t.members.filter(x=>x.use==='post').length,4)
      for(const m of t.members){
        assert.equal(timberCut.get(m.id).part,m)
        const [[ax,ay],[bx,by]]=m.front
        nearly(m.length,Math.hypot(bx-ax,by-ay))
      }
    }
    for(const row of b.bay){
      const beams=row.filter(t=>t.use==='stringer')
      assert.equal(beams.length,4)
      assert.equal(row.filter(t=>t.use==='walk').length,4)
      if(b.id==='S1')assert(Math.max(...beams.map(t=>t.length))-Math.min(...beams.map(t=>t.length))>.62)
      else for(const t of beams)nearly(t.length,beams[0].length)
    }
  }
})

test('Each member including its mitres fits its blank and has a neighbouring joint',()=>{
  const {parts,pairs,byID}=joints()
  for(const {t,points} of parts){
    const xyz=t.b.map((v,i)=>(v-t.a[i])/t.length)
    const station=points.map(p=>p.toArray().reduce((s,v,i)=>s+(v-t.a[i])*xyz[i],0))
    assert(Math.min(...station)>-trim&&Math.max(...station)<t.length+trim,t.id)
    const neighbours=byID.get(t.id).filter(q=>Math.abs(q.gap)<.031)
    assert(neighbours.length,t.id+' has no joint')
    if(t.use==='post')for(const use of ['cap','sill'])assert(neighbours.some(k=>k.t.use===use),t.id)
    if(t.use==='girt')assert.equal(neighbours.filter(q=>q.t.use==='post').length,2,t.id)
    if(t.use==='brace')assert.equal(neighbours.filter(q=>q.t.use==='post').length,4,t.id)
  }
  // This is a model tolerance, not a physical fit test. Keep the slight
  // chord error of inclined bays below 0.03 mm before easing the edges.
  for(const {a,b,gap} of pairs)assert(gap>-.03,`${a.id} × ${b.id}  ${gap} mm`)
})

test('No pooling of short offcuts across sticks, profiles or bridge purchases',()=>{
  assert.equal(members.length,2124)
  assert.equal(bill.rows.get('bent').used,51)
  for(const [i,sku] of boards.entries()){
    const sticks=lindenStock.filter(q=>q.sku===sku),where=new Map()
    const row=bill.rows.get(sku)
    assert.equal(row.packs,sticks.length)
    assert.equal(row.packs,[14,19,11,6,12,4][i])
    for(const s of sticks){
      let at=0
      for(const {part,start,end} of s.cuts){
        assert.equal(start,at)
        assert.equal(part.sku,sku)
        assert.equal(end-start,part.blank)
        assert(part.blank>=part.length+trim*2-1e-7)
        at=end+blade
        where.set(part.site,(where.get(part.site)??0)+part.blank+blade)
      }
      assert.equal(s.left,lindenLength-at)
      assert(s.left>=0)
    }
    nearly(row.spare,sticks.reduce((n,t)=>n+t.left,0)/1000)
    assert.equal(where.size,row.locations.length)
    for(const item of row.locations)nearly(charge(row.product,item).qty*1000,where.get(item.key))
  }
  for(const p of bill.rows.get('stripwood').locations)assert(!p.key.startsWith('Span-'))
})

test('Both sides of each numbered paper bent match a located part on the right track and bridge',()=>{
  const links=relatedSites(bill.records)
  for(const p of Object.values(lumber))assert.equal(lexicon[p[1]]?.length,languages.length-2,p[1])
  for(const b of timberBridges){
    const group=links.get(b.site).filter(q=>q.sku==='bent')
    assert.deepEqual(group.map(t=>t.key),b.bents.map(q=>q.site))
    for(const q of b.bents){
      assert.equal(links.get(q.site)[0].key,b.site)
      const here=tileAt(q.p.x,q.p.z)
      assert.deepEqual(templateAt(q.site,'B'),{...here,line:b.plan.span.route.id,base:false})
      const svg=bentA4(q)
      assert(svg.includes('width="297mm" height="210mm"'))
      assert.equal(svg.match(/100 mm/g).length,2)
      assert(svg.includes('A4   '+tileName(here)))
      assert.equal(svg.match(/>322-\d{4}<\/text>/g).length,q.members.length)
      const profile=bentProfile(b,q,true)
      assert.equal(profile.match(/data-stand=/g).length,b.bents.length)
      assert(profile.includes('data-stand="'+q.site+'"'))
      for(const i of languages.keys()){
        const svg=bentA4(q,i)
        assert(svg.includes(tr(lumber.drawing,i)))
        assert(!/undefined|NaN|Infinity/.test(svg))
      }
    }
  }
})

test('Trestle CSV locates each rough blank and both net end centres on the same table',()=>{
  const rows=lindenCSV(1).trim().split('\r\n')
  assert.equal(rows.length,members.length+1)
  const ids=new Set()
  for(const row of rows.slice(1)){
    const cells=row.slice(1,-1).split('","')
    const [sku,,stick,,id,site,,,start,end,blank,net,kerf,left,x,z,y,x2,z2,y2,margin]=cells
    const {part:t,stick:k,start:a,end:b}=timberCut.get(id)
    assert(!ids.has(id))
    ids.add(id)
    assert.equal(cells.length,22)
    assert.deepEqual([sku,Number(stick),site,+start,+end,+blank,+kerf,+margin],[t.sku,k,t.site,a,b,t.blank,blade,trim])
    if(left!=='')nearly(+left+b+blade,lindenLength)
    nearly(+net,t.length,5.1e-5)
    for(const [p,xx,zz,yy] of [[t.a,x,z,y],[t.b,x2,z2,y2]]){
      nearly(xx-width/2,p[0],5.1e-5)
      nearly(+yy,p[1],5.1e-5)
      nearly(zz-depth/2,p[2],5.1e-5)
    }
  }
})
