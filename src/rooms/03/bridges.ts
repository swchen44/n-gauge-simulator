import * as T from 'three'
import {lerp,PI,pos,offset,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import type {Land} from './land.ts'
import {path,bridges,point,road} from './tracks.ts'

const sides=[-1,1],timber=0x554335,cap=0xb1a694
const olive=0x475d50,red=0x923f2d
function truss(g:Shop,lo:number,hi:number){
  const pitch=(hi-lo)/8
  for(let n=0;n<8;n++){
    const a=lo+n*pitch,b=a+pitch
    const p=(t:number,h:number,w:number)=>point(lerp(a,b,t),0,h,w)
    for(const d of sides){
      const z=d*17,y=35.56
      g.beam(p(0,y,z),p(1,y,z),2.11,olive,M.steel,1.65)
      g.beam(p(0,y+1,z),p(1,y+1,z),.55,0x64786c,M.steel,2.65)
      g.beam(p(0,-5,z),p(0,y,z),1.82,olive,M.steel,1.91)
      g.beam(p(0,n%2?-5:y,z),p(1,n%2?y:-5,z),1.51,olive,M.paint,1.47)
      g.beam(p(0,y,z),p(1,y,-z),.66,olive,M.steel)
      if(n===7)g.beam(p(1,-5,z),p(1,y,z),1.82,olive,M.steel)
      for(const h of [y,-4]){
        g.box(...p(0,h,z+d*.97),4.17,4.55,.43,olive,M.steel)
        for(const t of [-1,1])for(const v of [-1,1])g.oval(...p(t*.023,h+v*1.51,z+d*1.23),.41,.41,.27,0x879387,M.steel)
      }
    }
    g.beam(p(0,35.2,-17),p(0,35.2,17),1.53,olive,M.steel)
  }
}
function trestle(g:Shop,land:Land,s:number,wood:boolean){
  const p=path.at(s)
  const min=land.height(p.x,p.z)-9,base=Math.min(p.y-15,min)
  const drop=p.y-base-15,n=Math.ceil(drop/28)
  const col=wood?timber:0x817f70
  const at=(t:number,z:number):V3=>offset(p,0,-15-drop*t,z*(8.19+drop*t*.064))
  if(wood){
    for(const k of [-1,-.34,.34,1]){
      const f=at(1,k),b=Math.min(land.height(f[0],f[2])-9,f[1])
      g.beam(at(0,k),[f[0],b,f[2]],2.72,timber,M.wood,2.37)
    }
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n
      for(const k of sides)g.beam(at(a,k),at(b,-k),1.3,0x715641,M.wood,1.6)
      g.beam(at(a,-1.08),at(a,1.08),1.7,timber,M.wood,2.64)
    }
  }else{
    const d=Math.max(15,drop+12)
    g.at(pos(p),p.a,()=>{
      g.box(0,-d*.5-12,0,10,d,18,col,M.ashlar)
      for(const i of sides){
        g.cyl(0,-d*.5-12,8.3*i,9.97,d,tint(col,.98),M.concrete)
        g.box(0,-13.8,8.3*i,11.63,4.2,10.53,0x868475,M.concrete)
      }
      g.box(0,-14,0,14,4.82,32,cap,M.concrete)
      g.box(0,-16.54,0,11.8,1.07,28,0x524b40,M.concrete)
    })
  }
}
export function viaducts(g:Shop,land:Land){
  for(const q of bridges){
    const p=path.at((q.hi+q.lo)/2),wood=q.id==='cedar',water=q.id==='niuchou'
    const c=wood?timber:water?olive:red,m=wood?M.wood:M.steel
    const item=g.catalog.add('afr-'+q.id,pos(p),[q.hi-q.lo,80,38],1,p.a,undefined,'AL-'+q.id)
    const n=water?4:Math.ceil((q.hi-q.lo)/(wood?43:76))
    const s=(t:number)=>lerp(q.lo,q.hi,t/n)
    g.use(item,()=>{
      if(water)truss(g,q.lo,q.hi)
      for(let i=0;i<=n;i++){
        if(i===0||i===n){
          const a=path.at(s(i))
          g.at(pos(a),a.a,()=>{
            g.box(0,-27.58,0,10.8,46,34.22,0x887f68,M.ashlar)
            g.box(0,-8,0,11.68,5.8,34.55,0xb7a88b,M.concrete)
          })
        }else trestle(g,land,s(i),wood)
        if(i>=n)break
        const steps=water?7:5
        for(let j=0;j<steps;j++){
          const a=s(i+j/steps),b=s(i+(j+1)/steps)
          for(const k of sides){
            const z=k*(water?15.85:8.39)
            const beam=(h:number,d:number,w:number,paint:number)=>g.beam(point(a,0,h,z),point(b,0,h,z),w,paint,m,d)
            beam(-8.6,1.23,8.52,c);beam(-4.78,2.33,1.34,tint(c,1.15));beam(-12.5,2.13,.78,tint(c,.77))
            g.beam(point(a,0,-4.12,k*5.1),point(b,0,-4.12,k*5.1),1.83,timber,M.wood,2.45)
            g.beam(point(a,0,-4.5,z),point(a,0,-12.69,z),1.26,tint(c,1.19),m,2.55)
            g.beam(point(a,0,-11.68,z),point(b,0,-11.68,-z),.97,tint(c,.82),m)
          }
          const z=water?-20.1:13.63
          g.beam(point(a,0,-4.6,z),point(b,0,-4.6,z),.96,0x8a704c,M.wood,6.33)
          for(const y of [1.38,4.36])g.beam(point(a,0,y,z),point(b,0,y,z),.47,0x45423a,M.steel)
          g.beam(point(a,0,-5.46,z),point(a,0,4.51,z),.63,0x604a3c,M.steel)
          g.beam(point(a,0,-5.81,-18),point(a,0,-5.81,15.24),1.42,c,m,1.51)
        }
      }
    })
  }
}
export function roadCrossing(g:Shop,stage:Stage,updates:Update[]){
  const p=path.at(road)
  g.kit('afr-gate',pos(p),[57,31,63],()=>{
    g.box(0,-1.3,0,44,2,7.18,0x878373,M.concrete)
    for(const k of sides){
      g.box(0,-1.3,k*11,44,2,10.3,0x88857b,M.concrete)
      g.box(0,-4.05,k*33.41,44,7.4,35.4,0x595857,M.asphalt)
      for(const side of sides)g.box(side*15.11,-.302,k*34,.51,.08,33.99,0xe0dcc6,M.paint)
      for(const j of [29.7,32.27])g.box(k*7.45,-.3,k*j,14.57,.1,1.27,0xe0dcc6,M.paint)
      g.at([k*19,0,k*21],k===1?0:PI,()=>{
        for(let n=0;n<10;n++)g.cyl(0,1+n*2.48,0,1.15,2.5,n%2?0x242321:0xe0a924,M.satin)
        for(const s of sides){
          g.box(0,22.7,0,9.88,1.44,.65,0xeee8df,M.paint,[0,0,.692*s])
          for(const end of sides)g.box(3.1*end,22.7+s*2.57*end,.42,1.78,1.44,.33,0xb73023,M.paint,[0,0,.692*s])
        }
        g.box(0,15.55,0,8.95,4.41,1.16,0x232421,M.steel)
        g.box(0,3.38,0,3.3,6.35,3.89,0xe39b22,M.paint)
        g.sign(0,11.2,.78,5.22,2.27,'停看聽',{ink:'#ffffdb',bg:'#971d19',size:34})
        const signals:T.Group[]=[]
        for(const s of sides){
          g.cyl(s*2.13,15.55,.67,3.31,1.72,0x1d1d18,M.dark,[PI/2,0,0])
          g.cyl(s*2.13,15.55,1.56,2.36,.2,0x69261d,M.satin,[PI/2,0,0])
          const node=new T.Group(),light=new Shop(g.catalog,g.materials,node,0,g.source)
          light.cyl(s*2.13,15.55,1.74,2.27,.21,0xff2606,M.glow,[PI/2,0,0])
          light.finish()
          node.position.set(...g.world());node.rotation.y=k===1?0:PI
          stage.moving.add(node);signals.push(node)
        }
        const arm=new T.Group(),stick=new Shop(g.catalog,g.materials,arm,0,g.source)
        for(let i=0;i<9;i++)stick.box(-2.02-i*4.1,0,0,4.17,1.02,.79,i%2?0x272a26:0xefa91a,M.wood)
        stick.finish();arm.position.set(...g.world(0,5.6,0))
        stage.moving.add(arm)
        updates.push(r=>{
          const x=r.crossings[0]
          arm.rotation.set(0,k===1?0:PI,-1.48*(1-x.gate),'YXZ')
          signals.forEach((l,i)=>{l.visible=x.alarm&&(Math.floor(r.time*3.4)%2===i)})
        })
      })
    }
  })
}
