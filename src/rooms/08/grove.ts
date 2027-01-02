import * as T from 'three'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {M,Shop,cast,mix,tint} from '../../render/workshop.ts'
import {broad,tuft,fern} from '../03/foliage.ts'
import {S} from './craft.ts'
import {ground,channels} from './land.ts'
import {roads,front} from './tracks.ts'
import {blocks} from './town.ts'

function frond(palm:boolean){
  const geom=new T.BufferGeometry(),vertices:number[]=[],uv:number[]=[],indices:number[]=[],far:number[]=[]
  const r=rng(palm?117:613)
  const n=palm?17:11
  const rib=(t:number)=>1.06*t-1.32*t*t
  const v=(x:number,y:number,z:number)=>{
    const i=vertices.length/3
    vertices.push(x,y,z);uv.push(x,z+.5)
    return i
  }
  for(const side of S){
    // The individual leaflets are cut and folded down from the central rib.
    // Save an alternate, continuous outline for distant trees.
    let a0=0,b0=0
    for(let j=0;j<=n;j++){
      const s=j/n,f=Math.sin(Math.PI*s),w=.482*Math.pow(f,.62)+.006
      const a=v(s,rib(s)+.015,0),b=v(s+.114*f,rib(s)-.151*f,side*w)
      if(j){
        if(j%3===0||j===n){
          far.push(a0,b0,a,a,b0,b);a0=a;b0=b
        }
        const q=s-1/n,t=Math.max(.01,s-r(.003,palm?.025:.012))
        const wp=.51*Math.sin(t*PI)**.61,last=Math.sin(q*PI)
        const root=v(q,rib(q),0)
        const tip=v(t+f*r(.074,.16),rib(t)-.137*f+f*r(-.041,.035),side*wp)
        const lip=v(q+(palm?.198:.125)*last,rib(q)-.166*last,side*(.5*last**.62+.006))
        const mid=v(q+.48/n+f*.038,rib(q+.48/n)-.041*f,side*wp*.54)
        indices.push(root,mid,a,a,mid,tip,root,lip,mid,mid,lip,tip)
      }else{a0=a;b0=b}
    }
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(indices);geom.computeVertexNormals()
  const normals=geom.getAttribute('normal')
  for(let i=0;i<normals.count;i++)if(normals.getY(i)<0)normals.setXYZ(i,-normals.getX(i),-normals.getY(i),-normals.getZ(i))
  else if(Math.abs(normals.getY(i))<.0001)normals.setXYZ(i,0,1,0)
  geom.userData.outline=far
  cast(palm?'mk-frond':'mk-banana',geom)
}
frond(true);frond(false)
function coconut(g:Shop,r:ReturnType<typeof rng>,h:number,d:number){
  const stem=h*.82,bend=h*r(-.19,.17),diam=h*.027,thick=0x876d4f
  const base=(i:number):V3=>[bend*Math.sin(i*PI*.48),stem*i,3.18*Math.sin(i*PI)]
  const p=base(1)
  for(let k=0;k<9;k++){
    const a=base(k/9),b=base((k+1)/9)
    g.tube(a,b,diam*(1.36-.069*k),tint(thick,r(.78,1.06)),M.wood)
    g.cyl(...b,diam*(1.41-.069*k),.53,0xb1986e,M.wood)
  }
  for(let k=0;k<7;k++){
    const t=k*PI/3.5
    g.oval(p[0]+1.57*Math.cos(t),p[1]-1.11-k%2,1.68*Math.sin(t),2.25,2.86,2.44,0x9b9c33,M.leafage,t)
  }
  const offset=r(0,PI)
  for(let j=0;j<14;j++){
    const a=offset+j*2.39996+r(-.16,.16),lift=j*.087-.39
    const l=d*r(.41,.589),c=tint(j<2?0x787633:0x537d2b,r(.71,1.17))
    g.at(p,a,()=>{
      g.shape('mk-frond',0,0,0,l,l*r(.75,1.1),l*r(.32,.59),c,M.leafage,[r(-.24,.23),0,lift])
      g.tube([0,0,0],[l*.28*Math.cos(lift),l*(.184+.251*Math.sin(lift)),0],.48,0x899441,M.leafage,'cone')
    })
  }
}
function bananas(g:Shop,r:ReturnType<typeof rng>,h:number){
  for(const side of S){
    const dy=h*(side===1?.59:.36),x=side*3.13
    g.tube([side*1.72,0,0],[x,dy,0],2.91,0x879047,M.timberWall,'cone')
    for(let j=0;j<9;j++)g.at([x,dy,0],j*2.39996+side,()=>{
      const l=h*r(.34,.52)
      g.shape('mk-banana',0,0,0,l,l*r(.64,.95),l*r(.38,.56),tint(0x5c902c,r(.682,1.21)),M.leafage,[r(-.18,.18),0,-.44+j*.19])
    })
    if(side===1)for(let n=0;n<12;n++)g.shape('cone',x+1.25+Math.cos(n*2.4),dy-1.26-n*.39,Math.sin(n*2.4),1.12,2.62,1.31,0xadba37,M.leafage,[0,n*2.4,.63])
  }
}
const rails=roads.flatMap(({path})=>Array.from({length:Math.ceil(path.length/12)},(_,i)=>path.at(i*12)))
export function grove(g:Shop){
  const r=rng(6089)
  const planted:{x:number,z:number,w:number}[]=[]
  function plant(x:number,z:number,h:number,kind:number,rich=false){
    const palm=kind===1,banana=kind===2
    const w=banana?h*.88:h*(palm?.696:.72),foot=banana?w*.41:w*.23
    if(Math.abs(z)>922||Math.abs(x)>2274||channels.some(([a,b])=>x>a-7&&x<b+7))return
    if(x>-1820&&x< -1328&&z> -175&&z<210)return
    if(x> -1900&&x< -365&&z< -219)return
    if(x> -1188&&x< -1126&&z>340&&z<808)return
    let room=91
    for(const p of rails)if(Math.abs(x-p.x)<room&&Math.abs(z-p.z)<room)
      room=Math.min(room,Math.hypot(x-p.x,z-p.z))
    if(room<(banana?14.4+w*.54:palm?25:26))return
    // Trim broadleaf crowns and low shrubs locally to the swept envelope.
    // Keeping the seed sequence intact avoids moving unrelated tree groups.
    const reach=Math.max(6,room-16)
    const crown=banana||palm?w:Math.min(w,reach/.94)
    const spread=Math.min(1,reach/23)
    if(blocks.some(q=>Math.abs(x-q.x)<q.w/2+foot&&Math.abs(z-q.z)<q.d/2+foot))return
    if(planted.some(p=>Math.abs(x-p.x)<52&&Math.abs(z-p.z)<52&&Math.hypot(x-p.x,z-p.z)<foot+p.w))return
    planted.push({x,z,w:foot})
    const sku=banana?'mk-banana':palm?'mk-palm':'mk-banyan'
    g.kit(sku,[x,ground,z],[crown,h,crown],()=>{
      g.shadow(0,.25,0,crown*1.26,crown*1.17,.76)
      if(banana)bananas(g,r,h)
      else if(palm)coconut(g,r,h,w)
      else broad(g,r,h,crown,mix(0x1c5128,0x829435,r(.04,.88)),false,rich)
      if(h>46&&r()<.7)g.scale(spread,1,spread,()=>{
        for(let j=0;j<5;j++){
          const u=r(-8,8),v=r(-8,8),s=r(3.67,11.31)
          tuft(g,r,u,s*.39,v,s*1.28,s,tint(0x547336,r(.62,1.11)))
        }
        if(rich)fern(g,r,[0,0,0],r(5.46,10.72),0x446c2f)
      })
    })
  }
  function belt(x:number,z:number,u:number,v:number,n:number,mix=.5,wild=12,kind=-1){
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,k=kind<0?r()<mix?1:r()<.47?0:2:kind
      plant(x+t*(u-x)+r(-wild,wild),z+t*(v-z)+r(-wild,wild),
        k===1?r(63,128):k===2?r(26,46):r(43,89),k,Math.abs(z-front)<257)
    }
  }
  // Leave open corridors for the lens and for signals and pier exits.
  for(const [x,z,h,k] of [
    [-1198,603,99,1],[-1208,641,63,0],[-1240,583,70,1],[-1201,493,78,1],
    [-1313,616,102,1],[-1772,508,107,1],[-1108,436,83,1],[-448,476,82,1],
    [119,679,114,1],[89,584,88,1],[-138,651,124,1],[-127,804,84,1],
    [591,42,95,1],[610,-216,66,1],[948,89,92,1],[955,-192,99,1],[1064,-49,92,1]
  ])plant(x,z,h,k,true)
  belt(-1814,609,-1245,609,14,.49,14)
  belt(-1773,434,-1240,434,13,.6,12)
  belt(-1116,419,-401,418,18,.55,9)
  belt(-1933,852,-1237,846,16,.52,12)
  belt(-1128,882,-390,886,29,.66,20)
  belt(-2183,-702,-2182,658,29,.42,19)
  belt(-2246,-780,-2250,729,31,.31,16)
  belt(-1832,-192,-1831,238,12,.48,6)
  belt(-2035,-209,-2035,243,17,.23,9)
  belt(-1791,262,-1193,254,15,.38,13)
  belt(-1748,-221,-1289,-221,13,.37,14)
  belt(-167,-852,-167,879,36,.78,18)
  belt(132,-843,132,904,34,.83,14)
  belt(-156,-515,-156,493,10,1,4)
  belt(228,585,438,712,15,.56,23)
  belt(476,-782,479,796,37,.54,24)
  belt(596,-899,579,-359,15,.59,20)
  belt(592,196,595,866,18,.52,22)
  belt(1054,-711,1065,582,26,.63,18)
  belt(974,-907,974,-454,13,.39,16)
  belt(969,209,961,826,15,.64,11)
  belt(1200,595,1940,595,15,.64,17)
  belt(1177,881,2125,855,25,.62,26)
  belt(1202,-591,2014,-586,17,.51,21)
  belt(2229,-839,2226,832,34,.45,31)
  belt(2052,-490,2046,512,24,.61,16)
  for(const [x,z,X,Z,n] of [
    [-1197,-107,-224,248,110],[-1547,-172,-1156,184,48],[-411,-510,-167,363,77],
    [-2120,-885,-1941,899,39],[-475,585,-204,921,54],[162,-772,499,-280,63],
    [155,-270,309,486,49],[138,741,564,896,46],[990,-906,2122,-873,20],[1171,-425,2033,220,44],
    [-2148,732,-1687,923,26],[-2051,-896,-1725,-451,18]
  ])for(let i=0;i<n;i++){
    const k=r()<.44?1:r()<.53?0:2
    const u=r(x,X),v=r(z,Z)
    if(u>1100&&v<310&&[1451,1814].some(t=>Math.abs(u-t)<55)||u>1100&&Math.abs(v+246)<48)continue
    plant(u,v,k===1?r(64,127):k===2?r(23,51):r(42,85),k)
  }
}
