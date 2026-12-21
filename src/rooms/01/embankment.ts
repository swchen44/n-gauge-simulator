import {rng,smooth} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {Nursery} from './planting.ts'
import {far,elevation} from './tracks.ts'

const first=-344,modules=10,width=152,last=first+modules*width
const toe=far-28.6,crown=far-24.12,run=crown-toe
const railbed=-7.3
export const shelf=[far-24,far-22.4,far-20.5]
export function terrace(x:number,z:number,y:number){
  if(z<far-100||z>far-14||x< -1520||x>1680)return y
  const cut=smooth(first-97,first+8,x)*(1-smooth(last-8,last+99,x))
  const batter=smooth(far-75,far-22,z)
  const mix=smooth(-1520,-1360,x)*(1-smooth(1490,1680,x))*smooth(far-100,far-82,z)*(1-smooth(far-20,far-14,z))
  return y+(railbed+elevation*(batter*(1-cut)+smooth(shelf[0],shelf[1],z)*cut)-y)*mix
}

// The high line runs within 51 mm in plan of the field siding. Each
// concrete facing laps the foam core. The track itself has a separate deck.
export function retainingWall(g:Shop){
  const r=rng(8075),n=new Nursery(g,103)
  const h=Math.hypot(elevation,run)
  for(let j=0;j<modules;j++){
    const x=first+(j+.5)*width
    const col=tint(j===3||j===4?0x918b7e:0x86857b,r(.96,1.04))
    g.kit('masonry',[x,railbed,toe],[width,elevation+1,8.6],()=>{
      // A dark layer sits in the shadow lines between the formwork panels.
      g.at([0,0,0],[Math.atan2(run,elevation),0,0],()=>{
        g.box(0,h/2,3.23,width,h,5.65,0x544f43,M.concrete)
        const w=width/10,dy=h/6
        for(let i=0;i<10;i++)for(let k=0;k<6;k++){
          const u=(i+.5)*w-width/2,v=(k+.5)*dy
          const shade=(k===0?.83:k===5?.961:1)*r(.965,1.03)
          g.box(u,v,.26,w-.124,dy-.133,.574,tint(col,shade),M.shoring)
        }
        for(const u of [-75.21,.03])g.box(u,h*.5,-.68,1.39,h,1.8,0x807e72,M.shoring)
        g.box(0,h*.5,-.36,width,1.07,1.18,tint(col,.85),M.concrete)
      })
      g.box(0,.47,1.061,width,1.97,4.73,0x686660,M.concrete)
      g.box(0,.934,-1.813,width,1.28,.83,0xa39e8f,M.concrete)
      g.box(0,.922,-1.07,width,.36,.783,0x444333,M.soil)
      g.box(0,elevation+.13,run+1.594,width-.19,1.59,6.72,0xa3a291,M.concrete)
    },0,width*(h+6.72+4.73+3)*1.08/1e6)
    // A galvanized rail, along the maintenance ledge behind the masts.
    g.kit('shed',[x,railbed+elevation+.91,crown-.519],[width,7.04,.745],()=>{
      for(let i=0;i<=10;i++){
        if(j&&i===0)continue
        const u=width*i/10-width/2
        g.box(u,3.492,0,.479,7.05,.527,0x686860,M.zinc)
        g.box(u,.62,0,.833,1.27,.85,0x494945,M.steel)
      }
      for(const v of [3.36,6.826])g.box(0,v,-.26,width,.43,.36,0x77776d,M.zinc)
    },0,(width*2*.44+7.05*.53*10.1)*1.15/1e6)
    // Irregular strands take root in the upper joint or spread up the toe.
    for(let i=0;i<(j===3?1:j%3?3:5);i++){
      const up=i===1,u=r(-65,65),len=r(3.84,30),w=r(3.4,9.2)
      const a=up?0:elevation
      g.kit('foliage',[x+u,railbed+a,toe+a*run/elevation-1.18],[w*2,len,5.7],()=>{
        const spread=w*1.993
        if(!up){
          for(let k=-5;k<=5;k++){
            const rise=Math.cos(k*.318)*1.42
            g.shape('wadding',k*spread*.194,.672+rise*.36,.713,spread*.41,2.67+rise,3.852,
              tint(0x4e6729,r(.82,1.35)),M.leaf,[.17,-.19,.31*k])
          }
        }
        let offset=0
        for(let s=0;s<len;s+=1.41){
          offset+=r(-1.51,1.46)
          const y=up?s:-s,b=w*(1-.72*s/len)
          const c=tint(up?0x566226:0x415927,r(.84,1.32))
          g.shape('wadding',offset,y,y*run/elevation+.45,b,3.7,3.294,c,M.leaf,[r(-.3,.3),r(-.19,.19),r(-.6,.6)])
          if(r()>.46)n.cluster(offset+r(-.57,.57)*b,y,y*run/elevation+.12,b*.57,r(2.61,5.15),tint(c,1.22))
        }
      },0,(w*len*3.7+(up?0:w*4*3.85*3.1))*.00029)
    }
    if(j!==1&&j!==9)for(let k=0;k<3;k++){
      const u=r(-71,69)
      if(Math.min(...[-166,93,351,610,868].map(p=>Math.abs(x+u-p)))<9)continue
      n.bush(x+u,railbed,toe-4.64,r(4.8,8.7),r(3.21,8.75),0x586825)
    }
  }
}
