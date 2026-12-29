import * as T from 'three'
import {kit,random,person,tree,lamp,ink,green,ash,black,brass,lit,cream,stone,fawn,brick,slate,oxid,houseRoof} from './workshop.js'
import {plan as P} from './layout.js'
const PI=Math.PI
const sandstone=0xd3b281,iron=0x589081,concrete=0xaea18c
const doors=[0x49584f,0x763c32,0x2f4249,0x615647,0x365459,0x6b5940]
const paints=[0x815245,0x534537,0x325140,0x494f60,0x683633,0x805438,0x35514b]
const shells=[0xc19b61,0xae7951,0xa18b64,0xb77d55,0xba9056,0x996541,0xb19673]
const pick=(r,list)=>list[Math.floor(r(0,list.length))]
function windowPane(g,x,y,z,w,h,r,detail=1,trim=sandstone){
  const night=r()<.18
  g.box(x,y,z,w,h,1.8,trim)
  g.box(x,y,z+1,w-1.3,h-1.6,.81,night?0xebae60:0x354346)
  g.box(x,y-h/2,z+.7,w+1.4,1.21,3.14,trim)
  if(detail){
    g.box(x,y,z+1.52,w,.43,.4,trim)
    g.box(x,y,z+1.48,.46,h,.56,trim)
    if(detail>1){
      g.box(x,y+h/2,z+.5,w+1.7,1.4,2.71,trim)
      g.box(x,y+h/2+1.68,z+.6,w*.56,2.14,2.81,trim)
    }
  }
}
// Single span glazed canopy. End frames and the thin glazed strips are
// grouped separately so the roof lifts clear of the station scene.
function roof(root){
  const top=new T.Group(),g=kit(top)
  root.add(top)
  const y=146,z=1567.5
  const p=(x,i,s=0)=>[x,y+(108-s)*Math.sin(i*PI/24),z+(157-s)*Math.cos(i*PI/24)]
  for(let i=0;i<=24;i++){
    g.rod(p(620,i),p(1660,i),i%3?1.25:2.6,iron)
    if(i===24)continue
    const [,y0,z0]=p(0,i),[,y1,z1]=p(0,i+1)
    g.box(1140,(y0+y1)/2,(z0+z1)/2,1039,.8,Math.hypot(y0-y1,z0-z1),0x8bc2bc,[Math.atan2(y1-y0,z0-z1),0,0],'glass')
  }
  for(let j=0;j<=16;j++){
    const x=620+j*65
    for(let i=0;i<24;i++){
      g.rod(p(x,i),p(x,i+1),2.84,green)
      g.rod(p(x,i,11),p(x,i+1,11),1.92,iron)
      g.rod(p(x,i,i%2?0:11),p(x,i+1,i%2?11:0),1.28,iron)
      if(j===0||j===16){
        if(i>0)g.rod(p(x,i,11),[x,y,p(0,i,11)[2]],1.1,ink)
        if(i%2===0)g.rod([x,y,z],p(x,i,11),1.4,green)
      }
    }
    if(j%2===0)g.rod([x,y,z-152],[x,y,z+152],1.3,green)
  }
  g.box(1140,254,z,1043,3.99,29,green)
  g.box(1140,261,z,1040,11,22,oxid)
  g.box(1140,267,z,1053,2.5,31,green)
  for(let i=0;i<78;i++)g.box(626+i*13.26,261,z,2.45,10,26,ink)
  for(const x of [620,1660])g.at(x,0,z,x===620?-PI/2:PI/2,()=>g.clock(0,176,2,22))
  g.finish()
  return top
}
function spire(g,x,y,z,w,h){
  g.box(x,y,z,w+2,4,w+2,sandstone)
  g.place('spire',x,y+h/2,z,w+1,h,w+1,slate)
  g.cyl(x,y+h+3,z,1.14,12,ink)
  g.orb(x,y+h+9,z,2.9,brass)
}
function hotel(g,r){
  // Victorian hotel front occupies only the middle of the frontage.
  // The continuous approach track is behind the facade.
  const front=1820
  for(const x of [851,1111,1371]){
    g.box(x,84,1768,259.99,168,104,0xb5583d,0,'brick')
    houseRoof(g,x,169,1768,257,109,53)
    for(const h of [7,62,91,123,157,167])g.box(x,h,front+1,262,3,6,sandstone)
    for(let i=-4;i<=4;i++){
      const u=x+i*28
      for(let j=0;j<4;j++)windowPane(g,u,j*31+44,front,12,j?19:23,r,2)
      if(i%2===0){
        g.box(u,179,1809,12,25,19,brick)
        windowPane(g,u,179,1819,8,14,r)
        g.place('spire',u,199,1809,17,18,22,slate)
        g.box(u,212,1740,11,41,9,brick)
        g.box(u,231,1740,13,4,11,stone)
      }
    }
  }
  // Main station clock tower
  for(const x of [720,981,1239,1501]){
    const center=x===1239,h=center?257:197,w=center?88:47
    g.box(x,h/2,1786,w,h,94,0xaa5139,0,'brick')
    const z=1833
    for(const j of [8,64,134,h-5,h-43])g.box(x,j,z,w+3,4,7,sandstone)
    for(const s of [-1,1]){
      g.box(x+s*(w/2-1.5),h/2,z,4,h,5,0xe0b675)
      g.box(x+s*w/2,h-6,z,7,24,9,stone)
      spire(g,x+s*w/2,h+5,z,9,22)
    }
    for(let j=0;j<2;j++)for(let i=-1;i<=1;i++)windowPane(g,x+i*w/3.7,104+j*41,z,w/5.3,29,r,2)
    spire(g,x,h,1786,w+3,center?89:66)
    if(center){
      g.clock(x,217,z+3,28,12,55)
      g.clock(x,56,z+2,12,12,55)
      g.box(x,101,z+1,58,65,5,ink)
      g.box(x,122,z+5,60,4,11,cream)
      for(let j=0;j<25;j++)g.box(x,1.4*(25-j),z+4.4*j+1,86,2.8*(25-j),4.8,concrete)
      for(const s of [-1,1]){
        g.rod([x+s*42,79,z+2],[x+s*42,8,z+109],5,stone)
        for(let j=0;j<4;j++)lamp(g,x+s*42,67-j*17.3,z+5+j*27.4,22)
      }
    }else{
      for(let i=-1;i<=1;i++)windowPane(g,x+i*12,176,z,7.3,19,r,1)
    }
  }
  // Projecting ironwork and glass over the carriage road.
  for(const [x,w] of [[952,403],[1411,201]]){
    g.box(x,55,1865,w,3,67,green)
    g.box(x,58,1865,w-3,3,61,oxid)
    for(let i=0;i<=Math.floor(w/50);i++){
      const u=x-w/2+i*50
      g.cyl(u,27,1894,2.8,54,green)
      g.rod([u,36,1894],[u+14,54,1894],1.4,ink)
      g.box(u,60,1864,1.6,2,62,brass)
    }
    g.enamel(x,53,1899,w*.52,13,'B E L L C O U R T')
  }
  g.enamel(1239,120,1844,78,11,'BELLCOURT')
}
function platform(g,r){
  g.box(1140,28.5,1565,1060,57,325,0x7a5843)
  for(const [z,w] of [[1461,62],[1580,55],[1689,61]]){
    const width=z===1580?50:w
    const shift=z===1580?4:0
    g.box(1135,63.5,z+shift,950,13,width,0x837262)
    g.box(1135,70,z+shift,950,1.8,width,concrete,0,'joins')
    for(const side of [-1,1])g.box(1135,70.56,z+shift+side*(width/2-2),950,1.5,4,cream)
    for(let i=0;i<15;i++){
      const x=685+64*i
      g.cyl(x,86,z,1.21,30,green)
      g.orb(x,101,z,2.21,brass)
      if(i%2===1){
        g.box(x,75,z+10,24,2.3,5,0x7b442d)
        for(const sign of [-1,1])g.box(x+sign*9,73,z+10,1,5.1,2.1,ink)
        g.enamel(x,94,z+2,46,7,'BELLCOURT')
      }else{
        lamp(g,x+11,71,z,26)
        if(i===2||i===10)g.at(x,0,z,PI/2,()=>{g.cyl(0,103,0,1,8,ink);g.clock(0,109,1,5,12,55)})
      }
    }
    for(let i=0;i<74;i++)person(g,r(690,1590),71,z+r(-17,17),pick(r,paints),r(0,6.28),r()>.55)
    for(let i=0;i<24;i++)g.box(r(690,1590),73,z+r(-14,14),5.51,4.2,3.7,r()<.5?0x996038:0x70422f,r(-1,1))
  }
  for(const z of [1410,1725]){
    g.box(1140,146,z,1045,6,11,green)
    g.box(1140,138,z,1044,6,6,oxid)
    for(let i=0;i<=16;i++){
      const x=620+i*65
      g.cyl(x,99,z,5,92,iron)
      g.cyl(x,63,z,8,18,green)
      for(const s of [-1,1])g.rod([x,116,z],[x+s*27,143,z],2.7,iron)
    }
  }
  g.box(1140,57.25,1639,1059,1.4,44,0x787162)
  // Kiosk and luggage carts
  for(const x of [840,1237]){
    g.box(x,82,1586,47,23,17,green)
    g.box(x,95,1586,49,4,19,ink)
    g.box(x,84,1595,41,11,1,lit)
    g.enamel(x,94,1596,44,6,'NEWS & BOOKS')
    for(const s of [-1,1])g.box(x+28*s,74,1598,8.7,6.2,6.6,0x844929)
  }
}
// Builders face +Z. Use local rotation to line both sidewalks.
function terrace(g,r,units,detail,shop=false){
  const w=36.5
  const wall=46,d=51
  houseRoof(g,0,wall,-d/2,units*w+2,d,13.2)
  for(let i=0;i<units;i++){
    const x=(i-(units-1)/2)*w,c=pick(r,shells),door=pick(r,doors)
    g.box(x,wall/2,-d/2,w-.09,wall,d,c,0,'brick')
    g.box(x,wall-1,.41,w+.02,3.4,2.2,stone)
    g.box(x,wall+4,-d/2,8.6,20,7.3,0x915d46)
    g.box(x,wall+15,-d/2,10,1.7,8.65,0xb77457)
    for(const t of [-1,1]){
      if(detail)g.cyl(x+t*2.19,wall+18,-d/2,2.76,5.89,0xac633f)
      windowPane(g,x+t*8.5,32,0,9.8,14,r,detail,cream)
      if(detail){
        g.at(x,0,-d,PI,()=>windowPane(g,t*8.5,30,0,9,12,r,0,stone))
        g.box(x+t*9,22,.65,17.7,.96,1.88,fawn)
      }
    }
    if(shop&&(i===0||i===units-1)){
      g.box(x,11.7,1.4,w,22.6,4,green)
      g.box(x-5,10.6,3.71,19,12,1.06,0xb78f53)
      g.box(x+10,9,3.76,7.81,16,1.28,black)
      for(let j=0;j<11;j++)g.box(x-16+3.14*j,17.8,9.3,3.2,.62,12.9,j%2?0x4f7061:cream,[.36,0,0])
      g.enamel(x,21.47,4.4,34,5.43,i?'FLORIST':'BAKERY')
    }else{
      g.box(x-8.2,9.15,.56,9.4,18.4,2.5,door)
      g.box(x-8.2,17.8,1.85,8.28,1.85,1,cream)
      g.box(x-8.2,.58,2,11,1.24,4.6,stone)
      windowPane(g,x+7.38,12.6,.31,11.62,13.43,r,detail,cream)
      if(detail){
        g.orb(x-5.33,9,2.1,.97,brass)
        g.box(x+9.14,1,7,18,2.15,1.44,stone)
        g.box(x+9.14,5.35,7,18,.42,.52,ink)
        for(let j=0;j<8;j++)g.box(x+2.28*j,3.72,7,.3,4.83,.37,ink)
      }
    }
    if(detail){
      g.cyl(x+17.4,23,1.23,1.12,46,ink)
      g.box(x+17,45,-25,1.33,4,54,0x78584a)
    }
  }
}
function viaduct(g,r){
  const zs=1640
  g.box(1685,28.5,zs,30,57,41,0x834f39)
  g.box(P.street,53.6,zs,810,8.8,43,0x874f38)
  for(const d of [-1,1]){
    g.box(P.street,58.32,zs+22*d,810,2.1,3.62,fawn)
    for(const y of [62,66])g.box(P.street,y,zs+21*d,810,.56,.81,ash)
    for(let i=0;i<=90;i++)g.box(1700+i*9,62,zs+21*d,.67,8,.67,ash)
  }
  for(let i=0;i<=9;i++){
    const x=1700+90*i
    g.box(x,24,zs,16.3,48.2,42.68,0x8b533a,0,'brick')
    g.box(x,4,zs,20,8.3,46,stone)
    g.box(x,25,zs,19.3,2.4,44.3,sandstone)
    if(i===9)break
    const mid=x+45
    // Segmented masonry barrel leaves the central street unobstructed.
    for(let j=0;j<36;j++){
      const u=(j-17.5)*2.06
      const h=26+20*Math.sqrt(Math.max(0,1-(u/37.11)**2))
      g.box(mid+u,(h+50)/2,zs,2.14,50-h,42.6,0x8f563e,0,'brick')
      for(const s of [-1,1])g.box(mid+u,h+1.92,zs+21.56*s,2.11,4.41,1.72,j%2?0xaa7452:0xba8761)
    }
    if(i===4)continue
    g.box(mid,23,zs,72,46,37,0x5b4334)
    g.box(mid,13.48,zs+18.7,60,26,2.41,i%2?0x304c42:0x73372e)
    for(const t of [-1,1]){
      g.box(mid+17*t,13,zs+20.2,19,14,.65,i%3?0xc18441:0x46443b)
      g.box(mid+17*t,13,zs+20.7,.81,14,.57,ink)
    }
    g.enamel(mid,29,zs+20.1,57,6.5,i%2?'WHARF & SON':'CARRIAGE WORKS')
    for(let j=0;j<6;j++)g.box(mid+r(-31,30),2.8,zs+r(25,38),6.5,5.63,5.4,0x966544,r(0,1))
  }
}
function carriage(g){
  g.box(0,7.83,0,19,10.83,10.61,0x452f2a)
  g.box(0,11,0,19.6,5,10.96,0x29272a)
  g.box(0,13.7,0,21,1.06,12,black)
  for(const s of [-1,1]){
    g.box(-1,10.5,s*5.67,12,4.61,.4,0xbc9659)
    for(const k of [-1,1])g.cyl(k*6.6,3,s*5.84,6,.88,black,[PI/2,0,0])
    g.rod([10,6,s*4],[22,5,s*3],.67,black)
  }
  g.place('bush',21,6,0,11.2,5.6,4.8,0x644636)
  g.place('bush',26,9.1,0,4.5,6,3,0x725243)
  g.place('bush',27.6,10.42,0,5.6,3.1,2.64,0x5d4337)
  for(const s of [-1,1])for(const t of [-1,1])
    g.rod([21+t*3.55,5.71,s*1.5],[21+t*3.7+s,.3,s*1.39],.94,0x422f26)
}
function wheel(root,g){
  const ring=new T.Group(),w=kit(ring),x=1794,y=230,z=707,r=204
  root.add(ring);ring.position.set(x,y,z)
  g.box(x,4,z,231,8,166,stone)
  for(const s of [-1,1]){
    for(const sign of [-1,1]){
      g.rod([x+78*s,0,z+62*sign],[x,y,z+34*sign],8.61,ash)
      g.rod([x+68*s,32,z+58*sign],[x,y,z+34*sign],4.3,stone)
    }
    g.cyl(x,y,z+27*s,33,20,brick,[PI/2,0,0])
    const p=(i,t)=>[t*Math.cos(i*PI/20),t*Math.sin(i*PI/20),15*s]
    for(let i=0;i<40;i++){
      w.rod(p(i,r),p(i+1,r),2.7,ash)
      w.rod(p(i,r-15),p(i+1,r-15),2.3,ink)
      w.rod(p(i,r),p(i+1,r-15),1.76,ash)
      w.rod([0,0,9*s],p(i,r),1.12,0x806a57)
      if(s>0){
        const [cx,cy]=p(i,r)
        w.cyl(cx,cy,0,3.91,35,ink,[PI/2,0,0])
      }
    }
  }
  const cabins=[]
  for(let i=0;i<40;i++){
    const a=i*PI/20
    const car=new T.Group(),b=kit(car)
    car.position.set(Math.cos(a)*r,Math.sin(a)*r,0);ring.add(car)
    b.box(0,-8,0,17.8,10,23.2,0x724139)
    b.box(0,-6,0,18,4.3,23.6,0xc3a05a)
    b.box(0,-2.5,0,19.7,1.89,25,ash)
    b.finish()
    cabins.push(car)
  }
  w.finish()
  return s=>{
    ring.rotation.z=s
    for(const car of cabins)car.rotation.z=-s
  }
}
export function city(root,g){
  const r=random(306)
  hotel(g,r);platform(g,r);concourse(g);streetLife(g)
  // Streets and narrow pavements, with two long views under the train.
  g.box(1338,0,2010,2330,1.12,113,0x817b72,0,'pavers')
  g.box(1210,.5,1919,1399,1.43,68,concrete,0,'joins')
  for(const x of [484,1703,2105,2413]){
    g.box(x,.46,1384,65,1.3,1620,0x76736e,0,'pavers')
    for(const s of [-1,1])g.box(x+s*28,1.11,1390,13.6,1.17,1605,0xb7a992,0,'joins')
  }
  for(const z of [658,1057,1368])g.box(1400,-.01,z,2122,1.26,63,0x665b4f,0,'pavers')
  for(let i=0;i<26;i++){
    const x=549+i*72
    if(x<1190||x>1300)lamp(g,x,1.34,1948,27)
  }
  for(let i=0;i<116;i++)person(g,r(667,1580),1.56,r(1910,1950),pick(r,paints),r(0,6),r()<.53)
  for(let i=0;i<9;i++)g.at(766+i*157,1.1,1990+r(-17,27),i%2?PI:0,()=>carriage(g))
  for(const x of [608,1724])g.at(x,0,2140,PI,()=>terrace(g,r,8,1))
  for(const sign of [-1,1]){
    for(const [z,n] of [[1841,7],[1490,4],[1216,5],[850,6]]){
      g.at(2105+sign*42,0,z,sign>0?-PI/2:PI/2,()=>terrace(g,r,n,1,true))
    }
    for(let i=0;i<12;i++){
      const z=822+i*111.3
      lamp(g,2105+sign*32,1.81,z,20)
      person(g,2105+sign*27,1.92,z+29,pick(r,paints),r(-.45,.45),i%2===1)
    }
  }
  for(const [x,z,theta] of [[2096,1840,PI/2],[2115,1531,-PI/2],[2095,1270,PI/2]])
    g.at(x,1,z,theta,()=>carriage(g))
  viaduct(g,r)
  for(const z of [548,776,970,1274]){
    for(const x of [764,1190,1523,1830,2311]){
      if(x===1830&&z<980||x===2311&&z===970)continue
      g.at(x+r(-18,18),0,z,0,()=>terrace(g,r,x===1190?10:6,0))
      if(x<1600&&z!==1274)g.at(x,0,z+91,PI,()=>terrace(g,r,6,0))
    }
  }
  for(let i=0;i<110;i++){
    const x=r(528,2460),z=r(390,1269)
    if(Math.abs(x-2105)<144||Math.abs(x-1800)<180)continue
    tree(g,r,x,0,z,r(48,85))
  }
  for(let i=0;i<16;i++)if(i<5||i>10)tree(g,r,520+i*88,0,2098,r(44,76))
  return {roof:roof(root),spin:wheel(root,g)}
}

// Segmental arches, with a keystone proud of the brickwork. Builders
// face towards the street (+Z) or are rotated to face the platforms.
function arcade(g,w,h,c,lights=true){
  const y=h-w/2
  g.box(0,y/2,0,w,y,1.1,c)
  g.cyl(0,y,0,w,1.1,c,[PI/2,0,0])
  for(const s of [-1,1]){
    g.box(s*(w/2+.78),y/2,.9,2.3,y,2.8,cream)
    g.box(s*(w/2+.78),y,.91,3.51,2.15,3.1,stone)
    g.box(s*(w/2+.78),1.81,.91,3.4,3.61,3.5,stone)
  }
  for(let j=0;j<17;j++){
    const a=(j+.5)*PI/17
    g.box((w/2+1)*Math.cos(a),y+(w/2+1)*Math.sin(a),1.1,w*.105,j===8?4.24:2.26,2.84,j===8?cream:sandstone,[0,0,a-PI*.5])
  }
  g.box(0,y,1,w,1.1,1,cream)
  for(let i=1;i<8;i++){
    const a=i*PI/8
    g.rod([0,y,1.1],[w*.5*Math.cos(a),y+w*.5*Math.sin(a),1.1],.61,cream)
  }
  for(let i=-1;i<=1;i++)g.box(i*w*.25,y/2,1.1,.91,y,.87,green)
  if(lights)for(const t of [-1,1])g.box(t*w*.255,y*.61,1.6,w*.36,y*.48,.35,lit,0,'glow')
}
function concourse(g){
  const r=random(432)
  // Entrance facing the square, smaller arcades and period ticket windows.
  g.at(1239,70.1,1837,0,()=>arcade(g,46,46,0x345151,false))
  for(const x of [821,903,1032,1112,1315,1411])g.at(x,.98,1823,0,()=>arcade(g,28,45,ink))
  for(const x of [1239,720,981,1501]){
    const width=x===1239?88:47
    for(const side of [-1,1])g.at(x+side*width*.5,0,1786,side*PI*.5,()=>{
      for(let i=0;i<3;i++)windowPane(g,(i-1)*24,149,0,12.5,26.5,r,2)
      if(x===1239)g.clock(0,217,3,26.7,12,55)
    })
  }
  for(let i=0;i<17;i++)g.at(739+i*46.35,71.1,1715.16,PI,()=>{
    g.box(0,1.65,.8,46.3,3,4,stone)
    arcade(g,24,41,i%3===0?0x62432e:0x283b3d,i%3!==0)
    if(i%4===0){
      g.box(0,26,3.2,38,1.4,10,green)
      g.enamel(0,32,3.5,33.9,6.31,i%8?'TICKETS':'WAITING ROOM')
    }
    for(const s of [-1,1])windowPane(g,s*8.34,63,0,11,21,r,2)
    for(const h of [46,81])g.box(0,h,.7,46.33,2.7,3.6,cream)
    g.box(21,44,1,3.35,90,5,0x713d30)
  })
  // Inside face of the terminal fanlight and clock, behind the running line.
  g.at(620,0,1567.5,PI/2,()=>{
    g.box(0,145,0,317,7,4,ink)
    for(let i=-7;i<=7;i++){
      const h=86*Math.sqrt(1-(i/7.8)**2)
      g.box(i*18.1,146+h/2,-1,17.7,h,.63,0xb7dcda,0,'glass')
      g.rod([i*18.1,146,1],[i*18.1,146+h,1],1.16,brass)
    }
    g.clock(0,175,4,23.5,12,55)
  })
  // Baggage trolleys, porters and a family near the guard's van.
  for(const [x,z] of [[1335,1596],[1402,1673],[955,1596],[1140,1677]]){
    g.at(x,71.3,z,.04,()=>{
      for(const a of [-1,1])for(const b of [-1,1])g.cyl(5.13*a,1.2,2.9*b,2.5,1,ink,[PI/2,0,0])
      g.box(0,2.44,0,14.62,1,6.3,0x864323)
      for(const s of [-1,1]){
        g.rod([6.1,2,2.6*s],[9,7,2.6*s],.64,brass)
        g.box(s*3.43,4.63,0,6.2,3.46,5.65,0x9f663d)
        for(const t of [-1,1])g.box(s*3.43+t*1.7,4.69,0,.32,3.53,5.85,brass)
      }
      g.box(.4,7.61,0,5.5,2.6,5,green)
      g.rod([9,7,-2.6],[9,7,2.6],.66,brass)
      person(g,11.6,.15,0,0x294460,-PI/2)
    })
  }
  for(const x of [1206,1461]){
    person(g,x,71,1602,0x365859,PI*.5)
    person(g,x+3.6,71,1601,0x943c2f,.2,true)
    person(g,x+7.5,71,1604,0xa98447,1)
  }
}

function streetLife(g){
  const r=random(117)
  // The show-fronts of the shops sit well outside the walking lane.
  for(const s of [-1,1]){
    for(const [row,[z,n]] of [[1841,7],[1490,4],[1216,5],[850,6]].entries()){
      for(const end of [-1,1]){
        const fare=z+end*(n-1)*18.25
        g.at(P.street+s*42,1.76,fare,s>0?-PI/2:PI/2,()=>{
          const baker=s*end<0
          for(const x of [-13.5,-6.5,.5,4.22])g.box(x,8.61,4.52,.49,12.34,.36,cream)
          for(const y of [4.16,8.34,12.83])g.box(-5,y,4.6,19,.36,.51,green)
          if(row>1)return
          g.box(11.5,1.23,7,7,2.5,5,0x987148)
          g.box(11.5,2.5,7,7.33,.47,5.2,0x623d22)
          for(let j=0;j<12;j++){
            const x=r(8.5,14.4),d=r(5.72,8.65)
            if(baker)g.place('bush',x,3.24,d,1.11,1.42,3.09,0xb0783a,[.8,r(-.51,.51),.1])
            else{
              const h=r(5,7.7)
              g.rod([11.2,2.92,7],[x,h,d],.23,green)
              g.orb(x,h,d,r(.74,1.49),[0xc0392d,0xd48e43,0xe3d37a,0xc47881][j%4])
            }
          }
          g.orb(8.2,6.66,4.83,.79,brass)
        })
      }
    }
    // A wash line facing the train, at first-floor level.
    for(let j=0;j<2;j++){
      const x=2105+s*(112+45*j),z=1749+j*48
      for(const i of [-1,1])g.cyl(x+i*19,19,z,.66,38,slate)
      g.rod([x-19,36,z],[x+19,36,z],.23,ink)
      for(let i=0;i<5;i++){
        const h=r(6.3,12.8)
        g.box(x-14+i*7.1,36-h*.5,z,6.25,h,.39,[0xe2d6b8,0xab8870,0x7b838a,0xe9e8dd][i%4],[r(-.19,.19),0,0])
      }
    }
  }
  // Small front gardens between the street and the wharf.
  for(const x of [1830,2300]){
    g.box(x,.92,1510,234,.57,155,0x81935f)
    for(const s of [-1,1]){
      g.box(x+114*s,3.25,1510,2.34,6.4,152,0x97684d,0,'brick')
      g.box(x,3.25,1510+s*75,233,6,3,0x916849,0,'brick')
    }
    for(let j=0;j<12;j++)tree(g,r,x+r(-95,95),1.1,r(1445,1568),r(19,55))
  }
  // Horse omnibus and flower stands on the station forecourt.
  g.at(1085,1.2,2029,0,()=>{
    carriage(g)
    g.box(0,15,0,19,3.2,11.33,0x9e3329)
    for(const s of [-1,1]){
      for(let j=0;j<6;j++)g.cyl(-9.6+j*3.8,18,s*5.32,.31,3.55,brass)
      g.box(0,19.6,s*5.32,19.67,.36,.37,brass)
      for(let j=-1;j<=1;j++){
        g.box(j*5.5,17,s*3.6,3.25,4.3,2.6,paints[(j+1)*2+(s>0?1:0)])
        g.orb(j*5.5,20,s*3.6,2,0xe4c599)
        g.cyl(j*5.5,21.1,s*3.6,2.3,.73,black)
      }
    }
    g.enamel(0,14.8,5.74,18,3.1,'BELLCOURT','#8b2d23')
  })
  for(const x of [871,1310,1467]){
    g.box(x,5.1,1916,23,7.74,11,green)
    for(let j=0;j<42;j++)g.orb(x+r(-10,10),r(9.36,11.1),1916+r(-4,4),r(1.6,3.7),[0x944737,0xd49350,0xf2c49a,0x756c3f][j%4])
    for(const s of [-1,1])g.cyl(x+11*s,10,1916,.76,18,ink)
    for(let j=0;j<11;j++)g.box(x-12+j*2.4,19.3,1916,2.51,.76,17,j%2?cream:0x88584d,[.12,0,0])
  }
}
