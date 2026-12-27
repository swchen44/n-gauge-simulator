import {clamp,PI,rng,type V3} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {sides,brass,bronze,iron,lantern,swissFlag} from './craft.ts'

const sandstone=0xc7b493,lead=0x413f34,limestone=0x91806b
export const walls=[[-38,31],[-3,47],[21,43],[52,22],[58,-17],[28,-42],[-31,-42],[-52,-12],[-38,31]]

// Folded 10.6 mm flag on a pin, with a centred staff, a hoist and two
// attachment rings. Apply most of the folds at the free edge.
export function summitFlag(g:Shop){
  g.at([-50,117.56,-9],-.104,()=>{
    g.cyl(0,-10.3,0,.51,22.32,0x9b8256,M.zinc)
    g.oval(0,.95,0,1.05,1.28,1.05,brass,M.steel)
    g.tube([-.32,.33,0],[-.64,-17.28,0],.096,0xc2b17e,M.paper)
    g.box(-.32,-17.29,.05,.95,.22,.27,bronze,M.steel)
    const point=(u:number,v:number):V3=>{
      const roll=Math.sin(u*8.67-v*2.57),pull=Math.cos(u*7.2+v*1.27)
      return [.39+u*(9.97+.23*pull),-.24-10.6*v-u*(1.27-.27*roll)-.36*Math.sin(u*PI),
        u*(.83*roll+.135*Math.sin(u*14+v*3.46))+.39*Math.sin(u*PI)]
    }
    swissFlag(g,point)
    for(const v of [0,1]){
      g.tube([0,point(0,v)[1],0],point(.033,v),.224,0xd1bc86,M.steel)
      g.cyl(0,point(0,v)[1],0,.718,.26,brass,M.steel)
    }
    g.tube(point(0,0),point(0,1),.131,0xe2d2ad,M.paper)
    for(let i=0;i<10;i++)g.tube(point(1,i/10),point(1,(i+1)/10),.066,0x8c231e,M.paper)
  })
}

// A pair of chevron-painted doors. Each vertical plank ends under the
// arch. Break the colours on the joins so the dark core peeks through.
function pair(g:Shop,r:number,h:number){
  const random=rng(1042),n=10,pitch=1.779
  const top=(x:number)=>h+Math.sqrt(Math.max(0,r*r-x*x))
  g.box(0,h/2,0,2*r,h,.26,0x362719,M.wood)
  g.cyl(0,h,0,2*r,.3,0x30271d,M.wood,[PI/2,0,0])
  for(const s of sides){
    for(let i=0;i<n;i++){
      const a=r*i/n+(i===0?.048:.011),b=r*(i+1)/n-.01
      const mul=random(.9,1.04),z=.172+random(0,.021)
      const edge=(x:number,k:number)=>clamp(k*pitch-1.174*x,0,top(x))
      for(let k=0;k<15;k++){
        const A=edge(a,k),B=edge(b,k),C=edge(b,k+1),D=edge(a,k+1)
        if(D<=A&&C<=B)continue
        const quad:V3[]=[[a*s,A,z],[b*s,B,z]]
        if(C>B)quad.push([b*s,C,z])
        if(D>A)quad.push([a*s,D,z])
        g.face(quad,tint(k%2?0xad2721:0xeee3cd,mul),M.wood)
      }
    }
    for(const y of [1.06,h-.92]){
      g.box(3.61*s,y,.235,3.42,.327,.124,lead,M.steel)
      g.oval(1.96*s,y,.253,.57,.56,.14,iron,M.zinc)
      for(const x of [1.91,3.2,4.73])g.cyl(x*s,y,.33,.164,.1,brass,M.steel,[PI/2,0,0])
    }
    g.box(.98*s,6.21,.262,.96,1.35,.21,lead,M.steel)
    g.oval(.98*s,6.58,.44,.42,.42,.56,brass,M.steel)
    const ring=(i:number):V3=>[s*.98+.51*Math.sin(i*PI/7),6.05+.56*Math.cos(i*PI/7),.58]
    for(let i=0;i<14;i++)g.tube(ring(i),ring(i+1),.143,brass,M.zinc)
  }
}

// Painted seal of fictional Falkental. Cut the feather tips into the
// silhouette and add individual talons, a collar and a star.
function heraldry(ctx:CanvasRenderingContext2D,w:number,h:number){
  ctx.save()
  ctx.scale(w/200,h/200)
  ctx.translate(100,100)
  const disk=(r:number,c:string)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r,0,2*PI);ctx.fill()
  }
  disk(99,'#6c4633');disk(92,'#e0c78a');disk(87,'#263b3c')
  ctx.fillStyle='#ecc777'
  for(let i=0;i<32;i++){
    ctx.rotate(PI/16)
    ctx.fillRect(-1.63,-81,3.26,3.26)
  }
  ctx.fillStyle='#e8c78f'
  for(const s of sides){
    ctx.save();ctx.scale(s,1)
    ctx.fill(new Path2D('M5 0 Q14 -4 19 -22 L58 -40 Q60 -31 34 -21 L65 -30 Q59 -21 35 -14 L65 -19 Q59 -10 35 -7 L61 -8 Q51 2 35 0 L54 5 Q45 10 23 7 L40 14 Q30 23 15 13 L5 16 Z'))
    ctx.fill(new Path2D('M8 14 L25 30 L36 27 L35 31 L32 31 L36 36 L29 33 L27 38 L25 34 L19 32 L8 24 Z'))
    ctx.restore()
  }
  ctx.fill(new Path2D('M-6 -11 Q-14 -24 0 -26 L9 -25 L15 -18 L4 -20 C-6 -10 22 3 8 25 L18 47 L8 42 L1 56 L-7 42 L-18 47 L-8 25 Q-20 9 -6 -11 Z'))
  ctx.fillStyle='#263b3c';ctx.fillRect(1,-24,3,3)
  ctx.fillStyle='#a13b2a';ctx.fill(new Path2D('M-10 2 H10 Q10 19 0 21 Q-10 19 -10 2Z'))
  ctx.fillStyle='#ecd48b';ctx.fill(new Path2D('M0 -62 L4 -54 L13 -53 L6 -47 L8 -37 L0 -42 L-8 -37 L-6 -47 L-13 -53 L-4 -54Z'))
  ctx.restore()
}

function roundel(g:Shop){
  const y=18.018
  g.shape('dial',0,y,.07,3.68,.32,3.68,0x947959,M.concrete,[PI/2,0,0])
  // Sample a full-colour print on a disc, leaving the stone outside the rim.
  const [l,t,r,b]=g.catalog.letters.request('Falkental · 1582',1,{bg:'#6c4633',size:151,art:heraldry})
  const center=[(l+r)/2,(t+b)/2],p=(i:number):V3=>[1.737*Math.cos(i*PI/16),y+1.737*Math.sin(i*PI/16),.255]
  const uv=(i:number)=>[center[0]+(r-l)*.493*Math.cos(i*PI/16),center[1]-(b-t)*.493*Math.sin(i*PI/16)]
  for(let i=0;i<32;i++)g.face([[0,y,.255],p(i),p(i+1)],0xffffff,M.sign,[center,uv(i),uv(i+1)])
}

function arch(g:Shop,r:number,h:number){
  const n=17
  for(let j=0;j<n;j++){
    const high=j===8
    const p=(i:number,w:number,z:number):V3=>[w*Math.cos(PI*i/n),h+w*Math.sin(PI*i/n),z]
    const a=j+.024,b=j+.976,d=r+(high?1.775:1.421),z=high?1.26:1.06
    const tone=tint(sandstone,.89+.09*Math.sin(j*5.33))
    g.face([p(a,r,z),p(a,d,z),p(b,d,z),p(b,r,z)],tone,M.concrete)
    g.face([p(a,d,z),p(b,d,z),p(b,d,0),p(a,d,0)],tone,M.concrete)
    g.face([p(a,r,0),p(b,r,0),p(b,r,z),p(a,r,z)],limestone,M.concrete)
    for(const t of [a,b])g.face([p(t,r,0),p(t,d,0),p(t,d,z),p(t,r,z)],limestone,M.concrete)
  }
  for(const s of sides){
    const x=s*(r+.71)
    for(let j=0;j<5;j++)g.box(x,h*(j+.5)/5,.51,1.42,h/5-.056,1.1,tint(sandstone,.96+.07*Math.cos(j*8.29)),M.concrete)
    g.box(x,h-.32,.54,1.89,.69,1.43,0xc6b599,M.concrete)
    g.box(x,.39,.5,1.86,.86,1.29,limestone,M.concrete)
  }
}

// An original gateway with alpine painted joinery, a pair of wrought
// ring pulls and a small painted roundel below the stone string course.
function gate(g:Shop,stage:Stage,w:number){
  const h=24.16
  g.box(0,9.43,0,w,h+5.31,6.1,0xe2cfac,M.stucco)
  g.box(0,h-.96,0,w+1.63,1.68,7.9,limestone,M.ashlar)
  g.box(0,h+.14,0,w+2.14,.61,8.52,0x625d4c,M.copper)
  g.box(0,h-.08,0,w+2.23,.33,8.83,0x817562,M.steel)
  for(const s of sides){
    g.box(s*(w/2-1.06),11.4,0,2.21,23.4,6.93,0xc7b696,M.ashlar)
    g.box(s*9.32,.97,2.87,3.67,4.21,1.49,limestone,M.ashlar)
    g.box(s*9.17,2.711,4.107,2.19,.456,2.34,lead,M.steel)
    g.beam([9.17*s,.86,3.41],[9.17*s,2.53,5.01],.394,lead,M.steel)
    lantern(g,stage,s*9.17,2.91,4.154,9.13)
    g.box(9.17*s,8.4,3.524,.52,.56,1.26,lead,M.steel)
    g.box(9.17*s,4.2,3.524,.52,.56,1.26,lead,M.steel)
    for(const u of [6.98,8.81])g.box(u*s,19.94,3.1,.69,1.89,.16,0x27261e,M.dark)
  }
  g.at([0,2.38,3.07],0,()=>{
    pair(g,5.19,9.11)
    arch(g,5.19,9.11)
    roundel(g)
  })
  for(let j=0;j<4;j++){
    const y=2.37-j*.501
    for(let k=-1;k<=1;k++)g.box(k*4.05,y-1.54,4.16+j*1.61,4.01,3.08,1.623,
      tint(0xab9e86,1+.038*Math.sin(14*j+53*k)),M.concrete)
  }
}

export function courtyard(g:Shop,stage:Stage){
  const rand=rng(92314)
  for(let j=1;j<walls.length;j++){
    const [x,z]=walls[j-1],[u,v]=walls[j],w=Math.hypot(u-x,v-z)
    // Finish the paving under the masonry, leaving the grass and
    // outcrops visible right up to the outside of the curtain wall.
    g.face([[0,.37,0],[x,.37,z],[u,.37,v]],0x938578,M.soil)
    g.at([(x+u)/2,0,(z+v)/2],Math.atan2(v-z,u-x),()=>{
      g.shadow(0,.393,0,w+3.6,9.37,.733)
      if(j===2){gate(g,stage,w);return}
      const high=10.4
      g.box(0,high/2-3,0,w+.83,high+6,3.52,0xa39883,M.ashlar)
      g.box(0,.6,0,w+.77,6.68,4.33,0x7b725e,M.ashlar)
      g.box(0,3.89,0,w+.63,.68,4.45,0x8e8169,M.concrete)
      const n=Math.floor(w/5.63),pitch=w/n
      for(let i=0;i<n;i++){
        const x=(i+.5)*pitch-w/2
        const col=tint(sandstone,rand(.78,.92))
        g.box(x,high-.22,0,pitch-.051,1.28,4.09,col,M.concrete)
        g.box(x,high+1.34,0,pitch*.565,2.33,3.74,0xa6987c,M.ashlar)
        g.box(x,high+2.56,0,pitch*.59,.361,4.12,tint(col,1.01),M.concrete)
        if(!(i%3)){
          g.box(x,6.7,1.78,.57,2.19,.14,0x372e21,M.dark)
          g.box(x,5.53,1.87,1.54,.28,.62,col,M.concrete)
        }
      }
      for(let k=3.5;k<w-3;k+=rand(9.44,18.57)){
        const d=rand(4.34,11),c=rand(.77,1.08)
        for(let i=0;i<3;i++){
          const size=d*(i===0?1:rand(.3,.74))
          g.shape('boulder',k-w/2+rand(-d/2,d/2),-.5,rand(1.84,4.38),size,size*rand(.58,1.14),size*.82,
            tint(0x929184,c),M.schist,[rand(.3,1),rand(-.9,.3),rand(-.44,.21)])
        }
        g.shadow(k-w/2,.057,3.34,d*1.5,d*1.29,.369)
        for(let j=0;j<11;j++)g.shape('bead',k-w/2+rand(-4,4),rand(-.29,.35),rand(2,5),
          rand(1.8,3.7),rand(1.9,4.5),rand(1.26,2.49),tint(0x6b7135,rand(.53,1.24)),M.hedge)
      }
    })
  }
  // The two towers break through the ring and sit on exposed rock.
  for(const [x,z,r] of [[-50,-9,11.81],[-38,31,7.6]]){
    g.shadow(x,.44,z,r*3.11,2.63*r,.46)
    for(let j=0;j<14;j++){
      const a=j*.218+1.83
      g.shape('boulder',x+Math.cos(a)*r,0,z+Math.sin(a)*r,rand(4,12),rand(4,10),rand(3,9),
        tint(0x9d9483,rand(.74,1.13)),M.schist,[0,a,.25])
    }
  }
}
