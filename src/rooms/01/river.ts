import { Shop,M,tint,mix } from '../../render/workshop.ts'
import { rng,PI,smooth,clamp,type V3 } from '../../core/geometry.ts'
import type { Resin } from '../../render/resin.ts'
import { Ground,channel,riverWidth,waterLevel,fBm,crossings,pool,bar } from './terrain.ts'
import { Nursery } from './planting.ts'
import { sides,bank } from './joinery.ts'
import { scarps } from './granite.ts'
import { person } from './life.ts'

function abutment(g:Shop,p:typeof crossings[number],q:number) {
  const {x,y,z,w,high}=p
  const bottom=waterLevel-.47,h=y-bottom
  const cap=h-(high?10.62:15.13)
  const front=114.5,back=140.1
  const width=w-2.9
  const tone=high?0x79776c:0x777467
  g.kit('masonry',[x,bottom,z+q*front],[w+3,h,back-front],()=>{
    // Scribed face, independent bearing pads and a rear curb under the
    // ballast. Leave the actual flange proud of the stonework.
    const seat=high?2.282:1.916
    g.box(0,(cap-3.7)/2,10.6,width,cap-3.7,19.87,tint(tone,.77),M.concrete)
    bank(g,[0,0,.418],width,cap-4.26,PI,tone,1)
    for(const u of sides){
      bank(g,[u*width/2,0,10.6],21.2,cap-4.26,u*PI/2,tone,1)
      g.box(u*(w/2-.94),(cap-2.47)/2,.77,2.83,cap-2.47,3.56,tint(tone,.93),M.concrete)
      const a=u*(high?10.43:6.18)
      const size=high?8.2:5.48
      g.box(a,cap+seat*.5,5.5,size-.57,seat,6.75,0x45443e,M.zinc)
      for(const v of [.22,seat-.18])g.box(a,cap+v,5.5,size,.4,7.6,0x323b39,M.zinc)
      for(let i=0;i<4;i++)g.box(a+(i-1.5)*.88,cap+seat*.5,2.03,.42,seat-.53,.28,0x726553,M.zinc)
      g.box(u*(width/2-1.59),.5*(h-7.31),14.58,3.41,h-7.31,20.54,0x837f70,M.concrete)
      g.box(u*(width/2-1.59),h-7.942,15.58,4.31,1.279,19.87,0xafa38e,M.concrete)
      for(let i=0;i<3;i++){
        const depth=cap-11.6-i*7.48
        g.cyl(u*11.06,depth,-.42,1.39,1.47,0x413e37,M.concrete,[PI/2,0,0])
        g.cyl(u*11.06,depth,-1.167,.97,.152,0x28251f,M.dark,[PI/2,0,0])
      }
    }
    const recess=cap-3.86
    g.box(0,recess+.32,6.28,w+1.6,.852,17.52,0xb7ac97,M.concrete)
    g.box(0,cap-1.65,6.19,w+1.07,3.31,16.82,0x928d7c,M.concrete)
    g.box(0,cap-.4,6.24,w+2.43,.81,17.73,0xafa694,M.concrete)
    g.box(0,(cap+h-10.46)*.5,17.835,width,h-7.298-cap+3.16,16.64,0x807b6d,M.concrete)
    g.box(0,h-7.951,17.788,width,1.303,16.61,0x9c9686,M.concrete)
    for(const s of sides)g.box(s*(width*.5-1),cap+1.27,8.09,2.79,3.36,2.76,0x867e6e,M.concrete)
  },q===1?0:PI,((h-11)*(w+20*2)+w*47)/1e6)
}
function pier(g:Shop,x:number){
  const base=waterLevel-12,top=-15.13,h=top-base
  g.kit('masonry',[x,base,0],[35,h+1.92,22],()=>{
    g.box(0,4,0,35,7.8,22,0x5b564e,M.concrete)
    for(let j=0;j<8;j++){
      const b=7+(h-11.8)*j/8,dh=(h-11.8)/8
      const w=27.7-j*.456,d=16.72-j*.46
      g.shape('pipe',0,b+dh/2,0,w,dh,d,j%2?0x878273:0x928978,M.concrete)
      g.shape('pipe',0,b+dh-.31,0,w+.23,.426,d+.168,0x646054,M.concrete)
    }
    g.box(0,h-4.38,0,27.31,1.72,14.68,0x767266,M.concrete)
    g.box(0,h-2.03,0,31.12,3.97,16.81,0x958f80,M.concrete)
    g.box(0,h-.55,0,32.91,1.105,17.67,0xb2aa9a,M.concrete)
    for(const s of sides)for(const t of sides){
      g.box(s*6.18,h+.93,t*4.03,6.04,1.91,6.32,0x3b3c35,M.zinc)
      g.box(s*6.18,h+1.722,t*4.03,6.46,.403,6.76,0x595854,M.zinc)
    }
  },0,.0076)
}
type Eddy={x:number,z:number,w:number,d:number}
function stream(g:Shop,ground:Ground,resin:Resin){
  const r=rng(721011),rocks=g.catalog.items.find(i=>i.sku==='rock')!
  const surface=g.catalog.add('water',[-1988,waterLevel,-115],[1182,2,247],0)
  const weirs:Eddy[]=crossings.filter(p=>!p.high).map(p=>({x:p.x,z:p.z,w:14,d:8}))
  g.use(rocks,()=>{
    for(let i=0;i<144;i++){
      const x=r(-2480,-1469),z=channel(x)+r(-.92,.92)*riverWidth(x)
      const y=ground.surface(x,z)
      const big=r()>.54,w=big?r(4.51,12.86):r(2.09,5.25)
      if(y>waterLevel-.84||ground.low.at(x,z)<18+w||r()<.52*pool(x,z))continue
      const d=w*r(.51,1.06),h=d*r(.71,1.47)
      if(weirs.some(a=>Math.hypot(x-a.x,z-a.z)<.72*(a.w+w)))continue
      g.shape('boulder',x,y+.36,z,w*2.2,h*1.62,d*2.1,tint(0x686254,r(.69,1.23)),M.rock,
        [r(-.2,.2),r(-.71,.53),r(-.17,.23)])
      if(h>2.4)weirs.push({x,z,w,d})
    }
  })
  // The finish is stationary like a layer of sculpted water medium. Carry
  // the whitewater field across the triangles, so individual brush strokes
  // break up at any camera angle. Flow runs toward the short edge (-X).
  g.use(surface,()=>{
    type Vertex={pt:V3,dy:number,c:number,uv:number[]}
    function slice(x:number):Vertex[]{
      const width=riverWidth(x),cz=channel(x)
      const nearby=weirs.filter(p=>p.x-x>=-16&&p.x-x<=48)
      const tangent=(channel(x+3)-channel(x-3))/6
      return Array.from({length:89},(_,i)=>{
        const z=cz+(i-44)*(width+19)/44
        const dy=waterLevel-ground.surface(x,z)
        const tone=pool(x,z)
        const c=tint(mix(0x717f6d,0x294b50,tone),1+.34*fBm(x*2,z*2))
        let froth=0
        for(const p of nearby){
          const dx=p.x-x,dz=z-p.z+dx*tangent*.81
          const a=Math.sqrt((dx/p.w)**2+(dz/p.d)**2)
          const curl=1-smooth(.17,.94,Math.abs(a-1.073))
          const wake=smooth(-1,4,dx)*(1-smooth(p.w,p.w*3+11,dx))
          const fan=Math.abs(dz)-p.d*.74-dx*.35
          froth=Math.max(froth,curl*(.67+.29*smooth(-6,3,dx)),wake*(1-smooth(.43,4.03,Math.abs(fan)))*.8)
        }
        const shallow=1-clamp(tone*.69+.22*dy)
        return {pt:[x,waterLevel,z],dy,c,uv:[clamp(.21+froth*.63+shallow*.48),froth]}
      })
    }
    let a=slice(-2496)
    let area=0
    for(let x=-2496;x< -1300;x+=2){
      const b=slice(x+2)
      if((x+2496)%46===0){
        let z0=Infinity,z1=-Infinity
        for(let t=x;t<=x+46;t+=2){
          z0=Math.min(z0,channel(t)-riverWidth(t)-19)
          z1=Math.max(z1,channel(t)+riverWidth(t)+19)
        }
        resin.include(x,z0,x+46,z1,waterLevel)
      }
      for(let k=0;k<88;k++){
        const v=[a[k],a[k+1],b[k+1],b[k]]
        if(v.every(p=>p.dy< -6.1))continue
        const span=a[k+1].pt[2]-a[k].pt[2]+b[k+1].pt[2]-b[k].pt[2]
        area+=span*v.filter(p=>p.dy>0).length*.25
        g.face(v.map(p=>p.pt),v.map(p=>p.c),M.water,v.map(p=>p.uv))
      }
      a=b
    }
    surface.qty=area*2/1000
  })
}
export function buildRiver(g:Shop,ground:Ground,n:Nursery,resin:Resin) {
  const r=rng(9056)
  const gravel=g.catalog.items.find(i=>i.sku==='gravel')!
  stream(g,ground,resin)
  g.use(gravel,()=>{
    // Coarser stones collect on the head of the bar. Wet edges read
    // darker than the crown, where a few grass seeds have taken root.
    const bars=rng(261188),sedges=new Nursery(g,68314)
    for(let k=0;k<4250;k++){
      const x=bars(-2172,-2030),z=channel(x)+bars(-38,16)
      if(bar(x,z)<.06)continue
      const y=ground.surface(x,z)
      const wet=smooth(-1.31,.96,y-waterLevel)
      const d=bars(.55,2.18)*(x> -2082&&bars()<.116?1.89:1)
      const c=tint(mix(0x695f4e,0xb4ae9b,bars()),(.62+.46*wet)*bars(.77,1.08))
      g.shape('bead',x,y+.037,z,d*bars(1.02,1.49),d*bars(.46,.87),d,c,M.rock,
        [bars(-.46,.43),bars(-.61,1.64),bars(-.36,.4)])
    }
    for(let i=0;i<57;i++){
      const x=bars(-2121,-2071),z=channel(x)+bars(-16,2)
      const y=ground.surface(x,z)
      if(y>waterLevel+1.24&&fBm(11*x,11*z)>.024)
        sedges.tuft(x,y-.05,z,bars(.55,1.38),18,mix(0x797644,0x617332,bars()))
    }
    for(let k=0;k<33063;k++){
      const x=k<5710?r(-2281,-2111):r(-2493,-1460),q=k%2?1:-1
      const z=channel(x)+(k<5710?r(-29,36):q*(riverWidth(x)+r(-18,34)))
      const h=ground.surface(x,z)
      if(k<5710 && bar(x,z)<.11)continue
      if(h>waterLevel+20)continue
      const d=r(.6,2.68)*(r()<.025?2.24:1)
      const c=tint(mix(0x544c3c,0xb7b09f,r()),r(.69,1.08))
      g.shape('bead',x,h+.064,z,d*r(1,1.58),d*r(.53,1.13),d,c,M.rock,[r(-.6,.6),r(0,6.2),r(-.6,.6)])
    }
  })
  scarps(g,ground)
  for(let j=0;j<495;j++){
    const x=r(-2484,-1460),z=channel(x)+(j%2?1:-1)*(riverWidth(x)+r(16,41))
    const y=ground.surface(x,z)
    if(y<waterLevel+.02 || y>waterLevel+20||ground.low.at(x,z)<12)continue
    g.use(gravel,()=>n.tuft(x,y,z,2.67,12,0x849538))
  }
  for(const p of crossings) {
    for(const s of sides)abutment(g,p,s)
    if(!p.high)pier(g,p.x)
  }
  const bx=-2141,bz=channel(bx)+riverWidth(bx)+7.7
  const by=ground.surface(bx,bz)
  let tip!:V3
  person(g,[bx,by,bz],PI,'angler',0x4f6170,undefined,p=>tip=p)
  // A fleck of orange on the fine offcut is the only giveaway that the
  // angler is fishing the little side channel, visible through the reeds.
  const float:V3=[-2143.2,waterLevel,-23.5]
  const dx=tip[0]-float[0],dy=tip[1]-float[1],dz=tip[2]-float[2]
  g.kit('wire',float,[Math.abs(dx)+1,dy,Math.abs(dz)+1],()=>{
    const waist:V3=[dx*.5+.63,dy*.53,dz*.5-.32]
    g.tube([dx,dy,dz],waist,.101,0x868275,M.cable)
    g.tube(waist,[0,.54,0],.101,0x77796b,M.cable)
    g.oval(0,.079,0,.828,.67,.862,0xf3e7d2)
    g.oval(0,.344,0,.773,.707,.747,0xf44b26)
    g.cyl(0,.758,0,.195,.347,0x402a1f)
  },0,Math.hypot(dx,dy,dz)/1000,['小溪的浮標，釣線取自架空線餘料。','A painted float on a length of line from the catenary spool.'])
}
