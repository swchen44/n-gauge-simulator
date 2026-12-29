import * as T from 'three'
import {M,Shop,mould} from '../../render/workshop.ts'
import {PI,TAU,type V3} from '../../core/geometry.ts'
import {type Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {person} from '../01/figures.ts'
import {signs} from '../01/machine.ts'
import type {Coast} from './relief.ts'

const ivory=0xede7d4,red=0xbc2618,tar=0x343532,oxide=0x843528
const point=(a:number,y:number,r:number):V3=>[r*Math.cos(a),y,r*Math.sin(a)]
const radius=(y:number)=>16.43-.0561*y
mould('frLantern',[[.5,-.5],[.461,-.313],[.14,.234],[.082,.414],[.026,.5],[0,.5]],36)
function course(g:Shop,y0:number,y1:number,r:(y:number)=>number,colour:number){
  const n=40
  for(let i=0;i<n;i++){
    const l=TAU*i/n,h=TAU*(i+1)/n
    const dir=(a:number):V3=>[Math.cos(a),.056,Math.sin(a)]
    g.face([point(l,y0,r(y0)),point(l,y1,r(y1)),point(h,y1,r(y1)),point(h,y0,r(y0))],
      colour,M.satin,undefined,[dir(l),dir(l),dir(h),dir(h)])
  }
}
function gallery(g:Shop,r:number,h:number,deck:number,n:number){
  for(let j=0;j<n;j++){
    const a=j*TAU/n,b=(j+1)*TAU/n
    g.tube(point(a,deck,r),point(a,deck+h,r),.242,oxide,M.zinc)
    for(const y of [deck+.36,deck+h*.5,deck+h])
      g.tube(point(a,y,r),point(b,y,r),y>deck+h*.6?.286:.146,tar,M.steel)
  }
}
export function lighthouse(g:Shop,h:Coast,stage:Stage,updates:Update[]){
  const x=629,z=-327,y=h.height(x,z)
  const part=g.kit('fr-light',[x,y,z],[42,135,42],()=>{
    g.shape('dial',0,-1.752,0,42,4.17,42,0xada18c,M.concrete)
    g.shape('dial',0,.77,0,34,1.46,34,red,M.satin)
    g.shadow(0,.36,0,66,62,.814)
    for(let j=0;j<10;j++){
      const y0=1.323+8.78*j,y1=y0+8.817,c=j>=4&&j<=6?red:ivory
      course(g,y0,y1,radius,c)
      for(let k=0;k<34;k++){
        const p=point(k*TAU/34,y1-.263,radius(y1-.263)+.027)
        g.shape('bead',...p,.417,.427,.444,c,M.satin)
      }
      const r=2*radius(y1)
      g.shape('dial',0,y1,0,r+.107,.078,r+.107,c===red?0x722d25:0xb9b2a1,M.steel)
    }
    for(let j=0;j<12;j++){
      const a=j*PI/6
      g.tube(point(a,81,11.79),point(a,90.28,17.139),.637,ivory,M.zinc)
      g.tube(point(a,81,11.8),point(a,89.54,11.486),1.21,ivory,M.satin)
      g.tube(point(a,91.411,9.614),point(a,99.71,9.63),.21,oxide,M.satin)
      g.tube(point(a,100.222,9.223),point(a,110.12,9.221),.444,red,M.steel)
      g.tube(point(a,103.81,9.28),point(a+PI/6,110.22,9.28),.236,oxide,M.zinc)
    }
    g.shape('dial',0,89.46,0,25.363,1.487,25.363,ivory,M.satin)
    g.shape('dial',0,90.41,0,34.9,.798,34.9,tar,M.zinc)
    g.shape('dial',0,90.96,0,35.02,.437,35.02,oxide,M.satin)
    g.shape('dial',0,95.41,0,19.25,9.07,19.25,red,M.lacquer)
    gallery(g,16.913,7.351,91.22,34)
    g.shape('dial',0,100.432,0,20.71,1.111,20.71,oxide,M.satin)
    g.shape('dial',0,105.61,0,18.267,10.212,18.267,0x567277,M.crystal)
    g.shape('dial',0,110.811,0,22.6,.971,22.6,tar,M.zinc)
    gallery(g,11.146,2.837,111.213,22)
    g.shape('frLantern',0,115.797,0,23.398,9.516,23.398,red,M.satin)
    for(let j=0;j<3;j++)g.cyl(0,111.74+j*.519,0,22.831-j*.554,.267,red,M.zinc)
    g.oval(0,121.639,0,3.593,3.963,3.593,red,M.zinc)
    g.cyl(0,125.926,0,.569,10.72,0x5b3930,M.steel)
    g.oval(0,131.554,0,.712,.671,.741,0xb17946,M.steel)
    for(const s of signs){
      g.tube([s*3.442,0,18.601],[s*3.442,12.718,17.613],.381,tar,M.steel)
      g.tube([s*3.442,3.312,19.36],[s*3.442,3.711,23.68],.352,tar,M.steel)
    }
    g.box(0,6.559,16.798,8.516,12.231,3.97,ivory,M.stucco)
    g.box(0,5.84,18.84,5.21,10.661,.323,0x33454b,M.wood)
    for(const u of [-1,0,1])g.box(u*1.401,5.939,19.031,.112,10.61,.111,0x29343a,M.satin)
    g.box(0,.741,20.418,7.63,.721,3.303,0x90897b,M.concrete)
    g.sign(0,11.951,18.957,6.069,1.236,'LIST  OST',{bg:'#f2e7ca',ink:'#284347'})
    for(const jy of [22.091,52.36,77.66]){
      g.oval(-radius(jy),jy,0,1.061,4.463,3.844,0x363c3d,M.zinc)
      g.oval(-radius(jy)-.426,jy,0,.778,3.615,2.951,0x4c616a,M.window)
    }
    g.sign(0,94.74,9.712,5.651,2.779,'1857',{ink:'#efd8b4',bg:'#8c271c'})
  })
  const lamp=new T.Group(),lens=new Shop(stage.catalog,stage.materials,lamp,0,part)
  lens.cyl(0,0,0,4.513,7.076,0xffe7a2,M.lamp)
  for(let j=-5;j<=5;j++)lens.cyl(0,j*.547,0,5.919,.301,0xfff1c1,M.glass)
  lens.box(0,0,-3.91,7.391,7.42,2.145,tar,M.zinc)
  lens.shape('plane',0,0,9.464,46,43,1,0xffde88,M.sprite)
  lens.shape('plane',0,0,9.641,22,19,1,0xffe5a1,M.sprite)
  lens.finish();lamp.position.set(x,y+105.54,z)
  stage.sceneryLids.add(lamp)
  stage.light([x,y+105.439,z],44)
  updates.push(r=>lamp.rotation.y=r.time*.926)
  for(const [u,v] of [[601,-302],[609,-295],[645,-299]])person(g,[u,h.height(u,v),v],-2.311,u===601?'camera':'wait')
}
