import {PI,TAU,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {courtyard,summitFlag} from './highgate.ts'
import {loft,parapet,vents} from './campanile.ts'
import {peak,squareFloor} from './relief.ts'
import {sides,brass,dark,iron,walnut,copper,slate,roof,windowFrame,door,clockFace,lantern} from './craft.ts'

const sand=0xb09e82,old=0xd9c7a1,white=0xebe3c8
function cross(g:Shop,h:number){
  g.cyl(0,h,0,.63,8.77,brass,M.steel)
  g.tube([-2.33,h+1.31,0],[2.33,h+1.31,0],.58,brass,M.steel)
  g.oval(0,h-2.91,0,2.69,2.69,2.69,brass,M.steel)
}
function roundWindow(g:Shop,x:number,y:number,width:number,height:number,glazed:boolean){
  const r=width*.5,h=height-r
  g.at([x,y,0],0,()=>{
    g.box(0,h*.5,.22,width,h,.56,0x28241d,M.wood)
    g.cyl(0,h,.18,width,.49,0x27231c,M.wood,[PI/2,0,0])
    if(glazed){
      for(let k=-1;k<=1;k++){
        const H=h+Math.sqrt(r*r-(width*k/3)**2)*.73
        g.box(k*width/3,H/2,.56,width*.269,H,.29,k===0?0xcd9550:0x58696b,M.window)
      }
      for(let j=1;j<=3;j++)g.box(0,j*.25*h,.86,width,.39,.54,iron,M.zinc)
    }else{
      door(g,0,0,width-.21,h,walnut,false)
      for(let j=-3;j<=3;j++)g.tube([0,h,.66],[r*Math.sin(j*.38),h+r*Math.cos(j*.38),.66],.32,brass,M.zinc)
    }
    for(const t of sides)g.box(t*(r+.47),h*.5,.85,1.12,h,1.61,old,M.ashlar)
    for(let j=0;j<13;j++){
      const a=(j+.5)*PI/13
      g.box((r+.51)*Math.cos(a),h+(r+.51)*Math.sin(a),.89,1.16,PI*(r+.49)/13-.073,1.75,
        j%2?old:sand,M.concrete,[0,0,a])
    }
    g.box(0,-.45,.92,width+3,1.09,2.02,sand,M.concrete)
  })
}
// A masonry shaft below an open, timber-framed lantern. The bell, clapper,
// yoke, standing seams and lantern roof remain separate solid objects.
function tower(g:Shop,x:number,z:number,y:number,h:number,d:number,stone:boolean){
  g.at([x,y,z],0,()=>{
    const w=d/2
    g.box(0,h*.5,0,d,h,d,stone?0xb1a289:white,stone?M.ashlar:M.stucco)
    for(const t of [0,1,2,3])g.at([0,0,0],t*PI/2,()=>{
      g.at([0,0,w],0,()=>{
        for(const k of sides)g.box((w-1.25)*k,h*.5,.43,2.51,h,.96,old,M.ashlar)
        clockFace(g,0,h-12,.95,d*.536,0x624b2f)
        g.sign(0,h-24,.82,d*.43,3.39,stone?'MDLXXXII':'ANNO 1781',{bg:'#d5c4a5',ink:'#5e4231',size:34})
        if(!stone&&t===0)roundWindow(g,0,.84,d*.389,17,false)
        roundWindow(g,0,stone?28:31,4.6,11.35,true)
        g.box(0,h-19,.73,d+2,1.62,1.97,sand,M.concrete)
      })
    })
    for(const [u,v,b] of [[2,5,1.74],[16,1.42,1.65],[h-1,2.3,2.58],[h+.61,1.56,4.22],[h+2.1,1.21,2.71]]){
      g.box(0,u,0,d+b,v,d+b,u>h?0x62584a:0x998970,M.ashlar)
    }
    const A=h+2.85,H=d*.63
    g.at([0,A,0],0,()=>loft(g,d))
    const D=d*1.32
    g.shape('onion',0,A+H+2+D*.519,0,D,D*1.038,D,copper,M.copper)
    const level=A+H+2+D*1.038
    g.shape('finial',0,level+2.55,0,4.45,5.83,4.45,brass,M.steel)
    cross(g,level+6.73)
  })
}
function cone(g:Shop,y:number,r:number,h:number,c:number,sides=12){
  for(let j=0;j<sides;j++){
    const at=(k:number,u:number,v:number):V3=>[u*Math.sin(TAU*k/sides),v,u*Math.cos(TAU*k/sides)]
    g.face([at(j,r,y),at(j+1,r,y),at(j+1,.24,y+h),at(j,.24,y+h)],tint(c,1+.058*Math.cos(j*3)),M.copper)
    g.beam(at(j,r,y),at(j,.24,y+h),.41,tint(c,.81),M.copper)
    g.beam(at(j,r,y),at(j+1,r,y),.46,tint(c,.74),M.copper)
  }
  g.cyl(0,y-.43,0,r*1.89,1.21,dark,M.timberWall)
  g.shape('finial',0,y+h+1.14,0,2.34,4.17,2.34,brass,M.steel)
}
function keep(g:Shop,x:number,z:number,h:number,r:number){
  g.at([x,0,z],0,()=>{
    parapet(g,h,r)
    cone(g,h+1,r+3.11,r*2.17,0x43544e)
  })
}
export function castle(g:Shop,stage:Stage){
  const part=g.kit('burg',[814,peak,-355],[149,139,106],()=>{
    courtyard(g,stage)
    g.shadow(0,.43,0,109,68,.66)
    g.box(-11,22.71,-8,67,45.5,39.6,0xd9c6a2,M.stucco)
    g.at([-11,.18,-8],0,()=>{
      roof(g,45,67,39.6,19.37,0x75452e,3.5,walnut,old,M.stucco)
      vents(g)
      for(const s of sides)g.at([0,0,s*19.83],s===1?0:PI,()=>{
        for(let k=-2;k<=2;k++){
          roundWindow(g,13*k,28.12,5.43,10.73,true)
          if(k===0)roundWindow(g,0,.52,9.12,16.11,false)
          else windowFrame(g,13*k,14.7,5.03,8.48,k+11,0,false,dark)
        }
        g.box(0,23,0,68,1.06,1.43,sand,M.ashlar)
        g.box(0,42,0,68,2.84,1.6,0xb59972,M.ashlar)
      })
      for(const t of sides)g.box(t*33.42,22,19.68,3.72,45,1.59,sand,M.ashlar)
    })
    keep(g,-50,-9,68,11.81)
    tower(g,36,-11,0,66,26,true)
    keep(g,-38,31,31,7.6)
    summitFlag(g)
    stage.light(g.world(16,7.12,23),37)
  },-.108)
  part.materials=[{sku:'masonry',qty:.056},{sku:'shed',qty:.042},{sku:'greenhouse',qty:.0026}]
}

export function church(g:Shop,stage:Stage,x:number,z:number,yaw:number){
  const part=g.kit('kirche',[x,squareFloor,z],[142,130,62],()=>{
    g.box(0,1.4,0,142,2.86,62,0x9c8d76,M.ashlar)
    g.box(4,23.26,0,100,41,43,white,M.stucco)
    g.cyl(51,22.13,0,42.34,39,white,M.stucco)
    g.at([51,0,0],0,()=>cone(g,41.21,23.48,18,0x534c42,16))
    g.at([4,0,0],0,()=>roof(g,43.63,100,43,22.66,slate,3.23,dark,old,M.stucco))
    for(const s of sides)g.at([3,0,21.58*s],s===1?0:PI,()=>{
      g.box(0,4.12,0,101,4.33,1.43,sand,M.ashlar)
      for(let i=-2;i<=2;i++){
        roundWindow(g,i*18,14.25,7.17,20.53,true)
        for(const t of [-1,1])g.box(i*18+t*8.86,19.35,.72,1.19,35.29,2.78,old,M.concrete)
      }
    })
    tower(g,-52,0,2.84,63.4,24.64,false)
    for(let j=0;j<4;j++)g.box(-52,j*.69+.39,23-j*2.95,17.8,.85,3.23,0x9b917b,M.concrete)
    for(const k of sides)lantern(g,stage,-52+k*10,2.17,23,14.67)
    cross(g,68.2)
  },yaw)
  part.materials=[{sku:'shed',qty:.041},{sku:'masonry',qty:.022},{sku:'greenhouse',qty:.0047}]
}
