import * as T from 'three'
import {PI} from '../../core/geometry.ts'
import {Shop,M,cast,type Item} from '../../render/workshop.ts'
import {mincho,sides} from './joinery.ts'
import type {Stage} from '../../render/stage.ts'
const trim=0x674231,inset=0x413028,pale=0xe2ddc7,metal=0xa78859

// Broad translucent screens with the frames and rails projecting from the
// painted wall. There is no bitmap landscape outside the room.
export function shoji(g:Shop){
  g.at([0,685,7],0,()=>{
    g.box(0,0,17,2254,1283,34,inset,M.veneer)
    g.box(0,0,38,2168,1212,17,0xc2d1ce,M.ricePaper)
    for(const s of sides){
      g.box(s*1118,0,38,48,1287,61,trim,M.veneer)
      g.box(0,s*634,38,2260,34,71,trim,M.veneer)
      g.box(0,s*592,51,2193,15,22,trim,M.veneer)
    }
    g.box(0,-651,68,2326,27,144,0x805839,M.veneer)
    for(let j=-10;j<=10;j++){
      const post=j%5===0
      g.box(108.7*j,0,post?57:48,post?26:9,1197,post?31:16,post?trim:0x877259,M.veneer)
    }
    for(let j=-4;j<=4;j++)g.box(0,j*129,49,2184,10,17,0x816b52,M.veneer)
    for(const x of [-171,171])g.box(x,-246,63,12,89,9,inset,M.veneer)
  })
}

cast('clockRim',new T.CylinderGeometry(.5,.5,1,72))
export function regulator(g:Shop){
  g.at([0,796,9],0,()=>{
    const spindle=(z:number,d:number,h:number,c:number,m:number)=>g.shape('clockRim',0,0,z,d,h,d,c,m,[PI/2,0,0])
    spindle(27,497,57,inset,M.veneer)
    spindle(58,476,13,metal,M.steel)
    spindle(69,460,12,0x303735,M.veneer)
    spindle(76,443,5,0xe4e1cc,M.paper)
    for(let i=0;i<60;i++){
      const a=PI*i/30
      const major=i%5===0
      g.box(195*Math.sin(a),195*Math.cos(a),80,major?9.1:4,major?32:13,3,0x303331,M.satin,[0,0,-a])
      if(major)g.sign(150*Math.sin(a),150*Math.cos(a),81,49,32,String(i/5||12),{bg:'#e4e1cc',ink:'#202622',weight:700})
    }
    for(const [a,r,z,width,c] of [[-1.008,115,87,17,0x282b27],[1.045,177,94,10,0x2e2b28],[2.72,184,99,4,0xa03c2e]])
      g.box(r*.41*Math.sin(a),r*.41*Math.cos(a),z,width,r*1.18,5,c,M.satin,[0,0,-a])
    spindle(102,28,9,metal,M.zinc)
  })
}
export function enamel(g:Shop,y:number){
  for(let j=0;j<3;j++){
    g.at([(j-1)*1163,y,17],0,()=>{
      const w=j===1?993:824,h=j===1?424:354
      for(const x of [-.34*w,.34*w])g.box(x,0,-.73,34,h+67,28,0x574336,M.veneer)
      g.box(0,0,13,w+19,h+19,24,0x354240,M.zinc)
      g.box(0,0,26,w+5,h+5,5,0xede3c7,M.ricePaper)
      g.sign(0,0,29,w-14,h-14,['木 曽','水 瀬 川','杉 峠'][j],
        {bg:['#265241','#773822','#2e495b'][j],ink:'#ece3c9',border:'#d1c6a6',font:mincho,size:220,secondary:['KISO','MINASEGAWA','SUGITOGE'][j]})
      for(const s of sides)for(const t of sides)g.cyl(s*(w*.5-32),t*(h*.5-29),32,13,8,metal,M.zinc,[PI*.5,0,0])
    })
  }
}
export function roomLighting(stage:Stage,item:Item,w:number,h:number,d:number){
  const lid=new T.Group(),g=new Shop(stage.catalog,stage.materials,lid,0,item)
  stage.wall(lid,new T.Plane(new T.Vector3(0,1,0),-(h-193)))
  g.box(0,h+20,0,w,40,d,pale,M.gallery)
  for(const [x,z,length,depth] of [[-775,-330,3680,590],[390,1210,3200,310]]){
    const n=length>3400?4:3
    g.box(x,h-74,z,length+53,105,depth+53,0xc5bbb0,M.zinc)
    g.box(x,h-129,z,length+19,9,depth+19,0x68665e,M.satin)
    for(let j=0;j<n;j++){
      const step=length/n,u=(j+.5-n/2)*step+x
      g.box(u,h-133,z,step-8,17,depth,0xfff6e1,M.softbox)
    }
  }
  g.finish()
}
