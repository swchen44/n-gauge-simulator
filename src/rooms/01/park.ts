import { M,Shop,mix,tint } from '../../render/workshop.ts'
import type { Stage } from '../../render/stage.ts'
import {PI,rng,smooth,type V3} from '../../core/geometry.ts'
import {Nursery} from './planting.ts'
import type {Ground} from './terrain.ts'
import {bench,cycle,person} from './life.ts'
import {sides,mincho} from './joinery.ts'
import {historic,pathStart,pathEnd,pathZ,pathY,trailWidth,rest,parkClear} from './parkplan.ts'
import {museum} from './heritage.ts'

function promenade(g:Shop){
  const r=rng(53819)
  let length=0
  const item=g.catalog.add('gravel',[(pathStart+pathEnd)*.5,0,1150],[pathEnd-pathStart,9,124],0,0,
    ['林鐵散步道，從平交道旁的人行道走進林間。','Forest railway walk from the crossing into the trees.'])
  g.use(item,()=>{
    let last:V3[]=[]
    const n=588
    for(let i=0;i<=n;i++){
      const x=pathStart+(pathEnd-pathStart)*i/n,z=pathZ(x),y=pathY(x)
      const slope=(pathZ(x+.11)-pathZ(x-.11))/.22
      const w=trailWidth*.5*Math.hypot(1,slope)
      const row:V3[]=[-w-r(.91,1.89),-w-r(-.33,.42),0,w+r(-.31,.37),w+r(.94,2.26)]
        .map((q,j)=>[x,y+(j===0||j===4?-.98:0),Math.min(z+q,1245.88)])
      if(last.length){
        if(last[2][2]<1245.88)length+=Math.hypot(x-last[2][0],z-last[2][2],y-last[2][1])
        for(let j=0;j<4;j++){
          if(last[j][2]>=1245.88&&last[j+1][2]>=1245.88)continue
          g.face([last[j],last[j+1],row[j+1],row[j]],tint(j===0||j===3?0x96815f:0xb39b7b,r(.979,1.021)),M.walk)
        }
      }
      last=row
      if(z+w>=1244)continue
      for(const side of sides){
        if(r()<.44)continue
        for(let k=0;k<5;k++){
          const q=w+r(-.75,.72),c=tint(0x96815f,r(.64,1.312))
          g.shape('bead',x+r(-1.52,1.48),y-.041-Math.max(0,q-w)*.64,z+q*side,r(.5,1.56),r(.19,.51),r(.6,1.133),c,M.walk,r(0,PI))
        }
      }
    }
  })
  item.qty=length*trailWidth*.6/1000
  for(const [x,w] of [[historic,126],[rest,83]]){
    // Join the compacted clearings just below the crown of the path.
    g.kit('gravel',[x,pathY(x),pathZ(x)+20],[w,.6,28],()=>{
      g.box(0,-.299,0,w,.6,28,0xb19874,M.walk)
      for(const s of sides)for(let j=0;j<9;j++)
        g.shape('bead',w*.5*s,-.175,j*3.39-13.56,r(1.24,3.32),.44,r(2.51,5.14),0x8b7658,M.walk)
    },0,w*28*.6/1000)
  }
}
function restStop(g:Shop){
  const x=rest,z=pathZ(x)+23,y=pathY(x)
  g.at([x,y,z],PI,()=>{
    g.kit('shed',[0,0,0],[43,21,18],()=>{
      g.box(0,.29,0,44,.58,16,0x8c7e6c,M.concrete)
      for(const u of sides)for(const v of sides){
        g.box(18.85*u,8.46,5.71*v,1.46,16.37,1.48,0x5c4429,M.wood)
        g.box(18.85*u,1.81,5.71*v,2.16,2.61,2.13,0x877f73,M.concrete)
        g.beam([18.85*u,11.85,5.71*v],[13.82*u,16.03,5.71*v],.861,0x7f5132,M.wood)
      }
      for(const s of sides){
        g.box(0,15.97,5.72*s,42.78,1,1.224,0x513828,M.wood)
        g.box(0,18.26,5.32*s,47.5,.572,11.821,0x434b43,M.zinc,[s*.423,0,0])
        for(let i=-7;i<=7;i++)g.box(i*3.26,18.642,5.331*s,.25,.317,11.77,0x727061,M.zinc,[s*.423,0,0])
        bench(g,9.18*s,.58,-2.38)
      }
      g.box(0,20.764,0,47.8,.73,1.37,0x3c463d,M.zinc)
      g.sign(0,15.86,6.436,21.13,2.93,'木 曽 路　ひ と や す み',{bg:'#643a23',ink:'#e9d3a3',font:mincho})
      g.box(0,15.48,0,5.42,.69,1.16,0xe4cc87,M.lamp)
    },0,.00213,['路旁的休憩亭，從長凳可以看到月台。','A trailside shelter with a view of the platform.'])
    person(g,[-7.59,.58,-2.62],0,'sit',0xcab897)
    person(g,[11.13,.58,-2.62],0,'read',0x688685)
    cycle(g,[31.52,.007,1.426],.187,0x5a8481)
    cycle(g,[30.21,.007,-5.522],-.03,0x87352a)
    person(g,[32,0,6.79],.17,'phone',0x464d63,['在樹蔭下查下一班電車。','Checking the next local in the shade.'])
  })
}
function lanterns(stage:Stage,g:Shop){
  for(const x of [-870,-619,-425,-215,-51,128,289,449,578,658]){
    const z=pathZ(x)+9.27,y=pathY(x)
    g.kit('shed',[x,y,z],[3.31,16.7,3.31],()=>{
      g.cyl(0,1.76,0,1.47,5.28,0x555345,M.zinc)
      g.cyl(0,8.39,0,.72,12.12,0x323433,M.zinc)
      g.cyl(0,14.71,0,2.492,.485,0x3c3c36,M.steel)
      g.box(0,15.752,0,1.874,1.881,1.874,0xffdd98,M.lamp)
      for(const u of sides)for(const v of sides)g.box(.898*u,15.72,.898*v,.14,1.989,.14,0x3c372f,M.steel)
      g.box(0,16.886,0,2.943,.352,2.93,0x36413c,M.zinc)
      g.box(0,17.19,0,2.146,.35,2.147,0x48483f,M.zinc)
      g.shape('plane',0,15.72,-1.07,28,32,1,0xffae54,M.sprite,PI)
    },0,.000089)
    stage.light([x,y+15.54,z],32)
  }
}
function mapleWalk(g:Shop,n:Nursery,land:Ground) {
  const r=rng(6732)
  // Keep a break in the cedars above the path at the station lookout.
  const crown=(x:number,h:number)=>h*(.753+.247*smooth(44,187,Math.abs(x+166)))
  const turf=g.catalog.items.find(i=>i.sku==='ground')!
  // Interlocking crowns at the edge, lower planting between the walker
  // and the main line. Windows through the trees frame individual scenes.
  const positions:V3[]=[]
  for(let i=0;i<491;i++){
    const x=r(-968,729),z=r(pathZ(x)+14,1226)
    if(!parkClear(x,z,9)||z>1221||z<1142)continue
    const width=r(17.8,38.92)
    if(positions.some(p=>Math.hypot(p[0]-x,p[1]-z)<.54*(width+p[2])))continue
    positions.push([x,z,width])
    const pine=z>1188&&r()<.185
    const h=pine?r(61,84):width*r(1.317,1.694)
    const color=pine?mix(0x203c2a,0x435e39,r()):mix(0x2c5432,0x7e9331,r())
    n.tree(x,land.surface(x,z)-.07,z,pine?crown(x,h):h,pine,true,color,Math.min(1241-z,width+7))
  }
  // A few closely spaced copses with taller trees over a low understory.
  const fill=rng(851883)
  for(const center of [-905,-745,-585,-331,-197,-54,130,255,389,521,637]){
    const broad=1+Math.sin(center*.73)*.13
    for(let k=0;k<9;k++){
      const x=center+fill(-68,68),z=fill(1187,1222)
      if(!parkClear(x,z,8)||positions.some(p=>Math.hypot(x-p[0],z-p[1])<13))continue
      const pine=k<4,h=pine?fill(65,99)*broad:fill(27,54)
      const color=pine?mix(0x213826,0x38583c,fill()):mix(0x365128,0x608c47,fill())
      n.tree(x,land.surface(x,z)-.08,z,pine?crown(x,h):h,pine,true,color,Math.min(1241-z,39.5))
      positions.push([x,z,24])
      for(let j=0;j<6;j++){
        const u=x+fill(-18,18),v=z+fill(-12,8.1)
        if(parkClear(u,v,12))n.bush(u,land.surface(u,v)-.39,v,fill(11,20),fill(9,19),mix(0x334928,0x768039,fill()))
      }
    }
  }
  for(const x of [-929,-869,-717,-659,-517,-316,-225,-131,-99,33,167,246,293,402,602]){
    const z=pathZ(x)-r(16.32,22.39)
    if(z<1114)continue
    n.tree(x,land.surface(x,z)-.08,z,r(23.7,41.66),false,true,mix(0x406135,0x748937,r()),21)
  }
  for(let i=0;i<441;i++){
    const x=r(-983,697),z=r(1111.1,1231.4),y=land.surface(x,z),w=r(4,19.4)
    if(z>1226||!parkClear(x,z,w*.77))continue
    if(z<pathZ(x) && r()<.56)continue
    n.bush(x,y-.18,z,w,w*r(.4,.86))
  }
  g.use(turf,()=>{
    for(let i=0;i<1380;i++){
      const x=r(-988,670),z=pathZ(x)+sides[i%2]*r(8,12.3)
      if(z>1235||!parkClear(x,z,1.21))continue
      n.tuft(x,land.surface(x,z)-.16,z,r(1.03,3.982),14,mix(0x536833,0xb5974b,r()))
    }
  })
}
export function buildPark(stage:Stage,g:Shop,land:Ground){
  promenade(g)
  mapleWalk(g,new Nursery(g,50343),land)
  museum(g)
  restStop(g)
  lanterns(stage,g)
  stage.light([historic-7,pathY(historic)+17,pathZ(historic)+12],52)
  stage.light([rest,pathY(rest)+15.2,pathZ(rest)+22],32)
  for(const [x,d,s] of [[-761,2,1],[-755,-.9,1],[-182,1.51,-1],[41,-3.15,1],[324,.39,-1],[328,3.72,-1]]){
    person(g,[x,pathY(x),pathZ(x)+d],s*PI/2,'walk')
  }
  person(g,[-91,pathY(-91),pathZ(-91)-4.09],2.845,'camera')
}
