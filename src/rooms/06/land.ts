import {PI,rng,smooth,clamp,type V3} from '../../core/geometry.ts'
import {M,Shop,mix,tint} from '../../render/workshop.ts'
import {width,depth,range,spanX} from './tracks.ts'

// A dry wash lies below all four bridge decks. Keep the abutment datum
// exact over the width of the roadbed, allowing meanders between crossings.
export const floor=-7.33
export const wash=(z:number)=>spanX+Math.sin(z*.0052)*128*smooth(127,407,Math.abs(Math.abs(z)-753))
export function ground(x:number,z:number){
  const bed=range(x,z)
  const edge=Math.abs(x-wash(z))
  const wild=smooth(21,158,bed)
  const bend=wild*(Math.sin(z*.0133)*29+Math.cos(z*.031)*12+Math.sin(x*.041+z*.067)*6.9)
  const channel=1-smooth(113+18*Math.cos(z*.019)+bend,350+bend,edge)
  const grit=Math.sin(.073*x+z*.047)+Math.cos(z*.091-x*.025)+.55*Math.sin(x*.16+z*.17)
  const dunes=(14.5+9.6*Math.sin(x*.009+z*.003)+7.4*Math.cos(z*.017-x*.005)+4*Math.sin(.024*x-.019*z)+1.6*grit)
  const town=smooth(-385,179,x)+smooth(2300,2510,-x)+smooth(840,990,Math.abs(z))
  const road=smooth(37,110,Math.abs(z-roadZ(x)))
  const rise=clamp(town)*road*wild*(1-channel)
  return floor+rise*dunes-channel*(145.3+2.53*grit+1.9*Math.sin(z*.034))
}
export const roadZ=(x:number)=>129+Math.min(780,Math.max(0,x-1110))*.205
const stone=[0xa44c31,0xad5835,0xc57446,0xa54e32,0x903e29,0xc47248,0xdd9359,0xb55a38]
type Butte=[number,number,number,number,number,number]
// x, z, two base radii, relief, top/base ratio. Thicker outcrops shoulder
// the narrow chimneys. Leave a saddle for the road and the trains.
export const buttes:Butte[]=[
  [1562,-211,538,393,412,.605],[1292,-48,287,214,287,.49],
  [1796,-194,347,288,381,.46],[1716,-437,244,198,247,.48],
  [1992,-293,238,251,215,.26],[2085,-64,163,153,163,.42],
  [1150,-231,129,204,255,.27],[1068,-434,124,105,190,.28],
  [1532,456,221,154,198,.35],[1354,441,137,109,258,.265],
  [1743,527,168,96,103,.24],[1132,399,98,97,123,.36],
  [2167,459,136,127,81,.44],[2235,262,104,129,125,.31],
  [181,-377,241,213,289,.37],[-84,-424,136,157,178,.42],
  [138,-582,92,75,136,.25],[215,-161,101,99,180,.27],
  [333,-368,107,95,148,.28],[-15,-237,71,68,122,.32],
  [85,407,173,172,130,.51],[177,549,69,74,94,.22],
  [1642,-936,322,77,104,.44],[1183,-917,134,61,153,.26],
  [902,-915,88,62,94,.23],[-362,-915,234,76,85,.32],
  [-1376,-927,366,68,79,.45],[-1842,-897,174,74,96,.43],
  [-2239,-432,123,119,105,.33],[-1987,-481,154,132,109,.31],
  [-2209,484,105,117,81,.47],[-2080,539,97,89,67,.35],
  [2374,830,171,127,133,.49],[2243,-787,102,101,84,.22]
]
export function height(x:number,z:number){
  let y=ground(x,z)
  for(const [a,b,w,d,h,t] of buttes){
    const r=Math.hypot((x-a)/w,(z-b)/d)
    y=Math.max(y,floor+h*smooth(.97,t*.92,r))
  }
  return y
}
function surface(g:Shop){
  const nx=310,nz=128
  const part=g.catalog.add('nm-base',[0,-76,0],[width,163,depth])
  const point=(i:number,j:number):V3=>{
    const x=(i/nx-.5)*width,z=(j/nz-.5)*depth
    return [x,ground(x,z),z]
  }
  // A shared gradient across grid vertices keeps the reflected light on
  // the wash continuous even at the joints between terrain batches.
  function normal([x,,z]:V3):V3{
    return [ground(x-14,z)-ground(x+14,z),28,ground(x,z-14)-ground(x,z+14)]
  }
  const color=([x,y,z]:V3)=>{
    const base=mix(0xc28f5e,0xdaaf79,.5+.23*Math.sin(x*.006+z*.013)+.21*Math.sin(z*.028-x*.003))
    const a=wash(z)-x
    return mix(base,mix(0xb15637,0xd8ae78,smooth(-87,-146,y)),smooth(363,187,Math.abs(a)))
  }
  g.use(part,()=>{
    let row=Array.from({length:nx+1},(_,i)=>point(i,0)),nr=row.map(normal)
    const side=(p:V3,q:V3)=>g.face([p,q,[q[0],-169,q[2]],[p[0],-169,p[2]]],0xaa623e,M.sandstone)
    for(let j=0;j<nz;j++){
      const next=Array.from({length:nx+1},(_,i)=>point(i,j+1)),nn=next.map(normal)
      for(let i=0;i<nx;i++){
        const a=row[i],b=next[i],c=next[i+1],d=row[i+1]
        const colors=[a,b,c,d].map(color)
        g.face([a,b,c,d],colors,M.adobeSand,undefined,[nr[i],nn[i],nn[i+1],nr[i+1]])
        if(i===0)side(a,b)
        if(i===nx-1)side(c,d)
        if(!j)side(d,a)
        if(j===nz-1)side(b,c)
      }
      row=next;nr=nn
    }
  })
}
function mesa(g:Shop,b:Butte,seed:number){
  const [x,z,w,d,h,t]=b,r=rng(1674+seed*239)
  const part=g.catalog.add('nm-rock',[x,floor,z],[w*2,h,d*2],1,0,undefined,'NM-R'+(seed+1))
  const N=h>260?126:h>140?80:44
  const a0=r(0,PI*2),lean=r(-.085,.085),shape=r(.4,1.16),tilt=r(-.055,.055)
  const cuts=Array.from({length:N},(_,i)=>{
    const a=i*PI*2/N,u=Math.cos(a),v=Math.sin(a)
    const coeff=.862+.073*Math.cos(a*3+a0)+.047*Math.sin(a*5+a0)+.053*Math.cos(9*a-a0)+.019*Math.sin(a*17+a0)+r(-.023,.02)
    const smoothEdge=(k:number)=>Math.sign(k)*Math.abs(k)**(.56+.19*shape)
    return {u:smoothEdge(u)*w*coeff,v:smoothEdge(v)*d*coeff,flute:r(-.029,.032),c:r(.94,1.061),phase:a+a0,
      rise:.021*Math.sin(3*a+a0)+tilt*Math.sin(a)+r(-.006,.006)}
  })
  // Talus, a softer toe, vertical fluted sandstone, shale breaks,
  // an undercut and a paler overhanging top layer.
  const bands=[[0,1,1],[.071,.929,2],[.159,.796,5],[.216,.682,1],[.245,.653,5],[.272,.655,6],
    [.291,.596,4],[.331,.542,3],[.393,.491,1],[.419,.465,5],[.445,.414,6],[.497,.381,4],
    [.528,.374,4],[.542,.389,1],[.571,.314,7],[.616,.288,5],[.66,.241,3],[.716,.237,0],
    [.743,.196,4],[.771,.205,2],[.816,.173,2],[.862,.142,7],[.894,.101,1],
    [.944,.069,4],[.957,.103,2],[.985,.094,6],[1,0,5]]
  g.use(part,()=>{
    let last:V3[]=[]
    const pigment=tint(stone[seed%stone.length],.953)
    for(const [stratum,step,c] of bands){
      const level=stratum**(.64+.59*shape)
      const rad=t+(1-t)*(step**(.81+.58*shape))
      const points:V3[]=cuts.map(({u,v,flute,rise,phase})=>{
        const weather=.018*Math.sin(9*phase+level*7)+.009*Math.cos(17*phase-level*11)
        const scale=rad*(1+weather+flute*smooth(.07,.55,level)+r(-.012,.013))
        const px=x+u*scale+w*level*lean,pz=z+v*scale
        return [px,level?floor+h*(level+rise*(.49+.51*level)+r(-.003,.003)):Math.min(floor-9,ground(px,pz)-4),pz]
      })
      if(last.length)for(let i=0;i<N;i++){
        const j=(i+1)%N
        const col=mix(stone[c],pigment,.64)
        const shade=cuts[i].c*(.87+.149*level+r(-.027,.027))
        g.face([last[i],points[i],points[j],last[j]],tint(col,shade),M.sandstone)
      }
      last=points
    }
    for(let j=0;j<N;j++){
      g.face([[x+w*lean,h+floor,z],last[(j+1)%N],last[j]],tint(0xcd8852,r(.95,1.035)),M.adobeSand)
    }
    for(let n=0;n<54;n++){
      const i=Math.floor(r(0,N)),{u,v}=cuts[i],k=r(.76,1.114),a=x+u*k,l=z+v*k
      const diameter=r(.022,.119)*Math.min(w,d)
      if(range(a,l)<25+diameter||Math.abs(a)+diameter>width/2||Math.abs(l)+diameter>depth/2)continue
      g.shape('boulder',a,ground(a,l)+diameter*.09,l,diameter*1.3,diameter*r(.66,1.3),diameter,stone[n%8],M.sandstone,[r(-.32,.32),r(0,6),r(-.32,.32)])
    }
  })
}
type Dice=ReturnType<typeof rng>
export function cottonwood(g:Shop,r:Dice,x:number,y:number,z:number,h:number){
  g.kit('nm-cottonwood',[x,y,z],[h*.75,h,h*.71],()=>{
    const leaf=[0x698035,0x918e38,0x7a812e,0xb4a13e,0x5f6924][Math.floor(r(0,5))]
    g.shadow(0,.18,0,h*.78,h*.67,.52)
    g.tube([0,-.51,0],[1,h*.65,0],h*.048,0x68523c,M.wood)
    for(let j=0;j<14;j++){
      const a=j*2.4,k=h*r(.11,.281)*(1-.06*j)
      const u=Math.sin(a)*k,v=Math.cos(a)*k,t=h*(.43+j*.036+r(-.049,.056))
      if(j<11)g.tube([1,h*.34,0],[u,t,v],h*.021,0x5b4734,M.wood)
      const w=h*r(.199,.387)
      g.shape('wadding',u,t,v,w,w*r(.84,1.34),w,tint(leaf,r(.77,1.081)+.013*j),M.leaf,[r(0,PI),r(0,PI),r(0,PI)])
    }
  })
}
function plant(g:Shop,x:number,z:number,r:Dice){
  // Allow for the rotated clumps around each stem near the outer curves.
  // Constrain the size, retaining the same planted locations and random seed.
  const d=Math.min(r(7,25),(range(x,z)-18)/1.42),h=d*r(.41,.77),y=ground(x,z),type=r()
  g.kit('nm-scrub',[x,y,z],[d*1.4,h,d*1.4],()=>{
    const leaf=[0x777a41,0x696438,0x777a50,0x847540,0x62562b,0x938241][Math.floor(r(0,6))]
    if(y<floor+.3&&y>floor-.1)g.shadow(0,.16,0,d*1.39,d,.6)
    if(type<.18){
      for(let i=0;i<15;i++){
        const a=i*2.4,k=r(.2,.67)*d,v=r(.37,1.21)*h
        g.tube([0,-1,0],[k*Math.cos(a),v,k*Math.sin(a)],d*.116,tint(0x606b39,r(.78,1.39)),M.flock,'reed')
      }
      if(type<.061){
        g.cyl(0,h*.8,0,.59,h*1.74,0x8f7444,M.wood)
        g.shape('reed',0,h*1.59,0,2.68,h*.64,2.65,0xe2bc76,M.flock)
      }
    }else{
      for(let j=0;j<6;j++){
        const a=2.4*j,k=r(.06,.49)*d
        g.shape('wadding',k*Math.sin(a),h*r(.15,.45),k*Math.cos(a),d*r(.36,.81),h*r(.47,1.16),d*.64,
          tint(leaf,r(.82,1.16)),M.hedge,[r(-.26,.26),r(0,6),r(-.42,.42)])
      }
    }
    for(let j=0;j<9;j++){
      const t=r(.25,.77)*h,a=r(0,2*PI)
      g.shape('reed',d*.54*Math.sin(a),t*.31,d*.54*Math.cos(a),r(.84,1.65),t,.83,0xb39758,M.flock,[r(-.48,.48),0,r(-.38,.38)])
    }
  })
}
export function landscape(g:Shop){
  surface(g)
  for(const [i,b] of buttes.entries())mesa(g,b,i)
  const r=rng(97126)
  const earth=g.catalog.items.find(t=>t.sku==='nm-base')!
  // Keep telegraph and wagon sightlines open through the pass.
  const vacant=(x:number,z:number)=>{
    if(range(x,z)<35||Math.abs(z-roadZ(x))<45)return false
    if(x<132&&x> -2180&&z> -814&&z<834)return false
    if(x<1826&&x>1021&&z> -33&&z<300)return false
    if(x< -1835&&x> -2295&&z> -196&&z<327)return false
    for(const [u,v,w,d] of buttes)if(Math.hypot((x-u)/w,(z-v)/d)<.78)return false
    return true
  }
  for(let j=0;j<6840;j++){
    const x=r(-2606,2606),z=r(-1008,1008)
    if(!vacant(x,z))continue
    if(r()>.51&&Math.abs(x-wash(z))>175)plant(g,x,z,r)
    else g.use(earth,()=>{
      const y=ground(x,z),d=r(2,13)
      g.shape('bead',x,y+d*.13,z,d,r(.3,.79)*d,d*.77,tint(0xb2714b,r(.72,1.3)),M.sandstone,r(0,6))
      for(let i=0;i<4;i++)g.shape('chip',x+r(-15,15),y+.24,z+r(-13,13),r(1.8,4.4),r(1.3,4.4),r(1.54,6.4),
        tint(0x9c7357,r(.74,1.4)),M.grit,r(0,6))
    })
  }
  // Thin bands of dried grass follow the rail embankment. One sheet of
  // scatter is part of the terrain, individual yuccas remain locatable.
  g.use(earth,()=>{
    for(let i=0;i<2800;i++){
      const x=r(-2610,2610),z=r(-1002,1002)
      if(!vacant(x,z)||Math.abs(x-wash(z))<146)continue
      const y=ground(x,z)
      for(let j=0;j<7;j++){
        const v=r(1.3,6.1),a=r(0,2*PI),q=r(2,6.9)
        const u=x+Math.sin(a)*q,w=z+Math.cos(a)*q
        g.shape('reed',u,y+v*.29,w,.98,v,.82,tint(0xae9758,r(.67,1.32)),M.flock,[Math.cos(a)*.66,a,-Math.sin(a)*.61])
      }
    }
  })
  for(let i=0;i<73;i++){
    const z=r(-934,933),x=wash(z)+r(-132,132)
    if(range(x,z)<69||Math.abs(z-129)<65)continue
    cottonwood(g,r,x,ground(x,z)-3,z,r(32,77))
  }
}
