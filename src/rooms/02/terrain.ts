import {type V3,rng,clamp,smooth,lerp} from '../../core/geometry.ts'
import {Shop,M,mix,tint,type Item} from '../../render/workshop.ts'
import {front,back,slices,ravine,millRun,millGully} from './outline.ts'
import {Relief,crossAt,tailwater,millWater,ripple} from './relief.ts'
import type {Canopy} from './sight.ts'
import type {Assembly} from '../../render/stage.ts'
import {gallery,carve} from './aperture.ts'
import {Turf} from './turf.ts'

type Point={p:V3,tone:number,stone:number,gap:number,sand:boolean,n:V3}
const hypot=Math.hypot,step=5.1,columns=slices(step)
const divisions=286
function splitEdge(a:Point,b:Point,t:number):Point{
  const blend=(u:V3,v:V3):V3=>[lerp(u[0],v[0],t),lerp(u[1],v[1],t),lerp(u[2],v[2],t)]
  return {p:blend(a.p,b.p),n:blend(a.n,b.n),tone:mix(a.tone,b.tone,t),stone:mix(a.stone,b.stone,t),gap:0,sand:false}
}
export async function mountains(g:Shop,ground:Relief,canopy:Canopy,progress:Assembly){
  const rand=rng(177)
  const turf=new Turf(columns,divisions+1)
  function row(i:number){
    const x=columns[i]
    // On a tight arc, sliding the vertices sideways can fold two adjacent
    // triangles over one another. Fade the jitter out before the corner.
    const dx=Math.min((columns[i+1]??x)-x,x-(columns[i-1]??x))*smooth(1410,1320,Math.abs(x))
    const line:Point[]=[]
    for(let j=0;j<=divisions;j++){
      const end=i===0||j===0||i===columns.length-1||j===divisions
      const u=x+(end?0:dx*rand(-.19,.19))
      const z=lerp(back(u),front(u),(j+(end?0:rand(-.207,.207)))/divisions)
      const rails=crossAt(u,z),y=ground.height(u,z,rails)
      canopy.ground(u,y,z)
      const wash=ripple(u*.17,z*.17),fine=ripple(u,z)
      let tone=mix(0x50642c,0x919047,smooth(-2.3,2.52,wash+.27*fine))
      const stone=tint(mix(0x777574,0xa9a392,clamp(.51+.137*wash+.094*fine)),rand(.91,1.06))
      let gap=0
      for(const {cover,d,span,pose} of rails){
        if(Math.abs(cover)<14&&d<24.9&&Math.abs(y-pose.y)<94)gap=cover>=0?1:-1
        if(cover>0||span>4||d>23||Math.abs(y-pose.y)>13)continue
        tone=mix(0x726453,tone,smooth(10,22,d+rand(-2,2)))
      }
      const sand=(z>-124&&Math.abs(ravine(u,z))<97&&y<tailwater(u,z)+6.2)||
        (millRun(u,z)>60&&Math.abs(millGully(u,z))<97&&y<millWater(millRun(u,z))+6.7)
      if(sand)tone=mix(0x746859,0x9a9284,clamp(.55+.13*fine))
      tone=tint(tone,.96+rand(-.048,.066))
      line.push({p:[u,y,z],tone,stone,gap,sand,n:[0,1,0]})
      turf.put(i,j,line[j].p)
    }
    return line
  }
  let last=row(0)
  const patches=new Map<number,Item>()
  for(let i=1;i<columns.length;i++){
    const next=row(i)
    // Interpolate the tangent over the ground foam. Keep the harder
    // facets of the cast cliff faces, especially across ridge lines.
    for(let j=0;j<=divisions;j++){
      const p=next[j].p,q=last[j].p,r=next[Math.max(0,j-1)].p,t=next[Math.min(j+1,divisions)].p
      const x=p[0]-q[0],y=p[1]-q[1],z=p[2]-q[2],u=t[0]-r[0],v=t[1]-r[1],w=t[2]-r[2]
      const a=v*z-w*y,b=w*x-u*z,c=u*y-v*x,l=Math.hypot(a,b,c)
      if(b>0)next[j].n=[a/l,b/l,c/l]
    }
    for(let k=0;k<divisions;k+=32){
      const n=Math.min(divisions,k+32)
      const id=Math.floor((i-1)/26)*100+k
      let item=patches.get(id)
      if(!item){
        const u=columns[Math.min(i+12,columns.length-1)],v=lerp(back(u),front(u),(k+n)/2/divisions)
        item=g.catalog.add('ground',[u,ground.height(u,v),v],[step*26,1,step*(n-k)],0)
        item.materials=[{sku:'T1345',qty:0},{sku:'foam',qty:0},{sku:'rock',qty:0}]
        patches.set(id,item)
      }
      let area=0,hard=0,fill=0
      function tri(a:Point,b:Point,c:Point,threshold?:number){
        if(a.gap*b.gap<0||a.gap*c.gap<0||b.gap*c.gap<0)return
        const [x,y,z]=a.p
        const ash=a.sand&&b.sand&&c.sand
        const limit=threshold??(ash?0:rand(.695,.883))
        if(threshold===undefined&&x>gallery.left-11&&x<gallery.right+11&&z< -638&&
          Math.min(y,b.p[1],c.p[1])<gallery.high&&Math.max(y,b.p[1],c.p[1])>gallery.low){
          carve(a,b,c,splitEdge,(u,v,w)=>tri(u,v,w,limit))
          return
        }
        const dx=b.p[0]-x,dy=b.p[1]-y,dz=b.p[2]-z,ux=c.p[0]-x,uy=c.p[1]-y,uz=c.p[2]-z
        const v=dz*ux-dx*uz
        if(threshold!==undefined&&Math.abs(v)<1e-10)return
        if(v<=0)throw Error(`Folded terrain at ${x},${z}`)
        const surface=.5*hypot(dy*uz-dz*uy,v,dx*uy-dy*ux)
        const slope=.5*v/surface
        area+=surface
        fill+=v*.5*Math.max(0,y+7.3)
        const cliff=!ash&&slope<limit
        if(cliff)hard+=surface
        // Interpolate the grass line across adjacent faces. Both values
        // fit in the existing pair of signed bytes used for terrain UVs.
        const edge=Math.min(a.n[1],b.n[1],c.n[1])<.95
        const layer=(p:Point)=>[Math.round(p.n[1]*125),Math.round((p.stone>>16)*.5)]
        const f:V3=[(dy*uz-dz*uy)/surface*.5,slope,(dx*uy-dy*ux)/surface*.5]
        const normal=({n}:Point):V3=>{
          const k=(cliff?.5:.89)*smooth(-.25,.78,f[0]*n[0]+f[1]*n[1]+f[2]*n[2])
          return [lerp(f[0],n[0],k),lerp(f[1],n[1],k),lerp(f[2],n[2],k)]
        }
        g.face([a.p,b.p,c.p],[a.tone,b.tone,c.tone],ash?M.soil:edge?M.hillside:M.flock,
          edge&&!ash?[layer(a),layer(b),layer(c)]:undefined,
          [normal(a),normal(b),normal(c)])
      }
      g.use(item,()=>{
        for(let j=k;j<n;j++){
          const bl=last[j],br=next[j],tl=last[j+1],tr=next[j+1]
          if(Math.abs(bl.p[1]-tr.p[1])<Math.abs(br.p[1]-tl.p[1])+rand(-2,2)){
            turf.split(i-1,j)
            tri(bl,tl,tr);tri(bl,tr,br)
          }else{tri(bl,tl,br);tri(tl,tr,br)}
        }
      })
      item.qty+=area*1.11e-6
      // A light hollow core under the carved lifts and lift-out covers.
      item.materials![0].qty+=(area-hard)*.000173
      item.materials![1].qty+=fill*.32e-9
      item.materials![2].qty+=hard*.00171
    }
    if(i%91===0)g.finish()
    last=next
    if(i%48===0)await progress(i/columns.length)
  }
  for(const item of patches.values())item.materials=item.materials!.filter(m=>m.qty>.0000005)
  g.finish()
  return turf
}
