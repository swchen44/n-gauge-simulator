import {PI,lerp,offset,type V3} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import {carrier,highWire,runs,coveredRuns,type Pole,type Cantilever} from './wireplan.ts'
import {vaultFlare} from './tracks.ts'

const green=0x657264,plate=0x435049,steel=0x898f87,bronze=0x4e352b,copper=0x55463c,
  dark=0x37403c,grey=0x99978a
const sides=[-1,1]
function hanger(g:Shop,arm:Cantilever){
  const p=arm.line.path.at(arm.s)
  const h=7.92+4.3*vaultFlare(arm.line,arm.s)
  const part=g.kit('hanger',arm.contact,[3.72,h+.59,5.82],()=>{
    g.box(0,h,0,3.61,1.17,5.82,green,M.zinc)
    g.cyl(0,h*.5+.05,0,.29,h-.07,steel,M.steel)
    for(let j=0;j<5;j++)g.cyl(0,5.38+j*.42,0,1.32,.24,bronze,M.lacquer)
    g.tube([0,.18,-1],[0,.18,1],.37,steel,M.steel)
  },p.a,1,arm.line.name)
  part.underCover=true
  part.materials=[{sku:'81203',qty:(h-.07+2)*.00115},{sku:'masonry',qty:3.61*5.82*1.15e-6}]
}
function cantilever(g:Shop,p:Pole,q:Cantilever,origin:V3,n:number,id:number){
  const side=p.arms.length===2?n===0?1:-1:p.z>0?-1:1
  const dy=carrier-p.base,len=Math.hypot(origin[0]-q.upper[0],origin[2]-q.upper[2])
  const z=side*len
  const ref=q.line.id+'-'+id
  const part=g.kit('391',origin,[2.31,5.96,len+2.38],()=>{
    g.tube([0,dy,.43*side],[0,dy,z+side*.86],.54,green,M.steel)
    g.tube([0,dy-5.4,.56*side],[0,dy,z*.7],.52,green,M.steel)
    for(let j=0;j<5;j++){
      const a=j*.116+.08,b=a+.116,y=(x:number)=>dy-5.4*(1-x/.7)
      const t=j%2===0
      g.tube([0,t?y(a):dy,z*a],[0,t?dy:y(b),z*b],.25,green,M.steel)
    }
    const lower=g.catalog.add('392',g.world(0,dy-4.87,z*.71),[.66,8,len*.53],1,p.pose.a,q.line.name,'392-'+ref)
    g.use(lower,()=>{
      g.tube([0,dy,z*.47],[0,dy-4.87,z*.71],.37,plate,M.steel)
      g.tube([0,dy-4.87,z*.71],[0,highWire-p.base+.14,z],.39,plate,M.steel)
      g.tube([0,dy,z*.74],[0,dy-4.87,z*.71],.21,steel,M.steel)
      g.cyl(0,highWire-p.base+.29,z,.61,.37,bronze,M.steel)
    })
    for(const y of [dy,dy-5.4]){
      g.box(0,y,0,2.29,.89,1.78,plate,M.steel)
      for(const s of sides)g.cyl(.96*s,y,.96*side,.34,.41,0xada68e,M.steel,[PI/2,0,0])
    }
    for(const [j,[y,f]] of [[dy,.164],[dy-4.77,.718]].entries())
      g.kit('393',[0,y,z*f],[1.29,1.29,2.62],()=>{
        g.tube([0,0,-1.31],[0,0,1.31],.75,bronze,M.satin)
        for(let i=-2;i<3;i++)g.cyl(0,0,i*.47,1.29,.27,bronze,M.lacquer,[PI/2,0,0])
      },0,1,q.line.name,'393-'+ref+'-'+(j+1))
    g.cyl(0,dy+.27,z,.73,.84,steel,M.steel)
  },p.pose.a,1,q.line.name,'391-'+ref)
  // Pick the bracket at the middle of its arm, not at the mast foot.
  part.pos=[lerp(origin[0],q.upper[0],.51),origin[1]+dy-3.01,lerp(origin[2],q.upper[2],.51)]
}
function pole(g:Shop,p:Pole,id:number){
  if(p.portal){for(const q of p.arms)hanger(g,q);return}
  const [x,,z]=offset(p.pose,0,0,p.z),origin:V3=[x,p.pose.y+p.base,z]
  const h=45.72-p.base
  g.kit('390',origin,[5.06,h,5.06],()=>{
    if(p.deck){
      const d=-Math.sign(p.z)
      g.box(0,-.72,0,4.81,1.55,4.41,plate,M.steel)
      for(const s of p.arms.length===2?sides:[d]){
        const end=s*(Math.abs(p.z)-7.18)
        g.box(0,-2.51,end/2,3.55,2.14,Math.abs(end)+1.55,plate,M.steel)
        g.beam([0,-3.14,0],[0,-7.33,end],.76,plate,M.steel)
      }
    }else{
      if(p.base<0){
        const end=-Math.sign(p.z)*(Math.abs(p.z)-10.22)
        g.box(0,-1.77,end*.5,5.61,3.83,Math.abs(end)+2.9,0x86725a,M.wood)
      }
      g.box(0,.44,0,4.27,2.27,4.28,grey,M.concrete)
      g.box(0,1.81,0,3.93,.51,3.88,plate,M.zinc)
    }
    // H-profile flanges, overlapping base plates and nuts.
    g.box(0,h/2,0,.39,h,1.28,green,M.zinc)
    for(const s of sides){
      g.box(0,h/2,s*.76,1.58,h,.28,green,M.zinc)
      g.box(0,3.64,s*.93,1.64,3.18,.18,plate,M.steel)
      for(const t of sides)g.cyl(t*1.35,p.deck?.18:2.26,s*1.29,.52,.51,steel,M.steel)
    }
    g.box(0,h,0,1.69,.23,1.73,plate,M.steel)
    g.box(0,15.03,-.91,2.47,3.62,.32,0xf0e7cf,M.satin)
    g.sign(0,15.03,-1.13,2.41,3.54,String(id),{bg:'#ede7d8',ink:'#36382c',vertical:false,size:34},PI)
  },p.pose.a,1,undefined,'390-'+id)
  for(const [n,q] of p.arms.entries())cantilever(g,p,q,origin,n,id)
}

const dist=(a:V3,b:V3)=>Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
function wire(g:Shop,a:Cantilever,b:Cantilever){
  const interp=(u:V3,v:V3,t:number,dy=0):V3=>[lerp(u[0],v[0],t),lerp(u[1],v[1],t)-dy,lerp(u[2],v[2],t)]
  const length=dist(a.contact,b.contact),n=Math.max(3,Math.ceil(length/27.5))
  const sag=length*.0123
  const c=g.catalog.add('wire',interp(a.contact,b.contact,.5),[length,7.12,.19],0,
    Math.atan2(b.contact[2]-a.contact[2],b.contact[0]-a.contact[0]),a.line.name)
  g.use(c,()=>{
    let last=a.upper,total=length
    g.tube(a.contact,b.contact,.17,copper,M.cable)
    for(let j=1;j<=n;j++){
      const t=j/n,at=interp(a.upper,b.upper,t,4*t*(1-t)*sag)
      g.tube(last,at,.15,dark,M.cable)
      total+=dist(last,at)
      last=at
      if(j<n){
        const foot=interp(a.contact,b.contact,t)
        g.tube(at,foot,.105,dark,M.cable)
        g.cyl(...foot,.36,.5,plate,M.steel)
      }
    }
    c.qty=total*.00115
  })
}
export function overhead(g:Shop){
  let index=0
  for(const run of runs){
    for(const [j,q] of run.entries()){
      pole(g,q,++index)
      if(j)for(const [k,b] of q.arms.entries())wire(g,run[j-1].arms[k],b)
    }
  }
  for(const run of coveredRuns)for(let i=1;i<run.length;i++){
    const a=run[i-1].contact,b=run[i].contact,L=dist(a,b)
    const mid:V3=[(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5]
    const cable=g.catalog.add('wire',mid,[L,.17,.17],L*.00115,Math.atan2(b[2]-a[2],b[0]-a[0]),run[i].line.name)
    cable.underCover=true
    g.use(cable,()=>g.tube(a,b,.17,copper,M.cable))
    if(i<run.length-1)hanger(g,run[i])
  }
  g.finish()
}
