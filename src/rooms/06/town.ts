import {PI,rng,type V3} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {across,signs,sideOn,brass,black,css} from '../01/machine.ts'
import {person} from '../01/figures.ts'
import type {Stage} from '../../render/stage.ts'
import {floor,cottonwood,ground} from './land.ts'
import {lamp,windowPane,tileRoof,ivory,brick,wood,dark,verde,iron,lit} from './station.ts'
import {car,paving} from './highway.ts'

const cream=0xffe7bb,tomato=0xb83724,chrome=0xb0b6b1,sea=0x18756d
type Block=[number,number,number,number,number]
const blocks:Block[]=[]
export function buildings(x:number,z:number){
  let h=-Infinity
  for(const [a,b,w,d,y] of blocks)if(Math.abs(x-a)<w&&Math.abs(z-b)<d)h=Math.max(h,y)
  return h
}
function lot(g:Shop,w:number,d:number){
  g.shadow(0,.92,0,w+26,d+22,.51)
  g.box(0,.26,0,w,1.09,d,0xb99875,M.grit)
}
function door(g:Shop,x:number,y:number,z:number,c:number){
  g.box(x,y+8.64,z,8.96,17.33,.86,dark,M.wood)
  g.box(x,y+8.44,z+.53,7.93,16.71,.74,c,M.wood)
  g.box(x,y+11.61,z+1,5.73,7.79,.27,0x3c3831,M.window)
  for(const j of [-1,0,1])g.box(x,y+11.61+j*2.11,z+1.16,6.19,.34,.28,c)
  for(const j of signs)g.box(x+j*1.51,y+4.31,z+.93,2.53,5.12,.28,tint(c,1.08),M.wood)
  g.cyl(x+2.87,y+7.46,z+1.38,.73,.76,brass,M.steel,across)
  g.box(x,y+.55,z+2.92,11.09,1.11,6.21,0xdbb386,M.concrete)
}
function roofTrim(g:Shop,w:number,h:number,d:number,c:number){
  for(const [t,a,b] of [[0,1.37,2.26],[1.61,2.91,.74],[2.41,1.32,.77]])
    g.box(0,h+t,0,w+a,b,d+a,t<1?c:ivory,M.stucco)
  for(const s of signs)for(const j of [-1,1])g.cyl(s*w*.44,h+3,j*d*.39,2.91,7,0x7d6953,M.zinc)
}
function star(g:Shop,x:number,y:number,z:number,w:number){
  for(let j=0;j<4;j++){
    const a=PI*j/4,t=j%2?.4:.58,u=w*Math.cos(a)*t,v=w*Math.sin(a)*t
    g.beam([x-u,y-v,z],[x+u,y+v,z],j%2?.64:1.37,0xffcb4c,M.streetLight)
  }
  g.oval(x,y,z,5.88,5.88,3.21,0xff7f2f,M.lamp)
}
function motorCourt(stage:Stage,g:Shop){
  const x=-665
  blocks.push([x,-7,168,52,41])
  g.kit('nm-motel',[x,floor,-9],[308,45,97],()=>{
    lot(g,353,193)
    g.box(0,1.83,-7,315,2.17,73,0xd7b994,M.concrete)
    for(const k of signs){
      g.at([86*k,2.87,-12],0,()=>{
        g.box(0,11.84,0,136,23.68,49,0xd9875e,M.stucco)
        g.box(0,2.57,0,137,4.95,50,0xb66a42,M.ashlar)
        tileRoof(g,0,24,0,141,58,8.3)
        for(let j=0;j<4;j++){
          const a=(j-1.5)*34
          door(g,a-9.47,0,24.76,sea)
          windowPane(g,a+6.38,10.43,24.65,14.06,9.88,ivory)
          windowPane(g,a,10.93,-25.92,11.47,8.36,wood)
          g.cyl(a-1.51,16.46,25.49,2,1.2,lit,M.streetLight,across)
          g.box(a+7.61,2.33,30.14,7,2.26,3.44,0x9c472f,M.stucco)
          g.shape('wadding',a+7.61,4.71,30.14,8,4.89,3.73,0x65833b,M.leaf)
          g.box(a+16.24,10.78,39,1.42,21.56,1.42,sea,M.wood)
          g.sign(a-9.47,19.45,25.64,4,1.93,String(6+j+k*2).padStart(2,'0'),{size:30,ink:'#fff6c6',bg:'#225552'})
        }
        g.box(0,20.93,33,141,1.84,18,ivory,M.satin)
        g.box(0,20.91,41.33,141,1.41,1.69,sea,M.streetLight)
      })
    }
    g.box(0,20,4,44,40,62,0xf0b876,M.stucco)
    roofTrim(g,44,40,62,sea)
    g.box(0,30.51,35.33,47,9.51,2.54,tomato,M.satin)
    g.sign(0,30.51,36.72,45,8.7,'OFFICE',{font:'Georgia',ink:'#fff5ab',bg:'#aa261e'},0,2)
    door(g,-7,2.9,35.37,sea)
    windowPane(g,9.3,14.42,35.47,14.22,13.56,sea)
    g.box(0,23.44,41,49,1.69,20,sea,M.steel)
    for(const k of signs)g.cyl(k*21.84,12.61,48,1.23,20.67,chrome,M.steel)
    person(g,[4,1.06,51],.15,'clerk')
    person(g,[-2,1.06,56],-2.18,'travel')
    for(const j of [-1,0,1])stage.light(g.world(99*j,18,34),68)
  })
  for(const [j,dx] of [-136,-104,-53,48,84,140].entries())car(g,x+dx,51,-1.28,j+1)
  for(const s of signs)cottonwood(g,rng(401+s),x+164*s,floor,16,55)
  g.kit('nm-sign',[x+68,paving,78],[85,89,9],()=>{
    g.box(-5,29,0,2.53,58,3.3,iron,M.zinc)
    g.box(5,29,0,2.53,58,3.3,iron,M.zinc)
    g.box(0,3,0,18,6,9,0xafa69a,M.concrete)
    g.box(-3,62,0,77,21,3.11,0x106467,M.satin,[0,0,.11])
    g.box(0,40,0,65,22.77,3.21,0xd64b23,M.satin)
    g.box(0,22.32,0,49,10.71,3.31,dark,M.satin)
    for(const s of signs)g.at([0,0,0],sideOn(s),()=>{
      g.at([-3*s,62,1.81],[0,0,.11*s],()=>{
        g.sign(0,0,0,75,18.74,'Red Mesa',{font:'Georgia',ink:'#ffed97',bg:'#185356',size:102},0,2)
        for(const k of signs)g.box(0,10.13*k,0,76,.94,.63,0x42fff0,M.glow)
      })
      g.sign(0,40,1.82,63,21,'M O T E L',{ink:'#ff6944',bg:'#44242a',size:90,border:'#ffd271'},0,2)
      g.sign(0,22.32,1.85,47,9.39,'VACANCY',{ink:'#2dfff2',bg:'#18252b',size:54},0,2)
      star(g,30*s,76,2.42,27)
      for(let j=0;j<13;j++)g.oval((j-6)*4.88,29.86,2.35,1.38,1.38,1.18,0xffde91,M.streetLight)
      g.tube([-36*s,48,2.18],[-36*s,17,2.18],1.74,0xff3c1b,M.glow)
      for(const k of signs)g.tube([-36*s,17,2.18],[-36*s+6.24*k,26,2.18],1.74,0xf93719,M.glow)
    })
    stage.light(g.world(0,27,8),67)
  },-.77)
}

function diner(stage:Stage,g:Shop){
  const x=-1056
  blocks.push([x,0,88,44,52])
  g.kit('nm-diner',[x,floor,-9],[165,48,75],()=>{
    lot(g,269,185)
    g.box(0,1.71,0,183,2.66,88,0xe2ceb1,M.concrete)
    g.box(0,4.34,0,162,2.6,69,0x302f2f,M.check)
    g.box(0,31.6,0,171,4.12,76,chrome,M.zinc)
    g.oval(0,33.51,0,177,6.31,76,chrome,M.steel)
    g.box(0,18,-33,161,30,4,0xa0b1ab,M.zinc)
    for(const s of signs){
      g.box(s*79,15,0,3.41,26,66,chrome,M.steel)
      g.box(s*37.63,8.64,34,83,10.97,2.71,chrome,M.steel)
      g.box(s*37.63,21.8,34,83,15.33,.21,glassBlue,M.glass)
      g.box(s*38.22,29.17,35.33,84,4.37,2.63,tomato,M.satin)
      for(let j=0;j<8;j++)g.box(s*40,4.21+1.21*j,35.53,81,.62,1.44,chrome,M.steel)
      for(let j=0;j<4;j++)g.box(s*39.51,14.26+4.03*j,35.53,81,.53,1.22,ivory,M.satin)
      for(let j=0;j<6;j++)g.box(s*(4+j*15),20.31,34.81,1.43,17.54,1.73,chrome,M.steel)
      g.box(s*38,30.34,38,87,1.22,.81,0xffb039,M.streetLight)
      // Open counter, chrome stools, red booths and pendant lights.
      g.box(s*39,9.81,8,57,8.42,7.47,tomato,M.satin)
      g.box(s*39,14,8,59,1.53,10.2,ivory,M.polished)
      for(let j=0;j<6;j++){
        const p=s*(15+j*9.53)
        g.cyl(p,8.36,15,1.29,6.3,chrome,M.steel)
        g.cyl(p,11.67,15,4.89,1.06,tomato,M.velvet)
        g.cyl(p,15.04,11,2.74,.42,ivory,M.satin)
        if(j%2===0){
          g.cyl(p,26,7,.31,7.12,black,M.steel)
          g.shape('cone',p,23,7,6.9,2.37,6.9,tomato,M.satin)
          g.oval(p,21.88,7,4.56,2.91,4.56,lit,M.lamp)
        }
      }
      for(let j=0;j<3;j++){
        const p=s*(19+21.7*j)
        g.box(p,11.19,-14,7,.86,16,cream,M.polished)
        for(const k of signs){
          g.box(p+6.52*k,7.49,-14,5.87,3.82,16,tomato,M.seat)
          g.box(p+8.81*k,11.61,-14,1.9,6.79,16,tomato,M.seat)
        }
      }
      person(g,[s*24,5.64,1],0,'clerk')
      stage.light(g.world(s*38,23,24),73)
    }
    g.box(0,15.61,35.52,13.36,25.34,2.61,sea,M.steel)
    door(g,0,4.22,37.12,ivory)
    for(let j=0;j<4;j++)g.box(0,2.81-j*.67,41+j*2.44,18,3.72-j*.67,2.55,0xd6b994,M.concrete)
    g.box(0,41,6,83,14.63,2.22,sea,M.satin)
    for(const s of signs)g.sign(0,41,s*1.34+6,81,13.84,'S U N S E T   •   D I N E R',{ink:'#ffe179',bg:'#19534a',font:'Georgia',size:73,border:'#f59a51'},sideOn(s),2)
  })
  g.kit('nm-sign',[x+102,paving,55],[43,60,4],()=>{
    g.cyl(0,24,0,1.96,48,sea,M.steel)
    for(const s of signs){
      g.cyl(0,47,.28*s,29,2.91,sea,M.satin,across)
      g.sign(0,47,2*s,22,14,'66',{ink:'#fff3a9',bg:'#0e564c',font:'Georgia',size:68},sideOn(s),2)
      g.sign(0,29,1.12*s,44,10.1,'COFFEE',{ink:'#ff7144',bg:'#431f13',border:'#f3d296',size:48},sideOn(s),2)
    }
  },-.68)
  for(let i=0;i<4;i++)car(g,x-75+i*33+(i>1?52:0),59,-1.48,5+i)
  car(g,x-105,12,.5*PI,2)
  person(g,[x+13,paving,37],.12,'coffee')
  person(g,[x+19,paving,37],1.03,'wait')
}
const glassBlue=0x739899
function fuel(stage:Stage,g:Shop){
  const x=-257
  blocks.push([x,3,76,69,44])
  g.kit('nm-fuel',[x,floor,0],[153,42,133],()=>{
    lot(g,209,185)
    g.box(0,18,-34,144,36,58,ivory,M.stucco)
    g.box(0,4,-34,145,8,59,tomato,M.stucco)
    g.box(0,32,-34,147,3.54,61,tomato,M.satin)
    roofTrim(g,144,36,58,tomato)
    door(g,10,.97,-4.42,sea)
    for(const j of [0,1]){
      const p=-50+j*34
      g.box(p,14,-4.76,29,26,1.46,sea,M.wood)
      for(let k=0;k<9;k++)g.box(p,3.5+k*2.51,-3.92,26.81,2.19,.86,ivory,M.satin)
      for(let k=-2;k<=2;k++)g.box(p+k*5.03,17,-3.49,4.58,6.02,.91,0x303838,M.window)
    }
    windowPane(g,42,15.22,-4,39,17.6,sea)
    g.box(22,27.42,28,98,2.39,66,ivory,M.steel)
    g.box(22,27.82,61,99,1.77,1.15,tomato,M.streetLight)
    g.sign(22,34,61.31,69,11,'MESA  •  GAS',{font:'Georgia',bg:'#a12115',ink:'#fffacd',border:'#ffe8af',size:69},0,2)
    g.box(22,1.34,43,89,1.63,12.45,0xc4b6a3,M.concrete)
    for(const s of signs){
      g.cyl(22+s*39,14,43,1.8,26.4,tomato,M.steel)
      g.at([22+19*s,2,43],0,()=>{
        g.box(0,4.21,0,6.61,8.4,5.72,tomato,M.satin)
        g.box(0,10.56,0,6.79,5.37,5.81,ivory,M.satin)
        g.cyl(0,13,0,6.77,5.8,ivory,M.satin,across)
        g.box(0,1,0,7.92,1.91,6.64,sea,M.steel)
        g.cyl(0,17.34,0,4.97,2.46,tomato,M.satin,across)
        for(const t of signs){
          g.sign(0,10.71,t*3,5.71,2.66,'23.9',{ink:'#18191c',bg:'#fff5d8',size:32},sideOn(t),1)
          g.cyl(0,17.34,t*1.31,3.74,.43,lit,M.streetLight,across)
        }
        const cord:V3[]=[[3.41,11,.12],[5.34,11,.19],[6.42,4,0],[5.39,2,0],[4,2.87,.75],[3.82,8,1]]
        for(let k=1;k<cord.length;k++)g.tube(cord[k-1],cord[k],.45,black,M.dark)
        stage.light(g.world(0,22,0),51)
      })
    }
    person(g,[14,.83,50],-.49,'clerk',0x303d4c)
  })
  car(g,x+21,59,PI,3)
  car(g,x-51,17,PI*.44,2)
}

const shops=['TRADING  POST','R A D I O','WESTERN   AUTO','DRUGS','VALLEY  BANK','C A F É','SHOES','C U R I O S','HOTEL  DEL  SOL','POST  OFFICE','M A R K E T','DEPOT   BAR']
const wall=[0xc57b52,0xeab571,0xe5c494,0x984632,0xe3bf91,0xbb7150,0xb79673,0xf4d5a1,0xddaa73]
const trim=[verde,brick,0x535647,0x307373,0x3b4955,0x9c3021,0x426473]
function store(g:Shop,x:number,z:number,s:number,id:number,commercial:boolean,r:ReturnType<typeof rng>){
  const w=r(66,94),d=r(53,68),two=commercial&&id%3!==1
  const h=two?49+r(-1,6):r(25,31),c=wall[(id*7)%wall.length],t=trim[(id*3)%trim.length]
  const roof=!commercial&&id%3===2
  blocks.push([x,z,w*.5+5,d*.5+12,h+(roof?16:3)])
  g.kit('nm-store',[x,floor,z],[w+6,h+(roof?16:3),d+17],()=>{
    lot(g,w+11,d+25)
    g.box(0,h*.5,0,w,h,d,c,id%6===5?M.brick:M.stucco)
    g.box(0,2,0,w+1.81,4,d+1.88,tint(c,.72),M.ashlar)
    if(roof)tileRoof(g,0,h,0,w+5,d+5,14,id%2?brick:0x705d51)
    else{
      roofTrim(g,w,h,d,c)
      g.box(0,h+3.17,0,w-4,.5,d-4,0x967558,M.asphalt)
      g.box(w*.27,h+5.71,-d*.146,8,9,8,iron,M.zinc)
      for(let i=-3;i<=3;i++)g.cyl(i*w/7,h-2,d*.5,1.49,4.88,wood,M.wood,across)
      if(!commercial&&id%2)g.box(-w*.22,h*.65,-d*.34,9,h*.82,10,c,M.stucco)
    }
    for(let k=0;k<4;k++)g.at([0,0,0],k*PI/2,()=>{
      const width=k%2?d:w,edge=(k%2?w:d)*.5
      if(two)for(let j=0;j<4;j++)windowPane(g,width*((j+.5)/4-.5),h-11.66,edge,7.62,11.74,t)
      if(k===0){
        door(g,0,.95,edge,t)
        for(const sign of signs){
          windowPane(g,width*.286*sign,11.27,edge,commercial?w*.286:w*.169,12.36,t)
          if(!commercial){
            for(const b of signs)g.box(width*.286*sign+w*.11*b,11.31,edge+1.17,w*.05,13,.68,t,M.wood)
            g.cyl(sign*(w*.5-3.31),9.94,edge+11,1.14,19.88,wood,M.wood)
          }
        }
        if(commercial){
          g.box(0,26,edge+1,w*.94,9.34,2.33,t,M.wood)
          g.sign(0,26,edge+2.32,w*.92,8.49,shops[id%shops.length],{bg:css(t),ink:'#ffecbb',font:'Georgia',size:42,border:'#e9b776'},0,id%3===1?2:0)
          for(let j=0;j<20;j++){
            const a=(j-9.5)*w/20,b=j%2?ivory:t
            g.box(a,19,edge+6,w/20+.01,.88,12.5,b,M.satin,[.31,0,0])
            g.box(a,16.27,edge+11.9,w/20+.01,1.88,.62,b,M.satin)
          }
        }else{
          g.box(0,20.47,edge+6,w+1,1.53,14,t,M.wood,[.134,0,0])
          for(const s of signs)g.box(s*w*.301,2,edge+9,18,2,3.67,t,M.wood)
        }
      }else for(const s of signs)windowPane(g,s*width*.251,11.43,edge,8.24,11.58,t)
    })
    if(commercial){
      person(g,[13,.88,d/2+10],-.11,'walk')
      if(id%2)person(g,[-26,.88,d/2+6],.46,'wait')
    }
  },sideOn(s))
}
export function town(stage:Stage,g:Shop){
  blocks.length=0
  blocks.push([-1036,506,409,151,86],[-662,618,27,26,151],[-1000,-585,170,67,76],[-2100,52,80,51,75])
  motorCourt(stage,g);diner(stage,g);fuel(stage,g)
  const r=rng(44110)
  const rows:[number,number,number[],boolean][]=[
    [14,1,[-1736,-1506,-1394,-1289],true],
    [233,-1,[-1733,-1497,-1393,-1284,-1152,-1045,-943,-802],true],
    [242,-1,[-291],false],
    [484,1,[-1749,-1628,-1518,-550,-431],false],
    [-65,-1,[-1742,-1491,-1386,-1282],false],
    [-231,1,[-1743,-1494,-1338,-1148,-932,-806,-635,-487,-238],false],
    [-313,-1,[-1746,-1532,-1383,-1147,-1038,-924,-801,-686,-574,-463],false],
    [-531,-1,[-1711,-1544,-1396,-1282,-718,-485,-345],false]
  ]
  let id=0
  for(const [z,s,xs,shop] of rows){
    for(const x of xs)store(g,x,z+r(-4,3),s,id++,shop,r)
  }
  for(const z of [99,159,-168,289]){
    for(let j=0;j<11;j++){
      const x=-1756+j*148-(z===99&&j===8?35:0)
      if([ -1588,-1224,-881,-372].every(p=>Math.abs(p-x)>25))lamp(stage,g,x,floor+.9,z)
    }
  }
  for(const [x,z] of [[-1427,-110],[-1790,-219],[-1720,377],[-1139,-56],[-942,-37],[-721,-81],[-429,55],
    [-1472,387],[-496,217],[-685,227],[-533,403],[-413,406],[-270,-291],[-1894,-300],[-334,-478],[-703,-357]]){
    for(const k of signs)cottonwood(g,r,x+16*k,ground(x,z),z+r(-8,9),r(34,71))
  }
  for(let j=0;j<11;j++){
    const x=-1807+j*134
    if(Math.abs(x+1224)>45&&Math.abs(x+881)>45)car(g,x,285,r(-.12,.06),j+3)
  }
}
