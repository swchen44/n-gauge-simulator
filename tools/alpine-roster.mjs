// Exercise the whole fleet in one room without a reload. Long trains run
// through short platforms, exactly as with the album's pass-only choice.
import {strict as assert} from 'node:assert'
import {join} from 'node:path'
import {mkdir} from 'node:fs/promises'
import {openBrowser,frames,save} from './browser.mjs'
const folder=process.argv[2]??'.work/alpine-roster'
await mkdir(folder,{recursive:true})
const b=await openBrowser(1100,670),p=b.page
const tests=[]
try{
  for(const order of ['forward','reverse']){
    await b.go('room=02&quality=high&clean&freeze&view=station')
    const record=await p.evaluate(async order=>{
      const {rail:r,fleet:f,bill,stage:s}=game
      const {letters:a}=s.catalog
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const start=new Map(a.rects)
      const counts=()=>({labels:a.rects.size,height:a.y,motion:s.motion.size})
      const first=counts(),swaps=[]
      const display=async()=>{
        s.pausedFrame.invalidate()
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
      }
      for(const t of r.trains.values())t.v=t.requested=t.hold=0
      const trains=[...r.layout.stock]
      if(order==='reverse')trains.reverse()
      function place(line,item,dir){
        const error=r.place(line,item.id,dir,true,true)
        check(!error,line+' '+item.id+' '+error)
        f.update(r);bill.refresh()
        const n=[...r.trains.values()].reduce((n,t)=>n+t.stock.lengths.length,0)
        check(n+1===s.motion.size,'motion map has '+s.motion.size+' instead of '+(n+1))
        check(f.models.get(line).parts.length===item.lengths.length,item.id+' parts')
      }
      for(const [i,item] of trains.entries()){
        place('A',item,i%2===0?1:-1)
        await display()
        swaps.push({id:item.id,...counts()})
      }
      const longest=trains.reduce((a,b)=>a.lengths.length>b.lengths.length?a:b)
      for(const [i,line] of [...r.trains.keys()].entries())place(line,longest,1-2*(i%2))
      await display()
      s.frame(0)
      const max={...counts(),cars:s.uniform.uCars.value,lamps:s.uniform.uBeams.value}
      for(const {circuit,stock,dir} of r.layout.traffic)place(circuit,r.model(stock),dir)
      const keeps=entries=>[...entries].every(([k,uv])=>uv.every((p,i)=>p===a.rects.get(k)?.[i]))
      check(keeps(start),'printed scenery moved')
      const all=new Map(a.rects),list=[...all.values()]
      for(let i=0;i<list.length;i++){
        const [x,y,r,b]=list[i]
        check(x>0&&y>0&&r<1&&b<1&&x<r&&y<b,'outside sheet')
        for(let j=0;j<i;j++){
          const [u,v,t,h]=list[j]
          check(Math.max(x-t,y-h,u-r,v-b)>=8/4096,'overlapping gutters')
        }
      }
      for(const mode of ['eco','balanced','high']){
        s.configure(mode)
        check(keeps(all)&&all.size===a.rects.size,'lettering shifted at '+mode)
        await display()
      }
      return {order,first,swaps,max,last:counts()}
    },order)
    await frames(p,6)
    await p.screenshot({path:join(folder,order+'.png')})
    console.log(order,record.swaps.length,record.max,record.last)
    assert.deepEqual([record.max.cars,record.max.motion,record.max.lamps],[48,49,4])
    assert.equal(record.first.motion,record.last.motion)
    assert(record.last.height<=4090)
    tests.push(record)
  }
  assert.equal(tests[0].last.labels,tests[1].last.labels)
  assert.deepEqual(tests[0].swaps.map(s=>s.id).reverse(),tests[1].swaps.map(s=>s.id))
  await save(join(folder,'results.json'),{tests,errors:b.errors,...await b.info()})
  assert.deepEqual(b.errors,[])
}finally{await b.browser.close()}
