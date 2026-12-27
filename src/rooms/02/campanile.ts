import {PI,rng,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {sides,brass,bronze,dark,iron,walnut,bell} from './craft.ts'

// The clock tower's open octagon has pairs of knee braces. The two
// transverse beams carry the axle sockets so the bell hangs clear.
export function loft(g:Shop,d:number){
  const H=d*.63,r=d*.4425,c=r*Math.cos(PI/8),s=r*Math.sin(PI/8)
  const D=d*.423,Y=H*.53,J=Y+D*.57
  g.shadow(0,.04,0,d,d,.55)
  g.cyl(0,H+.72,0,d+.91,1.41,walnut,M.wood)
  g.cyl(0,H+1.54,0,d+3,.91,0x4a5646,M.copper)
  for(let j=0;j<8;j++){
    const a=j*PI/4+PI/8
    g.at([Math.sin(a)*r,0,Math.cos(a)*r],-a,()=>{
      g.box(0,H/2,0,2.21,H,2.21,walnut,M.wood)
      g.shadow(0,.012,0,6.72,6.72,.73)
      for(const t of sides){
        g.beam([.41*t,H-5.15,.104],[3.24*t,H-.86,-1.18],.76,0x4b2b1a,M.wood)
        for(const h of [2.58,H-5.02])g.cyl(.57*t,h,1.147,.34,.21,brass,M.steel,[PI/2,0,0])
      }
      g.box(0,.69,0,2.73,1.56,2.73,bronze,M.steel)
      g.box(0,1.44,0,2.86,.32,2.87,brass,M.zinc)
      for(const b of [2.58,H-5.02])g.box(0,b,0,2.37,.68,2.36,iron,M.steel)
      g.box(0,H-1.38,0,2.89,.52,2.87,0x875533,M.wood)
    })
    g.at([0,0,0],-j*PI/4,()=>{
      g.box(0,H-.514,c,2*s+2.16,1.08,2.53,dark,M.wood)
      g.box(0,H-.148,c+1.18,2*s+2.45,.24,.52,bronze,M.steel)
      g.box(0,.41,c,2*s-.72,.95,1.29,walnut,M.wood)
    })
  }
  bell(g,0,Y,0,D)
  g.tube([-c-1.47,J,0],[c+1.47,J,0],.768,iron,M.steel)
  g.cyl(0,Y+D*.458,0,D*.265,.77,bronze,M.zinc)
  for(const t of sides){
    g.box(c*t,J-1.25,0,1.66,1.21,s*2,walnut,M.wood)
    g.cyl((c+.48)*t,J,0,1.69,2.19,bronze,M.steel,[0,0,PI/2])
    g.cyl((c+1.54)*t,J,0,.865,.29,brass,M.steel,[0,0,PI/2])
    g.box(D*.292*t,J,0,.53,D*.205,D*.249,0x493a25,M.steel)
    for(const u of sides)g.cyl(D*.292*t,J,D*.133*u,.371,.29,brass,M.zinc,[PI/2,0,0])
  }
  // A bell lever and a hemp pull descending through a ferrule in the floor.
  const x=.293*d,z=.27*d
  g.beam([x,J,-2.32],[x,J-2,z],.687,walnut,M.wood,.887)
  g.cyl(x,J-1.91,z,1.07,1.02,bronze,M.steel,[0,0,PI/2])
  g.tube([x,J-1.94,z],[x-.62,-.26,z-.83],.284,0xae8353,M.timberWall)
  g.cyl(x-.62,.077,z-.83,1.07,.289,0x5a4e3c,M.zinc)
}

// Deep vertical embrasures. The outer wall stops on either side of
// each slit. A smaller dark drum sits at the back of the opening.
export function parapet(g:Shop,h:number,r:number){
  const sand=0xb09e82,stone=0x90806a,ash=0xc3ad8b
  const high=h-14,rim=h-5.74
  g.shape('turning',0,h/2-2.03,0,r*2-2.59,h+5,r*2-2.59,0x271f16,M.dark)
  const belt=(y:number,v:number,radius:number,color:number,m:number=M.concrete)=>{
    g.shape('turning',0,y,0,radius*2,v,radius*2,color,m)
  }
  belt((high-7)/2,high+1,r,sand,M.ashlar)
  belt((high+3+rim)/2,rim-high-3,r,sand,M.ashlar)
  belt(1,6,r+1.16,stone)
  belt(rim+.01,1.18,r+.32,ash)
  belt(h-2.814,4.832,r+1.04,0xab987b,M.ashlar)
  belt(h-.245,1.47,r+1.29,stone)
  const rand=rng(4829)
  for(let j=0;j<8;j++)g.at([0,0,0],j*PI/4,()=>{
    g.at([0,high,0],0,()=>{
      const half=.73,z=Math.sqrt(r*r-half*half)
      const next=Math.asin(half/r)
      for(const t of sides){
        const p=(i:number,y:number):V3=>{
          const a=next+(PI/8-next)*i*.5
          return [Math.sin(a)*r*t,y,Math.cos(a)*r]
        }
        for(let i=0;i<2;i++){
          g.face([p(i,3.01),p(i,-3.01),p(i+1,-3.01),p(i+1,3.01)],sand,M.ashlar)
        }
        g.box(.676*t,0,r-.69,.257,6.19,1.84,0x877660,M.concrete)
        for(let k=0;k<3;k++)g.box(.951*t,2.06*k-2.06,z-.23,.525,2.03,.919,
          tint(ash,rand(.84,.997)),M.concrete)
      }
      g.box(0,-3.1,r-.61,2.63,.713,2.33,ash,M.concrete)
      g.box(0,3,r-.67,2.77,.582,2.19,ash,M.concrete)
      g.box(0,.35,z-.72,1.46,.412,.25,iron,M.steel)
    })
    if(h>40){
      const a=28.97
      g.box(0,a,r+.047,2.27,4.17,.254,0x735338,M.window)
      for(const t of sides)g.box(t*1.38,a,r-.14,.69,4.93,1.43,ash,M.concrete)
      for(const t of [-1,0,1])g.box(t*.742,a,r+.349,.143,4.12,.17,iron,M.steel)
      for(const t of sides)g.box(0,a+t*2.13,r-.24,3.59,.741,1.85,0xb49b7d,M.concrete)
    }
    for(const s of sides){
      g.at([0,0,0],s*PI/16,()=>{
        g.box(0,rim+.21,r+.14,1.19,1.27,.971,stone,M.concrete)
        g.box(0,rim+1,r+.45,1.57,.694,1.33,ash,M.concrete)
        g.box(0,h-.067,r+.74,.751,1.16,2.78,dark,M.wood)
      })
    }
  })
}

// Three narrow, metal-clad roof vents on each face.
export function vents(g:Shop){
  for(const t of sides)g.at([0,0,0],t<0?PI:0,()=>{
    for(const x of [-18.69,0,18.69])g.at([x,56.73,12.73],0,()=>{
      g.box(0,-1.48,-3.55,4.57,4.17,7.33,dark,M.timberWall)
      for(let j=0;j<5;j++)g.box(0,-.18-.713*j,.246,3.53,.46,.62,0x77634d,M.wood,[.468,0,0])
      g.face([[-2.31,.56,.133],[2.31,.56,.133],[0,2.4,.133]],0x906445,M.timberWall)
      for(const s of sides){
        g.box(s*1.32,1.43,-2.73,3.57,.42,6.86,0x51635b,M.copper,[0,0,-s*.621])
        g.box(s*1.32,1.33,.555,3.67,.546,.55,walnut,M.wood,[0,0,-s*.621])
        g.box(s*1.967,-1.37,.17,.374,4.12,.48,0xb38a58,M.wood)
      }
      g.tube([0,2.438,-6.14],[0,2.438,.935],.42,bronze,M.zinc)
    })
  })
}
