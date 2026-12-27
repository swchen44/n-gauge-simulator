import {PI,type V3} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {person} from './travellers.ts'
import {Nursery} from '../01/planting.ts'
import {sides,brass,walnut,iron,linen,dark,slate,copper,typeface,windowFrame,clockFace,door,roof,chimney,flowerbox} from './craft.ts'
import {circuits,chaletStop} from './tracks.ts'
import {belvedere} from './belvedere.ts'
import {departures} from './press.ts'
import {railPrint} from './posters.ts'
import {bin,valleyQueue,mountainQueue,galleryLobby} from './waiting.ts'
import {lampParts,scraps,slattedSeat} from './fittings.ts'
import {carts} from './baggage-plan.ts'
import {trolley} from './baggage.ts'

export const quay=3.65,centre=-835
const blue=0x174269,ink='#f2f3ed',bg='#163a65',alu=0xa9afa6
function board(g:Shop,x:number,y:number,z:number,name:string,w=31,post=true){
  g.kit('sbb-sign',[x,y,z],[w,post?16:5.23,1],()=>{
    const h=post?13.28:0
    g.box(0,h,0,w+.72,5.51,.89,iron,M.steel)
    for(const s of sides){
      if(post)g.box((w*.411)*s,h*.5,0,.71,h+1.99,.83,alu,M.zinc)
      g.sign(0,h,.491*s,w,5.24,name,{ink,bg,font:'Arial',size:69,weight:700},s===1?0:PI,1)
    }
  }).materials=scraps.sign(w+.72)
}
function lamp(g:Shop,stage:Stage,x:number,z:number){
  g.kit('laterne',[x,0,z],[3.8,23,4.2],()=>{
    g.cyl(0,10.11,0,.8,20.3,iron,M.steel)
    g.cyl(0,1.68,0,1.47,3.39,0x756d5c,M.zinc)
    g.cyl(0,19.28,0,.98,1.32,alu,M.zinc)
    g.oval(0,20.74,0,2.21,2.73,2.21,0xffdd9d,M.lamp)
    g.shape('cone',0,22,0,4.51,.97,4.51,0x40574e,M.steel)
    g.cyl(0,21.53,0,4.69,.16,linen,M.zinc)
    stage.light(g.world(0,20.5,0),37)
  }).materials=lampParts(20.3)
}
function platform(g:Shop,p:V3,w:number,d:number,h=quay,back=false,cover=false,end=0){
  const item=g.kit('bahnsteig',p,[w,h+8,d],()=>{
    g.box(0,(h-10)/2,0,w,h+9.62,d-1.3,0x8e8275,M.ashlar)
    g.box(0,h-.54,0,w,1.08,d-.19,0xa59e8c,M.platform)
    const n=Math.ceil(w/14.72)
    for(const s of sides){
      const z=(d/2-1.12)*s
      if(s===-1&&back)continue
      g.box(0,h-1.46,z+s*.66,w,1.83,1.17,0x594e42,M.concrete)
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5)
        g.box(x,h-.39,z,w/n-.106,.91,2.25,i%2?0xc4b9a2:0xb8af9d,M.concrete)
        g.box(x,h-2.95,z+s*.52,w/n-.19,2.02,1.27,0x877d6e,M.concrete)
        if(i%2===0)g.box(x,h-2.19,z+s*1.22,2.66,.68,.57,0x3e3c32,M.dark)
      }
      g.box(0,h+.036,z-s*1.69,w,.091,.84,0xe8deb4,M.tactile)
      g.box(0,h+.017,z-s*2.49,w,.062,.23,0xe3b44f,M.paint)
    }
    for(const s of sides)if(!end||end===s)for(let j=0;j<4;j++){
      const lh=h-1.59-j*2.25
      g.box((w/2+1+j*2.13)*s,(lh-8)/2,0,2.21,lh+8,d*.69,0x9d907f,M.concrete)
    }
  })
  item.materials=[{sku:'masonry',qty:(w+d)*.000024},{sku:'shed',qty:w*d*.00000114}]
  if(cover)item.underCover=true
}
function canopy(g:Shop,stage:Stage,L:number,w:number,c:number,posts:number){
  const h=20.11
  for(const s of sides){
    g.box(0,h+1.69,s*w/4,L+1,.77,w/2+.49,c,M.zinc,[.127*s,0,0])
    g.box(0,h+.98,s*w/2,L+.99,1.09,.78,tint(c,.68),M.steel)
    g.box(0,h+.48,s*w*.314,L,.96,.7,0x696558,M.steel)
  }
  g.tube([-L/2,h+2.61,0],[L/2,h+2.61,0],.95,0x696e65,M.zinc)
  for(let i=0;i<posts;i++){
    const x=(L-15)*(i/(posts-1)-.5)
    g.box(x,1.36,0,2.21,2.72,2.21,0x827964,M.concrete)
    g.box(x,h*.5,0,1.34,h,1.26,tint(c,.79),M.steel)
    for(const t of sides){
      g.beam([x,h-6,0],[x,h+.63,w*.36*t],.81,tint(c,.79),M.steel)
      g.box(x,h+.66,t*w/4,1.09,1.24,w/2,c,M.steel,[.127*t,0,0])
      g.box(x,h-1.27,t*w*.32,3.71,.56,1.02,0xffdaa2,M.lamp)
    }
    stage.light(g.world(x,h-1.22,w*.33),32)
  }
  const ribs=Math.ceil(L/3.11)
  for(let j=0;j<=ribs;j++){
    const x=L*(j/ribs-.5)
    for(const t of sides)g.box(x,h+2.11,t*w/4,.21,.32,w/2+.22,tint(c,1.26),M.zinc,[.127*t,0,0])
  }
  for(const k of sides){
    g.box(L*k*.248,h-.94,2.2,.27,3.74,.61,iron,M.steel)
    clockFace(g,L*k*.248,h-3.59,2.2,5.48)
  }
}
export function benchSeat(g:Shop,x:number,z:number,yaw=0){
  g.at([x,.03,z],yaw,()=>{
    g.shadow(0,.078,0,17.89,7.72,.59)
    for(const s of sides){
      const px=5.07*s
      g.box(px,.227,0,.85,.418,3.95,iron,M.steel)
      g.box(px,2.43,0,.67,.429,3.68,iron,M.steel)
      for(const k of sides){
        g.beam([px,.336,k*1.61],[px,2.46,k*1.17],.489,iron,M.steel)
        g.cyl(px,.444,k*1.736,.26,.09,brass,M.zinc)
      }
      g.box(px,4.06,-1.984,.611,3.83,.51,iron,M.steel,[-.149,0,0])
      for(let j=0;j<2;j++)g.cyl(px,4.41+j*1.38,-1.491-j*.21,.195,.089,brass,M.zinc,[PI/2-.149,0,0])
    }
    g.box(0,1.71,-1.493,10.38,.49,.46,iron,M.steel)
    for(let i=-1;i<=1;i++)g.box(0,2.83,i*1.17,14,.53,1.08,tint(0x885b3d,1+.04*i),M.wood)
    for(let i=0;i<2;i++)g.box(0,4.41+i*1.38,-1.74-i*.21,14,1.22,.46,0x855535,M.wood,[-.149,0,0])
  })
}
function tickets(g:Shop,x:number,z:number){
  g.kit('billet',[x,0,z],[6.16,13.22,4.85],()=>{
    g.box(0,6.42,0,6.16,12.73,4.27,0xa7352c,M.satin)
    g.box(0,8.75,2.14,4.95,5.56,.43,iron,M.steel)
    g.sign(0,9.71,2.38,4.42,2.43,'Tickets',{bg:'#14355c',ink:'#f4f5ec',size:48},0,2)
    for(let i=-1;i<=1;i++)g.box(i*1.21,7.29,2.45,.97,.58,.38,alu,M.steel)
    g.box(0,4.73,2.26,4.32,.72,.86,dark,M.steel)
    g.box(0,.43,0,6.29,.86,4.33,iron,M.steel)
    g.box(0,12.81,.09,6.24,.46,4.57,0xbe4333,M.zinc)
    g.box(-.91,4.63,2.707,1.92,.37,.28,linen,M.paper)
    g.box(.63,2.97,2.16,3.37,.38,.17,0xd9b280,M.zinc)
  }).materials=scraps.tickets()
}

function stationHouse(g:Shop,stage:Stage){
  const cedar=0x975d37,tile=0xa65238,paint=0xeae1cc
  g.kit('37410',[centre,quay,490],[305,62,65],()=>{
    g.shadow(0,.19,0,332,90,.82)
    g.at([20,0,0],0,()=>{
      g.box(0,10.26,0,92,20.58,48,paint,M.stucco)
      g.box(0,29.56,0,92.45,18.1,48.36,cedar,M.timberWall)
      g.box(0,1.6,0,93.23,2.67,49.25,0xa39d8c,M.concrete)
      g.box(0,20.01,0,93.61,1.02,49.62,dark,M.wood)
      g.box(0,37.84,0,93.61,1.43,49.62,walnut,M.wood)
      g.at([0,0,0],PI/2,()=>roof(g,38.49,48,92,21.53,tile,6.45,walnut,cedar))
      chimney(g,-27.82,42.51,-8.14,13.71,0xad9179)
      for(const t of sides){
        g.at([0,0,t*24.08],t===1?0:PI,()=>{
          for(const k of [-1.5,-.5,.5,1.5])windowFrame(g,k*19.21,29.68,7.93,8.72,18+k*4,0x463127,t>0,linen,.21)
          for(const k of sides)windowFrame(g,k*6.31,49.15,4.86,6.29,k,0x463127,false,linen)
          for(const k of [-1,0,1])door(g,-12.31+13.68*k,.72,8.91,14.22,k===0?0x416057:dark)
          for(const k of [15,29.36])windowFrame(g,k,10.31,8.21,7.61,31+k,0,false,walnut)
          g.box(0,39.83,.76,32.34,5.74,.9,0x3b3023,M.wood)
          g.sign(0,39.83,1.28,31.9,5.27,'FALKENTAL',{font:typeface,bg:'#e9e4ce',ink:'#233444',border:'#604634',size:78},0,1)
          g.box(18.34,4.72,1.73,17.67,1,3.65,0x776049,M.wood)
          g.sign(22.06,16.09,.57,19.53,2.71,'BILLETTE',{bg,ink,size:52})
          for(const k of sides){
            const x=k*39.12
            g.box(x,10.34,.67,7.13,10.6,.93,dark,M.wood)
            g.sign(x,10.34,1.17,6.71,10.21,k===1?'ALPEN':'Fahrplan',
              {bg:'#ead7a1',size:246,art:k===1?((c,w,h)=>railPrint(c,w,h,1)):departures})
            g.box(x*.72,17.18,1.08,4.18,.79,1.73,linen,M.zinc)
            g.box(x*.72,16.68,1.12,3.81,.54,1.53,0xffdf9c,M.lamp)
          }
          for(let j=0;j<3;j++)g.box(-12.57,1.09-.37*j,2.17+1.33*j,40.59,.49,1.79,0xb1a693,M.concrete)
        })
        g.at([t*46.16,0,0],-t*PI/2,()=>{
          for(const j of [-1,1])windowFrame(g,j*12,10.35,6.74,8.44,11+j,0,false,walnut,.28)
          g.sign(0,29,.37,23.52,4.31,'FALKENTAL',{bg:'#f1ead4',ink:'#233445',font:typeface,size:58})
          g.box(0,24.52,.86,12,1.28,1.24,dark,M.wood)
          clockFace(g,0,20.4,1.11,7.14)
        })
      }
    })
    g.at([104,.46,-4],0,()=>{
      g.box(0,8.53,0,67.31,17.21,38.14,0xb7936d,M.timberWall)
      g.box(0,1.41,0,70.47,2.89,43.57,0x887865,M.ashlar)
      roof(g,17.28,67.31,38.14,8.63,tile,4.74,walnut,cedar)
      for(const t of sides)g.at([0,0,19.14*t],t===1?0:PI,()=>{
        for(const k of sides)door(g,k*9.76,2.96,16.33,12.31,dark,false)
        g.box(0,16.11,1.48,45.38,.68,.91,iron,M.steel)
        g.sign(24.66,11,.12,9.86,4.51,'POST',{bg:'#f0b930',ink:'#151f19',size:43})
        g.box(0,2.2,4.73,51.8,1.51,10.17,0x957657,M.wood)
        for(let j=-2;j<=2;j++)g.box(j*11.43,1.09,8.66,1.44,2.05,1.52,dark,M.wood)
      })
    })
    g.at([-87,0,8],0,()=>{
      canopy(g,stage,121,35,0xb6bdb4,5)
      for(const t of [-39,3,39])benchSeat(g,t,-4.57)
      for(const t of sides)g.at([60*t,0,0],-t*PI/2,()=>board(g,0,17.47,1.56,'Falkental',24,false))
      for(let i=0;i<33;i++)g.box(-61+i*2.24,3.2,-14.75,.73,6.4,1.05,0xc1c5b7,M.wood)
      g.box(-25,6.22,-14.75,73,1.11,1.21,0x9ea69b,M.wood)
    })
    tickets(g,-35,18)
    tickets(g,-35,24.87)
    person(g,[-84,.32,3.61],.03,'sit')
    person(g,[-128,.32,3.61],.06,'read')
    for(const t of sides)stage.light(g.world(-4,17.36,t*27.6),57)
  })
}
function info(g:Shop,x:number,z:number,route:string,time:string,platform:number){
  const w=24.12
  g.kit('sbb-sign',[x,0,z],[w,16.81,1.19],()=>{
    for(const t of sides)g.box(t*10.19,7.8,0,.55,15.68,.64,iron,M.steel)
    g.box(0,13.74,0,w,6.22,1.1,blue,M.steel)
    for(const s of sides)g.at([0,13.74,s*.61],s===1?0:PI,()=>{
      g.sign(-9.36,0,0,4.98,5.82,String(platform),{bg,ink,size:43},0,1)
      g.sign(2.28,0,0,18.62,5.75,route,{ink:'#ffcb7e',bg:'#121c21',size:53,secondary:time},0,1)
    })
  }).materials=scraps.sign(w,6.22)
}
function village(g:Shop,stage:Stage){
  platform(g,[centre,0,590],389,14.58)
  platform(g,[centre,0,497],392,105.12,quay,true)
  g.at([centre,quay,0],0,()=>{
    for(const x of [-188,-99,35,118,185])lamp(g,stage,x,590)
    for(const x of [-186,-131,0,89,183])lamp(g,stage,x,536.7)
    for(const x of [-152,152])board(g,x,0,590,'Falkental')
    board(g,-121,0,532,'Falkental')
    board(g,133,0,529,'Falkental')
    info(g,-69,590,'Belvedere','RE  10 : 16',1)
    info(g,84,540,'Felsgalerie','R   10 : 19',2)
    for(const t of carts.slice(0,3))trolley(g,t)
    for(const x of [-51,-34,26,63,86]){
      g.kit('bahnbench',[x,0,590],[14,6,4],()=>benchSeat(g,0,0)).materials=slattedSeat()
    }
    for(const x of [-128,40,162])bin(g,x,590)
    for(const x of [-73,34,140])bin(g,x,532)
    valleyQueue(g)
    g.kit('way',[9,0,444.7],[52,10.1,18.81],()=>{
      for(let j=0;j<7;j++)g.box(0,-2.06-j*1.42,-1.43-j*2.58,52,1.62,2.7,0x9c8f7a,M.concrete)
    },0,.0194)
  })
  stationHouse(g,stage)
  const n=new Nursery(g,44524)
  for(const x of [-179,-151,-75,36,71,145,178]){
    g.kit('trough',[centre+x,quay,454],[21,2.7,6],()=>{
      g.box(0,1.3,0,21,2.61,6,0xa98765,M.ashlar)
      flowerbox(g,0,2.43,0,20.68,x+250)
    }).materials=[{sku:'flowers',qty:.065}]
    n.bush(centre+x,quay,463,6.19,3.91)
  }
  // Reflections off the wall, canopy and opposite platform as seen through
  // a real carriage window, with the second platform occluding the track.
  stage.reflections.add([centre,17,619],0,480,53,19,26)
  stage.reflections.add([centre,17,611],PI,480,53,19,26)
  stage.reflections.add([centre,17,569],0,480,53,19,26)
  stage.reflections.add([centre,17,561],PI,480,53,19,26)
}
function smallStation(g:Shop,stage:Stage,which:number){
  const c=circuits[which],p=c.path.at(c.stop.s),name=c.stop.title[1],underground=which===0
  const L=c.stop.length,h=3.49,z=underground?-28.76:-31.64,d=underground?25.91:31.43
  const first=g.catalog.items.length
  g.along(p,()=>{
    if(underground)platform(g,[0,0,z],L,d,h,true,true)
    else{
      const {width:w,along:x}=chaletStop
      for(const side of sides){
        const gap=L*.5-w*.5-side*x
        platform(g,[side*(L-gap)/2,0,z],gap,d,h,true,false,side)
      }
      belvedere(g,stage,h)
    }
    g.at([0,h,z],0,()=>{
      for(const s of sides){
        board(g,(L*.5-(underground?38:17))*s,0,-2.89,name)
        if(underground||s<0)info(g,underground?s*(L*.36-33):-143.61,underground?-2.93:1.34,s===1?'Falkental':'Belvedere','R   10 : 18',1)
      }
      if(!underground)g.kit('halle',[-88,0,-2.85],[136,24,20.46],()=>canopy(g,stage,136,20.46,copper,6)).materials=scraps.roof(136,20.46)
      else for(let k=-6;k<=6;k++){
        g.box(k*42,23.01,-11.68,1.56,46.19,1.77,0x625848,M.ashlar)
        g.box(k*42,21.23,-6.92,1.4,1.15,11.23,iron,M.steel)
        g.box(k*42,19.88,-1.86,5.34,1.04,1.72,0xf4c78a,M.softbox)
        g.box(k*42,19.49,-1.81,5.52,.58,1.81,0xffdea2,M.lamp)
        stage.light(g.world(k*42,18.26,-1.91),54)
      }
      for(let k=-2;k<=2;k++)g.kit('bahnbench',[(underground?12:-88)+k*(underground?21.46:24.2),0,-5.1],[14,6,4],()=>benchSeat(g,0,0)).materials=slattedSeat()
      tickets(g,underground?-63:-165,-6.22)
      trolley(g,carts[underground?3:4])
      if(underground)galleryLobby(g)
      else{
        for(const x of [-191,-17,111,193])lamp(g,stage,x,3.67)
        for(const x of [-154,-55,185])bin(g,x,-4.86)
      }
      mountainQueue(g,underground)
    })
  })
  if(underground)for(const item of g.catalog.items.slice(first))item.underCover=true
  else stage.reflections.add([p.x,p.y+17,p.z-4],PI,L,53,19,26)
}
export function stations(g:Shop,stage:Stage){
  village(g,stage)
  smallStation(g,stage,0)
  smallStation(g,stage,1)
  g.finish()
}
