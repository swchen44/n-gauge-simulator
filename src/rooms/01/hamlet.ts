import {Shop,M,tint} from '../../render/workshop.ts'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {house} from './homes.ts'
import {car,cycle,person} from './life.ts'
import {fence,sides} from './joinery.ts'
import {Nursery} from './planting.ts'
import {elevation} from './tracks.ts'
import {utilityPole} from './street.ts'
import {produce} from './produce.ts'
const deck=elevation-7.3
const face=0x959485
const stallX=-91,stallZ=-695
export function village(g:Shop){
  const n=new Nursery(g,1381),r=rng(710)
  let asphalt=0,concrete=0
  const paving=g.kit('road',[-140,deck,-596],[500,1.25,259],()=>{
    const strip=(x:number,z:number,w:number,d:number,h:number,mat:number=M.asphalt)=>{
      g.box(x+140,h-.324,z+596,w,.648,d,mat===M.asphalt?0x827e71:mat===M.walk?0xbbac94:0x989588,mat)
      if(mat===M.asphalt)asphalt+=w*d
      else if(mat!==M.walk)concrete+=w*d
    }
    for(const x of [-377,107])strip(x,-596,20,258,.539)
    strip(-135,-660,466,18,.587)
    strip(-135,-555,466,17,.582)
    strip(stallX,stallZ-1.7,63.6,55.9,.517,M.walk)
    strip(-195,-610,22,83,.497)
    strip(-92,-605,20,88,.494)
    for(const x of [-195,-92])strip(x,-568,20,12,.519)
  },0,0)
  const lots=[[-336,-606],[-244,-599],[-139,-612],[-44,-603],[57,-597],[-243,-511],[-12,-510]]
  for(const [i,[x,z]] of lots.entries()){
    const yaw=PI+r(-.098,.104)
    house(g,x,deck,z,i<5?Math.round(x+802):Math.round(x*2+734),yaw,true)
    const roadside=i<5?-650.91:-546.57
    const end=z-20.17,gate=x+9.2*Math.cos(yaw)-21.73*Math.sin(yaw)
    const front=Math.max(end-6.44,roadside+3.57)
    const patch=i%2===0?0x538639:0x6b782d
    g.use(paving,()=>{
      g.box(gate,.249+deck,(roadside+end)/2,9.62,.604,end-roadside+.1,0xaea594,M.concrete)
      concrete+=9.62*(end-roadside+.1)
      for(const s of sides){
        const edge=x+s*32.41,w=Math.abs(edge-gate)-6.11
        g.box(edge-s*w*.5,deck+.23,front,w,.554,1.65,0x908c7d,M.concrete)
        g.box(gate+s*6.55,deck+2.89,front,1.71,5.84,1.7,face,M.concrete)
        if(s===1){
          g.box(gate+6.55,deck+5.03,front-1.32,2.18,1.78,1.4,i%2===0?0x9c4131:0x5e605b,M.zinc)
          g.box(gate+6.55,deck+5.193,front-2.07,1.54,.23,.18,0x2b2b27)
        }
        if(i%2===0&&s<0)fence(g,edge-s*w*.5,deck+.26,front,w,4.58,0x88867c)
        else for(let k=0;k<w-1;k+=4.35){
          n.bush(edge-s*(k+1.76),deck+.04,front,6.51,r(3.41,5.67),tint(patch,r(.94,1.17)))
        }
        concrete+=w*4.7+11
      }
    })
    // Planted edges stop short of the road surface and the entrance steps.
    if(front<z-27.5)n.garden(x+9.36,deck,z-24.9,14.31,3.61,i%3===2,i%3)
    for(let j=0;j<5;j++)n.bush(x+30.45,deck,z-14.34+j*7.36,r(7.13,9.57),r(5.2,9.47))
    if(i!==6)n.tree(x+29.605,deck,z+21.66,r(27,49),false,true,undefined,14.36)
  }
  // Kitchen gardens beside the rear lane. Leave the soil visible between rows.
  for(const x of [-327,-141,58]){
    g.use(paving,()=>{
      g.box(x,deck+.164,-511,47,.661,52,0x62503b,M.soil)
      for(let i=0;i<9;i++){
        const u=x+(i-4)*4.71
        g.box(u,deck+.597,-511,3.44,.636,49,0x7b5c3e,M.soil)
        for(let j=0;j<4;j++)g.shape('crops',u,deck+.783,-529+j*12,4.62,r(2.11,4.31),11.94,
          tint(i<4?0x6f8944:0x537036,r(.81,1.15)),M.crop,PI*(i%2))
      }
    })
    n.bush(x-15,deck,-477,10,8)
    n.bush(x-7,deck,-477,13,9)
    n.tree(x+9,deck,-474,47,false,false)
  }
  paving.qty=asphalt*1.07/1e6
  paving.materials=[{sku:'shed',qty:concrete*1.06/1e6},{sku:'fields',qty:3*47*52*60/1e6},
    {sku:'gravel',qty:63.6*55.9*.6/1000}]
  car(g,[-92,deck+.512,-620],-PI*.5,0xa0aaa7)
  cycle(g,[-306,deck,-637],.173,0xb06c31)
  person(g,[-113,deck+.586,-663],-.94,'walk',0x9e4536)
  person(g,[-328,deck+.588,-657],1.48,'walk')
  person(g,[-195,deck+.588,-550],-.5,'camera')
  for(const x of [-360,-320,-203,-180,2,37,61,86]){
    n.tree(x,deck,r(-710,-686),r(24.7,45),false,true)
    for(let i=0;i<4;i++)n.bush(x+r(-10,9),deck,r(-699,-674),r(7,13),r(4,11))
  }
  for(const x of [-334,-291,-221,-194,-148,-28,48,87]){
    n.bush(x,deck,r(-720,-715),r(12,20),r(6.13,10.66))
  }
  for(const x of [-298,-217,-34,35]){
    n.garden(x,deck,-708.16,26,5.87,false,x%3===0?1:0)
  }
  produce(g,n,stallX,stallZ)
}
export function farmWires(g:Shop){
  let prev:V3|undefined
  for(const x of [-1161,-911,-675,-431,-258,-46,131,343,629,875,1066]){
    const p:V3=[x,deck,-721.7]
    utilityPole(g,p,prev,false);prev=p
  }
}
