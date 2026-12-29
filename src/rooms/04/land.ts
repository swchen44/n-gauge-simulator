import type {V3} from '../../core/geometry.ts'
import {rng,smooth,clamp} from '../../core/geometry.ts'
import {M,Shop,mix,tint} from '../../render/workshop.ts'
import {type Coast,cols,rows,step,seaLeft,seaBack,seaFront} from './relief.ts'
import {width,depth,base,spine} from './tracks.ts'
const {sin,cos,abs,hypot}=Math

function paint(x:number,z:number,y:number){
  const d=abs(z-spine)
  const slope=1-smooth(780,935,abs(x))
  const spot=sin(x*.017+z*.027)*cos(z*.011-x*.015)
  const coarse=.69+.1*spot+.056*cos(.19*z)*sin(.117*x)
  const grass=mix(0x676e37,0x9f9c51,.51+.38*spot)
  if(d<33&&abs(x)<1861)return 0x746958
  if(d<115&&slope>.3){
    const rock=tint(0x756b5f,coarse+.09)
    return mix(rock,grass,smooth(-30,-17,y))
  }
  const sand=x>0&&((z>320&&x<1620)||(z< -90&&x<970))
  const grassland=sand?mix(0xa49359,0xe1c795,.49+spot*.42+.12*sin(.03*z)):grass
  if(y> -21)return grassland
  const mud=mix(0x746656,0xb3a079,clamp(.65+spot*.32+.1*sin(x*.2+z*.23)))
  return mix(mud,grassland,smooth(-31,-21,y))
}
const left=-width/2,back=-depth/2
const uGrid=[left,-2330,-2090,-1880,-1610,-1380,-1200,
  ...Array.from({length:cols+1},(_,i)=>seaLeft+step*i),
  ...Array.from({length:51},(_,i)=>1110+i*10),1810,1960,2210,2350,-left]
const vGrid=[back,-673,-586,-536,...Array.from({length:rows+1},(_,i)=>seaBack+step*i)]
export function land(g:Shop,h:Coast){
  const mid=spine
  const outer=g.catalog.add('ground',[0,-8,0],[width,64,depth],7.5*1.1)
  outer.materials=[{sku:'foam',qty:.123},{sku:'T1345',qty:731}]
  const dyke=g.catalog.add('fr-dike',[0,-18,mid],[1730,32,193])
  const mud=g.catalog.add('fr-watt',[23,-40,403],[1790,36,1270])
  const point=(x:number,z:number):V3=>[x,h.height(x,z),z]
  function normal(x:number,z:number):V3{
    const a=h.height(x-step,z)-h.height(x+step,z),b=h.height(x,z-step)-h.height(x,z+step)
    const l=hypot(a,10,b)
    return [a/l,10/l,b/l]
  }
  const data=(z:number)=>uGrid.map(x=>{
    const p=point(x,z)
    return {p,n:normal(x,z),c:paint(x,z,p[1])}
  })
  let row=data(back),mudArea=0,highArea=0
  for(const z of vGrid.slice(1)){
    const next=data(z)
    for(let i=0;i<row.length-1;i++){
      const a=row[i],b=next[i],c=next[i+1],d=row[i+1]
      const x=(a.p[0]+c.p[0])/2,y=(a.p[1]+c.p[1])/2,w=(a.p[2]+z)/2
      const sand=x>400&&((z>320&&x<1570)||(z< -120&&x<932))
      const way=abs(w-mid)<106&&abs(x)<836
      const wet=y< -25
      if(wet){
        const area=(d.p[0]-a.p[0])*(z-a.p[2])
        highArea+=area
        if(!way)mudArea+=area
      }
      const part=way?dyke:wet?mud:outer
      g.use(part,()=>g.face([a.p,b.p,c.p,d.p],[a.c,b.c,c.c,d.c],
        wet?M.wetSand:sand?M.sand:way&&abs(w-mid)<31?M.ballast:M.flock,undefined,[a.n,b.n,c.n,d.n]))
    }
    row=next
  }
  mud.materials=[{sku:'gravel',qty:Math.ceil(mudArea*.00048)}]
  // Sealed end grain and a cut through the tidal sediment along the fascia.
  g.use(outer,()=>{
    for(const z of [back,seaFront])for(let i=1;i<uGrid.length;i++){
      const x=uGrid[i-1],u=uGrid[i]
      g.face([point(x,z),point(u,z),[u,-80,z],[x,-80,z]],[0x806c55,0x806c55,0x43332a,0x43332a],M.soil)
    }
    for(const s of [-1,1]){
      g.box(s*(-left-.25),-43.65,0,.5,72.68,depth,0x635440,M.soil)
      if(s>0)for(const z of [-591.5,mid])g.box(0,base-8,z,3720,15.98,72,0x654830,M.veneer)
    }
  })
  return {mud,dyke,highArea}
}
export function edges(g:Shop,h:Coast){
  const rand=rng(67713),rock=0x938374
  // Wave-battered granite under the grassed crown. More algae close to the
  // mean high-water mark. Keep ordinary rail shoulder material up on top.
  for(const side of [-1,1]){
    for(let col=0;col<10;col++){
      const xc=col*160-720,z=spine+side*81
      g.kit('rock',[xc,-29,z],[160,32,46],()=>{
        for(let i=0;i<421;i++){
          const x=rand(-80,80),v=rand(-22,21)+4.7*sin(x*.076),y=h.height(xc+x,z+v)
          const d=rand(1.27,i%3===0?6.51:4.766),scale=rand(.68,1.26)
          const c=tint(mix(rock,0x516052,smooth(-22,-34,y)),scale)
          g.shape(i%29?'bead':'boulder',x,y+29.19,v,d*1.28,d*.852,d*1.01,c,M.rock,[rand(0,1),rand(0,6),rand(0,2)])
        }
      },0,183)
    }
    for(let j=0;j<60;j++){
      const x=-853+j*29
      g.box(x,base+1,spine+side*32.7,1.04,2.6,1.35,0xf2e7c9,M.concrete)
      g.box(x,base+2.24,spine+side*32.7,1.07,.51,1.39,0x494c49)
    }
  }
  for(let j=0;j<14;j++){
    const x=-796+j*114
    g.kit('24-410',[x,base,spine],[114,8,129],()=>{
      for(let n=0;n<158;n++){
        const X=rand(-58,58),Z=(n%2?-1:1)*rand(31,66),Y=h.height(X+x,Z+spine)-base
        const height=rand(1.07,4.5),w=rand(1.7,4.62)
        g.shape('bead',X,Y-.13,Z,w,height*.75,w*.76,tint(0x80803c,rand(.67,1.3)),M.hedge)
        for(let k=0;k<3;k++){
          const d=rand(.36,.68)
          g.shape('reed',X+rand(-1.56,1.56),Y+height*.36,Z,d,height*rand(.68,1.34),d,tint(k===0?0xb69f53:0x80833f,rand(.8,1.23)),M.flock,
            [rand(-.51,.41),0,rand(.08,.53)])
        }
      }
    },0,.29)
  }
}
