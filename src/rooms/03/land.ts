import {clamp,smooth,lerp,rng,type V3,type Pose} from '../../core/geometry.ts'
import {M,mix,tint,type Shop,type Item} from '../../render/workshop.ts'
import type {Assembly} from '../../render/stage.ts'
import {stationBed} from './sites.ts'
import {width,depth,path,tails,axis,position,summit,onBridge,tunnels} from './tracks.ts'

const dx=6.25,w=width/2,d=depth/2,N=width/dx+1,R=depth/dx+1
const u=(x:number)=>(x+w)/dx,v=(z:number)=>(z+d)/dx
const absolute=(i:number)=>i*dx
const sin=Math.sin,cos=Math.cos,abs=Math.abs,hypot=Math.hypot
export const riverX=(z:number)=>191+sin((825-z)*.012)*32+sin((850-z)*.005)*69
export const wash=(x:number,z:number)=>.56*sin(x*.037+sin(z*.023))+.57*cos(z*.032-.3*x*.018)+.27*sin(x*.081+z*.078)+.09*sin(x*.25-z*.17)
export const brookZ=(x:number)=>-492.5+6.5*sin(x*.024)-94*smooth(1596,1805,x)
const F=position('fenqihu'),G=position('shenmu'),A=position('alishan'),B=position('zhangnaoliao')
export const pad=(x:number,z:number,x0:number,x1:number,z0:number,z1:number,margin:number)=>1-smooth(0,margin,Math.max(x0-x,x-x1,z0-z,z-z1))
export function plaza(x:number,z:number){
  return Math.max(
    pad(x,z,-1960,-58,594,996,42),
    pad(x,z,-935,-462,194,438,38),
    pad(x,z,953,1236,759,919,33),
    pad(x,z,-1780,-1168,-850,-684,31),
    pad(x,z,863,1933,-997,-766,78),
    pad(x,z,1020,1580,-629,-481,33))
}
// Sculpt the broad mass before cutting the open track benches. The outer
// spiral lies low in the valley. Its inner arcs come out above the river.
function bulk(x:number,z:number){
  const hill=wash(.27*x,.29*z),noise=wash(x,z)
  const h=19*hill+6*noise+1.8*wash(x*3,z*3)
  const spine=381-.289*(z+164)+x*.012
  let y=spine+h+Math.max(0,-z-916)*.91
  if(z> -177){
    const spur=smooth(-176,100,z)*smooth(351,120,z)
    y=lerp(spine,296-x*.023,smooth(-168,354,z))+h+
      spur*(56+54*sin(x*.0062)+43*hill)
  }
  y=lerp(y,2.64+h*.095,smooth(357+23*hill,626+26*hill,z))
  const cx=x-axis,cz=z-207,r=hypot(cx,cz)
  const hillTop=402+hill*54+noise*8-Math.max(0,r-124)*.719
  const shoulder=lerp(hillTop,20+noise*7,smooth(492,671,r))
  const weight=smooth(378,757,x)*smooth(-382,-85,z)
  y=lerp(y,shoulder,weight)
  if(x>428&&z>477)y=lerp(y,7+23*smooth(466,1068,x)+noise*5,smooth(620,819,z))
  if(x>1394)y+=smooth(1410,1960,x)*Math.max(0,75+32*hill)*smooth(809,507,z)
  const valley=smooth(344,72,abs(x-550-105*sin(z*.008)))*smooth(-300,44,z)*smooth(618,415,z)
  y-=valley*(140+51*hill)
  if(z>402){
    const channel=abs(x-riverX(z))
    y=lerp(y,-52+1.3*noise+Math.max(0,channel-68)*.64,smooth(175,49,channel)*smooth(420,680,z))
  }
  // Level workshop sites are measured from rail head to ballast toe.
  const flat=(h:number,m:number)=>{y=lerp(y,h-7.31,m)}
  flat(10,pad(x,z,-1984,-50,594,998,36))
  flat(F.y+46+11*sin((x+885)*.019),pad(x,z,-960,-477,124,172,24))
  flat(F.y,pad(x,z,-944,-464,194,441,24))
  flat(B.y,pad(x,z,945,1230,754,919,45))
  flat(A.y,pad(x,z,-1784,-1182,-836,-670,52))
  flat(G.y,pad(x,z,1037,1610,-623,-484,52))
  if(x>1020&&z< -365&&z> -701){
    const upland=G.y-9+3.01*hill+6*noise+Math.max(0,x-1710)*.102
    y=lerp(y,upland,pad(x,z,1546,1951,-631,-404,55)*smooth(1507,1563,x))
    const creek=abs(z-brookZ(x))
    const bank=smooth(1079,1140,x)*smooth(1920,1809,x)
    y=lerp(y,G.y-28+1.23*noise+Math.max(0,creek-9)*.67,bank*smooth(33,8,creek))
  }
  flat(summit,pad(x,z,844,1960,-1001,-719,67))
  return Math.max(-69,stationBed(x,z,y))
}
export const floraHeight=(x:number,z:number,h:number)=>{
  if(h<=10)return 30
  if(h<227)return lerp(120,795,clamp((h-8)/216))
  if(h<355)return lerp(795,1711,clamp((h-225)/130))
  if(h<532)return lerp(1711,2138,(h-355)/177)
  return lerp(2138,2451,clamp((h-532)/121))
}
const index=(x:number,z:number)=>clamp(Math.round(u(x)),0,N-1)+N*clamp(Math.round(v(z)),0,R-1)
const count=N*R
function bilinear(m:Float32Array,x:number,z:number){
  const i=clamp(u(x),0,N-1.000001),j=clamp(v(z),0,R-1.000001),a=i|0,b=j|0,k=a+b*N
  return lerp(lerp(m[k],m[k+1],i-a),lerp(m[k+N],m[k+N+1],i-a),j-b)
}
function collar(s:number){
  for(const [a,b] of tunnels){
    if(s>a-12&&s<b+12)return Math.min(s-a,b-s)
  }
  return -500
}
export class Land{
  private levels=new Float32Array(count)
  private obstacle=new Float32Array(count)
  private near=new Float32Array(count).fill(500)
  private clear=new Float32Array(count).fill(500)
  private roof=new Int8Array(count)
  private priority=new Float32Array(count)
  private channel=new Float32Array(count).fill(-500)
  private railHead=new Float32Array(count).fill(-200)
  constructor(){
    // A stack of buried turns can share the X,Z of a high, exposed line.
    // Only the surface alignment cuts the ground. Dressed portals bridge
    // the single strip deliberately left out of the terrain mesh.
    const sweep=(p:Pose,s:number)=>{
      const t=collar(s),over=onBridge(s),covered=t>0
      const a=Math.round(u(p.x)),b=Math.round(v(p.z))
      for(let j=Math.max(0,b-16);j<=Math.min(R-1,b+16);j++){
        const dz=absolute(j)-d-p.z
        for(let i=Math.max(0,a-16);i<=Math.min(N-1,a+16);i++){
          const dist2=(absolute(i)-w-p.x)**2+dz*dz
          if(dist2>10201)continue
          const r=Math.sqrt(dist2),k=j*N+i
          if((!covered||t<24)&&r<this.clear[k])this.clear[k]=r
          if(over&&s>over.lo+6&&s<over.hi-6)continue
          const rank=100-r+(covered&&t>18?-34:0)
          if(rank<=this.priority[k])continue
          this.priority[k]=rank;this.near[k]=r;this.railHead[k]=p.y
          this.roof[k]=covered?1:0;this.channel[k]=t
        }
      }
    }
    for(let s=0;s<path.length;s+=3.25)sweep(path.at(s),s)
    for(const t of tails)for(let s=0;s<=t.length;s+=3.25)sweep(t.at(s),-3000)
    const desired=new Float32Array(count),hold=new Float32Array(count)
    const height=this.levels
    for(let j=0;j<R;j++)for(let i=0;i<N;i++){
      const k=i+j*N,x=i*dx-w,z=j*dx-d
      const base=bulk(x,z),r=this.near[k],level=this.railHead[k]
      const portal=this.roof[k]!==0
      const t=portal?smooth(84,27,r):smooth(94,19,r)
      const target=portal?Math.max(base,level+43+10*smooth(0,70,this.channel[k])+3*wash(x,z)):level-7.31
      const shore=onWater(x,z)
      desired[k]=lerp(base,target,t)
      hold[k]=Math.max(shore||plaza(x,z)>.98?1:.06,portal?smooth(40,29,r):smooth(36,19,r))
      height[k]=desired[k]
    }
    const smoothCopy=new Float32Array(count)
    for(let n=0;n<13;n++){
      smoothCopy.set(height)
      for(let j=1;j<R-1;j++)for(let i=1;i<N-1;i++){
        const k=i+j*N
        const a=(smoothCopy[k-1]+smoothCopy[k+1]+smoothCopy[k-N]+smoothCopy[k+N])*.25
        height[k]=lerp(a,desired[k],hold[k])
      }
    }
    this.obstacle.set(height)
  }
  height=(x:number,z:number)=>bilinear(this.levels,x,z)
  gap(x:number,z:number){return this.clear[index(x,z)]}
  slope(x:number,z:number,q=7){return hypot(this.height(x+q,z)-this.height(x-q,z),this.height(x,z+q)-this.height(x,z-q))/(2*q)}
  solid=(x:number,z:number)=>Math.abs(x)>w||Math.abs(z)>d?-305:bilinear(this.obstacle,x,z)
  sight(list:Item[]){
    const put=(x:number,y:number,z:number)=>{const k=index(x,z);this.obstacle[k]=Math.max(this.obstacle[k],y)}
    for(const q of list){
      const [x,y,z]=q.pos,[a,h,b]=q.size
      const tree=q.sku.startsWith('tree-')||q.sku==='giant'
      if(!tree&&!/^(depot-|village|shop-|hut-|house-|giant|stop-|canopy|cypress|tower|sawmill|hotel|water-tank)/.test(q.sku))continue
      // Follow the stem below the high canopy. Model the footprint
      // of the station building separately from the low platform slab.
      const stem=tree?Math.min(.17*a,12.3):0
      const wid=tree?stem:a/2+2,depth=tree?stem:b/2+1
      const c=cos(q.yaw),s=sin(q.yaw)
      for(let i=-wid;i<=wid+3;i+=5)for(let j=-depth;j<=depth+3;j+=5){
        const r=hypot(i/wid,j/depth)
        if(tree&&r>1)continue
        const X=x+i*c-j*s,Z=z+j*c+i*s
        // The envelope of a curved canopy can overhang a clear piece of
        // track. Do not lift the boom to the roof over an empty shoulder.
        if(!tree&&q.sku.startsWith('stop-')&&this.gap(X,Z)<24)continue
        const upper=tree?Math.min(h*.77,47+this.gap(X,Z)*.302)*(1-r*.32):h
        put(X,y+upper,Z)
      }
    }
    for(let s=0;s<path.length;s+=5){
      const p=path.at(s)
      if(collar(s)<0)put(p.x,p.y,p.z)
    }
  }
  async mesh(g:Shop,progress:Assembly){
    const h=this.levels,seed=rng(1906)
    type Node={p:V3,n:V3,uv:number[],c:number,hole:number}
    const make=(i:number,j:number):Node=>{
      const x=i*dx-w,z=j*dx-d,k=i+N*j,y=h[k],r=this.near[k]
      const nx=h[i?k-1:k]-h[i<N-1?k+1:k],nz=h[j?k-N:k]-h[j<R-1?k+N:k],len=hypot(nx,2*dx,nz)
      const n:V3=[nx/len,2*dx/len,nz/len]
      const wave=wash(.36*x,z*.39)+.3*wash(x,z)
      const top=mix(0x97924e,0x57703b,smooth(188,610,y))
      const low=mix(0x56652b,0x283b28,smooth(180,550,y))
      let c=tint(mix(low,top,clamp(.5+wave*.29)),seed(.93,1.08))
      if(onWater(x,z))c=mix(0x5d5849,0xada67d,clamp(.48+.24*wave))
      if(!this.roof[k])c=mix(0x786a51,c,smooth(11,23,r+seed(-2,2)))
      const stone=clamp(71+14*wave+seed(-7,6),42,120)
      return {p:[x,y,z],n,c,uv:[Math.round(n[1]*124),Math.round(stone)],hole:r<25&&abs(this.channel[k])<12?(this.roof[k]?1:-1):0}
    }
    const cells=new Map<number,Item>()
    let left=Array.from({length:R},(_,j)=>make(0,j))
    const border=(a:Node,b:Node)=>{
      const [x,y,z]=a.p,[X,Y,Z]=b.p
      g.face([a.p,b.p,[X,-78,Z],[x,-78,z]],0x46392b,M.veneer)
      g.beam([x,y-.9,z],[X,Y-.9,Z],1.9,0x736245,M.timberWall,1.8)
    }
    for(let i=1;i<N;i++){
      const right=Array.from({length:R},(_,j)=>make(i,j))
      for(let j=0;j<R-1;j+=40){
        const index=Math.floor((i-1)/40),key=index*1000+j
        let item=cells.get(key)
        if(!item){
          const x=(index*40+20)*dx-w,z=(j+20)*dx-d
          item=g.catalog.add('ground',[x,this.height(x,z),z],[250,2,250],0)
          item.materials=[{sku:'T1345',qty:0},{sku:'foam',qty:0},{sku:'rock',qty:0}]
          cells.set(key,item)
        }
        let area=0,stone=0,core=0
        const tri=(a:Node,b:Node,c:Node)=>{
          if(a.hole*b.hole<0||b.hole*c.hole<0||c.hole*a.hole<0)return
          const dx=b.p[0]-a.p[0],dy=b.p[1]-a.p[1],dz=b.p[2]-a.p[2]
          const ex=c.p[0]-a.p[0],ey=c.p[1]-a.p[1],ez=c.p[2]-a.p[2]
          const ax=dy*ez-dz*ey,ay=dz*ex-dx*ez,az=dx*ey-dy*ex
          const extent=hypot(ax,ay,az)
          area+=extent*.5;core+=(a.p[1]+78)*ay*.5
          if(ay<extent*.78)stone+=extent*.5
          const slope=Math.min(a.n[1],b.n[1],c.n[1])<.923
          g.face([a.p,b.p,c.p],[a.c,b.c,c.c],slope?M.hillside:M.flock,slope?[a.uv,b.uv,c.uv]:undefined,[a.n,b.n,c.n])
        }
        g.use(item,()=>{
          for(let k=j;k<j+40;k++){
            const a=left[k],b=left[k+1],c=right[k+1],e=right[k]
            if(abs(a.p[1]-c.p[1])<abs(b.p[1]-e.p[1])+seed(-.76,.76)){tri(a,b,c);tri(c,e,a)}
            else{tri(a,b,e);tri(b,c,e)}
            if(i===1)border(a,b)
            if(i===N-1)border(e,c)
            if(!k)border(a,e)
            if(k===R-2)border(b,c)
          }
        })
        item.qty+=area*1.1e-6
        item.materials![0].qty+=(area-stone)*.000172
        item.materials![1].qty+=core*.22e-9
        item.materials![2].qty+=stone*.00168
      }
      if(i%80===0)g.finish()
      if(i%40===0)await progress(i/(N-1))
      left=right
    }
    for(const part of cells.values())part.materials=part.materials!.filter(m=>m.qty>.000001)
    g.finish()
  }
}
function onWater(x:number,z:number){return z>590&&abs(x-riverX(z))<140}
