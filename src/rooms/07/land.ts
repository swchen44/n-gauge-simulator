import {clamp,lerp,rng,smooth,type V3} from '../../core/geometry.ts'
import {M,Shop,tint,mix} from '../../render/workshop.ts'
import {width,depth,summit,nearest,roads,bridgeStart,bridgeLength,bridgeZ,step} from './tracks.ts'

export const sea=-145,base=-185
const sin=Math.sin,cos=Math.cos,abs=Math.abs
const noise=(x:number,z:number)=>sin(.76*x+.58*z)*cos(.51*z-.44*x)+.47*sin(1.66*z-.37*x)*cos(1.21*x+z)+.25*sin(3.8*x+2.73*z)*sin(z*2.37)
const hill=(x:number,z:number,w:number,l:number)=>Math.exp(-((x/w)**2+(z/l)**2))
const box=(x:number,z:number,w:number,l:number,fall:number)=>1-smooth(0,fall,Math.max(abs(x)-w,abs(z)-l))
export const promontory=(x:number,z:number)=>box(x-1440,z-268,159,86,119)
export const townPad=(x:number,z:number)=>box(x+1430,z-311,564,269,115)
export const summitPad=(x:number,z:number)=>box(x-760,z+984,383,159,114)
export const quay=(x:number,z:number)=>box(x+1440,z-760,554,106,48)
// The water plane has a continuous lip where it meets the outer fascia.
// Two high granite spurs descend through the railway shelves to a harbour.
export function relief(x:number,z:number){
  const l=noise(.003*x,.0042*z),r=noise(.0115*x,.0126*z)
  const scree=noise(.052*x,.048*z),coast=noise(.024*x,.033*z)
  const ice=clamp(.64+.206*l+.095*r+.033*scree,.31,1.22)
  const massif=hill(x+1450,z+344,736,357)*544+hill(x-1594,z+142,521,343)*656+
    hill(x-1970,z+877,518,489)*752+hill(x+1247,z+1110,720,399)*674+
    hill(x+339,z+881,502,508)*448+hill(x+2380,z+415,476,714)*310+
    hill(x-2305,z-490,445,317)*351+hill(x-1019,z+480,403,346)*328
  const raw=7+massif*ice+28*r+10*scree
  const bayWidth=105+Math.max(0,z+426)*.355
  const contour=abs(x-305-110*sin(z*.0041))-bayWidth+43*coast+44*l
  const shore=Math.min(contour,823-z+93*l+34*r+26*coast)
  let h=lerp(sea-16,raw,smooth(-62,174,shore))
  // Preserve the downhill sightline from the right-hand seats at the
  // eastern snow-shed portal. The slope ends at the mouth of the fjord.
  const window=box(x+400,z-776,277,139,122)
  h=lerp(h,Math.min(h,3+.8*r-83*smooth(651,892,z)),window)
  h=lerp(h,-6.1,townPad(x,z))
  h=lerp(h,-6.6,quay(x,z))
  // The quay wall, rather than a vertical snow face, carries the shoreline.
  if(z>842&&x> -1944&&x< -962)h=lerp(h,sea-16,smooth(842,884,z))
  h=lerp(h,summit[0]-6,summitPad(x,z))
  h=lerp(h,59+2.9*coast,promontory(x,z))
  const {s,d,i}=nearest(x,z),path=roads[i].path
  const span=x>bridgeStart-2&&x<bridgeStart+bridgeLength+2&&abs(z-(bridgeZ-step*.5))<118
  if(span){
    const gap=Math.min(x-bridgeStart,bridgeStart+bridgeLength-x)
    h=Math.min(h,lerp(path.at(s).y-7.25,sea-19,smooth(0,69,gap)))
    return h
  }
  if(d<118){
    const y=path.at(s).y-7.1
    const shoulder=smooth(19,108,d)
    const level=lerp(y,clamp(h,y-1.18*Math.max(0,d-20),y+1.36*Math.max(0,d-20)),smooth(16,44,d))
    h=lerp(level,h,shoulder)
    // Blending the two shelves prevents an abrupt vertical step across
    // their Voronoi seam, especially around the east return.
    if(d>18&&d<112){
      const other=roads[1-i].path,b=other.project(x,z)
      if(b.d<113){
        const otherY=other.at(b.s).y-7.1
        const p=Math.max(0,d-18),q=Math.max(0,b.d-18)
        h=lerp(lerp(y,otherY,p/(p+q)),h,smooth(53,113,b.d))
      }
    }
  }
  return h
}
const dx=10,nx=width/dx,nz=depth/dx
let field:Float32Array|undefined
// Interpolate against precisely the same diagonal as the terrain mesh.
export function height(x:number,z:number){
  if(!field)return relief(x,z)
  const a=clamp((x+width/2)/dx,0,nx-.00001),b=clamp((z+depth/2)/dx,0,nz-.00001)
  const i=Math.floor(a),j=Math.floor(b),k=i+j*(nx+1),l=k+nx+1,u=a-i,v=b-j
  return u+v<=1?field[k]*(1-u-v)+field[k+1]*u+field[l]*v:field[l+1]*(u+v-1)+field[l]*(1-u)+field[k+1]*(1-v)
}
export function clearField(){field=undefined}
export function terrain(g:Shop){
  const random=rng(47211)
  const grid=field=new Float32Array((nx+1)*(nz+1))
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)grid[i+j*(nx+1)]=relief(i*dx-width/2,j*dx-depth/2)
  const part=g.catalog.add('of-terrain',[0,0,0],[width,618,depth])
  let area=0
  const point=(i:number,j:number):V3=>[dx*i-width/2,grid[j*(nx+1)+i],dx*j-depth/2]
  const normals=new Float32Array(grid.length*3)
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const k=j*(nx+1)+i
    const x=grid[k-(i?1:0)]-grid[k+(i<nx?1:0)],z=grid[k-(j?nx+1:0)]-grid[k+(j<nz?nx+1:0)]
    const l=Math.hypot(x,z,2*dx)
    normals.set([x/l,2*dx/l,z/l],3*k)
  }
  const normal=(i:number,j:number):V3=>{
    const at=3*(j*(nx+1)+i)
    return [normals[at],normals[at+1],normals[at+2]]
  }
  g.use(part,()=>{
    const edge=(a:V3,b:V3)=>{
      g.face([a,b,[b[0],base,b[2]],[a[0],base,a[2]]],0x3b4548,M.slate)
    }
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const a=point(i,j),b=point(i+1,j),c=point(i,j+1),d=point(i+1,j+1)
      if(!j)edge(a,b)
      if(j===nz-1)edge(d,c)
      if(!i)edge(a,c)
      if(i===nx-1)edge(b,d)
      if(a[1]<sea)area+=dx*dx
      if(Math.max(a[1],b[1],c[1],d[1])<sea-1)continue
      const na=normal(i,j),nb=normal(i+1,j),nc=normal(i,j+1),nd=normal(i+1,j+1)
      const shade=tint(mix(0x657846,0x838048,.5+.29*noise(a[0]*.009,a[2]*.012)),random(.986,1.012))
      g.face([a,c,b],shade,M.drift,undefined,[na,nc,nb])
      g.face([c,d,b],shade,M.drift,undefined,[nc,nd,nb])
    }
  })
  part.materials=[{sku:'SN140',qty:(width*depth-area)/1e6}]
  const water=g.catalog.add('water',[0,sea,0],[width,1,depth],area/1000)
  g.use(water,()=>{
    for(let x=-2700;x<2700;x+=150)for(let z=-1240;z<1240;z+=124){
      const p:V3=[x,sea,z],q:V3=[x,sea,z+124],r:V3=[x+150,sea,z+124],s:V3=[x+150,sea,z]
      const blue=[p,q,r,s].map(([a,,b])=>mix(0x164259,0x376d74,clamp(.115+.64*smooth(sea-5,sea+53,height(a,b))+.11*noise(a*.006,b*.004))))
      g.face([p,q,r,s],blue,M.fjord)
    }
  })
  // Rock outcrops remain above the material transition in summer.
  for(let j=0;j<1550;j++){
    const x=random(-2632,2632),z=random(-1171,1151),y=height(x,z)
    if(y<sea-4||townPad(x,z)||summitPad(x,z)||promontory(x,z)||quay(x,z)||nearest(x,z).d<74)continue
    const cliffs=Math.hypot(height(x+8,z)-height(x-8,z),height(x,z+8)-height(x,z-8))
    if(cliffs<8&&y>sea+18)continue
    const size=Math.min(random(14,Math.min(106,53+cliffs)),(nearest(x,z).d-18)/.92)
    g.kit('of-stone',[x,y-size*.19,z],[size,size*.91,size*.81],()=>{
      g.shape('boulder',0,0,0,size,size*.91,size*.81,tint(0x6d6c69,random(.73,1.11)),M.slate,[random(-.52,.48),random(-3,3),random(-.6,.6)])
    })
  }
}
