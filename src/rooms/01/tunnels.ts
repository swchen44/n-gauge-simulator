import {Shop,M,tint} from '../../render/workshop.ts'
import { PI,rng,smooth, type V3 } from '../../core/geometry.ts'
import { circuits,highX,elevation,lids } from './tracks.ts'
import { Ground,fBm } from './terrain.ts'
import { Nursery } from './planting.ts'
import { bank,sides } from './joinery.ts'

export const spring=24.9,opening=17.8
function arch(a:number,r:number,z:number):V3 {
  return [r*Math.cos(a),spring+r*Math.sin(a),z]
}

// A few stems hang over the retaining edge. Use their own generator so that
// changing one tendril cannot replant an entire hillside across the room.
function creepers(g:Shop,no:number){
  const n=new Nursery(g,47791+no),r=n.r
  for(const side of sides){
    const x=side*(no===1?25.2:21.6),len=r(7.3,17.63)
    const high=58.12
    g.kit('foliage',[x,high,2.71],[10,len,7],()=>{
      for(let k=0;k<6;k++){
        const offset=r(-4,4),h=len*r(.46,1.1)
        let prev:V3=[offset,.26,-.77]
        for(let j=0;j<h;j++){
          const u=offset+Math.sin(j*.76+k)*.844,v=1.16-.17*Math.min(j,5)
          const p:V3=[u,-j,v]
          g.tube(prev,p,.174,0x464832,M.wood)
          if(r()<.745)n.cluster(u,-j+.14,v+.21,r(1.19,3.44),r(1.1,2.91),tint(0x606c32,r(.6,1.44)),2)
          prev=p
        }
      }
    },0,.29*10*len*6/1000,['洞口藤蔓','Trailing foliage'])
  }
}

function cutting(g:Shop,land:Ground){
  const woods=new Nursery(g,67012),r=woods.r
  const turf=g.catalog.items.find(i=>i.sku==='ground')!
  // Screen the east edge behind the portals, but leave room for the lid.
  for(const [x,z,h] of [[2466,318,93],[2433,304,80],[2474,364,113],[2431,385,60],[2454,405,78],[2470,468,104]]){
    const gap=Math.min(2492-x,land.low.at(x,z)-17)
    woods.tree(x,land.surface(x,z)-.23,z,h,h>84,true,undefined,gap)
  }
  for(let i=0;i<111;i++){
    const x=r(2412,2483),z=r(299,492),w=r(7,19)
    if(land.low.at(x,z)<27 || x+w>2493)continue
    woods.bush(x,land.surface(x,z)-.49,z,w,w*r(.39,.96))
  }
  g.use(turf,()=>{
    for(const c of circuits){
      const [a,b]=c.tunnel[0]
      for(const s of sides)for(let j=0;j<204;j++){
        const at=(s===1?a:b)-s*r(6,109),pos=c.path.at(at)
        const x=pos.x+(j%2?1:-1)*r(17.79,29.87),z=pos.z
        if(Math.abs(x)>2489||land.low.at(x,z)<17.35||Math.abs(land.high.at(x,z))<17.35)continue
        const y=land.surface(x,z)
        woods.tuft(x,y+.041,z,r(.361,2.39),Math.round(r(7,22)),tint(0x888548,r(.74,1.31)))
      }
    }
  })
}

function portal(g:Shop,no:number){
  creepers(g,no)
  const stone=0x88857c
  const count=23
  // The hole is left open. A continuous liner starts inside this stone ring.
  for(let i=0;i<count;i++){
    const a=PI*i/count,b=PI*(i+1)/count,u=a+.005,v=b-.005
    const x0=22.6*Math.cos(a),x1=22.6*Math.cos(b)
    const c=tint(stone,.91+.18*Math.sin(i*88))
    g.face([arch(a,opening,0),arch(b,opening,0),arch(b,23,0),arch(a,23,0)],0x49473f,M.portal)
    g.face([arch(u,opening,1.13),arch(v,opening,1.13),arch(v,22.9,1.13),arch(u,22.9,1.13)],c,M.rock)
    g.face([arch(u,opening,1.13),arch(u,22.9,1.13),arch(u,22.9,0),arch(u,opening,0)],tint(c,.66),M.rock)
    g.face([arch(a,opening,1.14),arch(b,opening,1.14),arch(b,opening,-.36),arch(a,opening,-.36)],0x57554c,M.portal)
    g.face([arch(a,22.6,-.01),arch(b,22.6,-.01),[x1,56,-.01],[x0,56,-.01]],0x737169,M.portal)
  }
  for(const s of sides){
    g.box(27.8*s,24.38,-2.03,10.77,63.81,4.05,0x77786e,M.portal)
    g.box(20.24*s,8.63,-2.06,4.86,32.79,4.1,0x6e7067,M.portal)
    for(let k=0;k<8;k++)g.box(20.26*s,-5.63+k*3.82,.44,4.93,3.65,1.52,tint(stone,.97+.11*Math.cos(k*4.6)),M.rock)
    g.box(20.3*s,24.37,.63,5.74,1.12,2.19,0xb6afa2,M.portal)
    for(let i=0;i<10;i++)g.box(27.84*s,-4.1+i*5.89,.12,10.47,5.71,.58,tint(0x787974,1+.071*Math.sin(i)),M.portal)
    g.box(30.81*s,26.75,.75,3.67,62.85,3.74,0x88877c,M.portal)
    g.box(30.81*s,58.34,.75,5,1.73,5,0xa7a491,M.portal)
    g.box(26.42*s,-6.34,5.95,13.12,2.04,13.23,0x8a8980,M.portal)
  }
  g.box(0,55.52,0,66.03,3.61,6.72,0x88877c,M.portal)
  g.box(0,57.41,0,66.13,1,7.02,0xb0a997,M.portal)
  g.box(0,49.28,.61,17.49,5.66,1.69,0xbeb7a5,M.rock)
  g.sign(0,49.28,1.51,16.92,5.29,['第一楓隧道','第二楓隧道','杉峠隧道'][no],{bg:'#49453f',ink:'#d6caae',border:'#c9bfa0'},0)
}
// As on a handmade styrene drain, the 0.5 mm lid is scored across a
// 1 mm base. Both extend 36 mm beyond the tunnel on the straight.
function drain(g:Shop,s:number,length:number) {
  const len=length+72,qty=len*2/1e6
  g.kit('masonry',[s*15.84,-6.78,length/2],[2,1,len],()=>{
    g.box(0,0,0,2,1,len,0x54514b,M.concrete)
    g.kit('shed',[0,.75,0],[2,.5,len],()=>{
      const count=Math.ceil(len/6.22),pitch=len/count,r=rng(Math.ceil(length*83+s))
      for(let i=0;i<count;i++){
        const z=(i+.5)*pitch-len/2
        g.box(0,0,z,2,.5,pitch-.086,tint(0x918e83,r(.9,1.084)),M.concrete)
        for(const t of sides)g.box(0,.26,z+t*(pitch*.5-.19),.53,.029,.23,0x393730,M.dark)
      }
    },0,qty,['刻縫溝蓋 0.5 mm','Scored 0.5 mm drain lid']).underCover=true
  },0,qty,['排水溝底 1 mm','1 mm drain base']).underCover=true
}
function liner(g:Shop,length:number,caps:Shop) {
  for(let i=0;i<24;i++){
    const a=PI*i/24,b=PI*(i+1)/24
    caps.face([arch(a,opening,0),arch(b,opening,0),arch(b,opening,length),arch(a,opening,length)],0x2d2c2a,M.bore)
  }
  for(const s of sides) {
    g.box(s*18.67,8.8,length/2,1.73,32.39,length,0x332f2b,M.bore)
    drain(g,s,length)
    g.box(s*17.09,9.29,length/2,.85,.46,length,0x151616)
    for(let i=23;i<length;i+=63){
      g.box(s*17.11,14.45,i,.47,2.13,3.84,0xb67d47,M.glow)
      g.box(s*17.43,8,i,.61,28.32,1.53,0x494641,M.zinc)
    }
  }
}
export function buildTunnels(base:Shop,ground:Ground,n:Nursery,g:Shop) {
  const r=rng(529)
  for(const [i,c] of circuits.entries()){
    const [a,b]=c.tunnel[0],p=c.path.at(a)
    base.kit('2116',[p.x,p.y,p.z],[66,66,7],()=>portal(base,i))
    base.kit('2116',[p.x,p.y,p.z-(b-a)],[66,66,7],()=>portal(base,i),PI)
    const skin=base.catalog.add('masonry',[p.x,p.y,p.z-(b-a)/2],[38,50,b-a],(b-a)*(Math.PI*opening+2*(spring+7.3))*1.14/1e6)
    skin.underCover=true
    // Walls and portal rings stay installed. The curved ceiling lifts
    // with the trees and hillside. Both liner parts debit a single sheet.
    base.use(skin,()=>base.at([p.x,p.y,p.z-(b-a)],0,()=>{
      g.use(skin,()=>g.at([p.x,p.y,p.z-(b-a)],0,()=>liner(base,b-a,g)))
    }))
  }
  n.g=g
  for(const {upper,p,c,z0,z1,span,half,reach,left,right} of lids){
    const top=(x:number,z:number)=>{
      const d=Math.abs(x-c)
      const cap=smooth(0,span*.42,Math.min(z-z1,z0-z))
      const ridge=(upper?122:167)+fBm(x,z)*91
      const y=p.y+55+cap*ridge*(1-smooth(0,reach,d))
      return Math.max(ground.height(x,z),ground.height(x,z)+(y-ground.height(x,z))*(1-smooth(half+3,reach,d)))
    }
    const xAt=(t:number)=>left+(right-left)*t
    const peak=g.catalog.add('rock',[c,p.y+71,(z0+z1)/2],[right-left,205,span],.48)
    g.use(peak,()=>{
      const nx=34,nz=48
      const point=(i:number,j:number):V3=>{
        const x=xAt(i/nx),z=z1+span*j/nz
        return [x,top(x,z),z]
      }
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
        const color=tint(0x59632c,r(.83,1.08))
        g.face([point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)],color,M.flock)
      }
      for(const s of sides){
        const z=s>0?z0:z1
        g.at([c,p.y,z],s>0?0:PI,()=>{
          for(const q of sides){
            const total=Math.max(0,q*s>0?right-c-half:c-left-half)
            for(let k=0;k<18;k++){
              const u=half+total*k/18,v=half+total*(k+1)/18
              const h=top(c+q*s*u,z)-p.y,h1=top(c+q*s*v,z)-p.y
              g.face([[q*u,-90,-1],[q*v,-90,-1],[q*v,h,0],[q*u,h,0]],0x676450,M.cliff)
              if(h>1)for(let j=0;j<6;j++){
                const y=r(-3,h),w=Math.min(r(8,19),.74*(2498-Math.abs(c+q*s*u)))
                g.shape('boulder',q*u,y,r(-1.41,2),w,w*1.6,w,tint(0x747163,r(.76,1.31)),M.cliff,[r(-.82,.82),r(0,6.2),r(-.64,.64)])
                if(j%3===0)n.bush(q*u,y+w*.39,5.42,w,w*.68)
              }
              if(k<5)bank(g,[q*(u+v)/2,-7.31,11],v-u+1,Math.max(6,32-5*k),0,0x76736a,1)
            }
          }
          for(let i=-half;i<=half;i+=r(4,12))n.bush(i,55.1,0,r(11,19),r(7,16))
        })
      }
      if(right>=2495)for(let j=0;j<nz;j++){
        const u=point(nx,j),v=point(nx,j+1)
        g.face([u,v,[v[0],-10,v[2]],[u[0],-10,u[2]]],0x5a493b,M.cliff)
      }
    })
    for(let i=0;i<(upper?169:312);i++){
      const x=r(left+15,right-25),z=r(z1+10,z0-7)
      const y=top(x,z)
      if(y<p.y+14)continue
      const pine=r()<.45
      const h=pine?r(65,111):r(32,72)
      n.tree(x,y-4,z,h,pine,i%11===0,undefined,2493-Math.abs(x))
    }
  }
  n.g=base
  cutting(base,ground)
}
