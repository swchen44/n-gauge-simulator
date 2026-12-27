import test from 'node:test'
import assert from 'node:assert/strict'
import {M} from '../src/render/workshop.ts'
import {Relief} from '../src/rooms/02/relief.ts'
import {mountains} from '../src/rooms/02/terrain.ts'
import {front} from '../src/rooms/02/outline.ts'
import {wetted,creeks} from '../src/rooms/02/waterway.ts'

test('Water clipping preserves shared edges and exact zero-depth vertices',()=>{
  const p=(x,z,d)=>({point:[x,2-z,z],d,lip:z===0})
  const a=p(0,0,2),b=p(3,0,-1),c=p(0,4,-2)
  assert.deepEqual(wetted(a,b,c),[p(0,2,0),a,p(2,0,0)])
  const d=p(0,4,0)
  assert.deepEqual(wetted(a,b,d),[a,p(2,0,0),d])
  assert.equal(wetted(a,b,p(0,4,1)).length,4)
  assert.equal(wetted(p(0,0,-1),b,c).length,0)
})

test('Both rivers close on the sculpted bank or on the clear edge return',async()=>{
  const land=new Relief()
  const placements=[],edges=new Map(),returns=new Set()
  const shop={
    catalog:{add(sku,pos,size,qty,yaw,note,key){
      const item={sku,pos,size,qty,yaw,note,key}
      placements.push(item)
      return item
    }},
    finish(){},use(o,fn){fn()},face(){},shape(){}
  }
  const turf=await mountains(shop,land,{ground(){}},async()=>{})
  const code=p=>p.map(x=>Math.round(x*1e5)).join(',')
  const edge=(p,q)=>[code(p),code(q)].sort().join(';')
  let area=0,slow=0,margins=0
  shop.face=(ps,c,m)=>{
    if(m===M.glass){
      // Endpoints on the chord of a rounded fascia differ from samples
      // of the analytic arc. Match the actual side face vertex for vertex.
      const [p,q]=ps
      returns.add(edge(p,q))
      for(const [x,,z] of [p,q])assert(Math.abs(front(x)-z)<.055)
    }
    if(m!==M.water)return
    for(const [j,p] of ps.entries()){
      const q=ps[(j+1)%ps.length]
      const key=edge(p,q)
      if(edges.has(key)){edges.delete(key);continue}
      edges.set(key,[p,q])
    }
    const [a,b,d,e]=ps
    const size=(b,d)=>{
      const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=d.map((v,i)=>v-a[i])
      return Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)/2
    }
    area+=size(b,d)+(e?size(d,e):0)
  }
  creeks(shop,land,{include(x,z,u,v,y){assert(x<=u&&z<=v&&y===-120);slow++}},turf)
  const holes=[]
  for(const [a,b] of edges.values()){
    if(returns.delete(edge(a,b))){margins++;continue}
    for(const [x,y,z] of [a,b]){
      const depth=y-turf.surface(x,z,Infinity)
      if(Math.abs(depth)>.024)holes.push([x,y,z,depth])
    }
  }
  assert(holes.length===0,holes.length+' open corners '+JSON.stringify(holes.slice(0,3)))
  assert.equal(returns.size,0)
  assert(slow>500&&margins>=24)
  const sites=placements.filter(p=>p.sku==='water'||p.sku==='C1212')
  assert.equal(sites.length,6)
  assert.equal(sites.filter(s=>s.sku==='water').length,2)
  const measured=sites.reduce((v,s)=>v+s.qty/(s.sku==='water'?.0015:.0025),0)
  assert(Math.abs(measured-area)<.001)
  assert(area>88000&&area<92500,area)
  for(const site of sites){
    const gravel=site.materials.find(m=>m.sku==='gravel')
    assert(Math.abs(gravel.qty/.00047-site.qty/(site.sku==='water'?.0015:.0025))<.001)
  }
})
