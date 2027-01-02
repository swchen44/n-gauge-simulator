import {type V3} from '../../core/geometry.ts'
import {Shop,M,mould} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {S,H,brown,cream,red,green,navy,flag,visitor} from './craft.ts'
import {ground} from './land.ts'

const gold=0xe6a63d,bright=0xf3ca68,gilt=0xc28022,orange=0xc84819,ivory=0xf4e9d3,jade=0x12654e
mould('mk-bell',[[0,0],[.5,0],[.49,.08],[.41,.115],[.354,.267],[.32,.51],[.29,.71],[.246,.84],[.176,.94],[.09,1],[0,1]],36)
mould('mk-finial',[[0,0],[.5,0],[.36,.178],[.19,.472],[.081,.76],[0,1]],16)
function stupa(g:Shop,x:number,z:number,n:number){
  g.at([x,0,z],0,()=>g.scale(n,n,n,()=>{
    for(let j=0;j<5;j++){
      const w=110-7*j
      g.box(0,3.13+j*6.18,0,w,6.31,w,ivory,M.plaster)
      g.box(0,5.9+j*6.18,0,w+.26,.79,w+.26,j%2?bright:gold,M.steel)
    }
    g.shape('turning',0,32,0,82,4.7,82,gilt,M.steel)
    for(let j=0;j<4;j++){
      const r=78-j*5.02
      g.shape('turning',0,36+j*3.86,0,r,3.92,r,gold,M.coach)
      g.shape('turning',0,37+j*3.86,0,r+.67,.81,r+.67,bright,M.steel)
    }
    g.shape('mk-bell',0,50,0,68,53,68,gold,M.steel)
    for(let j=0;j<4;j++){
      const d=50.3-j*1.81
      g.shape('turning',0,62+j*2.3,0,d,.78,d,bright,M.steel)
    }
    g.box(0,106,0,23.61,8.84,23.61,gold,M.coach)
    g.box(0,110.68,0,28.18,1.81,28.18,bright,M.steel)
    g.shape('mk-finial',0,111.36,0,29.76,78,29.76,gold,M.steel)
    for(let j=0;j<19;j++){
      const w=30.76*(1-j/22)**1.8+1.11
      g.shape('turning',0,112+j*3.24,0,w,1.86,w,j%3?gold:bright,M.steel)
    }
    g.cyl(0,188.38,0,.71,25.31,gilt,M.steel)
    for(let j=0;j<5;j++)g.shape('cone',0,183.64+j*2.74,0,6.71-j,1.9,6.71-j,gold,M.steel)
    g.oval(0,201.12,0,2.74,3.71,2.74,bright,M.steel)
    for(const k of S)for(const d of S){
      g.cyl(44*k,17,44*d,6.66,15.6,gold,M.steel)
      g.shape('mk-finial',44*k,24.71,44*d,7.14,24.81,7.14,gold,M.steel)
    }
  }))
}
// Each roof has a separate bargeboard and recurved finial. Bands step
// back with the pitch of the tiles, including the returns over the porch.
function gable(g:Shop,y:number,w:number,d:number,h:number,c:number){
  for(const k of S){
    const rise=Math.atan2(h,w),l=Math.hypot(w,h)
    g.box(k*w/2,y+h/2,0,l,1.66,d*2,c,M.pantile,[0,0,-k*rise])
    for(const j of [0,1,2]){
      const t=j*2.12
      g.box(k*(w-t),y+t*h/w+1.04,0,3.06,.86,d*2+.91,j===1?green:gold,M.coach,[0,0,-k*rise])
    }
    for(let z=-d;z<d;z+=3.41)g.beam([0,y+h+.81,z],[k*w,y+.91,z],.39,0xf2903a,M.coach)
    g.face([[-w,y,d*k],[0,y+h,d*k],[w,y,d*k]],0x9d2919,M.wood)
    g.box(0,y+.61,k*(d+.57),w*2.08,2.45,1.21,gold,M.steel)
    for(let j=-5;j<=5;j++){
      const x=j*w/6,r=(1-Math.abs(x)/w)*h
      g.shape('mk-finial',x,y+1.16,k*(d+1.26),w*.139,r*.88,1.19,bright,M.steel)
    }
    for(const sign of S){
      const t=d*sign
      for(let j=0;j<3;j++){
        const l=j*.88
        g.beam([0,y+h+l,t],[k*w,y+l,t],1.18,j===1?jade:gold,M.steel)
      }
      let prev:V3=[w*k,y,t]
      for(let j=1;j<=9;j++){
        const f=j/9,p:V3=[k*w*(1+.18*f),y+h*(.47*f*f-.087*f),t+2*f*sign]
        g.tube(prev,p,2.74-2.39*f,gold,M.steel)
        prev=p
      }
      for(let j=0;j<10;j++){
        const u=(j+.5)*.1
        g.shape('cone',k*w*u,y+h*(1-u)+3,t,1.43,4.21,1.34,bright,M.steel,[0,0,k*-.39])
      }
    }
    g.tube([0,y+h,d*k],[0,y+h+8.83,(d+2.83)*k],2.11,bright,M.steel,'cone')
    g.tube([0,y+h+8.13,(d+2.51)*k],[0,y+h+13.41,(d+7.31)*k],1.11,gold,M.steel,'reed')
  }
  g.box(0,y+h+.42,0,2.64,2.81,d*2.09,gold,M.steel)
}
function hall(g:Shop){
  for(let j=0;j<4;j++)g.box(0,1.58+j*3.16,0,115-j*3.74,3.18,177-j*3.74,j===0?0xb29b78:ivory,M.plaster)
  g.box(0,32,0,74,42,115,ivory,M.plaster)
  for(const k of S){
    for(let j=-3;j<=3;j++){
      const z=j*21.27
      g.cyl(k*45.36,30.24,z,3.87,37.83,ivory,M.plaster)
      for(const y of [13,16,44,47])g.cyl(k*45.36,y,z,4.81,1.17,gold,M.steel)
      g.beam([k*45,40,z],[k*59,49,z],1.68,red,M.wood)
      if(Math.abs(j)<3){
        g.box(k*37.26,31.44,z,.94,21.42,10.44,gold,M.steel)
        g.box(k*37.8,31.44,z,.39,18.17,8.69,red,M.wood)
        g.box(k*38.16,31.44,z,.39,18.17,.71,bright,M.steel)
        g.shape('mk-finial',k*37.61,42,z,1.78,8.05,12.65,gold,M.steel)
      }
    }
    g.box(0,26.37,k*58.32,23.31,28.64,1.76,gold,M.steel)
    g.box(0,26,k*59.54,19.62,26.61,1.34,brown,M.wood)
    for(const m of S)g.box(m*4.74,26,k*60.37,7.99,25.87,.78,red,M.wood)
    g.shape('mk-finial',0,40.26,k*58.62,24.94,13.94,2.19,gold,M.steel)
    for(let j=0;j<6;j++)g.box(0,11.73-j*1.94,k*(84.11+j*3.16),28.81,1.91,3.24,ivory,M.concrete)
    for(const n of S){
      const a:V3=[n*14.61,15.71,83*k],b:V3=[n*14.61,5.31,101*k]
      g.tube(a,b,2.79,jade,M.lacquer)
      g.oval(...b,4.11,7.21,3.31,gold,M.steel)
      g.shape('mk-finial',b[0],8,b[2],3.41,8.34,3.17,gold,M.steel)
    }
  }
  gable(g,47.31,59,81,27,orange)
  gable(g,56.43,53.81,69,31.7,0xc7381b)
  gable(g,66.84,42.26,56,34.17,orange)
}
export function temple(stage:Stage,g:Shop){
  const x=-1578,z=12
  g.kit('mk-temple',[x,ground,z],[474,202,363],()=>{
    g.box(0,.29,0,462,.62,344,0xc9b588,M.setts)
    g.box(0,.67,0,419,.32,294,0xd6be95,M.concrete)
    stupa(g,-97,-27,1)
    for(const k of S)for(const j of S)stupa(g,-97+k*79,-27+j*82,.31)
    g.at([88,0,-13],0,()=>hall(g))
    for(const sign of S){
      for(let j=0;j<2;j++){
        const len=j?416:294
        g.at(j?[0,0,sign*149]:[sign*208,0,0],j?0:H,()=>{
          for(let h=-len*.5;h<len*.5;h+=16){
            if(j&&sign>0&&Math.abs(h+8-88)<28)continue
            g.box(h+8,4.31,0,16,7,.99,ivory,M.plaster)
            g.box(h+8,7.84,0,16,.71,1.84,red,M.coach)
            g.box(h,6.33,0,2.76,10.86,2.75,cream,M.plaster)
            g.shape('mk-finial',h,11.64,0,3.84,6.89,3.84,gold,M.steel)
          }
        })
      }
      g.box(88+sign*19.63,14.71,149,6.16,28.36,6.11,ivory,M.plaster)
      g.box(88+sign*19.63,26.63,149,8.91,3.36,8.87,gold,M.steel)
      flag(g,88+sign*32,36.22,151,1.82,sign*.33)
      stage.light(g.world(-97+sign*53,32,38),167)
      stage.light(g.world(88+sign*43,29,66),123)
    }
    g.at([88,0,149],0,()=>gable(g,28.31,24.61,9.66,14.61,orange))
    for(let j=0;j<13;j++)visitor(g,[j*19-149,.87,93+Math.cos(j*17)*23],1.7+j*.27,j%3?'walk':'camera',j%2?cream:navy)
  })
}
