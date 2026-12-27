import test from 'node:test'
import {beds} from '../src/rooms/02/beds.ts'
import assert from 'node:assert/strict'
import {tileSize,tileAt,templateAt,tileName,inCell,blockName,panel,labels,trace,rows,columns,a4} from '../src/rooms/02/template.ts'
import {circuits,tunnels,portalId,width,depth} from '../src/rooms/02/tracks.ts'
import {cuts,headCentre} from '../src/rooms/02/cuts.ts'
import {frames} from '../src/rooms/02/trestles.ts'
import {bridgePlans,spanLimits} from '../src/rooms/02/bridgeplan.ts'
import {feeds} from '../src/rooms/02/wiring.ts'
import {lexicon,languages} from '../src/i18n/index.ts'
import {opening} from '../src/core/opening.ts'
import photo from '../src/rooms/02/plan.generated.json' with {type:'json'}

const tiles=Array.from({length:columns*rows},(_,i)=>({col:i%columns,row:Math.floor(i/columns)}))
const lines=['',...circuits.map(r=>r.id)]
const keys=new Set(opening(photo.items).map(p=>p.key))

test('Each 381 mm cell joins four numbered A4 quarter sheets with a common back-left datum',()=>{
  assert.equal(tileSize,190.5)
  assert.equal(tiles.length,128)
  assert.equal(new Set(tiles.map(tileName)).size,128)
  assert.equal(new Set(tiles.map(blockName)).size,32)
  assert.equal(tileName(tileAt(-width/2,-depth/2)),'A1-1')
  assert.equal(tileName(tileAt(width/2,depth/2)),'H4-4')
  for(const t of tiles){
    const x=t.col*tileSize-width/2,z=t.row*tileSize-depth/2
    assert.deepEqual(tileAt(x,z),t)
    assert.deepEqual(tileAt(x+tileSize-.001,z+tileSize-.001),t)
    assert.deepEqual(inCell(t).map(tileName),[1,2,3,4].map(i=>blockName(t)+'-'+i))
  }
})

test('The drawing uses concentric arcs for each rail and exact straight endpoints',()=>{
  for(const {path} of circuits){
    const r=trace(path)
    assert.equal((r.match(/ A/g)||[]).length,path.pieces.filter(p=>p.radius).length)
    for(const p of path.pieces){
      const end=path.at(p.s+p.length)
      for(const off of [-headCentre,0,headCentre]){
        const d=trace(path,p.s,p.s+p.length,off)
        assert.equal((d.match(/ [LA]/g)||[]).length,1)
        const [x,z]=d.match(/-?\d+(?:\.\d+)?/g).slice(-2).map(Number)
        assert(Math.abs(x-(end.x+width/2-off*Math.sin(end.a)))<.000051)
        assert(Math.abs(z-(end.z+depth/2+off*Math.cos(end.a)))<.000051)
        if(p.radius)assert(d.includes(' A'+(p.radius-off*Math.sign(p.sweep))+' '))
      }
    }
  }
})

test('Every joint, portal and post has an unambiguous template with a non-overlapping label',()=>{
  for(const line of lines)for(const base of [false,true]){
    const ids=new Set(),expected=new Set()
    for(const tile of tiles){
      const {notes,tags}=panel(tile,{line,base})
      assert(notes.length<=12)
      assert(92.645+(notes.length-1)*Math.min(5.163,54.6/notes.length)+1<147.6)
      assert.equal(tags.length,notes.length)
      for(const tag of tags){
        assert(!tag.blocked,tileName(tile)+' '+tag.id)
        assert(tag.x-tag.w/2>=1.99&&tag.x+tag.w/2<=tileSize-1.99)
        assert(tag.z>=4&&tag.z<=tileSize-4)
      }
      for(const {id,major,p} of notes){
        assert.deepEqual(tileAt(p.x,p.z),tile)
        if(!major)continue
        assert(!ids.has(id))
        ids.add(id)
      }
    }
    for(const q of cuts)if(!line||line===q.line){
      const p=circuits.find(c=>c.id===q.line).path.at(q.start)
      for(const k of [q.id,'J-'+q.id,...(feeds.has(q.id)?['W-'+q.id]:[])]){
        assert(keys.has(k),k)
        assert.deepEqual(templateAt(k,'C'),{...tileAt(p.x,p.z),line:q.line,base:k.startsWith('W-')})
      }
      if(!base)expected.add(q.id+(feeds.has(q.id)?' *':''))
      if(base&&feeds.has(q.id))expected.add('W-'+q.id)
    }
    if(base){
      for(const r of frames)if(!line||r.line.id===line){
        assert(keys.has(r.id))
        const [x,,z]=r.feet[0]
        assert.deepEqual(templateAt(r.id,'D'),{...tileAt(x,z),line:r.line.id,base:true})
        if(r.feet.length===2){expected.add(r.id+'a');expected.add(r.id+'b')}
        else expected.add(r.id)
      }
    }else{
      for(const [i,t] of tunnels.entries())if(!line||line===t.route.id){
        const id=portalId(i),p=t.route.path.at(t.s)
        assert(keys.has(id),id)
        expected.add(id)
        assert.deepEqual(templateAt(id,'B'),{...tileAt(p.x,p.z),line:t.route.id,base:false})
      }
    }
    for(const {span,supports} of bridgePlans)if(!line||span.route.id===line){
      const planLine=span.route.id,origin=span.route.path.at(span.from)
      const [x,,z]=supports[0].foot
      assert(keys.has('Base-'+span.id)&&keys.has('Span-'+span.id))
      assert.deepEqual(templateAt('Span-'+span.id,'A'),{...tileAt(origin.x,origin.z),line:planLine,base:false})
      assert.deepEqual(templateAt('Base-'+span.id,'C'),{...tileAt(x,z),line:planLine,base:true})
      if(base)for(const {id} of supports)expected.add(id)
    }
    if(!base)for(const q of spanLimits)if(!line||line===q.line.id)expected.add(q.id)
    if(!base)for(const q of beds)if(!line||line===q.line.id){
      const p=q.line.path.at(q.start)
      expected.add(q.id)
      assert.deepEqual(templateAt(q.id,'D'),{...tileAt(p.x,p.z),line:q.line.id,base:false})
    }
    assert.deepEqual(ids,expected)
    if(!line)assert.equal(ids.size,base?289:127)
  }
})

test('Localised 297 × 210 mm originals include both 100 mm rulers even in the densest cell',()=>{
  for(const [,en] of Object.values(labels))assert.equal(lexicon[en]?.length,8,en)
  for(const l of languages.keys())for(const base of [true,false]){
    const svg=a4({col:6,row:1},{line:'',base},l)
    assert(svg.includes('viewBox="0 0 297 210" width="297mm" height="210mm"'))
    assert(svg.includes('M54 202.62L154 202.62'))
    assert(svg.includes('M7.437 54L7.437 154'))
    assert(svg.includes('translate(-1133.25 -180.75)'))
    assert(!/undefined|NaN|Infinity|<script/i.test(svg))
    assert(svg.includes('D1-3'))
  }
})
