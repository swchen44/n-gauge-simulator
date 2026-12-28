import {M,tint,mix,type Shop} from '../../render/workshop.ts'
import {TAU,PI,lerp,rng,offset,type V3} from '../../core/geometry.ts'
import {person} from '../01/figures.ts'
import {Land,brookZ} from './land.ts'
import {stationPose} from './tracks.ts'
import {forestPath,nearTrail} from './trail.ts'
import {railing,instructions} from './veranda.ts'
import {fern,needles,tuft,type Rand} from './foliage.ts'

const sin=Math.sin,cos=Math.cos,sides=[-1,1]
const datum=stationPose('shenmu').y

// UVs run lengthwise along individual flutes. The root flare, a hollow
// in the bark, scars and narrow strips of moss are part of the geometry.
function bole(g:Shop,r:Rand,H:number,R:number,bent:number,base:number,fell=false){
  const section=36,az=r(-PI,PI)
  const node=(t:number):V3=>[bent*t*t+R*.117*sin(t*8),H*t,.284*R*sin(t*7.4)]
  const levels=fell?[-.024,0,.04,.18,.35,.45,.67,.85,.997]:[-.072,.01,.06,.124,.213,.372,.564,.66,.81,.94]
  const layers=levels.map((t,d)=>{
    const [x,y,z]=node(t)
    const w=fell?1-.5*t:1-Math.pow(Math.max(0,t),1.63)*.796
    return Array.from({length:section},(_,k)=>{
      const a=TAU*k/section,phase=az+a+.17*t+sin(t*5)*.044
      const flute=.073*cos(7*a+.88*t)-.055*sin(a*15+.5*t)+.05*sin(3*a+.8)
      const pace=1+flute+r(-.046,.046)+.079*cos(5*a+.32*t)
      const keel=Math.pow(Math.max(0,1-t/.219),2)*(.664+.41*sin(a*7.017+.53))*(fell?.166:1)
      const radius=R*(w*pace+keel)
      const p:V3=[x+sin(phase)*radius,y+(d===0||d===levels.length-1?r(-.312,.33)*R*(fell?.11:1):r(-.024,.024)*R),z+cos(phase)*radius]
      const tone=(.987+1.72*flute)*r(.847,1.148)
      const colour=tint(mix(base,0x596128,t<.25?Math.max(0,.76-3*t)*r(.18,1.15):0),tone)
      return {p,colour}
    })
  })
  const du=TAU*R/section
  for(let j=1;j<layers.length;j++){
    for(let k=0;k<section;k++){
      const n=(k+1)%section,a=layers[j-1][k],b=layers[j-1][n],c=layers[j][n],d=layers[j][k]
      const lo=levels[j-1]*H,hi=levels[j]*H
      g.face([a.p,b.p,c.p,d.p],[a.colour,b.colour,c.colour,d.colour],M.cypress,[[du*k,lo],[du*(k+1),lo],[du*(k+1),hi],[du*k,hi]])
      if(j===layers.length-1||fell&&j===1){
        const cap=j===1?layers[0]:layers[j]
        if(fell){
          // Weathered heartwood, broken growth rings, small radial checks.
          // In local coordinates the fallen trunk still grows along Y.
          const centre=node(j===1?-.024:levels[j]),side=j===1?-1:1
          const cut=(i:number,f:number):V3=>{
            const pt=cap[i].p
            const x=lerp(centre[0]-.67,pt[0],f),z=lerp(centre[2]+.37,pt[2],f)
            return [x,lerp(centre[1]+.15*side,pt[1],f),z]
          }
          const rings=[0,.183,.268,.299,.473,.511,.603,.642,.721,.767,.818,.856,.884,.95,1]
          for(let q=1;q<rings.length;q++){
            const lo=rings[q-1],hi=rings[q]
            const split=(k===3||k===21||k===13&&q>6)&&q>3
            const tinting=split?.562:.971+.043*sin((k+1)*5.64)
            const c=q>13?0x523a27:q<3?0x573925:q%2?0x875631:0x9d6c45
            g.face([cut(k,lo),cut(k,hi),cut(n,hi),cut(n,lo)],tint(c,tinting),M.wood)
          }
        }else g.face([node(levels[j]),cap[n].p,cap[k].p],0x5c3927,M.wood)
      }
    }
  }
  return node
}
function giant(g:Shop,r:Rand,land:Land,x:number,z:number,H:number,R:number,id:number){
  const y=land.height(x,z),bent=r(-1.36,1.31)*R,colour=r()<.35?0x6e3e2a:0x5c3d2a
  const green=tint(mix(0x244136,0x485a2a,r(.07,.69)),r(.84,1.26))
  const canopy=H*r(.33,.458)
  g.kit('giant',[x,y,z],[canopy,H,canopy],()=>{
    const n=bole(g,r,H,R,bent,colour)
    for(let j=0;j<9;j++){
      const a=TAU*j/9+.016*x,radius=R*r(1.91,3.21),u=radius*sin(a),v=radius*cos(a)
      if(z< -614&&x<1498&&v+z> -620)continue
      const base=land.height(x+u,z+v)-y
      const from:V3=[u*.36,R*r(1.24,2.18),v*.36]
      const mid:V3=[u*.65,lerp(base,0,.48)+R*r(.08,.67),v*.65]
      g.tube(from,mid,R*.813,colour,M.wood,'cone')
      g.tube(mid,[u,base-2,v],R*.61,tint(colour,.83),M.wood,'reed')
      if(j%2===0)fern(g,r,[u,base+.081,v],r(4,12),0x68813d,10)
    }
    const phase=r(-PI,PI)
    for(let i=0;i<21;i++){
      const t=i/21,a=phase+2.39996*i+r(-.19,.132),k=.392+t*.498
      const origin=n(k),[x,y,z]=origin
      const broken=i<4||i<9&&r()<.38,len=(broken?R:canopy)*r(.37,.61)*(1-t*.4)
      const dx=len*sin(a),dz=len*cos(a),rise=broken?len*r(-.39,1.46):len*r(.12,1.12)
      const elbow:V3=[x+dx*.56,y+.15*rise,z+dz*.56]
      const tip:V3=[x+dx,y+rise,z+dz]
      g.tube(origin,elbow,R*r(.45,.69)*(1-.58*t),colour,M.wood,'cone')
      g.tube(elbow,tip,R*.32*(1-.5*t),tint(colour,.89),M.wood,'cone')
      if(broken)continue
      const col=tint(green,(.79+.47*t)*r(.91,1.13))
      const w=canopy*r(.237,.378)
      tuft(g,r,...tip,w,w*r(.82,1.56),col)
      for(let j=0;j<7;j++){
        const a=j*2.39+k,dy=(j*.15-.57)*w
        needles(g,r,tip[0],tip[1]+dy,tip[2],a,w*r(.6,1.12),w*.87,r(-.47,.57),tint(col,1+dy/(2*w)),j%2===1)
      }
      if(i%3===1){
        const fork:V3=[x+dx*.4,Math.min(y+len*2.72,H*.966),z+dz*.85]
        g.tube(elbow,fork,R*.76,colour,M.wood,'cone')
        tuft(g,r,...fork,w*1.17,w*2.03,tint(green,1.19))
        for(let j=0;j<13;j++)needles(g,r,fork[0],fork[1]+(j/13-.5)*2*w,fork[2],j*2.399,w*.91,w,r(-.13,.74),col)
      }
    }
    for(let i=0;i<14;i++){
      const a=r(-PI,PI),k=r(.062,.427)
      const [x,y,z]=n(k),rad=R*(1-Math.pow(k,1.63)*.814)
      const p:V3=[x+sin(a)*rad,y,z+cos(a)*rad]
      if(i%4===0)fern(g,r,p,r(4.5,8),0x698142,12)
      else {
        const size=R*r(.094,.254)
        tuft(g,r,...p,size,r(2.1,6.13),tint(0x4e5928,r(.76,1.33)))
        if(!(i%3))fern(g,r,p,size*1.34,0x668235,7)
      }
    }
    tuft(g,r,...n(.938),canopy*.33,canopy*.52,tint(green,1.23))
    if(id<10)g.shadow(0,.17,0,R*6,R*6,.78)
  },0,1,['步道紅檜 '+id,'Boardwalk cypress '+id],'CYP-'+id)
}

function relic(g:Shop,r:Rand){
  // The fallen stem lies opposite the platform, on the near bank.
  g.kit('relic',[1252,datum-6.8,-526],[212,33,41],()=>{
    g.shadow(0,.14,0,222,41,.74)
    g.at([-97,11,0],[0,-.031,-PI/2+.023],()=>{
      const n=bole(g,r,195,11.4,0,0x5e4130,true)
      // Torn limbs run back along the stem. The end grain stays visible.
      for(let i=0;i<12;i++){
        const a=i*TAU/12,rad=r(11.2,13.4),span=r(18,72)
        const p:V3=[rad*sin(a),3+3*sin(3*a),rad*cos(a)]
        g.tube(p,[6*sin(a+.16),span,8*cos(a+.16)],2.56,0x573422,M.wood,'reed')
        g.tube(p,[14*sin(a-.03),-4+sin(a),13*cos(a)],1.22,0x523828,M.wood,'reed')
      }
      for(let j=0;j<37;j++){
        const t=r(.024,.941),[x,y,z]=n(t),bark=11.7*(1-.48*t)
        tuft(g,r,x-bark*.93,y,z+r(-.46,.48)*bark,r(3,9),r(6,14),0x67743d)
      }
    })
    for(const q of [-14,14])railing(g,[-121,4,q],[122,4,q],15.31,0x734329)
    instructions(g,1,10,14.46,0,'阿里山神木遺跡','SACRED TREE   •   1998',35.11)
    for(const x of [-68,47,83])fern(g,r,[x,0,10],7.29,0x6c8a49,13)
    for(const x of [-109,-51,25,92])g.box(x,1.92,14,1.64,4.09,1.75,0x733d25,M.wood)
  })
}

function walk(g:Shop,r:Rand,land:Land){
  const a=forestPath
  const angle=(i:number)=>Math.atan2(a[i+1][2]-a[i][2],a[i+1][0]-a[i][0])
  const side=(i:number,k:number,y=0)=>{
    const prev=angle(Math.max(0,i-1)),next=angle(Math.min(i,a.length-2))
    const p=a[i]
    return offset({x:p[0],y:p[1],z:p[2],a:(prev+next)/2},0,y,k/cos((prev-next)/2))
  }
  for(let i=2;i<a.length-1;i++){
    const [x,y,z]=a[i],[u,v,w]=a[i+1],len=Math.hypot(x-u,y-v,z-w)
    const part=g.catalog.add('boardwalk',[(x+u)*.5,(y+v)/2,(z+w)/2],[len,8,17],len*.001,angle(i))
    g.use(part,()=>{
      const n=Math.ceil(len/2.23)
      const at=(j:number,s:number):V3=>{
        const left=side(i,s),right=side(i+1,s)
        return [lerp(left[0],right[0],j/n),lerp(left[1],right[1],j/n),lerp(left[2],right[2],j/n)]
      }
      for(let j=0;j<n;j++){
        g.face([at(j,-8.5),at(j,8.5),at(j+1,8.5),at(j+1,-8.5)],tint(0x865539,r(.81,1.15)),M.wood)
        g.beam(at(j,-8.5),at(j,8.5),.104,0x442716,M.wood)
      }
      // Mitre the stringers and subfloor on the same vertical planes as
      // the planks. A free rotation about the beam axis would lift the
      // outer edge through the treads at every change of bearing.
      function timber(lo:number,hi:number,top:number,bottom:number,colour:number){
        const profile=(j:number)=>[side(j,lo,top),side(j,hi,top),side(j,hi,bottom),side(j,lo,bottom)]
        const a=profile(i),b=profile(i+1)
        for(let k=0;k<4;k++){
          const j=(k+1)%4
          g.face([a[k],a[j],b[j],b[k]],colour,M.wood)
        }
        if(i===2)g.face(a.reverse(),colour,M.wood)
        if(i===forestPath.length-2)g.face(b,colour,M.wood)
      }
      timber(-7.91,7.91,-.2,-1.8,0x6b4935)
      for(const k of sides){
        railing(g,side(i,k*8.03),side(i+1,k*8.03),11,0x6c402a)
        timber(k*7.04-1.37,k*7.04+1.37,-.14,-4.28,0x4d392b)
        for(const j of i===a.length-2?[0,n*.5,n]:[0,n*.5]){
          const [x,y,z]=at(j,k*6.47),foot=land.height(x,z)-1.4
          g.box(x,(y+foot)/2-1,z,2.18,y-foot,2.18,0x563a28,M.wood)
          g.box(x,foot+2.11,z,4.28,4.71,4.28,0x6e6b61,M.ashlar)
          g.beam([x,y-4,z],(()=>{const [u,,v]=at(j,-k*6.47);return [u,y-12,v] as V3})(),1.29,0x6c4733,M.wood)
        }
      }
    })
  }
  const p=a[a.length-1]
  g.kit('boardwalk',p,[6,7.42,17],()=>{
    railing(g,[1.84,0,-8.4],[1.84,0,8.4])
    g.box(-.18,-.75,0,4.8,1.49,17.1,0x826045,M.wood)
  },angle(a.length-2),.017)
  const entrance=g.kit('boardwalk',a[1],[47,8,17],()=>{
    g.box(19.9,-1.93,0,42,3.75,17,0x65422a,M.wood)
    for(const k of sides)railing(g,[31,0,8*k],[41,0,8*k],10)
    for(let i=0;i<18;i++)g.box(1.58+2.2*i,.079,0,2.15,.19,17.37,tint(0x956f4e,r(.88,1.11)),M.wood)
    for(const k of sides)g.box(35,9.63,k*7.61,1.26,19.27,1.38,0x583d25,M.wood)
    instructions(g,35,18,0,PI/2,'巨 木 群 棧 道','GIANT TREE TRAIL',23)
  },0,.041)
  // Fill the diagonal joint between the level entrance and the first rise.
  const seam:V3[]=[side(2,-8.5),side(2,8.5)]
  const [x,y,z]=a[2]
  g.use(entrance,()=>g.face([[x-2.3,y-.03,z-8.5],[x-2.3,y-.03,z+8.5],seam[1],seam[0]],0x744836,M.wood))
  for(const i of [5,8,10]){
    const p=side(i,i===5?-5.53:5.18)
    person(g,p,angle(i)-PI*.5+.21,i===8?'camera':'walk',i===8?0xdca64f:0x9f3724)
  }
}

export const stems:[number,number,number,number][]=[]
export function cypresses(g:Shop,land:Land){
  const r=rng(9868)
  stems.length=0
  relic(g,r)
  walk(g,r,land)
  const add=(x:number,z:number,h:number,radius:number)=>{
    if(nearTrail(x,z)<radius*2.06+10.9||Math.abs(z-brookZ(x))<radius+9.1||stems.some(([u,v,,r])=>Math.hypot(u-x,v-z)<r+radius+21))return
    if(land.slope(x,z,14)>.95||land.gap(x,z)<radius+26.4)return
    stems.push([x,z,h,radius])
  }
  // Thirty-six individual living trees. Their spacing and dimensions
  // are an interpretation of the trail, not surveyed positions.
  for(const [x,z,h,w] of [
    [1560,-580,231,12.3],[1528,-512,257,14],[1617,-579,286,19],
    [1736,-615,245,16],[1814,-598,260,14.2],[1770,-491,266,12.4],
    [1929,-464,283,21.7],[1815,-446,215,12],[1705,-441,213,10],
    [1599,-449,268,11.4],[1511,-623,249,14.1],
    [1319,-639,207,12.1],[1239,-636,234,12.4],[1165,-639,256,13.7],
    [1422,-641,238,14.4],[1075,-632,226,12.1]
  ])add(x,z,h,w)
  for(let j=0;stems.length<36&&j<4000;j++)add(r(1496,1950),r(-639,-391),r(168,283),r(9,16))
  stems.forEach(([x,z,h,w],i)=>giant(g,r,land,x,z,h,w,i+1))
}
