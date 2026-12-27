import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {PI,type V3} from '../../core/geometry.ts'
import {Shop,M,cast,type Item} from '../../render/workshop.ts'
import type {Update} from '../../render/rails.ts'
import type {Stage} from '../../render/stage.ts'
import {controllers,packY,packZ,switchOffset,tray} from './bench.ts'
import {sides} from './joinery.ts'

const dark=0x1f2125,caseGrey=0x30333a,ivory=0xd5d6d2,silver=0xadb2b4
cast('adaptorCase',new RoundedBoxGeometry(51,24,85,2,1.62).scale(1/51,1/24,1/85))

function adaptor(g:Shop){
  const black=0x171719
  g.shape('adaptorCase',0,5.13,0,51,23.74,85,0x222327,M.satin)
  g.shape('adaptorCase',0,-12.09,0,50.9,9.82,84.91,0x25252a,M.satin)
  g.shape('adaptorCase',0,-6.97,0,50.56,1.83,84.43,0x0d0e11,M.satin)
  // The tray is a space study. Show just the short lead to the next housing.
  const lead=(a:number,b:number,r:number,c=black)=>g.tube([0,-3.65,a],[0,-3.65,b],r,c,M.satin,'cyl')
  lead(41,44,9.48)
  lead(44,52.03,3.46)
  for(let i=0;i<5;i++)lead(44.04+i*1.33,44.87+i*1.33,8.13-.67*i,0x202123)
  for(const s of sides)g.cyl(4.13*s,-2.8,-42.57,8,.24,0x0c0c0e,M.dark,[PI/2,0,0])
}
function linkage(stage:Stage,item:Item,p:V3,draw:(h:Shop)=>void){
  const group=new T.Group(),h=new Shop(stage.catalog,stage.materials,group,0,item)
  group.position.set(...p)
  stage.moving.add(group)
  draw(h);h.finish()
  return group
}

// The recess, bodies and lever throw are working footprints until measured.
// Ports are at the rear of the shelf. A, B and C are independent DC districts.
export function controlTray(g:Shop,stage:Stage,updates:Update[]){
  g.box(tray.x,tray.y,tray.z,tray.w,tray.h,tray.d,0x52301f,M.wood)
  g.box(tray.x,tray.y+6,tray.z+tray.d/2,584,1.68,.97,0xba9955,M.steel)
  for(const x of [174,732]){
    g.box(x,-251,1092,14,188,54,0x272a2b,M.zinc)
    g.beam([x,-221,1090],[x,-342,1216],10.14,0x363732,M.zinc,11.43)
    g.box(x,-372,1122,17,7,237,0x212124,M.zinc)
  }
  controllerBank(g,stage,updates,controllers,packY,packZ,'水 瀬 川',{switches:true})
}
export function controllerBank(g:Shop,stage:Stage,updates:Update[],xs:number[],y:number,z:number,name:string,{switches,tagged}:{switches?:boolean,tagged?:boolean}){
  for(const [i,x] of xs.entries()){
    const id='ABCD'[i]
    const item=g.kit('22-018BK',[x,y,z],[138,74,125],()=>{
      for(const a of sides)for(const b of sides)g.cyl(a*55,1.3,b*48,10,2.6,0x181919,M.satin)
      g.box(0,7.51,0,136.42,10.31,123.34,caseGrey,M.satin)
      g.box(0,12.75,0,135,1.13,121.59,dark,M.zinc)
      g.box(0,24.02,0,138,21.6,125,caseGrey,M.satin)
      g.box(0,35,-53.63,136,1.1,15.08,0x393c40,M.satin)
      for(let k=-16;k<=16;k++)g.box(k*2.41,35.63,-54.34,1.48,1.41,13.74,0x101011,M.dark)
      g.box(0,35.21,7.96,133,1,106.65,dark,M.satin)
      for(const a of sides)for(const b of sides){
        g.cyl(a*59,35.62,5.6+46*b,5.04,.7,0x111314)
        g.cyl(a*59,36.03,5.6+46*b,3.36,.24,0x616367,M.zinc)
        g.box(a*59,36.21,5.6+46*b,2.871,.23,.633,0x141415,M.dark,a*b*.92)
      }
      g.sign(-23,35.843,-32,65,10.47,'N    /    STANDARD     SX',{bg:'#dfdeda',ink:'#383c40',weight:800},[-PI/2,0,0])
      g.cyl(-36,36.2,-12,3.34,1.1,0x82b051,M.lamp)
      g.cyl(-17.46,36.97,-12,5.47,2.78,0x121112,M.satin)
      g.cyl(27,37.32,9,60.41,3.76,0x111215,M.satin)
      g.cyl(27,39.32,9,56,.79,0x363a42,M.satin)
      for(let j=0;j<=12;j++){
        const a=-2.41+j*4.82/12
        g.box(27+31.3*Math.sin(a),36.1,9-31.3*Math.cos(a),1.11,.52,4.754,j>10?0xbe4024:ivory,M.satin,a)
      }
      g.cyl(-37,38.25,16,14.6,5,dark,M.satin)
      for(const [j,label] of ['FWD','OFF','REV'].entries())
        g.sign(-18.8,35.906,6.13+j*10.16,11.4,5.2,label,{bg:'#202225',ink:'#ebebdc'},[-PI/2,0,0])
      g.sign(0,23.71,62.72,91,13.48,name+'    /    '+id,{bg:'#232627',ink:'#edd3a0'})
    },0,1,[id+' 線調速器。旋鈕按目前供電指令轉動。','Power pack '+id+'. Dial follows the current drive command.'],tagged?'Throttle-'+id:undefined)
    const dial=linkage(stage,item,[x+27,y+41,z+9],h=>{
      h.cyl(0,2,0,45,6.25,silver,M.satin)
      h.cyl(0,5.15,0,34,1.23,ivory,M.satin)
      h.box(0,5.73,-14,16,5.97,29,ivory,M.satin)
      h.cyl(0,10,-24,12,8.38,silver,M.zinc)
      h.oval(0,17.755,-24,21.51,14.78,21.51,0x111116,M.lacquer)
    })
    const handle=linkage(stage,item,[x-37,y+40,z+16],h=>{
      h.cyl(0,3.69,0,13.7,11.19,silver,M.satin)
      h.box(-11.6,4.38,0,21.19,4.69,5.38,ivory,M.satin)
      h.cyl(0,9.571,0,12,.59,ivory,M.satin)
    })
    g.kit('22-082',[x+36,y+17,z-114],[51,34,85],()=>adaptor(g),0,1,undefined,tagged?'Adapter-'+id:undefined)
    updates.push(r=>{
      const t=r.trains.get(id)
      dial.rotation.y=2.41-4.82*(t&&!t.hold?Math.min(t.v,t.requested)/120:0)
      handle.rotation.y=t?-.495*t.dir:0
    })
    if(!switches||i===2)continue
    const u=x+switchOffset
    const sw=g.kit('24-840BK',[u,y,z],[23,71,116],()=>{
      g.box(0,15.857,0,23,31.64,116,caseGrey,M.satin)
      g.box(0,39.9,-31.73,23,26.31,52.32,caseGrey,M.satin)
      g.box(0,34.52,17,23,21.13,75,caseGrey,M.satin,[.301,0,0])
      g.box(0,47.41,9.3,8,1.77,45,dark,M.satin,[.301,0,0])
      g.sign(0,53.16,-35.3,14.51,14.54,String(i+1),{bg:'#222628',ink:'#ececd9'},[-PI/2,0,0])
      for(const a of sides)g.cyl(11.71,12.41,a*29,6.8,1.49,silver,M.steel,[0,0,PI/2])
    })
    const lever=linkage(stage,sw,[u,y+34,z+9.31],h=>{
      h.box(0,15,0,4.7,29.45,4.46,silver,M.satin)
      h.box(0,29.19,0,13.63,9.38,6.65,ivory,M.satin)
    })
    updates.push(r=>{lever.rotation.x=r.points.get(id)?-.373:.751})
  }
}
