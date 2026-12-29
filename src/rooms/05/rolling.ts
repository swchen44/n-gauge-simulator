import {PI,type V3} from '../../core/geometry.ts'
import {M,type Shop,tint} from '../../render/workshop.ts'
import type {Vehicle} from '../../core/types.ts'
import {type Rider,type RollingWorkshop} from '../01/rolling.ts'
import {person} from '../01/figures.ts'
import {signs,sideOn,lens,black,seal,brass,type Fittings} from '../01/machine.ts'
import {under,roof} from '../03/saloon.ts'
import {buffers} from '../04/fittings.ts'
import {engine,coal,drive} from './engines.ts'

const teak=0xa66839,honey=0xbd874e,inset=0x764023,trim=0xe2b968
const pitch=9.86,half=53.32,w=9.45
function seat(g:Shop,x:number,z:number,d:number,fabric:number){
  g.at([x,7.64,z],d>0?0:PI,()=>{
    g.box(-.11,1.19,0,2.01,2.37,4.89,seal,M.steel)
    g.box(0,2.49,0,3.98,.52,6.26,inset,M.coachWood)
    for(const s of signs){
      const y=1.54*s
      g.box(.12,2.98,y,3.84,.69,2.98,fabric,M.upholstery)
      g.oval(1.93,2.92,y,.64,.73,2.98,fabric,M.tweed)
      g.box(-1.86,5.58,y,.77,6.42,3.07,fabric,M.velvet,[0,0,.084])
      g.oval(-2.137,8.64,y,.91,1.41,3.07,fabric,M.tweed)
      g.box(-1.713,8.41,y,.211,1.41,2.41,0xf2dec0,M.headcloth,[0,0,.097])
      for(let j=0;j<3;j++)g.oval(-1.428-j*.081,4.67+j*1.119,y,.17,.157,.156,trim,M.steel)
    }
    g.box(-2.402,5.7,0,.211,6.98,6.33,inset,M.coachWood,[0,0,.08])
    for(const s of [-1,0,1]){
      g.box(-.26,4.563,s*3.096,2.81,.34,.277,teak,M.coachWood)
      g.box(-.99,3.786,s*3.096,.33,1.44,.294,brass,M.steel)
    }
  })
}
function saloon(g:Shop,v:Vehicle,i:number,riders:Rider[]){
  g.box(0,7.51,0,half*2,.293,2*w-.66,0x75472a,M.coachWood)
  g.box(0,7.691,0,half*2,.112,3.81,0x8a382c,M.tartan)
  g.box(0,22.94,0,half*2,.46,2*w-.71,0xe4d5b9,M.interior)
  for(const s of signs){
    g.box(0,10.254,s*(w-.442),half*2,5.6,.393,honey,M.coachWood)
    g.box(0,13.06,s*(w-.76),2*half,.48,.87,inset,M.coachWood)
    g.box(0,21.344,s*(w-.53),2*half,2.91,.477,honey,M.coachWood)
    g.box(0,20.317,s*6.81,90,.24,3.34,0x815630,M.coachWood)
    g.cyl(0,20.63,s*5.16,.32,90,brass,M.steel,[0,0,PI/2])
    for(let j=-4;j<=4;j++){
      const x=j*pitch,d=j<0?-1:1
      const fabric=v.variant==='ivory'?0x58416b:v.variant==='claret'?0x8b3b35:0x305946
      seat(g,x,5.22*s,d,fabric)
      for(const edge of signs){
        const u=x+edge*4.49
        g.box(u,16.54,s*8.59,.57,7.12,.39,teak,M.coachWood)
        for(let k=0;k<3;k++)g.cyl(u-edge*k*.23,16.59,s*(8.23+.081*(k%2)),.287,6.97,0x932f27,M.tweed)
        g.box(u-edge*.25,15.7,8.17*s,.89,.34,.29,brass,M.steel)
      }
      g.box(x+pitch*.447,21.53,s*6.62,.23,2.38,3.16,brass,M.steel)
      if(Math.abs(j)>1&&((j*3+i+4*s)%5===0||j===2&&s===1)){
        const p:V3=[x,7.731,s*5.76]
        const part=person(g,p,-d*PI/2,j%2?'sit':'read',j%2?0x494650:0x855434)
        part.moving=true
        part.key=g.source.key+'-seat'+(j+4)+(s===1?'r':'l')+'-'+i
        riders.push({part,car:i,at:part.pos,yaw:-d*PI/2})
        g.box(x,21.318,6.87*s,4.34,1.78,2.31,j%2?0x8f552a:0x573828,M.coachWood)
        for(const k of signs)g.box(x+k*1.4,21.31,6.87*s,.34,1.84,2.43,trim,M.steel)
      }
    }
    const x=s*45.55
    g.box(x,15.06,0,.85,15.09,2*w-.79,0x805029,M.coachWood)
    g.box(x-.49*s,14.61,0,.21,13.92,5.58,inset,M.coachWood)
    g.box(x-.66*s,16.84,0,.17,7.1,4.42,0x3c4948,M.window)
    g.sign(x-.68*s,21.77,0,10.26,1.11,s!==1?'LONDON  •  BELLCOURT':
      v.variant==='claret'?'MERIDIAN  •  MAIL':v.variant==='ivory'?'FINCH  •  STREET':'TIDEMERE  •  STAR',
      {font:'Georgia',bg:'#284233',ink:'#ffe4a6'},[0,-s*PI*.5,0],1)
    g.box(x-.71*s,13,-2.1,.38,.36,.79,brass,M.steel)
    for(const k of signs){
      g.box(x-.52*s,16.55,k*5.75,.43,4.64,4.85,brass,M.steel)
      g.sign(x-.79*s,16.55,k*5.75,4.33,4.28,k===1?'LONDON':'★',
        {font:'Georgia',ink:'#efdaac',bg:k===1?'#714232':'#254446',border:'#caab78'},[0,-s*PI*.5,0])
    }
  }
  for(let j=-3;j<=3;j++){
    const x=j*12.23
    g.cyl(x,22.58,0,3.71,.46,brass,M.steel)
    g.oval(x,22.17,0,2.71,1.01,2.71,0xffdda3,M.coach)
    for(const k of signs)g.box(x,22.463,k*3.82,.462,.59,7.41,inset,M.coachWood)
  }
}
function ends(g:Shop,v:Vehicle,lamps:Fittings,last:boolean,c:number){
  const h=v.length*.5-2.68
  for(const s of signs)g.at([0,0,0],sideOn(s),()=>{
    g.box(h-.34,15.18,0,.65,15.99,v.width-.62,c,M.satin)
    g.box(h+.613,14.74,0,1.31,14.08,8.71,black,M.dark)
    for(let j=0;j<4;j++)g.box(h+j*.465,14.791,0,.24,14.43,9.07,seal,M.satin)
    for(const k of signs)g.box(h+1.69,15.23,k*1.76,.27,11.26,3.44,0x654331,M.coachWood)
    buffers(g,h-.32,true)
    if(last&&s===-1)for(const k of signs){
      g.box(h,13.41,6.71*k,1.34,2.53,1.92,0xf3e2bb,M.satin)
      lens(g,lamps.back,h+.75,13.53,6.71*k,1.47,1.47,'tail')
    }
  })
}
function coach(g:Shop,v:Vehicle,i:number,lamps:Fittings,riders:Rider[],last:boolean){
  const c=v.variant==='claret'?0x7b2725:v.variant==='ivory'?0x274562:teak
  const panel=v.variant==='teak'?honey:0xe0c999
  under(g,v)
  for(const s of signs){
    const z=s*w
    g.box(0,10.19,z-.22*s,half*2,5.91,.46,c,M.coachWood)
    g.box(0,21.62,z-.23*s,half*2,3.05,.48,c,M.coachWood)
    for(const y of [7.92,12.64,20.42,22.53])g.box(0,y,z+.04*s,half*2,.171,.187,trim,M.steel)
    for(let j=-4;j<=4;j++){
      const x=j*pitch
      g.box(x,16.59,s*(w-.24),pitch-.74,7.05,.166,0x719590,M.glass)
      g.box(x,10.29,z+.047*s,pitch-1.23,3.75,.111,tint(c,1.16),M.coachWood)
      for(const d of signs){
        g.box(x+(pitch/2-.24)*d,16.541,s*(w-.251),.479,7.09,.591,panel,M.coachWood)
        g.box(x,16.576+3.433*d,s*(w-.061),pitch,.27,.294,inset,M.satin)
        g.box(x+4.27*d,10.29,s*(w+.15),.14,3.79,.15,trim,M.steel)
        g.box(x,10.29+1.88*d,s*(w+.15),8.69,.14,.15,trim,M.steel)
      }
      g.box(x,19.311,s*(w-.083),pitch,.25,.333,teak,M.satin)
      if(j%2===0)g.sign(x,10.37,z+.26*s,2.7,2.28,j===0?'★':'III',{font:'Georgia',ink:'#ffdf8a',transfer:true},sideOn(s))
    }
    for(const d of signs){
      const X=d*48.79
      g.box(X,16.57,s*(w-.245),8.98,7.17,.51,c,M.satin)
      g.box(X,14.68,s*(w+.082),7.16,13.41,.17,seal,M.satin)
      g.box(X,14.67,s*(w+.165),6.81,13.15,.109,c,M.coachWood)
      g.box(X,16.54,s*(w+.233),5.14,6.81,.153,0x202128,M.satin)
      g.box(X,16.54,s*(w+.325),4.68,6.33,.16,0x38473d,M.window)
      g.box(X+2.38*d,12.16,s*(w+.31),1.24,.31,.23,brass,M.steel)
      g.cyl(X-3.87*d,12.826,s*(w+.248),.21,8.55,brass,M.steel)
      g.sign(X,10.24,z+.361*s,4.16,1.43,'Nº '+v.code,{font:'Georgia',ink:'#ffdf8c',transfer:true},sideOn(s))
    }
    g.sign(0,21.49,z+.174*s,22.74,1.86,v.variant==='claret'?'MERIDIAN  MAIL':v.variant==='ivory'?'FINCH  STREET':'TIDEMERE   ✦   STAR',
      {font:'Georgia',bg:'#18342b',ink:'#ffe9a9',border:'#d1a263'},sideOn(s))
  }
  saloon(g,v,i,riders)
  ends(g,v,lamps,last,c)
  roof(g,-half,half,w+.26,23.38,1.61,0x494743,true)
  g.box(0,25.1,0,92.1,1.71,7.68,0x3e3129,M.zinc)
  for(const s of signs)for(let j=-7;j<=7;j++)g.box(j*6.128,25.48,s*3.88,5.59,.86,.18,0x927452,M.window)
  roof(g,-46.8,46.8,4.73,26.16,.94,0x615e56)
}

function mail(g:Shop,v:Vehicle,lamps:Fittings){
  const red=0x813328
  under(g,v)
  ends(g,v,lamps,false,red)
  for(const s of signs){
    g.box(0,11.54,s*9.07,72.36,8.77,.46,red,M.coachWood)
    g.box(0,21.66,s*9.07,72.36,3.44,.46,red,M.coachWood)
    for(const y of [7.91,15.31,20.46,22.37])g.box(0,y,s*9.35,72.36,.183,.166,trim,M.steel)
    for(let j=-4;j<=4;j++){
      const x=j*8
      g.box(x,17.91,s*9.14,7.19,4.27,.23,0x758073,M.glass)
      for(const k of signs)g.box(x+3.76*k,17.89,s*9.07,.51,4.19,.49,red,M.coachWood)
    }
    g.sign(0,11.24,s*9.43,23.11,2.83,'R O Y A L   •   M A I L',{font:'Georgia',transfer:true,ink:'#f5d692'},sideOn(s))
    for(const k of signs){
      g.box(23*k,14.71,s*9.37,14.31,13.63,.31,0x974534,M.coachWood)
      for(let j=-3;j<=3;j++)g.box(23*k+1.96*j,14.71,s*9.56,.16,13.31,.13,inset,M.coachWood)
      g.box(23*k,14.83,s*9.67,1.51,.31,.34,brass,M.steel)
      g.box(23*k,6.19,s*9.16,14.96,.19,2.2,seal,M.steel)
    }
  }
  for(let i=0;i<=5;i++)g.box(0,10.56+i*2.31,-5.6,55,.34,4.41,teak,M.coachWood)
  for(let j=-9;j<=9;j++){
    g.box(2.91*j,16.42,-5.6,.29,11.75,4.41,teak,M.coachWood)
    g.shape('hem',3.1*j,10.58,4.1,3.26,5.43,3.63,0xa18558,M.tweed)
    for(let k=0;k<5;k++)g.box(2.91*j,11+k*2.31,-5.78,2.37,.41+((j*k+51)%5)*.23,3.71,0xecd9a8,M.paper)
  }
  roof(g,-36.48,36.48,9.54,23.34,1.77,0x494847,true)
}
export const rolling:RollingWorkshop={
  paint(g,m,i,lamp,riders){
    const v=m.vehicles![i],color=parseInt(m.livery.slice(1),16)
    switch(v.shell){
      case 'yard06':case 'wren44':engine(g,v,color,lamp.front);break
      case 'wrenCoal':coal(g,color);break
      case 'pullman':coach(g,v,i,lamp,riders,i===m.vehicles!.length-1);break
      case 'letter':mail(g,v,lamp);break
    }
    return true
  },
  drive
}
