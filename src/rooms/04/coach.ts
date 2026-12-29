import {PI} from '../../core/geometry.ts'
import {type Shop,M,tint} from '../../render/workshop.ts'
import type {Vehicle} from '../../core/types.ts'
import {signs,sideOn,lens,black,seal,brass,aluminium,along,across,type Fittings} from '../01/machine.ts'
import {type Rider} from '../01/rolling.ts'
import {person} from '../01/figures.ts'
import {under,roof} from '../03/saloon.ts'
import {blood,white,buffers} from './fittings.ts'

function seat(g:Shop,x:number,z:number,d:number,old:boolean){
  const c=old?0x995128:0x364e63,k=old?M.coachWood:M.upholstery
  g.at([x,7.64,z],d>0?0:PI,()=>{
    g.box(0,1.217,0,1.44,2.4,4.99,seal,M.steel)
    g.box(0,2.57,0,3.89,.56,6.06,tint(c,.691),M.satin)
    if(old){
      for(let j=0;j<6;j++){
        g.box(-1.51+j*.588,2.943,0,.557,.243,6.16,tint(c,j%2?1:1.155),k)
        g.box(-1.71-j*.11,3.348+j*.694,0,.281,.652,6.15,tint(c,j%2?1.18:1.036),k)
      }
      for(const t of signs)g.box(-2.267,5.018,t*2.79,.492,5.33,.358,0x764322,M.coachWood,[0,0,.156])
    }else{
      for(const s of signs){
        const y=s*1.562
        g.box(-.121,2.962,y,3.82,.44,2.945,c,k)
        g.oval(1.656,2.83,y,.811,.572,2.911,c,k)
        g.box(-1.822,5.626,y,.717,6.143,3.016,c,M.tweed,[0,0,.142])
        g.oval(-2.264,8.493,y,.916,1.64,3.08,0x334053,k)
        g.box(-1.787,8.61,y,.226,1.107,2.314,0xe0e2db,M.headcloth,[0,0,.121])
        g.box(-2.519,6.421,y,.154,2.72,2.75,0x96988f,M.interior,[0,0,.131])
        g.box(-2.633,6.99,y,.102,.319,.58,0x444647,M.interior)
      }
      for(const s of [-1,0,1]){
        g.box(-.28,4.52,s*3.08,2.85,.34,.231,0x242c32,M.satin)
        g.box(-.28,3.686,s*3.08,.344,1.514,.211,0x797970,M.steel)
      }
    }
  })
}
function passengerRoom(g:Shop,v:Vehicle,i:number,riders:Rider[],half:number,n:number,pitch:number,old:boolean){
  const lining=old?0xba8a55:0xd6cbb5,w=v.width/2
  g.box(0,7.481,0,half*2,.327,2*w-.61,old?0x845635:0x52595a,old?M.coachWood:M.seat)
  g.box(0,22.639,0,half*2,.524,2*w-.728,0xe2dcc9,M.interior)
  for(const s of signs){
    g.box(0,10.176,s*(w-.421),half*2,5.6,.397,lining,old?M.coachWood:M.interior)
    g.box(0,13.147,s*(w-.66),2*half,.412,.831,old?0x81532c:0xb5a893,M.coachWood)
    g.box(0,20.914,s*(w-.41),2*half,3.298,.557,lining,M.interior)
    g.box(0,21.027,s*6.918,2*half-3.3,.205,3.09,old?brass:0xb5ae99,M.zinc)
    g.box(0,21.249,s*5.262,2*half-3.3,.65,.357,old?brass:aluminium,M.steel)
    for(let j=-n;j<=n;j++){
      const x=j*pitch,d=j<-1?-1:1
      g.box(x+pitch*.41,21.681,s*6.494,.32,1.39,2.591,0x85867d,M.steel)
      seat(g,x,s*5.071,d,old)
      if(Math.abs(j)>1&&((j*7+i+s*4)%5===0||j===2&&s===1)){
        const part=person(g,[x,7.731,s*5.573],-d*PI/2,j%2||old?'sit':'read',old?0x4c4e4a:0x4a6e91)
        part.moving=true
        part.key=g.source.key+'-seat'+(j+n)+(s===1?'r':'l')+'-'+i
        riders.push({part,car:i,at:part.pos,yaw:-d*PI/2})
        g.box(x,21.742,6.89*s,3.91,1.216,2.177,j%2?0x8d552a:0x4f4547,M.satin)
      }
    }
    for(let j=-n;j<=n;j++){
      if(old&&j%2===0)continue
      g.box(j*pitch,22.151,1.62*s,old?2.31:pitch-.8,.235,old?1.53:.814,old?0xffd37f:0xffedc3,M.coach)
    }
    const x=(half-8.714)*s
    g.box(x,15.03,0,.832,14.712,2*w-.79,old?0x7c4926:0xb4ac9b,old?M.coachWood:M.interior)
    g.box(x-.471*s,14.45,0,.144,13.79,4.811,0x6a665c,M.satin)
    g.box(x-.58*s,16.73,0,.21,7.87,4.145,0x364342,M.window)
    g.sign(x-.614*s,21.53,0,7.633,.79,old?'III  ·  Nichtraucher':'Westerland  (Sylt)',{bg:old?'#815938':'#142746',ink:'#edd998'},[0,-s*PI/2,0],1)
  }
}

export function coach(g:Shop,v:Vehicle,i:number,lamps:Fittings,riders:Rider[],last:boolean){
  const old=v.shell==='prussia',half=v.length/2-2.68,w=v.width/2,n=old?4:5,pitch=old?10.386:12.199
  const green=0x304731,c=old?green:white
  under(g,v)
  g.box(0,6.887,0,half*2,1.692,w*2-.37,0x383b39,M.zinc)
  for(const s of signs){
    const z=s*w
    g.box(0,10.17,z-.221*s,half*2,6.228,.452,c,M.coach)
    g.box(0,21.143,z-.25*s,half*2,3.752,.531,c,M.coach)
    g.box(0,7.729,z,half*2,.634,.211,old?0x17211f:0x848984,M.satin)
    g.box(0,22.895,z,half*2,.335,.167,old?0x171919:0x777a73,M.steel)
    g.box(0,12.216,z+.029*s,half*2,old?.301:1.359,.163,old?0xb49059:blood,M.satin)
    if(old)g.box(0,20.149,z+.036*s,half*2,.193,.122,0xc59854,M.satin)
    const gap=old?.62:.87
    for(let j=-n;j<=n;j++){
      const x=j*pitch
      g.box(x,16.238,s*(w-.22),pitch-gap,6.36,.163,old?0x7b9690:0x49687d,M.glass)
      for(const d of signs){
        const pier=x+(pitch/2-gap/4)*d
        g.box(pier,16.282,s*(w-.269),gap/2,6.097,.66,old?c:0x222932,M.satin)
        g.box(x+(pitch/2-.426)*d,16.277,s*(w-.729),.55,6.19,.388,old?0x94663c:0xc4baa7,M.interior)
        g.box(x,16.24+d*3.083,s*(w-.072),pitch,.284,.291,old?0x283332:0x1a2022,M.satin)
      }
      if(old){
        g.box(x,18.09,s*(w-.088),pitch,.311,.311,0x394236,M.satin)
        g.box(x,18.91,s*(w-.304),pitch,1.45,.31,0x98805b,M.interior)
      }
    }
    for(const d of signs){
      const X=(half-4.114)*d,start=(n+.5)*pitch
      g.box(d*(half+start)*.5,16.235,s*(w-.268),half-start,6.182,.517,c,M.satin)
      g.box(X,14.556,s*(w+.051),6.592,13.65,.169,seal,M.satin)
      g.box(X,14.551,s*(w+.141),6.259,13.321,.078,old?tint(green,1.11):white,M.coach)
      g.box(X,16.418,s*(w+.18),4.877,6.873,.19,0x191d20,M.satin)
      g.box(X,16.396,s*(w+.277),4.152,6.143,.14,0x485a59,M.window)
      g.box(X+1.84*d,12.133,s*(w+.274),1.32,.31,.151,old?brass:aluminium,M.steel)
      g.box(X-4.18*d,12.71,s*(w+.268),.18,7.41,.21,aluminium,M.steel)
      g.sign(X-d*5.34,20.85,s*(w+.09),1.94,2.081,old?'III':'2',{transfer:true,ink:old?'#f8c670':'#353842'},sideOn(s))
    }
    if(!old)g.sign(0,10.07,s*(w+.106),3.282,2.011,'DB',{ink:'#b72120',bg:'#fff6ef',border:'#b4211f'},sideOn(s))
    g.sign((half-16.9)*s,9.646,s*(w+.103),12.78,1.971,old?'DRG   16 429':'IC    Westerland',{ink:'#efeaca',bg:old?'#272c23':'#224671'},sideOn(s))
    g.sign(s*17.456,8.799,s*(w+.131),19.52,.718,v.code,{transfer:true,ink:old?'#f4d292':'#373836'},sideOn(s))
    g.at([0,0,0],sideOn(s),()=>{
      g.box(half-.34,14.97,0,.65,15.46,w*2-.63,c,M.satin)
      g.box(half+.653,14.72,0,1.39,14.114,8.71,black,M.dark)
      for(let j=0;j<4;j++)g.box(half+j*.473,14.793,0,.231,14.384,9.068,seal,M.satin)
      for(const k of signs)g.box(half+1.69,15.23,k*1.76,.27,11.26,3.44,0x64605a,M.zinc)
      buffers(g,half-.34,true)
      if(last&&s===-1)for(const k of signs)lens(g,lamps.back,half,14.09,6.8*k,1.286,1.288,'tail')
    })
  }
  passengerRoom(g,v,i,riders,half,n,pitch,old)
  roof(g,-half,half,w+.116,23.01,old?1.59:2.913,old?0x54534d:0x80817f,old)
  if(old){
    g.box(0,24.758,0,v.length-16,1.632,7.48,0x292723,M.zinc)
    for(const s of signs)for(let j=-7;j<=7;j++)g.box(j*6.61,25.031,s*3.78,5.91,.77,.16,0x746947,M.window)
    roof(g,9-half,half-9,4.861,25.637,1.043,0x424241)
  }else{
    for(let j=-6;j<=6;j++)g.box(j*11.71,25.979,0,11.39,.41,5.63,0x8b8d89,M.zinc)
    for(const s of signs)for(let k=0;k<8;k++)g.box(s*(half-18+k*.782),26.257,0,.446,.31,5.034,0x3a3d3b,M.satin)
  }
}
