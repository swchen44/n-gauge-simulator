import {openBrowser,save} from './browser.mjs'

// Sample the transformed triangles rather than the authored height function.
// This also catches excursions introduced by triangulation along a bank.
function testLand(){
  const {stage}=window.game
  const catalog=stage.catalog.items,grid=new Map(),decks=new Map(),roads=[]
  const ix=x=>Math.floor(x/25),id=(u,v)=>u*1000+v
  function add(g,tri){
    const [a,b,c]=tri
    const ax=b[0]-a[0],bx=c[0]-a[0],az=b[2]-a[2],bz=c[2]-a[2],det=ax*bz-bx*az
    if(Math.abs(det)<.001)return
    const at=(x,z)=>{
      x-=a[0];z-=a[2]
      const u=(x*bz-z*bx)/det,v=(z*ax-x*az)/det
      if(u<-.0001||v<-.0001||u+v>1.0001)return -1000
      return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])
    }
    for(let i=ix(Math.min(a[0],b[0],c[0]));i<=ix(Math.max(a[0],b[0],c[0]));i++)
      for(let j=ix(Math.min(a[2],b[2],c[2]));j<=ix(Math.max(a[2],b[2],c[2]));j++){
        const key=id(i,j)
        if(!g.has(key))g.set(key,[])
        g.get(key).push(at)
      }
  }
  function height(g,x,z){
    let peak=-1000
    for(const sample of g.get(id(ix(x),ix(z)))||[])peak=Math.max(peak,sample(x,z))
    return peak
  }
  stage.fixed.traverse(mesh=>{
    if(!mesh.isMesh)return
    const {geometry:geo}=mesh,pts=geo.attributes.position.array
    const tags=geo.attributes.iTag.array,look=geo.attributes.iLook.array
    const vertex=i=>geo.index?geo.index.getX(i):i
    const elements=geo.index?.count??pts.length/3
    const triangle=i=>[0,1,2].map(a=>{const j=vertex(i+a)*3;return pts.subarray(j,j+3)})
    if(mesh.name==='terrain'){
      for(let i=0;i<elements;i+=3)add(grid,triangle(i))
      return
    }
    function surface(i,p){
      add(decks,p)
      const item=catalog[tags[i*2]-1],sku=item?.sku
      if(sku==='road'&&p[0][2]<-401&&[9,26].includes(look[i*4+3])&&p.every(q=>q[1]>68.68))roads.push(p)
      if(sku==='road'&&Math.abs(p[0][0])<1150&&p[0][2]>517&&p[0][2]<1130&&
          look[i*4+3]===9&&look[i*4]<(look instanceof Uint8Array?255:1)*.75){
        // Town paving and road deck, excluding isolated painted strokes.
        for(const b of p)if(b[1]<-2.7||b[2]>922)return
        if(Math.max(...p.map(q=>q[1]))-Math.min(...p.map(q=>q[1]))>2.04)return
        roads.push(p)
      }
    }
    if(mesh.isInstancedMesh){
      if(mesh.name!=='box')return
      const array=mesh.instanceMatrix.array
      for(let i=0;i<mesh.count;i++){
        const item=catalog[tags[i*2]-1]
        if(!['road','masonry','23-241'].includes(item?.sku))continue
        const m=array.subarray(i*16,i*16+16)
        if(m[5]<.01||Math.abs(m[0]*m[10]-m[2]*m[8])<5)continue
        const pos=(a,b)=>[0,1,2].map(j=>m[j+12]+.5*(a*m[j]+m[j+4]+b*m[j+8]))
        const A=pos(-1,-1),B=pos(-1,1),C=pos(1,1),D=pos(1,-1)
        surface(i,[A,B,C]);surface(i,[A,C,D])
      }
    }else if(mesh.name==='tri')for(let i=0;i<elements;i+=3){
      const v=vertex(i)
      if(!['road','masonry','rock'].includes(catalog[tags[v*2]-1]?.sku))continue
      surface(v,triangle(i))
    }
  })
  let samples=0,worst=-1e3,where=[],fail=0
  for(const [a,b,c] of roads){
    const length=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2])
    const n=Math.max(2,Math.ceil(Math.max(length(a,b),length(b,c),length(c,a))/2.1))
    for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){
      const [x,y,z]=[0,1,2].map(k=>a[k]+(b[k]-a[k])*i/n+(c[k]-a[k])*j/n)
      const delta=height(grid,x,z)-y
      samples++
      if(delta>worst){worst=delta;where=[x,y,z]}
      if(delta>0)fail++
    }
  }
  const bases={tested:0,errors:[]},trees={tested:0,above:[]}
  for(const item of catalog){
    const [x,y,z]=item.pos
    if(['23-500','bus','23-655A'].includes(item.sku)){
      bases.tested++
      const d=y-height(decks,x,z)
      if(Math.abs(d)>.14)bases.errors.push([item.key,[x,y,z],d])
    }
    if(/^24-56[4-7]$/.test(item.sku)){
      trees.tested++
      const bed=Math.max(height(grid,x,z),height(decks,x,z))
      if(y-bed>1.97)trees.above.push([item.key,[x,y,z],y-bed])
    }
  }
  return {townAndFarms:{surfaceTriangles:roads.length,samples,fail,worst,where},vehicleOrigins:bases,trees}
}
const r=await openBrowser(1024,678)
try{
  await r.go('clean&freeze')
  const result=await r.page.evaluate(testLand)
  await save(process.argv[2]||'.work/land.json',result)
  console.log(result.townAndFarms,result.vehicleOrigins,'trees',result.trees.tested,'check',result.trees.above.length)
  console.log(result.trees.above.slice(0,4))
}finally{await r.browser.close()}
