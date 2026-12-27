// Audit the built geometry, including the perturbed triangles between each
// measured elevation. Coordinates in the report are millimetres.
import {strict as assert} from 'node:assert'
import {openBrowser,save,frames} from './browser.mjs'
import {millX,axle,well,rpm} from '../src/rooms/02/millpond.ts'
import {squareFloor} from '../src/rooms/02/relief.ts'

function grounds(axis){
  const {stage}=window.game,items=stage.catalog.items
  const [X,Y,Z]=axis
  const trees=o=>/^24-56[4-7]$/.test(o.sku)
  const buildings=items.filter(q=>['chalet','kirche','haus','hotel','mill','schuppen','232232','232234','23-245A','37410','272530','burg'].includes(q.sku))
  const paved=items.filter(q=>q.sku==='dorf'&&q.size[1]>1)
  const roads=paved.filter(q=>q.size[1]===1.69)
  const num=x=>Math.round(x*1000)*.001
  const point=p=>p.map(v=>Math.round(v*1000)/1000)
  const xs=p=>[p.key,...point(p.pos)]
  const roots=items.filter(trees)
  const issues={road:[],stones:[],planting:[],plots:[],soil:[],wheel:[],bearing:[]}
  const bounds=o=>{
    const c=Math.cos(o.yaw),s=Math.sin(o.yaw),axes=[[c,s],[-s,c]]
    const d=[o.size[0]/2,o.size[2]/2]
    const extent=([x,z])=>axes.reduce((v,[a,b],i)=>v+d[i]*Math.abs(x*a+z*b),0)
    return {axes,d,extent}
  }
  const within=(o,x,z)=>{
    const {axes,d}=bounds(o)
    return Math.max(...axes.map(([u,v],i)=>Math.abs(u*(x-o.pos[0])+v*(z-o.pos[2]))-d[i]))
  }
  const gap=(a,b)=>{
    const p=bounds(a),q=bounds(b)
    return Math.max(...[...p.axes,...q.axes].map(dir=>Math.abs((a.pos[0]-b.pos[0])*dir[0]+(a.pos[2]-b.pos[2])*dir[1])-p.extent(dir)-q.extent(dir)))
  }
  const overlaps=(a,b)=>a.pos[1]<b.pos[1]+b.size[1]&&b.pos[1]<a.pos[1]+a.size[1]
  for(const [i,a] of buildings.entries()){
    for(const b of buildings.slice(i+1)){
      const d=gap(a,b)
      if(overlaps(a,b)&&d<-.01)issues.plots.push([xs(a),xs(b),num(d)])
    }
    for(const t of roots){
      const [x,,z]=t.pos,d=within(a,x,z)
      if(overlaps(a,t)&&d<0)issues.planting.push([xs(a),xs(t),num(d)])
    }
  }
  for(const p of roads){
    for(const t of roots){
      const [x,y,z]=t.pos,d=within(p,x,z)
      if(y<=p.pos[1]+.1&&y+t.size[1]>p.pos[1]&&d<1)issues.road.push([xs(p),xs(t),num(d)])
    }
  }

  const soil=new Map(),at=(x,z)=>Math.floor(x/24)*1e4+Math.floor(z/24)
  let tiles=0,rocks=0,posts=0,sweep=0
  function patch(a,b,c){
    const x=b[0]-a[0],u=c[0]-a[0],z=b[2]-a[2],w=c[2]-a[2],det=x*w-z*u
    if(Math.abs(det)<1e-9)return
    const h=(dx,dz)=>{
      dx-=a[0];dz-=a[2]
      const s=(dx*w-dz*u)/det,t=(dz*x-dx*z)/det
      return s>=-1e-5&&t>=-1e-5&&s+t<=1.00001?a[1]+s*(b[1]-a[1])+t*(c[1]-a[1]):-Infinity
    }
    const low=k=>Math.floor(Math.min(a[k],b[k],c[k])/24)
    const high=k=>Math.floor(Math.max(a[k],b[k],c[k])/24)
    for(let i=low(0);i<=high(0);i++)for(let j=low(2);j<=high(2);j++){
      const k=i*1e4+j
      if(!soil.has(k))soil.set(k,[])
      soil.get(k).push(h)
    }
    tiles++
  }
  const top=(x,z)=>{
    let y=-Infinity
    for(const fn of soil.get(at(x,z))??[])y=Math.max(y,fn(x,z))
    return y
  }
  const wheel=stage.fixed.getObjectByName('Mühlrad')
  let radius=0,width=0
  const meshPoints=(node,i,fn)=>{
    const geo=node.geometry
    const matrix=node.matrixWorld.clone()
    node.getMatrixAt(i,matrix)
    matrix.premultiply(node.matrixWorld)
    const pt=node.position.clone(),buf=geo.attributes.position
    for(let j=0;j<buf.count;j++){
      pt.fromBufferAttribute(buf,j).applyMatrix4(matrix)
      fn(pt.x,pt.y,pt.z)
    }
  }
  stage.scene.updateMatrixWorld()
  wheel.traverse(node=>{
    if(!node.isInstancedMesh)return
    for(let i=0;i<node.count;i++)meshPoints(node,i,(x,y,z)=>{
      const d=Math.hypot(x-X,y-Y)
      radius=Math.max(radius,d)
      if(d>2.5)width=Math.max(width,Math.abs(z-Z))
    })
  })
  let min=Infinity,clearance=Infinity,edge=Infinity
  const sample=(key,x,y,z)=>{
    const d=Math.hypot(x-X,y-Y)
    if(d<3.91||d>radius+8||Math.abs(z-Z)>width+6)return
    const gap=Math.max(d-radius,Math.abs(z-Z)-width)
    sweep++
    min=Math.min(gap,min)
    if(gap<-.01&&issues.wheel.length<80)issues.wheel.push([key,point([x,y,z]),num(gap)])
  }
  stage.fixed.traverse(node=>{
    if(!node.isMesh||node.parent===wheel)return
    const {geometry:g}=node,tag=g.attributes.iTag,buf=g.attributes.position
    if(!tag)return
    if(!node.isInstancedMesh){
      const vertex=i=>g.index?g.index.getX(i):i,point=j=>[buf.getX(j),buf.getY(j),buf.getZ(j)]
      for(let k=0;k<(g.index?.count??buf.count);k+=3){
        const id=vertex(k),item=items[tag.getX(id)-1]
        if(item?.sku==='ground')patch(point(id),point(vertex(k+1)),point(vertex(k+2)))
        if(item?.sku==='mill')sample(item.key,...point(id))
      }
      return
    }
    const array=node.instanceMatrix.array
    for(let i=0;i<node.count;i++){
      const item=items[tag.getX(i)-1]
      if(!item)continue
      const j=i*16
      const x=array[j+12],y=array[j+13],z=array[j+14]
      if((item.sku==='mill'||item.sku==='180629')&&Math.abs(z-Z)<50){
        meshPoints(node,i,(x,y,z)=>sample(item.key+'-'+node.name,x,y,z))
      }
      if(item.sku!=='rock')continue
      rocks++
      if(x> -604||x< -1200||z< -280||z>480||y< -30)continue
      for(const l of paved){
        if(within(l,x,z)>24)continue
        let lo=Infinity,hi=-Infinity
        meshPoints(node,i,(tx,ty,tz)=>{
          lo=Math.min(lo,within(l,tx,tz))
          hi=Math.max(hi,ty-l.pos[1])
        })
        if(lo<-.001&&hi>0)issues.stones.push([l.key,item.key,point([x,y,z]),num(lo),num(hi)])
      }
    }
  })
  // Check against the rendered terrain triangles. A survey at the centre
  // of each bearing can miss an exposed corner on a steep bank.
  const structure={}
  stage.fixed.traverse(node=>{
    if(!node.isInstancedMesh)return
    const tags=node.geometry.getAttribute('iTag'),look=node.geometry.getAttribute('iLook')
    if(!tags||!look)return
    for(let i=0;i<node.count;i++){
      const item=items[tags.getX(i)-1]
      if(!item||item.sku!=='plinth'&&item.sku!=='riser')continue
      const m=look.getW(i)
      if(item.sku==='plinth'&&m!==60&&m!==4)continue
      const a=structure[item.sku]??={items:{},samples:0,exposed:0,uncovered:0}
      let max=-Infinity,hit
      const sample=(x,y,z)=>{
        a.samples++
        const floor=top(x,z)
        if(!isFinite(floor)){a.uncovered++;return}
        const dh=y-floor
        if(dh>max){max=dh;hit=point([x,y,z])}
      }
      meshPoints(node,i,sample)
      if(node.name==='box'){
        // All three local axes may be inclined. Traverse each upward
        // timber face on a lattice with a maximum pitch of 2 mm.
        const mat=node.matrixWorld.clone()
        node.getMatrixAt(i,mat);mat.premultiply(node.matrixWorld)
        const v=mat.elements,pt=node.position.clone()
        const n=[0,4,8].map(t=>Math.max(1,Math.ceil(Math.hypot(v[t],v[t+1],v[t+2])/2)))
        for(let k=0;k<3;k++){
          const u=(k+1)%3,w=(k+2)%3
          if(Math.abs(v[4*k+1])<.001)continue
          const q=[0,0,0]
          q[k]=Math.sign(v[4*k+1])*.5
          for(let j=0;j<=n[u];j++)for(let l=0;l<=n[w];l++){
            q[u]=j/n[u]-.5;q[w]=l/n[w]-.5
            pt.set(...q).applyMatrix4(mat)
            sample(pt.x,pt.y,pt.z)
          }
        }
      }
      if(!hit)continue
      const row=a.items[item.key]??={max:-Infinity,n:0}
      if(max>row.max){row.max=max;row.at=hit;row.material=m}
      row.n++
      if(max>.08){
        a.exposed++
        issues.bearing.push([item.key,m,node.name,num(max),hit])
      }
    }
  })
  for(const o of roots){
    const [x,y,z]=o.pos
    const gap=y-top(x,z)
    if(gap>.1)issues.soil.push([xs(o),num(gap)])
    posts++
  }
  for(let x=-radius;x<=radius;x+=.12)for(let z=-width;z<=width;z+=.25){
    const foot=Y-Math.sqrt(Math.max(0,radius*radius-x*x))
    clearance=Math.min(clearance,foot-top(x+X,z+Z))
  }
  for(const o of roads){
    const [x,,z]=o.pos
    const {axes:[[a,b]],d:[u,v]}=bounds(o)
    for(let i=-u;i<=u;i+=3)for(let j=-v;j<=v;j+=3)edge=Math.min(edge,o.pos[1]-top(x+a*i-b*j,z+b*i+a*j))
  }
  return {tiles,rocks,posts,roads:roads.length,paved:paved.length,buildings:buildings.length,edge,structure,
    rotor:{radius,width:width*2,sweep,clearance,min},issues}
}
const target=process.argv[2]||'.work/falkental-ground.json'
const b=await openBrowser(1088,624),p=b.page
try{
  await b.go('room=02&view=wheel&freeze&quality=balanced')
  await frames(p,2)
  const report=await p.evaluate(grounds,[millX,squareFloor+axle,well])
  if(process.argv.includes('--motion')){
    // Sample the same drive visible in the running browser. Do not alter
    // the simulation time or the angular pose in the test.
    await p.keyboard.press('p')
    await p.waitForFunction(()=>!game.rail.paused)
    report.drive=await p.evaluate(async speed=>{
      const rotor=game.stage.fixed.getObjectByName('Mühlrad')
      const a=game.rail.time,start=performance.now()
      let last=rotor.rotation.z,samples=0,error=0,revolutions=0
      while(game.rail.time-a<60/speed+.21){
        await new Promise(requestAnimationFrame)
        if(performance.now()-start>45000)throw Error('wheel motion timed out')
        const z=rotor.rotation.z,theta=last-z
        revolutions+=Math.atan2(Math.sin(theta),Math.cos(theta))/(2*Math.PI)
        last=z
        const drift=Math.abs(revolutions-(game.rail.time-a)*speed/60)
        error=Math.max(error,drift)
        samples++
      }
      return {samples,revolutions,error,seconds:game.rail.time-a,wallSeconds:(performance.now()-start)/1000}
    },rpm)
    await p.keyboard.press('p')
    await p.waitForFunction(()=>game.rail.paused)
    const wheel=()=>p.evaluate(()=>[game.rail.time,game.stage.fixed.getObjectByName('Mühlrad').rotation.z])
    const stopped=await wheel()
    await frames(p,30)
    assert.deepEqual(await wheel(),stopped)
    assert(report.drive.revolutions>1&&report.drive.error<.000001)
    report.drive.stopped=stopped
  }
  await save(target,report)
  console.log({...report,issues:Object.fromEntries(Object.entries(report.issues).map(([k,v])=>[k,v.length]))})
  if(process.argv.includes('--strict')){
    assert.deepEqual(b.errors,[])
    assert(report.tiles>300000&&report.roads===6&&report.posts>800)
    assert.equal(Object.keys(report.structure.plinth.items).length,7)
    assert.equal(Object.keys(report.structure.riser.items).length,238)
    assert(report.rotor.radius>22&&report.rotor.clearance>0&&report.rotor.min>0&&report.rotor.sweep>100)
    assert(report.edge>0)
    for(const [k,a] of Object.entries(report.issues))assert.equal(a.length,0,k)
  }
}finally{await b.browser.close()}
