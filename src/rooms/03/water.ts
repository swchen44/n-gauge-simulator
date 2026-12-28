import {M,mix,tint,type Shop} from '../../render/workshop.ts'
import {rng,type V3} from '../../core/geometry.ts'
import {type Land,riverX,brookZ} from './land.ts'
import {stationPose} from './tracks.ts'
import {fern} from './foliage.ts'

export function water(g:Shop,land:Land){
  const r=rng(80171)
  for(const high of [false,true]){
    const h=high?stationPose('shenmu').y-19.25:-45.3
    const lo=high?1082:550,hi=high?1923:999.94
    const plots=high?6:5,n=high?24:22,m=high?9:21,w=high?25:92
    const pt=(s:number,d:number):V3=>high?[s,h,brookZ(s)+d]:[riverX(s)+d,h,s]
    const gap=(hi-lo)/plots
    for(let i=0;i<plots;i++){
      const middle=lo+(i+.5)*gap,centre=pt(middle,0)
      const area=gap*w*1.57
      const patch=g.catalog.add('water',centre,[high?gap:2*w,2,high?2*w:gap],area*.00216)
      const gravel=g.catalog.add('gravel',[centre[0],h-3.83,centre[2]],patch.size,area*.00119)
      g.use(patch,()=>{
        const corner=(a:number,b:number)=>pt(lo+(i+a/n)*gap,w*b/m)
        for(let j=0;j<n;j++)for(let k=-m;k<m;k++){
          const ps=[corner(j,k),corner(j,k+1),corner(j+1,k+1),corner(j+1,k)]
          const dy=ps.map(([x,y,z])=>y-land.height(x,z))
          if(Math.max(...dy)<-.05)continue
          const wet=high?.524:.24
          const foam=r(.02,.53)+.25*Math.sin(j*.17-k*.55)
          g.face(ps,dy.map(d=>mix(high?0x789e7d:0x749484,high?0x245752:0x406c65,Math.min(1,Math.max(0,d*.129)))),M.water,
            dy.map(d=>[high?2+wet:wet,foam+(d<1?.49:.017)]))
        }
        if(!high&&i===plots-1)for(let j=-m;j<m;j++){
          const a=corner(n,j),b=corner(n,j+1)
          g.face([a,b,[b[0],h-12,b[2]],[a[0],h-12,a[2]]],0x446762,M.glass)
        }
      })
      g.use(gravel,()=>{
        for(let j=0;j<(high?96:347);j++){
          const d=(r()<.5?-1:1)*w*r(.143,1.288),s=lo+(i+r())*gap
          const [x,,z]=pt(s,d),y=land.height(x,z)
          if(y<h-5.91||y>h+23.4)continue
          const size=r(1.64,high?9.48:14.58)*(j%4===1?1.37:.54)
          g.shape('bead',x,y+size*.076,z,size,size*r(.48,1.17),size*r(.66,1.54),
            tint(mix(0x554937,0x938873,r()),r(.71,1.27)),M.rock,[r(-.27,.27),r(-3,3),r(-.35,.35)])
          if(j%5===0&&y>h+4&&y<h+15)fern(g,r,[x,y,z],r(3,7),high?0x537035:0x828638,6)
        }
      })
    }
  }
}
