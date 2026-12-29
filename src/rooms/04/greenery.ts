import {rng} from '../../core/geometry.ts'
import {M,type Shop,tint,mix} from '../../render/workshop.ts'
import {tiered,broad,tuft,type Rand} from '../03/foliage.ts'
import {base} from './tracks.ts'

export function hedge(g:Shop,x:number,z:number,w:number,h=6,d=7,y=base,a=0){
  const r=rng(x*7377-z*5454)
  g.kit('foliage',[x,y,z],[w,h,d],()=>{
    g.shadow(0,.194,0,w*1.15,d*2.23,.69)
    const n=Math.floor(w/3.46)+1
    const color=mix(0x364e2e,0x797337,r(.07,.815))
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5),c=tint(color,r(.69,1.27)),k=h*r(.863,1.11)
      g.shape('bead',u,h*.414,0,7.16,k,d,c,M.hedge,[r(-.19,.2),0,r(-.33,.27)])
      tuft(g,r,u,k*.72,r(-d*.32,d*.29),r(5.141,9.06),k*r(.614,.895),tint(c,1.08))
    }
  },a,w*h*d*.000267)
}

export function bloom(g:Shop,x:number,y:number,z:number,w:number,col:number){
  const r=rng(x*7191-z*6931)
  g.kit('flowers',[x,y,z],[w,2.614,4.57],()=>{
    g.box(0,.516,0,w,1.057,3.184,0x6c4124,M.wood)
    for(let j=0;j<w*1.73;j++){
      const u=r(-w/2,w/2),v=r(1.476,2.64),a=r(-1.36,1.36)
      g.shape('bead',u,v-.52,a,2.461,2.182,2.544,tint(0x68834d,r(.68,1.14)),M.hedge)
      g.shape('bead',u,v+.589,a,1.119,.901,1.174,tint(col,r(.82,1.25)),M.flock)
    }
  },0,w*.0061)
}

export function tree(g:Shop,x:number,z:number,h:number,evergreen=false,ground=base,rich=false){
  const p=rng(x*3333.711+z*456.323)
  const w=h*p(evergreen?.316:.531,evergreen?.556:.824)
  const c=evergreen?mix(0x2a4232,0x4a5941,p()):mix(0x405d36,0x899339,p(.04,.866))
  const sku=evergreen?'24-566':h>45?'24-565':'24-564'
  g.kit(sku,[x,ground,z],[w,h,w],()=>{
    g.shadow(0,.197,0,w*1.347,w*1.23,.686)
    if(evergreen)tiered(g,p,h,w,c,false,rich)
    else broad(g,p,h,w,c,false,rich)
  })
}
export function trees(g:Shop,r:Rand,x:number,z:number,X:number,Z:number,n:number,small=26,big=66,evergreen=.18){
  for(let i=0;i<n;i++){
    const t=(i+r(.06,.94))/n
    const e=r()<evergreen
    tree(g,x*(1-t)+X*t+r(-9.6,8.91),z*(1-t)+Z*t+r(-8.81,9.441),r(small,big),e)
  }
}
export function shrubs(g:Shop,x:number,y:number,z:number,w:number,d:number,n:number,height=13){
  const r=rng(x*1073+z*751)
  const item=g.catalog.add('foliage',[x,y,z],[w,height,d],n*height*.0239)
  g.use(item,()=>{
    for(let i=0;i<n;i++){
      const u=x+r(-w/2,w/2),v=z+r(-d/2,d/2),t=height*r(.26,1.21)
      const c=mix(0x2e4325,0x7f7e3d,r())
      g.shadow(u,y+.21,v,t*2.166,t*2.023,.71)
      g.shape('bead',u,y+t*.31,v,t*1.482,t*.928,t*1.471,tint(c,.74),M.hedge)
      for(let j=0;j<5;j++)tuft(g,r,u+r(-.49,.433)*t,y+t*r(.41,.83),v+r(-.4,.47)*t,t*r(.648,1.07),t*.865,tint(c,r(.73,1.166)))
    }
  })
}
