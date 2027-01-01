import {PI,rng} from '../../core/geometry.ts'
import {Shop,M,cast} from '../../render/workshop.ts'
import {across,along,black,sideOn,signs} from '../01/machine.ts'
import {floor,roadZ} from './land.ts'
import {ivory,iron,wood,dark} from './station.ts'
import * as T from 'three'

const chrome=0xe8e6dd,glass=0x334950,roadbed=0x666057
const paints=[0x9b3230,0x397c80,0xe2b467,0xa3d4c5,0x304c67,0x802728,0xf6eed2,0x365042,0x4fa0a4]
cast('nm-wheel',new T.CylinderGeometry(.5,.5,1,17))
export const paving=floor+.83
export function car(g:Shop,x:number,z:number,a:number,i:number,y=paving){
  const c=paints[i%paints.length],top=i%3?ivory:paints[(i+1)%paints.length]
  const pickup=i%5===2
  g.kit('nm-car',[x,y,z],[31,10.8,12.4],()=>{
    g.shadow(0,.094,0,37,16,.89)
    g.box(0,2.49,0,27.54,1.04,10.89,black,M.dark)
    g.box(-.4,4.12,0,27.74,3.55,11.1,c,M.lacquer)
    g.box(.42,2.54,0,28,.39,11.61,chrome,M.steel)
    g.box(7.78,5.67,0,11.28,1.04,10.16,c,M.lacquer)
    g.oval(10.49,5.64,0,8.89,1.95,11.07,c,M.lacquer)
    if(pickup){
      g.box(-8.96,5.77,0,10.54,.88,11.14,c,M.satin)
      g.box(-8.78,6.19,0,9.66,.24,9.38,wood,M.wood)
      g.box(-13.91,5.7,0,1.11,2.22,11.29,c,M.satin)
    }else g.oval(-9.23,5.14,0,12.6,2.71,11.41,c,M.lacquer)
    const center=pickup?.14:-2.14,l=pickup?8.32:13.37
    g.oval(center,7.11,0,l+3.67,6.01,10.71,glass,M.window)
    g.box(center,7.23,0,l,3.73,9.91,glass,M.window)
    g.oval(center,9.45,0,l+1.11,2.76,10.77,top,M.lacquer)
    g.box(center,9.42,0,l,.49,9.59,top,M.lacquer)
    for(const s of signs){
      const side=s*5.77
      g.oval(12.03,4.79,4.35*s,6.56,3.78,3.23,c,M.lacquer)
      g.oval(-10.23,4.67,4.39*s,9.92,3.45,3.05,c,M.lacquer)
      g.box(-.32,4.29,side,28.1,.59,.42,top,M.lacquer)
      g.box(-.32,4.71,side,28.2,.25,.59,chrome,M.steel)
      g.box(center,5.91,s*5.41,l+3.17,.33,.64,chrome,M.steel)
      g.box(center+.9,7.5,s*5.17,.51,3.66,.63,chrome,M.steel)
      g.box(center-.11,5.34,side+.17*s,1.61,.24,.19,chrome,M.steel)
      if(pickup)g.box(-8.97,6.12,s*5.36,10.81,1.47,.81,c,M.lacquer)
      for(const k of signs){
        g.beam([center+k*l*.44,9.64,s*4.81],[center+k*(l*.5+1.66),5.81,s*5.19],.56,top,M.steel)
        for(const [d,depth,col] of [[4.69,1.52,black],[3.89,1.64,ivory],[2.71,1.68,black],[2.42,1.83,chrome]])
          g.shape('nm-wheel',9.64*k,2.39,5.31*s,d,depth,d,col,col===chrome?M.steel:M.satin,across)
        g.oval(9.64*k,2.39,6.24*s,1.86,1.86,.59,chrome,M.steel)
      }
      g.cyl(15.18,5.31,s*4.41,2.16,.66,chrome,M.steel,along)
      g.cyl(15.56,5.31,s*4.41,1.59,.23,ivory,M.streetLight,along)
      g.box(-14.55,4.61,s*4.8,.53,1.53,1.1,0xbc2c1e,M.lampLens)
      g.box(14.73*s,2.53,0,1.24,.92,11.69,chrome,M.steel)
    }
    g.box(13.73,4.39,0,1.23,2.67,8.6,black,M.dark)
    for(let j=-5;j<=5;j++)g.box(14.48,4.42,j*.73,.44,2.23,.32,chrome,M.steel)
    g.box(14.63,4.23,0,.42,.32,8.61,chrome,M.steel)
    g.box(15.41,2.47,0,.23,1.11,2.83,0xde9a39,M.satin)
    g.tube([6.51,5.18,-5.53],[5.31,11.13,-5.63],.129,chrome,M.steel)
  },a)
}
function shield(g:Shop,x:number,z:number,a:number){
  g.at([x,0,z],a,()=>{
    g.box(0,11,0,.83,22,.92,iron,M.zinc)
    for(const s of signs)g.at([0,0,0],sideOn(s),()=>g.sign(0,19,.54,12.43,13,'NM-66',{size:102,art(ctx,w,h){
      ctx.fillStyle='#fcf2d8'
      ctx.beginPath();ctx.moveTo(w*.5,.015*h)
      for(const [u,v] of [[.76,.092],[.925,.03],[1,.16],[.93,.33],[1,.72],[.86,.86],[.5,.99],[.14,.86],[0,.72],[.07,.33],[0,.16],[.075,.03],[.24,.092]])ctx.lineTo(w*u,v*h)
      ctx.closePath();ctx.fill()
      ctx.strokeStyle='#241e1b';ctx.lineWidth=w*.048;ctx.stroke()
      ctx.fillStyle='#241e1b';ctx.textAlign='center';ctx.font='bold '+Math.floor(h*.16)+'px sans-serif'
      ctx.fillText('ROUTE',.5*w,.303*h)
      ctx.fillRect(.08*w,.35*h,.84*w,.04*h)
      ctx.font='bold '+Math.floor(h*.52)+'px Georgia';ctx.fillText('66',w*.5,h*.8)
    }}))
  })
}
function viaduct(g:Shop){
  for(let j=0;j<=6;j++){
    const x=620+(j-3)*151
    for(const s of signs){
      g.box(x,-88,129+s*18,12,172,10,0xbc926a,M.concrete)
      g.box(x,-88,129+s*18,16,172,4.5,0xd0a77f,M.concrete)
    }
    g.box(x,-14.34,129,19,12,54,0xb59172,M.concrete)
    for(let j=0;j<3;j++)g.box(x,-36-j*51,129,9,6,34,0xaf8262,M.concrete)
  }
  g.box(620,-3.01,129,910,5.9,53,0x9a7b5d,M.concrete)
  for(const s of signs){
    g.box(620,-7.23,129+s*21,907,9.21,4.81,wood,M.zinc)
    g.box(620,2.13,129+s*24,910,2.89,3.61,0xb49d7e,M.concrete)
    for(let i=-32;i<=32;i++)g.box(620+i*14.13,5.33,129+s*24,2.76,5.08,2.64,0xc3b18c,M.concrete)
    g.box(620,7.54,129+s*24,911,1.81,3.37,0xd2bfa1,M.concrete)
  }
}

export function highway(g:Shop){
  g.kit('nm-road',[125,floor,129],[4120,14,66],()=>g.at([-125,0,-129],0,()=>{
    viaduct(g)
    // The narrow local streets meet the main road without any stacked paint.
    function street(x:number,z:number,w:number,d:number){
      g.box(x,-.216,z,w,1.68,d,0x8b7a63,M.asphalt)
      g.box(x,.39,z,w+9,.25,d+9,0xc8ab85,M.grit)
    }
    for(const z of [-392,-146,312])street(-1102,z,1495,37)
    for(const x of [-1830,-1224,-881,-372])street(x,-63,36,785)
    street(-1588,-44,36,722)
    for(const x of [-1477,-616])street(x,-468,34,123)
    street(-1004,-497,985,45)
    for(const [x,w] of [[-1395,330],[-1052,293],[-631,447],[-251,193]])for(const s of signs){
      g.box(x,1.17,129+s*30.55,w,2.34,12.79,0xd2baa0,M.concrete)
      for(let t=0;t<w/10;t++)g.box(x+t*10-w/2,2.34,129+s*30.55,.107,.13,12.18,0x826c54,M.dark)
    }
    for(const [start,end] of [[-1850,1110],[1110,1890],[1890,2184]]){
      const dx=end-start,dz=roadZ(end)-roadZ(start),l=Math.hypot(dx,dz)
      g.at([(start+end)*.5,0,(roadZ(start)+roadZ(end))*.5],Math.atan2(dz,dx),()=>{
        g.box(0,-.71,0,l+5,3.02,47.91,roadbed,M.asphalt)
        g.box(0,.39,0,l,.43,52,0xbf9c79,M.grit)
        for(const s of signs)g.box(0,.821,s*21,l,.042,.55,0xe9dbb9,M.satin)
        for(let i=12;i<l-8;i+=39.4)g.box(i-l*.5,.848,0,18,.068,.66,0xf9e3b1,M.paint)
      })
    }
    for(const x of [-1540,-815,-474,26,1174,1959])for(const s of signs)shield(g,x,roadZ(x)+s*28,-s*1.14)
    // A concrete portal carries the end of the scenic highway into the rock.
    g.at([2142,.82,roadZ(2142)],PI*.5,()=>{
      g.box(0,14,-7,68,47,12,0x9c7054,M.ashlar)
      g.box(0,37,-6,73,3.33,17,0xb99374,M.concrete)
      g.box(0,11.5,.01,44,23,2,dark,M.dark)
      g.box(0,12,1.17,40,24,.57,0x181717,M.dark)
      for(const s of signs)g.box(26*s,15,0,7,36,11,0xb89374,M.concrete)
    })
  }))
  for(const [i,x] of [-1780,-1320,-973,-521,-116,264,571,769,1058,1193,1462,1844,1994].entries()){
    const s=i%2?1:-1
    car(g,x,roadZ(x)+s*11,(s<0?PI:0)+(x>1110&&x<1890?Math.atan(.205):0),i+5)
  }
  const r=rng(9355)
  for(let j=0;j<8;j++){
    const x=-1354+92*j
    car(g,x+r(-3,3),333,r(-.12,.16)-PI*.51,j)
    car(g,x,-487,j%2?PI:0,j+1)
  }
  for(let i=0;i<5;i++)car(g,-1514+43*i,146,PI-.03,3+i)
}
