// A rail loading gauge can clear branches even when they poke out of
// the vault above the viewer. Check the visible lining independently.
import {openBrowser,save} from './browser.mjs'
import assert from 'node:assert/strict'
import {circuits,vaultFlare} from '../src/rooms/02/tracks.ts'

function inspect(tunnels){
  const {stage}=game,items=stage.catalog.items
  const cells=new Map(),worst=new Map()
  const k=(x,y,z)=>x+y*256+z*32768
  const cell=x=>Math.floor(x/18)
  for(const q of tunnels){
    const {x,y,z,w,r}=q
    for(let i=cell(x-w-3);i<=cell(x+w+3);i++)
      for(let j=cell(y-10);j<=cell(y+r+21);j++)
        for(let a=cell(z-w-3);a<=cell(z+w+3);a++){
          const index=k(i,j,a)
          if(!cells.has(index))cells.set(index,[])
          cells.get(index).push(q)
        }
  }
  const key=(x,y,z)=>k(cell(x),cell(y),cell(z))
  let examined=0
  function test(x,y,z,id,mode){
    const set=cells.get(key(x,y,z))
    if(!set)return
    examined++
    for(const q of set){
      const dx=x-q.x,dz=z-q.z,t=dx*q.cos+dz*q.sin
      if(Math.abs(t)>2.06)continue
      const h=y-q.y-q.rise*t
      if(h<=-7.43||h>=q.r+18.8)continue
      const d=Math.abs(dz*q.cos-dx*q.sin)
      if(d>=q.w)continue
      let depth=q.w-d
      if(h>q.r)depth=Math.min(depth,(1-Math.hypot(d/q.w,(h-q.r)/18.8))*18.8)
      const item=items[id-1]
      if(!item||depth<=.22||worst.get(id)?.depth>=depth)continue
      worst.set(id,{id,key:item.key,sku:item.sku,box:item.size,origin:item.pos,mode,
        depth,route:q.route,at:q.at+t,x,y,z,side:d,height:h})
    }
  }
  stage.scene.updateMatrixWorld(true)
  const artificial=new Set(['fenster','mouth','vault'])
  stage.sceneryLids.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    const {position:a,iTag:tag,iLook:look}=mesh.geometry.attributes
    if(!tag||!look)return
    const matrix=mesh.matrixWorld.clone()
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      if(mesh.isInstancedMesh){
        mesh.getMatrixAt(i,matrix);matrix.premultiply(mesh.matrixWorld)
        const e=matrix.elements
        if(e[13]<-18||e[13]>436)continue
        if(artificial.has(items[tag.getX(i)-1]?.sku))continue
      }
      const m=matrix.elements
      for(let j=0;j<a.count;j++){
        const idx=mesh.isInstancedMesh?i:j,id=tag.getX(idx)
        if(!mesh.isInstancedMesh&&artificial.has(items[id-1]?.sku))continue
        const x=a.getX(j),y=a.getY(j),z=a.getZ(j)
        test(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],
          m[2]*x+m[6]*y+m[10]*z+m[14],id,look.getW(idx))
      }
    }
  })
  const hits=Array.from(worst.values()).sort((a,b)=>b.depth-a.depth)
  const count={}
  for(const h of hits)count[h.sku]=(count[h.sku]??0)+1
  return {examined,count,hits}
}

const tunnels=[]
for(const c of circuits)for(const [from,to] of c.tunnel){
  const n=Math.ceil((to-from-4)/3.75)
  for(let j=0;j<=n;j++){
    const at=from+2+(to-from-4)*j/n,p=c.path.at(at),f=vaultFlare(c,at)
    tunnels.push({...p,route:c.id,at,w:20.4+23.4*f,r:24.8+4.3*f,sin:Math.sin(p.a),cos:Math.cos(p.a),rise:Math.tan(p.incline??0)})
  }
}
const b=await openBrowser(1040,624)
try{
  await b.go('room=02&freeze&clean&view=snow&quality=high')
  const result=await b.page.evaluate(inspect,tunnels)
  console.log('Checked',result.examined,'vertices near liners',result.count)
  await save(process.argv[2]||'.work/alpine-lining.json',result)
  assert.deepEqual(b.errors,[])
  if(process.argv.includes('--strict'))assert.equal(result.hits.length,0)
}finally{await b.browser.close()}
