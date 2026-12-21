import {openBrowser,save} from './browser.mjs'
import assert from 'node:assert/strict'

// Test kit bases, including rotated eaves, at actual scale. Retaining walls,
// nested accessories, planters, yards and station furniture share these plots.
function plots(){
  const data=window.game.stage.catalog.items
  const selected=i=>['23-475','23-476','23-477','23-478','2137','2161','greenhouse'].includes(i.sku)||
    i.sku==='shed'&&(i.size[0]>30&&i.size[1]>31||i.size[0]===18.51||i.size[0]===38&&i.size[1]===23)||['ramp','stairs'].includes(i.key)
  function shape(o){
    const c=Math.cos(o.yaw),s=Math.sin(o.yaw)
    const axes=[[c,s],[-s,c]],dims=[o.size[0]/2,o.size[2]/2]
    const support=([a,b])=>axes.reduce((r,[x,z],i)=>r+dims[i]*Math.abs(a*x+b*z),0)
    return {axes,support,key:o.key,sku:o.sku,x:o.pos[0],z:o.pos[2],y:o.pos[1],top:o.pos[1]+o.size[1]}
  }
  const buildings=data.filter(selected).map(shape),collisions=[],centres=[],near=[],counts={}
  let pairs=0,checks=0
  for (let i=0;i<buildings.length;i++){
    const a=buildings[i]
    counts[a.sku]=(counts[a.sku]??0)+1
    for (const b of buildings.slice(i+1)){
      if(b.y>a.top||a.y>b.top)continue
      pairs++
      const gap=Math.max(...a.axes.concat(b.axes).map(n=>Math.abs((b.x-a.x)*n[0]+(b.z-a.z)*n[1])-a.support(n)-b.support(n)))
      if(gap<=4){
        const entry={a:a.key,A:[a.x,a.z],b:b.key,B:[b.x,b.z],gap}
        if(gap<-.001)collisions.push(entry)
        else near.push(entry)
      }
    }
    for(const o of data){
      if(!/^(24-56[4-7]|bus|23-500|23-655A|23-215)$/.test(o.sku))continue
      const [x,y,z]=o.pos
      if(y>a.top||y+o.size[1]<a.y)continue
      if(a.key==='ramp'||a.sku==='shed'&&o.sku==='23-500')continue
      checks++
      const d=Math.max(...a.axes.map(n=>Math.abs((x-a.x)*n[0]+(z-a.z)*n[1])-a.support(n)))
      if(d<-.001)centres.push({a:a.key,A:[a.x,a.z],b:o.key,B:[x,z],gap:d})
    }
  }
  return {count:buildings.length,counts,pairs,checks,collisions,centres,near}
}
const r=await openBrowser(1000,684)
try{
  await r.go('clean&freeze')
  const result=await r.page.evaluate(plots)
  await save(process.argv[2]||'.work/plots.json',result)
  console.log(result)
  assert.equal(result.counts['2137'],24)
  assert.ok(result.counts['2161']>=9)
  assert.ok(result.pairs>700)
  assert.deepEqual(result.collisions,[])
  assert.deepEqual(result.centres,[])
  assert.deepEqual(r.errors,[])
}finally{await r.browser.close()}
