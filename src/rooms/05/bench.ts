import * as T from 'three'
import {PI,rng} from '../../core/geometry.ts'
import type {Stage} from '../../render/stage.ts'
import type {Layout} from '../../core/types.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {Builder,ink,brass,tree,stone,random} from './builder.ts'
import {width,depth,radius} from './tracks.ts'

function poster(id:number){
  return {art:(c:CanvasRenderingContext2D,w:number,h:number)=>{
    c.fillStyle='#e9d5ae';c.fillRect(0,0,w,h)
    c.translate(.054*w,.039*h);w*=.892;h*=.922
    const sky=c.createLinearGradient(0,0,0,h*.71)
    sky.addColorStop(0,['#174141','#9a4530','#284566'][id]);sky.addColorStop(1,'#f9c987')
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    c.fillStyle='#ffe6ac';c.beginPath();c.arc(w*.68,h*.36,w*.21,0,2*PI);c.fill()
    c.fillStyle='#173239';c.fillRect(0,h*.586,w,h*.414)
    for(let i=0;i<28;i++){
      const x=i*w/28,y=(.571-.095*Math.abs(Math.sin(i*3.436)))*h
      c.fillRect(x,y,w/27,h*.13)
      c.fillRect(x+w*.016,y-.029*h,w*.009,h*.1)
    }
    if(id===1){
      const x=w*.5,y=h*.35,r=w*.37
      c.strokeStyle='#173239';c.lineWidth=.011*w
      c.beginPath();c.arc(x,y,r,0,PI*2);c.stroke()
      for(let i=0;i<32;i++){
        const a=i*PI/16,u=x+r*Math.cos(a),v=y+r*Math.sin(a)
        c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
        c.fillRect(u-.018*w,v,.036*w,.02*h)
      }
    }else if(id===2){
      c.beginPath();c.arc(w*.49,h*.41,.336*w,PI,0);c.fill()
      c.fillRect(w*.154,h*.407,w*.672,h*.21)
      c.fillRect(w*.48,h*.111,w*.024,h*.23)
      for(let j=0;j<9;j++){
        c.fillStyle='#ffc26c';c.fillRect(w*(.18+j*.073),.443*h,w*.032,h*.091)
      }
    }else{
      c.fillRect(w*.271,h*.283,w*.196,h*.331)
      c.beginPath();c.moveTo(w*.25,h*.281);c.lineTo(w*.36,h*.065);c.lineTo(w*.5,h*.281);c.fill()
      c.fillStyle='#ffecc7';c.beginPath();c.arc(w*.37,h*.344,w*.073,0,2*PI);c.fill()
      c.strokeStyle='#173239';c.lineWidth=.015*w;c.beginPath();c.moveTo(w*.37,h*.306);c.lineTo(w*.37,h*.344);c.lineTo(w*.405,h*.322);c.stroke()
    }
    c.fillStyle='#e9c688';c.fillRect(0,h*.641,w,h*.009)
    c.textAlign='center';c.fillStyle='#fbecc4'
    c.font='bold '+h*.094+'px Georgia';c.fillText(['LONDON','THE WHEEL','TIDEMERE'][id],w*.5,h*.794,w*.93)
    c.font='bold '+h*.044+'px Georgia';c.fillText('B E L L C O U R T',w*.5,h*.894,w*.91)
    c.font=h*.037+'px Georgia';c.fillText('★   1905   ★',w*.5,h*.962)
  }}
}
export function bench(stage:Stage,g:Shop,room:Layout){
  const oak=0x7d5037
  const [W,H,D]=room.room,floor=-room.table[1],half=width/2,deep=depth/2
  const shell=g.catalog.add('shell',[0,floor,0],room.room,W*D/1e6)
  const rngWood=rng(1918)
  const planks=new T.Group(),floorShop=new Shop(g.catalog,g.materials,planks,0,shell)
  for(let j=0;j<Math.ceil(D/178);j++)for(let k=-4;k<=4;k++){
    const x=k*1130+(j%3)*361,a=Math.max(-W/2,x-564.3),b=Math.min(W/2,x+564.3)
    const z=j*178,d=Math.min(D-z,177.2)
    if(b>a)floorShop.box((a+b)/2,floor-11,z+d/2-D/2,b-a,21.6,d,tint(0xa27149,rngWood(.82,1.12)),M.parquet)
  }
  floorShop.finish();stage.roomSet.add(planks)
  for(let j=0;j<4;j++){
    const a=j*PI/2,len=j%2?D:W,span=(j%2?W:D)/2
    const wall=new T.Group()
    wall.position.set(Math.sin(a)*span,0,-Math.cos(a)*span);wall.rotation.y=-a
    stage.wall(wall,new T.Plane(new T.Vector3(Math.sin(a),0,-Math.cos(a)),110-span))
    const c=new Shop(g.catalog,g.materials,wall,0,shell)
    c.box(0,H/2+floor,-11,len+14,H,22,0xe4dbcb,M.plaster)
    c.box(0,floor+62,11,len,124,21,0x694531,M.veneer)
    c.box(0,1836,13,len,54,34,oak,M.veneer)
    const panels=Math.ceil(len/416),size=len/panels
    c.box(0,-389,6,len,912,19,0x54301f,M.veneer)
    for(let i=0;i<panels;i++){
      const x=-len/2+(i+.5)*size
      c.box(x,-389,14,size-24,913,25,0x774b35,M.veneer)
      c.box(x,-343,27,size-98,671,4.83,0x71462e,M.veneer)
      for(const s of [-1,1]){
        c.box(x+s*(size*.5-46),-343,31,11,694,13,oak,M.veneer)
        c.box(x,-343+s*344,31,size-88,11,13,oak,M.veneer)
      }
    }
    for(const y of [71,1678])c.box(0,y,15,len,43,36,oak,M.veneer)
    if(j===2){
      const x=-room.door.x,w=room.door.width
      c.box(x,152,43,w+116,2204,40,0x774c31,M.veneer)
      c.box(x,130,61,w,2060,30,0xc2a579,M.veneer)
      c.cyl(x-w*.42,106,121,35,104,0xa58c5a,M.zinc,[PI/2,0,0])
      c.box(x-w*.42+52,106,165,145,28,30,0xad8f5a,M.zinc)
    }else{
      const step=j?944:1736
      for(let k=-1;k<=1;k++){
        const name=['London','The Wheel','Tidemere'][k+1]
        c.box(k*step,937,26,668,951,47,0x453328,M.veneer)
        c.box(k*step,937,53,614,896,11,brass,M.zinc)
        c.sign(k*step,937,65,582,860,'1905 '+name,poster(k+1))
      }
    }
    c.finish()
  }
  const ceiling=new T.Group(),roof=new Shop(g.catalog,g.materials,ceiling,0,shell)
  roof.box(0,H+floor,0,W,40,D,0xeae4d7,M.plaster)
  for(let k=-2;k<=2;k++){
    roof.box(k*1060,1930,0,406,69,1841,0x354141,M.casework)
    roof.box(k*1060,1888,0,374,16,1806,0xfff6dd,M.softbox)
  }
  roof.finish();stage.wall(ceiling,new T.Plane(new T.Vector3(0,1,0),-1780))
  const interior=new T.Group(),vista=new T.Group()
  interior.add(...[...stage.roomSet.children])
  const sky=new Shop(g.catalog,{...g.materials,solid:stage.backdrop},vista,0,shell)
  sky.box(0,0,0,6850,5220,4760,0xffffff,M.london)
  sky.finish()
  vista.visible=false
  stage.roomSet.add(interior,vista)
  stage.panorama=inside=>{
    const eye=stage.camera.position
    const on=inside&&Math.abs(eye.x)<3225&&Math.abs(eye.z)<2140&&eye.y<670
    if(vista.visible===on)return
    interior.visible=!on;vista.visible=on
    stage.still.clear();stage.pausedFrame.invalidate()
  }

  const stock=g.catalog.add('timber',[0,-189,0],[width,154,depth],
    (width*depth+2*(width+depth)*148+5*depth*109+3*width*113+10*4*97*686)/1e6)
  g.use(stock,()=>{
    g.box(0,-96,0,width,19,depth,0x684c38,M.veneer)
    for(const x of [-2140,-1070,0,1070,2140]){
      g.box(x,-158,0,54,107,depth,oak,M.veneer)
      for(const k of [-1,1]){
        g.box(x,-554,k*819,97,686,97,oak,M.veneer)
        g.box(x,-896,k*819,106,28,106,0x343638,M.satin)
        g.box(x,-235,k*819,113,61,113,0x533321,M.veneer)
        g.box(x,-742,k*819,104,24,104,0x57392b,M.veneer)
      }
    }
    for(const z of [-858,0,858])g.box(0,-162,z,width,113,58,oak,M.veneer)
    for(const s of [-1,1]){
      g.box(0,-153,s*(deep+5),width+18,148,12,ink,M.fascia)
      g.box(s*(half+5),-153,0,12,148,depth,ink,M.fascia)
      g.box(0,-708,s*812,4312,79,48,oak,M.veneer)
      for(const y of [-91,-209]){
        g.box(0,y,s*(deep+11),width+24,4.2,2.6,brass,M.steel)
        g.box(s*(half+11),y,0,2.6,4.2,depth+20,brass,M.steel)
      }
    }
    g.sign(0,-149,deep+12.3,616,73,'B E L L C O U R T    ✦    1 9 0 5',{font:'Georgia',ink:'#f6d999',bg:'#19352f',border:'#cca65e',size:54})
  })
}

export function landscape(g:Builder){
  const grass=0x69784b
  const base=g.tag('base',[2500,-11,1100],[width,23,depth])
  const segment=(left:number,right:number,a:number,b:number,c:number)=>{
    const x=(left+right)*.5,z=(a+b)*.5,w=right-left,d=b-a
    g.box(x,-11.6,z,w,23.2,d,c,0,c===grass?M.flock:M.soil)
  }
  segment(0,2510,0,2200,0x928e72)
  segment(3170,5000,0,1720,grass)
  segment(3170,3519,1720,2200,grass)
  segment(4481,5000,1720,2200,grass)
  g.shop.use(base,()=>estate(g))
  g.tag('quays',[2510,0,1100],[14,18,2200])
  for(const x of [2507,3173])g.box(x,-7,1100,6,17,2200,stone,0,M.ashlar)
  for(const x of [3516,4484])g.box(x,-7,1960,6,17,480,stone,0,M.ashlar)
  const r=random(499)
  for(let i=0;i<115;i++){
    const x=r(480,4510)
    if(x>2430&&x<3240||x>3500)continue
    tree(g,r,x,0,r(267,351),r(56,131))
  }
  for(const s of [-1,1])for(let i=0;i<119;i++){
    const z=r(480,2160),x=2500+s*r(z<1220?2080:1840,2270)
    const reach=Math.hypot(Math.max(0,Math.abs(x-2500)-1975),Math.max(0,605-z,z-1190))
    if(Math.abs(reach-radius)<127)continue
    if(x<454&&z>1650||x>4552&&z<1950){
      const h=r(46,125)
      if(x<4500||z<1848||x>4654)tree(g,r,x,0,z,h)
    }
  }
}

// A footpath winds from the east bank into the park. Keep high crowns
// away from the 450 mm curve and keep the boathouse opening unobstructed.
function estate(g:Builder){
  const r=random(1917)
  const path=(z:number)=>4625+45*Math.sin((z-1996)*.013)
  for(let j=0;j<32;j++){
    const z=2196-j*16
    const x=path(z),u=path(z-16)
    g.shop.face([[x-11.5,.78,z],[x+11.5,.78,z],[u+11.5,.78,z-16],[u-11.5,.78,z-16]],0xbbaa81,M.soil)
    if(j%4===0){
      g.box(x+18,2.97,z,3,6,3,0x9b8654,0,M.wood)
      if(j<30)g.rod([x+18,5,z],[path(z-64)+18,5,z-64],1.13,0x8c7349,M.wood)
    }
  }
  // Modest rolling ground near the two corners, with low hedges in front
  // of the boat club. Keep tree crowns between the edge and outer loop.
  for(const [x,z,w,d,h] of [[4844,1970,241,287,93],[4745,1762,163,165,47],[4874,117,146,142,49],[3350,380,170,122,52]]){
    g.place('dome',x,-1.22,z,w,2*h,d,0x788944,0,M.flock)
    for(let j=0;j<13;j++){
      const a=j*2.4,t=r(0,.86)
      tree(g,r,x+w*.5*t*Math.cos(a),h*Math.sqrt(1-t*t)-5,z+d*.5*t*Math.sin(a),r(46,z<200?77:102))
    }
    for(let j=0;j<22;j++)g.place('leaf',x+.49*w*Math.sin(j),6,z+.49*d*Math.cos(j),28,r(14,38),26,0x5b7436,r(0,6),M.hedge)
  }
  for(let j=0;j<98;j++){
    const x=r(3246,4530)
    tree(g,r,x,0,j%2?r(40,57):r(242,303),r(54,j%2?78:107))
  }
  for(let j=0;j<21;j++){
    if(j<9)tree(g,r,r(4904,4952),0,r(234,284),r(40,63))
    tree(g,r,r(4757,4936),0,r(1672,1820),r(45,91))
  }
  for(let j=0;j<14;j++){
    const z=r(2010,2155)
    tree(g,r,path(z)+r(53,109),0,z,r(57,111))
  }
  for(let j=0;j<11;j++)tree(g,r,3418+r(-94,44),0,r(2030,2140),r(38,86))
}
