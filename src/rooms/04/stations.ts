import {PI,rng,type V3} from '../../core/geometry.ts'
import {type Stage} from '../../render/stage.ts'
import {M,type Shop,tint} from '../../render/workshop.ts'
import {signs,sideOn,along,across,aluminium,seal} from '../01/machine.ts'
import {person} from '../01/figures.ts'
import {block,brick,pale,slate,navy,iron,stone,windows,doorway,clock,chimney,roof} from './architecture.ts'
import {base} from './tracks.ts'
const level=4.36
export const sites=[
  {name:'Niebüll',sku:'fr-nie',x:-1433,w:180,d:52,h:68,len:645},
  {name:'Klanxbüll',sku:'fr-kl',x:-1006,w:98,d:34,h:61,len:175},
  {name:'Westerland (Sylt)',sku:'fr-west',x:1409,w:232,d:61,h:83,len:745}
]
function sign(g:Shop,x:number,y:number,z:number,text:string){
  const width=Math.max(26,text.length*2.17)
  g.box(x,y,z,width+.636,4.919,.822,0x42464b,M.zinc)
  for(const s of signs)g.sign(x,y,z+s*.457,width,4.575,text,{ink:'#f5f5ee',bg:'#142e5a',size:51},sideOn(s),1)
}
function eaves(g:Shop,x:number,z:number,width:number,height:number){
  for(let j=0;j<=width-3;j+=3.013)
    g.box(x+j-(width/2-1.574),height-.741,z+.441,1.291,.917,.847,0x874b37,M.brick)
}
function vestibule(g:Shop,x:number,z:number,span:number,n:number){
  for(let j=0;j<n;j++){
    const u=x+span*((j+.5)/n-.5),w=span/n
    g.box(u,9.582,z+.364,w-2.074,17.644,1.294,0x623324,M.brick)
    doorway(g,u,0,z+.93,w-4.681,15.701,pale)
    for(let k=0;k<11;k++){
      const a=(k-5)*.167
      g.box(u+Math.sin(a)*w*.527,14.45+Math.cos(a)*4.326,z+1.36,1.091,2.318,.719,k===5?pale:0x784231,M.brick,[0,0,-a])
    }
  }
}
function niebuell(g:Shop){
  block(g,-11,0,142,41,38)
  for(const s of signs){
    g.box(-11,19.461,s*20.61,143,.75,.91,0x925543,M.brick)
    g.box(-11,20.552,s*20.695,143,.543,.731,0xdbc5a8,M.stucco)
    for(let j=-4;j<=3;j++)windows(g,j*16,29.142,s*20.63,6.51,11.63)
  }
  roof(g,-11,38.876,0,147,47,17.851,0x53585a)
  for(const s of signs){
    const X=-11+s*71.01
    g.face([[X,37.642,-20.51],[X,37.642,20.51],[X,56.207,0]],brick,M.brick)
    g.at([X,0,0],[0,s*PI/2,0],()=>{
      doorway(g,0,0,.11,8.241,14.954,pale)
      for(const x of [-12,0,12])windows(g,x,27.81,.18,6.11,11.391,2,4)
      windows(g,0,43.84,.22,5.21,6.4)
    })
  }
  block(g,40,1,39.9,48.4,42,0x904735)
  g.face([[20,42,25.25],[60,42,25.25],[40,57.886,25.25]],brick,M.brick)
  g.at([40,0,1],PI/2,()=>roof(g,0,42.551,0,52.342,43.91,17.553,0x5c5a54))
  for(const s of signs){
    g.box(40+s*18.017,21.11,25.67,1.972,42.1,1.636,0x84412b,M.brick)
    g.box(40+s*18.017,38.77,26.4,2.573,.68,1.029,stone,M.stucco)
    for(const a of [-1,0,1])windows(g,40+a*10.734,30.13,25.43,7.15,13.4,2,4)
  }
  for(const j of [-5,-4,-3,-2])windows(g,j*13.9,9.593,20.732,7.151,12.446,2,4)
  vestibule(g,0,20.65,39.21,3)
  vestibule(g,40,25.26,29.44,2)
  g.sign(-.514,21.911,22.334,27.643,4.937,'Niebüll',{bg:'#ede7d5',ink:'#353b3d',border:'#6b5239',font:'Georgia'},0,1)
  g.box(0,17.217,24.51,41.48,.923,8.39,iron,M.zinc)
  eaves(g,-28,20.474,94,37.56)
  chimney(g,-56,54,-1)
  chimney(g,2,53.41,-2)
  for(const x of [-74.51,18.61,62.41])g.cyl(x,19.341,21.254,.863,38.62,0x797269,M.zinc)
}
function klanx(g:Shop){
  block(g,-1,0,93.1,29.52,15.631,0x9d4931)
  roof(g,-1,16.421,0,96.42,33.2,25.743,0x494541)
  for(const s of signs)g.face([[-1+s*46.6,15.2,-14.816],[-1+s*46.6,15.2,14.816],[-1+s*46.6,40.335,0]],brick,M.brick)
  block(g,5.55,3,44.135,32.81,30.154)
  const z=19.491
  g.face([[-16.576,30,z],[27.68,30,z],[16.144,43.028,z],[-5.051,43.028,z]],brick,M.brick)
  // Half hip over a gabled projecting bay.
  g.at([5.55,0,.917],PI/2,()=>{
    roof(g,0,30.673,0,40.432,47.12,25.681,0x494842,11.089)
    for(const s of signs)g.face([[-19.021,30.38,21.94*s],[19.021,30.38,21.94*s],[19.021,42.437,10.917*s],[-19.021,42.437,10.917*s]],brick,M.brick)
  })
  for(const s of signs)windows(g,5.55+5.816*s,36.133,z,7.32,6.726,2,2)
  for(const k of [-1,0,1])windows(g,5.55+13.423*k,23.635,z,8.363,6.678,2,2)
  for(let j=0;j<4;j++)windows(g,-12.054+j*6.347,6.429,z,5.636,10.216,3,3)
  windows(g,-35.54,8.261,14.891,7.329,8.141)
  doorway(g,17.913,0,z,10.608,12.711,0x54392c)
  doorway(g,-22.517,0,14.853,5.971,12.832,pale)
  g.sign(4.11,15.913,z+.486,24.39,4.173,'Klanxbüll',{font:'Georgia',bg:'#fff7de',ink:'#25221a'},0,1)
  for(const x of [-34,-24,37])g.box(x,28.961,9.543,4.821,.852,7.2,0x5a7078,M.window,[.998,0,0])
  chimney(g,-9.731,50.448,1.28)
}

function west(g:Shop){
  const top=41.331,d=48.31,color=0x794033
  block(g,0,-3,193.6,d,top,color)
  roof(g,0,top+.751,-3,203.321,d+6.52,31.913,0x64463d,24.284)
  for(const s of signs){
    const x=s*90.16
    block(g,x,11,44.717,41.184,21.638,0x774136)
    roof(g,x,22.262,11,50.314,46.638,25.334,0x66483c,21.07)
    for(const a of [-1,0,1])windows(g,x+a*12.041,11.879,31.631,8.936,13.643,3,4)
    for(let j=0;j<5;j++)windows(g,s*(9.771+j*13.927),31.648,21.213,8.213,13.841,3,4)
    for(const u of [35.554,50.727,64.131])windows(g,s*u,10.96,21.181,8.336,13.314,3,4)
    for(const u of [31.88,57.35]){
      g.box(u*s,51.261,12.549,9.683,9.474,10.272,color,M.brick)
      g.face([[s*u-4.84,55.991,17.692],[s*u+4.84,55.991,17.692],[s*u,60.413,17.692]],color,M.brick)
      g.at([u*s,0,12.549],PI/2,()=>roof(g,0,56.176,0,12.936,11.762,5.381,0x4b4e51))
      windows(g,s*u,51.711,17.887,6.183,7.423,2,3)
    }
    g.cyl(s*65.381,20.616,21.82,.693,41.295,0x737273,M.zinc)
  }
  vestibule(g,0,21.206,49.013,3)
  const copper=0x637876
  g.box(0,54.531,14.35,14.974,19.978,11.676,copper,M.copper)
  g.at([0,64.786,14.351],0,()=>{
    g.shape('reed',0,4.84,0,21.483,10.73,19.65,copper,M.copper,PI/4)
    g.cyl(0,10.776,0,.281,5.179,iron,M.zinc)
    g.oval(0,12.6,0,1.24,1.364,1.24,0xb69152,M.steel)
  })
  clock(g,0,57.676,20.494,11.28)
  g.box(0,19.489,29.186,58.329,1.047,16.441,iron,M.zinc)
  g.box(0,19.378,37.58,59,2.227,.629,0x754733,M.wood)
  g.sign(0,23.453,22.16,6.264,4.317,'DB',{ink:'#ca1a1d',bg:'#fff9ec',border:'#bc261d'},0,1)
  g.sign(0,19.412,37.974,32,.97,'W E S T E R L A N D    ( S Y L T )',{ink:'#ffefc8',bg:'#593323'},0,1)
  g.box(0,21.051,21.28,140,.537,.797,0xaa8c69,M.brick)
  eaves(g,0,21.117,187.736,40.174)
  chimney(g,-47,70,-3.626)
  chimney(g,70,69,-1.67)
}

function bench(g:Shop,x:number,z:number,color=0x82573f){
  g.at([x,0,z],0,()=>{
    for(const k of signs){
      g.box(5.236*k,1.437,0,.763,2.848,3.14,iron,M.zinc)
      g.box(5.236*k,3.393,-1.711,.31,5.393,.431,iron,M.zinc,[.132,0,0])
    }
    for(let i=0;i<4;i++)g.box(0,2.736,-1.237+i*.852,14.93,.274,.767,color,M.wood)
    for(let i=0;i<3;i++)g.box(0,3.7+i*.779,-1.677-i*.084,14.93,.696,.27,color,M.wood)
  })
}
export function stationLamp(g:Shop,stage:Stage,x:number,y:number,z:number,h=29,single=false){
  const c=0x4a514f
  g.cyl(x,y+h/2,z,.672,h,c,M.zinc)
  g.cyl(x,y+3.035,z,1.251,6.07,c,M.zinc)
  g.cyl(x,y+.358,z,2.546,.716,stone,M.concrete)
  for(const s of single?[1]:signs){
    const tip=x+s*4.36
    g.tube([x,y+h-3.86,z],[x+s*2.61,y+h-.614,z],.329,c,M.steel)
    g.tube([x,y+h-.696,z],[tip,y+h-.239,z],.443,c,M.zinc)
    g.cyl(tip,y+h-1.16,z,.298,1.734,iron,M.zinc)
    g.shape('cone',tip,y+h-2.18,z,3.269,1.769,3.269,c,M.zinc)
    g.oval(tip,y+h-3.076,z,2.158,1.155,2.158,0xffeaba,M.lamp)
  }
  stage.light(g.world(x,y+h-3.52,z),h*1.823)
}
function waiting(g:Shop,stage:Stage,small:boolean,X:number){
  const start=X-66.24,end=X+66.24
  if(!small){
    for(const s of signs){
      g.box(X,25.11,85+s*8.093,137.16,.907,16.441,0x566363,M.zinc,[s*.13,0,0])
      g.box(X,24.171,85+s*16.171,138.391,1.213,.36,0xa49f8c,M.satin)
      for(let j=0;j<8;j++){
        const x=start+6.61+j*17.31
        g.box(x,24.071,85+s*8.04,.431,.383,15.98,0xaeac9e,M.zinc,[s*.126,0,0])
      }
    }
    for(let k=0;k<5;k++){
      const x=X+(k-2)*32.34
      g.box(x,12.016,84.647,1.14,24.44,1.032,iron,M.zinc)
      g.box(x,1.226,84.647,1.861,2.442,1.937,0x565758,M.concrete)
      g.box(x,22.991,85,1.143,1.214,30.714,iron,M.zinc)
      for(const s of signs){
        g.beam([x,17.393,84.647],[x,22.71,85+s*9.039],.448,iron,M.steel)
        g.box(x+5.67,22.914,85+s*6.31,8.169,.574,1.014,0xffe3ae,M.coach)
      }
      if(k%2===0)stage.light(g.world(x,21.715,89),47)
    }
    g.box(X,25.89,85,139.51,.858,1.421,0x74716a,M.zinc)
    g.at([start+1,16.737,97.271],0,()=>clock(g,0,0,0,6.737))
    g.cyl(start+1,19.93,97.27,.304,7.25,iron,M.steel)
    for(const dx of [-45.9,-19.91,34.89,54.2])bench(g,X+dx,76.282)
  }else{
    bench(g,X-32.3,86.351)
    bench(g,X+28.791,86.351)
  }
  for(const i of [-1,1]){
    const x=X+i*(small?54.14:97.135)
    const z=small?85:80.44
    g.cyl(x,8.49,z,.739,16.801,iron,M.zinc)
    g.cyl(x,1.197,z,1.68,2.386,stone,M.concrete)
    g.box(x,14.997,z,6.341,6.203,.911,navy,M.satin)
    g.sign(x,14.997,z+.497,5.989,5.86,'1',{bg:'#12315b',ink:'#f3f3f3'},0,1)
    if(!small)stationLamp(g,stage,x+i*19.2,0,z,29)
  }
}
export function stations(g:Shop,stage:Stage){
  for(const [j,site] of sites.entries()){
    const {name,sku,x,w,d,h,len}=site,small=j===1,z=small?32:16
    const rand=rng(805+j*132)
    g.kit(sku,[x,level,z],[w,h,d],()=>{
      const assemble=[niebuell,klanx,west][j]
      assemble(g)
      stage.light(g.world(0,14.38,d/2+5),38)
      g.shadow(0,.011,1,w*1.521,d*1.873,.77)
    })
    g.kit('fr-platform',[x,level,0],[len,24,122],()=>{
      const height=level-base
      g.box(0,-height*.5,81.213,len,height-.18,45.436,stone,M.platformWall)
      g.box(0,-height*.5,22,w+55,height-.18,75,stone,M.platformWall)
      g.box(0,-.326,81.116,len,.652,45.692,0xb4a997,M.setts)
      g.box(0,-.328,21.321,w+55,.633,74.63,0xb4a997,M.setts)
      for(let j=0;j<7;j++)g.box(0,-j*1.644,-17.07-j*2.426,w+22,1.479,2.517,0xb0a797,M.concrete)
      for(const s of signs){
        g.box(s*(w*.5+26),-.681,13.58,1.83,2.442,65,0x9f9684,M.brick)
        if(!small)for(let k=0;k<4;k++){
          const X=s*(w/2+77+k*38)
          bench(g,X,70.61,0x53635e)
          if(k%2===0)stationLamp(g,stage,X+14,0,76,31)
          if(k===1)person(g,[X,0.19,70.76],0,'sit')
        }
        g.box(s*(len/2-4.16),.591,81.11,1.41,1.247,44.86,0x6b6d67,M.concrete)
        g.box(s*(len/2-4.16),4.359,80,.41,7.713,.43,iron,M.steel)
        for(let k=0;k<4;k++)g.box(s*(len/2-4.16),k*1.853+2.23,80,.249,.229,39.81,iron,M.steel)
      }
      g.box(0,.047,97.239,len,.094,1.491,0xf0eddc,M.tactile)
      for(let i=0;i<Math.ceil(len/9.739);i++){
        const k=len/Math.ceil(len/9.739)
        g.box(k*(i+.5)-len/2,-.444,102.38,k-.121,1.109,3.512,tint(0xc1bbae,rand(.91,1.038)),M.concrete)
      }
      const X=small?-4:j===0?91:128
      waiting(g,stage,small,X)
      for(const u of small?[-41.886]:[-94.7,96.47]){
        sign(g,u,12.241,90.88,name)
        for(const k of signs)g.box(u+8.931*k,5.67,90.88,.334,11.6,.497,iron,M.zinc)
      }
      if(small)stationLamp(g,stage,-6.75,0,81.497,25)
      else{
        for(const u of [-36,36])stationLamp(g,stage,u,0,62,28)
        g.box(-37,9.1,68.41,5.12,18.2,1.18,0x696961,M.zinc)
        g.sign(-37,10.367,69.03,4.53,8.597,'Sylt',{bg:'#f5e7c2',ink:'#2a5363'},0,1)
      }
      const count=small?8:22
      for(let i=0;i<count;i++){
        const X=((i%7)-3)*len*.097+rand(-7,7),Z=rand(76.77,92.741)
        person(g,[X,.121,Z],rand(-.88,.81),i===0?'guard':i%5===0?'bag':i%3===0?'walk':'wait')
        if(i%4===0){
          g.box(X+2.768,1.714,Z,2.837,3.382,1.511,i%8?0x414c57:0x8f4e39,M.satin)
          g.box(X+2.768,3.559,Z,1.021,.317,.211,0x34383a,M.steel)
        }
      }
    })
  }
}
