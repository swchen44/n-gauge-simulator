import { Shop,M,tint } from '../../render/workshop.ts'
import type { Stage } from '../../render/stage.ts'
import { PI,rng,type V3 } from '../../core/geometry.ts'
import { bank,fence,sides } from './joinery.ts'
import { car,person,cycle } from './life.ts'
import { house,merchant } from './buildings.ts'
import { Nursery } from './planting.ts'

const asphalt=0x837e72,paint=0xe2dfce,rim=0xaca592
const top=31.01,foot=2.005,mouth=748,brow=552.75
const length=mouth-brow,ease=27,slope=(top-foot)/(length-ease)
// Road template with vertical curves at both ends. All strips, kerbs,
// drain gratings, vehicles and rail posts use this same centre line.
function profile(z:number){
  const d=mouth-z,b=z-brow
  if(d<ease)return foot+slope*d*d/(2*ease)
  if(b<ease)return top-slope*b*b/(2*ease)
  return foot+slope*(d-ease*.5)
}
function mirror(g:Shop,x:number,y:number,z:number,yaw:number) {
  g.at([x,y,z],yaw,()=>{
    const orange=0xd36120
    g.cyl(0,10.81,0,.711,21.61,orange)
    g.cyl(0,1.61,0,1.58,3.27,0x877e68,M.concrete)
    g.tube([0,18.15,0],[-2.89,18.15,0],.66,orange)
    g.cyl(-3.07,18.74,.72,5.39,1.17,orange,M.satin,[PI/2+.19,0,0])
    g.oval(-3.07,18.78,1.22,5.13,5.14,1.32,0xb5b8ac,M.steel,[.19,0,0])
    g.box(0,12.31,.354,1.96,5.89,.316,0xedd893)
    g.sign(0,12.32,.555,1.87,5.67,'注意',{size:25,bg:'#eed390',ink:'#b63421'})
  })
}
function incline(g:Shop){
  const ramp=g.kit('road',[137,0,0],[58,31,length],()=>{
    const pts=Array.from({length:21},(_,i)=>brow+length*i/20)
    for(let i=0;i<20;i++){
      const a=pts[i],b=pts[i+1],h=profile(a),k=profile(b)
      const band=(x:number,w:number,y:number,c:number,m:number)=>g.face([
        [x,h+y,a],[x,k+y,b],[x+w,k+y,b],[x+w,h+y,a]],c,m)
      band(-29,58,0,asphalt,M.asphalt)
      for(const s of sides){
        band(s*18.65-.366,.732,.053,paint,M.asphalt)
        band(s*24.9-4.1,8.2,1.37,rim,M.concrete)
        band(s*19.99-.71,1.39,.044,0x716d66,M.concrete)
        for(const [p,z0] of [[29,-7.9],[20.8,0]]){
          const x=p*s
          g.face([[x,h+1.37,a],[x,k+1.37,b],[x,z0||k,b],[x,z0||h,a]],0x968e7d,M.concrete)
        }
        const px=s*21.42
        const pick=(z:number,y:number):V3=>[px,profile(z)+y,z]
        if(i!==0&&i!==19)for(const y of [4.03,7.44])g.tube(pick(a,y),pick(b,y),.412,0xc6c4b5,M.zinc)
        if(i%2&&i<20){
          g.cyl(px,h+4.32,a,.63,6.42,0xd8d6c9,M.zinc)
          g.cyl(px,h+1.69,a,1.32,.66,0x817b72,M.zinc)
        }
        if(i%6===2)for(let j=0;j<9;j++)
          g.box(s*20,profile(a+j*.5)+.135,a+j*.5,1.47,.148,.2,0x333936,M.zinc,[.16,0,0])
      }
    }
    for(const s of sides){
      g.box(s*24.9,(foot+1.37)/2,mouth,8.21,foot+1.37,.45,0x9e9786,M.concrete)
      g.box(s*24.9,top+.674,brow,8.21,1.36,.34,0x9e9786,M.concrete)
    }
    const z=696
    g.at([-9.25,profile(z),z],[Math.atan(slope),0,0],()=>car(g,[0,0,0],-PI/2,0x852d24))
    mirror(g,26.6,foot+1.366,mouth-1,-.7)
    g.box(-9.39,top+.059,555.2,18.1,.12,1.81,paint,M.asphalt)
    g.sign(-8.84,profile(569)+.106,569,5.91,19.51,'止まれ',
      {size:49,ink:'#eee8d5',bg:'#837e72'},[-PI/2+.098,0,0])
  },0,0,['中央坡道，已含在街區用量','Incline included in town surface area'],'ramp')
  ramp.pos[2]=(mouth+brow)/2
}
function steps(g:Shop){
  const count=27,dx=2.055,base=3.37,x0=-205,z=668.18
  const dz=10.81,dy=(top-base)/count
  const stair=g.kit('masonry',[x0,base,z],[67,28,12.77],()=>{
    const post=0x776f60
    for(let i=0;i<count;i++){
      const h=(i+1)*dy
      g.box(dx*(i+.5),h*.5,0,dx+.012,h,dz,0x8d877a,M.concrete)
      g.box(dx*(i+.5)-.07,h-.24,0,dx+.18,.51,dz+.29,0xbdb69f,M.concrete)
      g.box(dx*i+.31,h+.032,0,.29,.06,dz-.4,0xd6c8a1,M.asphalt)
      if(i%3===0)g.cyl(dx*i+.61,h+3.03,4.88,.48,6.21,post,M.zinc)
    }
    const run=dx*count,rise=dy*count
    g.box(run+5.25,rise*.5,-.76,10.53,rise,dz+1.76,0xaea794,M.concrete)
    for(const j of [3.51,6.51]){
      g.tube([.63,j+.64,4.88],[run-.94,j+rise,4.88],.49,0xeee8d8,M.zinc)
      g.tube([run-1,j+rise,4.88],[run+9.89,j+rise,4.88],.49,0xeee8d8,M.zinc)
    }
    for(const p of [run-.93,run+9.86])g.cyl(p,rise+3.17,4.88,.55,6.71,post,M.zinc)
    fence(g,run+10,rise,-.58,10.47,6.57,post,PI/2)
    person(g,[run+4,rise,-1],-1.61,'bag',0x486478)
  },0,(dz*2*(count*dx+28)+dx*count*14+11*dz)*1e-6,['商店後方石階','Steps behind the shops'],'stairs')
  stair.pos[0]=x0+33.013
  stair.pos[2]=z-.76
}

const plots=[-785,-672,-550,-443,-335,-225,-111,-16,63,211,303,420,541,658,771]
function canopy(g:Shop,x:number,z:number,color:number){
  g.kit('shed',[x,top,z],[18.51,17.73,37.88],()=>{
    for(const s of sides){
      for(const j of sides)g.box(s*8,7.64,j*13,1.06,15.36,1.06,0x68645c,M.zinc)
      g.box(s*8,15,0,1.21,1.28,36.9,0x655f56,M.zinc)
      const q=-s*.231
      g.box(s*4.61,16.33,0,9.69,.36,37.88,color,M.satin,[0,0,q])
      for(let j=0;j<28;j++)g.box(s*4.66,16.55,j*1.36-18.36,9.62,.27,.44,
        tint(color,1.21),M.zinc,[0,0,q])
    }
    g.cyl(0,17.63,0,.72,37.87,0x696b69,M.zinc,[PI/2,0,0])
  },0,18.96*37.88*1e-6,['自製車棚','Scratchbuilt carport'])
  car(g,[x,top,z-.57],-PI/2,x<0?0x303c4d:0xd8d8c7)
}
function yard(g:Shop,n:Nursery,j:number,x:number,z:number,width:number,depth:number){
  const r=rng(j*346+29),green=[0x617836,0x4b6730,0x70853a,0x60903d][j%4]
  g.kit('road',[x,top,z],[width,.6,depth],()=>{
    g.box(0,.115,0,width,.22,depth,tint(j%3?0x797c36:0x8d7550,r(.83,1.09)),j%3?M.flock:M.soil)
    for(let k=0;k<width*depth/22;k++){
      const u=r(-width*.44,width*.44),v=r(-depth*.37,depth*.37)
      if(k%4===0)n.tuft(u,.24,v,r(1.12,2.04),10,green)
      else if(k%4===2)n.cluster(u,.69,v,r(3,6),r(1.6,3.03),green,3)
    }
    for(const s of sides){
      g.box(0,.49,depth*.5*s,width,.947,.744,rim,M.concrete)
      g.box(width*.5*s,.49,0,.82,.97,depth,rim,M.concrete)
    }
  },0,0,['庭院鋪面，含於街區用量','Yard included in town surface area'])
  if(j%3)n.bush(x+width*.193,top+.23,z,Math.min(17,depth),r(6,15),green)
  if(j%2===0)n.garden(x-width*.192,top+.19,z+depth*.14,width*.44,3.55,false,j)
}
function plotsAndLanes(stage:Stage,g:Shop,n:Nursery){
  const r=rng(207841)
  for(const [j,x] of plots.entries()){
    const z=594+r(-4,9),inn=(j===5||j===10),seed=32+j
    const tilt=inn?0:r(-.093,.081)
    if(inn)merchant(g,stage,n,x,top,600,j===5?10:2)
    else house(g,x,top,z,seed,tilt)
    const p=x+(inn?0:9.2*Math.cos(tilt)-22.5*Math.sin(tilt))
    const depth=inn?13.5:641-(z+22.5*Math.cos(tilt)+9.2*Math.sin(tilt))
    // Narrow gravel yards with masonry gateposts and mailboxes facing the footpath.
    g.kit('masonry',[p,top,641],[69,8,depth+6],()=>{
      g.box(0,.078,-depth*.51,11.745,.16,depth*1.022,0x948d81,M.concrete)
      for(let j=0;j<Math.floor(depth/3);j++)
        g.box(0,.283,-j*3-1.5,8.18,.377,2.76,tint(0xb7ac94,r(.85,1.08)),M.rock)
      for(const s of sides){
        const u=s*6.34,h=inn?9.01:6.73
        g.box(u,h/2,0,1.88,h,1.67,0x77705f,M.concrete)
        g.box(u,h,0,2.36,.594,2.17,0xb6ad98,M.concrete)
        if(inn)g.box(u,h+1.49,0,1.18,2.67,1.18,0xffe6bd,M.lamp)
        if(s>0)g.box(u,4.11,.857,2.16,1.41,.824,j%2?0xa53628:0x69513c,M.paint)
        const span=s>0?(inn?19.3:8.26):(inn?21:34)
        const c=u+s*span*.5
        if((j+s+1)%4===1)fence(g,c,0,0,span,5.3,0x706454,0,6.8)
        else{
          g.box(c,1.67,0,span,3.35,1.2,0x938f83,M.concrete)
          g.box(c,3.32,0,span,.73,1.55,rim,M.concrete)
          for(let i=0;i<span/4.11;i++)
            g.box(u+(i+.33)*s*4.11,2.66,.62,2.83,.71,.12,0x48463c,M.rock)
        }
      }
    },0,(depth*9+5*43)*1e-6,['院子、踏石與矮牆','Gate, garden walls and paving stones'])
    if(depth>5){
      const d=Math.min(19,depth-2)
      yard(g,n,j,p-(inn?17:23),639.61-d*.5,inn?18:29,d)
      if(j%2)n.garden(p+10.24,top,638.05,5.45,3.32,true,j)
    }
    for(let k=0;k<3;k++)n.bush(p-9.23-k*(inn?5.42:10.68),top,640.15,r(5.6,9.86),r(4.31,9.22))
    if(j===2||j===7||j===9||j===13)cycle(g,[p+10,top,643],.09,0x3a6761)
    if(j===8||j===9)continue
    const right=(plots[j+1]??872),a=(right+x)/2
    if(right-x<89)continue
    if(j===1||j===3||j===11||j===13){
      canopy(g,a,577.31,j%3?0x52686a:0x8d5144)
      yard(g,n,j,a,617,19,31)
    }else if(j===4||j===6||j===10||j===14) {
      g.kit('road',[a,top,599.03],[right-x-71,.71,93.08],()=>{
        for(const q of sides)g.box(q*6,.31,0,1.42,.66,91.65,0xa69d86,M.concrete)
        g.box(0,.04,0,10.94,.08,91.71,0x988b7b,M.asphalt)
        for(let i=0;i<7;i++)n.bush(11.71,.033,r(-40,42),r(5,9),r(5,15))
      },0,0,['通往後街的小徑','Path to the upper lane'])
    }else{
      yard(g,n,j,a,608,16.5,54)
    }
    if(right-x>92 && j!==6) n.tree(a-6,top,629.34,r(42,78),false,true,undefined,39.55)
    if(j%2===1)n.bush(a+7,top,559.36,9.47,12.66)
  }
  person(g,[278,top,648.66],1.8,'wait',0xf5b457)
  person(g,[-154,top,648.26],2.4,'ticket',0xd2b277)
  person(g,[-230,top,633.61],-.49,'walk',0x356971)
  car(g,[-72,top+.03,536.23],0,0xe2dbcb)
  car(g,[489,top+.03,539.52],PI,0x4c6669)
}

export function upperStreet(stage:Stage,g:Shop,n:Nursery) {
  const r=rng(28736)
  incline(g)
  steps(g)
  g.kit('road',[0,0,0],[1706,70,148],()=>{
    for(const [x,w] of [[-372.5,961],[509.5,687]]){
      g.box(x,11.51,606.89,w,39,108.31,0x988c79,M.concrete)
      g.box(x,30.95,648.39,w,.27,10.62,0x90887a,M.asphalt)
      g.box(x,30.91,656.32,w,.51,4.72,0x757c3b,M.flock)
    }
    g.box(0,11.51,535.85,1706,39,33.8,asphalt,M.asphalt)
    for(const z of [523.5,549.44]){
      for(const [x,w] of [[-373,959],[510,684]])g.box(x,top+.057,z,w,.11,.65,paint,M.asphalt)
    }
    g.box(0,top+.057,523.5,58.94,.11,.65,paint,M.asphalt)
    g.box(0,28.392,496.84,1706,80.31,44.5,0x78803b,M.flock)
    for(const x of [-765,-490,-177,85,374,648,815])
      g.cyl(x,top+.062,541.9,4.49,.138,0x64645c,M.steel)
    mirror(g,122,top,521.17,-.51)
    for(const h of [top+2.13,top+4.72])g.box(151,h,520.75,48.44,.91,.91,0xe1ded0,M.zinc)
    for(let i=0;i<5;i++)g.cyl(127+i*12,top+2.51,520.66,.74,5.09,0x9e9784,M.zinc)
  },0,0,['上街鋪面，已含在街區用量','Upper lane included in town surface area'])
  for(const [x,w] of [[-372.5,961],[509.5,687]]){
    g.kit('masonry',[x,-7.31,661.54],[w,38.35,4],()=>{
      bank(g,[0,0,0],w,38.35,0,0x7e786f,1)
      const rail=(a:number,b:number)=>fence(g,(a+b)/2-x,38.53,-2.19,b-a,5.46,0x9a9889,0,12.9)
      if(x<0){rail(-852,-150.1);rail(-139.46,106.58)}
      else rail(167.41,852)
    },0,w*38.35*1e-6,['下層擋土牆與護欄','Lower retaining wall and fence'])
    for(let u=x-w/2+3;u<x+w/2-7;u+=r(5.7,19.45)){
      if(u<-136&&u>-157)continue
      n.bush(u,top+.14,656.43,r(5,10.31),r(4,14))
      if(r()<.23)n.bush(u+1.67,top-6,661.76,r(6.21,11.6),r(16,24),0x516839)
    }
  }
  for(const s of sides){
    g.kit('masonry',[137+29*s,-7.31,606.87],[108.27,38.32,4],()=>{
      bank(g,[0,0,0],108.27,38.32,0,0x8e8981,1)
      fence(g,0,38.81,-.66,107.27,5.41,0x787369)
    },s*PI/2,108.27*38.32*1e-6,['坡道擋土牆','Ramp wing wall'])
  }
  g.kit('masonry',[0,28.79,518.84],[1706,39.61,5],()=>{
    bank(g,[0,0,0],1706,39.61,0,0x847967,1)
    fence(g,0,39.92,-2.37,1705,5.79,0x838680,0,13.24)
    for(let i=0;i<53;i++){
      const u=-835+32.12*i
      g.cyl(u,19.86,.54,.94,38.76,0x746f61,M.zinc)
      for(const j of [11,28,36])g.cyl(u,j,.54,1.33,.592,0x45464a,M.steel)
    }
  },0,1706*39.61*1e-6,['山線邊坡石砌護牆','High line retaining wall'])
  for(let k=0;k<133;k++){
    const x=r(-848,847.17)
    n.bush(x,68.57,r(500,513),r(9,19),r(7,14))
    if(k%2===1)n.bush(x+1,64,518.84,r(8,14),r(11,29),k%3?0x42622b:0x678441)
    if(k%4===2)n.tree(x,68.55,502+r(-3,4),r(23,64),false,true,undefined,27)
  }
  plotsAndLanes(stage,g,n)
}
