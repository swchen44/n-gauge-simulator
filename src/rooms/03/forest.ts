import {M,tint,mix,type Shop} from '../../render/workshop.ts'
import {clamp,lerp,smooth,rng,type V3} from '../../core/geometry.ts'
import {Land,plaza,floraHeight,wash,riverX,brookZ} from './land.ts'
import {platforms} from './sites.ts'
import {nearTrail} from './trail.ts'
import {stems} from './giants.ts'
import {bamboo,broad,fern,palm,tiered,tuft,type Rand} from './foliage.ts'
import {path,tunnels} from './tracks.ts'
import {room} from './room.ts'
import type {Assembly} from '../../render/stage.ts'

const sin=Math.sin,cos=Math.cos,abs=Math.abs,hypot=Math.hypot
type Kind='palm'|'bamboo'|'camphor'|'longan'|'sugi'|'cherry'|'red'
const colours:Record<Kind,number[]>={
  sugi:[0x263e2b,0x364e29,0x315134,0x435b39,0x334d31,0x46542e],
  red:[0x2a4333,0x234439,0x43582f,0x2c4934,0x435b49,0x354b33],
  cherry:[0xc86c85,0xe29ca0,0xf3b4b6,0xe4a1a9,0xffc9c1],
  bamboo:[0x758f41,0x65782d,0x4f7638,0x7f9340],
  palm:[0x517537,0x57752f],
  camphor:[0x435f28,0x576f37,0x474f1c,0x637536,0x344c28,0x566d30,0x777e35],
  longan:[0x748538,0x6e8439,0x647732,0x415927,0x69833f]
}

const portals=tunnels.flat().map(s=>path.at(s))
const frames=room.shots.filter(s=>!['top','service','night','all','sunrise'].includes(s.id))
function sightline(x:number,y:number,z:number,r:number,h:number){
  for(const shot of frames){
    const [a,b,c]=shot.eye,[u,v,w]=shot.target
    const dx=u-a,dz=w-c,t=((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz)
    if(t<-.075||t>1.06)continue
    const test=lerp(b,v,t)
    if(y+h<test-18||y>test+11)continue
    const feather=Math.max(.037,t)*Math.min(62,Math.hypot(dx,dz)*.14)
    if(hypot(x-a-t*dx,z-c-t*dz)<r+feather+4)return true
  }
  return false
}
function exclusion(x:number,z:number,clear:number,short=false){
  if(x< -1948||x>1964||z>963||z< -969)return true
  if(x<467&&z>579)return true
  if(x< -418&&x> -977&&z>90&&z<484)return true
  if(x>966&&z< -694){
    if(z< -878&&x>1458&&x<1745)return true
    if(x>1044&&x<1646)return true
  }
  if(x>927&&x<1260&&z>749&&z<927)return true
  if(x>1013&&z< -385&&z> -656){
    if(nearTrail(x,z)<(short?13:23)||abs(z-brookZ(x))<18||z> -548&&z< -493&&x<1470)return true
    if(!short&&stems.some(([u,v,,r])=>hypot(u-x,v-z)<r+clear))return true
  }
  if(x>=-112&&x<=341&&z>478&&abs(x-riverX(z))<118)return true
  if(x>=-1714&&x<=-1094&&z>-19&&z<263)return true
  if(x<=-565&&x>=-838&&z< -839&&z> -955)return true
  if(x> -921&&x< -559&&z>737)return true
  if(x<0&&z<-655&&x> -1810&&x< -1142)return true
  for(const t of platforms)if(abs(t.p.x-x)<265&&abs(t.p.z-z)<143&&t.margin(x,z)<clear)return true
  for(const p of portals)if(abs(p.x-x)<79&&abs(p.z-z)<79){
    const f=sin(p.a),c=cos(p.a)
    if(abs((x-p.x)*f-(z-p.z)*c)<35+clear&&abs((x-p.x)*c+(z-p.z)*f)<(short?18:32+clear*.5))return true
  }
  return false
}

export class Garden {
  g:Shop
  r:Rand
  land:Land
  constructor(g:Shop,land:Land,seed=191232){this.g=g;this.land=land;this.r=rng(seed)}
  plant(kind:Kind,x:number,z:number,h:number,w:number,rich=false){
    const {g,r,land}=this,base=land.height(x,z),set=colours[kind]
    const colour=tint(set[Math.floor(r(0,set.length))],r(.92,1.19))
    return g.kit('tree-'+kind,[x,base,z],[w,h,w],()=>{
      if(land.slope(x,z)<.19)g.shadow(0,.281,0,w*.88,w*.99,.57)
      if(kind==='palm')palm(g,r,h,w)
      else if(kind==='bamboo')bamboo(g,r,h,w,colour)
      else if(kind==='sugi'||kind==='red')tiered(g,r,h,w,colour,kind==='sugi',rich)
      else broad(g,r,h,w,colour,kind==='cherry',rich)
    })
  }
  shrub(x:number,z:number,w:number,h:number,c:number,many=false){
    const {land,g,r}=this
    const y=land.height(x,z),quantity=.000128*w*w*h
    g.kit('foliage',[x,y,z],[w,h,w],()=>{
      const count=many?6:3
      for(let i=0;i<count;i++){
        const x=w*r(-.23,.23),z=w*r(-.23,.23)
        tuft(g,r,x,h*r(.15,.56),z,w*r(.49,.83),h*r(.81,1.21),tint(c,r(.82,1.2)))
      }
      if(many)fern(g,r,[w*.42,0,-w*.18],h*.81,tint(c,1.16))
    },0,Math.max(.026,quantity))
  }
}
function species(r:Rand,x:number,z:number,y:number):Kind{
  const elevation=floraHeight(x,z,y)+wash(.11*x,z*.072)*99+r(-136,122)
  if(elevation<594)return r()<.121?'bamboo':r()<.42?'longan':'camphor'
  if(elevation<1211)return r()<.188?'bamboo':'camphor'
  const conifer=smooth(1195,1589,elevation)
  if(r()>conifer)return r()<.11?'bamboo':'camphor'
  return r()<smooth(1650,2122,elevation)?'red':'sugi'
}
function mountainTrees(b:Garden){
  const {r,land}=b
  const stems=new Map<number,{x:number,z:number,r:number}[]>()
  const key=(x:number,z:number)=>Math.floor(x/48)*177+Math.floor(z/48)
  function space(x:number,z:number,w:number){
    const radius=w*.375,k=key(x,z)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const q=stems.get(k+177*i+j)
      if(q&&q.some(a=>(a.x-x)**2+(a.z-z)**2<(radius+a.r)**2))return false
    }
    let tile=stems.get(k)
    if(!tile)stems.set(k,tile=[])
    tile.push({x,z,r:radius})
    return true
  }
  // Closely spaced, regular ranks in a planted sugi stand. Very small
  // offsets and independent crown heights keep a view down the line open.
  const plant=(x:number,z:number,row=false)=>{
    const y=land.height(x,z),gap=land.gap(x,z)
    if(y< -5||gap<24.5||exclusion(x,z,14))return
    const slope=land.slope(x,z,9)
    if(slope>1.74||r()<smooth(.64,1.82,slope)*.61)return
    let kind=row?'sugi':species(r,x,z,y)
    const grove=wash(.16*x,.15*z)
    if(!row&&r()>clamp(.57+grove*.32,.26,.93))return
    const conifer=kind==='sugi'||kind==='red'
    if(z< -937&&x>1411&&x<1735)return
    if(z< -739&&x>893&&x<1061&&z> -916)return
    let h=kind==='sugi'?r(79,161):kind==='red'?r(92,178):kind==='bamboo'?r(56,98):kind==='longan'?r(42,75):r(57,104)
    if(x< -989&&z>10&&z<393&&y<361&&abs(x+1400)<240)h*=.97
    const reach=conifer?h*r(.29,.46):h*r(.687,.953)
    if(z< -176&&z> -720&&x<936&&x> -1849&&r()<.63&&gap<72)return
    const width=Math.min(reach,Math.max(12,gap-(conifer?9:17))*(conifer?1.43:1.21))
    if(width<(conifer?21:29)||width<reach*.55||sightline(x,y,z,width*.56,h))return
    if(!space(x,z,width))return
    b.plant(kind,x,z,h,width,gap<52||row)
  }
  for(let a=-1680;a<61;a+=31)for(let z=-74;z<=272;z+=37){
    if(a> -1000&&z>172||a> -577&&r()<.63)continue
    plant(a+r(-6,6),z+r(-5,5),true)
  }
  for(let k=0;k<17300;k++)plant(r(-1986,1978),r(-998,995))
}

function margin(b:Garden){
  const {land,r}=b
  // The spring scene around Zhaoping is a separate and localised planting.
  for(let j=0;j<28;j++){
    const x=-907+j*24,z=j%2===0?-866+r(-5,4):-954+r(-4,3)
    if(j%2===1&&x> -690&&x< -436)continue
    if(x> -720&&x< -430&&j%2===0&&j%4===0)continue
    if(land.gap(x,z)>22.7)b.plant('cherry',x,z,r(41,66),r(32,51),true)
  }
  for(let i=0;i<28;i++){
    const x=874+38*i
    if(x>1042&&x<1760)continue
    const z=-951+r(-11,5)
    if(land.gap(x,z)>35&&x<1940)b.plant('red',x,z,r(81,147),r(34,51))
  }
  for(let i=0;i<13;i++){
    const x=1250+r(-94,95),z=94+r(-117,99)
    if(land.gap(x,z)>33.9&&land.slope(x,z)<1.1)b.plant('bamboo',x,z,r(64,99),r(31,47))
  }
}

function heath(b:Garden){
  const {land,g,r}=b
  for(let i=0;i<10810;i++){
    const x=r(-1985,1984),z=r(-984,985),gap=land.gap(x,z)
    if(gap<20.7||exclusion(x,z,5,true))continue
    const y=land.height(x,z),slope=land.slope(x,z,6)
    if(y< -7||slope>4.71)continue
    const density=wash(x*.38,z*.48)
    if(gap>43&&r()>clamp(.55+density*.34))continue
    const w=Math.min(r(11,32),gap-8),h=w*r(.36,.97)
    const col=mix(0x364b20,y>341?0x63743c:0x829137,r(.14,1.14))
    if(slope>.88&&r()<.45){
      const width=Math.min(gap-14,r(18,43)),size=width*r(.42,1.2)
      if(width<10)continue
      const tone=tint(mix(0x635e51,0x9b9787,r()),r(.76,1.04))
      g.kit('rock',[x,y,z],[width,size,width],()=>{
        g.shape('bead',0,0,0,width*1.19,size*r(.65,1.24),width,tone,M.schist,[r(-.53,.53),r(0,6.28),r(-.71,.71)])
        if(i%3!==0)tuft(g,r,0,size*.32,0,width*.89,size*.69,col)
      },0,width*size*.00069)
    }else b.shrub(x,z,w,h,col,i%5===0)
  }
  for(let s=10;s<path.length;s+=r(11,26)){
    const p=path.at(s)
    for(const side of [-1,1]){
      const edge=r(19.9,29.2)*side,x=p.x-sin(p.a)*edge,z=p.z+cos(p.a)*edge
      if(abs(land.height(x,z)-p.y)>12.83||exclusion(x,z,2,true)||land.gap(x,z)<16.4)continue
      const h=r(2.88,7.72)
      g.kit('foliage',[x,land.height(x,z),z],[2*h,h,2*h],()=>{
        fern(g,r,[0,0,0],h,tint(p.y>300?0x5d7a32:0x91a142,r(.71,1.13)),7)
      },0,h*.023)
    }
  }
}

export async function forest(g:Shop,land:Land,progress:Assembly){
  const b=new Garden(g,land)
  mountainTrees(b)
  await progress(.726)
  margin(b)
  heath(b)
  await progress(.81)
}
