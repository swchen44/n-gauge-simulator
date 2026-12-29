import * as T from 'three'
import {Builder,type Roll,random,person,tree,lamp,ink,green,ash,black,brass,lit,cream,stone,fawn,brick,slate,oxid,houseRoof} from './builder.ts'
import {faculty,courtyard,stationTrim} from './college.ts'
import {world,railLevel,spacing,centreZ} from './tracks.ts'
import type {V3} from '../../core/geometry.ts'
import {M} from '../../render/workshop.ts'
const PI=Math.PI
const chalk=0xd1b28a,rust=0x9a5338
function bank(g:Builder,x:number,z:number,w:number,d:number,h:number){
  g.box(x,(h-16)/2,z,w,h+16,d,stone,0,'ashlar')
  g.box(x,h,z,w+3.1,1.26,d+2,0xb7ae93,0,'joins')
  for(const s of [-1,1])for(let i=0;i<w/22;i++)g.box(x-w/2+i*22,h-6,z+s*d/2,1.13,12,3,0x826349)
}
function palace(g:Builder){
  g.tag('palace',[2368,155,908],[343,430,249])
  g.box(2381,-14.88,944,350,30,259,stone,0,'ashlar')
  const x=2368,z=894
  const wall=0xb98e5d,light=0xdac399
  g.box(x,60,z,311,120,137,wall,0,'ashlar')
  houseRoof(g,x,120,z,307,135,44,slate)
  for(let i=0;i<26;i++){
    const u=x-150+i*12
    g.box(u,65,z+71,2,136,8,light)
    for(let j=0;j<3;j++){
      const y=27+j*32
      g.box(u+6,y,z+69,7,22,1,ash)
      g.box(u+6,y,z+70,1,22,.52,stone)
    }
  }
  for(const y of [9,43,76,113,121])g.box(x,y,z+71,311,2,9,light)
  for(const u of [x-143,x-43,x+61]){
    g.box(u,82,z+31,33,164,67,wall)
    g.box(u,167,z+31,35,7,69,light)
    for(const side of [-1,1])g.place('spire',u+side*14,182,z+61,7,33,7,ash)
  }
  // Clock tower. Reduced relief on the far bank for forced perspective.
  const a=2503,b=1020
  g.box(a,124,b,54,248,54,wall,0,'ashlar')
  for(let i=0;i<4;i++)g.at(a,0,b,i*PI/2,()=>{
    for(let j=-2;j<=2;j++){
      g.box(j*9,128,27,5,197,2.1,0x705237)
      g.box(j*9+3,128,28,1.5,197,2.9,light)
    }
    for(let j=0;j<9;j++)g.box(0,24+j*26,29,57,2.51,5,light)
    for(const side of [-1,1])g.box(side*25,124,28,3.61,248,6,light)
    if(i===0)g.box(0,254,0,67,59,67,wall)
    g.clock(0,254,34.2,24.2)
    if(i===0)g.box(0,286,0,75,4,75,light)
    for(const side of [-1,1]){
      g.box(side*31,260,31,6.2,72,6.2,light)
      g.place('spire',side*31,311,31,8,40,8,slate)
      g.orb(side*31,333,31,1.89,brass)
    }
    for(let j=-2;j<=2;j++)g.box(j*6,335,17,3.05,21,1,ash)
  })
  g.place('spire',a,324,b,61,86,61,slate)
  g.box(a,335,b,34,26,34,wall)
  for(const y of [346,350])g.box(a,y,b,39,2,39,brass)
  g.place('spire',a,383,b,33,64,33,ash)
  g.cyl(a,415,b,1.96,26,brass);g.orb(a,428,b,3,brass)
}
function bridges(g:Builder,r:Roll){
  const a=2510,b=3170
  g.tag('roadbridge',[2840,21,1109],[697,65,68])
  // Distant road bridge
  g.box(2840,27,1109,697,7.4,62,green)
  for(let i=0;i<5;i++){
    const x=a+132*i
    g.box(x,1,1109,17,50,69,stone)
    for(const t of [-1,1])for(let j=0;j<16;j++){
      const p=(k:number):V3=>[x+132*k/16,2+22*Math.sin(k*PI/16),1109+t*29]
      g.rod(p(j),p(j+1),5.3,oxid)
      g.rod(p(j),[p(j)[0],26,p(j)[2]],1.68,oxid)
    }
    lamp(g,x,32,1137,24)
  }
  g.tag('bridge',[2840,35,centreZ],[660,88,63+spacing])
  // Low parapets keep the Westminster view open from a seated eye.
  g.box((a+b)/2,53,centreZ,b-a+4,10.7,44+spacing,ink)
  for(let i=0;i<=5;i++){
    const x=a+132*i
    g.box(x,14,centreZ,20,69,56+spacing,stone)
    g.box(x,44.5,centreZ,27,6,60+spacing,0xc6b393)
    for(const sign of [-1,1]){
      g.cyl(x,15,centreZ+sign*(27.2+spacing/2),17,61,0x998463)
      if(i===5)continue
      const z=centreZ+(21+spacing/2)*sign
      for(let j=0;j<8;j++){
        g.box(x+16.5*j,55.4,z,1.4,22.6,4.3,0x526b57)
        g.rod([x+16.5*j,45,z],[x+16.5*(j+1),63,z],1.64,green)
        g.rod([x+16.5*j,63,z],[x+16.5*(j+1),45,z],1.64,green)
      }
      for(const y of [45,64.1,69.5])g.box(x+66,y,z,133,2,3.56,y===69.5?0xa47c45:0x466654)
    }
  }
  for(const [x,z,yaw] of [[2828,1330,.6],[3040,1916,.32],[2715,1810,-.54],[3011,760,.48]])g.at(x,-13.8,z,yaw,()=>{
    g.tag('tug',[0,12,0],[94,36,27])
    g.box(0,4.63,0,83,9.3,26,ink)
    for(const s of [-1,1]){
      g.place('ball',s*40,4.58,0,13.6,9.1,25.94,ink)
      g.box(s*31,9.93,0,23,.39,26,0x896240,0,M.wood)
      for(let j=-3;j<=3;j++){
        g.cyl(7.9*j,4,s*13.06,2.74,.52,brass,[PI/2,0,0])
        g.cyl(7.9*j,4,s*13.35,2.05,.2,black,[PI/2,0,0])
      }
      for(let j=-4;j<=4;j++)g.cyl(10*j,12,s*12.64,.38,4.7,cream)
      g.rod([-40,14,s*12.64],[40,14,s*12.64],.37,cream)
    }
    g.cyl(-9,31,0,.74,20,black)
    g.rod([-9,41,0],[-34,11,0],.23,ink)
    g.rod([-9,41,0],[39,11,0],.21,ink)
    g.cyl(10,33.21,0,7.52,1.31,ash)
    g.cyl(10,33.94,0,5.26,.52,0x171819)
    g.box(0,9,0,94,1.8,27,0x975e38)
    g.box(-12,15.1,0,31,11,20,cream)
    for(const s of [-1,1])g.box(-12,17,s*10.24,25,4,1,0x42413d)
    g.box(-12,21.1,0,34,2,22,0x714631)
    g.cyl(10,21,0,6.7,25,black)
    g.cyl(10,29,0,7.1,4,0xaf5536)
    for(const i of [-1,1])person(g,i*31,10,4,ash)
  })

}
function gate(g:Builder,r:Roll){
  const x=3130,z=1848
  const station=g.tag('time',[x,77,z],[122,178,114])
  bank(g,3285,1865,421,163,8)
  g.place('oct',x,36,z,98,58,98,brick,0,'brick')
  g.place('oct',x,10,z,106,6,106,stone)
  g.place('oct',x,21,z,99.1,2,99.1,chalk)
  for(let i=0;i<8;i++)g.at(x,0,z,i*PI/4,()=>{
    for(const s of [-1,1]){
      g.box(s*8.2,41,45,13,28,2.6,chalk)
      g.box(s*8.2,41,47,10.3,25,1.3,0x795641,0,M.window)
      g.box(s*8.2,41,48,1,26,1,cream)
      for(const h of [34,41,48])g.box(s*8.2,h,48,11,.63,.42,cream)
      g.box(s*8.2,27,47,14.2,2.1,4.7,stone)
      g.box(s*8.2,55.3,47,15.3,2.31,4.1,chalk)
    }
    g.cyl(18.11,36,44.9,3.46,49,0xbd8c59)
    g.box(0,60,45,39,3.9,4,cream)
    g.box(0,14.41,46.1,9.26,4.06,1.27,ink)
    g.box(0,14.41,47,2.4,2.4,.71,brass,[0,0,PI/4])
    g.rod([0,84,0],[0,66,50],1.41,green)
    g.box(0,73,49.7,41.43,.56,1.06,brass)
    for(let j=-2;j<=2;j++)g.box(10.21*j,69,49.7,.75,8.14,.86,ink)
  })
  g.place('oct',x,65,z,109,4,109,green)
  g.place('cone',x,75,z,106,18,106,oxid)
  g.cyl(x,118,z,2.2,89,black)
  g.cyl(x,90,z,6.61,3.2,brass)
  for(const a of [0,PI])g.at(x,0,z,a,()=>{
    g.enamel(0,61.2,48,42,6.12,'MERIDIAN  LOCK')
    g.clock(0,30,50,6.1)
  })
  g.orb(x,163,z,5,brass)
  for(let i=0;i<4;i++)g.rod([x,127,z],[x+41*Math.cos(i*PI/2),65,z+41*Math.sin(i*PI/2)],.67,ink)
  const ball=new T.Group(),q=new Builder(g.stage,ball,station,true)
  g.stage.sceneryMotion.add(ball)
  q.orb(0,0,0,17.5,0xdc2417,M.lacquer);q.cyl(0,0,0,17.7,1.14,brass);q.finish()
  ball.position.set(...world(x,146,z))
  const l=3250,b=3520
  const portal=g.tag('portal',[3385,89,centreZ],[270,146,383])
  // Keep the original wooded banks and widen the barrel between them.
  // The stone shoulders stay 25 mm outside each running centre line.
  const half=spacing/2,arch=28+half
  g.box(3337,28.5,centreZ,335,57,82+spacing,0x826952,0,'ashlar')
  for(const sign of [-1,1]){
    g.box(3210,54.2,centreZ+sign*(40+half),81,6,7,chalk,0,'ashlar')
    g.box(3210,60.6,centreZ+sign*(39+half),81,6.76,2.7,stone,0,'ashlar')
    for(let j=0;j<8;j++)g.box(3173+j*10,27.33,centreZ+sign*(41+half),3.5,52.2,4.3,stone)
    g.box(3250,25,centreZ+sign*(62+half),11,52,47,stone,0,'ashlar')
  }
  for(const s of [-1,1]){
    const side=centreZ+s*(25+half),bank=s>0?166-spacing:166
    g.box(3385,68,side+s*bank/2,270,136,bank,0x7b7969,0,'ashlar')
    g.box(3385,94,side,270,74,1,0x40332c)
    // Inset brass sky chart. Its light points are fixed to the tunnel,
    // so each pattern passes the seat in step with the moving coach.
    const sky=random(2245+(s===1?36:0)),face=side-s*.84
    for(const y of [72.3,73.3,90.7,91.7])g.box(3385,y,face,268,.15,.27,0xcb944b,0,M.glow)
    for(let i=0;i<23;i++){
      const x=l+3+(i+.5)*11.48
      g.cyl(x,81.5,face,.45,16.2,brass)
      g.box(x,81.5,face-.25*s,.47,2.43,.83,0x856438,0,'glow')
      if(i%5===0)g.orb(x,84.7,face-.25*s,1.2,0xffdf92,'glow')
      g.orb(x,83.4,face-.25*s,.75,brass)
      g.orb(x,79.53,face-.25*s,.71,brass)
      if(i%6===1)g.light(x,82,face-s,27)
      if(i===0)continue
      let last:V3|null=null
      for(let j=0;j<7;j++){
        const p:V3=[x-10.42+j*1.41,sky(76.33,86.4),face]
        g.orb(...p,sky(.11,.36),j%3?0xffe4a6:0xb8ccde,'glow')
        if(last&&j<5)g.rod(last,p,.057,0x92704a,'glow')
        last=p
      }
    }
  }
  g.box(3385,123,centreZ,270,33,54+spacing,0x605d4c)
  for(const x0 of [l,b])g.at(x0,0,centreZ,x0===l?-PI/2:PI/2,()=>{
    for(const s of [-1,1]){
      g.box((51+half)*s,79,0,52,70,13,stone)
      g.box(arch*s,68,5,6,43,12,chalk)
      g.box((78+half)*s,80,0,10,108,16,0x75654f)
    }
    // Wedge the blocks along the tangent of a broad elliptical portal.
    for(let i=0;i<28;i++){
      const t=(i+.5)*PI/28,dx=arch*Math.sin(t),dy=23*Math.cos(t)
      const w=Math.hypot(dx,dy)*PI/28
      g.box(Math.cos(t)*arch,88+Math.sin(t)*23,6,w+.32,6,14,chalk,[0,0,Math.atan2(-dy,dx)])
    }
    g.box(0,121,0,156+spacing,14,14,stone,0,'ashlar')
    for(const s of [-1,1]){
      g.box((59+half)*s,69,6,30,90,7,stone,0,'ashlar')
      g.box((59+half)*s,110,9,35,3,8,chalk)
      g.cyl((59+half)*s,90,11,12,25,green)
      g.cyl((59+half)*s,92,11,10.5,14,lit,0,'glow')
      g.orb((59+half)*s,89,17,6.25,lit,'glow')
    }
    g.box(0,130,0,160+spacing,6,16,chalk)
    g.enamel(0,121,8,57,11,'★   ☾   ★')
    for(const s of [-1,1])g.enamel(42*s,121,8,9,9,(x0===l?s:-s)>0?'B':'A')
  })
  for(let j=0;j<6;j++)g.at(3249,0,1743+j*16,-PI/2,()=>{
    g.box(0,61,1,2.81,122,4.2,stone,0,'ashlar')
    g.box(0,112,2,4.11,4.8,6.43,chalk)
    g.box(0,68,2,4.1,6.4,6,chalk)
    g.box(7.23,79,0,9,18,2,ink)
    g.box(7.23,79,1.1,7.6,16,1.47,0x695131,0,M.window)
    for(const y of [75,83])g.box(7.23,y,2,8,.7,.64,green)
    g.box(7.23,79,1.9,.77,17,.4,brass)
    g.box(7.23,101,1,7.7,7.7,1.31,green,[0,0,PI/4])
    g.box(7.23,101,2,3.5,3.5,1.1,brass,[0,0,PI/4])
    if(j%2===0){
      g.rod([0,92,2],[0,97,9],.83,ink)
      g.place('oct',0,93,9,3.2,6.24,3.2,lit,0,'glow')
      g.place('cone',0,96.41,9,5.3,2.1,5.3,ink)
      g.light(0,93,9,21)
    }
  })
  for(const y of [64,113,127])g.box(3248,y,1780,5.42,3,114,stone)
  for(let i=0;i<63;i++)tree(g,r,r(l+25,b-30),136,r(1470,1804),r(48,139))
  for(let i=0;i<34;i++)tree(g,r,r(3290,3520),0,r(960,1440),r(66,142))
  g.shop.source=station
  for(let i=0;i<12;i++)person(g,r(3190,3479),9.1,r(1840,1938),ash)
  for(let i=0;i<=35;i++){
    const u=3079+i*11.71
    g.box(u,12.6,1944,.84,9.13,.83,ink)
    if(i%7===0)lamp(g,u,8.5,1942,22)
  }
  for(const y of [12,16.8])g.box(3284,y,1944,412,.67,.68,green)
  for(const side of [-1,1])g.at(3130+side*55,8.67,1848,side*PI/2,()=>{
    for(let i=-5;i<=5;i++)g.cyl(12*i,4.42,0,.92,9,ink)
    for(const y of [4,8.81])g.box(0,y,0,121,.82,.82,green)
  })
  g.shop.source=portal
  for(let i=0;i<19;i++)g.box(3259+i*14,71,1837,6.31,136,14,stone,0,'ashlar')
  g.box(3385,132,1833,277,8,19,chalk,0,'ashlar')
  return (t:number,visible:boolean)=>{
    ball.position.y=146-railLevel-48*t
    ball.visible=visible
  }
}
function lecture(g:Builder,r:Roll,x:number,z:number,w:number,y=131){
  // Ashlar walls, a slate pitch and mullioned sash windows.
  g.box(x,y+57,z,w,114,120,chalk,0,'ashlar')
  houseRoof(g,x,y+114,z,w,122,28)
  for(let i=0;i<3;i++){
    g.box(x,y+i*36+4,z,w+4,2,125,stone)
    const n=Math.floor(w/26)
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*26
      const a=y+22+36*i
      g.box(u,a,z+60,17,26,4,0xf1d2a6)
      g.box(u,a,z+62,14,23,2.5,r()<.62?lit:0x6d6257,0,'glow')
      g.box(u,a,z+64,1,23,1,0xab8559)
      g.box(u,a+2,z+64,14,1,1,stone)
    }
  }
  g.box(x,y+112,z,w+4,5,128,cream)
  const n=Math.floor(w/84)
  for(let j=0;j<n;j++){
    g.box(x+(j-(n-1)/2)*84,y+145,z,15,22,12,stone)
    g.box(x+(j-(n-1)/2)*84,y+158,z,18,4,15,fawn)
  }
}
function armillary(root:Builder){
  const part=root.tag('stars',[4004,226,1133],[168,165,168])
  const centre=new T.Group(),g=new Builder(root.stage,centre,part,true)
  centre.position.set(...world(4004,226,1133));root.stage.sceneryMotion.add(centre)
  root.cyl(4004,142,1133,88,20,stone,0,'ashlar')
  for(let i=0;i<12;i++){
    const a=i*PI/6
    root.cyl(4004+36*Math.sin(a),146,1133+36*Math.cos(a),3.2,22,brass)
  }
  root.cyl(4004,154,1133,86,4,brass,0,'metal')
  root.light(4004,214,1133,89)
  g.orb(0,0,0,25,0xf6bb43,'glow')
  g.rod([0,-74,0],[0,83,0],1.93,brass)
  for(let i=0;i<4;i++){
    const p=(t:number):V3=>[(42+i*14)*Math.cos(t),(i-1.5)*16*Math.sin(t+.3*i),(42+i*14)*Math.sin(t)]
    for(let k=0;k<64;k++)g.rod(p(k*PI/32),p((k+1)*PI/32),1.56,brass,'metal')
    g.orb(...p(i*2.4),7+i*1.6,i===1?oxid:brass,'metal')
  }
  g.finish()
  return centre
}
// An open-sided footbridge joins the teaching buildings to the new
// lakeside platform. Columns stand behind both boarding edges.
function footbridge(g:Builder){
  const x=4338,mid=centreZ,width=100,y=111
  g.tag('footbridge',[x+31,98,mid],[82,55,119])
  g.box(x,y-1.35,mid,17,2.7,width+17,green)
  for(let i=0;i<55;i++)g.box(x,y+.31,mid+(i-27)*2.12,16.7,.62,2.03,i%2?0x896446:0x967152,0,M.wood)
  for(const s of [-1,1]){
    const u=x+8*s
    for(const height of [-2.5,1.3,8.2])g.box(u,y+height,mid,1.16,.92,width-12,height>8?brass:ink)
    for(let i=0;i<12;i++){
      const z=mid-44+i*88/12
      for(const hand of [-1,1])g.rod([u,y+4.7+3.6*hand,z],[u,y+4.7-3.6*hand,z+88/12],.66,green)
    }
    const landing=mid+s*width*.5
    for(const a of [-1,1])for(const b of [-1,1]){
      const at=x+a*6.5,v=landing+b*6.5
      g.cyl(at,90,v,2.38,39,green)
      g.cyl(at,74,v,3.53,6,ink)
      g.cyl(at,106,v,3.11,3,brass)
      g.rod([at,98,v],[x,108,v],1.34,green)
    }
    for(let j=0;j<25;j++){
      const h=y-.24-1.6*j
      g.box(x+9+j*2.42,h,landing,2.55,1.61,14.2,0x956447,0,M.wood)
      g.box(x+10.1+j*2.42,h+.73,landing,.38,.29,14.7,stone)
    }
    for(const b of [-1,1]){
      const z=landing+b*7
      g.rod([x+6,109,z],[x+68,69,z],2.41,ink)
      g.rod([x+7,119.6,z],[x+68,79.2,z],.94,brass)
      for(let i=0;i<=10;i++)g.cyl(x+7+i*6.09,114-i*4,z,.89,11.32,green)
    }
    for(const h of [113,119])g.box(x,h,landing+s*8,16,.84,1.1,green)
    g.at(x,106,landing,-PI/2,()=>g.enamel(0,0,8,12,6,s<0?'A':'B',s<0?'#16483c':'#8a3129'))
    lamp(g,x-7,111.5,landing,10)
  }
  person(g,x,111.64,mid-18,0x6d3134,PI,true)
  person(g,x+2,111.64,mid+7,ink,.16)
}

function lakePlatform(g:Builder){
  const edge=centreZ+spacing/2+17,z=(edge+1719)/2,d=1719-edge
  g.box(4020,63.5,z,800,13,d,stone)
  g.box(4020,70,z,800,1.9,d,concrete,0,'joins')
  g.box(4020,70.87,edge+2,800,.72,4,cream)
  // Retain a gap in the waterfront railing for the existing landing.
  for(const [lo,hi] of [[3620,4270],[4296,4420]]){
    for(const y of [74,79])g.box((lo+hi)/2,y,1718,hi-lo,.58,.61,green)
    for(let i=lo;i<=hi;i+=10)g.cyl(i,75.1,1718,.88,8.5,green)
  }
  for(let j=0;j<13;j++){
    const x=3635+j*55
    lamp(g,x,71,1714,21)
    if(j%3===1){
      g.box(x+11,74,1712,17,1,5,0x926749,0,M.wood)
      g.box(x+11,76,1714,17,4.5,.91,green)
      for(const s of [-1,1])g.box(x+11+s*6,72.5,1712,1,3,4,ink)
    }
    person(g,x+12,71,1700+(j%3)*2,j%3===0?0x80422d:ink,PI,j%2===1)
  }
  for(const x of [3767,4032,4182]){
    for(const s of [-1,1])g.cyl(x+s*18,82.5,1714,1.1,23,green)
    g.box(x,92.3,1714,45,7.42,1.24,brass)
    for(const a of [0,PI])g.at(x,92.3,1714,a,()=>g.enamel(0,0,.67,44,6.5,'B  •  TIDEMERE','#822e26'))
  }
}
function college(g:Builder,r:Roll){
  // The paired tracks share the existing retaining wall and quay.
  const school=g.tag('school',[4000,184,915],[903,457,861])
  bank(g,4000,915,903,861,131.4)
  bank(g,3994,1473,962,277,61.4)
  g.box(3995,28.5,1661,980,57,116,0x876f52,0,'ashlar')
  g.box(3995,57,1717,982,3,4,0xc1a681)
  g.box(3995,1,1710,982,31,17,stone)
  for(let i=0;i<48;i++)g.box(3530+i*20,24,1719,3.61,53,4,stone)
  const station=g.tag('stop',[4020,89,1600],[800,152,239])
  lakePlatform(g)
  // Fill lower forecourt without blocking the rail.
  g.box(3994,59.8,1582,955,16.6,80,stone)
  g.box(4020,63.5,1594,800,13,57,stone)
  g.box(4020,70,1594,800,1.9,57,concrete)
  g.box(4020,70.87,1619,800,.72,6,cream)
  for(let j=0;j<49;j++)g.place('spire',3630+j*16,71,1605,3,.3,3,brass,PI/4)
  g.shop.source=school
  for(let i=0;i<25;i++)g.box(4170,70+i*1.26,1550-i*8.75,106,2.67+i*2.52,9.17,0xdac8ac,0,'joins')
  for(const s of [-1,1]){
    g.rod([4170+s*52,78,1556],[4170+s*52,138,1335],6.32,chalk)
    for(let i=0;i<6;i++){
      const y=70+10.1*i
      g.box(4170+s*52,y+5,1554-i*35,7,12,7,stone)
      lamp(g,4170+s*52,y+11,1554-i*35,17)
    }
  }
  for(const x of [3787,4225])lecture(g,r,x,789,336,132)
  for(const x of [3652,4356])lecture(g,r,x,1003,135,132)
  faculty(g)
  const x=4004,z=812
  g.place('oct',x,218,z,257,173,257,chalk)
  for(let i=0;i<8;i++)g.at(x,0,z,i*PI/4,()=>{
    for(let j=-1;j<=1;j++){
      g.box(j*26,235,119,17,87,3.82,0xe7ce9d)
      g.box(j*26,232,121,13,78,3.26,lit,0,'glow')
      g.box(j*26,232,123,1.01,80,1,0x91724c)
      for(const y of [216,243,260])g.box(j*26,y,123,14,1.14,1,0x91724c)
    }
    for(const s of [-1,1])g.cyl(s*44,233,121,6.12,120,cream)
    g.box(0,290,119,107,6.44,16,cream)
  })
  for(const y of [168,294,304])g.place('oct',x,y,z,271,7,271,stone)
  g.cyl(x,304,z,256,12,ink)
  g.place('dome',x,310,z,249,208,249,oxid)
  for(let j=0;j<24;j++){
    const a=j*PI/12
    const p=(k:number):V3=>[x+125*Math.sin(a)*Math.cos(k*PI/24),310+105*Math.sin(k*PI/24),z+125*Math.cos(a)*Math.cos(k*PI/24)]
    for(let k=0;k<12;k++)g.rod(p(k),p(k+1),1.99,ink)
  }
  g.rod([4004,348,858],[4019,440,992],21,0x836742,'metal')
  g.orb(4019,440,992,21.63,black)
  g.rod([x,395,z],[x,446,z],3,brass)
  g.orb(x,449,z,14,brass,'metal')
  for(const x of [3789,4187]){
    g.box(x,175,1246,361,12,62,chalk)
    g.box(x,185,1246,373,8,68,green)
    for(let j=0;j<12;j++){
      const u=x+(j-5.5)*31
      g.cyl(u,153,1270,5,43,chalk)
      g.box(u,169,1270,9,4,9,cream)
      for(const s of [-1,1])g.rod([u,156,1270],[u+s*12,171,1270],5,stone)
    }
  }
  courtyard(g)
  g.shop.source=station
  stationTrim(g)
  // Two gabled bays at the school halt
  for(const x of [3804,3961]){
    g.light(x,108,1585,61)
    g.box(x,95,1512,149,50,60,chalk)
    for(let i=0;i<5;i++){
      g.box(x-56+i*28,98,1543,19,28,2,green)
      g.box(x-56+i*28,98,1544,15,24,2,lit,0,'glow')
    }
    g.at(x,120,1542,PI/2,()=>houseRoof(g,0,0,0,130,156,32,oxid))
    for(const s of [-1,1]){
      g.cyl(x+s*69,94,1597,3.11,48,green)
      g.rod([x+s*78,120,1606],[x,152,1606],2.68,green)
      g.rod([x+s*69,101,1597],[x+s*47,120,1597],2.3,green)
      g.rod([x+s*42,120,1606],[x,152,1606],1.8,brass)
    }
    g.box(x,120,1606,157,4,5,green)
  }
  g.clock(3961,120,1609,10.5)
  g.enamel(3804,118,1609,78,10,'TIDEMERE')
  for(let i=0;i<16;i++){
    const u=3638+i*51
    if(u<4080||u>4230&&u<4326)lamp(g,u,71,1610,23)
    person(g,u+r(-5,4),71,1593+r(-18,17),i===9?0x932628:ink,0,i%3===1)
  }
  for(let i=0;i<11;i++)person(g,4170+r(-33,33),72+5.04*i,1550-i*17.5,ink,PI)
  person(g,4151,71,1601,0xb12b24,0,true)
  footbridge(g)
  // The foot of the ramp and all access to the cloister remain clear.
  for(let i=0;i<150;i++){
    const x=r(3564,4436),z=r(508,1512)
    if(x>3570&&x<4438&&z<1281||z>1410&&z<1551&&Math.abs(x-4170)<70)continue
    if(x>4090&&x<4250||x>3705&&x<4054&&z>1415)continue
    tree(g,r,x,z<1345?132:62,z,r(43,110))
  }
  for(let i=0;i<70;i++)tree(g,r,r(3554,4450),0,r(328,479),r(86,152))

  return armillary(g)
}
const concrete=0x968673
export function riverside(g:Builder){
  const r=random(209)
  palace(g);bridges(g,r)
  // Resin has a planar cut face. The gloss is confined to the top
  // surface, so neither the timber nor the front edge shimmers.
  for(const [x,z,w,d,c] of [[2840,1100,660,2200,0x536f70],[4000,1960,962,480,0x2e575b]]){
    g.shop.kit('water',[x,-14,z],[w,1,d],()=>{
      g.box(0,-5,0,w,9.15,d,c,0,M.satin)
      g.shop.face([[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2]],c,M.water,Array(4).fill([.13,0]))
    },0,w*d/1000)
    g.stage.resin.include(x-w/2-2500,z-d/2-1100,x+w/2-2500,z+d/2-1100,-14-railLevel)
  }
  return {drop:gate(g,r),stars:college(g,r)}
}
