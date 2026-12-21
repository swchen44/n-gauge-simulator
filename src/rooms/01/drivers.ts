import { PI, type V3 } from '../../core/geometry.ts'
import { Shop, M, tint, mix } from '../../render/workshop.ts'
import type { Vehicle } from '../../core/types.ts'
import { finish } from './liveries.ts'
import { signs,aluminium,seal,sideOn,black,brass,rubber,rounded,lens,knuckle,faceOn,pilot,wiper,css,type Bulb } from './machine.ts'

type Slice=[y:number, setback:number, width:number, front:number, side?:number]
const midnight=0x111923,ivory=0xf1ede2
// Form a thin raked front with rounded, progressively narrower shoulders.
// Each slice specifies the paint above it. Local +X always faces out.
export function wrap(g:Shop,start:number,end:number,levels:Slice[],fillet=.9,corner=.17){
  const steps=26
  const ring=(i:number,j:number):V3=>{
    const [y,b,w]=levels[i]
    const a=(j-1)/(steps-2)*2-1
    const sign=j>steps/2?1:-1
    if(j===0||j===steps)return [start,y,w*sign]
    const t=Math.max(-1,Math.min(1,a))
    const z=(w-fillet)*t
    let x=end-b-t*t*corner
    if(j===1||j===steps-1)return [x-fillet,y,w*sign]
    if(j===2||j===steps-2)return [x-fillet*.18,y,(w-fillet*.35)*sign]
    return [x,y,z]
  }
  for(let i=0;i<levels.length-1;i++){
    const [,x,w,c,side]=levels[i],b=levels[i+1]
    const slope=(b[1]-x)/(b[0]-levels[i][0]),sideSlope=(w-b[2])/(b[0]-levels[i][0])
    const normal=(j:number):V3=>{
      const sign=j>steps/2?1:-1
      if(j<=1||j>=steps-1)return [0,sideSlope,sign]
      if(j===2||j===steps-2)return [.86,slope,sign*.52]
      return [1,slope,corner*(j-steps*.5)/(6*w)]
    }
    for(let j=0;j<steps;j++){
      const a=normal(j),d=normal(j+1)
      const paint=(j<2||j>=steps-2)?side??c:c
      g.face([ring(i,j),ring(i+1,j),ring(i+1,j+1),ring(i,j+1)],paint,paint===midnight?M.lacquer:M.coach,undefined,[a,a,d,d])
    }
  }
  for(const i of [0,levels.length-1]){
    const [,b,w,c]=levels[i]
    g.face(Array.from({length:steps+1},(_,j)=>ring(i,j)),c,M.coach)
  }
}
function jamb(g:Shop,x:number,y:number,z:number,w:number,h:number,r=.53,slope=0,window=0x1b3547,trim=0x373939){
  g.at([x,y,z],[0,0,slope],()=>{
    rounded(g,.01,0,0,w+.38,h+.41,r+.21,trim,M.satin,faceOn)
    rounded(g,.064,0,0,w,h,r,black,M.lacquer,faceOn)
    rounded(g,.108,0,0,w-.29,h-.33,r*.87,window,M.polished,faceOn)
    g.box(.125,-h*.5+.21,0,.053,.104,w-.81,0x989487,M.steel)
  })
}
function driverWindow(g:Shop,x:number,y:number,w:number,z:number,slant=.13){
  if(w<1)return
  for(const q of signs)g.at([x,y,q*z],sideOn(q),()=>{
    rounded(g,0,0,.032,w,5.98,.76,seal,M.satin)
    rounded(g,0,0,.081,w-.39,5.64,.61,0x242f39,M.polished)
    g.box(w*.19,0,.097,.173,5.86,.12,aluminium,M.zinc,[0,0,slant])
    g.tube([-.32-w/2,-3.78,.18],[-.32-w/2,3.18,.18],.14,aluminium,M.steel)
  })
}
function commuter(g:Shop,v:Vehicle,e:number,b:Bulb[]){
  const p=finish(v),a=e-p.nose,z=v.width/2
  const orange=v.shell==='chuo',line=orange?0xf6790a:0xf0bf19
  const lower=orange?0xebece7:0xb9b7b4
  const side=0xeaece9,band=orange?midnight:line
  wrap(g,a,e,[
    [7.31,.46,z-.43,lower,side],[10.45,0,z-.04,line,band],
    [12.92,0,z,midnight,band],[13.37,.06,z,midnight,band],
    [21.74,1.43,z-.1,midnight,band],[22.61,1.61,z-.24,orange?ivory:0xacaeae,band],
    [24.02,2.27,z-1.35,side],[24.88,2.99,z-4.64,side]
  ],.85,.057)
  jamb(g,e-.633,17.33,0,15.78,7.29,1.32,.161,0x162a37,midnight)
  g.sign(e-1.025,20.32,.22,7.82,1.61,orange?'中央特快　高尾':'各駅停車　千葉',{bg:'#10191d',ink:orange?'#ff7953':'#ffb04e',size:38},[0,PI/2,.16],1)
  g.sign(e-1.07,20.32,-5.61,2.64,1.21,orange?'735T':'641B',{bg:'#11161b',ink:'#ffe49b',size:26},[0,PI/2,.163],1)
  for(const q of signs){
    wiper(g,e+.02,14.15,5.89*q,-q,3.54,.153)
    if(orange){
      lens(g,b,e-1.52,22.09,q*5.87,2.83,.94,'head',false)
      lens(g,b,e-1.48,22.09,q*3.48,1.37,.88,'tail',false)
    }else{
      rounded(g,e+.067,9.57,q*5.28,4.29,1.62,.34,0x212329,M.coach,faceOn)
      lens(g,b,e+.17,9.59,4.52*q,1.31,1.12,'head',false)
      lens(g,b,e+.17,9.59,6.24*q,1.28,1.1,'tail',false)
    }
    g.box(e-.094,8.26,q*5.81,.29,.24,4.82,0x767577,M.satin)
  }
  g.sign(e+.073,10.587,0,2.91,.84,orange?'T 15':'A538',{size:25,bg:css(line),ink:'#302821'},faceOn)
  pilot(g,e-.52,false,16.12,5.36,7.53)
  knuckle(g,e-.78)
  g.cyl(a-3.44,25.31,-2.59,1.22,.71,0x7b7e7b,M.zinc)
  g.cyl(a-3.44,25.99,-2.59,.5,1.81,0xc2c3bf,M.zinc)
}

function metro(g:Shop,v:Vehicle,e:number,b:Bulb[]){
  const p=finish(v),z=v.width/2,a=e-p.nose,red=0xd3242b
  wrap(g,a,e,[
    [7.12,.31,z-.33,red],[9.64,.05,z,red],[14.31,0,z,red],
    [20.4,.69,z,red],[22.32,1.08,z-.4,red],[24.19,1.84,z-2.13,red],[24.910,2.74,z-5.72,red]
  ],1.41,.18)
  // The red cheeks curl below the circular windscreen.
  g.at([e-.23,18.51,0],[0,0,.11],()=>{
    rounded(g,.056,0,0,16.52,12.02,5.72,midnight,M.lacquer,faceOn)
    rounded(g,.091,.25,0,15.73,10.93,5.26,0x203848,M.polished,faceOn)
    for(const q of signs){
      g.box(.147,.09,q*3.32,.092,10.3,.27,0x16191a,M.lacquer)
      wiper(g,.173,-3.02,4.7*q,-q,4.21)
    }
    rounded(g,.208,3.17,0,6.91,2.21,.52,0x111719,M.satin,faceOn)
    g.sign(.239,3.11,0,6.2,1.68,'荻 窪',{bg:'#11171a',ink:'#effff2',size:39},faceOn,1)
    g.sign(.261,-2.67,0,3.81,1.06,v.direction>0?'2101':'2001',{bg:'#1b2426',ink:'#fbfbeb',size:29},faceOn)
  })
  for(const q of signs){
    rounded(g,e-.16,11.37,q*6.67,2.91,2.88,1.41,0x383536,M.steel,faceOn)
    lens(g,b,e-.042,11.59,q*6.82,1.27)
    lens(g,b,e-.031,10.54,q*6.08,.69,.69,'tail')
    g.tube([e-.16,8.75,q*6.96],[e+.05,8.45,0],.2,0xe07654,M.satin)
  }
  pilot(g,e-1.65,false,15.7,4.28,7.71)
  knuckle(g,e-1.02)
}

function keikyu(g:Shop,v:Vehicle,e:number,b:Bulb[]){
  const p=finish(v),z=v.width/2,a=e-p.nose,red=0xb62b3e,c=0xfff1d6
  wrap(g,a,e,[
    [2.16,1.83,6.53,0x8b2030],[4.49,.44,7.96,red],[7.81,0,z-.39,red],
    [9.61,1.56,z,red],[11.04,2.42,z,c,red],[12.77,2.57,z,c],
    [19.92,3.87,z,c],[20.31,3.91,z,red],[22.42,4.14,z-.19,red],[24.01,4.9,z-1.49,red],[24.93,5.47,z-4.73,red]
  ],1.09,.16)
  jamb(g,e-3.04,16.94,0,16.21,6.37,.61,.173,0x233c4f,0x191d20)
  for(const q of signs){
    wiper(g,e-2.52,14.05,5.86*q,-q,3.61,.185)
    lens(g,b,e-3.87,21.87,q*1.02,1.72)
    lens(g,b,e-2.35,12.58,q*4.54,1.51)
    lens(g,b,e-2.35,12.58,q*6.71,1.23,1.23,'tail')
    g.box(e-.49,4.42,5.44*q,.31,.89,1.29,0x32181b,M.satin)
    g.tube([e-1.75,9.69,7.81*q],[e-.06,8.04,0],.19,0x902334,M.satin)
  }
  g.sign(e-3.89,21.84,5.18,3.78,1.56,'宜 蘭',{bg:'#13191b',ink:'#ee553e',size:32},faceOn,1)
  g.sign(e-3.86,21.54,-5.65,3.21,1.26,'臺 灣',{bg:'#ba2a40',ink:'#fffce6',size:29},faceOn)
  g.sign(e-2.38,12.21,0,5.75,1.39,'TAIWAN',{bg:'#fff1d6',ink:'#b62b3e',size:27},faceOn)
  driverWindow(g,e-6.39,17.06,3.85,z,.01)
}

function sleeper(g:Shop,v:Vehicle,e:number,b:Bulb[]){
  const z=v.width/2,a=e-finish(v).nose,c=0xf2dfbe,blue=0x293d62
  wrap(g,a,e,[
    [6.78,.72,z-.39,c],[10.51,.17,z,c,blue],[18.44,0,z,c,blue],[20.16,.62,z,c,blue],
    [21.09,1.37,z-.12,c],[21.92,1.89,z-.63,midnight,c],[25.44,4.81,z-1.22,c],
    [26.12,6.34,z-2.77,c]
  ],.99,.23)
  rounded(g,e+.22,13.71,0,5.34,4.31,.56,0x777369,M.zinc,faceOn)
  g.sign(e+.34,13.71,0,4.82,3.55,'みちのく',{bg:'#294880',ink:'#fff4c8',border:'#ecbc80',weight:800,secondary:'MICHINOKU',size:54},faceOn,1)
  for(const q of signs){
    jamb(g,e-3.01,23.57,q*3.92,6.64,4.2,.62,.664,0x172d39,0x353638)
    wiper(g,e-1.75,21.88,6.01*q,-q,2.74,.79)
    g.face([[e-.19,10.19,q*8.34],[e+.05,10.19,q*4.36],[e+.19,17.51,q*5.35],[e-.18,17.52,q*8.31]],blue,M.lacquer)
    rounded(g,e+.22,13.27,6.25*q,3,6.57,1.47,blue,M.lacquer,faceOn)
    lens(g,b,e+.29,14.59,q*6.25,1.94)
    lens(g,b,e+.28,11.31,q*6.25,1.19,1.19,'tail')
    for(let i=0;i<3;i++)g.box(e+.267,11.97+i*1.28,q*7.91,.16,.27,1.78,c,M.satin)
    for(const r of [1.84,2.65])g.tube([e+.28,18.59,q*.17],[e-.09,18.59+r*.32,2.95*q],.27,brass,M.steel)
    g.box(e+.02,19.27,q*1.22,.62,.29,1.95,0x8e7d56,M.zinc,[.32*q,0,0])
    rounded(g,e-7.27,23.36,q*(z-.19),4.09,3.36,.46,black,M.polished,sideOn(q))
    g.box(e-7.67,23.4,q*(z-.06),.26,3.44,.21,c,M.coach,[0,0,.35])
    g.box(e-11.02,17.37,q*(z+.073),.22,10.14,.15,aluminium,M.satin)
  }
  pilot(g,e-.61,false,17.39,5.67,7.58)
  g.box(e+.18,4.12,0,2.15,4.09,5.23,c,M.satin)
}

// Older Taiwanese and Hokkaidō cars share an end vestibule. They differ
// in the roof lamp, gangway, posts, anticlimber and stopping indicators.
function vestibule(g:Shop,v:Vehicle,e:number,b:Bulb[]){
  const p=finish(v),s=v.shell,z=v.width/2,a=e-p.nose
  const tour=s==='sea'||s==='mist',shin=s==='silver',daewoo=s==='daewoo'
  const northern=s==='kiha40'||s==='sassho',brit=s==='british',yellow=s==='patrol'
  const shell=daewoo?0x264f90:tour?p.window:brit?0xf5cd85:p.body
  const lower=brit?0xc2832d:shell
  wrap(g,a,e,[
    [7.21,.31,z-.25,lower],[13.03,.078,z,shell],[19.97,.08,z,shell],[22.29,.21,z-.25,shell],
    [23.49,.49,z-1.04,shell],[24.55,1.39,z-3.21,shell],[24.95,1.84,z-6.51,p.roof]
  ],1.21,.14)
  const passage=!yellow,open=!tour&&passage
  if(passage){
    const lip=shin||daewoo?1.09:brit?.62:.28
    if(open){
      g.box(e+lip*.5,15.31,0,lip+.26,14.83,5.16,shin?0x605d54:seal,M.satin)
      for(const q of signs){
        g.box(e+lip,15.27,q*2.46,.48,14.67,.54,shin?0x737168:0x605f5d,M.zinc)
        g.tube([e+lip+.31,11.83,q*2.48],[e+lip+.31,18.55,q*2.48],.134,0xd0c9b6,M.steel)
      }
      g.box(e+lip+.11,22.48,0,.62,.49,5.29,aluminium,M.zinc)
      g.box(e+lip+.46,7.93,0,1.24,.44,5.28,seal,M.zinc)
      g.box(e+lip,15.29,0,.18,13.52,4.05,shell,p.mat)
    }
    jamb(g,e+(open?lip+.14:.04),17.64,0,tour?3.31:2.87,tour?5.86:4.84,.69,0,0x223446,tour?0x424033:rubber)
    if(daewoo)rounded(g,e+lip+.111,13.31,0,3.41,1.71,.21,0xeeeeeb,M.satin,faceOn)
  }
  for(const q of signs){
    const high=s==='kiha40',y=high?18.49:17.55
    const w=yellow?7.34:4.83,h=high?4.61:yellow?5.12:6.04
    const side=yellow?4.02:5.61
    jamb(g,e-.026,y,q*side,w,h,high?.59:.83,0,0x203743,shin?aluminium:rubber)
    wiper(g,e+.069,y-h*.5+.14,(side+1.07)*q,-q,h*.66)
    if(northern){
      g.box(e+.07,11.87,q*5.49,.16,1.94,5.72,0x65b953,M.coach)
      g.box(e+.073,10.69,q*5.48,.16,.39,5.83,0x366299,M.coach)
      if(s==='kiha40')lens(g,b,e-.24,22.48,q*5.49,1.42)
      else{
        rounded(g,e+.21,11.81,5.64*q,3.38,1.47,.24,seal,M.satin,faceOn)
        lens(g,b,e+.26,11.79,5.11*q,1.05,.84,'head',false)
        lens(g,b,e+.26,11.79,6.33*q,.94,.84,'tail',false)
      }
      if(high)lens(g,b,e+.12,14.6,6.87*q,.63,.63,'tail')
    }else{
      if(daewoo)for(const u of [12.81,13.43])g.box(e+.09,u,5.39*q,.19,.37,5.68,ivory,M.satin)
      if(shin)for(const y1 of [10.89,11.64,12.39])g.box(e+.03,y1,5.39*q,.24,.29,5.19,0x94958e,M.steel)
      if(!brit){
        g.box(e-.22,23.49,0,2.23,2.53,4.52,shell,p.mat)
        lens(g,b,e+.94,23.48,q*1.07,1.62)
      }
      if(!shin&&!daewoo)lens(g,b,e+.12,11.31,q*4.32,1.57)
      lens(g,b,e+.12,shin?9.33:11.31,q*6.51,1.37,1.37,'tail')
      if(daewoo||shin){
        g.cyl(e+.18,9.17,q*3.86,1.06,.81,aluminium,M.steel,[0,0,PI/2])
        g.cyl(e+.66,9.17,q*3.86,.68,.17,seal,M.dark,[0,0,PI/2])
      }
    }
  }
  if(s==='kiha40'||s==='sassho'){
    g.sign(e+.12,23.32,0,4.16,1.25,s==='kiha40'?'石狩当別':'札 幌',{bg:'#e7e4d6',ink:'#202b37',size:33},faceOn,1)
    g.sign(e+.038,15.01,-4.29,1.82,.77,s==='kiha40'?'401':'150',{bg:'#eeeade',ink:'#382d1c',size:24},faceOn)
  }
  if(tour){
    g.sign(e+.068,11.77,0,3.13,3.38,s==='mist'?'山嵐':'海風',{bg:css(shell),ink:'#554832',size:36,vertical:true},faceOn)
    g.sign(e-.18,21.79,5.45,2.75,1.04,'觀 光',{bg:'#f5ead8',ink:'#2b3335',size:30},faceOn)
  }
  if(brit)g.sign(e+.14,23.18,0,4.42,1.17,'自強號',{bg:'#f5d68e',ink:'#7e2820',size:36},faceOn,1)
  if(!yellow)driverWindow(g,e-p.nose*.59,17.74,p.nose*.56,z,.011)
  if(yellow)for(const q of signs)g.tube([e+1,7.49,q*6.77],[e+1,14.61,q*6.77],.23,0xe0a119,M.satin)
  if(!tour&&!shin)pilot(g,e-.47,daewoo||yellow,16.09,4.99,7.75)
  else g.box(e-1.59,5.83,0,3.26,3.37,13.91,0x3a3732,M.dark)
  knuckle(g,e-.81)
}

export function driversEnd(g:Shop,v:Vehicle,e:number,b:Bulb[]){
  switch(v.shell){
    case 'chuo':case 'sobu':return commuter(g,v,e,b)
    case 'metro':return metro(g,v,e,b)
    case 'taiwan':return keikyu(g,v,e,b)
    case 'sleeper':return sleeper(g,v,e,b)
    default:return vestibule(g,v,e,b)
  }
}
