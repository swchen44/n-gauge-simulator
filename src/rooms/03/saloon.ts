import {PI,type V3} from '../../core/geometry.ts'
import type {Vehicle} from '../../core/types.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {along,across,aluminium,brass,seal,black,lens,knuckle,wiper,signs,sideOn,faceOn,css,type Fittings} from '../01/machine.ts'
import {person} from '../01/figures.ts'

const red=0xbe231b,cream=0xf1e7ca,bone=0xe7dac1,ash=0x9fa6a4
export function under(g:Shop,v:Vehicle){
  const half=v.length/2-2.64
  g.box(0,6.79,0,half*2,1.18,v.width-.74,0x2f3130,M.steel)
  g.box(0,5.88,0,v.pivot-v.wheelbase-5.6,1.15,12.7,0x2b2d2e,M.steel)
  for(const k of signs){
    g.box(0,6.33,7.01*k,2*half-.8,1.52,.66,0x434441,M.steel)
    const w=(v.pivot-v.wheelbase-9)/3
    for(let j=-1;j<=1;j++){
      g.box(j*w,4.48,k*4.24,w-.53,3.15,3.75,0x373837,M.steel)
      for(let i=0;i<4;i++)g.box(j*w,3.51+i*.48,k*6.19,w-.93,.16,.24,0x1f2222)
      g.cyl(j*w,4.59,k*6.41,.49,.36,0xb19f76,M.zinc,across)
    }
    for(const j of signs){
      for(const [y,z] of [[3.47,8.16],[5.04,7.84]])g.box(j*(half-4.74),y,k*z,5.84,.29,1.41,0x655d50,M.steel)
      for(const n of signs)g.box(j*(half-4.77)+n*2.31,4.75,k*7.64,.237,3.83,.46,0x4b4542,M.steel)
    }
  }
}
export function roof(g:Shop,left:number,right:number,w:number,y:number,height:number,c:number,ridges=false){
  const f=(i:number,x:number):V3=>[x,y+Math.cos(PI*i/22)*height,Math.sin(PI*i/22)*w]
  for(let i=-11;i<11;i++){
    g.face([f(i,left),f(i+1,left),f(i+1,right),f(i,right)],tint(c,.971+.028*Math.cos(i)),M.satin)
    for(const x of [left,right])g.face([[x,y,0],f(i,x),f(i+1,x)],c,M.paint)
    if(ridges&&i%2===0)g.beam(f(i,left+.25),f(i,right-.25),.145,tint(c,1.131),M.satin,.139)
  }
  g.box((left+right)*.5,y-.18,0,right-left,.48,w*2,c,M.satin)
}
function seat(g:Shop,x:number,z:number,dir:number,blue:boolean,fine:boolean){
  const chair=fine?0xe1ceb1:blue?0x6e6f65:0x4a6259
  g.at([x,7.37,z],dir===1?0:PI,()=>{
    g.box(0,1.18,0,1.64,2.05,1.64,0x504941,M.steel)
    g.box(.25,2.71,0,3.78,.77,4.34,chair,M.upholstery)
    g.box(-1.68,4.98,0,.8,5.99,4.29,chair,M.upholstery,[0,0,.122])
    g.oval(-2.01,7.63,0,.83,.98,4.18,chair,M.upholstery)
    g.box(-1.63,7.06,0,.116,1.13,2.69,fine?0xf0e0cf:0xe5e3d9,M.headcloth,[0,0,.122])
    for(const k of signs){
      g.box(-.11,4.05,k*2.099,3.81,.42,.34,fine?0xb27f4a:0x594636,M.coachWood)
      g.beam([1.5,3.88,2.07*k],[-.18,2.73,2.07*k],.22,0x5c5b4f,M.steel)
    }
  })
}
function inside(g:Shop,v:Vehicle,i:number,h:number){
  const wood=v.variant==='wood',blue=v.variant==='blue',antique=v.variant==='teak',cab=v.shell==='control'
  const wall=antique?0xa0683d:wood?0xad7644:blue?0xdea64b:0xd9cfac
  g.box(0,7.29,0,h*2,.284,15.73,wood?0x8d6846:blue?0x8e7657:0x6d644f,M.coachWood)
  g.box(0,20.39,0,h*2.01,.42,16.27,wall,M.interior)
  for(const k of signs){
    g.box(0,20.115,4.61*k,h*2-1,.21,.85,0xffdfa4,M.coach)
    g.box(0,20.145,5.16*k,h*2-.88,.37,.22,0x4f4a42,M.steel)
    g.box(0,10,7.6*k,h*2-.82,5.4,.34,wall,wood||antique?M.coachWood:M.interior)
    g.box(0,12.31,7.24*k,h*2-.82,.35,.72,wood?0x7b5132:0x968774,M.coachWood)
    if(antique){
      for(const x of [-4.65,-5.65,-6.65])g.box(0,10.28,k*Math.abs(x),h*2-9,.47,.931,0xab743b,M.wood)
      for(const y of [11.3,12.3,13.3])g.box(0,y,k*6.99,h*2-9,.77,.28,0x966338,M.wood)
      for(let j=-2;j<=2;j++)g.box(j*9,8.9,k*5.68,.54,3.22,2.81,seal,M.steel)
    }else{
      const x0=wood?[-21,-10.6,.5,11.6,22.7]:blue?[-19.8,-9.7,.5,10.7,20.9]:[-21.96,-14.64,-7.32,0,7.32,14.64,21.96]
      for(const x of x0){
        if(cab&&x>19)continue
        const dir=wood&&x<0?-1:1
        seat(g,x,4.56*k,dir,blue,wood)
        if((Math.abs(x)>9&&(Math.round(x*4)+k*2+i)%4===0||x===14.64&&i%2===0)&&i!==1){
          person(g,[x,7.48,4.64*k],-PI/2,'sit',i%2?0x3b6077:0x855339,undefined,undefined,true)
        }
      }
    }
    if(wood||blue){
      for(const x of [-16.42,-5.08,6.08,17.24]){
        if(wood){
          g.box(x,16.38,k*7.07,.84,1.89,.47,brass,M.steel)
          g.shape('cone',x,16.47,k*6.61,1.61,1.31,1.08,0xffd88d,M.coach)
          g.box(x,11.62,k*5.44,2.78,.28,3.59,0x875932,M.coachWood)
        }
      }
    }else if(!antique){
      for(const z of [4.89,5.98,7])g.tube([-h+1,18.85,k*z],[h-2,18.85,k*z],.184,0x989784,M.zinc)
      for(const x of [-23,-7,7,23])g.tube([x,20,4.83*k],[x,18.81,4.83*k],.183,0x6f695d,M.zinc)
    }
  }
  for(const k of signs){
    if(k===1&&cab)continue
    g.box(k*(h-.32),13.82,0,.56,13.17,15.71,wall,M.interior)
    g.box(k*(h-.69),13.87,0,.26,12.15,5.22,0x605a46,M.wood)
    g.box(k*(h-.85),15.47,0,.13,5.42,4.06,0x3c514c,M.windshield)
    g.box(k*(h-.95),11.49,1.38,.38,.19,1.52,brass,M.zinc)
    g.sign(k*(h-.661),18.73,-4.26,2.72,1.77,'車 '+(i+1),{ink:'#eee6c9',bg:'#4e5143'},[0,-k*PI/2,0])
    g.box(k*(h+.42),13.12,0,.95,13.8,7.21,0x2b2d2a,M.dark)
    for(let j=0;j<4;j++)g.box(k*(h+.15+j*.52),13.02,0,.28,13.43,7.45,0x494542)
  }
}
export function dashboard(g:Shop,x:number,train:string){
  g.at([x,0,0],0,()=>{
    g.box(0,9.71,0,2.97,5.28,14.4,0x475048,M.paint)
    g.box(-.27,12.37,0,3.91,.35,14.93,0x4e5850,M.zinc)
    for(let i=0;i<3;i++){
      const z=-3.99+i*1.86
      g.at([-1,12.81,z],[0,0,-.35],()=>{
        g.cyl(0,0,0,1.69,.52,black,M.zinc,along)
        g.cyl(-.28,0,0,1.32,.08,0xe9dec4,M.headcloth,along)
        for(let j=0;j<11;j++){
          const t=j*.446-2.23
          g.box(-.36,.48*Math.cos(t),.48*Math.sin(t),.022,.13,.034,0x192326,M.paint,[t,0,0])
        }
        g.beam([-.4,0,0],[-.4,.33,-.287+.27*i],.036,0xa92417)
      })
    }
    for(let k=0;k<6;k++)g.cyl(-1.32,12.72,1.16+k*.59,.37,.32,[0x1a6344,0xd89220,0x7c2117][k%3],M.ledPanel)
    g.tube([-1.03,12.61,-5.86],[-1.36,13.47,-5.86],.128,0x382d25)
    g.cyl(-1.36,13.42,-5.86,.71,.24,0x292831,M.satin)
    g.sign(-2.24,11.79,-2.54,3.67,.67,train,{ink:'#f1d592',bg:'#2f352e'},[0,-PI/2,0])
  })
}
export function cabFront(g:Shop,x:number,color:number,trim:number,lamps:Fittings['front'],kind:string){
  const wood=kind==='wood',classic=kind==='red',ww=wood?14.2:16.08
  g.box(x,10.16,0,.63,6.51,ww,color,wood?M.coachWood:M.lacquer)
  g.box(x,19.85,0,.63,1.43,ww,color,M.lacquer)
  g.box(x,16.34,0,.173,6.39,ww-.41,0x254451,M.windshield)
  for(const d of signs){
    g.box(x,16.33,d*(ww*.5-.7),.79,6.13,1.44,color,M.lacquer)
    if(!wood){
      g.box(x+.04,16.21,d*.22,.61,6,.32,seal,M.satin)
      g.box(x+.18,16.26,d*5.92,.31,5.79,.15,aluminium,M.steel)
    }
    for(const y of [13.41,19.12])g.box(x+.29,y,d*3.34,.24,.27,6.47,seal,M.satin)
    wiper(g,x+.46,13.55,3.34*d,d,3.92)
    if(classic)g.beam([x+.36,7.9,0],[x+.36,12.78,7.96*d],.66,trim,M.paint,.07)
    lens(g,lamps,x+.39,9.27,d*5.61,1.53)
    lens(g,lamps,x+.39,7.54,d*5.61,.83,.83,'tail')
    g.box(x+.41,8.23,d*7.04,.28,2.8,.32,aluminium,M.steel)
  }
  lens(g,lamps,x+.39,20.1,0,1.47)
  g.sign(x+.396,11.14,0,3.96,1.34,wood?'阿里山':'阿里山號',{ink:wood?'#b62110':'#fff4c6',bg:css(color),size:46},faceOn)
  g.box(x,5.94,0,.74,1.56,16.49,black,M.dark)
  knuckle(g,x-.92)
  dashboard(g,x-2.2,wood?'FORMOSA':'阿 里 山')
}
export function coach(g:Shop,v:Vehicle,i:number,lamps:Fittings){
  const h=v.length/2-2.5,redTrain=v.variant==='red',wood=v.variant==='wood',blue=v.variant==='blue'
  const cab=v.shell==='control'
  const side=wood?0xcf9b62:blue?0xe5e1cb:redTrain?red:0x743924,window=wood?0x2e2924:blue?0xf4edce:0xd4d3c3
  const stripe=redTrain?cream:blue?0x213870:wood?0x982818:0x51291c
  const mat=redTrain||blue?M.lacquer:M.coachWood
  under(g,v);inside(g,v,i,h)
  roof(g,-h-.38,h+.28,8.44,20.64,2.26,redTrain?0x928f84:blue?0x515659:0x635c51,true)
  if(!wood){
    for(const x of [-23,-11,1,13,25]){
      g.box(x,22.76,0,4.14,.58,4.92,0x66655f,M.steel)
      g.box(x,23.12,0,4.57,.28,5.43,ash,M.zinc)
    }
  }
  for(const k of signs){
    const z=k*8,glass=redTrain?0x315461:0x403d34
    g.box(0,9.87,z,h*2,5.39,.46,side,mat)
    g.box(0,19.84,z,h*2,1.74,.47,side,mat)
    g.box(0,15.87,z-.22*k,h*2,6.33,.097,glass,M.glass)
    g.box(0,19.69,z-.35*k,h*2,1.23,.38,wood?0xa47346:bone,M.interior)
    if(!wood){
      g.box(0,11.96,z+.27*k,h*2,1.17,.083,stripe,M.satin)
      g.box(0,7.46,z+.26*k,h*2,.46,.12,stripe,M.satin)
    }
    for(const y of [12.68,19.01])g.box(0,y,z+.16*k,h*2,.34,.32,window,M.satin)
    const xs=wood||blue?[-h,-h+7,-16.45,-5.12,6.12,17.26,h-7,h]:
      Array.from({length:10},(_,j)=>(j-4.5)*(2*h/9))
    for(const [n,x] of xs.entries()){
      const wide=n===0||n===xs.length-1||wood
      const w=wide?1.19:.71
      g.box(x,15.83,z-.02*k,w,6.22,.66,side,mat)
      g.box(x,15.77,z-.39*k,w+.39,6.73,.28,wood?0xa86431:blue?0xe5ba68:0xd2bd9b,M.interior)
      for(const sign of signs)g.box(x+sign*w*.5,15.82,z+.22*k,.21,6.16,.31,window,M.satin)
      if(wood)g.box(x,9.78,z+.236*k,.12,4.9,.12,0x987044,M.wood)
    }
    for(const d of signs){
      const x=d*(h-3.91)
      if(d===1&&cab)continue
      for(const b of [-3.09,3.09])g.box(x+b,13.7,z+k*.32,.13,12.69,.16,seal)
      g.box(x,7.02,z+k*.41,5.97,.32,.73,aluminium,M.zinc)
      g.box(x,13.12,z+k*.38,6,.76,.08,wood?0xbd241b:stripe)
      g.box(x-2.14,11.39,z+k*.46,.18,1.66,.22,aluminium,M.steel)
      for(const b of signs)g.tube([x+3.14*b,7.6,z+k*.81],[x+3.14*b,12.9,z+k*.81],.151,aluminium)
    }
    const title=wood?'FORMOSENSIS':blue?'VIVID EXPRESS':redTrain?'阿 里 山 林 業 鐵 路':'林　務　局'
    g.sign(0,9.38,z+k*.31,13.4,1.65,title,{ink:wood?'#713b21':'#ffefd3',bg:css(side),size:48},sideOn(k))
    g.sign(-20,9.28,z+k*.34,5.47,1.24,'No. '+(i+1),{ink:'#eee8c5',bg:'#293c36'},sideOn(k))
    g.sign(24.53,19.91,z+k*.33,6.2,1.27,'嘉義 ⇄ 祝山',{ink:'#fefad6',bg:'#27332c'},sideOn(k),1)
  }
  if(cab||!i)cabFront(g,h,side,blue?0xed7531:cream,lamps.front,v.variant!)
}
