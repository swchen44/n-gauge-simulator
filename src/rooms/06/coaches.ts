import {PI,type V3} from '../../core/geometry.ts'
import type {Vehicle} from '../../core/types.ts'
import {Shop,M} from '../../render/workshop.ts'
import {signs,along,sideOn,faceOn,lens,black,brass,type Fittings} from '../01/machine.ts'
import {person} from '../01/figures.ts'
import type {Rider} from '../01/rolling.ts'
import {chassis} from './diesel.ts'

const steel=0xc2c6c6,trim=0x868987,cove=0xefe2c1,mahogany=0x683b27,teal=0x266163
const glass=0x4d7887
function chair(g:Shop,x:number,y:number,z:number,color:number,d=1){
  g.at([x,y,z],d<0?PI:0,()=>{
    g.cyl(-.41,1.34,0,1.45,2.67,trim,M.steel)
    g.box(-.42,2.81,0,3.96,1.04,4.57,color,M.velvet)
    g.oval(1.49,2.92,0,.63,.84,4.43,color,M.velvet)
    g.box(-2.42,5.39,0,.92,6.06,4.72,color,M.upholstery,[0,0,.115])
    g.oval(-2.74,8.3,0,1.15,1.55,4.69,color,M.velvet)
    g.box(-2.035,8.12,0,.27,1.73,3.51,0xfaefd7,M.tweed,[0,0,.12])
    g.box(-1.78,7.56,0,.098,.11,3.47,teal,M.tweed,[0,0,.12])
    for(const k of signs){
      g.box(-.11,3.92,2.27*k,.33,1.74,.38,trim,M.steel)
      g.box(-.16,4.66,2.27*k,3.66,.37,.49,mahogany,M.coachWood)
    }
  })
}
function meal(g:Shop,x:number,y:number,z:number){
  g.box(x,y+2.39,z,1.34,4.78,2.6,mahogany,M.coachWood)
  g.box(x,y+4.98,z,6.3,.46,6.69,0xfff0d3,M.tweed)
  for(const k of signs){
    g.box(x,y+4.14,z+k*3.31,6.3,1.87,.14,0xf3e4cb,M.tweed)
  }
  function china(x:number,height:number,z:number,d:number,t:number,c:number){
    g.shape('dial',x,y+height,z,d,t,d,c,M.satin)
  }
  for(const k of signs){
    const a=x+k*1.63
    china(a,5.34,z,2.72,.136,0xeee2cb)
    china(a,5.42,z,2.38,.081,teal)
    china(a,5.48,z,2.26,.074,0xfff7df)
    // Fired china with a thin turquoise band, cutlery and a roast dinner.
    g.oval(a, y+5.61,z-.25,1.42,.32,.88,0x823b23,M.satin,.24)
    for(let i=-2;i<=2;i++)g.box(a+i*.18,y+5.769,z-.22-i*.042,.047,.029,.49,0x4d251c,M.satin,-.23)
    for(let i=-1;i<=1;i++){
      g.oval(a+.27*i,y+5.67,z+.42,.38,.32,.42,i===0?0xffc375:0xe9be78,M.tweed)
      for(let j=0;j<2;j++)g.oval(a+k*.71-.16*j*k,y+5.61,z+.13*i,.21,.22,.17,0x648137,M.satin)
    }
    const px=x+k*1.49,pz=z+2.34
    china(px,5.27,pz,1.45,.091,cove)
    china(px,5.74,pz,.93,.88,cove)
    china(px,6.087,pz,.943,.072,teal)
    china(px,6.17,pz,.77,.041,0x4d2713)
    for(let j=0;j<10;j++){
      const p=(i:number):V3=>[px,y+5.77+.273*Math.cos(i*.314),pz+.39+.31*Math.sin(i*.314)]
      g.tube(p(j),p(j+1),.079,cove,M.satin)
    }
    for(const s of signs){
      const a=x+1.82*k,v=z+s*1.56
      g.box(a,y+5.29,v,1.69,.091,.132,steel,M.steel)
      if(s<0)for(let j=-1;j<=1;j++)g.box(a-k*.66,y+5.32,v+j*.093,.56,.062,.052,steel,M.steel)
      else g.box(a-k*.54,y+5.33,v,.81,.034,.19,steel,M.steel)
    }
    g.box(x+2.36*k,y+5.29,z-2.27,1.42,.15,.87,0xe6cd92,M.tweed,.14*k)
    g.box(x+2.35*k,y+5.38,z-2.28,.32,.069,1.01,teal,M.satin,.14*k)
  }
  const vase=z+Math.sign(z)*2.43
  g.oval(x,y+5.91,vase,.95,1.42,.95,0x318786,M.polished)
  china(x,6.52,vase,.42,.76,0x318786)
  china(x,6.86,vase,.51,.11,brass)
  for(const k of [-1,0,1]){
    const u=x+k*.51,t=y+7.88-.31*Math.abs(k),v=vase+k*.18
    g.tube([x,y+6.91,vase],[u,t,v],.069,0x485c26,M.satin)
    g.oval(u+.23,t-.4,v,.64,.094,.32,0x386640,M.satin,[0,.76,.62])
    for(let j=0;j<7;j++){
      const a=j*.898
      g.oval(u+.22*Math.sin(a),t+.11*Math.sin(a),v+.24*Math.cos(a),.37,.38,.29,k===0?0xf45828:0xbe291c,M.velvet,a)
    }
    g.oval(u,t+.11,v,.34,.38,.32,0xffdf6c,M.satin)
  }
}
function cabin(g:Shop,x:number,f:number,s:number){
  const z=s*5.79
  g.box(x-7,f+7.1,z,.52,14.13,6.37,mahogany,M.coachWood)
  g.box(x-5.81,f+3.28,z,2.42,6.46,5.94,teal,M.velvet)
  g.box(x,f+2.51,z,10.67,1.83,5.92,teal,M.tweed)
  g.box(x+1.63,f+3.46,z,7.86,.51,5.83,0xaf7648,M.tartan)
  g.oval(x-3.74,f+3.91,z,2.46,1.07,5.13,0xf6edd5,M.tweed)
  g.box(x+5.61,f+3.61,z,2.25,7.22,6.36,mahogany,M.coachWood)
  g.box(x+5.61,f+7.33,z,2.39,.21,6.47,brass,M.steel)
  g.cyl(x+5.41,f+8.45,z,.23,2.32,brass,M.steel)
  g.shape('cone',x+5.41,f+9.43,z,2.07,1.43,2.07,0xf4c683,M.glow)
  for(let j=0;j<5;j++)g.cyl(x+6.2-j*.45,f+6.98,2.76*s,.62,13.85,0x794132,M.tweed)
}
function dome(g:Shop){
  // Same 21 mm landing and 15 mm stair run as the passenger camera.
  const f=18.47
  g.box(0,f-.31,0,42,.62,18.9,0x803529,M.tartan)
  for(const k of signs){
    for(let i=0;i<12;i++){
      const h=10.27*(1-i/12)
      g.box((21.625+i*1.25)*k,8.2+h/2,0,1.25,h,4.53,0x884438,M.tartan)
      g.box((22.16+i*1.25)*k,8.23+h,0,.184,.097,4.53,brass,M.steel)
    }
    for(const s of signs){
      g.tube([21*k,f+4.46,2.35*s],[36*k,12.66,2.35*s],.24,brass,M.steel)
      for(let j=0;j<4;j++)g.cyl((21+j*5)*k,f+2.21-j*3.423,2.35*s,.2,4.46,brass,M.steel)
      g.box(k*28.6,15.52,s*5.88,15.24,14.6,6.17,teal,M.interior)
    }
  }
  for(const s of signs){
    g.box(0,20.79,8.89*s,42,4.68,.49,mahogany,M.coachWood)
    g.box(0,23.46,8.53*s,42,.38,1.13,brass,M.steel)
    for(let j=-2;j<=2;j++)chair(g,8.21*j,f,5.56*s,teal,j>0?-1:1)
  }
  // Compound curvature with individual polished hoops and large clear
  // panes. No second, opaque roof crosses this viewing volume.
  const arc=[[-9.18,22.51],[-8.97,28.73],[-8.56,30.69],[-7.33,32.33],[-5.38,33.47],
    [-2.54,33.96],[2.54,33.96],[5.38,33.47],[7.33,32.33],[8.56,30.69],[8.97,28.73],[9.18,22.51]]
  const p=(i:number,j:number):V3=>{
    const [z,y]=arc[i],x=4.11+j*8.22
    return [x+Math.sign(x)*(Math.abs(x)>19?(33.96-y)*.66:0),y,z]
  }
  for(let i=0;i<arc.length-1;i++){
    for(let j=-3;j<=2;j++){
      const a=p(i,j),b=p(i+1,j)
      g.beam(a,b,j===-3||j===2?.53:.29,steel,M.steel,.31)
      if(j===2)continue
      g.face([a,b,p(i+1,j+1),p(i,j+1)],glass,M.crystal)
      if([1,4,7,10].includes(i))g.tube(a,p(i,j+1),.177,steel,M.steel)
    }
  }
  for(const k of signs){
    const j=k>0?2:-3
    for(let i=1;i<arc.length-2;i++){
      const a=p(i,j),b=p(i+1,j)
      const foot=(t:V3):V3=>[26.51*k,24.95,t[2]]
      g.face([a,b,foot(b),foot(a)],glass,M.crystal)
      if([2,5,9].includes(i))g.tube(a,foot(a),.31,steel,M.steel)
    }
    for(let i=0;i<7;i++){
      const x=26+i*1.5
      g.box(k*x,24.71,0,1.53,.83,18.35,steel,M.zinc)
    }
  }
}
function canopy(g:Shop,x0:number,x1:number,lift:number){
  const prof=(j:number,x:number):V3=>{
    const t=PI*j/16
    return [x,22.86+lift+2.96*Math.sin(t),9.77*Math.cos(t)]
  }
  for(let j=0;j<16;j++){
    const p=prof(j,x0),q=prof(j,x1)
    g.face([p,q,prof(j+1,x1),prof(j+1,x0)],steel,M.zinc)
    if(j>0&&j<16)g.tube(p,q,.131,0xd7d8d2,M.steel)
    for(const x of [x0,x1])g.face([[x,22.74+lift,0],prof(j,x),prof(j+1,x)],steel,M.zinc)
  }
  g.box((x1+x0)*.5,22.81+lift,0,x1-x0,.32,19.27,cove,M.interior)
  for(let x=x0+9;x<x1-5;x+=14.1){
    g.box(x,22.59+lift,0,6.59,.21,2.4,brass,M.steel)
    g.box(x,22.39+lift,0,6.2,.2,2.14,0xffdfa7,M.glow)
  }
}
export function coach(g:Shop,v:Vehicle,index:number,lamps:Fittings,riders:Rider[],last:boolean){
  const h=v.length/2-2.81,hi=v.shell.startsWith('hi'),lift=hi?8.65:0
  const vista=v.shell==='vista',lounge=v.shell==='dome',bed=v.shell==='sleep'
  const kitchen=v.shell==='diner'||v.shell==='hiDiner'
  const y=16.91+lift,f=8.2+lift
  chassis(g,v,trim)
  if(lounge){canopy(g,-h,-34.85,0);canopy(g,34.85,h,0);dome(g)}
  else canopy(g,-h,h,lift)
  g.box(0,f-.51,0,2*h,1.02,19.32,0x855238,M.coachWood)
  g.box(0,f+.049,0,2*h,.086,3.94,lounge?0x803529:0x445650,M.tartan)
  for(const s of signs){
    const side=sideOn(s)
    const wall=(x:number,u:number,w:number,t:number,c:number,m:number=M.zinc,z=9.56,d=.43)=>
      g.box(x,u,z*s,w,t,d,c,m)
    wall(0,(20.8+lift)/2,2*h,6.8+lift,steel)
    wall(0,21.43+lift,2*h,3.15,0xc8c9c1)
    wall(0,y,2*h,6.12,glass,M.glass,9.42,.114)
    for(let j=0;j<(hi?10:5);j++)wall(0,7.81+j*.648,2*h,.226,0xd6d8d6,M.steel,9.84,.197)
    for(const u of [12.71,13.83,20,22.92])wall(0,lift+u,2*h,.24,trim,M.steel,9.83,.206)
    wall(0,y-3.13,2*h,.39,mahogany,M.coachWood,8.88,1.06)
    wall(0,y-5.82,2*h,5.52,bed?0x9f6541:0xc09260,M.coachWood,9.21,.32)
    g.sign(0,21.48+lift,9.81*s,30.55,2.25,'S A N T A   F E',{font:'Georgia',transfer:true,ink:'#262423',size:52},side)
    g.sign(0,11.83,9.91*s,18.26,1.65,v.code,{font:'Georgia',transfer:true,ink:'#302e29'},side)
    if(hi){
      for(let j=-4;j<=4;j++){
        wall(j*12.3,13.19,9.01,4.61,black,M.satin,9.914,.12)
        wall(j*12.3,13.19,8.53,4.16,0x406067,M.window,10.023,.11)
      }
    }
    if(!v.seat){
      wall(0,y,2*h,6.26,steel)
      for(const k of signs){
        const x=h*.57*k
        wall(x,14.79,18.9,14.87,trim,M.zinc,9.86,.19)
        for(const q of signs){
          wall(x+4.54*q,14.79,8.91,14.36,steel,M.zinc,9.98,.18)
          wall(x+4.54*q,17,5.93,4.27,0x415260,M.window,10.1,.14)
          for(let m=0;m<3;m++)wall(x+4.54*q,16.01+m*.96,5.99,.124,steel,M.steel,10.21,.1)
        }
      }
    }else{
      for(let j=-5;j<=5;j++){
        const x=j*12.5
        wall(x-6.25,y,1.36,6.29,steel)
        wall(x+6.25,y,1.36,6.29,steel)
        for(const k of signs){
          wall(x+5.41*k,y,.21,6.29,0x4a4440,M.satin,9.693,.18)
          if(!hi&&!lounge&&j%3!==1)for(let n=0;n<3;n++)wall(x+(-5.69+n*.289)*k,y,.31,6.26,bed?0x803f30:0xc39560,M.tweed,8.99,.4)
        }
      }
      for(const k of signs){
        const x=74.05*k
        wall(x,y,11.6,6.16,steel)
        wall(x,15.31+lift,7.2,15.27,trim,M.steel,9.81,.143)
        wall(x,15.31+lift,6.86,14.93,steel,M.zinc,9.93,.148)
        wall(x,17.44+lift,4.11,5.02,0x3d5963,M.window,10.05,.14)
        wall(x+2.72,13.84+lift,.234,2.03,silverTrim,M.steel,10.26,.34)
        for(let j=0;j<3;j++)wall(x,3.61+j*1.22,7.52,.24,steel,M.steel,8.76,2.02)
      }
      for(let j=-4;j<=4;j++){
        const x=j*13.56
        if(lounge&&Math.abs(x)<37)continue
        if(bed){cabin(g,x,f,s);continue}
        if(kitchen){
          if(j%2)continue
          for(const k of signs)chair(g,x+6.1*k,f,5.63*s,0x933f2b,-k)
          meal(g,x,f,5.35*s)
        }else{
          chair(g,x,f,5.63*s,j%2?0x924b33:teal,vista?-1:1)
          if(j===2&&s===-1||j===-3&&s===1){
            const part=person(g,[x,f,5.63*s],vista?PI/2:-PI/2,s===1?'read':'sit',s===1?0x584937:0x4d545d)
            part.key=g.source.key+'-traveller-'+s;part.moving=true
            riders.push({part,car:index,at:part.pos,yaw:vista?PI/2:-PI/2})
          }
        }
      }
    }
    g.at([0,0,0],side,()=>{
      if(vista&&s<0){
        g.box(h-.32,10.14,0,.77,6.42,19.33,steel,M.zinc)
        g.box(h-.32,21.67,0,.77,2.95,19.33,steel,M.zinc)
        g.box(h-.32,16.8,0,.12,7,19.3,glass,M.crystal)
        for(const y of [13.38,20.23])g.box(h-.79,y,0,.51,.4,18.66,mahogany,M.coachWood)
        g.box(h-.87,12.95,0,1.77,.43,18.97,mahogany,M.coachWood)
        for(const z of [-9.13,-3.41,3.41,9.13])g.box(h-.67,16.8,z,.18,7.16,.096,brass,M.steel)
        g.sign(h-.75,21.61,0,7.76,1.22,'VISTA  CANYON',{font:'Georgia',ink:'#f1d68d',bg:'#164337',border:'#f3d097'},[0,-PI/2,0],1)
        for(const z of [-9.13,-3.41,3.41,9.13])g.box(h-.33,16.8,z,.71,7,.52,trim,M.steel)
        g.shape('turning',h+.41,10.13,0,6.54,.84,6.54,steel,M.steel,along)
        g.sign(h+.87,10.13,0,4.87,4.06,'SUPER',{ink:'#ffe6a8',bg:'#991e18',secondary:'CHIEF',border:'#f4c56d',font:'Georgia'},faceOn,1)
      }else{
        g.box(h-.38,15.24+lift*.5,0,.73,15.31+lift,19.38,steel,M.zinc)
        g.box(h-.83,14.97+lift,0,.34,13.44,5.57,mahogany,M.coachWood)
        g.box(h-1.02,16.9+lift,0,.15,5.73,4.12,0x313d3d,M.window)
        g.box(h+.65,14.74+lift,0,1.38,14.21,8.23,black,M.dark)
        for(let j=0;j<4;j++)g.box(h+.51*j,14.78+lift,0,.23,14.52,8.78,0x303237,M.satin)
        g.sign(h-1.11,21.85+lift,0,13.51,1.26,hi?'EL CAPITAN':'SUPER CHIEF',{bg:'#174140',ink:'#fae7b9'},[0,-PI*.5,0],1)
      }
      if(last&&s<0)for(const k of signs)lens(g,lamps.back,h+.48,12.37,k*7.73,1.19,1.19,'tail')
    })
  }
}
const silverTrim=0xe5e7df
