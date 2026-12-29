import type {Group} from 'three'
import {PI,rng} from '../../core/geometry.ts'
import {sample,type Train,type Car} from '../../core/operation.ts'
import type {Vehicle} from '../../core/types.ts'
import {M,type Shop,tint} from '../../render/workshop.ts'
import {wheel} from '../01/steam.ts'
import type {MakeGroup} from '../01/rolling.ts'
import {signs,sideOn,lens,black,seal,aluminium,brass,along,across,faceOn,type Fittings} from '../01/machine.ts'
import {roof} from '../03/saloon.ts'
import {buffers,meter,wheel as throttle} from '../04/fittings.ts'

const red=0xad3026,iron=0x554d40,soot=0x29282a,gold=0xd3a45a
function motion(v:Vehicle,group:MakeGroup,body:Group){
  const {radius:r,centers:xs}=v.drivers!,pivot=xs[1],throwR=r*.396,L=xs.length===3?17.26:16.27
  const length=xs[xs.length-1]-xs[0],mid=xs[0]+length*.5-pivot
  const axles=xs.map(x=>({x,pair:group(g=>wheel(g,r,true),body)}))
  const front=(xs.length===2?[21.9,32.3]:[]).map(x=>({x,pair:group(g=>wheel(g,2.96,true))}))
  const bars=signs.map(s=>{
    const bar=group(g=>{
      g.box(mid,0,6.72*s,length,.957,.46,0xb0a88d,M.steel)
      g.box(mid,0,6.988*s,length,.414,.118,red,M.satin)
      for(const u of xs){
        g.cyl(u-pivot,0,6.79*s,1.935,1.17,iron,M.steel,across)
        g.cyl(u-pivot,0,7.515*s,1.28,.45,aluminium,M.steel,across)
        g.cyl(u-pivot,0,7.83*s,.64,.243,brass,M.steel,across)
      }
    },body)
    const rod=group(g=>{
      g.box(L/2,0,7.882*s,L,.896,.56,0xb8af99,M.steel)
      g.box(L/2,0,8.197*s,L-1.91,.32,.106,0x954036,M.satin)
      for(const x of [0,L])g.cyl(x,0,8.023*s,1.51,.778,aluminium,M.steel,across)
    },body)
    const slide=group(g=>{
      g.box(.22,0,7.899*s,1.904,1.58,1.011,iron,M.zinc)
      g.cyl(4.41,0,7.912*s,.534,8.321,aluminium,M.steel,along)
    },body)
    return {bar,rod,slide,s}
  })
  return (mm:number,c:Car,t:Train)=>{
    const phase=-mm/r
    for(const {x,pair} of front){
      const p=sample(t,c.s+t.orientation*x)
      pair.position.set(p.x,p.y+2.96,p.z)
      pair.rotation.set(0,-p.a,-mm/2.96*t.orientation,'YXZ')
    }
    for(const {x,pair} of axles){
      const p=sample(t,c.s+t.orientation*x),a=c.pose.a
      pair.position.set(x,r,(p.z-c.pose.z)*Math.cos(a)-(p.x-c.pose.x)*Math.sin(a))
      pair.rotation.z=phase
    }
    const z=axles[1].pair.position.z*.872
    for(const {bar,rod,slide,s} of bars){
      // Quartered cranks drive a constant-length connecting rod. The piston
      // slides on a straight guide rather than following the crank in a circle.
      const a=phase+(s<0?PI/2:0),x=pivot+Math.cos(a)*throwR,dy=Math.sin(a)*throwR
      bar.position.set(x,r+dy,z)
      rod.position.set(x,r+dy,z)
      rod.rotation.z=Math.asin(-dy/L)
      slide.position.set(x+Math.sqrt(L*L-dy*dy),r,z)
    }
  }
}
export function drive(shell:string,group:MakeGroup,body:Group,v:Vehicle){
  if(v.drivers)return motion(v,group,body)
  if(shell!=='wrenCoal')return
  const wheels=[-13,0,13].map(x=>({x,pair:group(g=>wheel(g,3.34,false))}))
  return (mm:number,c:Car,t:Train)=>{
    for(const {x,pair} of wheels){
      const p=sample(t,c.s+t.orientation*x)
      pair.position.set(p.x,p.y+3.34,p.z)
      pair.rotation.set(0,-p.a,-mm/3.34*t.orientation,'YXZ')
    }
  }
}

// A coal space recessed between the raised water tank sides.
export function coal(g:Shop,c:number){
  const r=rng(7745)
  g.box(0,6.33,0,39,2.24,17.94,black,M.zinc)
  g.box(0,11.53,0,37.59,8.62,16.36,c,M.lacquer)
  g.box(-11,16.03,0,14,1.53,15.8,soot,M.zinc)
  g.cyl(-12,17.22,0,5.98,1.01,iron,M.steel)
  for(const s of signs){
    g.box(0,12.72,8.13*s,37.75,10.76,.58,c,M.lacquer)
    g.box(0,18.2,8.17*s,38.4,.51,.73,black,M.steel)
    for(const y of [8.49,16.95])g.box(0,y,8.475*s,36.46,.154,.113,gold,M.steel)
    for(const x of [-17.97,17.97])g.box(x,12.71,s*8.475,.182,8.55,.118,gold,M.steel)
    for(let j=0;j<27;j++)g.cyl(j*1.366-17.77,7.73,s*8.47,.26,.21,brass,M.steel,across)
    for(const x of [-13,0,13]){
      g.box(x,5.19,s*6.423,1.885,3.77,1.09,soot,M.zinc)
      g.box(x,3.42,s*6.813,2.27,1.92,1.36,seal,M.steel)
      for(let k=0;k<3;k++)g.box(x,5.06+k*.35,s*7.27,7.2-k,.28,.56,iron,M.steel)
    }
    g.sign(0,12.56,8.52*s,24.6,4.64,'B   ✦   R',{ink:'#f3d492',font:'Georgia',transfer:true},sideOn(s))
    g.at([0,0,0],sideOn(s),()=>{
      buffers(g,19.33,true)
      g.box(18.78,12.91,0,.44,10.46,16.72,c,M.lacquer)
      for(const t of signs){
        g.box(17.23,4.27,t*8.69,3.81,.31,1.42,seal,M.steel)
        g.box(17.23,2.9,t*8.69,3.81,.31,1.42,seal,M.steel)
        g.cyl(18,8.87,t*8.24,.24,13.03,brass,M.steel)
      }
    })
  }
  for(let i=0;i<223;i++){
    const x=r(-6,17.45),z=r(-7.42,7.42),y=17.13+Math.max(0,2.61-.16*Math.abs(x-6)-.21*Math.abs(z))
    g.shape('bead',x,y+r(-.63,.39),z,r(1.46,2.9),r(1.31,2.4),r(1.2,2.79),tint(0x272629,r(.7,1.62)),M.satin,[r(0,5),r(0,5),r(0,5)])
  }
}
function cab(g:Shop,v:Vehicle,paint:number,plate:string){
  const left=2.86-v.length/2,right=left+13.47,x=left+6.74
  g.box(x,10.38,0,13.46,1.03,18.83,0x6c4425,M.wood)
  g.box(left+.9,12.36,0,1.7,4.11,18.24,paint,M.lacquer)
  g.box(right,14.01,0,.64,7.83,18.77,paint,M.satin)
  g.box(right,20.16,0,.64,5.22,7.91,paint,M.satin)
  g.box(right,23.1,0,.64,1.17,18.83,paint,M.satin)
  for(const k of signs){
    const z=k*9.28
    g.box(x,13.51,z,13.5,7.4,.68,paint,M.lacquer)
    for(const u of [left+.27,right-.31]){
      g.box(u,20.06,z,.6,6.44,.68,paint,M.steel)
      g.cyl(u,13.75,k*9.59,.243,7,brass,M.steel)
      g.box(right,20.08,k*(u===left+.27?4.08:9.21),.57,5.45,.43,brass,M.steel)
    }
    g.box(x,23.19,z,13.53,1.19,.77,paint,M.satin)
    for(const y of [11.57,16.57,22.94])g.box(x,y,k*9.69,13.46,.18,.11,gold,M.steel)
    g.box(right,20.16,k*6.65,.16,5.19,5.32,0xb6d8d4,M.windshield)
    g.box(right-.4,17.52,k*6.71,.63,.41,5.57,brass,M.steel)
    g.box(x,19.91,k*9.26,12.61,5.58,.16,0x92b6b3,M.glass)
    g.box(x,14.2,k*9.68,8.19,3.7,.18,brass,M.steel)
    g.sign(x,14.22,k*9.805,7.7,3.43,'Nº '+plate,{font:'Georgia',bg:'#5c2219',ink:'#ffe7a4',border:'#ffcf77'},sideOn(k))
    for(const h of [3.2,5.37,7.53])g.box(x-3,h,8.57*k,4.25,.53,1.97,iron,M.zinc)
    for(const t of signs)g.box(x-3+t*1.89,6.67,8.3*k,.44,7.1,.63,black,M.satin)
  }
  roof(g,left-1.04,right+1.31,9.96,23.76,2.23,0x393c3c,true)
  g.box(x,26,0,5.63,.39,6.9,seal,M.zinc)
  // Backhead, fire door, whistle pull, regulator and two pressure gauges.
  g.cyl(right-.66,15.25,0,8.43,1.83,soot,M.zinc,along)
  g.cyl(right-1.74,13.39,0,3.91,.71,black,M.zinc,along)
  g.cyl(right-2.11,13.39,0,2.94,.11,0xf27828,M.lamp,along)
  for(let j=-2;j<=2;j++)g.box(right-2.23,13.39,.48*j,.18,3,.19,seal,M.zinc)
  for(const s of signs){
    meter(g,right-1.81,17.49,1.38*s,1.01,s*.92)
    g.tube([right-1.64,11,3.6*s],[right-1.64,17.52,3.6*s],.26,brass,M.steel)
    throttle(g,right-1.89,15.23,3.46*s,.69)
    g.box(x+3.89,13.16,s*7.8,2.05,4.83,1.57,seal,M.zinc)
    g.cyl(x+3.8,16.13,s*7.81,.211,2.24,brass,M.steel)
    g.oval(x+3.8,17.29,s*7.81,.67,.65,.66,red,M.lacquer)
  }
  g.tube([right-2,15.88,0],[right-2.5,16.38,-2.71],.25,brass,M.steel)
  g.cyl(right+1.19,24,3.82,.69,4.61,brass,M.steel)
  g.cyl(right+1.19,26.21,3.82,1.01,1.3,brass,M.steel)
}

export function engine(g:Shop,v:Vehicle,c:number,bank:Fittings['front']){
  const tank=v.shell==='yard06',end=v.length*.5-2.72,stack=tank?17.4:24.55
  const boiler=tank?15.2:16.61,front=stack+5.25,back=16.2-v.length*.5
  const length=front-back,mid=(back+front)*.5
  g.box(0,8.64,0,2*end,4.58,7.65,0x833426,M.zinc)
  g.box(0,10.43,0,2*end,1.03,16.87,soot,M.satin)
  g.box(end-6.25,6.24,0,12.4,2.56,7.66,black,M.zinc)
  for(const s of signs)g.at([0,0,0],sideOn(s),()=>{
    buffers(g,end)
    g.box(end-.5,6.42,0,1.15,3.61,17.86,red,M.lacquer)
    g.box(end-2,8.27,0,4,1.15,17.91,soot,M.steel)
  })
  cab(g,v,c,v.code)
  g.shape('turning',mid,boiler,0,11.29,length,11.29,c,M.lacquer,along)
  for(let i=1;i<6;i++){
    const x=back+i*(length-8.92)/5
    g.cyl(x,boiler,0,11.51,.53,black,M.zinc,along)
    g.cyl(x,boiler,0,11.55,.167,gold,M.steel,along)
  }
  g.shape('turning',front-5,boiler,0,11.87,10,11.87,soot,M.satin,along)
  g.cyl(front-10,boiler,0,11.96,.39,gold,M.steel,along)
  g.shape('turning',front+.11,boiler,0,12.12,.43,12.12,iron,M.zinc,along)
  g.oval(front+.296,boiler,0,1.36,11.32,11.32,black,M.satin)
  for(let i=0;i<16;i++){
    const a=2*PI*i/16
    g.cyl(front+.485,boiler+5.44*Math.cos(a),5.44*Math.sin(a),.36,.351,0x9f9478,M.steel,along)
  }
  throttle(g,front+1.1,boiler-.26,0,1.44,false,true)
  g.tube([front+1.39,boiler-.35,0],[front+1.42,boiler-2.5,-1.16],.22,aluminium,M.steel)
  g.sign(front+1,boiler+2.73,0,4.89,1.74,v.code,{font:'Georgia',ink:'#fff1ca',bg:'#161716'},faceOn)
  g.cyl(stack,boiler+7.54,0,3.77,6.93,black,M.satin)
  for(const [y,d,h,p] of [[5.6,5.33,.99,soot],[6.2,4.82,.43,iron],[10.33,4.29,.82,0x9b592e],[10.93,4.67,.54,brass],[11.23,3.57,.16,0x141315]])
    g.cyl(stack,boiler+y,0,d,h,p,M.steel)
  for(const x of tank?[-6,7]:[-11,4.82,14.31]){
    const color=x<0?brass:c
    g.cyl(x,boiler+5.32,0,5.91,.89,color,M.lacquer)
    g.cyl(x,boiler+6.69,0,4.61,3.05,color,M.lacquer)
    g.oval(x,boiler+8.19,0,4.62,2.33,4.62,color,M.lacquer)
    g.cyl(x,boiler+9.33,0,1.21,.32,gold,M.steel)
  }
  for(const s of signs){
    const z=7.74*s
    g.tube([back,boiler+1.92,s*6.19],[front-.34,boiler+1.92,s*6.19],.206,brass,M.steel)
    for(let i=0;i<9;i++)g.cyl(back+1+i*(length-2)/8,boiler+1.92,s*5.84,.25,1,brass,M.steel,across)
    g.box(mid,10.52,s*8.37,length,.23,.23,gold,M.steel)
    if(tank){
      g.box(0,14.47,z,29.4,7.35,3.45,c,M.lacquer)
      g.cyl(8,18.31,z,3.16,.62,black,M.steel)
      for(const y of [11.43,17.37])g.box(0,y,s*9.51,28.26,.13,.14,gold,M.steel)
      g.sign(0,14.26,s*9.51,13,2.3,'F I N C H',{font:'Georgia',ink:'#f4dc9a',transfer:true},sideOn(s))
    }else{
      for(const x of v.drivers!.centers){
        g.cyl(x,10.74,s*6.67,6.61,3.69,c,M.lacquer,across)
        g.cyl(x,10.78,s*8.54,6.57,.19,gold,M.steel,across)
        g.cyl(x,10.8,s*8.69,5.96,.17,c,M.satin,across)
      }
      g.sign(9,13.47,6.27*s,13.11,2.13,v.code==='05'?'TIDEMERE':'MERIDIAN',
        {font:'Georgia',ink:'#fee6a2',bg:'#5b201a',border:'#dba958'},sideOn(s))
    }
    const cylinder=tank?23.16:20.82
    g.cyl(cylinder,v.drivers!.radius,z,4.61,6.65,black,M.zinc,along)
    for(const k of signs)g.cyl(cylinder+3.28*k,v.drivers!.radius,z,4.82,.38,brass,M.steel,along)
    g.box(end-1.11,10.42,5.28*s,1.52,3.67,2.29,creamLamp,M.lacquer)
    g.cyl(end-1.17,12.56,5.28*s,1.31,.76,black,M.steel)
    lens(g,bank,end-.25,10.48,5.28*s,1.97)
    if(!tank)for(const x of [21.9,32.3]){
      g.box(x,4.62,6.57*s,2.87,2.93,1.17,iron,M.steel)
      g.cyl(x,3.07,6.66*s,1.58,1.2,brass,M.steel,across)
    }
  }
  if(!tank)g.sign(front+1,boiler+6.03,0,9.44,1.96,v.code==='05'?'★ STAR ★':'★ MAIL ★',
    {font:'Georgia',ink:'#ffedb9',bg:'#164034',border:'#e3ae5e'},faceOn)
}
const creamLamp=0xeedbbb
