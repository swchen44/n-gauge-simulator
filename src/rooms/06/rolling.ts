import {PI} from '../../core/geometry.ts'
import {sample,type Car,type Train} from '../../core/operation.ts'
import type {Vehicle} from '../../core/types.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {RollingWorkshop} from '../01/rolling.ts'
import {along,across,faceOn,sideOn,signs,lens,brass,black,type Fittings} from '../01/machine.ts'
import {wheel} from '../01/steam.ts'
import {diesel,chassis} from './diesel.ts'
import {coach} from './coaches.ts'

const ash=0x343839,metal=0xb9b7a8,iron=0x505052,white=0xf8e9ce,red=0xb3311d
function wagon(g:Shop,v:Vehicle,index:number,f:Fittings){
  const h=v.length*.5-2.82
  const reef=v.shell==='reefer',van=v.shell==='van',tank=v.shell==='tank',hopper=v.shell==='hopper'
  const c=reef?0xe8a327:van?red:hopper?0x65554d:index%2?0x943b29:0x774539
  chassis(g,v)
  if(tank){
    g.shape('turning',0,15.96,0,17.21,2*h-8,17.21,ash,M.satin,along)
    for(const s of signs)g.oval(s*(h-4),15.96,0,6.41,17.23,17.23,ash,M.satin)
    for(let j=-2;j<=2;j++)g.cyl(j*14,15.96,0,17.59,.61,iron,M.zinc,along)
    g.cyl(0,25.37,0,7.8,4.84,ash,M.satin)
    g.cyl(0,27.99,0,8.21,.72,iron,M.zinc)
    g.cyl(0,28.68,0,4.31,.72,black,M.steel)
    for(const k of signs)g.box(0,24.37,5.9*k,17,.43,4,iron,M.zinc)
  }else if(hopper){
    for(const k of signs){
      g.box(0,15.87,k*9.46,h*2,16.63,.62,c,M.zinc)
      g.box(h*k,15.97,0,.62,16.69,19.57,c,M.zinc)
      g.box(0,24.1,k*9.34,h*2,.54,1.17,iron,M.zinc)
    }
    for(let j=0;j<164;j++){
      const x=(j%22-10.5)*3.64,z=Math.sin(j*1.73)*6.55
      g.shape('bead',x,21.82+Math.cos(x*.16),z,5,4.45,5.24,tint(0x453f3e,1+.34*Math.sin(j)),M.grit,j)
    }
    for(const x of [-17,0,17])g.shape('cone',x,6,0,14.6,6.77,13.73,c,M.steel)
  }else if(van){
    g.box(0,13.73,0,54,13.57,18.5,c,M.satin)
    g.box(0,20.58,0,58,.83,19.73,ash,M.roof)
    g.box(0,23.77,0,13.04,6.7,15.24,0x698186,M.crystal)
    g.box(0,27.26,0,14.81,.83,17.27,c,M.satin)
    for(const k of signs)for(const s of signs)g.box(6.32*k,23.83,7.44*s,.56,6.45,.58,red)
    for(const k of signs){
      g.box(0,21.32,k*7.56,12.82,1.71,.57,red)
      g.box(6.47*k,21.32,0,.4,1.71,15.19,red)
      for(const x of [-18,16])g.box(x,15,9.29*k,5.51,5.23,.39,0x3a4852,M.window)
      g.cyl(k*32,9.83,0,.32,17.74,white,M.steel,across)
      for(let i=-2;i<=2;i++)g.cyl(k*32,8.55,i*4.42,.32,4.44,white,M.steel)
    }
    g.at([0,0,0],PI,()=>{for(const s of signs)lens(g,f.back,h,10.75,s*8.46,1.17,1.17,'tail')})
  }else{
    g.box(0,15.54,0,2*h,17.28,18.63,c,M.satin)
    g.box(0,24.27,0,2*h+.41,.64,19.33,reef?0x784431:0x6e3b31,M.zinc)
    for(let x=-40;x<=40;x+=4.99)g.box(x,24.71,0,.51,.46,19.37,iron,M.zinc)
    g.box(0,25.08,0,2*h,.36,4.6,0x927454,M.wood)
    if(reef)for(const k of signs)for(const s of signs)g.box(k*36,25.26,5.48*s,7.38,.98,5.36,0x603b2b,M.satin)
  }
  for(const s of signs){
    const z=9.56*s,letter=sideOn(s)
    if(!van&&!tank){
      for(let j=-5;j<=5;j++)g.box(j*8,15.64,z,.52,16.79,.68,tint(c,.81),M.zinc)
      if(!hopper){
        g.box(0,15.33,z,18.11,15.97,.64,tint(c,.842),M.zinc)
        for(let j=-5;j<=5;j++)g.box(0,15.32+1.36*j,9.94*s,17.88,.29,.35,c)
        for(const q of signs){
          g.box(8.93*q,15.46,10.13*s,.38,16.12,.33,iron,M.steel)
          g.box(q*2.32,15.6,10.17*s,.41,6.2,.34,iron,M.steel)
        }
        g.box(0,23.57,10.01*s,34,.47,.49,iron,M.steel)
      }
    }
    const signX=van?0:-23*s
    g.sign(signX,16.94,(tank?8.94:van?9.42:10.01)*s,van?16.45:21.5,3.81,tank?'A T S F':reef?'SANTA FE':'Santa Fe',
      {ink:reef?'#4b2518':'#f6e5c4',transfer:true,font:'Georgia',size:42},letter)
    g.sign(signX,13.2,s*(tank?8.87:10.02),12.5,1.68,v.code,{ink:reef?'#4b2518':'#f6e5c4',transfer:true},letter)
    const ladder=tank?0:van?-25:-(h-3.96)*s
    for(const k of signs)g.cyl(ladder+k*1.87,16.1,s*10.09,.24,18.1,iron,M.steel)
    for(let i=0;i<9;i++)g.box(ladder,8.5+i*1.92,10.06*s,4.09,.21,.29,metal,M.zinc)
    if(tank){
      for(const k of signs)g.cyl(8.26*k,26.12,7.68*s,.29,3.69,metal,M.steel)
      g.cyl(0,27.94,7.68*s,.24,16.73,metal,M.steel,along)
    }
  }
}
function steamer(g:Shop,f:Fittings){
  const body=0x272b2b,boiler=19.35
  g.box(-2,9,0,103,3.89,10.56,body,M.dark)
  g.shape('turning',2,boiler,0,15.03,80.4,15.03,body,M.satin,along)
  g.shape('turning',39,boiler,0,15.38,14.32,15.38,iron,M.zinc,along)
  g.shape('turning',46.41,boiler,0,15.62,.82,15.62,metal,M.steel,along)
  g.oval(46.83,boiler,0,1.62,14.41,14.41,ash,M.satin)
  for(let i=0;i<24;i++)g.cyl(47.42,boiler+6.53*Math.sin(i*PI/12),6.53*Math.cos(i*PI/12),.54,.32,metal,M.steel,along)
  for(let j=-3;j<=3;j++)g.cyl(9.69*j,boiler,0,15.39,.38,iron,M.zinc,along)
  for(const x of [-22,-9,11,20]){
    g.cyl(x,26.77,0,6.63,2.88,ash,M.zinc)
    g.oval(x,28.14,0,6.71,3.31,6.71,body,M.satin)
  }
  g.cyl(38,28.97,0,5.01,5.02,ash,M.steel)
  g.cyl(38,31.52,0,5.74,.92,ash,M.steel)
  g.cyl(38,32.01,0,4.36,.1,black,M.dark)
  g.cyl(46.69,23.3,0,3.93,2.73,ash,M.satin,along)
  lens(g,f.front,48.26,23.3,0,2.66)
  g.sign(47.76,18.47,0,5.44,2.11,'2926',{ink:'#ffe7b3',bg:'#191912',border:'#cd9839'},faceOn)
  g.box(-43.47,13.06,0,20.5,8.75,19.27,body,M.satin)
  g.box(-44,25.76,0,21.5,1.28,20.67,body,M.zinc)
  g.box(-43.21,10.04,0,20,1.64,18.01,0x69533f,M.wood)
  g.box(52.17,8.47,0,8,1.46,18.51,ash,M.steel)
  for(let j=-7;j<=7;j++)g.beam([52.65,8.09,1.22*j],[55.65,1.32,1.22*j],.52,iron,M.steel)
  for(const s of signs){
    g.box(3,14.61,9.04*s,87,.67,3.34,body,M.zinc)
    g.box(3,14.73,10.68*s,87,.36,.21,white,M.satin)
    g.cyl(3,21.46,7.82*s,.31,85.21,metal,M.steel,along)
    for(let j=-5;j<=5;j++)g.cyl(j*7.41,21.41,7.38*s,.33,1.44,ash,M.zinc,across)
    for(const k of signs){
      g.box(-43.3+k*9.72,21.34,s*9.13,.91,8.55,1.12,ash,M.satin)
      g.cyl(35+k*5.64,8.09,7.05*s,6.61,.56,iron,M.steel,along)
    }
    g.box(-43.21,21.28,s*9.43,19.76,7.91,.21,0x436574,M.glass)
    g.box(-34,21.28,s*7.74,.18,7.85,3.37,0x436574,M.glass)
    g.box(-43.12,24.61,9.51*s,20.1,1.98,.58,ash)
    g.cyl(35,8.09,7.12*s,6.3,11.13,ash,M.steel,along)
    g.sign(-43.87,14.23,9.71*s,13,3.91,'2926',{ink:'#fff4c7',transfer:true},sideOn(s))
    g.box(-52.98,20.03,4.53*s,.74,9.03,8.99,ash)
  }
}
function tender(g:Shop,v:Vehicle){
  chassis(g,v)
  g.box(0,14.34,0,83,13.84,19.6,ash,M.satin)
  g.box(21,22.19,0,39,3.54,18.63,black,M.zinc)
  for(const x of [-35,-26,14,28])g.cyl(x,x<0?21.9:24.6,0,5.15,.92,iron,M.steel)
  for(const s of signs){
    g.sign(0,14.35,9.89*s,46,5.18,'S A N T A   F E',{ink:'#ebdfc3',transfer:true,font:'Georgia'},sideOn(s))
    for(let j=-19;j<=19;j++)for(const y of [8.39,20.61])g.oval(2.05*j,y,9.88*s,.26,.27,.26,iron,M.zinc)
  }
}
export const rolling:RollingWorkshop={
  paint(g,m,i,lamp,riders){
    const v=m.vehicles![i]
    switch(v.shell){
      case 'f7a':case 'f7b':diesel(g,v,lamp);break
      case 'northern':steamer(g,lamp);break
      case 'waterTender':tender(g,v);break
      case 'van':case 'boxcar':case 'hopper':case 'tank':case 'reefer':wagon(g,v,i,lamp);break
      default:coach(g,v,i,lamp,riders,i===m.lengths.length-1)
    }
    return true
  },
  drive(shell,group,body,v){
    if(shell!=='northern')return
    const {radius,centers}=v.drivers!,pivot=centers[2],length=27.81,crank=radius*.394
    const axles=[-48.4,-37.5,...centers,31.7,43.3].map(x=>{
      const r=centers.includes(x)?radius:3.48
      return {x,r,w:group(g=>wheel(g,r,true))}
    })
    const link=signs.map(s=>{
      const coupling=group(g=>{
        g.box((centers[0]+centers[3])/2-pivot,0,6.85*s,46.61,1.06,.57,metal,M.steel)
        for(const x of centers)g.cyl(x-pivot,0,s*7.03,2.13,1.22,iron,M.steel,across)
      },body)
      const rod=group(g=>{
        g.box(length/2,0,s*7.94,length,1,.67,metal,M.steel)
        g.cyl(0,0,s*8.33,1.41,1,brass,M.steel,across)
      },body)
      const piston=group(g=>g.cyl(1.5,0,s*7.98,.64,6.87,metal,M.steel,along),body)
      return {s,coupling,rod,piston}
    })
    return (mm:number,c:Car,t:Train)=>{
      for(const {x,r,w} of axles){
        const p=sample(t,c.s+t.orientation*x)
        w.position.set(p.x,p.y+r,p.z)
        w.rotation.set(0,-p.a,-mm/r*t.orientation,'YXZ')
      }
      for(const {s,coupling,rod,piston} of link){
        const a=-mm/radius+(s>0?0:PI/2),x=pivot+Math.cos(a)*crank,dy=Math.sin(a)*crank
        coupling.position.set(x,radius+dy,0)
        rod.position.copy(coupling.position)
        rod.rotation.z=-Math.asin(dy/length)
        piston.position.set(x+Math.sqrt(length*length-dy*dy),radius,0)
      }
    }
  }
}
