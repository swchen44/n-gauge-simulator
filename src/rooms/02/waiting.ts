import {scraps} from './fittings.ts'
import {PI} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {person,type Action} from './travellers.ts'
import {sides,brass,iron,linen,clockFace} from './craft.ts'
import {railPrint} from './posters.ts'
import {reader} from './room.ts'

// Coordinates across each waiting area are in its own frame. The two
// mountain platforms face local +Z, which is north in the room.
type Party=[x:number,z:number,action:Action,turn?:number,shirt?:number]
function travellers(g:Shop,party:Party[]){
  for(const [x,z,action,turn=0,shirt] of party){
    const sitting=action==='sit'||action==='read'
    const reading=x===-54.9 && action==='read'
    const traveller=person(g,[x,sitting?.32:.082,z],turn,action,shirt,reading?
      reader.name:action==='camera'?['等列車進站的攝影者','Waiting for a train photograph']:undefined)
    if(reading&&traveller)traveller.inspection=reader
  }
}

export function valleyQueue(g:Shop){
  travellers(g,[
    [-176,592.13,'bag',.12],[-162.4,586.52,'walk',-1.75],
    [-141,593.29,'wave',.41,0x943a29],[-137.1,593.66,'child',-.04],
    [-108,586.5,'phone',2.34],[-93,590.2,'guard',.49],
    [-77,593.55,'travel',-.85],[-64,586.67,'camera',-2.58],
    [-54.9,589.8,'read',.036,0x954226],[-39,590,'sit',.09],[-34.6,590,'sit',-.17],
    [-36,586.4,'walk',1.81],
    [3.3,589.74,'wait',-.77],[8.2,591.1,'ticket',1.63],
    [22.5,586.62,'bag',3.1],[30.18,589.84,'sit',-.02],
    [43.5,592.27,'phone',-.93],[55.65,586.38,'walk',1.32],
    [62.42,589.84,'read',.012],[82.87,590,'sit',.1],
    [88.23,586.41,'wait',-2.89],[104.31,591.19,'ticket',.446],
    [117,586.75,'bag',2.71],[141.5,592.54,'camera',-.69,0x3b5a6b],
    [155.82,586.45,'travel',2.85],[174.1,591.48,'walk',.91],
    [-169.6,540.42,'ticket',.29],[-151.11,539.7,'clerk',-1.32],
    [-145.2,541.4,'travel',1.16],[-117.6,533.05,'walk',1.62],
    [-87.96,542.2,'wait',.88],[-82.08,543.19,'child',1.86],
    [-57.33,536.61,'camera',.27],[-47.23,534.72,'clerk',-1.79],
    [-26,541.42,'bag',.59],[-17,538.13,'walk',1.18],
    [9.15,533.88,'travel',.016],[24.64,540.57,'wave',-.2,0xbd8428],
    [29.98,542.1,'camera',.117],[54,544.48,'guard',-.51],
    [64.38,541.66,'wait',-.96],[99,537.15,'ticket',1.69],
    [130,534.21,'walk',-1.67],[143.94,542,'wait',-.06],
    [154.82,536.17,'phone',.81],[178,542.33,'walk',.822],
    [-35.2,526.13,'wait',PI],[-7.91,523.22,'bag',3.11],
    [6.14,521.18,'child',2.32],[9.95,522.4,'ticket',2.93],
    [41.83,521.93,'wait',-2.85]
  ])
}

export function mountainQueue(g:Shop,inside:boolean){
  travellers(g,inside?[
    [-248,3.57,'travel',.32],[-216,-2.91,'phone',-.61],
    [-179,6.01,'camera',-.46],[-146,3.44,'bag',1.29],
    [-138,4.83,'wait',-.37],[-111,-1.54,'walk',1.72],
    [-86,3.15,'travel',-.757],[-63,-.17,'ticket',3.12,0x3c5767],
    [-49.75,6.61,'guard',.18],[-33,-5.26,'read',.01],
    [-15.4,4.55,'wave',-.42],[-10.4,-5.1,'sit',-.116],
    [1.64,2.11,'travel',1.63],[12.72,-5,'read',-.13,0x2f666c],
    [30.41,-5.21,'sit',-.16,0x964231],[35.91,-5.1,'sit',.179],
    [44.32,3.09,'child',.48],[48.26,4.48,'camera',.17,0xbd8624],
    [56.19,-5.16,'sit',-.18,0xae8132],
    [103.73,6.24,'bag',.514],[144.27,-2.72,'wait',.62],
    [169.18,4.16,'walk',1.64],[201,-4.1,'travel',1.48],
    [234,2.79,'wait',-1.48],[240.64,4.04,'phone',.73]
  ]:[
    [-179,4.63,'walk',-1.56],[-164.94,-.4,'wait',PI],
    [-134.8,-5.12,'read',.13],[-121.85,4.68,'camera',-.11],
    [-108.74,-5.1,'sit',-.087],[-88.55,-5.17,'sit',.04,0xaa5035],
    [-74.6,5.23,'guard',-.41],[-47.3,2.59,'travel',1.34],
    [-42,-5.27,'read',.11,0x2c555e],[-29,7.93,'bag',-.72],
    [32.5,5.32,'camera',.43],[87,6.47,'walk',1.71],
    [154,4.62,'bag',-.2],[179.5,-2.54,'phone',1.27]
  ])
}

const steel=0x6c7973
export function bin(g:Shop,x:number,z:number,a=0){
  g.kit('korb',[x,0,z],[3.94,6.24,3.94],()=>{
    g.cyl(0,.29,0,2.76,.58,iron,M.steel)
    g.cyl(0,2.36,0,3.51,4.31,steel,M.steel)
    g.cyl(0,4.52,0,3.71,.23,0x999a90,M.steel)
    g.cyl(0,4.62,0,3.08,.24,0x211f1e,M.dark)
    for(const t of sides)g.box(1.69*t,4.84,0,.31,1.94,1.18,steel,M.steel)
    g.shape('cone',0,5.95,0,3.91,.71,3.91,steel,M.zinc)
    g.cyl(0,5.64,0,4.01,.13,linen,M.zinc)
    g.sign(0,2.12,1.79,1.64,1.64,'♻',{size:32,ink:'#e9e3c8',bg:'#30503c'})
    g.shadow(0,.08,0,6,5,.65)
  },a).materials=scraps.barrel()
}

function printCase(g:Shop,x:number,first:number){
  g.kit('plakat',[x,0,-10.49],[31.36,17.78,1.76],()=>{
    g.box(0,9.5,0,31.36,15.72,.76,iron,M.steel)
    g.box(0,9.51,.4,30.74,15.12,.24,0xdfd6bd,M.paint)
    for(const t of sides){
      g.box(14.34*t,8.01,-.13,.7,16.04,.86,steel,M.steel)
      g.box(14.34*t,.28,0,1.23,.56,1.29,iron,M.steel)
      g.box(0,9.51+7.63*t,.53,31.4,.33,.6,steel,M.zinc)
    }
    for(let i=-1;i<2;i++){
      const p=(first+i+4)%4
      g.sign(i*9.97,9.56,.548,9.32,12.43,'Travel · '+p,{size:119,art:(c,w,h)=>railPrint(c,w,h,p)},0,1)
      g.box(i*9.97,2.69,.57,3.61,.34,.08,brass,M.zinc)
    }
    g.box(0,17.34,.36,31.6,.73,1.78,iron,M.zinc)
    g.box(0,16.96,1,29.37,.34,.67,0xffebb4,M.lamp)
  }).materials=scraps.poster()
}

export function galleryLobby(g:Shop){
  for(const [i,x] of [-189,-105,-21,63,147,231].entries())printCase(g,x,i)
  for(const x of [-125,1,127]){
    const bracket=g.kit('sbb-sign',[x,0,-11.61],[1.1,20.63,10.59],()=>{
      g.box(0,18.94,3.32,.73,.69,9.28,iron,M.zinc)
      g.beam([0,14.1,0],[0,18.94,4.66],.64,steel,M.zinc)
      g.box(0,18.29,7.45,.77,1.34,.68,iron,M.steel)
      for(const t of sides)g.at([t*.411,14.46,7.45],-t*PI/2,()=>clockFace(g,0,0,0,6.83))
    },0,1,['月台雙面掛鐘','Double-sided platform clock'])
    bracket.materials=scraps.clock()
    bracket.inspection={id:'inspect',name:['岩廊站','Felsgalerie'],eye:g.world(x+37,12.4,2),
      target:g.world(x,14.3,-4.16),fov:24,aperture:.08}
  }
  for(const x of [-221,-42,69,136])bin(g,x,-7.71)
  for(const x of [-144,113])lockers(g,x)
}

function lockers(g:Shop,x:number){
  const colours=[0x536f73,0x7d8a85,0x616e70]
  g.kit('depot',[x,0,-8.81],[23.33,14.82,5.13],()=>{
    g.box(0,7.19,0,23.33,14.41,4.67,iron,M.steel)
    g.box(0,14.38,.07,23.48,.65,4.86,steel,M.steel)
    g.sign(0,13.04,2.39,22.46,1.97,'Gepäck  •  Bagages',{ink:'#f8f4e9',bg:'#214465',size:34})
    for(let i=0;i<6;i++){
      const u=(i-2.5)*3.77
      for(let j=0;j<2;j++){
        const y=j*5.56+3.33
        g.box(u,y,2.44,3.64,5.39,.18,tint(colours[(i+j)%3],.96+.047*j),M.steel)
        g.box(u+1.18,y,2.56,.58,1.26,.09,iron,M.zinc)
        g.cyl(u+1.18,y+.18,2.67,.36,.19,brass,M.zinc,[PI/2,0,0])
        g.box(u-.98,y+1.99,2.54,1.16,.57,.07,linen,M.paint)
        for(const v of sides)g.box(u,y-1.81+v*.147,2.54,1.58,.101,.076,0x293237,M.steel)
      }
    }
  }).materials=scraps.lockers()
}
