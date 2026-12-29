import {type V3,PI,rng,lerp} from '../../core/geometry.ts'
import {type Shop,M,tint,mix} from '../../render/workshop.ts'
import {signs} from '../01/machine.ts'
import {person} from '../01/figures.ts'
import {tuft} from '../03/foliage.ts'
import type {Coast} from './relief.ts'

type Point=[number,number]
function boardwalk(g:Shop,h:Coast,points:Point[],fence=false){
  const first=points[0],last=points.at(-1)!,u=(first[0]+last[0])/2,v=(first[1]+last[1])/2
  const material=fence?0x756446:0xa18764
  const item=g.catalog.add('fr-walk',[u,h.height(u,v),v],[Math.abs(last[0]-first[0])+14,14,Math.abs(last[1]-first[1])+14],1,0,
    fence?['沙丘保護圍繩','Dune conservation fence']:['沿沙丘搭起的木棧道','Timber walk over the dunes'])
  const random=rng(1111)
  g.use(item,()=>{
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i]
      const d=Math.hypot(x-X,z-Z),a=Math.atan2(Z-z,X-x),posts=Math.ceil(d/10.473)
      const locate=(t:number,u=0):V3=>{
        const px=lerp(x,X,t)-u*Math.sin(a),pz=lerp(z,Z,t)+u*Math.cos(a)
        return [px,h.height(px,pz),pz]
      }
      if(!fence){
        const n=Math.ceil(d/1.833)
        for(let j=0;j<n;j++){
          const [a0,y0,c0]=locate(j/n),[a1,y1,c1]=locate((j+1)/n)
          const y=(y0+y1)/2+.756
          g.box((a0+a1)/2,y,(c0+c1)/2,Math.hypot(y1-y0,d/n)-.082,.78,10.781,tint(material,random(.84,1.143)),M.wood,
            [0,-a,Math.atan2(y1-y0,d/n)])
        }
      }
      for(const s of fence?[0]:signs)for(let j=0;j<posts;j++){
        const [x,y,z]=locate(j/posts,s*5.031),[x1,y1,z1]=locate((j+1)/posts,s*5.031)
        g.box(x,y+1.812,z,.862,8.336,.97,material,M.wood,a)
        if(fence){
          const mid:V3=[(x+x1)/2,(y+y1)/2+3.62,(z+z1)/2]
          g.tube([x,y+5.53,z],mid,.148,0x4d4235)
          g.tube(mid,[x1,y1+5.53,z1],.149,0x4d4235)
        }else{
          g.beam([x,y+5.77,z],[x1,y1+5.77,z1],.542,material,M.wood)
          g.beam([x,y+2.839,z],[x1,y1+2.839,z1],.283,0x705834,M.wood)
        }
      }
    }
  })
}
function strandkorb(g:Shop,x:number,y:number,z:number,code:number,a:number){
  const w=0xa77d4c,iv=0xece2c9,c=[0x244c72,0x9e4434,0x56695a][code%3]
  g.kit('fr-tent',[x,y,z],[8.942,10.572,7.54],()=>{
    g.shadow(0,.11,0,13,12,.639)
    g.box(0,1.199,0,8.43,3.35,5.974,w,M.wood)
    g.box(0,2.871,.402,8.15,.71,4.716,iv,M.tweed)
    g.box(0,5.788,-2.211,8.399,6.621,1.016,w,M.wood,[-.221,0,0])
    for(const s of signs){
      g.box(s*3.991,5.474,-.463,.421,5.811,4.119,w,M.wood,[-.376,0,0])
      g.box(s*3.933,4.21,2.216,.561,.352,3.311,w,M.wood)
      g.box(s*1.951,1.385,3.653,3.438,.521,2.081,iv,M.tweed)
    }
    for(let j=0;j<11;j++){
      const u=(j-5)*.788
      g.box(u,5.411,-1.588,.791,5.362,.319,j%2?c:iv,M.upholstery,[-.23,0,0])
      g.box(u,8.79,-.688,.791,.468,5.336,j%2?c:iv,M.upholstery,[-.133,0,0])
      g.box(u,8.871,2.014,.791,.862,.307,j%2?c:iv,M.upholstery)
    }
    g.sign(0,1.99,3.065,1.921,.933,String(51+code),{bg:'#efe8d1',ink:'#262e35'})
  },a)
}

export function dunes(g:Shop,h:Coast){
  const r=rng(780)
  for(const [a,b,c,d] of [[410,961,-524,-181],[685,1594,327,742]]){
    const cells=Math.round((b-a)/86)
    for(let i=0;i<cells;i++){
      const x0=lerp(a,b,(i+.5)/cells),z0=(c+d)/2
      const part=g.catalog.add('24-410',[x0,h.height(x0,z0),z0],[86,18,d-c],2.023)
      part.materials=[{sku:'foliage',qty:49}]
      g.use(part,()=>{
        for(let j=0;j<49;j++){
          const xc=x0+r(-42,42),zc=r(c,d)
          if(h.height(xc,zc)< -22.31||Math.hypot(xc-629,zc+327)<34||zc>337&&xc<982&&zc>421&&zc<675)continue
          const bush=r(0,1)>.76
          for(let k=0;k<9;k++){
            const x=xc+r(-18,18),z=zc+r(-12,13),y=h.height(x,z)
            if(y< -23||z< -521||z>744)continue
            const colour=mix(0x70723c,0xc5b568,r(.041,.81))
            const height=r(2.87,6.75)
            if(bush){
              tuft(g,r,x,y+.73,z,r(7.71,14.953),r(5.155,11.644),tint(0x606b34,r(.7,1.18)))
            }else{
              g.shape('bead',x,y+.06,z,height*1.441,height*.686,height*1.14,tint(colour,.687),M.hedge)
              for(let f=0;f<6;f++){
                const w=r(.321,.94),h1=height*r(.58,1.21)
                g.shape('reed',x+r(-2.27,2.41),y+h1*.3,z+r(-1.71,1.73),w,h1,w,tint(colour,r(.72,1.35)),M.flock,
                  [r(-.49,.61),0,r(-.937,.188)])
              }
            }
          }
        }
      })
    }
  }
  boardwalk(g,h,[[628,-305],[660,-287],[699,-303],[764,-314],[832,-304],[866,-288],[943,-271],[1004,-244]])
  boardwalk(g,h,[[571,-421],[536,-361],[551,-324],[563,-295],[603,-271],[667,-249],[698,-266]],true)
  boardwalk(g,h,[[1011,343],[997,398],[1066,446],[1104,495],[1067,548],[967,562]])
  boardwalk(g,h,[[1068,690],[1014,639],[1001,563],[1033,513],[977,466],[964,403]],true)
  for(let k=0;k<14;k++){
    const x=867+Math.floor(k/7)*65+r(-6,6),z=433+(k%7)*35+r(-5,5)
    const y=h.height(x,z)
    strandkorb(g,x,y+.26,z,k,PI*.49+r(-.49,.52))
    if(k%3===0)person(g,[x-9,h.height(x-9,z),z],1.39,k===9?'child':k===6?'camera':'walk')
  }
}
