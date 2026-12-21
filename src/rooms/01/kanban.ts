import { Shop,M,tint } from '../../render/workshop.ts'
import type { Stage } from '../../render/stage.ts'
import {PI,rng,type Bilingual} from '../../core/geometry.ts'
import {facadeWindow,cooler,awning,gable,sides,mincho,slate} from './joinery.ts'
import {Nursery} from './planting.ts'
import {person} from './life.ts'

const chrome=0xd5d2c7,oak=0x866043
const configs={
  cafe:{sign:'喫茶　あずさ',sub:'COFFEE  &  TOAST',base:0xb4a48b,rim:0xe2d5b2,canvas:0x794035,trim:0x6f493c,title:['梓咖啡館','Azusa coffee house']},
  post:{sign:'山 の 郵 便 局',sub:'MINASEGAWA POST',base:0xd0c6ad,rim:0x887262,canvas:0x9f4537,trim:0x932f21,title:['山間郵局','Hill post office']},
  hobby:{sign:'水瀬模型店',sub:'MINASE MODEL RAILWAYS',base:0xa4b1b5,rim:0xe6ded0,canvas:0x355372,trim:0x264265,title:['水瀨模型店','Minase model railways']},
  camera:{sign:'写真館　光',sub:'HIKARI   PHOTO',base:0xbcafa1,rim:0xe2d4ba,canvas:0x425557,trim:0x344044,title:['光照相館','Hikari photo studio']}
}
type Use=keyof typeof configs
const dark=0x302d27
function coffee(g:Shop){
  for(const x of [-6.4,4.3]){
    g.cyl(x,4.16,-3.53,.79,6.22,0x515053,M.steel)
    g.cyl(x,7.1,-3.53,6.82,.535,oak,M.wood)
    for(const s of sides){
      g.cyl(x+s*1.97,7.43,-3.35,1.83,.167,0xd4d3c5)
      g.cyl(x+s*1.97,7.85,-3.35,1.26,.93,0xede4d4)
      g.cyl(x+s*1.97,8.33,-3.35,1.04,.06,0x422215,M.lacquer)
      g.box(x+s*4,4.07,-3.8,2.34,.58,3.8,0x612d29)
      g.box(x+s*5.1,5.1,-3.8,.4,4.68,3.8,0x542623)
      for(const v of sides)g.cyl(x+s*4,2.64,-3.8+v*1.51,.45,3.06,dark,M.wood)
    }
    g.box(x,7.95,-5.27,1.47,1.37,.81,0xe5dbc0,M.paper)
    g.cyl(x,15.92,-3.17,.14,4.53,dark)
    g.shape('cone',x,13.99,-3.17,3.18,1.97,3.18,0xbd603c,M.glow)
    g.oval(x,12.99,-3.17,1.55,1.65,1.53,0xffe7bb,M.lamp)
  }
}
function shopWindow(g:Shop,use:Use){
  if(use==='cafe')return coffee(g)
  g.box(0,4.26,-3.83,24.94,6.27,5.74,0x493729,M.wood)
  g.box(0,7.4,-3.83,25.07,.47,6.07,0xceb285,M.wood)
  if(use==='hobby'){
    // Within the shop, a second, tiny model railway sits on the display shelf.
    g.box(0,7.84,-3.54,23.34,.48,4.83,0x75943a,M.hedge)
    for(let i=0;i<9;i++)g.shape('cone',i*2.47-9.2,9.07,-5.01,1.29,2.28+(i%3)*.57,1.33,0x415e2c,M.hedge)
    for(const s of sides)g.box(0,8.13,-2.48+s*.52,23.22,.096,.089,0x4c4b45,M.steel)
    for(let j=-1;j<=1;j++){
      const x=j*6.78-1.13
      g.box(x,8.73,-2.46,6.53,1.07,1.22,0xf0deb2,M.coach)
      g.box(x,8.56,-2.46,6.54,.181,1.261,0xc33a1b)
      g.box(x,9.31,-2.46,6.54,.17,1.258,0x636866)
      for(let i=0;i<6;i++)g.box(x-2.64+i*1.04,8.926,-1.844,.741,.341,.11,0x193543,M.polished)
    }
    g.sign(-.61,12.68,-6.57,12.62,2.91,'Ｎゲージ',{bg:'#25514b',ink:'#fff1c9',size:52},0,1)
  }else for(let j=0;j<5;j++){
    const x=(j-2)*4.62
    if(use==='camera'){
      g.box(x,9.94,-4.044,4.22,4.841,.42,0xeee5cd)
      g.box(x,10.24,-3.776,3.42,3.54,.12,[0x487792,0x5e3c48,0x9b6b31,0x869547,0x5b7758][j],M.ledPanel)
      g.oval(x,10.36,-3.68,1.441,2.41,.22,0xe6ceaa,M.paper)
      g.cyl(x,8.41,-2,1.51,1.22,0x343537,M.zinc,[PI/2,0,0])
    }else{
      g.box(x,8.79,-3.43,2.94,2.43,2.32,0xb58d66,M.paper)
      g.box(x,8.97,-2.241,1.92,.89,.111,0xeadfc5,M.paper)
      g.box(x,8.8,-3.33,.477,2.52,2.43,0x8c694b,M.paper)
    }
  }
}

export function kanban(g:Shop,stage:Stage,n:Nursery,x:number,y:number,z:number,use:Use){
  const shop=configs[use]
  const {base,rim,trim,canvas,sign}=shop
  const left=use==='cafe'||use==='post'
  const side=left?-1:1,w=19.61,d=33.12,corner=left?16.83:7.08,h=left?53.6:50.66
  const number=left?'23-477':'23-478'
  const bg='#'+trim.toString(16).padStart(6,'0')
  const r=rng(Math.floor(x*187))
  g.kit(number,[x,y,z],[50,left?54:51,81],()=>{
    g.box(0,.55,0,50,1.1,81,0xaca596,M.concrete)
    g.shadow(0,1.14,0,51,89,.57)
    g.box(0,20,-11.75,w*2,38.71,42.55,base,M.stucco)
    // Clip both slabs to the 45° shopfront. The timber floor stops at the
    // glass even on the shallow chamfer of the camera shop.
    for(const [level,color] of [[1.281,0x886f54],[18.798,0x817360]]){
      g.face([[-side*w,level,-d],[-side*w,level,d],[side*(w-corner),level,d],
        [side*w,level,d-corner],[side*w,level,-d]],color,M.wood)
    }
    g.box(-side*w,21.5,0,.872,41.49,d*2,base,M.stucco)
    for(let j=0;j<5;j++){
      g.box(-side*w,6.33+j*6.92,0,.978,.19,d*2,rim)
      g.box((j-2)*7.39,10.6,11.16,5.32,12.62,1.39,0x4d3c2a,M.wood)
      for(let a=0;a<4;a++){
        const b=5.52+a*2.96
        g.box((j-2)*7.39,b,12.48,5.07,.44,2.37,rim,M.wood)
        for(let k=-1;k<=1;k++)g.box((j-2)*7.39+1.421*k,b+1.44,12.53,1.37,2.07,1.29,
          [0xe8c496,0x495668,0x8e3b2b,0xbf9651,0x333f33][Math.floor(r(0,5))],M.ledPanel)
      }
    }
    g.at([0,0,-d-.22],PI,()=>{
      facadeWindow(g,0,28,0,21.16,11.16,7,trim,0)
      cooler(g,[8.6,3.36,2.55],0)
      for(const j of [-15,15])g.cyl(j,19.27,.42,.76,37.4,rim,M.zinc)
    })
    // Roof over the rear room disappears partly behind the tall parapet.
    g.at([0,0,-8.91],0,()=>gable(g,39.67,40.02,46.04,8.13,left?0x81473d:slate,0x5b493d,13.34))
    const face=(width:number,kind:number)=>{
      const wallColor=kind===2&&!left?tint(base,.815):base
      g.box(0,h*.5+9.061,-.62,width, h-19.26,1.41,wallColor,M.stucco)
      g.box(0,h-.632,0,width+.51,1.03,2.11,rim,M.satin)
      for(const a of sides)g.box(a*(width*.5-.495),h/2+.27,.124,1.023,h-1.638,1.15,rim,M.stucco)
      if(left){
        for(const y of [22.059,24.04,42.93,49.59])g.box(0,y,.29,width+.14,.74,.89,rim,M.concrete)
        for(let i=.71-width/2;i<width/2;i+=3.11)
          g.box(i,50.77,.569,.58,1.29,.89,rim,M.concrete)
      }else{
        for(let j=0;j<6;j++){
          const y=23.34+3.52*j
          g.box(0,y,.181,width,.112,.237,tint(base,.68),M.concrete)
          for(let i=(j%2?3.69:6.87)-width/2;i<width/2;i+=6.911)g.box(i,y+1.76,.18,.098,3.47,.21,tint(base,.66),M.concrete)
        }
        g.box(0,46.94,.69,width+.351,6.91,1.68,rim,M.paint)
      }
      const bays=Math.max(1,Math.round(width/15.92)),pitch=width/bays
      for(let j=0;j<bays;j++){
        const u=(j+.5-bays/2)*pitch
        const win=pitch*.721
        facadeWindow(g,u,32.51,.47,win,10.443,kind===1?4:3,rim,r()>.36?0:2)
        g.box(u,38.08,.89,win+.731,.684,1.165,tint(rim,1.061),M.concrete)
      }
      g.box(0,2.48,.232,width,2.82,.71,base,M.stucco)
      g.box(0,18.06,.308,width+.17,1.54,1.094,trim,M.zinc)
      const panes=Math.max(2,Math.round(width/6.42))
      for(let i=0;i<panes;i++){
        const u=(i+.5-panes/2)*width/panes
        g.box(u,10.36,.177,width/panes-.25,13.77,.109,0x425761,M.glass)
        g.box(u+width/panes/2,10.48,.47,.47,14.73,.626,chrome,M.satin)
        if(kind===2&&(left?i<panes-3:i>=3)){
          g.box(u,10.14,-.27,width/panes,14.86,.71,base,M.stucco)
          g.box(u,4.195,.23,width/panes,.863,1.249,tint(base,.76),M.stucco)
        }
      }
      for(const y0 of [3.91,14.89,16.84])g.box(0,y0,.481,width,.438,.56,rim,M.zinc)
      awning(g,0,19.765,2.051,width+2.73,4.93,canvas,use==='cafe'?0xd4ad76:undefined)
      if(left){
        g.box(0,22.04,2.339,width+.32,3.876,3.855,trim,M.zinc)
        if(kind!==2)g.sign(0,22.037,4.293,width-.12,3.336,sign,{bg:'#f4e9ce',ink:bg,font:mincho,size:68},0,1)
        else g.sign(0,22.037,4.293,width-.12,3.336,shop.sub,{bg:'#e8d4ae',ink:bg,size:45},0,1)
      }else if(kind!==1)g.sign(0,46.97,1.611,width-.14,6.741,sign,{bg:'#f1e7ca',ink:bg,size:58,secondary:shop.sub},0,1)
      if(kind===2){
        const x=-side*(width/2-7.49)
        g.box(x,9.28,.361,9.48,16.38,.78,trim,M.satin)
        g.box(x,10.97,.84,8.08,11.53,.174,0x354449,M.polished)
        g.box(x,9.33,.95,.364,15.06,.486,chrome)
        g.cyl(x+.62,8.31,1.24,.182,2.28,chrome,M.steel)
      }
    }
    g.at([-side*corner/2,0,d],0,()=>face(w*2-corner,0))
    g.at([side*(w-corner*.5),0,d-corner*.5],-side*PI/4,()=>face(corner*Math.SQRT2,1))
    g.at([side*w,0,-corner*.5],-side*PI/2,()=>face(d*2-corner,2))
    g.at([-side*corner*.42,0,d],0,()=>shopWindow(g,use))
    stage.light(g.world(0,13,27),22)
    g.box(-side*corner*.41,18.451,25,18,.72,1.34,0xffe2b6,M.lamp)
    if(use==='post'){
      g.box(-13,6.53,35,4.58,6.61,3.87,0xb4311c)
      g.box(-13,9.95,35,4.93,.53,4.17,0xca4327)
      g.box(-13,2.07,35,1.55,4.32,1.84,0x54463f)
      g.box(-13,8.24,37.01,3.4,.647,.23,dark)
      g.sign(-13,6.46,37.11,2.7,1.78,'〒',{bg:'#b4311c',ink:'#ffffff'})
    }
    if(use==='cafe'){
      person(g,[-1.89,1.36,17.2],.072,'wait',0xddd0aa,['咖啡師','Barista'])
      g.sign(-16.77,14.02,31.27,4.09,6.41,'珈 琲',{font:mincho,bg:'#783324',ink:'#f2e8c8',vertical:true},-PI/2,1)
    }
    n.garden(side*-14,1.133,37.45,9.41,3.39,true,4)
  },0,1,shop.title as Bilingual)
}
