// Small architectural massing study. All dimensions are millimetres.
// Repeated details share geometry and are drawn in instanced batches.
import * as T from 'three'
const PI=Math.PI,up=new T.Vector3(0,1,0)
export const ink=0x183234,green=0x214f45,oxid=0x65988c,brass=0xc49642,cream=0xf5e4ba,
  ash=0x373e43,stone=0xb29970,brick=0x9b4731,fawn=0xc7a670,slate=0x435261,black=0x201f1d,lit=0xffc46b
export function random(seed=1905){
  return (a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
}
const geo={
  box:new T.BoxGeometry(),cyl:new T.CylinderGeometry(.5,.5,1,16),
  stick:new T.CylinderGeometry(.5,.5,1,6),cone:new T.ConeGeometry(.5,1,12),
  spire:new T.ConeGeometry(.707,1,4).rotateY(PI/4),
  ball:new T.SphereGeometry(.5,18,12),leaf:new T.IcosahedronGeometry(.5,0),
  bush:new T.DodecahedronGeometry(.5,0),dome:new T.SphereGeometry(.5,32,10,0,2*PI,0,PI/2),
  oct:new T.CylinderGeometry(.5,.5,1,8).rotateY(PI/8)
}
const materials={
  normal:new T.MeshStandardMaterial({roughness:.85}),
  metal:new T.MeshStandardMaterial({roughness:.34,metalness:.31}),
  glass:new T.MeshStandardMaterial({roughness:.25,transparent:true,opacity:.23,depthWrite:false}),
  glow:new T.MeshBasicMaterial(),
  water:new T.MeshStandardMaterial({roughness:.32,metalness:.14})
}
// Give large walls a common coursing regardless of their dimensions.
// Each millimetre of a scaled box maps to the same amount of texture.
function finishTile(cols,rows,repeat,stagger,noise,grout,variation){
  const tile=document.createElement('canvas')
  tile.width=tile.height=512
  const ctx=tile.getContext('2d'),r=random(44269+rows)
  const grey=v=>`rgb(${v},${v},${v})`
  ctx.fillStyle=grey(grout);ctx.fillRect(0,0,512,512)
  const w=512/cols,h=512/rows
  for(let i=0;i<rows;i++)for(let j=-1;j<=cols;j++){
    const x=w*(j+(stagger&&i%2?.5:0)),y=i*h
    const c=r(253-variation,255)
    ctx.fillStyle=grey(c);ctx.fillRect(x+.52,y+.48,w-.84,h-.93)
    ctx.fillStyle=grey(c*.72);ctx.fillRect(x+.66,y+h-1.48,w-1.2,.84)
  }
  const data=ctx.getImageData(0,0,512,512)
  for(let i=0;i<data.data.length;i+=4){
    const n=r(-noise,noise)
    for(let j=0;j<3;j++)data.data[i+j]+=n
  }
  ctx.putImageData(data,0,0)
  const map=new T.CanvasTexture(tile)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  const m=new T.MeshStandardMaterial({map,roughness:.93})
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 sizeMM=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec2 mm=abs(normal.z)>.5?sizeMM.xy:abs(normal.y)>.5?sizeMM.xz:sizeMM.zy;
      vMapUv = uv * mm / ${repeat.toFixed(2)};`)
  }
  m.customProgramCacheKey=()=>String(repeat)
  return m
}
export function prepareFinishes(){
  if(materials.brick)return
  materials.brick=finishTile(24,64,49,true,19,255,78)
  materials.ashlar=finishTile(10,22,74,true,18,92,41)
  materials.pavers=finishTile(14,21,53,true,39,88,56)
  materials.slate=finishTile(25,35,74,true,11,84,31)
  materials.joins=finishTile(8,8,94,false,26,142,33)
}
export function kit(root){
  const batches=new Map(),shape=new T.Matrix4(),rot=new T.Quaternion(),spin=new T.Euler()
  const point=new T.Vector3(),size=new T.Vector3(),direction=new T.Vector3()
  let transform=new T.Matrix4()
  const at=(x,y,z,angle,fn)=>{
    const old=transform
    transform=old.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z))
    fn()
    transform=old
  }
  function place(type,x,y,z,w,h,d,c,angle=0,m='normal'){
    let batch=batches.get(type+' '+m)
    if(!batch){batch={type,m,pieces:[]};batches.set(type+' '+m,batch)}
    if(Array.isArray(angle))rot.setFromEuler(spin.set(...angle,'YXZ'))
    else if(angle!==rot)rot.setFromAxisAngle(up,angle)
    shape.compose(point.set(x,y,z),rot,size.set(w,h,d))
    batch.pieces.push([transform.clone().multiply(shape),c])
  }
  const box=(...a)=>place('box',...a)
  const cyl=(x,y,z,d,h,c,angle=0,m)=>place('cyl',x,y,z,d,h,d,c,angle,m)
  const orb=(x,y,z,d,c,m)=>place('ball',x,y,z,d,d,d,c,0,m)
  function rod(a,b,d,c,m){
    direction.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const len=direction.length()
    if(len<.00001)return
    rot.setFromUnitVectors(up,direction.normalize())
    place('stick',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,d,len,d,c,rot,m)
  }
  function finish(){
    for(const {type,m,pieces} of batches.values()){
      const mesh=new T.InstancedMesh(geo[type],materials[m],pieces.length)
      const color=new T.Color()
      for(const [i,[matrix,c]] of pieces.entries()){
        mesh.setMatrixAt(i,matrix)
        mesh.setColorAt(i,color.set(c))
      }
      mesh.castShadow=m!=='glass'&&m!=='glow'&&m!=='water';mesh.receiveShadow=m!=='glow'
      root.add(mesh)
    }
    batches.clear()
  }
  // One texture per station sign. Keep glyphs separate from geometry.
  function enamel(x,y,z,w,h,label,colour='#143e36',font='Georgia'){
    // In the geometry-only check use the same sign as a thin box.
    if(typeof document==='undefined')return box(x,y,z,w,h,.01,ink)
    const canvas=document.createElement('canvas')
    canvas.height=128;canvas.width=Math.ceil(128*w/h)
    const q=canvas.getContext('2d')
    q.fillStyle=colour;q.fillRect(0,0,canvas.width,128)
    q.lineWidth=4;q.strokeStyle='#e3c28a';q.strokeRect(8,8,canvas.width-16,112)
    q.fillStyle='#fff2cc';q.font='bold 72px '+font;q.textBaseline='middle';q.textAlign='center'
    q.fillText(label,canvas.width/2,68,canvas.width-50)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
    sign.position.set(x,y,z);sign.applyMatrix4(transform);root.add(sign)
  }
  // Vertical clock face looks towards +Z
  function clock(x,y,z,r,hour=13,minute=0){
    cyl(x,y,z,2*r,2,brass,[PI/2,0,0],'metal')
    cyl(x,y,z+1.1,1.79*r,.54,0xffecbf,[PI/2,0,0],'glow')
    for(let i=0;i<12;i++){
      const a=i*PI/6
      box(x+Math.sin(a)*r*.741,y+Math.cos(a)*r*.741,z+1.56,r*.047,r*(i%3?.18:.25),.25,black,[0,0,-a])
    }
    for(const [ang,n] of [[(hour+minute/60)*PI/6,.48],[minute*PI/30,.72]]){
      rod([x,y,z+1.85],[x+Math.sin(ang)*r*n,y+Math.cos(ang)*r*n,z+1.85],.065*r,black)
    }
    orb(x,y,z+2,.14*r,black)
  }
  return {box,place,cyl,rod,orb,at,enamel,clock,finish,root}
}
export function houseRoof(g,x,wall,z,w,d,h,c=slate){
  const ang=Math.atan2(h,d/2)
  for(const s of [-1,1])g.box(x,wall+h/2,z+s*d/4,w+2,1.8,Math.hypot(h,d/2)+1,c,[s*ang,0,0],'slate')
  g.box(x,wall+h,z,w+2,1.5,2.2,ash)
}
export function lamp(g,x,y,z,height=24){
  g.cyl(x,y+height*.5,z,.86,height,green)
  g.cyl(x,y+2,z,2.1,4,ink)
  g.cyl(x,y+height,z,2.6,3.4,lit,0,'glow')
  g.place('cone',x,y+height+2.8,z,4.1,2.8,4.1,ink)
  g.orb(x,y+height+4.3,z,.92,brass)
}
export function person(g,x,y,z,c=0x463c36,a=0,coat=false){
  g.at(x,y,z,a,()=>{
    for(const s of [-1,1]){
      g.rod([s*.58,.48,s*.42],[s*.51,5.8,0],.9,ash)
      g.rod([s*1.31,8.25,0],[s*1.61,5.43,s*.65],.72,c)
    }
    if(coat)g.place('cone',0,5.4,0,3.9,6.6,3.9,c)
    g.place('bush',0,6.97,0,3.24,4.9,2.3,c)
    g.orb(0,9.91,.16,1.98,0xe6b48d)
    g.cyl(0,10.54,0,2.75,.21,black);g.cyl(0,10.96,0,1.98,.8,c)
    if(!coat)g.box(1.89,3.63,.65,1.3,2.56,3.5,0x955934)
  })
}
export function tree(g,r,x,y,z,h){
  g.rod([x,y,z],[x,y+.78*h,z],.05*h,0x5c4731)
  const b=[0x3f6240,0x5e763e,0x80954c,0x657737,0xa5a14d,0xb28d40,0x496433][Math.floor(r(0,7))]
  for(let i=0;i<9;i++){
    const w=r(.24,.46)*h
    g.place(i%3?'bush':'leaf',x+r(-.21,.21)*h,y+r(.49,.88)*h,z+r(-.19,.19)*h,w,w*1.29,w,b,[r(0,6),r(0,6),r(0,6)])
  }
}
