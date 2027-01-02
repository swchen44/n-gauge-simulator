import type {Vehicle} from '../../core/types.ts'
import {PI} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import {rounded,signs,sideOn,along,seal,glass,faceOn,lens,type Fittings} from '../01/machine.ts'
import {person} from '../01/figures.ts'
import type {RollingWorkshop} from '../01/rolling.ts'
const white=0xf1ead8,silver=0xc3c4be,zinc=0x7b8481,iron=0x403e39,black=0x191d1e,red=0xcb1f25,tan=0xb67e47
const colours={
  market:{wall:red,belt:0x178235,face:0xf6aa19,trim:0x7b101a,seats:0x347d82},
  bay:{wall:0x781c35,belt:0xdb9431,face:0xf3d991,trim:0x4d1b21,seats:0x976050},
  blue:{wall:0x097994,belt:0xee6b38,face:0xffedbd,trim:0x133955,seats:0x20536f}
}
type Paint=typeof colours.market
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
function panel(g:Shop,x:number,y:number,z:number,w:number,h:number,front=false){
  // A real opening with a rubber gasket. One pane, so the interior
  // reflection and scenery behind the window each blend just once.
  for(const s of signs){
    g.box(x,y+s*h/2,z,w+.32,.31,.51,black,M.dark)
    g.box(x+s*w/2,y,z,.31,h,.51,black,M.dark)
  }
  g.face([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],glass,front?M.windshield:M.glass)
}
const tilt=.33,dialZ=-5.52,dialDepth=.44
const speedAngle=(v:number)=>-2.31+Math.min(1,Math.abs(v)/80)*4.62
function meters(g:Shop,h:number,y:number){
  // A hand-drawn dial and a separate mechanical pointer use the same
  // scale. The right panel is a schematic brake and line-oil pressure display.
  g.at([h-2.16,y+.67,dialZ],[0,0,-tilt],()=>{
    g.box(0,0,0,.7,1.87,2.88,0x2d3435,M.interior)
    g.cyl(-.344,0,0,1.79,.113,0x8b908d,M.steel,along)
    g.sign(-.419,0,0,1.686,1.686,'SRT km/h',{size:256,art:(c,w,h)=>{
      c.scale(w/256,h/256);c.translate(128,128)
      c.fillStyle='#0f2023';c.fillRect(-128,-128,256,256)
      c.textAlign='center';c.textBaseline='middle'
      c.font='bold 14px sans-serif'
      c.fillStyle='#e0e6d5'
      for(let v=0;v<=80;v+=2){
        const a=speedAngle(v),s=Math.sin(a),u=-Math.cos(a),r=v%10?108:97
        c.strokeStyle=v>60?'#fa6456':'#f7f3dd';c.lineWidth=v%10?1.9:4.2
        c.beginPath();c.moveTo(r*s,r*u);c.lineTo(117*s,117*u);c.stroke()
        if(v%10===0)c.fillText(String(v),81*s,81*u)
      }
      c.font='bold 19px sans-serif';c.fillText('km/h',0,41)
      c.font='13px monospace';c.fillStyle='#8ab4b2';c.fillText('SRT NKF',0,75)
    }},[0,-PI/2,0],1)
    for(const s of signs)for(const t of signs)g.cyl(-.373,s*.76,t*1.21,.113,.087,0xb3b29b,M.zinc,along)
    g.cyl(-.483,0,0,.17,.138,iron,M.steel,along)
  })
  for(const [i,z] of [-3.3,4.48,6.27].entries())g.at([h-2.16,y+.55,z],[0,0,-tilt],()=>{
    g.cyl(0,0,0,1.55,.71,0x8e8577,M.steel,along)
    g.cyl(-.371,0,0,1.36,.087,0xeee3c5,M.interior,along)
    for(let j=-5;j<=5;j++){
      const a=j*.42
      g.box(-.421,.57*Math.cos(a),.57*Math.sin(a),.027,.129,.046,j===5?red:black,M.paint,[a,0,0])
    }
    g.box(-.475,.186,0,.064,.71,.054,i===0?red:black,M.paint,[.5-i*.49,0,0])
    g.cyl(-.482,0,0,.124,.082,black,M.steel,along)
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
function nose(g:Shop,v:Vehicle,h:number,c:Paint,lamp:Fittings){
  const bank=v.direction===-1?lamp.back:lamp.front
  // Flat, recessed gangway door between two working windscreens.
  g.box(h-.47,11.31,0,.94,7.85,19.2,c.face,M.coach)
  g.box(h-.4,14.21,0,.84,2.48,19.2,c.wall,M.coach)
  g.box(h+.046,14.28,0,.116,1.21,19.29,c.belt,M.coach)
  g.box(h-.64,21.65,0,1.32,2.16,19.2,c.wall,M.coach)
  g.box(h-.14,21.84,0,.47,2.09,5.86,c.trim,M.coach)
  g.box(h-.56,18.01,0,1,6.59,5.44,c.trim,M.coach)
  g.box(h+.03,11.75,0,.09,4.02,4.93,c.face,M.coach)
  g.box(h+.123,13.28,0,.094,.76,4.93,c.wall,M.coach)
  g.box(h+.128,14.25,0,.12,1.15,4.93,c.belt,M.coach)
  rounded(g,h+.02,17.82,0,3.67,4.94,.83,black,M.dark,faceOn)
  rounded(g,h+.054,17.82,0,3.24,4.59,.76,glass,M.window,faceOn)
  g.box(h+.17,21.76,0,.88,.24,5.73,c.wall,M.coach)
  g.box(h+.21,9.82,0,.78,.27,5.13,silver,M.steel)
  // Curved painted crown, matching rolled stainless roof.
  for(let i=-9;i<9;i++){
    const crown=(u:number)=>25.82-2.97*u*u/81
    const z=i*1.06,z1=(i+1)*1.06,t=crown(i),t1=crown(i+1)
    g.face([[h+.025,22.62,z],[h+.025,t,z],[h+.025,t1,z1],[h+.025,22.62,z1]],c.wall,M.coach)
    g.face([[h+.04,t-.44,z],[h+.04,t,z],[h+.04,t1,z1],[h+.04,t1-.44,z1]],c.face,M.coach)
    g.beam([h+.05,t,z],[h+.05,t1,z1],.12,silver,M.steel)
  }
  rounded(g,h+.107,24.88,0,4.89,2.66,.45,black,M.zinc,faceOn)
  g.box(h-.52,24.79,0,1.14,2.21,4.79,seal,M.zinc)
  g.box(h-1.37,5.42,0,1.75,4.31,16.82,seal,M.dark)
  g.box(h-.19,2.6,0,1.19,1.08,16.33,c.wall,M.coach)
  g.box(h+.15,7.4,0,1.62,4.64,5.22,black,M.zinc)
  g.box(h+.69,7.31,0,2.06,1.52,2.41,0x7a5e43,M.zinc)
  g.box(h+1.65,7.34,-.28,1.13,2,1.98,0x69513a,M.zinc)
  g.box(h+2.28,7.33,.61,.88,1.91,.72,0x634934,M.steel)
  for(const d of signs){
    g.box(h-.61,17.94,9.14*d,1.26,5.32,.92,c.wall,M.coach)
    g.box(h+.055,18.79,9.25*d,.1,8.22,.5,c.face,M.coach)
    g.box(h-.54,18.06,3.03*d,1.16,5.54,.81,c.wall,M.coach)
    g.at([h-.24,18.03,d*6.02],faceOn,()=>panel(g,0,0,0,5.47,5.44,true))
    g.box(h+.04,14.42,d*6.3,.21,.63,5.43,c.trim,M.coach)
    g.box(h+.11,14.44,d*6.3,.27,.41,5.3,c.belt,M.coach)
    g.box(h+.13,21.67,d*5.86,.15,.17,2.28,silver,M.steel)
    g.cyl(h+.086,21.17,d*6.01,.35,.36,iron,M.steel,along)
    for(const k of [-.11,.11])g.tube([h+.23,21.1,d*6.01+k],[h+.35,18.13,d*7.68+k],.092,0x84847c,M.steel)
    g.tube([h+.36,18.16,d*7.69],[h+.36,15.73,d*5.68],.142,black,M.dark)
    g.cyl(h+.085,22.94,d*6.74,1.43,.13,c.trim,M.coach,along)
    for(let k=-2;k<=2;k++)g.box(h+.172,22.94,d*6.74+k*.224,.05,1.14-.097*k*k,.119,black,M.dark)
    lens(g,bank,h+.25,24.85,d*1.09,1.55)
    lens(g,bank,h+.17,9.61,d*7.95,1.24,1.24,'tail')
    // Polished grab rails, steps and the air hose loop below the skirt.
    g.tube([h+.61,10.81,d*2.83],[h+.61,16.18,d*2.83],.17,silver,M.steel)
    for(const y of [10.81,16.18])g.tube([h+.61,y,d*2.83],[h+.09,y,d*3.12],.17,silver,M.steel)
    for(const y of [8.9,12.48])g.box(h+.23,y,d*4.69,.46,.143,.9,iron,M.steel)
    g.box(h-.24,5.16,d*7.18,1.28,4.86,2.37,c.wall,M.coach,[d*.095,0,0])
    g.tube([h+.13,5.84,d*4.19],[h+.87,3.16,d*3.13],.36,seal,M.dark)
    g.tube([h+.87,3.16,d*3.13],[h+1.02,2.33,d*.74],.32,black,M.dark)
    g.cyl(h-2.66,26.33,d*.68,.97,1.93,iron,M.zinc,along)
    g.cyl(h-1.65,26.33,d*.68,.73,.23,black,M.dark,along)
  }
  g.sign(h+.153,13.31,8.03,2.91,.79,v.variant==='market'?'SRT':v.variant==='bay'?'MC':'PLA',{transfer:true,weight:900,ink:'#ffffed'},faceOn)
  g.sign(h+.153,13.31,-7.86,3.1,.84,v.code,{transfer:true,weight:900,ink:'#ffffed'},faceOn)
  desk(g,h,14.18)
  g.box(57.96,15.64,0,.67,14.71,18.49,0xc0ae8c,M.interior)
  g.box(58.35,16.21,0,.21,14.43,5.98,tan,M.coachWood)
  g.box(58.49,17.73,0,.19,4.36,4.17,glass,M.window)
}

function fan(g:Shop,x:number){
  g.cyl(x,22.26,0,.48,1.42,iron,M.zinc)
  g.cyl(x,21.67,0,1.13,.76,zinc,M.steel)
  for(let j=0;j<3;j++)g.at([x,21.61,0],j*PI*2/3,()=>{
    g.oval(1.12,0,0,1.89,.2,.65,0x628789,M.steel)
  })
  for(let k=0;k<14;k++){
    const point=(i:number):[number,number,number]=>[x+2.26*Math.cos(i*PI/7),21.41,2.26*Math.sin(i*PI/7)]
    g.tube(point(k),point(k+1),.082,silver,M.steel)
    if(k%2===0)g.tube([x,21.14,0],point(k),.055,zinc,M.steel)
  }
}
function seats(g:Shop,i:number,c:Paint){
  for(const s of signs)for(let n=-3;n<=3;n++){
    const x=n*13,z=s*5.55
    const color=c.seats
    g.box(x-3.02,10.54,z,2.68,3.23,4.95,iron,M.zinc)
    for(const k of signs){
      const u=z+1.63*k
      g.box(x-1.31,11.48,u,4.17,1.33,3.1,color,M.upholstery)
      g.box(x-3.88,14.38,u,1.14,6.37,3.17,color,M.upholstery,[0,0,.1])
      g.box(x-4.18,17.14,u,1.27,1.71,3.18,color,M.upholstery)
      g.box(x-4.19,17.43,u,1.32,1.14,2.51,color,M.headcloth)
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
function car(g:Shop,v:Vehicle,i:number,lamp:Fittings){
  const c=colours[v.variant as keyof typeof colours],cab=!!v.desk,h=v.length/2-2.91
  // Terminate the frame, floor and side sheets inside both end castings.
  // Flush faces here flicker through the paint on either side of the coupler.
  const inner=h-.5
  chassis(g,inner)
  g.box(0,8.19,0,2*inner,.99,18.76,0x6f746a,M.interior)
  g.box(0,23.25,0,2*inner,1.06,18.73,white,M.interior)
  // Roll the roof into a shallow barrel. Thin seams catch the sun.
  for(let j=-9;j<9;j++){
    const t=25.82-2.97*j*j/81,t1=25.82-2.97*(j+1)*(j+1)/81
    g.box(0,(t+t1)/2-.14,(j+.5)*1.06,2*h,.29,Math.hypot(t1-t,1.06)+.06,silver,M.zinc,[Math.atan((t-t1)/1.06),0,0])
    if(j%2===0)g.box(0,t,j*1.06,2*h-3.8,.14,.17,0xa1a69e,M.zinc)
  }
  for(const s of signs){
    g.at([0,0,0],sideOn(s),()=>{
      g.box(0,10.6,9.2,2*inner,6.04,.72,silver,M.zinc)
      g.box(0,11.84,9.61,2*h,3.79,.14,c.wall,M.coach)
      g.box(0,11.79,9.73,2*h,1.28,.14,c.belt,M.coach)
      for(let j=0;j<6;j++)g.box(0,7.79+j*.38,9.62,2*h,.142,.19,0xb2b3a9,M.zinc)
      g.box(0,21.71,9.23,2*h,2.98,.73,c.wall,M.coach)
      g.box(0,22.83,9.6,2*h,.37,.25,c.face,M.coach)
      for(let k=-3;k<=3;k++){
        const x=k*13
        panel(g,x,16.93,9.29,11.73,6.8)
        for(const d of signs)g.box(x+d*6.18,16.93,9.21,.67,6.91,.8,c.wall,M.coach)
        g.box(x,19.32,9.38,11.72,.16,.43,iron,M.steel)
        g.box(x,20.64,9.72,12.06,.16,.58,silver,M.steel)
        g.box(x,13.52,9.69,11.98,.2,.47,iron,M.steel)
      }
      for(const d of signs){
        const end=cab&&s===d,x=d*51.56
        g.box(x,15.04,9.31,12.11,14.96,.78,c.trim,M.coach)
        for(const k of signs){
          const y=x+2.86*k
          g.box(y,14.92,9.76,5.51,14.14,.23,c.wall,M.coach)
          g.box(y,9.37,9.89,5.51,2.96,.21,silver,M.zinc)
          g.box(y,11.79,9.97,5.5,1.28,.18,c.belt,M.coach)
          rounded(g,y,17.34,9.95,3.69,5.96,.69,seal,M.dark)
          rounded(g,y,17.34,10,3.22,5.54,.61,glass,M.window)
          g.tube([x+5.84*k,9.15,10.16],[x+5.84*k,16,10.16],.189,silver,M.steel)
        }
        for(let j=0;j<2;j++)g.box(x,6.96-1.18*j,8.84,11.77,.31,2.69,zinc,M.steel)
        if(end){
          g.box(d*61.7,11.34,9.68,8.41,6.41,.17,c.wall,M.coach)
          g.box(d*61.7,14.31,9.79,8.4,1.24,.13,c.belt,M.coach)
          g.box(d*61.7,13.94,9.26,8.42,2.37,.79,c.wall,M.coach)
          g.box(d*61.7,21.01,9.26,8.42,1.21,.79,c.wall,M.coach)
          for(const k of signs)g.box(d*61.64+3.79*k,17.77,9.22,.76,5.47,.83,c.wall,M.coach)
          panel(g,d*61.66,17.77,9.26,6.91,5.43)
        }else{
          g.box(d*61.72,16.92,9.28,8.42,7.23,.74,c.wall,M.coach)
          rounded(g,d*61.43,17,9.69,5.61,5.82,.7,glass,M.window)
        }
      }
      g.sign(-36.4,10.55,9.81,7.81,1.06,v.code,{transfer:true,weight:800,ink:'#fcf0d2'})
      g.sign(42.01,21.49,9.68,4.37,1.77,String(i+1),{bg:'#f6edd2',ink:'#423829',weight:800})
      g.sign(-6.48,21.56,9.68,16.51,1.96,v.variant==='bay'?'มหาชัย  •  วงเวียนใหญ่':'แม่กลอง  •  บ้านแหลม',
        {bg:'#f2dfa6',ink:'#552423',border:'#7a4238',weight:600})
    })
    if(s===-1||!cab)g.at([0,0,0],sideOn(s),()=>gangway(g,h,15.58,19.12))
  }
  if(cab)nose(g,v,h,c,lamp)
  for(const x of [-31,0,31]){
    g.box(x,25.81,0,8.77,1.22,7.02,zinc,M.zinc)
    for(let j=-4;j<=4;j++)g.box(x+j*.91,26.49,0,.41,.26,6.91,iron,M.zinc)
    fan(g,x)
  }
  seats(g,i,c)
}

export const rolling:RollingWorkshop={
  instrument(v,group,body){
    if(!v.desk)return
    const pointer=group(g=>{
      g.box(0,.265,0,.026,.852,.043,0xe13925,M.glow)
      g.oval(0,.673,0,.039,.11,.051,0xf16531,M.glow)
    },body)
    const d=v.direction===-1?-1:1
    const y=14.18+.67
    pointer.name='NKF speedometer'
    pointer.position.set(d*(v.length/2-2.91-2.16-dialDepth*Math.cos(tilt)),y+dialDepth*Math.sin(tilt),d*dialZ)
    pointer.rotation.set(0,d<0?PI:0,-tilt,'YZX')
    return t=>{pointer.rotation.x=speedAngle(t.v)}
  },
  paint(g,m,i,lamp){
    const v=m.vehicles![i]
    g.at([0,0,0],v.direction===-1?PI:0,()=>{
      car(g,v,i,lamp)
    })
    return true
  }
}
