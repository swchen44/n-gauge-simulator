import type {Vehicle} from '../../core/types.ts'
import {PI} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import {pantograph,signs,sideOn,along,seal,glass,faceOn,lens,wiper,type Fittings} from '../01/machine.ts'
import {person} from '../01/figures.ts'
import type {RollingWorkshop} from '../01/rolling.ts'
import {rake} from './hoppers.ts'

const white=0xe7e9df,silver=0xc2c9c9,zinc=0x7b898d,iron=0x3b3c3e,black=0x172328,blue=0x1957a1,
  red=0xb33931,navy=0x223f68,tan=0xc99e6c
function chassis(g:Shop,h:number,loco=false){
  const y=loco?8:7.39
  g.box(0,y,0,h*2,1.44,17.6,iron,M.zinc)
  for(const s of signs){
    g.box(0,y-.53,s*8.17,h*2-1,1,.81,seal,M.zinc)
    g.shape('turning',s*12,4.61,s*4.6,3.42,15.4,3.42,iron,M.zinc,along)
    g.tube([-h+2,y-1.1,s*5.93],[h-2,y-1.1,s*5.93],.52,seal)
    for(let k=-2;k<=2;k++){
      const x=k*10
      g.box(x,4.75,s*6.4,9.74,3.74,3.28,0x484d4d,M.zinc)
      if(k%2)for(let j=-3;j<=3;j++)g.box(x+j,4.86,s*8.13,.44,2.47,.24,seal)
      else g.box(x,4.79,s*8.07,9,3.16,.14,0x62696c,M.zinc)
    }
  }
}
function plough(g:Shop,h:number,c:number){
  for(const s of signs){
    g.box(h-.87,3.65,s*5.16,.96,4.82,9.28,c,M.coach,s*.19)
    g.box(h-.86,1.41,s*5.16,1.17,.45,9.36,zinc,M.steel,s*.19)
    g.cyl(h+.73,6.77,s*5.58,1.96,2.32,seal,M.zinc,along)
    g.cyl(h+1.89,6.77,s*5.58,2.84,.58,iron,M.steel,along)
    g.tube([h+.29,6.5,s*3.47],[h+1.18,3.31,s*2.36],.58,black)
    g.box(h+.9,5.35,s*3.24,.99,.65,.81,0xa93c28)
  }
  g.box(h+.18,5.09,0,4.65,2.34,3.21,black,M.zinc)
  g.box(h+2.26,5.24,0,.75,2.78,3.74,iron,M.zinc)
  g.box(h+.08,7.79,0,.6,1.84,17.96,iron,M.zinc)
}
function panel(g:Shop,x:number,y:number,z:number,w:number,h:number,front=false){
  // A real opening with a rubber gasket. One pane, so the interior
  // reflection and snow behind the window each blend just once.
  for(const s of signs){
    g.box(x,y+s*h/2,z,w+.32,.31,.51,black,M.dark)
    g.box(x+s*w/2,y,z,.31,h,.51,black,M.dark)
  }
  g.face([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],glass,front?M.windshield:M.glass)
}
const tilt=.33,dialZ=-5.52,dialDepth=.44
const speedAngle=(v:number)=>-2.31+Math.min(1,Math.abs(v)/120)*4.62
function meters(g:Shop,h:number,y:number){
  // A hand-drawn dial and a separate mechanical pointer use the same
  // scale. The right panel is a schematic brake and line-voltage display.
  g.at([h-2.16,y+.67,dialZ],[0,0,-tilt],()=>{
    g.box(0,0,0,.7,1.87,2.88,0x2d3435,M.interior)
    g.cyl(-.344,0,0,1.79,.113,0x8b908d,M.steel,along)
    g.sign(-.419,0,0,1.686,1.686,'Ofoten km/h',{size:256,art:(c,w,h)=>{
      c.scale(w/256,h/256);c.translate(128,128)
      c.fillStyle='#0f2023';c.fillRect(-128,-128,256,256)
      c.textAlign='center';c.textBaseline='middle'
      c.font='bold 14px sans-serif'
      c.fillStyle='#e0e6d5'
      for(let v=0;v<=120;v+=2){
        const a=speedAngle(v),s=Math.sin(a),u=-Math.cos(a),r=v%10?108:97
        c.strokeStyle=v>94?'#fa6456':'#f7f3dd';c.lineWidth=v%10?1.9:4.2
        c.beginPath();c.moveTo(r*s,r*u);c.lineTo(117*s,117*u);c.stroke()
        if(v%10===0)c.fillText(String(v),81*s,81*u)
      }
      c.font='bold 19px sans-serif';c.fillText('km/h',0,41)
      c.font='13px monospace';c.fillStyle='#8ab4b2';c.fillText('OFOTEN',0,75)
    }},[0,-PI/2,0],1)
    for(const s of signs)for(const t of signs)g.cyl(-.373,s*.76,t*1.21,.113,.087,0xb3b29b,M.zinc,along)
    g.cyl(-.483,0,0,.17,.138,iron,M.steel,along)
  })
  for(const z of [-2.51,3.22])g.at([h-2.16,y+.68,z],[0,0,-tilt],()=>{
    g.box(0,0,0,.64,1.68,2.9,black,M.interior)
    g.sign(-.336,0,0,2.62,1.38,'Ofoten V',{size:156,art:(c,w,h)=>{
      c.scale(w/296,h/156);c.fillStyle='#13282c';c.fillRect(0,0,296,156)
      c.fillStyle='#234149';c.fillRect(0,0,296,33)
      c.fillStyle='#a4d7df';c.font='bold 18px monospace'
      c.fillText('OFOTBANEN   ·   NORGE',16,23)
      c.fillStyle='#f5d383';c.fillText('ATC',236,23)
      for(let i=0;i<3;i++){
        const y=46+36*i
        c.fillStyle='#eef3dc';c.fillText(['15 kV','5 bar','9 bar'][i],17,y+17)
        for(let j=0;j<18;j++){
          c.fillStyle=j>=[14,11,16][i]?'#35464a':i===0?'#8ac7cd':'#b2d888'
          c.fillRect(94+j*10,y,7,19)
        }
      }
    }},[0,-PI/2,0],1)
    for(let j=0;j<6;j++)g.box(-.348,-.765,-1.08+j*.429,.068,.09,.222,j===4?0xdfb453:0x696c6b,M.interior)
  })
}
function desk(g:Shop,h:number,y:number){
  g.box(h-1.93,y-2.43,0,2.83,4.48,16.56,0x4f5b5c,M.interior)
  g.box(h-2.1,y-.11,0,3.15,.52,17.4,0x353d3d,M.interior)
  meters(g,h,y)
  for(let k=0;k<10;k++)g.cyl(h-3.37,y+.28,-6.87+k*.72,.4,.23,[red,0x65b18b,0xe6cc8d][k%3],M.interior)
  for(const s of signs){
    g.cyl(h-3.1,y+.44,s*7.05,.38,1.3,iron,M.steel)
    g.oval(h-3.1,y+1.12,s*7.05,.75,.62,.69,black)
  }
}
function gangway(g:Shop,h:number,y:number,w:number){
  g.box(h-.39,y,0,.78,15.8,w,silver,M.zinc)
  g.box(h+.26,y,0,.92,15.27,10.62,iron,M.dark)
  for(let k=0;k<4;k++)g.box(h+.51+k*.39,y,0,.26,15.52,11.02,seal,M.zinc)
}
function badge(g:Shop,h:number,c:number,last:boolean,lamp:Fittings,ore=false){
  const y=ore?20.95:17.44,top=y+3.5
  const bank=last?lamp.back:lamp.front
  const w=ore?18.5:19.4
  plough(g,h,ore?red:c)
  g.box(h-.46,11.07,0,.92,6.43,w,c,M.coach)
  if(!ore)g.box(h+.067,11.63,0,.204,5.64,w-.39,white,M.coach)
  else g.box(h+.064,9.09,0,.215,2.26,w-.18,red,M.coach)
  g.box(h-.47,(14+y-3.1)/2,0,.94,y-3.1-14,w,ore?c:white,M.coach)
  g.box(h-.56,y,0,1.13,6.3,.95,ore?black:white,M.coach)
  for(const s of signs){
    g.box(h-.6,y,s*(w*.5-.72),1.19,6.51,1.44,ore?c:white,M.coach)
    g.at([h-.27,y,-s*(w*.25-.26)],faceOn,()=>panel(g,0,0,0,w*.5-1.73,6.4,true))
    wiper(g,h+.1,y-3.06,s*5.25,s,5.41,0)
    g.box(h+.19,11.67,s*7.44,.41,3.99,1.93,ore?black:silver,M.zinc)
    lens(g,bank,h+.46,12.37,s*7.44,1.26)
    lens(g,bank,h+.46,10.89,s*7.44,1.03,1.03,'tail')
    lens(g,bank,h+.12,top+1.52,s*1.21,ore?1.78:1.61)
  }
  g.box(h-.6,top+.23,0,1.21,1.06,w,ore?c:white,M.coach)
  g.box(h-.95,top+1.63,0,2.14,2.13,w-.18,c,M.coach)
  g.box(h-1.39,top+3.34,0,2.92,1.4,w-1.02,ore?c:white,M.coach)
  if(!ore){
    g.box(h-2.1,top+4.32,0,3.77,1.87,10.12,white,M.coach)
    g.sign(h-.19,top+4.21,0,9.23,1.59,c===blue?'Arctic Train':'Narvik',{bg:'#261f19',ink:'#ffd283',weight:700},faceOn,1)
    g.sign(h+.21,11.08,0,6.33,1.45,c===blue?'ARCTIC TRAIN':'N S B',{ink:'#a72120',transfer:true},faceOn)
  }else g.sign(h+.11,14.28,0,7.56,2.47,'LKAB',{ink:'#faf7e6',transfer:true},faceOn)
  desk(g,h,y-2.85)
}
function seats(g:Shop,i:number){
  for(const s of signs)for(let n=-3;n<=3;n++){
    const x=n*13,z=s*5.55
    const color=(i+n+7)%3?0x305165:0x376176
    g.box(x-3.02,10.54,z,2.68,3.23,4.95,iron,M.zinc)
    for(const k of signs){
      const u=z+1.63*k
      g.box(x-1.31,11.48,u,4.17,1.33,3.1,color,M.upholstery)
      g.box(x-3.88,14.38,u,1.14,6.37,3.17,color,M.upholstery,[0,0,.1])
      g.box(x-4.18,17.14,u,1.27,1.71,3.18,0x20394a,M.upholstery)
      g.box(x-4.19,17.43,u,1.32,1.14,2.51,0xd8c7aa,M.headcloth)
      g.box(x-4.64,14.38,u,.28,2.49,2.65,0xb7ae96,M.interior)
    }
    for(const k of [-1,0,1])g.box(x-1.84,12.91,z+3.21*k,3.27,.51,.31,tan,M.coachWood)
    if(Math.abs(n)>1&&(n+s+i+12)%3===0)
      person(g,[x-1.28,8.67,z+s*1.12],0,s===1?'read':'sit',undefined,undefined,undefined,true)
  }
  for(const s of signs){
    g.box(0,21.42,s*7.87,99,.29,2.78,tan,M.coachWood)
    g.box(0,21.6,s*6.38,99,.48,.34,silver,M.steel)
    for(let n=-3;n<=3;n++)g.box(n*13,22.59,s*3.54,11.68,.35,1.09,0xffedd0,M.glow)
    g.box(0,13.08,s*8.97,96,.56,.84,tan,M.coachWood)
    g.box(0,12.39,s*9.21,96,1.02,.63,0xb2a496,M.interior)
  }
}
function coach(g:Shop,v:Vehicle,i:number,lamp:Fittings){
  const c=v.variant==='red'?red:blue,h=v.length/2-2.91,cab=i!==1
  chassis(g,h)
  g.box(0,8.19,0,h*2,.99,18.76,0x656a68,M.interior)
  g.box(0,23.25,0,2*h-1.2,1.06,18.76,white,M.interior)
  g.box(0,24.24,0,2*h-1.71,1.3,17.68,silver,M.zinc)
  g.box(0,25.08,0,2*h-3,.68,14.01,0xd5d9d6,M.zinc)
  for(const s of signs){
    g.at([0,0,0],sideOn(s),()=>{
      g.box(0,10.62,9.34,2*h,5.97,.72,c,M.coach)
      for(const y of [8.58,9.49,10.4,11.32])g.box(0,y,9.72,2*h,.15,.12,c,M.coach)
      g.box(0,13.28,9.72,2*h,.29,.13,white,M.coach)
      g.box(0,21.67,9.33,2*h,2.78,.74,silver,M.coach)
      g.box(0,22.16,9.73,2*h,1.83,.17,c,M.coach)
      g.box(0,23.83,9.17,2*h-1.3,1.65,.99,white,M.coach,[.44,0,0])
      g.box(0,24.81,8.02,2*h-1.64,1.06,2.45,silver,M.zinc,[.38,0,0])
      for(let n=-3;n<=3;n++){
        const x=13*n
        panel(g,x,16.94,9.33,11.85,6.91)
        for(const side of signs)g.box(x+side*6.19,16.94,9.33,.62,6.94,.74,silver,M.coach)
        g.box(x,19.24,9.35,11.85,.14,.43,zinc,M.steel)
      }
      for(const side of signs){
        const end=cab&&side===s
        const x=side*51.93
        g.box(x,14.9,9.33,12.88,15.1,.82,silver,M.zinc)
        g.box(x,14.89,9.78,11.96,14.21,.15,iron,M.zinc)
        for(const k of signs){
          g.box(x+k*2.94,14.89,9.93,5.61,13.91,.19,silver,M.coach)
          g.box(x+k*2.94,16.78,10.07,3.58,6.12,.13,glass,M.window)
        }
        g.box(x,6.91,9.18,11.67,.57,2.12,zinc,M.steel)
        g.box(side*60.83,16.94,9.33,4.93,7.24,.74,silver,M.coach)
        g.box(side*62.67,15.26,9.78,1.53,.34,.32,zinc,M.zinc)
        if(end){
          g.box(side*(h-6.51),10.98,9.79,13,5.07,.18,white,M.coach)
          g.box(side*(h-6.5),13.92,9.33,13,.7,.74,white,M.coach)
          g.box(side*(h-6.5),20.51,9.33,13,.89,.74,white,M.coach)
          panel(g,side*(h-6.48),17.11,9.33,10.92,5.9)
          for(const k of signs)g.box(side*(h-6.48)+k*5.99,17.11,9.33,1.04,5.97,.74,white,M.coach)
          g.tube([side*62.02,9.3,10.18],[side*62.02,16.35,10.18],.25,silver,M.steel)
        }else{
          g.box(side*(h-6.48),16.94,9.33,12.98,7.06,.74,silver,M.coach)
          g.box(side*(h-6.48),16.82,9.79,8.54,6.26,.15,glass,M.window)
        }
      }
      g.sign(0,11.15,9.86,18.21,2.1,c===blue?'ARCTIC TRAIN':'N S B',{ink:'#fff6e7',transfer:true,weight:700},0)
      g.sign(-42,9.7,9.85,5.32,1.26,v.code,{ink:'#fff6e7',transfer:true})
    })
    if(s===-1||!cab)g.at([0,0,0],s===1?0:PI,()=>gangway(g,h,15.85,19.33))
    for(let k=0;k<5;k++)g.box(0,25.47,s*(1.59+k*1.09),2*h-4,.22,.25,zinc,M.zinc)
  }
  if(cab){
    badge(g,h,c,i===2,lamp)
    g.box(63.6,15.69,0,.63,14.01,18.58,0xb9b3a0,M.interior)
    g.box(63.23,15.81,0,.25,13.71,5.8,tan,M.coachWood)
    g.box(63.06,17.55,0,.16,4.53,4.53,glass,M.window)
  }
  for(const x of [-24,24]){
    g.box(x,26,0,18.76,1.19,12.28,zinc,M.zinc)
    for(let k=-7;k<=7;k++)g.box(x+k,26.71,0,.41,.35,10.71,iron,M.zinc)
  }
  for(const x of v.pantos)pantograph(g,x,1,25.53,40.4)
  seats(g,i)
}
function electric(g:Shop,v:Vehicle,lamp:Fittings){
  const h=v.length/2-2.89
  chassis(g,h,true)
  g.box(0,9.57,0,2*h,2.35,18.43,red,M.coach)
  g.box(-6.94,18.78,0,2*h-14,16.31,18.5,navy,M.coach)
  g.box(0,26.73,0,2*h-1.18,2.56,17.45,navy,M.coach)
  g.box(0,28.27,0,2*h-2.34,1.45,13.63,zinc,M.zinc)
  g.box(h-7.06,11.07,0,14.31,.82,18.43,0x606363,M.interior)
  for(const s of signs){
    g.box(0,27.31,s*8.57,2*h-1.09,1.48,1.51,navy,M.coach,[s*.74,0,0])
    g.box(h-6.93,14.27,s*8.87,14.01,7.23,.76,navy,M.coach)
    g.box(h-6.93,25.26,s*8.87,14.01,2.12,.76,navy,M.coach)
    panel(g,h-6.94,21.05,s*8.87,11.77,6.56)
    for(const k of signs)g.box(h-6.94+k*6.34,21.05,s*8.87,.96,6.39,.76,navy,M.coach)
    for(const x of [h-18,-h+12]){
      g.box(x,17.55,s*9.31,6.97,15.52,.25,seal)
      g.box(x,17.47,s*9.48,6.34,15.01,.17,navy,M.coach)
      g.box(x,20.49,s*9.63,4.35,5.04,.16,glass,M.window)
      for(const k of signs)g.tube([x+3.31*k,7.27,s*9.7],[x+3.31*k,17.28,s*9.7],.22,0xf8db78,M.steel)
      for(const y of [4.71,6.42,8.1])g.box(x,y,s*9.1,6.73,.47,1.76,zinc,M.steel)
    }
    g.box(-5,24.08,s*9.33,81.88,3.33,.33,iron,M.steel)
    for(let k=0;k<5;k++)g.box(-5,22.62+k*.71,s*9.54,82,.23,.35,zinc,M.zinc)
    for(let k=0;k<8;k++)g.box(-44+k*11.01,24.04,s*9.68,.65,3.72,.23,navy)
    g.sign(-4,16.32,s*9.37,28.84,7.87,'LKAB',{ink:'#fffdf5',weight:900,transfer:true},sideOn(s))
    g.sign(h-6.91,15.22,s*9.35,4.25,1.63,v.code,{ink:'#fffdf5',transfer:true},sideOn(s))
  }
  g.at([0,0,0],PI,()=>gangway(g,h,17.11,17.76))
  badge(g,h,navy,v.direction===-1,lamp,true)
  g.box(-12,29.5,0,53,1.34,11.43,iron,M.zinc)
  for(const x of [-28,-12,4]){
    g.cyl(x,30.23,0,9.58,.72,black)
    for(let j=-4;j<=4;j++)g.box(x+j,30.7,0,.33,.23,2*Math.sqrt(23-j*j),zinc,M.steel)
  }
  g.tube([-39,30.06,6.28],[42,30.06,6.28],.43,0xa44832)
  pantograph(g,-39,1,29.05,40.4)
}
export const rolling:RollingWorkshop={
  rake,
  instrument(v,group,body){
    if(!v.desk)return
    const pointer=group(g=>{
      g.box(0,.265,0,.026,.852,.043,0xe13925,M.glow)
      g.oval(0,.673,0,.039,.11,.051,0xf16531,M.glow)
    },body)
    const d=v.direction===-1?-1:1
    const y=(v.shell==='of-iore'?20.95:17.44)-2.85+.67
    pointer.name='Ofoten speedometer'
    pointer.position.set(d*(v.length/2-2.91-2.16-dialDepth*Math.cos(tilt)),y+dialDepth*Math.sin(tilt),d*dialZ)
    pointer.rotation.set(0,d<0?PI:0,-tilt,'YZX')
    return t=>{pointer.rotation.x=speedAngle(t.v)}
  },
  paint(g,m,i,lamp){
    const v=m.vehicles![i]
    g.at([0,0,0],v.direction===-1?PI:0,()=>{
      if(v.shell==='of-iore')electric(g,v,lamp)
      else coach(g,v,i,lamp)
    })
    return true
  }
}
