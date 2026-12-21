import {M, Shop, tint} from '../../render/workshop.ts'
import type { Stage } from '../../render/stage.ts'
import {PI, rng,type V3,type Bilingual} from '../../core/geometry.ts'
import {awning,cooler,darkWood,facadeWindow,gable,mincho,sides} from './joinery.ts'
import { Nursery } from './planting.ts'
import { person } from './life.ts'

const w=25.42,d=33,cut=22.93
const porcelain=0xe5d9bd,bronze=0x796346
// A pentagonal roof over the clipped corner. Hip lines land on a short
// offset ridge instead of crossing the glass lintel at right angles.
function fiveSidedRoof(g:Shop){
  const a=29.2,b=36.42,trim=24.83,y=43.25,peak=56.57,c=0x596e66
  const r:V3=[-3,peak,6.67],q:V3=[-3,peak,-11.14]
  const eaves:V3[]=[[-a,y,b],[a-trim,y,b],[a,y,b-trim],[a,y,-b],[-a,y,-b]]
  const apex=[r,r,r,q,q]
  for(let i=0;i<5;i++){
    const j=(i+1)%5,u=eaves[i],v=eaves[j],s=apex[i],t=apex[j]
    const width=Math.hypot(v[0]-u[0],v[2]-u[2])
    const uv=(p:V3)=>{
      const x=((p[0]-u[0])*(v[0]-u[0])+(p[2]-u[2])*(v[2]-u[2]))/width
      const z=((p[0]-u[0])*(v[2]-u[2])-(p[2]-u[2])*(v[0]-u[0]))/width
      return [x,Math.hypot(z,p[1]-u[1])]
    }
    const panel=s===t?[u,v,s]:[u,v,t,s]
    g.face(panel,c,M.kawara,panel.map(uv))
    g.beam(u,v,1.01,0x394837,M.zinc,1.33)
    g.tube(u,s,1.26,0x607169,M.roof)
    g.tube([u[0],y-.582,u[2]],[v[0],y-.582,v[2]],.77,0x526059,M.zinc)
    g.cyl(u[0],y+.44,u[2],1.11,1.62,0x66766b,M.zinc)
  }
  g.face(eaves,0x3a4233,M.wood)
  g.tube(q,r,1.89,c,M.roof)
  for(const v of [q,r])g.shape('cone',v[0],peak+.697,v[2],1.36,1.46,1.36,0x45574d,M.zinc)
}
function marquee(g:Shop,width:number,side:number,kind:number,a:number,b:number){
  const count=Math.max(4,Math.round(width/1.91))
  // Mitre adjacent canvas faces. A strip of fabric runs over the nose and
  // down the valance, with a scalloped lower edge and a stitched white end.
  const extension=5.46
  const edge=(sideOfEdge:number)=>kind===1||(kind===0?side:-side)===sideOfEdge?Math.SQRT2-1:0
  const point=(j:number,t:number):V3=>{
    const u=j/count
    return [(u-.5)*width+t*extension*(u*edge(1)-(1-u)*edge(-1)),21.27-t*.85-t*t*.64,.36+t*extension]
  }
  for(let i=0;i<count;i++){
    const color=i%2?b:a
    for(let j=0;j<3;j++)g.face([point(i,j/3),point(i+1,j/3),point(i+1,(j+1)/3),point(i,(j+1)/3)],color,M.paper)
    const u=point(i,1),v=point(i+1,1)
    const lower=(q:V3):V3=>[q[0],q[1]-1.556,q[2]]
    g.face([u,v,lower(v),lower(u)],tint(color,.92),M.paper)
    g.oval((u[0]+v[0])/2,u[1]-1.53,u[2],v[0]-u[0],.697,.14,color,M.paper)
  }
  g.tube(point(0,1),point(count,1),.268,0xddd1a5,M.satin)
  for(const s of sides)g.tube([s*(width*.5-.26),16.98,.127],point(s>0?count:0,1),.245,bronze,M.zinc)
}

function counter(g:Shop,width:number,confectioner:boolean){
  const r=rng(confectioner?8701:987)
  const t=width/2
  g.box(0,4.03,0,width,5.83,4.28,0x704733,M.wood)
  g.box(0,1.34,.16,width+.24,.64,4.31,0x3c3129,M.satin)
  for(let i=-t+.34;i<t;i+=.688)g.box(i,4.08,2.14,.094,5.5,.098,0x4b3023,M.wood)
  for(const s of sides){
    g.box(0,4.19,s*2.17,width,4.97,.091,0x885435,M.wood)
    g.box(s*(t-.16),8.36,0,.193,3.63,4.47,porcelain,M.zinc)
  }
  g.box(0,6.69,0,width+.47,.42,4.57,0xdbc497,M.wood)
  for(const row of [0,1]){
    const h=6.86+row*1.967
    if(row&&!confectioner)break
    g.box(0,h,0,width-.3,.175,4.23,0x8aabad,M.glass)
    const n=Math.floor(width/3.16)
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*width/n
      g.box(x,h+.261,.152,width/n-.27,.21,3.13,0xbaa674,M.wood)
      for(let j=0;j<6;j++){
        const col=confectioner?[0xe6dbb2,0xcb8983,0x9cad67,0x875332,0xe7c16a][(row+i)%5]:
          [0x81a435,0xbd3324,0xd78d22,0x486428][i%4]
        const v=r(.79,1.18)
        g.oval(x+(j%3-1)*.914,h+.667,.75-Math.floor(j/3)*1.127,.911*v,.79*v,.951*v,tint(col,r(.81,1.12)),M.satin)
      }
      g.box(x,h+.72,1.623,1.083,.571,.104,0xf0e1b7,M.paper,[-.24,0,0])
      g.box(x,h+.76,1.684,.733,.084,.046,0x6a2a22)
    }
  }
  if(confectioner){
    g.box(0,8.61,2.17,width-.46,3.37,.105,0x9eb7b6,M.transparent)
    g.box(0,10.32,0,width+.28,.16,4.57,0x99bbb9,M.transparent)
    for(const s of sides)g.box(0,10.38,s*2.21,width+.13,.19,.21,chrome,M.zinc)
  }
}
const chrome=0xd1c8a6

function openStore(g:Shop,stage:Stage,width:number,wagashi:boolean,wood:number) {
  const r=rng(wagashi?2172:642)
  g.box(0,1.171,-10,width+3,.129,24.63,0xaf9c7c,M.wood)
  for(let i=-10;i<=10;i++)g.box(i*1.61,1.246,-10,.066,.081,24.51,0x806e58,M.wood)
  g.box(0,10,-23.37,49,18.21,1.12,0x796047,M.wood)
  g.box(0,18.82,-10,42,1.23,28.11,0x645846,M.wood)
  for(const s of sides){
    g.box(s*17.2,9.9,-14.8,.97,18.03,21.67,0xbaa57a,M.plaster)
    g.box(s*(width/2-.42),10,.42,1.01,18.26,1.13,wood,M.wood)
    g.box(s*12.69,14.15,-17.31,5.21,6.53,.17,0xe2d1b2,M.ledPanel)
    // Folded door leaves and a clerestory beyond the frame.
    g.at([s*(width*.5-1.11),0,-.55],s*1.218,()=>{
      g.box(0,4.27,0,4.75,5.87,.68,wood,M.wood)
      g.box(0,4.37,.34,3.91,4.68,.19,tint(wood,1.18),M.wood)
      for(const q of sides)g.box(q*2.198,12.65,0,.38,11.77,.56,wood,M.wood)
      g.box(0,12.62,0,4.32,11.39,.19,0x537373,M.transparent)
      g.cyl(s*1.74,8.71,.42,.2,3.74,0xd7b869,M.steel)
    })
  }
  g.box(0,18.35,-2,21,.57,.976,0xfff1bd,M.lamp)
  for(let j=0;j<3;j++){
    const y=4.21+j*3.19
    g.box(0,y,-20.61,31,.36,3.11,0x503226,M.wood)
    for(let k=-7;k<=7;k++){
      const col=[0xa97457,0xbca576,0xbba189,0xd1c6a1,0x6b8042][Math.floor(r(0,5))]
      const h=r(1.29,2.74)
      g.box(k*1.89,y+h/2,-20.32,1.64,h,1.92,col,M.ledPanel)
      g.box(k*1.89,y+h*.63,-19.331,1.63,.25,.15,0xebcba4)
    }
  }
  g.box(-2.52,4.19,-12.96,23.61,6.12,4.87,0x48321e,M.wood)
  g.box(-2.52,7.37,-12.94,24.02,.45,5.14,0xc58b5a,M.wood)
  for(const x of [-3,3.34,6.44])g.box(x,8.34,-12.71,2.32,1.66,2.22,0x8e6640,M.wood)
  person(g,[.87,1.25,-16.25],.27,'wait',wagashi?0xeae3cf:0x6c8982,['店員','Shopkeeper'])
  g.at([-7.72,0,-2.53],0,()=>counter(g,13.9,wagashi))
  g.at([13.23,0,-7.91],PI/2,()=>counter(g,10.67,wagashi))
  g.box(.28,16.29,-4.41,19.71,4.29,.62,0x492918,M.wood)
  g.sign(.28,16.29,-4.03,19.29,3.79,wagashi?'栗 き ん と ん':'旬 の 野 菜',{bg:'#ead49e',ink:'#5d2c1f',font:mincho,size:59},0,1)
  for(const x of [-7.61,7.96])g.cyl(x,18,-4.57,.27,2.37,wood,M.wood)
  // A hanging row of short indigo or persimmon curtains.
  for(let i=0;i<4;i++){
    const col=wagashi?0x4a3737:0x355849
    g.box(7.47+(i-1.5)*3.1,15.41,.53,3.04,5.96,.23,tint(col,1+i*.035),M.paper,[.043,0,.031*Math.sin(i)])
    g.cyl(7.47+(i-1.5)*3.1,16.01,.68,1.32,.11,0xd9c58c,M.paper,[PI/2,0,0])
  }
  stage.light(g.world(-6.31,15.11,-3.97),29)
  stage.light(g.world(5.33,11.62,-12.41),23)
}

export function corner(g:Shop,stage:Stage,n:Nursery,x:number,y:number,z:number,wagashi=true){
  const side=wagashi?1:-1,h=wagashi?58:61
  const wall=wagashi?0x88a78d:0x997152,wood=wagashi?0x916143:0x56321e,trim=wagashi?0xe4e6d4:0xb7ab8c
  const note:Bilingual=wagashi?['御菓子司 山の月・轉角和菓子店','Yama no Tsuki • traditional sweets']:['丸源青果・蔬果店','Marugen • fruit and vegetables']
  const a=wagashi?0x346457:0x982e24,b=wagashi?0x8c9e4d:0xcf5d30
  g.kit(wagashi?'23-476':'23-475',[x,y,z],[62,h,81],()=>{
    g.box(0,.54,0,62,1.08,81,0xb1a993,M.concrete)
    g.shadow(0,1.126,0,68,84,.69)
    g.box(0,10.99,-23.11,2*w,19.7,19.23,0x8d7962,M.wood)
    g.box(-side*19.82,10.84,5.3,11.23,19.59,54.95,0x725540,M.wood)
    g.box(-side*cut/2,31.42,0,2*w-cut,21.7,d*2,wall,M.stucco)
    g.box(side*(w-cut*.5),31.42,-cut/2,cut,21.7,2*d-cut,wall,M.stucco)
    const section=(width:number,kind:number)=>{
      g.box(0,30.94,-.36,width,24.04,1.08,wall,M.wood)
      for(let j=0;j<16;j++)g.box(0,23+j*1.24,.27,width,.141,.244,tint(wall,.824),M.wood)
      for(const q of sides)g.box(q*(width/2-.53),21.96,.31,.91,42.1,.64,tint(wall,.87),M.wood)
      for(const level of [19.62,22.23,39.6,42.21])g.box(0,level,.45,width+.14,.81,.93,tint(wall,.76),M.wood)
      if(kind===1)openStore(g,stage,width,wagashi,wood)
      else {
        const count=kind===0?4:6,pitch=width/count
        for(let i=0;i<count;i++){
          const u=(i+.5-count*.5)*pitch
          g.box(u,3.84,.53,pitch-.021,5.22,.69,wood,M.wood)
          g.box(u,3.86,.906,pitch-1.31,3.91,.177,tint(wood,1.19),M.wood)
          g.box(u,18.69,.52,pitch,1.29,.69,tint(wood,.785),M.wood)
          g.box(u+pitch*.5,10.24,.67,.51,17.67,.64,wood,M.wood)
          g.box(u,12.1,.69,pitch-.39,11.73,.13,0x3d5153,M.glass)
          g.box(u,6.48,.979,pitch,.38,.31,trim,M.satin)
          if(kind===0)g.box(u,9.09,-2.29,4.54,1.53,2.11,tint(0xab6945,.79+i*.16),M.ledPanel)
        }
      }
      facadeWindow(g,0,32.88,.436,width-5.17,9.89,Math.floor(width/2.17),trim,(kind===0?1:0))
      if(kind===1){
        for(const x of [-10.61,10.61])g.box(x,31.63,1.104,.403,7.89,.217,trim)
      }
      awning(g,0,40.08,.553,width-1.1,2.83,tint(wall,.799))
      marquee(g,width,side,kind,a,b)
    }
    g.at([-side*cut/2,0,d],0,()=>section(w*2-cut,0))
    g.at([side*w,0,-cut/2],-side*PI/2,()=>section(2*d-cut,2))
    g.at([side*(w-cut*.5),0,d-cut*.5],-side*PI/4,()=>{
      section(cut*Math.SQRT2,1)
      g.box(-3.22,25.91,1.66,24,5.82,1.09,darkWood,M.wood)
      g.sign(-3.22,25.91,2.28,23.76,5.591,wagashi?'御菓子司　山の月':'丸 源 青 果',
        {bg:wagashi?'#f1e6ca':'#a63122',ink:wagashi?'#3b221a':'#ffe7b8',font:mincho,border:wagashi?'#bca679':'#e4c674',size:111},0,1)
    })
    for(let y0=1.4;y0<=42;y0+=1.54)g.box(0,y0,-d-.13,w*2,.327,.26,tint(wall,.91),M.wood)
    g.box(-side*w,21.91,0,.97,42.12,d*2,wall,M.wood)
    g.at([0,0,-d],PI,()=>facadeWindow(g,2,31,.31,25.5,8.21,6,wood,2))
    g.at([-side*w,0,0],side*PI/2,()=>{
      facadeWindow(g,-7,12,.65,17,8.41,5,trim,0)
      facadeWindow(g,4,31,.65,24,9.81,7,trim,3)
      cooler(g,[3.16,1.24,2],0)
      for(let j=-12;j<=14;j+=2)g.box(17,20+j,.62,11.55,.19,.31,tint(wall,.77))
    })
    if(wagashi)fiveSidedRoof(g)
    else{
      gable(g,42.3,55.75,66.3,11,0x43464c,wood,9.1)
      g.box(7,49,d,35,16.84,2.59,wall,M.wood)
      for(const k of [43,54,57,59])g.box(7,k,d+.68,36.66,1.22,3.25,trim,M.wood)
      g.sign(7,48,d+1.54,26,6.87,'丸　源',{bg:'#754d37',ink:'#eed8b3',font:mincho})
      g.at([9,-1.03,d+5.74],0,()=>counter(g,15,false))
    }
    if(wagashi){
      g.box(-11.16,25.31,34.48,19.91,5.13,.77,darkWood,M.wood)
      g.sign(-11.16,25.31,34.91,19.68,4.97,'御菓子司',{bg:'#3d3125',ink:'#eee8d3',size:69,font:mincho},0,1)
    }
    n.garden(-side*17,1.1,37.4,10.14,4.02,true)
    stage.light(g.world(0,12.33,33.97),32)
  },0,1,note)
}
