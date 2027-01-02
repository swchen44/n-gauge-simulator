import * as T from 'three'
import {PI,type V3} from '../../core/geometry.ts'
import {Shop,M,cast} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {person} from '../01/figures.ts'
import {S,H,red,blue,steel,teak,cream,iron,lightwood,green,brown,bronze,flag,garland,thai,signboard,lantern,balustrade,roof,visitor} from './craft.ts'
import {water} from './land.ts'
import {dockZ,river} from './tracks.ts'
import {crossing,market} from './experience.ts'
import {tray} from './stalls.ts'

const sea=0x0a8d8e,lemon=0xf4ad31,chilli=0xe33f1e
cast('mk-fender',new T.TorusGeometry(.366,.12,7,16))
function tyre(g:Shop,x:number,y:number,z:number,size:number){
  g.shape('mk-fender',x,y,z,size,size,size,0x29292b,M.dark)
  g.tube([x,y+size*.31,z],[x,y+size*.92,z*.95],size*.052,0x675444,M.cord)
}
function hull(g:Shop,length:number,beam:number,h:number,c:number,rim:number,dbl=false,narrow=false){
  // Hull lines rise and pinch toward the stems. Each strake follows the same
  // sheer curve, leaving the picking and boarding surfaces coincident.
  const n=22
  const at=(i:number,k:number,j:number):V3=>{
    const u=i*2/n-1,bow=u>=0||dbl?1:.31
    const f=1-bow*Math.pow(Math.abs(u),narrow?2.75:3.68)*.94
    const rise=bow*Math.pow(u,4)*(narrow?.59:.19)
    return [length*.5*u*(1-.041*(1-k)),h*(k+rise),beam*j*(.34+.16*k)*f]
  }
  for(let j=0;j<n;j++){
    const col=j%2?0x92603f:0x855434
    g.face([at(j,.93,-1),at(j,.93,1),at(j+1,.93,1),at(j+1,.93,-1)],col,M.wood)
    for(const k of S){
      for(const [lo,hi,shade] of [[-.36,.21,0x842d25],[.21,.4,cream],[.4,.78,c],[.78,.91,lightwood],[.91,1.03,rim]]){
        g.face([at(j,lo,k),at(j,hi,k),at(j+1,hi,k),at(j+1,lo,k)],shade,M.coach)
      }
      g.beam(at(j,1.04,k),at(j+1,1.04,k),.61,rim,M.wood)
    }
  }
  for(const i of [0,n])g.face([at(i,-.35,-1),at(i,1.04,-1),at(i,1.04,1),at(i,-.35,1)],c,M.wood)
}
function ferry(stage:Stage,updates:Update[]){
  const launch=new T.Group()
  const it=stage.catalog.add('mk-launch',[river[0]+55,water,dockZ],[62,31.6,19.6],1,0,['兩岸渡船','River shuttle'],'MK-FERRY')
  it.animated=true
  const g=new Shop(stage.catalog,stage.materials,launch,0,it)
  g.motion=stage.trackBody(launch,0,0,0)
  hull(g,62,18,5.21,sea,lemon,true)
  g.box(0,5.16,0,41.11,.81,15.52,lightwood,M.wood)
  for(const side of S){
    g.box(0,7.23,side*6.48,34.44,2.26,3.32,teak,M.wood)
    g.box(0,8.31,side*6.48,35.1,.42,3.62,lightwood,M.wood)
    g.box(0,9.94,side*8.24,35.6,3.33,.44,teak,M.wood)
    g.box(0,6.7,side*8.64,40.1,1.88,.38,cream,M.coach)
    for(let j=-2;j<=2;j++){
      g.cyl(j*9.44,12.56,side*7.71,.56,14.4,green,M.steel)
      tyre(g,j*9.41,3.51,side*9.36,3.41)
      g.tube([j*9.44,16.69,side*7.72],[j*9.44,20.13,side*4.61],.37,cream,M.zinc)
    }
    for(let k=0;k<3;k++){
      const x=-11.25+k*7.32+side*1.52
      if(side<0&&k===1)continue
      person(g,[x,4.66,side*6.31],side===1?PI:0,k%2?'read':'sit',k===1?lemon:k?blue:cream,undefined,undefined,true)
    }
    for(let j=0;j<5;j++){
      const z=(j+.5)*1.83*side
      g.box(0,21.14-j*.39,z,41.64,.47,1.96,j%2?cream:sea,M.awning,[side*.21,0,0])
    }
    g.box(0,18.86,side*9.11,41.74,1.25,.36,lemon,M.awning)
    g.sign(0,14.11,side*8.49,18.3,2.78,'ท่าเรือ',{bg:'#006a60',ink:'#fff4dc',font:thai},side>0?0:PI)
    g.shape('mk-fender',side*12.23,13.42,side*8.48,4.43,4.43,3.77,chilli,M.coach)
    for(const k of S)g.box(side*12.23+k*1.68,13.41,side*8.69,1.08,.81,.91,cream,M.satin)
    g.tube([side*20,5.41,-6.36],[side*26.71,5.61,-3.51],.55,cream,M.steel)
    g.tube([side*20,5.41,6.36],[side*26.71,5.61,3.51],.55,cream,M.steel)
  }
  g.box(0,20.14,0,39.41,.29,.91,0xffe6b3,M.lamp)
  g.box(-17.31,8.11,3.54,3.41,5.72,4.72,0x56463d,M.wood)
  g.cyl(-17.41,11.39,3.62,2.65,.21,iron,M.steel,[0,0,.26])
  flag(g,-16.28,30,4.73,.83,.51)
  g.oval(18,20.28,0,2.03,1.43,2,0xffd68c,M.lamp)
  const trail=new T.Group()
  const m=new Shop(stage.catalog,stage.materials,trail,0,it)
  for(const side of S)for(let j=0;j<16;j++){
    const x=-21-j*1.91+Math.sin(j*13),z=side*(6.63+j*.376+.37*Math.cos(j*4))
    m.shape('bead',x,.38,z,3.2+(j%5)*.65,.43,1.31,0x99b9a6,M.paint,side*.29)
  }
  m.finish()
  stage.sceneryMotion.add(g.finish(),trail)
  updates.push(r=>{
    const {pos,yaw,k,going}=crossing(r.time+market(r).trip)
    it.pos=pos;it.yaw=yaw
    launch.position.set(...pos);launch.rotation.y=-yaw
    trail.position.set(pos[0],water,pos[2]);trail.rotation.y=-yaw+(going?0:PI)
    trail.visible=k>.022&&k<.967
  })
}
function landing(stage:Stage,g:Shop,side:number){
  const x=side<0?river[0]:river[1]
  const face=side<0?0:PI
  const latin=side<0?'BAN LAEM':'MAHA CHAI',name=side<0?'บ้านแหลม':'มหาชัย'
  g.kit('mk-pier',[x,water,dockZ],[65,44,40],()=>{
    for(const k of S){
      for(const x of [1,12,22.04]){
        g.cyl(x,6.88,k*10.41,1.41,16.88,brown,M.wood)
        g.cyl(x,15.41,k*10.41,1.54,.71,cream,M.paint)
      }
      g.beam([.17,24.61,k*8.11],[20.41,11.37,k*8.11],.64,lightwood,M.wood)
      for(let j=0;j<8;j++)g.cyl(.17+j*2.89,21.71-1.89*j,k*8.11,.41,5.8,cream,M.steel)
    }
    g.box(20.74,4.62,0,5.81,1.54,25.1,teak,M.wood)
    for(let j=0;j<23;j++)g.box(.25+.86*j,18.87-j*.602,0,.856,1.14,17.28,lightwood,M.wood)
    g.box(-17,18.78,0,34.53,1.32,34.91,0xb99f75,M.wood)
    for(const k of S){
      for(const j of S)g.box(-16+j*10.76,27.62,k*15.12,.96,18.74,1.02,green,M.wood)
      g.at([-16,29,k*15.16],k<0?PI:0,()=>signboard(g,0,2,0,22.57,6.33,'ท่าเรือ','#176358'))
    }
    g.box(-4,34.2,0,1,7.22,27.16,green,M.wood)
    for(const k of S)g.sign(-4+.53*k,34.23,0,26.66,6.72,name,{secondary:latin,bg:'#fff5ce',ink:'#122921',font:thai},[0,H*k,0],1)
    roof(g,-16,37,0,26.39,36.1,6.91,0xa73920,green,0,true)
    for(let j=0;j<4;j++)visitor(g,[-25+j*5,19.44,j%2?4.33:-5.34],-H,'wait',j===1?red:cream,j===3)
    stage.light(g.world(-13,32,0),52)
  },face,1,undefined,side<0?'MK-PIER-W':'MK-PIER-E')
}

function longboat(g:Shop,x:number,z:number,a:number,n:number,cargo:boolean){
  const c=[blue,red,green,lemon,sea][n%5],len=cargo?54:66
  g.kit('mk-longtail',[x,water,z],[len+14,17.7,10.82],()=>{
    hull(g,len,10.2,3.03,c,lightwood,false,true)
    for(let j=0;j<6;j++)g.box(-15+j*5.66,3.31,0,1.51,.41,8.12,brown,M.wood)
    const x=len*.5
    g.box(x-1.6,6.17,0,1.43,7.71,1.39,teak,M.wood,[0,0,-.49])
    for(let j=0;j<6;j++){
      const col=[red,lemon,green,blue,cream,chilli][j]
      g.box(x-.57-.24*j,8.11-.47*j,0,1.73,.51,1.69,col,M.awning,[0,0,-.49])
      g.beam([x-.61,7.81,.13],[x-5.76,6.71-j*.31,-1.2+j*.42],.43,col,M.awning,.23)
    }
    garland(g,[x-.16,8.16,0],.86,-H)
    g.box(-x+4.57,4.84,0,5.91,3.16,3.31,iron,M.zinc)
    for(let j=0;j<6;j++)g.box(-x+2.68+j*.81,6.43,0,.45,.59,3.18,steel,M.steel)
    g.tube([-x+3.01,4.64,0],[-x-14,.13,0],.45,iron,M.steel)
    g.oval(-x-13.65,.08,0,.36,.48,2.28,bronze,M.zinc)
    person(g,[-x+9.41,1.17,.29],-H,'sit',n%2?blue:cream,undefined,undefined,true)
    g.shape('cone',-x+9.19,10.59,.34,5.41,1.65,5.41,0xd0a25f,M.thatch)
    if(cargo){
      for(let j=0;j<4;j++)tray(g,-9.18+j*7.11,3.58,0,6.78,6.94,n+3*j)
      for(let j=0;j<6;j++)g.shape('bead',-3+j*1.39,6.02,1.03,2.2,2.38,1.99,0x87a73b,M.leaf)
    }else{
      for(const k of S){
        for(let j=-2;j<=2;j++)g.cyl(j*8.28,9.09,4.01*k,.29,11.49,steel,M.zinc)
        g.box(0,15.03,2.67*k,36.52,.43,5.71,c,M.awning,[k*.23,0,0])
        g.box(0,13.96,k*5.34,36.42,1.04,.42,cream,M.awning)
      }
      for(let j=0;j<4;j++)person(g,[-12.39+j*7.41,1.01,j%2?-1:1],-H,'sit',undefined,undefined,undefined,true)
    }
  },a)
}
function fishing(g:Shop,x:number,z:number,a:number,n:number){
  const c=[sea,blue,0x269165,0x1c7695][n%4],paint=n%2?0xe57f29:0xda4423
  g.kit('mk-trawler',[x,water,z],[128,76.5,34.91],()=>{
    hull(g,128,32,11.45,c,paint)
    g.box(-9,11.03,0,85,1.14,26.4,teak,M.wood)
    for(const k of S){
      for(let j=-2;j<=2;j++)tyre(g,-7+j*18.46,8.33,k*15.91,6.65)
      for(let j=-3;j<=3;j++){
        const u=-5+j*14.19
        g.cyl(u,14.31,k*14.06,.57,5.62,cream,M.zinc)
      }
      g.box(-5,16.92,k*14.14,85.42,.63,.69,cream,M.wood)
      g.box(-5,14.18,k*14.14,85.42,.44,.46,c,M.wood)
      g.sign(-11.36,7.27,k*16.13,23.6,3.16,'มหาชัย  '+(37+n),{font:thai,bg:'#104861',ink:'#fff4d5',size:51},k>0?0:PI)
      for(let j=0;j<12;j++){
        const y=18.57+j*1.27
        g.box(-21.4,y,k*11.81,33.14,1.04,.61,j%3?c:paint,M.wood)
      }
    }
    for(let i=0;i<2;i++){
      const y=11.49+i*15,x=-21.4+i*3.29,w=34-i*5,d=23-i*3
      g.box(x,y+6.91,0,w,13.82,d,i?cream:c,M.timberWall)
      for(const k of S){
        for(let j=-2;j<=2;j++){
          g.box(x+j*5.36,y+9.03,k*(d*.5+.51),4.21,6.19,.86,brown,M.wood)
          g.box(x+j*5.36,y+9.03,k*(d*.5+.97),3.44,5.38,.16,0x34454b,M.window)
        }
        g.box(x,y+3.31,k*(d*.5+.84),w,1.27,.76,paint,M.coach)
        for(let j=-1;j<=1;j++)g.box(x+k*(w/2+.14),y+9.03,j*5.74,.71,6.18,4.81,0x35454e,M.window)
      }
      g.box(x,y+14.31,0,w+4.81,1.23,d+4.83,paint,M.coach)
      g.box(x,y+15,0,w+4.46,.57,d+4.47,cream,M.wood)
    }
    for(const k of S){
      const base:V3=[12,12,k*11],tip:V3=[22,62,k*21]
      g.tube(base,tip,1.19,paint,M.zinc)
      g.tube(tip,[46,14,k*7],.23,iron,M.cable)
      g.tube(tip,[-18,53,0],.21,steel,M.cable)
      g.tube(tip,[2,13,k*14],.27,brown,M.cable)
      g.tube(tip,[54,34,k*8],.82,cream,M.zinc)
      for(let j=0;j<7;j++){
        g.oval(4.31+j*4.2,14.28,k*9.78,5.16,5.2,4.93,j%2?lemon:0xe87e33,M.satin)
        g.box(19+j*3.11,13.47,k*3.49,3.24,3.83,6.61,0x40735e,M.cord)
      }
      for(let j=0;j<7;j++){
        const t=j/6
        const p:V3=[22+32*t,62-28*t,(21-13*t)*k]
        g.tube(p,[p[0],p[1]-4.81,p[2]],.167,iron,M.cable)
        g.oval(p[0],p[1]-5.06,p[2],1.47,1.91,1.46,0xffdd8d,M.lamp)
      }
    }
    g.tube([22,62,21],[22,62,-21],.96,cream,M.steel)
    g.cyl(-18,52,0,1.26,35.46,paint,M.zinc)
    g.box(-18,59,0,1.22,1.12,19.09,cream,M.zinc)
    g.cyl(-12,44,0,3.68,7.41,iron,M.steel)
    flag(g,-18,72.41,0,1.15,.38)
    for(const k of S){
      g.box(-47,14.36,k*6.01,9.13,5.52,8.94,blue,M.satin)
      for(let j=0;j<7;j++)g.box(-47,17.33,k*6.01+j-3,8.21,.71,.86,0xafbaa8,M.zinc)
    }
    visitor(g,[-1.31,11.68,-7.73],H,'wait',cream,true)
  },a)
}
function stilt(g:Shop,x:number,z:number,a:number,n:number){
  const col=n%2?0x8d5933:0x694333
  g.kit('mk-stilt',[x,water,z],[74,58.1,59],()=>{
    for(let i=-3;i<=3;i++)for(const k of [-1,0,1]){
      g.cyl(i*11.67,10.43,k*19,1.67,21.76,0x54402f,M.wood)
      g.box(i*11.67,18.12,k*19,2.06,1.55,18.72,teak,M.wood)
    }
    g.box(0,20.16,0,74,1.84,56.37,lightwood,M.wood)
    g.box(0,31.71,-7.66,68.71,21.89,35.92,col,M.timberWall)
    g.box(0,29.87,10.48,12.36,17.82,.69,0x45372c,M.dark)
    for(const k of S){
      g.box(k*21.63,32,10.42,13.08,10.67,.71,0x42515a,M.window)
      for(let j=-2;j<=2;j++)g.box(k*21.63+j*2.91,32,10.91,.39,11.21,.52,cream,M.wood)
      g.box(k*31,30.06,23.37,1.23,18.79,1.08,teak,M.wood)
    }
    g.box(0,39.81,16.34,73.4,1.03,19.56,n%2?green:0xb77849,M.zinc,[.16,0,0])
    roof(g,0,42.8,-8.35,76.21,42.93,13.44,n%2?0x98543a:0x455f60,teak,0,true)
    g.at([-5,0,0],0,()=>balustrade(g,55,21.21,25.14,teak))
    for(const k of S)g.beam([27.11+k*3.76,19.87,27],[27.11+k*3.76,2.58,39.16],.81,teak,M.wood)
    signboard(g,-11.36,36.1,21.93,23.66,5.14,n%2?'กาแฟ':'บ้านสวน')
    for(let j=0;j<12;j++)g.box(27.11,20.56-j*1.48,27+j*1.09,9.12,1.12,1.17,teak,M.wood)
    visitor(g,[7.48,21.21,21],.27,'wait',n%2?cream:red)
    lantern(g,-28,35,21,red,1.32)
  },a)
}

export function waterways(stage:Stage,g:Shop,updates:Update[]){
  for(const side of S)landing(stage,g,side)
  ferry(stage,updates)
  for(const [i,[x,z,a]] of [[869,419,H],[879,616,-H],[823,688,H+.04],[673,-574,H],[731,-613,H+.07],[875,-395,-H],[868,-738,H]].entries())
    fishing(g,x,z,a,19+i)
  for(let j=0;j<6;j++)stilt(g,926,302+89*j,H,5+j)
  for(let j=0;j<4;j++)stilt(g,621,-400-j*102,-H,11+j)
  for(let j=0;j<10;j++)stilt(g,-126,-462+j*95,-H,j)
  for(const z of [-800,-464,-349,-232,14,166,289,437,725,822])stilt(g,88,z,H,7+Math.floor(z/20))
  for(const [j,[x,z,a]] of [
    [-66,220,.96],[-72,350,-H],[-44,148,H],[17,203,-H-.18],[29,409,-1.22],
    [-6,293,-.17],[-37,38,H],[-48,-104,-1.11],[7,-235,1.29],[-62,-422,1.77],[-24,-787,1.02],
    [-27,712,H-.32],[21,821,-1.33],[-67,666,-1.57],[678,315,1.36],[713,537,-1.26],[805,-263,1.33]
  ].entries())longboat(g,x,z,a,41+j,j%4!==2)
}
