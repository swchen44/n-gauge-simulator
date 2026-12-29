import * as T from 'three'
import {Builder,type Roll,random,person,tree,lamp,ink,green,ash,black,brass,lit,cream,stone,fawn,brick,slate,oxid,houseRoof} from './builder.ts'
import {world,street,spacing,centreZ} from './tracks.ts'
import type {V3} from '../../core/geometry.ts'
import {M} from '../../render/workshop.ts'
const PI=Math.PI
const sandstone=0xd3b281,iron=0x589081,concrete=0xaea18c
const doors=[0x49584f,0x763c32,0x2f4249,0x615647,0x365459,0x6b5940]
const paints=[0x815245,0x534537,0x325140,0x494f60,0x683633,0x805438,0x35514b]
const shells=[0xc19b61,0xae7951,0xa18b64,0xb77d55,0xba9056,0x996541,0xb19673]
const pick=(r:Roll,list:number[])=>list[Math.floor(r(0,list.length))]
function windowPane(g:Builder,x:number,y:number,z:number,w:number,h:number,r:Roll,detail=1,trim=sandstone){
  const night=r()<.18
  g.box(x,y,z,w,h,1.8,trim)
  g.box(x,y,z+1,w-1.3,h-1.6,.81,night?0x8f754d:0x354346,0,night?M.lamp:M.window)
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
function roof(root:Builder){
  const top=new T.Group(),g=new Builder(root.stage,top)
  top.name='bc-shed'
  root.stage.sceneryLids.add(top)
  g.tag('shed',[1140,205,1567.5],[1056,125,318])
  const y=146,z=1567.5
  const p=(x:number,i:number,s=0):V3=>[x,y+(108-s)*Math.sin(i*PI/24),z+(157-s)*Math.cos(i*PI/24)]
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
function spire(g:Builder,x:number,y:number,z:number,w:number,h:number){
  g.box(x,y,z,w+2,4,w+2,sandstone)
  g.place('spire',x,y+h/2,z,w+1,h,w+1,slate)
  g.cyl(x,y+h+3,z,1.14,12,ink)
  g.orb(x,y+h+9,z,2.9,brass)
}
function hotel(g:Builder,r:Roll){
  const frontPart=g.tag('hotel',[1112,167,1829],[832,359,222])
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
      g.clock(x,217,z+3,28)
      g.clock(x,56,z+2,12)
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
  masonry(g)
  return frontPart
}
function platform(g:Builder,r:Roll){
  g.tag('platform',[1140,65,1565],[1060,144,325])
  g.box(1140,28.15,1565,1060,56.3,325,0x7a5843,0,'brick')
  // The outer road occupies the former street-side platform edge.
  // The island now reaches track A and the hotel has its own narrow face.
  for(const [z,width,shift] of [[1461,62,0],[1580,63,10.5],[1704,22,0]]){
    const wall=z===1704,bench=wall?4:10
    g.box(1135,63.5,z+shift,950,13,width,0x837262)
    g.box(1135,70,z+shift,950,1.8,width,concrete,0,'joins')
    for(const side of [-1,1])g.box(1135,70.56,z+shift+side*(width/2-2),950,1.5,4,cream)
    for(let i=0;i<15;i++){
      const x=685+64*i
      g.cyl(x,i%2?80.6:86,z,1.21,i%2?19.2:30,green)
      if(i%2===0)g.orb(x,101,z,2.21,brass)
      if(i%2===1){
        g.box(x,75,z+bench,24,2.3,5,0x7b442d)
        for(const sign of [-1,1])g.box(x+sign*9,73,z+bench,1,5.1,2.1,ink)
        g.box(x,94,z+1.64,46.5,7.6,.75,brass,0,'metal')
        for(const t of [-1,1])g.at(x,94,z+1.64,t>0?0:PI,()=>g.enamel(0,0,.41,46,7,'BELLCOURT'))
      }else{
        lamp(g,x+11,71,z,26)
        if(i===2||i===10){
          g.cyl(x,103,z,1,8,ink)
          // Show the time to passengers arriving from either direction.
          for(const s of [-1,1])g.at(x,0,z,s*PI/2,()=>g.clock(0,109,1,5))
        }
      }
    }
    if(z!==1461){
      // The brass A/B flags use the same identifiers as the throttle.
      for(const x of [783,1097,1417,1548])g.at(x,96,z,PI/2,()=>{
        g.cyl(0,-12.5,0,1.15,26,green)
        for(const s of [-1,1])g.at(0,0,0,s>0?0:PI,()=>g.enamel(0,0,.77,10.7,10.7,wall?'B':'A',wall?'#872e28':'#174c43'))
      })
    }
    for(let i=0;i<74;i++){
      const x=r(690,1590),v=z+(wall?r(-7,5):r(-17,17)),paint=pick(r,paints),a=r(0,6.28),coat=r()>.55
      if(z===1580&&([840,1237,1335,955,1468,1537].some(t=>Math.abs(x-t)<29)))continue
      if(wall&&(Math.abs(x-1402)<15||Math.abs(x-1140)<15))continue
      if(i%7)person(g,x,71,v,paint,a,coat)
    }
    for(let i=0;i<24;i++)g.box(r(690,1590),73,z+(wall?r(-7,5):r(-14,14)),5.51,4.2,3.7,r()<.5?0x996038:0x70422f,r(-1,1))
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

  // Kiosk and luggage carts
  for(const x of [840,1237]){
    g.box(x,82,1586,47,23,17,green)
    g.box(x,95,1586,49,4,19,ink)
    g.box(x,84,1595,41,11,1,0xb58e5a,0,M.window)
    // A lit upper transom, books with cloth spines and newspapers folded
    // over the counter. This is opposite the first passenger window.
    for(const t of [-1,1]){
      g.box(x+t*21,82.3,1595.7,1.41,19,1.7,brass)
      g.box(x+t*14,84,1595.7,.82,11,1.21,ink)
    }
    for(const y of [79,83,87.5,89.7])g.box(x,y,1596.1,41,.53,2.6,green)
    for(let j=0;j<35;j++){
      const u=x-19.9+1.17*j,h=2.1+1.4*(j%5)/4
      g.box(u,83.33+h/2,1596.24,1.09,h,1.58,[0x913b27,0x507579,0xa47b41,0x384453,0x5a372d][(j*3+Math.floor(j/5))%5],0,M.coachWood)
      g.box(u,83.84,1597.07,1.07,.18,.13,brass)
      if(j%5===2)g.box(u,88.7,1595.91,5.49,1.71,.37,lit,0,'glow')
    }
    g.box(x,78.44,1597,44,1.31,5.21,0x74422b,0,M.wood)
    for(let j=-3;j<=3;j++){
      const u=x+j*5.4
      g.box(u,80.92,1597.88,4.89,4.96,.74,0xe7d4a8,[.34,0,0])
      g.box(u,80.27,1598.49,4.53,2.64,.28,j%2?0x896956:0x576664,[.34,0,0])
      g.enamel(u,82.17,1599.01,4.78,1.1,j%2?'THE   GLOBE':'DAILY','#332b23')
    }
    g.enamel(x,74.94,1594.68,20.3,3.91,'BOOKSTALL')
    for(const s of [-1,1])g.orb(x+14.5*s,74.84,1595,.91,brass,'metal')
    g.light(x,88,1597,27)
    g.enamel(x,94,1596,44,6,'NEWS & BOOKS')
    for(const s of [-1,1])g.box(x+28*s,74,1598,8.7,6.2,6.6,0x844929)
  }
}
// Builders face +Z. Use local rotation to line both sidewalks.
function terrace(g:Builder,r:Roll,units:number,detail:number,shop=false){
  const w=36.5
  const wall=46,d=51
  for(let i=0;i<units;i++){
    const x=(i-(units-1)/2)*w,c=pick(r,shells),door=pick(r,doors)
    const store=shop&&(i===0||i===units-1)
    g.tag(store?'shop':'home',[x,30,-d/2],[w,67,d])
    houseRoof(g,x,wall,-d/2,w-2.013,d,13.2)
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
    if(store){
      g.box(x,11.7,1.4,w,22.6,4,green)
      g.box(x-5,10.6,3.71,19,12,1.06,0xb78f53,0,M.window)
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
function viaduct(g:Builder,r:Roll){
  const zs=centreZ,half=spacing/2
  const bridge=g.tag('arches',[2105,31,zs],[810,66,44+spacing])
  g.box(1685,28.5,zs,30,57,41+spacing,0x834f39)
  g.box(street,53.6,zs,810,8.8,43+spacing,0x874f38)
  for(const d of [-1,1]){
    g.box(street,58.32,zs+(22+half)*d,810,2.1,3.62,fawn)
    for(const y of [62,66])g.box(street,y,zs+(21+half)*d,810,.56,.81,ash)
    for(let i=0;i<=90;i++)g.box(1700+i*9,62,zs+(21+half)*d,.67,8,.67,ash)
  }
  for(let i=0;i<=9;i++){
    g.shop.source=bridge
    const x=1700+90*i
    g.box(x,24,zs,16.3,48.2,42.68+spacing,0x8b533a,0,'brick')
    g.box(x,4,zs,20,8.3,46+spacing,stone)
    g.box(x,25,zs,19.3,2.4,44.3+spacing,sandstone)
    if(i===9)break
    const mid=x+45
    // Segmented masonry barrel leaves the central street unobstructed.
    for(let j=0;j<36;j++){
      const u=(j-17.5)*2.06
      const h=26+20*Math.sqrt(Math.max(0,1-(u/37.11)**2))
      g.box(mid+u,(h+50)/2,zs,2.14,50-h,42.6+spacing,0x8f563e,0,'brick')
      for(const s of [-1,1])g.box(mid+u,h+1.92,zs+(21.56+half)*s,2.11,4.41,1.72,j%2?0xaa7452:0xba8761)
    }
    if(i===4)continue
    g.tag('archshop',[mid,20,zs+4],[72,46,41+spacing])
    g.box(mid,23,zs,72,46,37+spacing,0x5b4334)
    g.box(mid,13.48,zs+half+18.7,60,26,2.41,i%2?0x304c42:0x73372e)
    for(const t of [-1,1]){
      g.box(mid+17*t,13,zs+half+20.2,19,14,.65,i%3?0xc18441:0x46443b)
      g.box(mid+17*t,13,zs+half+20.7,.81,14,.57,ink)
    }
    g.enamel(mid,29,zs+half+20.1,57,6.5,i%2?'WHARF & SON':'CARRIAGE WORKS')
    for(let j=0;j<6;j++)g.box(mid+r(-31,30),2.8,zs+half+r(25,38),6.5,5.63,5.4,0x966544,r(0,1))
  }
}
function carriage(g:Builder,omnibus=false){
  g.tag(omnibus?'bus':'cab',[9,9,0],[42,omnibus?22:18,13])
  g.box(0,7.83,0,19,10.83,10.61,0x452f2a)
  g.box(0,11,0,19.6,5,10.96,0x29272a)
  g.box(0,13.7,0,21,1.06,12,black)
  for(const s of [-1,1]){
    g.box(-1,10.5,s*5.67,12,4.61,.4,0xbc9659)
    for(const k of [-1,1]){
      const x=k*6.6,z=s*5.84
      for(let j=0;j<14;j++){
        const a=j*PI/7,t=a+PI/7
        g.rod([x+2.9*Math.sin(a),3+2.9*Math.cos(a),z],[x+2.9*Math.sin(t),3+2.9*Math.cos(t),z],.48,black)
        g.rod([x,3,z],[x+2.9*Math.sin(a),3+2.9*Math.cos(a),z],.19,0x86462d)
      }
      g.cyl(x,3,z,1.1,1.62,brass,[PI/2,0,0])
    }
    g.rod([10,6,s*4],[22,5,s*3],.67,black)
  }
  g.place('bush',21,6,0,11.2,5.6,4.8,0x644636)
  g.place('bush',26,9.1,0,4.5,6,3,0x725243)
  g.place('bush',27.6,10.42,0,5.6,3.1,2.64,0x5d4337)
  g.box(11,8,0,4.3,1.2,8,0x885337)
  g.box(11.4,10.3,0,2.1,4.3,2.9,ink)
  g.orb(11.52,13.13,0,1.8,0xc7987a)
  g.cyl(11.44,13.76,0,2.48,.32,ink)
  g.cyl(11.44,14.29,0,1.87,1,black)
  g.rod([16.2,7.45,0],[14.8,2.3,0],1.16,black)
  g.rod([24.1,8.39,0],[26,12.1,0],1.74,black)
  for(const s of [-1,1]){
    g.rod([26.4,11,s*.65],[26.52,13.26,s*.92],.79,0x5d4337)
    g.orb(28.3,10.8,s*1.21,.46,ink)
    g.rod([11,11,s*1.17],[13,10,s*1.42],.8,ink)
    g.rod([13,10,s*1.42],[28.75,9.74,s*1.24],.14,black)
    for(const t of [-1,1]){
      const leg:V3=[21+t*3.4-s*.55,2.53,s*1.36]
      g.rod([21+t*3.55,5.71,s*1.5],leg,1.14,0x63402c)
      g.rod(leg,[21+t*3.7+s,.3,s*1.39],.78,0x422f26)
      g.cyl(21+t*3.7+s,.36,s*1.39,1.06,.67,black)
    }
  }
}
function wheel(g:Builder){
  const x=1794,y=230,z=707,r=204
  const part=g.tag('wheel',[x,y,z],[417,445,156])
  const ring=new T.Group(),w=new Builder(g.stage,ring,part,true)
  g.stage.sceneryMotion.add(ring);ring.position.set(...world(x,y,z))
  g.box(x,4,z,231,8,166,stone)
  for(const s of [-1,1]){
    for(const sign of [-1,1]){
      g.rod([x+78*s,0,z+62*sign],[x,y,z+34*sign],8.61,ash)
      g.rod([x+68*s,32,z+58*sign],[x,y,z+34*sign],4.3,stone)
    }
    g.cyl(x,y,z+27*s,33,20,brick,[PI/2,0,0])
    const p=(i:number,t:number):V3=>[t*Math.cos(i*PI/20),t*Math.sin(i*PI/20),15*s]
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
  const cabins:T.Group[]=[]
  for(let i=0;i<40;i++){
    const a=i*PI/20
    const car=new T.Group(),b=new Builder(g.stage,car,part,true)
    car.position.set(Math.cos(a)*r,Math.sin(a)*r,0);ring.add(car)
    b.box(0,-8,0,17.8,10,23.2,0x724139)
    b.box(0,-6,0,18,4.3,23.6,0xc3a05a,0,M.window)
    for(let j=-2;j<=2;j++)b.box(j*4.28,-6,0,.65,4.52,23.93,ash)
    b.box(0,-2.5,0,19.7,1.89,25,ash)
    b.finish()
    cabins.push(car)
  }
  w.finish()
  return (s:number,visible:boolean)=>{
    ring.visible=visible
    ring.rotation.z=s
    for(const car of cabins)car.rotation.z=-s
  }
}
export function city(g:Builder){
  const r=random(306)
  const hotelFront=hotel(g,r)
  platform(g,r);g.shop.use(hotelFront,()=>concourse(g))
  g.tag('cobbles',[1338,0,2010],[2330,3,113])
  streetLife(g)
  borough(g)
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
  for(let i=0;i<116;i++){
    const u=r(667,1580),z=r(1910,1950),paint=pick(r,paints),a=r(0,6),coat=r()<.53
    if(Math.abs(u-1239)>51&&![871,1310,1467].some(x=>Math.abs(u-x)<15&&z<1923))person(g,u,1.56,z,paint,a,coat)
  }
  for(let i=0;i<9;i++)g.at(766+i*157,1.1,1990+r(-17,27),i%2?PI:0,()=>carriage(g))
  for(const x of [812,1678])g.at(x,0,2140,PI,()=>terrace(g,r,8,1))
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
  // Tree pits align with the back gardens and keep the chimney pots clear.
  for(let i=0;i<86;i++){
    const x=546+((i*91)%1870),z=[388,464,715,910,1172][i%5]
    if(Math.abs(x-2105)<144||Math.abs(x-1800)<180)continue
    tree(g,r,x,0,z,r(48,85))
  }
  for(let i=0;i<16;i++)if(i<5||i>10)tree(g,r,520+i*88,0,2083,r(34,60))
  return {roof:roof(g),spin:wheel(g)}
}

// Segmental arches, with a keystone proud of the brickwork. Builders
// face towards the street (+Z) or are rotated to face the platforms.
function arcade(g:Builder,w:number,h:number,c:number,lights=true){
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
function concourse(g:Builder){
  const r=random(432)
  // Entrance facing the square, smaller arcades and period ticket windows.
  g.at(1239,70.1,1837,0,()=>arcade(g,46,46,0x345151,false))
  for(const x of [821,903,1032,1112,1315,1411])g.at(x,.98,1823,0,()=>arcade(g,28,45,ink))
  for(const x of [1239,720,981,1501]){
    const width=x===1239?88:47
    for(const side of [-1,1])g.at(x+side*width*.5,0,1786,side*PI*.5,()=>{
      for(let i=0;i<3;i++)windowPane(g,(i-1)*24,149,0,12.5,26.5,r,2)
      if(x===1239)g.clock(0,217,3,26.7)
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
    g.clock(0,175,4,23.5)
  })
  // Baggage trolleys, porters and a family near the guard's van.
  for(const [x,z] of [[1335,1596],[1402,1699],[955,1596],[1140,1701]]){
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

function streetLife(g:Builder){
  const r=random(117)
  // The show-fronts of the shops sit well outside the walking lane.
  for(const s of [-1,1]){
    for(const [row,[z,n]] of [[1841,7],[1490,4],[1216,5],[850,6]].entries()){
      for(const end of [-1,1]){
        const fare=z+end*(n-1)*18.25
        g.at(street+s*42,1.76,fare,s>0?-PI/2:PI/2,()=>{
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
    carriage(g,true)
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

// Carved tracery is modelled from the near pavement up. Outer bays can
// be read in silhouette, the ticket hall needs working-scale door furniture.
function masonry(g:Builder){
  for(const x of [851,1111,1371]){
    for(let j=-4;j<=4;j++){
      const u=x+j*28
      if(Math.abs(u-1239)<48||Math.abs(u-981)<25||u<748||u>1472)continue
      for(const y of [75,106,137]){
        const low=y===75
        g.box(u,y-10.6,1822,16.06,1.01,4.2,cream)
        for(const s of [-1,1]){
          g.cyl(u+s*6.6,y,1821.84,1.4,19.51,0xc88555)
          g.box(u+s*6.6,y+10.16,1822.03,2.71,2.06,2.33,sandstone)
          if(low)g.rod([u+s*8,y+10,1822.67],[u,y+14,1822.67],1.34,cream)
        }
        if(y!==137){
          g.box(u,y-9.42,1824.5,13.42,.35,.52,ink)
          g.box(u,y-5.98,1824.5,13.42,.46,.52,green)
          for(let i=-3;i<=3;i++)g.box(u+i*2.11,y-7.71,1824.5,.37,3.69,.42,ink)
        }
      }
      if(j%2===0){
        for(const s of [-1,1]){
          g.rod([u+s*9.3,190,1820],[u,206,1820],1.42,sandstone)
          g.cyl(u+2.4*s,237,1740,3,9,brick)
          g.cyl(u+2.4*s,241,1740,3.65,1.13,stone)
        }
        g.orb(u,208,1818,3.43,brass,'metal')
      }
    }
    for(let j=0;j<32;j++)g.box(x-124+j*8,163,1823,3.21,5.1,4.4,0xdeb68a)
    // Cresting on the slate ridges.
    for(let j=-10;j<=10;j++){
      g.place('spire',x+11.7*j,226,1768,7,8,3.2,ink)
      g.orb(x+11.7*j,230,1768,1.75,brass)
    }
  }
  for(const x of [720,981,1239,1501]){
    const tall=x===1239,w=tall?88:47,h=tall?257:197
    for(const s of [-1,1]){
      const u=x+s*(w/2-2)
      for(let i=0;i<h/10-1;i++)g.box(u,i*10+7.3,1834,6.6,4.43,5.14,sandstone)
      g.cyl(u,h+2,1833,8,23,stone)
      g.cyl(u,h+14,1833,10.6,2.41,cream)
      g.place('cone',u,h+26,1833,10.32,21,10.32,slate)
      g.orb(u,h+37,1833,3.1,brass)
      g.rod([x,h+(tall?90:66),1786],[x+s*w/2,h+1,1786+w/2],1.18,0x8b8871)
    }
    for(const y of [63,128,h-4])for(let j=-3;j<=3;j++)
      g.box(x+w*j/7.47,y-1,1836,3.1,6.63,3.73,0xc48c56)
    if(!tall)for(const yy of [17,59])for(let j=-1;j<=1;j++)g.at(x+11.4*j,yy,1834,0,()=>arcade(g,7.11,23,ink,false))
  }
  g.at(1239,217,1835,0,()=>{
    for(let i=0;i<32;i++){
      const a=i*PI/16
      g.box(Math.sin(a)*30.43,Math.cos(a)*30.43,-.42,5.77,4.33,4.19,i%4?sandstone:cream,[0,0,-a])
    }
    for(const s of [-1,1])for(const t of [-1,1]){
      g.at(s*32.1,t*27,0,0,()=>{
        g.cyl(0,0,.6,9.1,3,stone,[PI/2,0,0])
        g.cyl(0,0,2.11,7.14,1,ink,[PI/2,0,0])
        g.box(0,0,2.7,4.2,4.2,.81,brass,[0,0,PI/4])
      })
    }
    for(const k of [-1,1])g.box(0,k*34.1,.46,80,1.1,4.8,cream)
    g.enamel(0,-42,1.81,36,5.31,'✦   M D C C C X C V   ✦','#83522e')
  })
  g.at(1239,70.1,1839.1,0,()=>{
    for(const s of [-1,1]){
      g.cyl(s*26,21,0,3.5,42,stone)
      g.cyl(s*26,2.4,0,5.1,4.8,sandstone)
      g.cyl(s*26,42,0,5.1,4.7,cream)
      g.box(s*24.8,16,3,1.6,1.6,7,green)
      g.place('oct',s*24.8,18.6,6,4.5,5.6,4.5,lit,0,'glow')
      g.place('cone',s*24.8,22,6,6,2.44,6,ink)
      g.light(s*24.8,18.6,6,23)
    }
    for(let i=0;i<4;i++){
      const x=(i-1.5)*11.31
      g.box(x,10.7,0,10.55,21,1.64,green,0,M.lacquer)
      g.box(x,14.2,.93,8.6,11.9,.61,0x977552,0,M.window)
      g.box(x,14.2,1.44,.34,12,.62,brass)
      for(let j=0;j<3;j++)g.box(x,10.98+3.1*j,1.44,8.7,.37,.57,brass)
      for(const s of [-1,1]){
        g.box(x+2.33*s,4.1,.89,4.19,6.93,.62,ink)
        g.box(x+2.33*s,4.1,1.28,3.11,5.9,.26,green)
      }
      const u=x+(i%2?-4:4)
      g.rod([u,7.1,1.92],[u,10.1,1.92],.48,brass,'metal')
      g.orb(u,7.1,1.82,.89,brass,'metal')
      g.orb(u,10.1,1.82,.89,brass,'metal')
    }
    g.box(0,22,1,45,2,1.47,green)
    for(let i=0;i<16;i++){
      const mid=(i+.5)*PI/16
      for(const s of [10,17,20]){
        g.box(s*Math.cos(mid),23+s*Math.sin(mid),.51,s*.191,.69,.73,s===17?green:brass,[0,0,mid-PI/2])
      }
      if(i%2)g.box(13.5*Math.cos(mid),23+13.5*Math.sin(mid),.6,2.63,2.63,.97,0xdea037,[0,0,mid-PI/4],'glow')
    }
    g.clock(0,25,1.34,7)
    g.enamel(0,36.94,1.56,29.1,4.13,'DEPARTURES')
  })
}

function garden(g:Builder,r:Roll){
  g.tag('garden',[0,19,0],[350,41,126])
  g.box(0,.77,0,350,1.53,126,0xb4a184,0,'joins')
  g.cyl(0,1.81,0,107,1.5,0x938570,0,'pavers')
  for(const [y,d,h] of [[3.1,68,2],[4.4,64,1.5],[6,59,3.7],[8.13,61,.88]])
    g.cyl(0,y,0,d,h,stone)
  g.cyl(0,8.64,0,56,.45,0x658987,0,M.polished)
  // Two tazzas in bronze, with clear spun filaments for the jets.
  for(const [y,d] of [[14,22],[26,12]]){
    g.cyl(0,y-1.3,0,d*.65,12,ink)
    g.cyl(0,y+4.74,0,d,.83,green)
    g.cyl(0,y+3.73,0,d*.85,2,oxid)
    g.cyl(0,y+5.66,0,d+1,1.26,brass,0,'metal')
    for(let i=0;i<8;i++){
      const a=i*PI/4
      const p=(t:number):V3=>[(d*.51+t*5.43)*Math.cos(a),y+6.34+8*t-18*t*t,(d*.51+t*5.43)*Math.sin(a)]
      for(let j=0;j<5;j++)g.rod(p(j/5),p(j/5+.2),.57,0xc1e3dd,'glass')
    }
  }
  g.cyl(0,34.3,0,1.61,6.1,green)
  g.orb(0,39,0,4,brass,'metal')
  for(const s of [-1,1]){
    g.box(s*111,2.05,0,104,1.2,91,0x718452,0,M.flock)
    for(const t of [-1,1]){
      for(let i=0;i<=8;i++){
        const x=s*(63+i*12)
        g.place('leaf',x,4.56,t*37,14,10,11,0x557038,0,M.hedge)
      }
      for(let j=0;j<14;j++){
        const x=s*r(67,136),z=t*r(14,30)
        g.place('leaf',x,3.71,z,r(4,10),r(3,7),r(4,11),[0xb86c4d,0xad4c38,0xefa038,0xd0ae76][j%4],r(),M.hedge)
      }
      const begin=14*s
      for(let i=0;i<42;i++){
        const x=begin+3.83*i*s
        g.box(x,5,t*60,.52,6,.61,ink)
        if(i%8===0)g.orb(x,8.26,t*60,1.33,brass)
      }
      g.box(s*92,7,t*60,158,.63,.7,ink)
      g.box(s*92,2.31,t*60,158,1.81,1.61,0xbc9e77)
      lamp(g,34*s,1.53,39*t,23)
      person(g,40*s,1.71,24*t,paints[t+2],t*.98,t===-1)
    }
    for(let i=0;i<3;i++){
      tree(g,r,s*(91+i*32),2.54,14+(i%2)*8,r(52,75))
      const u=s*(74+i*36)
      for(const t of [-1,1])g.box(u+9*t,3.67,-49,1.4,4.4,5,ink)
      for(const z of [-1,1])g.box(u,6,-49+z*1.17,23,.81,2,0x8a5238)
      g.box(u,8.36,-46.51,23,4,.94,0x895c39)
    }
  }
  for(const s of [-1,1])person(g,s*4,1.63,-47,paints[s+4],PI-.15,s===1)
}
function borough(g:Builder){
  const r=random(1886)
  g.box(1250,.48,2101,1490,1.23,66,0xb49676,0,'joins')
  g.box(337,0,1015,260,.94,917,0x7e8e58,0,M.flock)
  g.box(338,.74,1020,29,1.77,909,0xb1a580,0,'joins')
  g.box(1134,.57,432,1963,.75,41,0x837a6d,0,'pavers')
  g.box(1854,.83,1108,306,.88,43,0xa6987b,0,'joins')
  // An urban edge beyond the return line. Leave room for the two curves.
  for(const [x,n] of [[632,8],[985,9],[1361,10],[1770,9],[2158,11],[2412,2]]){
    g.at(x,0,79,0,()=>terrace(g,r,n,0))
    g.box(x,1.26,87,n*36.5,2.11,11,stone,0,'joins')
  }
  for(const [x,z,n,a] of [[262,842,7,1],[261,1206,8,1],[396,834,5,-1],[396,1244,4,-1],
    [55,783,6,1],[55,1133,8,1]]){
    // The houses face the paired return curves.
    const front=x===55?145:x
    g.at(front,0,z,x===55?-PI/2:a*PI/2,()=>terrace(g,r,n,0))
  }
  for(let j=0;j<26;j++){
    const z=609+j*32
    if(Math.abs(z-658)<50||Math.abs(z-1057)<56||Math.abs(z-1368)<47)continue
    tree(g,r,296+r(-12,10),1,z,r(43,89))
    if(j%2===1)tree(g,r,384,1,z,r(40,61))
  }
  for(let j=0;j<8;j++)lamp(g,352,1.77,718+j*95,21)
  for(const x of [633,2014,2390]){
    const z=x===633?2085:2142
    g.box(x,.45,z,148,1.1,76,0x748253,0,M.flock)
    for(let i=-1;i<=1;i++)tree(g,r,x+i*34,1.4,z,49+r(-16,21))
  }
  for(const [x,z,n,a] of [[1825,1860,5,0],[1903,2140,4,PI],[2249,2140,4,PI],[2326,1815,5,0],[592,1918,3,0]]){
    g.at(x,0,z,a,()=>terrace(g,r,n,1))
  }
  g.at(1239,0,2132,0,()=>garden(g,r))
}
