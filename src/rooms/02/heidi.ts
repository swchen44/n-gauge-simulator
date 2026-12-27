import type * as T from 'three'
import {PI,type V3} from '../../core/geometry.ts'
import {sample,type Car,type Train} from '../../core/operation.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {signs as sides,along,across,sideOn,faceOn,lens,rounded,brass,seal,black,type Fittings} from '../01/machine.ts'
import type {MakeGroup,Rider} from '../01/rolling.ts'
import {person} from './travellers.ts'
import {crown,nickel} from './saloon.ts'
import {lantern} from './heritage.ts'
import {drivers,pitch,axle,lead} from './heidi-plan.ts'

const iron=0x191c20,coal=0x121518,bright=0xb2ad9c,ebony=0x262a2e,pipe=0x735839,copper=0xae6638,
  stroke=1.37
const {centers,radius}=drivers

export function wheel(g:Shop,r:number,driven:boolean){
  const d=r/.431
  g.cyl(0,0,0,1.31,11.68,seal,M.steel,across)
  for(const s of sides){
    const rot:V3=[s*PI*.5,0,0]
    g.shape('tyre',0,0,s*4.93,d,1.67,d,0xb8b19f,M.steel,rot)
    g.shape('spoked',0,0,s*5.16,d,1.34,d,iron,M.zinc,rot)
    g.cyl(0,0,s*5.97,r*.47,.66,seal,M.steel,across)
    g.cyl(0,0,s*6.37,r*.21,.23,bright,M.steel,across)
    if(!driven)continue
    // Opposite the crank is a cast counterweight. The two cranks are
    // quartered to keep one side driving at the other's dead centres.
    const angle=s===1?0:PI/2
    const pt=(t:number,d:number):V3=>[d*Math.cos(t+angle),d*Math.sin(t+angle),s*5.79]
    for(let j=0;j<9;j++){
      const a=PI-.8+j*1.6/9,b=a+1.6/9
      g.face([pt(a,1.94),pt(b,1.94),pt(b,r-.48),pt(a,r-.48)],ebony,M.zinc)
    }
    g.cyl(stroke*Math.cos(angle),stroke*Math.sin(angle),s*6.16,1.12,1.14,iron,M.steel,across)
  }
}

export function heidiGear(group:MakeGroup,body:T.Group){
  const wheels=centers.map((x,i)=>group(g=>wheel(g,i===3?lead:radius,i!==3),body))
  const rods=sides.map(s=>{
    const link=group(g=>{
      g.box(0,0,6.72*s,2*pitch,.63,.52,bright,M.steel)
      g.box(0,0,7.01*s,2*pitch-.71,.19,.16,pipe,M.zinc)
      for(const x of [-pitch,0,pitch]){
        g.cyl(x,0,6.77*s,1.33,.89,bright,M.steel,across)
        g.cyl(x,0,7.27*s,.84,.49,iron,M.zinc,across)
        g.cyl(x,0,7.52*s,.49,.24,brass,M.steel,across)
      }
    },body)
    const length=15.58
    const shaft=group(g=>{
      g.box(length*.5,0,7.7*s,length,.74,.39,0xb8b4a5,M.steel)
      g.box(length*.5,0,7.92*s,length-1.3,.19,.09,0x67513b,M.zinc)
      for(const x of [0,length]){
        g.cyl(x,0,7.73*s,1.22,.73,bright,M.steel,across)
        g.cyl(x,0,8.1*s,.56,.33,brass,M.steel,across)
      }
    },body)
    const slide=group(g=>{
      g.cyl(3.59,0,7.23*s,.53,7.24,bright,M.steel,along)
      g.box(0,0,7.31*s,1.54,1.41,1.04,ebony,M.steel)
      g.box(0,.84,7.49*s,1.78,.4,.71,nickel,M.steel)
    },body)
    return {s,link,shaft,length,slide}
  })
  return (mm:number,c:Car,t:Train)=>{
    const phase=-mm/radius
    for(const [i,x] of centers.entries()){
      const a=wheels[i],r=i===3?lead:radius
      const p=sample(t,c.s+x*t.orientation)
      const dz=-(p.x-c.pose.x)*Math.sin(c.pose.a)+(p.z-c.pose.z)*Math.cos(c.pose.a)
      a.position.set(x,r,dz)
      a.rotation.z=-mm/r
    }
    for(const {s,link,shaft,length,slide} of rods){
      const u=phase+(s<0?PI*.5:0),dx=stroke*Math.cos(u),dy=stroke*Math.sin(u)
      const z=wheels[1].position.z
      link.position.set(axle+dx,radius+dy,z)
      shaft.position.copy(link.position)
      shaft.rotation.z=Math.asin(-dy/length)
      slide.position.set(axle+dx+Math.sqrt(length*length-dy*dy),radius,z)
    }
  }
}

function smokebox(g:Shop,lamp:Fittings){
  const x=22.76,y=14.73
  const turned=(xp:number,d:number,t:number,c:number,metal=false)=>
    g.shape('turning',xp,y,0,d,t,d,c,metal?M.steel:M.lacquer,along)
  turned(6,10.39,33.46,iron)
  for(const a of [-6.4,-.81,6.36,12.13,16.44,21.61]){
    turned(a,10.74,.39,ebony,true)
    turned(a+.23,10.56,.09,nickel,true)
  }
  turned(x,10.87,.65,coal)
  turned(x+.43,10.24,.39,ebony,true)
  turned(x+.73,9.69,.42,iron)
  for(let j=0;j<18;j++){
    const a=j*PI/9
    g.cyl(x+1.01,y+Math.sin(a)*4.78,4.78*Math.cos(a),.24,.26,ebony,M.steel,along)
  }
  // Catch, handwheel and hinges on the smokebox door.
  turned(x+1.09,1.29,.81,seal,true)
  const h=(a:number):V3=>[x+1.66,y+.91*Math.sin(a),.91*Math.cos(a)]
  for(let j=0;j<16;j++){
    g.tube(h(j*PI/8),h((j+1)*PI/8),.153,bright,M.steel)
    if(j%4===0)g.tube(h(j*PI/8),[x+1.63,y,0],.12,bright,M.steel)
  }
  g.tube([x+1.71,y,0],[x+1.78,y-1.49,.47],.21,nickel,M.steel)
  for(const s of sides){
    g.box(x+.99,y+s*1.99,3.58,.22,.52,2.51,coal,M.steel)
    g.cyl(x+1.07,y+s*1.99,4.54,.48,.91,seal,M.steel)
    g.beam([x-2,8.41,6.73*s],[x-.42,13.14,4.42*s],.58,iron,M.zinc)
    lantern(g,lamp.front,25.72,10.02,6.81*s,false,2.45)
    lens(g,lamp.front,25.79,8.42,5.18*s,.78,.78,'tail')
  }
  g.sign(x+.98,y+2.24,0,5.08,1.57,'Heidi',{bg:'#26272b',ink:'#e2e1dc',font:'Georgia',size:54},faceOn)
  g.shape('chimney',18.21,23.7,0,4.56,8.82,4.56,iron,M.lacquer)
  g.cyl(18.21,26.53,0,4.31,.18,brass,M.steel)
  g.sign(19.77,24.52,0,1.89,1.81,'11',{bg:'#29282b',ink:'#eac785',font:'Georgia',size:48},faceOn)
  g.box(22.68,20.14,0,2.33,.62,1.86,iron,M.zinc)
  lantern(g,lamp.front,23.71,21.66,0,false,2.37)
  g.shape('regulator',7.42,22.01,0,6.32,6.39,6.32,iron,M.lacquer)
  g.cyl(7.42,23.56,0,5.96,.14,nickel,M.steel)
  g.cyl(7.42,25.46,0,1.04,1.36,brass,M.steel)
  g.tube([6.34,25.98,0],[8.47,25.98,0],.34,brass,M.steel)
  g.shape('regulator',-3.86,21.33,0,5.02,4.88,5.02,ebony,M.zinc)
  g.cyl(-3.86,23.58,0,3.38,.41,seal,M.steel)
  g.cyl(-8.52,22.54,0,1.36,5.73,brass,M.steel)
  g.cyl(-8.52,25.44,0,1.67,.23,iron,M.steel)
  for(const s of sides){
    // Steam dome safety valves, cock handles and stays for the whistle.
    g.cyl(7.4,25.52,s*1.14,.78,1.71,pipe,M.steel)
    g.cyl(7.4,26.24,s*1.14,1.04,.26,nickel,M.steel)
    g.tube([6.51,26.47,s*1.14],[8.16,26.47,s*1.14],.21,coal,M.steel)
    g.tube([-8.58,21.73,0],[-9.88,20.49,s*1.31],.21,pipe,M.steel)
    for(let j=0;j<4;j++){
      const x=6.5+j*.61
      g.cyl(x,22.27,s*2.95,.39,.41,nickel,M.steel,across)
    }
    g.cyl(7.34,21.37,s*3.05,.64,.93,brass,M.steel,across)
    g.cyl(7.34,21.37,s*3.56,.91,.29,seal,M.steel,across)
    g.tube([7.34,21.37,s*3.54],[7.84,20.96,s*3.92],.18,bright,M.steel)
    g.tube([7.84,20.96,s*3.92],[10.05,17.135,s*5.29],.21,copper,M.steel)
    g.cyl(10.05,17.14,s*5.29,.42,.46,pipe,M.steel,along)
    // Lift brackets and the return line above the firebox.
    const points:V3[]=[[-11,18.76,s*5.36],[-8.34,18.76,s*5.66],[-6.65,19.36,s*5.44],
      [-1.58,19.36,s*4.28],[2.78,19.42,s*3.78],[4.31,20.43,s*2.37],[5.62,20.71,s*1.66]]
    for(let j=1;j<points.length;j++)g.tube(points[j-1],points[j],.21,pipe,M.steel)
    for(const x of [-9.51,-5.77,-1.79,2.48]){
      const z=x< -6?5.58:x< -2?5.21:x<1?4.32:3.85
      g.cyl(x,x< -6?18:18.46,s*z,.19,x< -6?1.74:2.05,seal,M.steel)
      g.cyl(x,x< -6?18.76:19.36,s*z,.42,.46,brass,M.steel,along)
    }
  }
  g.cyl(-8.52,23.44,0,1.45,.26,seal,M.steel)
}

function pilot(g:Shop){
  // Single centre buffer above the drawhook on this metre-gauge engine.
  g.box(28.01,5.1,0,.41,2.67,4.5,ebony,M.lacquer)
  g.cyl(29.02,5.14,0,1.95,2.14,coal,M.steel,along)
  g.box(30.08,5.23,0,.5,1.66,4.03,iron,M.lacquer)
  rounded(g,30.4,5.23,0,4.48,2.08,.52,seal,M.steel,faceOn)
  rounded(g,30.43,5.23,0,4.35,1.96,.49,iron,M.zinc,faceOn)
  for(const s of sides){
    for(const y of [4.17,6.06])g.cyl(28.31,y,s*1.89,.4,.39,pipe,M.steel,along)
    g.tube([28.67,4.11,s*.69],[29.32,2.29,s*.51],.27,nickel,M.steel)
    g.tube([29.32,2.29,s*.51],[30.14,2.44,s*.23],.31,seal,M.steel)
    g.box(27.93,5.44,s*7.11,.21,3.52,.94,coal,M.steel)
    g.cyl(28.14,5.68,s*4.46,.81,.86,seal,M.steel,along)
    g.cyl(28.67,5.68,s*4.46,.63,.37,brass,M.steel,along)
    g.box(28.63,5.18,s*4.58,.39,1.14,.39,0x97382c,M.satin,[s*.29,0,0])
    const line:V3[]=[[28.82,5.68,4.46*s],[29.26,5.59,4.89*s],[29.66,5.21,5.13*s],[29.79,4.45,5.32*s],
      [29.54,3.16,5.71*s],[29.17,2.49,5.78*s],[28.54,2.23,5.65*s],[27.84,2.39,5.29*s],[26.81,3.81,4.13*s]]
    for(let i=1;i<line.length;i++)g.tube(line[i-1],line[i],.37,coal,M.satin)
    g.cyl(28.54,2.31,s*5.65,.62,.61,nickel,M.steel,along)
    for(const z of [2.55,5.72,7.11]){
      for(const y of [4.1,5.66])g.cyl(28.06,y,s*z,.29,.39,seal,M.steel,along)
    }
    g.tube([21.87,7.23,8.01*s],[22.62,6.08,8.24*s],.46,seal,M.steel)
    g.tube([22.62,6.08,8.24*s],[24.82,6.08,8.24*s],.46,seal,M.steel)
    g.tube([24.82,6.08,8.24*s],[25.47,7.19,8.11*s],.46,seal,M.steel)
  }
  g.cyl(30.12,2.42,0,.48,.73,seal,M.steel,across)
}

export function heidi(g:Shop,lamp:Fittings,riders:Rider[]){
  g.box(0,7.45,0,56.11,1.09,16.96,coal,M.zinc)
  g.box(-.31,6.07,0,52.68,2.93,7.62,iron,M.zinc)
  g.box(27.06,5.66,0,1.58,4.32,15.98,iron,M.lacquer)
  g.box(27.24,7.57,0,2.49,.35,16.97,ebony,M.steel)
  for(let j=-6;j<=6;j++)g.cyl(27.94,7.02,j*1.12,.32,.34,seal,M.steel,along)
  pilot(g)
  smokebox(g,lamp)
  // Backhead and crew space under the rolled cab roof.
  g.box(-11.31,15.86,0,.61,15.92,16.14,iron,M.satin)
  g.box(-26.71,15.42,0,.71,15.21,16.21,iron,M.satin)
  g.box(-19.76,8.72,0,13.94,1.44,15.97,ebony,M.dark)
  g.box(-19.04,23.35,0,19.38,.58,17.43,seal,M.satin)
  crown(g,-28.59,-9.23,8.79,23.61,1.99,iron)
  g.box(-19.73,25.66,0,5.42,.52,4.94,ebony,M.lacquer)
  g.cyl(-12.33,15.21,0,7.21,1.83,ebony,M.steel,along)
  g.oval(-13.28,14.2,0,.13,2.81,4.02,0x9f4618,M.glow)
  for(const s of sides){
    // Cylinder, slide bars and steam chest.
    const turned=(x:number,d:number,w:number,c:number,m:number=M.steel)=>
      g.shape('turning',x,3.62,s*6.81,d,w,d,c,m,along)
    turned(15.94,4.17,5.83,ebony)
    for(const t of sides){
      turned(15.94+t*2.79,4.41,.52,nickel)
      turned(15.94+t*3.11,3.71,.36,iron,M.satin)
      turned(15.94+t*3.38,1.46,.55,seal)
      g.box(8.99,3.67+t*.98,s*6.75,8.61,.35,.73,bright,M.steel)
      for(let i=0;i<8;i++){
        const a=PI*i/4
        g.cyl(15.94+t*3.35,3.62+Math.sin(a)*1.53,s*6.81+Math.cos(a)*1.53,.31,.31,seal,M.steel,along)
      }
    }
    g.box(15.94,6.14,s*6.88,5.74,1.4,3.64,iron,M.satin)
    g.tube([16.12,6.37,s*7.49],[19.72,11.76,s*4.22],.62,seal,M.steel)
    g.tube([6.55,5.21,6.45*s],[6.55,7.43,6.45*s],.66,ebony,M.zinc)
    for(let j=0;j<7;j++)g.cyl(6.55,5.51+j*.19,s*6.45,1.07,.13,nickel,M.steel)
    // Water tank with riveted seams, two brass taps and inspection cover.
    g.box(-4.16,12.54,s*6.19,22.13,9.36,3.87,iron,M.lacquer)
    g.box(-4.18,17.29,s*6.19,22.53,.41,4.02,seal,M.steel)
    g.cyl(3.96,17.75,s*6.08,2.92,.67,ebony,M.satin)
    g.cyl(3.96,18.08,s*6.08,3.22,.28,seal,M.steel)
    g.cyl(3.96,18.42,s*6.08,.58,.52,brass,M.steel)
    for(const x of [-13.8,-11.22,1.43,5.61]){
      g.box(x,12.54,s*8.14,.36,9.17,.15,coal,M.zinc)
      for(let j=0;j<8;j++)g.cyl(x,8.68+j*1.12,s*8.26,.22,.18,ebony,M.steel,across)
    }
    for(let j=0;j<34;j++){
      const x=-25.91+j*.97
      g.cyl(x,8.39,s*8.18,.19,.21,seal,M.steel,across)
      g.cyl(x,x< -15.1?16.18:16.77,s*8.16,.19,.18,ebony,M.steel,across)
    }
    rounded(g,-4.91,10.3,s*8.21,3.11,3.83,.97,nickel,M.steel,sideOn(s))
    rounded(g,-4.91,10.24,s*8.26,2.78,3.51,.91,black,M.satin,sideOn(s))
    for(const [y,u,c] of [[16.94,5.29,copper],[15.26,5.62,ebony],[18.22,4.43,pipe]]){
      const z=Math.sqrt(5.19**2-(y-14.73)**2)
      const points:V3[]=[[-11.23,y,u*s],[8.51,y,u*s],[12.06,y+.45,u*s],[19.82,y+.45,u*s],[20.88,y,(z-.19)*s]]
      for(let j=0;j<points.length-1;j++)g.tube(points[j],points[j+1],.29,c,M.steel)
      for(const x of [8.62,13.17,19.21]){
        const h=y+(x>9?.45:.014)
        g.cyl(x,h,u*s,.55,.49,brass,M.steel,along)
        g.tube([x,h,u*s],[x,14.73+(h-14.73)*.72,u*.72*s],.21,seal,M.steel)
      }
    }
    for(const x of [9.39,11.16]){
      const h=16.94+(x-8.51)*.45/3.55
      g.cyl(x,(h+8.0)/2,s*6.06,.46,h-8,pipe,M.steel)
      g.cyl(x,h,s*5.71,.43,.92,copper,M.steel,across)
      g.cyl(x,h,s*5.29,.55,.42,brass,M.steel,along)
      g.oval(x,h,s*6.06,.47,.47,.47,copper,M.steel)
      g.cyl(x,8.36,s*6.06,.89,.77,seal,M.steel)
      g.cyl(x,14.03,s*6.06,1.04,1.61,brass,M.steel)
      g.cyl(x,14.18,s*6.79,.49,1.05,brass,M.steel,across)
      g.cyl(x,14.18,s*7.31,.87,.21,pipe,M.steel,across)
      g.tube([x,14.19,s*7.42],[x+.31,13.35,s*7.45],.23,brass,M.steel)
    }
    // The window is open. Its curved metal header sits over the brass rail.
    g.box(-20.56,12.2,s*7.73,12.61,8.72,.83,iron,M.lacquer)
    g.box(-20.01,22.58,s*7.84,13.66,1.93,.67,iron,M.satin)
    for(const x of [-26.53,-21.78,-18.12,-11.61])g.box(x,19.01,s*7.81,.67,6.64,.71,iron,M.lacquer)
    g.box(-19.93,19.05,s*7.82,3.51,6.31,.7,ebony,M.satin)
    for(const [x,r] of [[-24.12,1.99],[-14.89,2.98]])for(let j=0;j<10;j++){
      const p=(t:number):V3=>[x+r*Math.cos(PI*t/10),20.57+1.42*Math.sin(PI*t/10),s*8.09]
      g.tube(p(j),p(j+1),.32,seal,M.steel)
    }
    g.tube([-26.42,16.61,s*8.19],[-12.04,16.61,s*8.19],.27,brass,M.steel)
    g.cyl(-22.89,12.72,s*8.39,.19,8.83,brass,M.steel)
    for(let k=0;k<3;k++)g.box(-24.12,4.26+k*1.42,s*7.92,4.51,.36,1.27,seal,M.steel)
    for(const x of [-26.12,-22.16])g.cyl(x,5.69,s*7.8,.23,3.14,seal,M.steel)
    g.sign(-16.85,13.51,s*8.28,4.87,2.92,'11',{bg:'#272423',ink:'#e8c585',border:'#b89e61',font:'Georgia',size:52},sideOn(s))
    g.sign(-16.85,10.81,s*8.29,6.97,1.14,'G 3/4   1902',{bg:'#222222',ink:'#dec388',size:38},sideOn(s))
    g.cyl(-11.04,20.62,5.52*s,3.82,.57,brass,M.steel,along)
    g.cyl(-10.72,20.62,5.52*s,3.44,.27,0x31404a,M.lampLens,along)
    g.cyl(-12.03,18.26,3.14*s,1.91,.83,brass,M.steel,along)
    g.cyl(-12.49,18.26,3.14*s,1.67,.13,0xe7e1d7,M.satin,along)
    g.cyl(-13.7,14.38,4.65*s,.29,4.59,brass,M.steel)
    g.tube([-13.68,14.88,4.68*s],[-14.71,16.72,s*5.67],.21,pipe,M.steel)
    g.cyl(-14.71,16.72,s*5.67,.41,.77,ebony,M.steel,across)
    // Two standing figures cut and repainted. Keep their pick IDs attached
    // to the locomotive even when the player reverses or changes lines.
    const yaw=s>0?-.98:-1.72
    const part=person(g,[s>0?-16.64:-17.09,9.44,s*5.31],yaw,'driver',s>0?0x4a617d:0x535f65,
      s>0?['海蒂號司機員，站姿人偶改造','Heidi driver, converted standing figure']:
      ['海蒂號司爐，站姿人偶改造','Heidi fireman, converted standing figure'])
    part.key=g.source.key+'-crew'+(s>0?1:2)+'-0'
    part.moving=true
    riders.push({part,car:0,at:part.pos,yaw})
  }
}
