import {PI,clamp,lerp,offset,pos,rng,type Pose,type V3} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import type {Span} from './tracks.ts'
import {bridgePlans,halfArch,type Bearing} from './bridgeplan.ts'
import {timberBySite} from './carpentry.ts'
import {timberwork} from './timber.ts'
import {foundation} from './plinths.ts'

const sides=[-1,1],iron=0x34413f,jade=0x4d5d54,rust=0x523c2e,silver=0x887b68,cream=0xb9af97
const grey=0x938979,buff=0xa09177
const bolts=0x534c40,oak=0x68452e,teak=0x845535
const point=(p:Pose,y:number,z:number):V3=>offset(p,0,y,z)
function pathBeam(g:Shop,p:Pose,q:Pose,y:number,z:number,w:number,d:number,c:number,m:number){
  // Length and pitch are taken at both ends of each curved stringer.
  const a=point(p,y,z),b=point(q,y,z)
  const x=b[0]-a[0],h=b[1]-a[1],u=b[2]-a[2],L=Math.hypot(x,u)
  g.box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.hypot(L,h)+.092,w,d,c,m,
    [0,-Math.atan2(u,x),Math.atan2(h,L)])
}
function sideWalk(g:Shop,span:Span,facing:number,outside:number,c:number,high=false){
  const {route,from,to}=span,n=Math.ceil((to-from)/12.1)
  const z=facing*outside,p=route.path
  const h=high?3.39:4.22
  for(let i=0;i<=n;i++){
    const t=lerp(from,to,i/n),q=p.at(t)
    g.along(q,()=>{
      g.box(0,.19,z,.46,h*2+.24,.45,c,M.steel)
      g.box(0,-3.68,z,.9,1.16,.73,bolts,M.steel)
      if(!high){
        g.box(0,-4.81,z-facing*4.6,1.11,1,10.8,c,M.steel)
        g.beam([0,-7.96,z-facing*10.2],[0,-4.93,z],.6,c,M.steel)
      }
    })
    if(i===n)continue
    const b=p.at(t+(to-from)/n)
    for(const y of [-.3,h])pathBeam(g,q,b,y,z,.39,.43,c,M.steel)
    if(!high&&span.style!=='wood')for(let k=0;k<4;k++)pathBeam(g,q,b,-3.94,z-facing*(.87+k*1.73),.67,1.66,
      k%2?0x886b4f:0x9c7653,M.wood)
  }
}
function pile(g:Shop,span:Span){
  const {route,from,to}=span
  timberwork(g,timberBySite.get(g.source.key)!)
  const side=route.id==='D'?-1:1
  sideWalk(g,span,side,18.11,0x4d4d3b)
  const tab=route.path.at((from+to)*.5)
  g.along(tab,()=>g.at([0,-8.05,13.94*side],side<0?PI:0,()=>{
    g.box(0,0,0,22.12,3.72,.52,0x423226,M.steel)
    g.sign(0,0,.28,21.62,3.47,route.id==='A'?'WESTBOGEN   •   1912':'TALBACH   •   '+(side===1?'I':'II'),
      {bg:'#293a35',ink:'#efe7d0',border:'#af9e74',size:41})
  }))
}

function lattice(g:Shop,span:Span,seats:Bearing[]){
  const {from,to,route}=span,p=route.path,n=18
  for(let i=0;i<=n;i++){
    const t=lerp(from,to,i/n),a=p.at(t),b=p.at(t+(to-from)/n)
    g.along(a,()=>{
      if(i%6===0){
        const {f}=seats[i/6]
        g.box(0,-f/2-8,0,12,Math.max(8,f-16),28,grey,M.ashlar)
        g.box(0,-19,0,15,3,31.2,cream,M.concrete)
      }
      for(const s of sides){
        g.box(0,-10.8,8.93*s,1.6,12.8,1.74,0x342924,M.steel)
        g.box(0,-16.54,9.94*s,3.77,3,.43,rust,M.steel)
      }
      g.box(0,-16.54,0,1.76,1.7,19.18,iron,M.steel)
    })
    if(i===n)break
    for(const s of sides){
      for(const y of [-5.71,-16.54])pathBeam(g,a,b,y,8.93*s,2.83,2.18,rust,M.steel)
      pathBeam(g,a,b,-5.74,4.79*s,3.23,2.25,0x41342c,M.steel)
      for(const k of sides)g.beam(point(a,-10.86+k*5.68,8.93*s),point(b,-10.86-k*5.68,8.93*s),1.09,0x48382d,M.steel)
      g.beam(point(a,-16.52,8.93*s),point(b,-16.52,-8.93*s),1.18,0x5c4331,M.steel)
    }
  }
  sideWalk(g,span,route.id==='C'?1:-1,17.75,0x483f36)
  g.source.materials=[{sku:'shed',qty:(to-from)*.000075},{sku:'masonry',qty:.016},{sku:'wire',qty:(to-from)*.0028}]
}

export function bridges(g:Shop){
  for(const plan of bridgePlans){
    const {span,seats}=plan
    const {route,from,to,style}=span,mid=route.path.at((from+to)*.5)
    const sku=style==='lattice'?'muehle':style==='iron'?'eisen':style==='stone'?'krone':route.id==='A'?'westbogen':'talbach'
    const part=g.catalog.add(sku,pos(mid),[to-from,style==='stone'?219:97,35],1,mid.a,[span.id,span.id],'Span-'+span.id)
    g.use(part,()=>{
      if(style==='wood')pile(g,span)
      if(style==='lattice')lattice(g,span,seats)
      if(style==='iron')steel(g,span,seats)
      if(style==='stone')viaduct(g,span,seats)
    })
    foundation(g,plan)
  }
  g.finish()
}

function steel(g:Shop,span:Span,seats:Bearing[]){
  const {from,to,route}=span,p=route.path,s=(from+to)/2,q=p.at(s)
  const bays=16,half=halfArch,dy=(u:number)=>-16.6-81.5*u*u
  const dark=0x273638,blue=0x435657
  // Deck and riveted plate-girder approaches. The cantilever walkway
  // changes sides between the two abutments only on the valley bridges.
  for(let i=0;i<40;i++){
    const a=p.at(lerp(from,to,i/40)),b=p.at(lerp(from,to,(i+1)/40))
    for(const t of sides){
      pathBeam(g,a,b,-5.83,t*4.78,3.49,2.22,iron,M.steel)
      pathBeam(g,a,b,-8.33,t*9.13,6.12,1.12,dark,M.steel)
      for(const y of [-5.44,-11.2])pathBeam(g,a,b,y,t*9.13,.72,2.18,blue,M.steel)
      g.along(a,()=>{
        g.box(0,-8.28,t*9.98,.71,5.77,.79,blue,M.steel)
        for(const v of [-6.32,-10.3])g.cyl(0,v,t*10.42,.42,.23,silver,M.zinc,[PI/2,0,0])
      })
      g.beam(point(a,-10.73,8.94*t),point(b,-10.73,-8.94*t),.82,blue,M.steel)
    }
    g.along(a,()=>g.box(0,-8.77,0,1.42,2.73,18.3,iron,M.steel))
  }
  for(const s of [from,to])g.along(p.at(s),()=>{
    g.box(0,-26,0,13.4,31.7,32,grey,M.ashlar)
    g.box(0,-13,0,15.7,2.84,34.32,cream,M.concrete)
  })
  g.along(q,()=>{
    for(const [i,s] of sides.entries()){
      const x=s*half,h=seats[2+i].f
      g.box(x,-101-h/2,0,21,h,35,buff,M.ashlar)
      g.box(x,-101.49,0,23.52,3.14,36.73,cream,M.concrete)
      for(const t of sides){
        g.box(x,-98.7,t*9,8.14,2.45,5.12,iron,M.steel)
        g.cyl(x,-97.24,t*9,3.94,6.67,bolts,M.zinc,[PI/2,0,0])
      }
    }
    for(let j=0;j<=bays;j++){
      const u=j*2/bays-1,v=u+2/bays,x=u*half,x2=v*half,y=dy(u),b=dy(v)
      const h=-11-y
      for(const k of sides){
        const z=k*9
        if(h>13){
          for(const d of [-1,1])g.box(x+d*.87,y+h/2,z,.72,h,1.8,blue,M.steel)
          g.box(x,y+h/2,z,1.48,h,.71,dark,M.steel)
          g.box(x,y+1,z,4,4,2.52,jade,M.steel)
        }else g.box(x,y+h/2,z,1.43,h,1.63,iron,M.steel)
        g.box(x,-11.84,z,4.42,1.87,2.66,blue,M.steel)
        g.box(x,y-.15,z+k*1.41,3.27,3.21,.32,blue,M.steel)
        for(const d of sides)for(const a of sides)
          g.cyl(x+d*.95,y-.15+.85*a,z+k*1.71,.49,.34,0x8b795c,M.steel,[PI/2,0,0])
        if(j===bays)continue
        const shift=2.83+Math.abs(u)*1.6
        for(const d of sides){
          g.beam([x,y+d*shift,z],[x2,b+d*shift,z],1.54,d===1?blue:dark,M.steel,2.13)
          g.beam([x,y+d*shift,z],[x2,b-d*shift,z],.96,iron,M.steel)
        }
        g.beam([x,y+shift,z],[x2,b+shift,-z],.94,dark,M.steel)
        if(Math.min(h,-11-b)>17){
          g.beam([x,y+2,z],[x2,-12,z],.94,blue,M.steel)
          g.beam([x,-12,z],[x2,b+2,z],.88,iron,M.steel)
          g.beam([x,y+3,z],[x,-13,-z],.85,iron,M.steel)
        }
      }
      g.box(x,y,0,1.56,1.84,19.82,iron,M.steel)
    }
    g.box(0,-10.12,13.95,31.19,4.86,.63,0x212b2b,M.zinc)
    g.sign(0,-10.12,14.31,30.86,4.53,'FALKENSCHLUCHT   ·   1909',{bg:'#273739',ink:'#eddbb3',border:'#b48e52',size:67})
  })
  sideWalk(g,span,1,18.09,iron)
  sideWalk(g,span,-1,18.09,iron)
  g.source.materials=[{sku:'shed',qty:.059},{sku:'masonry',qty:.016},{sku:'wire',qty:2.24}]
}

// Continuous stationing through the seam of circuit B. Intrados, stones,
// parapets and piers all follow the same true curve, including on the grade.
function viaduct(g:Shop,span:Span,seats:Bearing[]){
  const {route,from,to}=span,p=route.path,n=seats.length-1,L=(to-from)/n
  const half=L/2,radius=half-6.38,spring=-43.6,depth=11.91
  const rand=rng(153),keystone=0xc0ad8f,stone=0x958976
  const at=(s:number,y:number,w:number)=>point(p.at(s),y,w)
  const ring=(s:number,a:number,r:number,z:number)=>at(s-r*Math.cos(a),spring+Math.sin(a)*r,z)
  for(let i=0;i<n;i++){
    const s=from+(i+.5)*L,m=25
    for(let j=0;j<m;j++){
      const a=PI*j/m,b=a+PI/m
      const face=(a:number,z:number)=>ring(s,a,radius,z)
      const soffit=[face(a,-depth),face(a,depth),face(b,depth),face(b,-depth)]
      const c=tint(stone,rand(.92,1.12))
      g.face(soffit,tint(c,.77),M.ashlar)
      for(const t of sides){
        const z=depth*t,w=z+.66*t,R=radius+(j===12?5.47:3.34)
        const upper=(a:number)=>at(s-radius*Math.cos(a),-6.26,z)
        g.face([face(a,z),face(b,z),upper(b),upper(a)],buff,M.ashlar)
        const u=a+.003,v=b-.003,cap=j===12?keystone:tint(cream,rand(.88,1.054))
        g.face([ring(s,u,radius-.17,w),ring(s,v,radius-.17,w),ring(s,v,R,w),ring(s,u,R,w)],cap,M.concrete)
        g.face([ring(s,u,radius-.17,w),ring(s,v,radius-.17,w),face(b,z),face(a,z)],tint(cap,.83),M.concrete)
        g.face([ring(s,u,R,w),ring(s,v,R,w),ring(s,v,R,z),ring(s,u,R,z)],cap,M.concrete)
        g.face([ring(s,u,radius-.17,w),ring(s,u,R,w),ring(s,u,R,z),face(a,z)],grey,M.concrete)
        g.face([ring(s,v,radius-.17,w),ring(s,v,R,w),ring(s,v,R,z),face(b,z)],grey,M.concrete)
      }
    }
    for(const t of sides){
      const a=s+radius*t,b=s+half*t
      for(const z of [-depth,depth])
        g.face([at(a,spring,z),at(b,spring,z),at(b,-6.26,z),at(a,-6.26,z)],buff,M.ashlar)
    }
    for(let j=0;j<9;j++){
      const a=p.at(s-half+j*L/9),b=p.at(s-half+(j+1)*L/9)
      pathBeam(g,a,b,-5.41,0,2.83,24.64,grey,M.concrete)
      for(const t of sides){
        pathBeam(g,a,b,-7.64,t*11.91,1.7,1.76,0xb0a389,M.concrete)
        pathBeam(g,a,b,-6.69,t*12.27,.53,1.84,0x726956,M.ashlar)
        // Corbel the inspection path out from the narrower stonework.
        // Leave room at the corner for the end throw of a 171 mm car.
        pathBeam(g,a,b,-4.17,t*15.36,1.79,7.76,0xa7a08c,M.ashlar)
        pathBeam(g,a,b,-2.91,t*15.36,.87,8.12,tint(cream,rand(.87,1.04)),M.concrete)
        g.along(a,()=>{
          g.box(0,-8.84,t*12,1.31,2.12,1.04,0x928775,M.concrete)
          g.beam([0,-8.87,t*11.67],[0,-4.82,t*18.04],1.54,grey,M.concrete,1.36)
          g.box(0,.53,t*18.71,.42,6.34,.43,iron,M.steel)
        })
        pathBeam(g,a,b,3.53,t*18.71,.48,.5,iron,M.steel)
        pathBeam(g,a,b,1.43,t*18.71,.32,.32,iron,M.steel)
      }
    }
  }
  for(let i=0;i<=n;i++){
    const q=seats[i].p,foot=-seats[i].f
    const a=half-radius,b=a+(spring-foot)*.037,h=13.25+(spring-foot)*.026
    g.along(q,()=>{
      for(const s of sides){
        g.face([[-a,spring,s*depth],[a,spring,s*depth],[b,foot,s*h],[-b,foot,s*h]],stone,M.ashlar)
        g.face([[s*a,spring,-depth],[s*a,spring,depth],[s*b,foot,h],[s*b,foot,-h]],0x827965,M.ashlar)
        g.box(0,-41.5,12.44*s,4.21,6.32,1.21,0x71634f,M.concrete)
        g.box(0,-40.09,13.09*s,2.41,1.16,1.23,0x423d34)
        g.box(0,-42.11,13.47*s,3.72,.95,2.41,grey,M.concrete)
        // Long joints are broken by small alternate corner stones.
        for(let y=spring-5;y>foot;y-=7.03){
          const u=clamp((y-spring)/(foot-spring)),w=lerp(a,b,u),z=lerp(depth,h,u)
          for(const k of sides)g.box((w-1.14)*k,y,z*s,2.62,2.28,.54,tint(cream,rand(.76,.96)),M.ashlar)
        }
      }
      g.box(0,spring-.15,0,2*a+2.82,2.09,2*depth+2.66,cream,M.concrete)
      g.box(0,spring-1.65,0,2*a+1.13,1.54,2*depth+1.21,grey,M.concrete)
      g.box(0,foot+6,0,2*b+4.32,14,2*h+5.1,grey,M.ashlar)
      g.box(0,foot+13.1,0,2*b+4.92,1.93,2*h+6.24,cream,M.concrete)
    })
  }
  g.along(p.at(from+L*3),()=>{
    g.box(0,-17,12.21,11.54,8.13,.62,0xbdb49c,M.concrete)
    g.sign(0,-17,12.56,10.63,7.26,'1907',{bg:'#aea183',ink:'#483f32',font:'Georgia,serif',border:'#847255',size:79})
  })
  g.source.materials=[{sku:'masonry',qty:.184},{sku:'rock',qty:326},{sku:'wire',qty:2.49}]
}
