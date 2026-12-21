import * as T from 'three'
import { smooth,clamp,lerp,rng,PI,type V3 } from '../../core/geometry.ts'
import { Shop, M, tint,mix } from '../../render/workshop.ts'
import { packedNormals } from '../../render/batches.ts'
import { circuits,elevation,front,highX,highZ,upper } from './tracks.ts'
import { grade } from './parkplan.ts'
import { shelf,terrace } from './embankment.ts'

const base=-7.3
export const waterLevel=-91
const sin=Math.sin,cos=Math.cos
export const sq=(x:number)=>x*x
const noise=rng(9328),noiseTable=Float32Array.from({length:256*256},()=>noise(-1,1))
function field(x:number,z:number){
  const i=Math.floor(x),j=Math.floor(z),a=smooth(0,1,x-i),b=smooth(0,1,z-j)
  const n=(k:number,m:number)=>noiseTable[(k&255)+256*(m&255)]
  return lerp(lerp(n(i,j),n(i+1,j),a),lerp(n(i,j+1),n(i+1,j+1),a),b)
}
export function fBm(x:number,z:number) {
  return field(x*.0033,z*.0033)*.54+field(x*.0091,z*.0091)*.29+field(x*.025,z*.025)*.105+field(x*.078,z*.078)*.065
}
export function channel(x:number) {
  return highZ*smooth(-2295,-2025,x)-73*smooth(-2000,-1630,x)+
    smooth(-1970,-1750,x)*(47*sin((x+1860)/78)-29*cos(x/41))
}
export function riverWidth(x:number) {
  return 63+11*sin(x*.018)+9*cos(x*.042)+5*field(x*.081,5)-36*smooth(-1880,-1475,x)
}
// Two staggered bars. A braid of deeper water stays open between them.
export function bar(x:number,z:number){
  const t=x+2194
  const u=z-channel(x)-4-10*sin(t/31)-t*.103
  const lower=smooth(1.13,.07,sq(t/85)+sq(u/(18+5*sin(t/23))))
  const a=x+2093
  if(Math.abs(a)>80)return lower
  const b=z-channel(x)+9-5.3*sin(a/19)+a*.115
  const ribs=field(x*.075,z*.106)
  const upper=smooth(1.22,.055,sq(a/59)+sq(b/(21.66+4.41*sin(a/17)))+.21*ribs)
  const tail=smooth(1,.11,sq((a+49)/30)+sq((b+5)/10)+.19*ribs)
  return Math.max(lower,.916*upper,.74*tail)
}
export function pool(x:number,z:number) {
  const w=riverWidth(x)
  const across=(z-channel(x))/w
  const deep=1-smooth(.35,1.09,Math.abs(across+.14*sin(x*.03)))
  return clamp(.23+deep*.73+field(x*.02,z*.026)*.22+.1*field(x*.132,z*.076)-bar(x,z))
}
export const crossings=circuits.map(c=>{
  const high=c.id==='C'
  const span=c.path.named(high?'truss':'girder1')
  return {x:span.origin.x,z:span.origin.z+124,y:span.origin.y,w:high?45:36,high}
})
// Recess the scenery into the bearing seat. At each end the next 14 mm
// of roadbed is carried on the back wall before meeting solid terrain.
function socket(x:number,z:number,h:number) {
  for(const p of crossings){
    const lateral=Math.abs(x-p.x)-p.w/2
    if(lateral>19)continue
    const gap= Math.abs(z-p.z)
    if(gap>146)continue
    const toe=waterLevel+6.3+4.25*field(x*.082,z*.037)
    const ledge=p.high?17.04:-47.03
    const bed=lerp(toe,ledge,smooth(86,127,gap))
    const mask=(1-smooth(-1,19,lateral))*(1-smooth(121,137,gap))
    h=lerp(h,Math.min(h,bed),mask)
  }
  return h
}
// A distance grid is used only for landscaping exclusions. Track geometry,
// rolling stock and projections always use the analytic curves in Path.
class Clearance {
  data=new Float32Array(501*251).fill(221)
  constructor(upperOnly:boolean){
    for(const c of circuits){
      if((c.id==='C')!==upperOnly)continue
      for(const path of [c.path,...(c.siding?[c.siding.path]:[])]){
        const sites=path.samples(5)
        for(const p of sites){
          const x=p.x/10+250,z=p.z/10+125
          for(let i=Math.max(0,Math.ceil(x-22));i<=Math.min(500,x+22);i++)
            for(let j=Math.max(0,Math.ceil(z-22));j<=Math.min(250,z+22);j++){
              const d=Math.sqrt(sq(x-i)+sq(z-j))*10,idx=i+501*j
              this.data[idx]=Math.min(d,this.data[idx])
            }
        }
        if(upperOnly){
          for(let j=0;j<=250;j++){
            const row=j*10-1250
            const crossings:number[]=[]
            for(let k=0;k<sites.length-1;k++){
              const p=sites[k],q=sites[k+1]
              if((p.z>row)!==(q.z>row))crossings.push(p.x+(row-p.z)*(q.x-p.x)/(q.z-p.z))
            }
            if(crossings.length===2){
              const a=Math.ceil((Math.min(...crossings)+2500)/10),b=(Math.max(...crossings)+2500)/10
              for(let i=a;i<b;i++)this.data[i+501*j]*=-1
            }
          }
        }
      }
    }
  }
  at(x:number,z:number) {
    const a=clamp(x*.1+250,0,499.9999),b=clamp(z*.1+125,0,249.9999)
    const i=Math.floor(a),j=Math.floor(b),k=i+501*j,t=this.data
    return lerp(lerp(t[k],t[k+1],a-i),lerp(t[k+501],t[k+502],a-i),b-j)
  }
}
export class Ground {
  low=new Clearance(false)
  high=new Clearance(true)
  // Constructor locations have to land on the rendered triangular facets.
  // Keep the procedural field for grading and the vertex heights for planting.
  heights=new Float64Array()
  surface(x:number,z:number){
    const heights=this.heights
    if(!heights.length)return this.height(x,z)
    const i=lower(xs,x),j=lower(zs,z),k=i*zs.length+j
    const u=clamp((x-xs[i])/(xs[i+1]-xs[i]))
    const v=clamp((z-zs[j])/(zs[j+1]-zs[j]))
    const a=heights[k],b=heights[k+zs.length],c=heights[k+1],d=heights[k+zs.length+1]
    return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)
  }
  height(x:number,z:number){
    const low=this.low.at(x,z),d=this.high.at(x,z)
    const n=fBm(x,z),dist=Math.abs(x)
    const sharp=z<-800?37:143
    let h=base+elevation*(1-smooth(19,sharp,d))*smooth(13,29,low)
    const centre=-57+63*sin(x/334)+52*sin(x/147)
    const ridge=smooth(390,70,Math.abs(z-centre))*smooth(142,430,Math.abs(z+630))
    const amp=192+57*sin(x/303)+59*cos(x/161)+102*n
    const cap=smooth(45,202,-d)
    h+=cap*ridge*amp*(1-smooth(1330,1840,dist))
    if(z<-386 && z>-819 && dist<1360) {
      const f=smooth(1360,1190,dist)*smooth(-818,-772,z)*smooth(-386,-440,z)
      h=lerp(h,base+elevation,f)
    }
    if(z>upper+10 && z<912 && dist<1190){
      // Terraces and streets provide their own flat construction surfaces.
      const cut=smooth(1111,1180,dist)
      h=Math.min(h,lerp(z>506?base:base+elevation,h,cut))
      // The sliver beside the road is banked down to the lower railway.
      const fill=8.73*(1-smooth(843,864,z))*(1-smooth(1068,1092,dist))
      if(z>=666 && z<=865)h=Math.max(h,base+fill)
      if(dist>849 && dist<1111 && z>506 && z<685){
        const grade=Math.min(37.54-34.1*smooth(521,672,z),
          37.39-clamp((dist-906+Math.max(0,z-536)*.91)*.155,0,29.005))
        h=Math.max(h,base+grade*smooth(849,870,dist)*(1-smooth(994,1093,dist))*(1-smooth(651,682,z)))
      }
    }
    const free=smooth(25,101,low)*smooth(25,88,Math.abs(d))
    const hillside=(smooth(1145,1580,dist)+smooth(1060,1260,Math.abs(z)))
    h+=free*hillside*(20+26*n+12*cos(z/134))
    if(x<-1300){
      const distZ=Math.abs(z-channel(x))
      const channelWidth=riverWidth(x)
      const approach=Math.min(Math.abs(x+highX),Math.abs(x+2371),Math.abs(x+2305))
      const cut=smooth(-1270,-1580,x)
      const rim=lerp(119,218+46*n,smooth(17,141,approach))
      const floor=waterLevel-2.12+.29*field(x*.031,z*.031)+.21*field(x*.134,z*.134)+4.77*bar(x,z)
      const shore=smooth(channelWidth-16,channelWidth+23,distZ+field(x*.04,z*.06)*6)
      const slope=smooth(channelWidth+22,Math.max(channelWidth+33,rim),distZ)
      const inc=lerp(floor+9.67*shore,h,slope)
      h=socket(x,z,lerp(h,inc,cut))
    }
    // Leave the asphalt, doorsteps and the greenhouse footing on one level
    // all the way to the returns at both ends of the farm lane.
    if(z< -411&&z> -809&&dist<1335){
      const f=smooth(-809,-775,z)*smooth(-411,-450,z)*(1-smooth(1265,1335,dist))
      h=lerp(h,base+elevation,f)
    }
    return grade(x,z,terrace(x,z,h))
  }
  color(x:number,y:number,z:number):[number,number] {
    const n=fBm(x+752,z+280),q=field(x*.035,z*.035)
    const d=Math.min(Math.abs(this.high.at(x,z)),this.low.at(x,z))
    if(x<-1300 && y<-14){
      if(y<waterLevel+14){
        const bed=mix(0x736951,0xae9e80,smooth(-.43,.45,n))
        const pigment=mix(0x667061,0x174744,pool(x,z))
        return [tint(mix(bed,pigment,smooth(.15,2.06,waterLevel-y)),1+.19*q),M.sand]
      }
      return [tint(mix(0x827b65,0x565746,smooth(-.41,.23,n)),.96+.2*q),M.cliff]
    }
    let c=mix(0x414f2a,0x828b45,smooth(-.54,.45,n))
    c=mix(c,0xa59251,smooth(.34,.61,q)*.21)
    if(y>145)c=mix(c,0x354f26,.72)
    if(d<22)c=mix(c,0x847258,1-smooth(11,22,d))
    if(Math.abs(x)<1160 && z>918 && z<1086)c=0x756b53
    return [tint(c,.95+.12*q),M.flock]
  }
}
function range(a:number,b:number,step:number) {
  const n=Math.ceil((b-a)/step)
  return Array.from({length:n},(_,i)=>lerp(a,b,i/n))
}
const xs=[...range(-2496,-1320,5.5),...range(-1320,1650,14),...range(1650,2496,8),2496]
const zs=[...range(-1246,-535,11),...shelf,...range(-535,330,5.6),...range(330,1246,11),1246].sort((a,b)=>a-b)
function lower(values:number[],v:number){
  let i=0,j=values.length-1
  while(j-i>1){
    const mid=(i+j)>>1
    if(v<values[mid])j=mid
    else i=mid
  }
  return i
}
export function buildGround(g:Shop,land:Ground) {
  const w=xs.length,d=zs.length
  // Only height varies per sample. Retain exactly the same double precision
  // values for planting, without keeping one JavaScript array per point.
  const heights=new Float64Array(w*d)
  const col=new Uint32Array(w*d),surface=new Uint8Array(w*d)
  const normals=new Float64Array(w*d*3)
  for(let i=0;i<w;i++)for(let j=0;j<d;j++){
    heights[i*d+j]=land.height(xs[i],zs[j])
  }
  land.heights=heights
  const limestone=g.catalog.add('rock',[-1908,-41,-22],[986,135,477],1)
  const ground=g.catalog.add('ground',[0,60,0],[4992,390,2492],0)
  const gravel=g.catalog.add('gravel',[-2112,-84,-84],[1063,10,136],0)
  const ac=new T.Vector3(),bc=new T.Vector3()
  for(let u=0;u<w;u++)for(let v=0;v<d;v++){
    const i=u*d+v,x=xs[u],y=heights[i],z=zs[v]
    const a=Math.max(0,u-1),b=Math.min(w-1,u+1)
    const c=Math.max(0,v-1),e=Math.min(d-1,v+1)
    ac.set(xs[b]-xs[a],heights[b*d+v]-heights[a*d+v],0)
    bc.set(0,heights[u*d+e]-heights[u*d+c],zs[e]-zs[c])
    bc.cross(ac).normalize().toArray(normals,3*i)
    if(x< -1320 && y>=waterLevel+12 && bc.y<.749 && Math.abs(z-channel(x))<221){
      const warm=field(x*.022,z*.021),tone=field(x*.082,z*.048)
      col[i]=tint(mix(0x716f63,0x595850,.5+.5*warm),1+.18*tone)
      surface[i]=M.cliff
    }else [col[i],surface[i]]=land.color(x,y,z)
  }
  // Tile the mesh in world space so the GPU can reject a hidden hillside in
  // close-up. Share a sample only where material and pick ID also match.
  let area=0,barArea=0,foam=0
  for(let i=0;i<w-1;i+=42)for(let j=0;j<d-1;j+=42){
    const p:number[]=[],n:number[]=[],looks:number[]=[],tags:number[]=[],indices:number[]=[]
    const bySurface=new Map<number,number>()
    for(let a=i;a<Math.min(w-1,i+42);a++)for(let b=j;b<Math.min(d-1,j+42);b++){
      const k=a*d+b
      const m=surface[k]
      const item=m===M.cliff?limestone:m===M.sand?gravel:ground
      const size=(xs[a+1]-xs[a])*(zs[b+1]-zs[b])
      foam+=Math.ceil(Math.max(0,heights[k]+135)/50)*50*size
      if(m===M.sand)barArea+=size
      else if(m===M.flock)area+=size
      for(const v of [k,k+1,k+d,k+1,k+d+1,k+d]){
        const key=v*256+m
        const old=bySurface.get(key)
        if(old!==undefined){indices.push(old);continue}
        bySurface.set(key,p.length/3)
        indices.push(p.length/3)
        p.push(xs[Math.floor(v/d)],heights[v],zs[v%d])
        n.push(normals[v*3],normals[v*3+1],normals[v*3+2])
        const c=col[v]
        looks.push((c>>16)&255,(c>>8)&255,c&255,m)
        tags.push(item.id,1)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('normal',packedNormals(n))
    geo.setAttribute('iLook',new T.Uint8BufferAttribute(looks,4))
    geo.setAttribute('iTag',new T.Int16BufferAttribute(tags,2))
    geo.setAttribute('uv',new T.BufferAttribute(new Uint8Array(p.length*2/3),2))
    const mesh=new T.Mesh(geo,g.materials.solid)
    mesh.layers.enable(1)
    mesh.name='terrain'
    g.target.add(mesh)
  }
  ground.qty=area*1.12/1e6
  ground.materials=[
    {sku:'foam',qty:foam*1.10/1e9},
    {sku:'rock',qty:ground.qty*600},
    {sku:'T1345',qty:ground.qty*.72*600},
    {sku:'24-410',qty:ground.qty*.12*40},
    {sku:'24-383',qty:ground.qty*70}
  ]
  gravel.qty=barArea*1.75/1000
  const side=(a:number,b:number)=>{
    const x=xs[Math.floor(a/d)],y=heights[a],z=zs[a%d]
    const u=xs[Math.floor(b/d)],v=heights[b],t=zs[b%d]
    g.face([[x,y,z],[u,v,t],[u,-145,t],[x,-145,z]],0x573725,M.wood)
  }
  g.use(ground,()=>{
    for(let i=0;i<w-1;i++){side(i*d,(i+1)*d);side((i+1)*d-1,(i+2)*d-1)}
    for(let j=0;j<d-1;j++){side(j,j+1);side((w-1)*d+j,(w-1)*d+j+1)}
  })
}
