import {type Pose,type Piece,clamp,lerp,smooth,onPiece,diff} from '../../core/geometry.ts'
import {back,bank,incision,millRun,millGully,ravine,top} from './outline.ts'
import {millWater,wheelPit} from './millpond.ts'
export {millWater}
import {circuits,spans,tunnels,at,chaletStop} from './tracks.ts'
import type {Circuit} from '../../core/types.ts'

type Region={p:Piece,c:Circuit,sn:number,cs:number,sgn:number}
type Cross={route:Circuit,pose:Pose,d:number,s:number,side:number,buried:boolean,cover:number,span:number}
// Signed distances to every track above this point, including the separate
// turns in the same helix. A nearest-only search would lose the upper turn.
const tiles=new Map<number,Region[]>(),cell=96,margin=116
const key=(x:number,z:number)=>Math.floor(x/cell)+Math.floor(z/cell)*64
for(const c of circuits)for(const p of c.path.pieces){
  const record={p,c,sn:Math.sin(p.origin.a),cs:Math.cos(p.origin.a),sgn:Math.sign(p.sweep)}
  const covered=new Set<number>()
  for(let t=0;t<p.length+20;t+=20){
    const {x,z}=onPiece(p,Math.min(t,p.length))
    for(let i=Math.floor((x-margin)/cell);i<=Math.floor((x+margin)/cell);i++)
      for(let j=Math.floor((z-margin)/cell);j<=Math.floor((z+margin)/cell);j++)covered.add(i+64*j)
  }
  for(const k of covered){
    if(!tiles.has(k))tiles.set(k,[])
    tiles.get(k)!.push(record)
  }
}
export const abutments=spans.filter(q=>q.route.id!=='B').concat({
  ...spans[2],to:spans[2].route.path.length+spans[3].to
})
// Positive inside a bridge span. A bridge crossing the lap seam has no
// abutment at s=0. The two limbs of the waist have separate supports.
export function spanAt(c:Circuit,s:number){
  let out=-Infinity
  for(const q of abutments)if(q.route===c){
    const half=(q.to-q.from)*.5
    out=Math.max(out,half-Math.abs(diff(s-q.from-half,c.path.length)))
  }
  return out
}
export function crossAt(x:number,z:number,radius=105):Cross[]{
  const crosses:Cross[]=[]
  for(const {p,c,sn,cs,sgn} of tiles.get(key(x,z))??[]){
    const dx=x-p.origin.x,dz=z-p.origin.z
    let along=dx*cs+dz*sn,side=dz*cs-dx*sn
    if(p.radius){
      const a=p.radius-side*sgn
      const r2=a*a+along*along
      if(r2<(p.radius-radius)**2||r2>(p.radius+radius)**2)continue
      side=sgn*(p.radius-Math.sqrt(r2))
      along=Math.atan2(along,a)*p.radius
    }
    if(along<-.000001||along>=p.length-.000001||Math.abs(side)>radius)continue
    const s=p.s+along
    let cover=-Infinity
    for(const [a,b] of c.tunnel)cover=Math.max(cover,Math.min(s-a,b-s))
    crosses.push({route:c,pose:onPiece(p,along),d:Math.abs(side),s,side,buried:cover>=0,cover,span:spanAt(c,s)})
  }
  return crosses
}
export const gates=tunnels.map(t=>{
  const p=t.route.path.at(t.s)
  return {...t,p,cos:t.sign*Math.cos(p.a),sin:t.sign*Math.sin(p.a)}
})
export function mouth(x:number,z:number,r:number,w:number){
  for(const {p,cos,sin} of gates){
    const dx=x-p.x,dz=z-p.z
    if(Math.abs(dx*cos+dz*sin)<r&&Math.abs(dz*cos-dx*sin)<w)return true
  }
  return false
}
const sq=(x:number)=>x*x
const pill=(x:number,z:number,a:number,b:number,mid:number)=>Math.sqrt(sq(x-clamp(x,a,b))+sq(z-mid))
export function ripple(x:number,z:number){
  return Math.sin(x*.054+z*.085)+.69*Math.sin(x*.123-z*.103)+.47*Math.cos(.26*x+.183*z)+
    .31*Math.sin(.535*z-.371*x)+.21*Math.sin(x*.821-z*.343)
}
const nearHill=(x:number,z:number,a:number,b:number,u:number,v:number,f=15)=>1-smooth(0,f,Math.max(Math.abs(x-a)-u,Math.abs(z-b)-v))
export const squareFloor=-6.56,benchFloor=168.7,peak=515,lowPlatform=-7.22
export const plaza=(x:number,z:number)=>nearHill(x,z,-959,60,335,388,35)
export const pasture=(x:number,z:number)=>nearHill(x,z,-99,-162,184,130,57)
export const sunTerrace=(x:number,z:number)=>nearHill(x,z,956,-116,119,46,33)
export const innTerrace=(x:number,z:number)=>nearHill(x,z,399,-230,57,35,25)
export const brookTerrace=(x:number,z:number)=>nearHill(x,z,1075,430,142,69,28)
export const fort=(x:number,z:number)=>Math.hypot((x-814)*.86,z+355)
export const crownFace=(x:number,z:number)=>pill(x,z,526,951,-338)
export function tailwater(x:number,z:number){
  return -120+171*smooth(361,-63,z)+2.4*Math.sin(z*.034)*smooth(401,213,z)
}

// Several lifts cut from foam, with a separately cut crown. The west rib
// ends before the timber trestle. The ledges face the front and the rear
// carries the covered platform below the upper-level station.
export function sculpt(x:number,z:number){
  const fine=ripple(x,z),wide=ripple(x*.346+8,z*.28+16),big=ripple(x*.151,z*.113)
  const rough=wide*3.28+fine*1.26+big*3.37,fold=wide*8.5+big*5+fine*2.4
  const w=Math.hypot(x+102,z+165),e=Math.hypot(x-910,z+165)
  const r=Math.min(w,e)
  const grass=5.8+3.9*big+1.31*wide+.52*fine
  let y=top+grass
  y=lerp(y,squareFloor,plaza(x,z))
  // Lower western and eastern escarpments.
  const low=108+(z-239)*.022+rough*.81
  const foot=112+rough+big*3
  y=Math.max(y,lerp(top+grass,low,1-smooth(431,491,r+fold)))
  y=Math.max(y,lerp(top,foot,(1-smooth(405,460,pill(x,z,-102,910,-229)+fold))*smooth(377,113,z)))
  // Low routes burrow into two separate wings.
  const wing=smooth(1309,1360,x+rough)*smooth(182,108,z+fold)*smooth(-540,-453,z)
  const spur=smooth(-594,-505,x+rough)*smooth(-335,-442,z+fold)*smooth(-628,-541,z)
  y=Math.max(y,top+(94+rough)*wing,top+(89+rough)*spur)
  const over=18*smooth(-57,-312,z)
  const west=177+rough*.96+over
  const inner=pill(x,z,-102,903,-194)+fold
  const cut=smooth(-204,110,z)*smooth(-87,-390,x)*66
  y=Math.max(y,lerp(top,west,1-smooth(289,364,inner+cut)))
  y=Math.max(y,lerp(top,180+(z-130)*.035+rough,1-smooth(332,392,e+fold)))
  // A timber hamlet behind the curved trestle.
  y=lerp(y,benchFloor,pasture(x,z))
  // Upper railway, perched villages and high limestone crags. A recess
  // behind the curved viaduct leaves the arches open to sunlight.
  const terrace=crownFace(x,z)
  const cutout=102*smooth(224,437,x)*smooth(877,713,x)*smooth(-284,-60,z)
  const topR=terrace+fold+cutout
  const outer=296+smooth(-8,-645,z)*23+rough
  y=Math.max(y,lerp(top,outer,1-smooth(292,366,topR)))
  const crag=Math.hypot((x-810)*.69,z+350)
  const westHorn=Math.hypot((x-397)*.79,z+331)
  y=Math.max(y,lerp(top,358+15*big+rough,1-smooth(148,226,westHorn+fold)))
  y=Math.max(y,lerp(top,368+12*big+rough,1-smooth(187,262,crag+fold)))
  y=Math.max(y,lerp(top,428+12*big+rough,1-smooth(121,195,crag+rough)))
  y=Math.max(y,lerp(top,peak+rough*1.6,1-smooth(70,132,fort(x,z)+fold*.8)))
  y=lerp(y,peak,1-smooth(68,93,fort(x,z)))
  y=lerp(y,299.4,sunTerrace(x,z))
  y=lerp(y,361.3,innTerrace(x,z))
  y=lerp(y,squareFloor,plaza(x,z))
  y=lerp(y,-5.15,brookTerrace(x,z))
  y=lerp(y,top,nearHill(x,z,-835,496,204,60,16))
  y=lerp(y,-5.67,nearHill(x,z,-814,666,174,21,9))
  // The main gorge snakes forward beneath the metal arch, then turns
  // across the waist and drops through the two low trestles.
  const v=Math.abs(ravine(x,z))
  if(v<253&&z>-191){
    const narrow=smooth(365,123,z),base=tailwater(x,z)
    const bed=base-10+fine*1.22
    const rim=smooth(38,182,v+fold)*(155-narrow*61)
    const gorge=lerp(bed,bed+rim,smooth(20,87,v))+smooth(31,64,v+rough)*(11+wide*7.8)
    const side=smooth(114-27*narrow,177+7*narrow,v+rough)
    y=lerp(y,Math.min(y,lerp(gorge,y,side)),smooth(-180,-19,z))
  }
  const t=millRun(x,z),cross=Math.abs(millGully(x,z))
  if(t>112&&cross<158){
    const bed=millWater(t)-8+fine*2.05
    y=lerp(y,Math.min(y,lerp(bed,y,smooth(22,125,cross+rough))),
      smooth(127,193,t)*smooth(-1158,-1205,x)*smooth(255,302,z))
  }
  return wheelPit(x,z,y)
}
const stopA=at(0,'gallery'),stopB=at(1,'belvedere')
export class Relief {
  height(x:number,z:number,near=crossAt(x,z)){
    let y=sculpt(x,z),floor=-200,ceiling=680
    const grain=ripple(x,z)
    for(const {route,pose,d,side,s,span,buried,cover} of near){
      const h=pose.y+top
      const between=route.id==='C'&&side<0||route.id==='D'&&side>0
      if(buried){
        // The haunches of the flared station vault start before the
        // platform. Taper the rock cover across them and leave space
        // for the diagonal edges of adjacent 5 mm terrain triangles.
        const r=route.id==='A'?21+21*smooth(341,318,Math.abs(s-stopA)):between?26:21
        const rock=pose.y+54+Math.min(1,cover/58)*(14+grain*4)
        const ledge=rock-(Math.max(0,d-r)**1.38)*2.37
        floor=Math.max(floor,ledge)
        if(cover<28&&d<44){
          const cap=h+60+Math.max(0,cover-6)*6.3+Math.max(0,d-21)**1.63
          ceiling=Math.min(ceiling,cap)
        }
        continue
      }
      const lower=route.id==='C'||route.id==='D'
      const station=route.id==='B'&&Math.abs(s-stopB)<204
      const bay=station&&side<0&&Math.abs(s-stopB-chaletStop.along)<chaletStop.width/2+8
      const flat=bay?chaletStop.edge+chaletStop.depth+7:station&&side<0?49:station&&side>0?29:between?24.8:lower?16.3:18.3
      const k=Math.max(0,d-flat)
      const slope=k*(1.21+Math.min(3.96,k*.055))
      const a=span>0?smooth(0,30,span):0
      // The one place where an elevated deck crosses the exposed track
      // below is constrained by that lower track, not its upper support.
      if(a<1)floor=Math.max(floor,h-slope-301*a)
      const cut=k*(1.38+Math.min(6.7,k*.064))
      // Rebate the skin below the roadbed at the portal joints. Its
      // underside is at -7.36 mm. Allow for grade across a mesh cell.
      const lip=cover>-12&&d<19?.42*smooth(-12,-3,cover)*smooth(19,11,d):0
      // The two A portals immediately under the steel approaches need
      // a thin roof, leaving 46+ mm clear underneath the girder flange.
      const recess=span>0?(route.id==='A'&&s<800?6.31:22):0
      ceiling=Math.min(ceiling,h+cut+.02-lip-Math.min(recess,Math.max(0,span*.5)))
    }
    y=Math.min(Math.max(y,floor),ceiling)
    const distance=bank(x,z)
    const edge=top-incision(x,z)
    const gain=z<back(x)+80?60:37
    return lerp(edge,y,smooth(0,gain,distance))
  }
  slope(x:number,z:number,r=4){
    return Math.hypot(this.height(x+r,z)-this.height(x-r,z),this.height(x,z+r)-this.height(x,z-r))/(2*r)
  }
}
