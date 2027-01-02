import {PI,rng,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {S,H,teak,steel,brown,cream,iron,red,navy,plaster,fabric,thai,
  signboard,slats,roof,flag,balustrade,lantern,visitor} from './craft.ts'
import {ground} from './land.ts'
import {front,marketStart,marketEnd,gateX} from './tracks.ts'

const shops=['สมุทรสงคราม','บ้านชา','ร้านขายยา','ของฝาก','รถไฟ','อาหารตามสั่ง','ขนมไทย','กาแฟ','ผลไม้สด','จุดจำหน่ายตั๋ว','แว่นตา','น้ำแข็ง']
const inks=['#922816','#215644','#154672','#c56226','#325865','#a23236']
const tins=[0x96483e,0x708481,0x446576,0x9c9485,0x8b6b48,0x566968]
function motor(g:Shop,x:number,y:number,z:number,a:number,n:number,small=false){
  const c=fabric[n%fabric.length]
  g.kit(small?'mk-scooter':'mk-tuk',[x,y,z],small?[12.31,7.69,4.46]:[20.56,12.29,10.11],()=>{
    const w=small?1.45:1.88
    const tyre=(x:number,z:number)=>{
      for(const [k,c,b] of [[2,0x28282a,.89],[1.29,0xaca998,.94],[.56,iron,1]])g.cyl(x,w,z,w*k,b*w,c,M.zinc,[H,0,0])
    }
    tyre(small?4.36:7.42,0)
    if(small)tyre(-4.41,0)
    else for(const k of S)tyre(-5.74,k*4.24)
    const u=small?4.37:7.42
    for(const k of S){
      g.tube([u,w,k*.89],[u-1.4,5.99,k*.68],.29,steel,M.steel)
      g.tube([u-1.41,6.31,k*1.71],[u-1.54,7.68,k*2.25],.11,steel,M.steel)
      g.oval(u-1.53,7.68,k*2.23,.21,.62,.71,steel,M.steel)
    }
    g.tube([u-1.28,6.36,-2.44],[u-1.28,6.36,2.44],.34,iron,M.zinc)
    g.oval(u-.34,4.13,0,1.54,3.29,2.28,c,M.coach)
    g.cyl(u+.42,4.82,0,1.11,.32,0xffedab,M.lamp,[0,0,H])
    if(small){
      g.box(-.42,2.11,0,8.98,.62,2.13,c,M.coach)
      g.oval(-2.6,3.23,0,6.72,2.45,2.64,c,M.coach)
      g.oval(-2.12,4.49,0,6.08,1.46,2.38,iron,M.seat)
      g.box(-5.71,3.72,0,.36,.78,1.34,red,M.lampLens)
      g.box(u+.66,4.94,0,1.42,1.26,2.21,iron,M.zinc)
      g.box(u+.66,5.59,0,1.54,.19,2.34,steel,M.zinc)
    }else{
      g.box(-1.35,2.61,0,16.18,.86,9.48,c,M.coach)
      g.box(-8.26,4.82,0,2.44,4.67,9.36,c,M.coach)
      g.box(-6.39,4.48,0,4.22,1.11,8.31,0xbd4335,M.seat)
      g.box(-8.02,5.78,0,.95,3.29,8.56,0xcd5846,M.seat)
      g.box(1.82,4.16,0,2.86,1.06,4.61,iron,M.seat)
      g.box(.46,5.32,0,.83,3.42,4.52,iron,M.seat)
      for(const k of S){
        g.box(-5.41,4.08,k*4.43,7.94,2.41,.65,c,M.coach)
        g.box(-5.36,4.89,k*4.81,8.21,.49,.33,0xf6a62f,M.satin)
        for(const u of [-8.64,.04,4.18])g.tube([u,2.81,k*4.58],[u-.32,11.51,k*4.02],.28,steel,M.steel)
        for(const y of [5.61,6.52,7.55])g.tube([-8.71,y,k*4.49],[.19,y,k*4.49],.22,0xc4c0a7,M.steel)
      }
      g.box(-2.23,11.41,0,15.93,1.05,9.76,navy,M.awning)
      g.box(-2.21,10.98,0,16.06,.33,9.92,cream,M.satin)
      g.box(4.75,8.92,0,.23,4.16,8.18,0x82a4a5,M.glass,[0,0,.33])
      g.box(4.86,10.98,0,.56,1.36,4.32,cream,M.satin)
      g.sign(5.16,10.98,0,4.14,1.21,'TAXI',{bg:'#f8cb57',ink:'#2a3637',size:38},[0,H,0])
    }
    g.shadow(0,.054,0,small?13:20,small?4.36:11,.97)
  },a)
}
function compressor(g:Shop,x:number,y:number,z:number){
  g.box(x,y,z,5.6,4.02,2.52,0xc6bda6,M.zinc)
  g.cyl(x-.62,y,z+1.29,3.27,.16,iron,M.zinc,[H,0,0])
  for(let k=-3;k<=3;k++)g.box(x-.62+k*.41,y,z+1.43,.113,3.54,.12,cream,M.zinc)
  g.tube([x+2.73,y,z],[x+3.88,y-.7,z],.188,steel,M.zinc)
  g.tube([x+3.88,y-.7,z],[x+3.88,y-3.5,z-.61],.188,steel,M.zinc)
}
type Block={x:number,z:number,w:number,d:number,h:number}
export const blocks:Block[]=[]
export function shop(g:Shop,x:number,z:number,w:number,depth:number,a:number,n:number,market=false,levels=2){
  const r=rng(551+n*23),c=plaster[n%plaster.length],trim=tins[n%6],wood=n%2?0x33695b:0x663d28
  const h=levels*19.4+2.4,s=depth/2,y=market?-.31:ground
  const detail=market||n%2===0
  const axis=Math.abs(Math.sin(a))>.6
  blocks.push({x,z,w:axis?depth:w,d:axis?w:depth,h:h+y+7.91})
  g.kit('mk-house',[x,y,z],[w,h+5.36,depth],()=>{
    g.box(0,h/2,0,w-.48,h,depth,c,M.stucco)
    g.box(0,-.18,0,w,1.04,depth+1.58,0x928978,M.concrete)
    for(const k of S){
      g.box(k*(w/2-.81),h/2,s+.14,1.46,h+.31,1.18,tint(c,.87),M.concrete)
      g.box(k*(w/2-.86),8.9,s+3.73,1.38,17.97,1.28,cream,M.concrete)
    }
    g.box(0,18.72,s+2.76,w-.1,1.51,7.69,tint(c,.79),M.concrete)
    g.box(0,18.51,s+6.68,w-.12,.73,.19,wood,M.wood)
    g.box(0,8.3,s+.38,w-4.78,16.71,.74,0x312722,M.dark)
    for(let j=-2;j<=2;j++){
      const u=j*(w-4.89)/5
      g.box(u,7.71,s+.84,(w-5.3)/5-.31,14.64,.48,j%2?0x524e41:0x373735,j%2?M.window:M.dark)
      g.box(u,2.16,s+1.17,(w-5.3)/5-.35,4.22,.26,wood,M.wood)
    }
    if(!market)signboard(g,0,15.02,s+2.53,w*.74,4.55,shops[n%shops.length],inks[n%inks.length],undefined,1)
    if(detail&&!market)for(const k of S)lantern(g,k*w*.379,13.21,s+4.98,red,1.05)
    for(let j=1;j<levels;j++){
      const dy=j*19.4
      g.box(0,dy,s+.58,w,.88,2.21,cream,M.concrete)
      if(j>1)g.box(0,dy,s+2.11,w-2.49,.84,5.41,tint(c,.89),M.concrete)
      if(detail)balustrade(g,w-3.71,dy,s+(j===1?6.44:4.46),wood,5.06)
      else g.box(0,dy+1.88,s+4.44,w-2.08,3.71,.68,cream,M.wood)
      for(const k of [-1,0,1]){
        const q=k*w*.29
        g.box(q,dy+8.21,s+.34,w*.228,13.04,.64,cream,M.concrete)
        g.box(q,dy+8.23,s+.69,w*.201,12.03,.47,0x3b4d50,M.window)
        g.box(q,dy+8.23,s+.94,.42,12.11,.57,cream,M.wood)
        g.box(q,dy+10.81,s+1.02,w*.216,.43,.42,brown,M.wood)
        if(detail&&k&&(n+j+k)%3!==0)slats(g,q+k*2.38,dy+8.21,s+1.16,4.26,11.2,wood)
        g.box(q,dy+7,-s-.16,w*.167,10.84,.61,0x344641,M.window)
        g.box(q,dy+7,-s-.63,.56,11.22,.48,teak,M.wood)
      }
      if(detail&&j===1){
        compressor(g,w*.427,dy+10.31,s+2)
        if(n%3)for(let k=0;k<5;k++){
          const cx=-w*.32+k*3.11
          g.box(cx,dy+3.92,s+6.71,2.86,r(2.56,4.11),.51,fabric[(n+k)%fabric.length],M.awning,[.006,0,k*.021])
        }
      }
    }
    g.box(0,h+.18,s+.74,w,2.98,2.44,cream,M.concrete)
    g.box(0,h+1.81,s+.74,w,1.01,3.03,tint(c,.77),M.concrete)
    if(n%3){
      roof(g,0,h,-.61,w-.44,depth+3.07,5.77,trim,tint(trim,.84),0,market)
    }else{
      g.box(0,h,0,w,.66,depth,0x897862,M.concrete)
      g.cyl(-w*.23,h+5.18,-s*.47,8.18,10.11,0x617783,M.zinc)
      for(const dy of [.47,5.61,10.27])g.cyl(-w*.23,h+dy,-s*.47,8.41,.44,steel,M.steel)
      for(let k=-1;k<=1;k++)g.box(w*.21,h+.74,s*.47+k*3.54,10.88,1.28,3.26,0x746451,M.zinc)
    }
    if(detail&&n%4===0){
      g.cyl(w*.21,h+10,0,.28,17.61,iron,M.zinc)
      for(let j=0;j<5;j++)g.box(w*.21,h+18,j*1.31,4.52+j*.31,.18,.17,steel,M.steel)
      g.box(w*.21,h+17.86,2.61,.21,.19,6.73,steel,M.steel)
      flag(g,-w*.34,h+7,s+1.37,1,.35)
    }
    if(market){
      g.box(-w*.46,29.18,s+9.48,.87,15.42,6.74,0x5e3b2a,M.wood)
      const h1=shops[n%shops.length]
      if(n%3===2){
        g.box(0,h-2.78,s+2.14,w*.83,7.32,.89,teak,M.zinc)
        g.sign(0,h-2.78,s+2.61,w*.806,6.74,h1,{bg:inks[n%6],ink:'#ffebbe',size:58,font:thai,weight:800},0,1)
      }
      for(const sign of S)g.sign(-w*.46+sign*.48,29.18,s+9.53,6.52,15.06,'ตลาด',{vertical:true,bg:inks[n%6],ink:'#fff2c5',font:thai,size:45},[0,sign*H,0],1)
    }
  },a)
}

function wires(g:Shop,x:number,z:number,num:number,gap:number,seed:number,a=0,y=ground){
  g.at([x,y,z],a,()=>{
    for(let i=0;i<num;i++)g.kit('mk-cable',[gap*i,0,0],[6.16,74,8.17],()=>{
      g.box(0,37,0,1.43,74,1.44,0x95907f,M.concrete)
      for(const height of [32.2,51.67,67.1,72.12]){
        g.box(0,height,0,.83,.71,8.23,iron,M.zinc)
        for(const k of S){
          g.cyl(0,height+.81,3.36*k,.82,1.56,0x65665d,M.satin)
          const dz=3.35*k
          if(i<num-1){
            const sag=2.57+(i*seed+Math.floor(height)*3)%5
            const p=(u:number):V3=>[u*gap,height+1.52-sag*4*u*(1-u),dz+.73*Math.sin(u*PI)]
            for(let j=0;j<6;j++)g.tube(p(j/6),p((j+1)/6),height===32.2?.25:.142,0x241e21,M.cable)
          }
        }
      }
      g.cyl(0,24.1,-1.97,2.71,6.16,0x8c8473,M.zinc)
      if(i%2)g.cyl(0,21.11,1.49,2.71,6.16,0x817a63,M.zinc)
    })
  })
}
function apartments(g:Shop,x:number,z:number,w:number,d:number,n:number,levels:number,yaw=0){
  const c=plaster[n%plaster.length],h=levels*18.1
  blocks.push({x,z,w,d,h})
  g.kit('mk-block',[x,ground,z],[w,h+16,d],()=>{
    g.box(0,h/2,0,w,h,d,c,M.concrete)
    for(const k of S){
      const side=n%3?0x38575d:0x34444d
      for(let j=0;j<levels;j++){
        const y=j*18.1+9.05
        g.box(0,y,k*(d/2+.04),w-7.74,9.62,.63,side,M.window)
        g.box(0,y-5.1,k*(d/2+.86),w-6.85,1.45,2.81,cream,M.concrete)
        for(let u=1;u<=4;u++)g.box(k*(w/2+.16),y,(u-2.5)*d/5,.49,10.33,d/7.2,side,M.window)
      }
      for(let j=-3;j<=3;j++)g.box(w*j*.12,h/2,k*(d/2+.54),j%2?2.96:.94,h,1.91,c,M.concrete)
      g.box(k*w*.25,h+5.62,-d*.24,w*.21,11.27,d*.23,tint(c,.84),M.concrete)
      g.cyl(k*w*.29,h+3.97,d*.21,9.24,8.03,tint(c,.72),M.steel)
    }
    g.box(0,h+.62,0,w+1.8,2.17,d+1.78,0xc9b99e,M.concrete)
    if(n%2)signboard(g,0,h+4.28,d/2,w*.74,13.29,shops[n%shops.length],inks[n%6],undefined,1)
  },yaw)
}
export function town(g:Shop){
  blocks.length=0
  const width=(marketEnd-marketStart)/14
  for(const side of S){
    for(let i=0;i<14;i++){
      const x=marketStart+width*(i+.5),z=front+62.62*side
      shop(g,x,z,width,44.28,side<0?0:PI,40+i+(side===1?19:0),true,(i*3+side+4)%5<2?3:2)
    }
    wires(g,marketStart+24,front+side*30.4,7,101,3+side,.0,0)
  }
  wires(g,-1686,406,14,109,4)
  wires(g,1161,622,8,122,8)
  // Shops on secondary streets open toward their pavement, including
  // those on the harbour approach. Keep the two branch lines independent.
  const row=(x:number,z:number,n:number,w:number,d:number,a:number,seed:number)=>{
    for(let i=0;i<n;i++)shop(g,x+i*w*Math.cos(a),z+i*w*Math.sin(a),w,d,a,seed+i,false,1+(seed+3*i)%3+(i%4===1?1:0))
  }
  row(-1088,656,10,56,38,0,4)
  row(-523,813,10,64,54,PI,24)
  row(-1120,313,9,58,44,0,12)
  row(-1680,315,7,54,41,0,29)
  row(-1584,798,8,61,42,PI,11)
  row(-1870,691,6,51,42,0,19)
  row(-1960,198,7,54,46,-H,16)
  row(-391,641,4,49,41,0,20)
  row(-414,429,4,51,44,0,31)
  row(364,131,7,58,48,-H,34)
  row(1180,-260,7,55,48,H,6)
  row(1253,384,8,59,53,0,13)
  row(1190,755,12,58,49,0,22)
  row(2001,217,7,53,46,PI,34)
  row(1905,-161,7,49,51,H,39)
  row(1384,234,4,56,53,PI,42)
  for(let j=0;j<8;j++)apartments(g,1154+127*j,-825+(j%2)*62,87+j%4*6,77,21+j,[7,10,8,11,5,9,12,6][j])
  for(let j=0;j<6;j++)apartments(g,1274+129*j,-451,87,88,43+j,4+j%3)
  for(let j=0;j<2;j++)for(let i=0;i<3;i++)apartments(g,[1294,1565,1704][i],-86+148*j,94,79,54+j*3+i,4+(i+j)%4)
  const r=rng(135)
  for(const [x,z,n,gap] of [[-1575,378,9,142],[-1584,721,10,108],[1281,652,7,101],[1170,315,9,107],[1206,-258,8,109]]){
    for(let j=0;j<n;j++){
      const u=x+j*gap+r(-9,9),side=j%2?-1:1
      if(Math.abs(u-gateX)<47||Math.abs(u-1451)<42||Math.abs(u-1814)<42)continue
      motor(g,u,ground+.38,z+side*7,side>0?0:PI,9+j)
      if(j%2)motor(g,u+17,ground+.38,z-side*4,.13+PI,29+j,true)
    }
  }
  for(let j=0;j<14;j++){
    const x=-1061+j*39
    motor(g,x,ground+.42,713,r(.7,1.26),52+j,true)
    if(j%2)visitor(g,[x+6,ground+1.06,706],-H,'walk')
  }
  for(let j=0;j<5;j++)motor(g,1121,ground+.38,-200+j*90,H,j+7)
}
