import * as T from 'three'

// A second index list for small castings. These use the original vertices,
// normals and UVs. They never replace a tree with a billboard or remove a
// branch, and they share the exact same instance matrices and pick IDs.
type Detail={indices:T.BufferAttribute,counts:number[],limits:number[]}
const tables=new WeakMap<T.BufferGeometry,Detail|null>()
function build(kind:string,g:T.BufferGeometry):Detail|null {
  const pos=g.getAttribute('position')
  const lists:number[][]=[g.index?Array.from(g.index.array):Array.from({length:pos.count},(_,i)=>i)]
  const limits:number[]=[]
  function level(scale:number,vertices:number[]){
    lists.push(vertices);limits.push(scale)
  }
  const grid=(cols:number,w:number[],h:number[])=>{
    const list:number[]=[]
    for(let k=1;k<h.length;k++)for(let j=1;j<w.length;j++){
      const a=h[k-1]*cols,b=h[k]*cols,lo=w[j-1],hi=w[j]
      list.push(a+lo,b+lo,a+hi,b+lo,b+hi,a+hi)
    }
    return list
  }
  function octahedron(count:number){
    // Choose vertices on the original surface. For a fibre crown only use
    // the first 60 vertices, which form its closed, unmasked centre.
    const point=(x:number,y:number,z:number)=>{
      let i=0,best=-Infinity
      for(let j=0;j<count;j++){
        const v=x*pos.getX(j)+y*pos.getY(j)+z*pos.getZ(j)
        if(v>best){best=v;i=j}
      }
      return i
    }
    const u=point(.01,1,0),d=point(-.01,-1,0)
    const rim=[point(1,0,.01),point(0,.01,1),point(-1,0,-.01),point(0,-.01,-1)]
    const faces:number[]=[]
    for(let i=0;i<4;i++){
      const a=rim[i],b=rim[(i+1)%4]
      faces.push(a,b,d,b,a,u)
    }
    return faces
  }
  if(g.userData.lo){
    level(.195,Array.from(g.userData.lo))
  }else if(kind==='wadding'){
    // Ease the fold in each of the fibre tufts once it is subpixel.
    const flat=lists[0].slice(0,60)
    for(let j=61;j<pos.count;j+=5)flat.push(j,j+1,j+2,j+2,j+3,j)
    level(.63,flat)
    // The same core and an even Fibonacci spread of tufts on a distant
    // crown. Keep enough overlapping edges to fill a two-pixel profile.
    level(1.86,flat.slice(0,60+6*14))
    level(5,flat.slice(0,60+6*5))
    level(9,flat.slice(0,60))
    level(13,octahedron(60))
  }else if(kind==='rice'||kind==='crops'){
    const middle:number[]=[],far:number[]=[]
    for(let j=0;j<pos.count;j+=5){
      // Keep the middle and one of the outer blades on every plant.
      const k=(j/5)%8
      if(k!==6&&k!==7)middle.push(j,j+1,j+2,j+1,j+3,j+2,j+2,j+3,j+4)
      far.push(j+2,j+3,j+4)
      if(k%2===0)far.push(j,j+1,j+2,j+1,j+3,j+2)
    }
    level(.95,middle)
    level(2.4,far)
    const blades:number[]=[]
    for(let j=0;j<pos.count;j+=5)blades.push(j,j+1,j+4)
    level(6,blades)
    const rows:number[]=[]
    for(let j=0;j<pos.count;j+=15)rows.push(j,j+1,j+4)
    level(19,rows)
  }else if(kind==='spray'){
    level(.84,grid(4,[0,1,3],[0,2,3]))
    level(2.36,grid(4,[0,3],[0,2,3]))
    level(5,grid(4,[0,3],[0,3]))
  }else if(kind==='cone'||kind==='pipe'||kind==='cyl'||kind==='turning'){
    const sides=kind==='cone'?8:kind==='cyl'?12:kind==='turning'?28:7
    function turn(n:number){
      const picks=Array.from({length:n+1},(_,i)=>Math.round(i*sides/n))
      const faces=grid(sides+1,picks,[0,1])
      for(const shift of [0,sides+1])for(let i=2;i<n;i++)faces.push(shift,shift+picks[i-1],shift+picks[i])
      return faces
    }
    level(.54,turn(kind==='turning'?12:kind==='cyl'?7:5))
    level(1.1,turn(4))
    if(kind==='cone')level(4.3,turn(3))
  }else if(kind==='oval'){
    level(.59,grid(11,[0,2,3,5,7,8,10],[0,2,4,5,7]))
    level(1.32,grid(11,[0,2,5,8,10],[0,2,5,7]))
  }else if(kind==='flower'){
    // Florets grow around a closed icosahedral centre.
    level(.477,lists[0].slice(0,60+5*24))
    level(1.142,lists[0].slice(0,60))
  }else if(kind==='bead'||kind==='boulder'){
    level(kind==='boulder'?4:.83,octahedron(pos.count))
    if(kind==='bead')level(6.8,[])
  }else if(kind==='mk-plum'){
    level(.89,grid(8,[0,2,4,6,7],[0,2,4]))
    level(6.8,[])
  }else if(kind==='mk-frond'||kind==='mk-banana'){
    level(.96,g.userData.outline)
  }else if(kind==='flexSeat'){
    level(.29,g.userData.levels[0])
    level(.79,g.userData.levels[1])
    level(2.22,[])
  }else if(kind==='chip'){
    // Loose grit only. The continuous moulded track bed stays present.
    level(3.2,[])
  }else return null
  return {indices:new T.Uint16BufferAttribute(lists.flat(),1),limits,counts:lists.map(a=>a.length)}
}

export function planDetail(mesh:T.InstancedMesh,base:T.BufferGeometry,kind:string,level:{enabled:boolean,budget:number},fixed=true){
  if(!tables.has(base))tables.set(base,build(kind,base))
  const table=tables.get(base)
  if(!table)return
  const {indices,counts,limits}=table
  const g=mesh.geometry
  g.userData.fullCount=counts[0]
  g.setIndex(indices);g.setDrawRange(0,counts[0])
  const p=new T.Vector3()
  // Offset transitions between neighbouring tiles. Test the nearest point
  // of each tile, never its centre, to protect the edge nearest the lens.
  const m=mesh.instanceMatrix.array
  const offset=1+.143*Math.sin(m[12]*13.73+m[14]*7.46)
  mesh.onBeforeRender=(r,scene,camera)=>{
    let k=0,start=0
    if(level.enabled && (fixed||level.budget>0) && mesh.boundingSphere){
      const cameraSpace=p.copy(mesh.boundingSphere.center).applyMatrix4(mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
      const budget=level.budget
      const z=camera.projectionMatrix.elements[15]===1?1:Math.max(0,-cameraSpace.z-mesh.boundingSphere.radius*(budget===2?.51:budget?.78:1))
      const height=r.getRenderTarget()?.height??r.domElement.height
      const pitch=2*z/(height*camera.projectionMatrix.elements[5])
      // Keep nearby car bodies and their bogies round in a moving view.
      const mm=!fixed?pitch*(budget===2?2.3:1.27):
        budget===2?Math.max(kind==='wadding'?6.55:kind==='chip'||kind==='bead'?0:1.52,pitch*6.1):
        budget===1?pitch*2.22:pitch
      // Preserve the full original detail choices on the photo profile.
      const levels=budget?limits.length:kind==='turning'||kind==='boulder'||kind==='chip'?0:
        kind==='wadding'||kind==='rice'||kind==='crops'||kind==='spray'||kind==='cone'?2:kind==='bead'?1:limits.length
      while(k<levels && mm>limits[k]*offset)start+=counts[k++]
    }
    g.setDrawRange(start,counts[k])
  }
}
