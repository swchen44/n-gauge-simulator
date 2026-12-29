import * as T from 'three'
import {M, Shop, cast, tint, type Item} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {PI,type V3} from '../../core/geometry.ts'
import {person as miniature} from '../01/figures.ts'
import {world} from './tracks.ts'

export const ink=0x183234,green=0x214f45,oxid=0x65988c,brass=0xc49642,cream=0xf5e4ba,
  ash=0x373e43,stone=0xb29970,brick=0x9b4731,fawn=0xc7a670,slate=0x435261,black=0x201f1d,lit=0xffc46b
export function random(seed=1905){
  return (a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
}
export type Roll=ReturnType<typeof random>
type Angle=number|V3
const finishes={normal:M.satin,metal:M.steel,glass:M.crystal,glow:M.lamp,water:M.water,
  brick:M.brick,ashlar:M.ashlar,pavers:M.setts,slate:M.shingle,joins:M.platform}
type Finish=keyof typeof finishes|number
const material=(m:Finish)=>typeof m==='number'?m:finishes[m]
const turn=(a:Angle)=>typeof a==='number'?-a:a
cast('bcSpire',new T.ConeGeometry(.707,1,4).rotateY(PI/4))
cast('bcDome',new T.SphereGeometry(.5,32,12,0,2*PI,0,PI/2))
cast('bcCone',new T.ConeGeometry(.5,1,16))
cast('bcOct',new T.CylinderGeometry(.5,.5,1,8).rotateY(PI/8))
const shapes:Record<string,string>={spire:'bcSpire',dome:'bcDome',cone:'bcCone',oct:'bcOct',ball:'oval',bush:'oval',leaf:'wadding'}

// Architectural coordinates in the working drawing start in the NW corner.
// Bake them into world coordinates before batching, picking and lighting.
// The three moving exhibits have local origins at their pivots instead.
export class Builder {
  stage:Stage
  shop:Shop
  constructor(stage:Stage,target=stage.sceneryLids,part?:Item,local=false){
    this.stage=stage
    this.shop=new Shop(stage.catalog,stage.materials,target,local?0:410,part)
    if(!local)this.shop.frame.makeTranslation(...world(0,0,0))
  }
  tag(type:string,p:V3,size:V3,qty=1){
    const s=this.shop,m=s.frame.elements
    return s.source=s.catalog.add('bc-'+type,s.world(...p),size,qty,Math.atan2(m[2],m[0]))
  }
  at(x:number,y:number,z:number,a:number,draw:()=>void){
    const part=this.shop.source
    this.shop.at([x,y,z],-a,draw)
    this.shop.source=part
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,c:number,a:Angle=0,m:Finish='normal'){
    this.shop.box(x,y,z,w,h,d,c,material(m),turn(a))
  }
  place(shape:string,x:number,y:number,z:number,w:number,h:number,d:number,c:number,a:Angle=0,m:Finish='normal'){
    this.shop.shape(shapes[shape]??shape,x,y,z,w,h,d,c,material(m),turn(a))
  }
  cyl(x:number,y:number,z:number,d:number,h:number,c:number,a:Angle=0,m:Finish='normal'){
    this.shop.cyl(x,y,z,d,h,c,material(m),turn(a))
  }
  rod(a:V3,b:V3,d:number,c:number,m:Finish='normal'){this.shop.tube(a,b,d,c,material(m))}
  orb(x:number,y:number,z:number,d:number,c:number,m:Finish='normal'){this.shop.oval(x,y,z,d,d,d,c,material(m))}
  enamel(x:number,y:number,z:number,w:number,h:number,text:string,bg='#143e36',font='Georgia'){
    this.shop.sign(x,y,z,w,h,text,{bg,font,ink:'#fff2cc',border:'#e3c28a',size:62})
  }
  clock(x:number,y:number,z:number,r:number){
    const rot:V3=[PI/2,0,0]
    this.shop.shape('dial',x,y,z,2*r,2,2*r,brass,M.steel,rot)
    this.shop.shape('dial',x,y,z+1.1,1.79*r,.54,1.79*r,0xffecbf,M.clock,rot)
    for(let i=0;i<(r>15?60:12);i++){
      const a=i*PI/(r>15?30:6),minor=r>15&&i%5!==0
      const b=minor?.834:.76
      this.box(x+Math.sin(a)*r*b,y+Math.cos(a)*r*b,z+1.425,r*(minor?.012:.044),r*(minor?.055:i%(r>15?15:3)?.17:.24),.122,black,[0,0,-a])
    }
    this.orb(x,y,z+1.43,.107*r,brass,'metal')
  }
  light(x:number,y:number,z:number,r:number){this.stage.light(this.shop.world(x,y,z),r)}
  finish(){this.shop.finish()}
}

export function houseRoof(g:Builder,x:number,wall:number,z:number,w:number,d:number,h:number,c=slate){
  const ang=Math.atan2(h,d/2)
  for(const s of [-1,1])g.box(x,wall+h/2,z+s*d/4,w+2,1.8,Math.hypot(h,d/2)+1,c,[s*ang,0,0],'slate')
  g.box(x,wall+h,z,w+2,1.5,2.2,ash)
}

export function lamp(g:Builder,x:number,y:number,z:number,h=24){
  g.shop.kit('bc-lamp',[x,y,z],[4.7,h+4.8,4.7],()=>{
    g.cyl(0,h*.5,0,.86,h,green)
    g.cyl(0,2,0,2.1,4,ink)
    for(const [a,b] of [[.36,2.52],[4,2.33],[5,1.64],[h-3.4,1.67],[h-1.9,3.18]])g.cyl(0,a,0,b,.51,ink)
    g.cyl(0,h,0,2.6,3.4,lit,0,'glow')
    for(const e of [-1,1])for(const f of [-1,1])g.rod([e,h-1.8,f],[e*1.37,h+1.8,f*1.37],.23,ink)
    g.place('cone',0,h+2.8,0,4.1,2.8,4.1,ink)
    g.orb(0,h+4.3,0,.92,brass)
    g.light(0,h,0,41)
  })
}
export function person(g:Builder,x:number,y:number,z:number,c=0x463c36,a=0,coat=false){
  const p=miniature(g.shop,[x,y,z],-a,coat?'walk':'bag',c)
  const height=p.size[1]
  g.shop.use(p,()=>g.at(x,y,z,a,()=>{
    const h=height-.63
    g.cyl(0,h,0,coat?3.35:2.75,.18,black)
    g.cyl(0,h+.44,0,1.94,coat?.81:1.53,c)
    g.cyl(0,h+.24,0,1.96,.23,coat?cream:black)
    if(coat){
      g.shop.shape('hem',0,4.34,0,3.56,4.63,2.86,c,M.tweed)
      g.orb(.93,h+.59,.41,.47,0xc48f75)
    }
  }))
}
export function tree(g:Builder,r:Roll,x:number,y:number,z:number,h:number){
  g.shop.kit('bc-tree',[x,y,z],[h*.77,h*1.04,h*.77],()=>{
    g.rod([0,0,0],[0,.77*h,0],.054*h,0x5c4731,M.wood)
    g.shop.shadow(0,.21,0,h*.89,h*.81)
    const b=[0x3f6240,0x5e763e,0x80954c,0x657737,0xa5a14d,0xb28d40,0x496433][Math.floor(r(0,7))]
    for(let i=0;i<12;i++){
      const a=i*2.4,w=r(.24,.45)*h,d=r(.124,.265)*h*(1-.061*i)
      const u=Math.cos(a)*d,v=Math.sin(a)*d,t=h*(.473+i*.036+r(-.066,.061))
      if(i<8)g.rod([0,h*(.25+.022*i),0],[u,t,v],h*.022,0x655036,M.wood)
      g.shop.shape('wadding',u,t,v,w,w*1.12,w,tint(b,r(.78,1)+i*.019),M.leaf,[r(0,6),r(0,6),r(0,6)])
    }
  })
}
