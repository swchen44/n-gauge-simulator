import {M,Shop,tint} from '../../render/workshop.ts'
import {PI,rng,type V3,pos} from '../../core/geometry.ts'
import {roads,bridgeStart,bridgeZ,spanAt,rear,shelter,rock,half,step} from './tracks.ts'
import {sea,height} from './land.ts'

const sides=[-1,1],dark=0x343533,red=0x913c2b,rust=0x753227,rim=0xb36142,stone=0x948a7c
// Short riveted plate spans on the two different ruling grades. The
// sleepers bear on the stringers; the lower chords rest on stone piers.
export function crossing(g:Shop){
  const random=rng(66)
  for(const i of [0,1]){
    const z=bridgeZ-step*i
    for(let j=0;j<3;j++){
      const mid=bridgeStart+130+260*j,p=spanAt(i,mid)
      const part=g.catalog.add('of-truss',pos(p),[260,48,36],1,0,undefined,'OF-T'+'AB'[i]+(1+j))
      g.use(part,()=>g.along(p,()=>{
        for(const k of sides){
          const a=k*13
          g.box(0,-6.14,k*5.06,260.2,4.01,2,dark,M.zinc)
          g.box(0,-6.41,a,259,4.72,1.36,rust,M.zinc)
          for(const y of [-8.4,-42.6]){
            g.box(0,y,a,260,2.3,2.63,rust,M.steel)
            for(const l of sides)g.box(0,y+l*1.07,a,259.85,.46,3.62,rim,M.zinc)
          }
          g.box(0,-4.14,a+k*3.12,259,1.37,5.28,0x746253,M.snowRoof)
          for(let u=0;u<=10;u++){
            const x=-128.5+25.7*u
            g.box(x,-25.43,a,1.72,34.48,1.75,red,M.zinc)
            for(const y of [-9.24,-41.55]){
              g.box(x,y,a+k*1.46,5.37,4.64,.44,rust,M.zinc)
              for(const l of sides)g.oval(x+l*1.73,y,a+k*1.78,.55,.52,.24,rim,M.steel)
            }
            if(u===10)continue
            const y=u%2?-41.47:-9.42
            g.beam([x,y,a],[x+25.7,-50.89-y,a],1.88,red,M.zinc,1.37)
            g.beam([x,-50.89-y,a-.96*k],[x+25.7,y,a-.96*k],.79,rim,M.steel)
            g.beam([x,-42.58,a],[x+25.7,-42.58,-a],.82,red,M.zinc)
          }
          for(let l=0;l<=16;l++)g.cyl(-129+l*16.14,.52,k*18.65,.54,8.49,dark,M.zinc)
          for(const y of [1.37,4.52])g.cyl(0,y,k*18.66,.44,259.3,dark,M.steel,[0,0,PI/2])
        }
        for(let l=-5;l<=5;l++){
          g.box(25.68*l,-7.1,0,2.41,4.84,38.2,red,M.zinc)
          g.box(25.68*l,-42,0,1.85,1.7,27,rust,M.steel)
        }
      }))
    }
    for(let j=0;j<4;j++){
      const x=bridgeStart+j*260,y=spanAt(i,x).y-45.9,h=y-sea+8
      g.kit('of-pier',[x,sea-8,z],[31,h,46],()=>{
        g.box(0,h/2,0,27,h,37,stone,M.ashlar)
        for(const k of sides)g.box(0,h*.44,k*18,16,h*.86,16,0x8b8272,M.ashlar,PI*.25)
        for(let l=0;l<h-10;l+=14.4)g.box(0,l+4.5,0,28,1.48,38,0x777064,M.concrete)
        g.box(0,h-1.48,0,36,4.74,46,0x9d9181,M.concrete)
        for(const k of sides)g.box(0,h+1.67,k*13,12,2.95,5.33,dark,M.zinc)
        if(j===0||j===3)g.box(j===0?-17:17,h/2+16,0,33,h+44,43,0x6e675e,M.ashlar)
      },0,1,undefined,'OF-P'+'AB'[i]+(j+1))
    }
    // Open-sided snow gallery at the transition between town and water.
    const a=shelter[0],b=shelter[1],l=b-a,mid=(a+b)*.5,p=roads[i].path.at(half+mid)
    g.kit('of-gallery',pos(p),[l,65,49],()=>{
      for(const k of sides){
        g.box(0,-4.7,k*22.7,l,7.2,4.3,0x888075,M.concrete)
        g.box(0,47.27,k*22.7,l,4.2,3.1,0x4e4135,M.wood)
        if(k<0)g.box(0,21,k*22.9,l,51,1.1,0x645643,M.timberWall)
        for(let m=0;m<=10;m++){
          const x=(m-5)*(l-3.41)/10
          g.box(x,22.5,k*22.77,3.41,51,3.21,tint(0x624c35,random(.83,1.12)),M.wood)
          g.box(x,3.7,k*22.8,3.6,6.71,3.5,0x424747,M.zinc)
          if(m>0&&m<10)for(const d of sides)g.beam([x,37,k*22.7],[x+8.9*d,46,k*22.7],1.52,0x7b5838,M.wood)
          if(k>0)g.box(x,50.24,0,2.86,3.45,49,0x62422f,M.wood)
        }
      }
      g.box(0,54.08,0,l+3,5.08,52,0x58473b,M.timberWall)
      g.box(0,57.14,0,l+5,1.61,52.1,0x615e5a,M.snowRoof)
    })
    bore(g,i)
  }
}

function bore(g:Shop,i:number){
  const [a,b]=rock,mid=(a+b)*.5,z=rear[i],path=roads[i]
  const track=(x:number)=>path.path.at(path.atBack(x)).y
  const part=g.catalog.add('of-bore',[mid,track(mid),z],[b-a,132,186],1,0,undefined,'OF-Bore-'+path.path.id)
  g.use(part,()=>{
    const portal=(x:number,k:number)=>{
      const y=track(x)
      for(const side of sides){
        g.box(x,y+11,z+28*side,13,43,12,0x958d83,M.ashlar)
        g.box(x+k*6,y+12,z+24*side,3.11,44,4.97,0xbeb4a5,M.concrete)
      }
      for(let j=0;j<19;j++){
        const r=PI*(j+.5)/19
        g.box(x+k*5.5,y+30+25*Math.sin(r),z+25*Math.cos(r),5.31,4.72,6.1,j%2?0xb3ac9f:0xc3bbae,M.ashlar,[-r,0,0])
      }
      g.box(x,y+61,z,17,7.82,73,0x94918a,M.ashlar)
      g.box(x,y+65.3,z,19,1.73,74.4,0x8b857d,M.snowRoof)
      g.sign(x+k*8.62,y+61,z,27,5.18,i?'OFOTEN B':'OFOTEN A',{ink:'#eee7d9',bg:'#303433',border:'#bcbc9a'},-k*PI/2)
    }
    portal(a,-1);portal(b,1)
    const ring=(x:number,t:number,r:number):V3=>[x,track(x)+30+Math.sin(t)*r,z+Math.cos(t)*r]
    const foot=(x:number,k:number):V3=>[x,track(x)-9,z+k*22]
    for(let m=0;m<28;m++){
      const l=a+20*m,r=l+20
      for(const k of sides){
        const t=k===1?0:PI
        g.face([foot(l,k),foot(r,k),ring(r,t,22),ring(l,t,22)],0x403e3d,M.bore)
      }
      for(let j=0;j<18;j++){
        const p=j*PI/18,q=p+PI/18
        g.face([ring(l,p,22),ring(r,p,22),ring(r,q,22),ring(l,q,22)],0x474548,M.bore)
        if(!m||m===27){
          const end=m===0?l:r
          const cap=(t:number):V3=>[end,track(end)+60,z+22*Math.cos(t)]
          g.face([ring(end,p,22),ring(end,q,22),cap(q),cap(p)],0x736e67,M.ashlar)
        }
      }
    }
    // The rock lid has no vertical cut across either mouth.
    const profile=(j:number,t:number):V3=>{
      const x=a+(b-a)*j/28,m=(j/28),angle=PI*t/18
      const q=Math.sin(PI*m),w=37+85*q
      const xx=x+Math.cos(angle*2)*Math.sin(j*.73)*6*q
      const zz=z+w*Math.cos(angle)
      const top=track(x)+63+q*(104+37*Math.sin(4*m)+22*Math.cos(j*.7+angle))
      const yy=Math.max(track(x)+61,top)
      return [xx,t===0||t===18?Math.min(height(xx,zz),track(x))-10:Math.max(track(x)+56*Math.sin(angle)+7,yy*Math.pow(Math.sin(angle),.62)),zz]
    }
    for(let j=0;j<28;j++)for(let t=0;t<18;t++){
      const p=profile(j,t),q=profile(j,t+1),r=profile(j+1,t),s=profile(j+1,t+1)
      g.face([p,q,r],0x777776,M.slate);g.face([s,r,q],0x858382,M.slate)
    }
  })
}
