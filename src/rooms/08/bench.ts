import * as T from 'three'
import {rng,PI,type V3} from '../../core/geometry.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {M,Shop,cast,tint} from '../../render/workshop.ts'
import {controllerBank} from '../01/power.ts'
import {room} from './room.ts'
import {width,depth,feeders,controllers} from './tracks.ts'

const oak=0x865036,iron=0x394342,brass=0xb48845,ink=0x164b48,base=-26.86
const sides=[-1,1]
cast('mk-sky',new T.CylinderGeometry(.5,.5,1,160))
function window(g:Shop,x:number){
  g.box(x,786,46,1240,1550,84,oak,M.veneer)
  g.box(x,784,94,1134,1446,26,0xffeac6,M.softbox)
  for(const k of sides){
    const cx=x+k*280
    for(let i=0;i<21;i++)g.box(cx,101+i*68,138,517,60,31,ink,M.casework,[-.48,0,0])
    g.box(cx,84,128,542,62,78,ink,M.casework)
    for(const j of sides)g.box(cx+j*270,794,135,36,1480,79,ink,M.casework)
    g.box(cx-k*226,662,189,19,125,23,brass,M.steel)
  }
  for(const y of [14,1540])g.box(x,y,122,1340,57,225,oak,M.veneer)
}
function print(g:Shop,x:number,y:number,number:number){
  const titles=['แม่กลอง','ตลาดร่มหุบ','มหาชัย']
  g.box(x,y,87,742,1012,39,oak,M.veneer)
  g.box(x,y,113,688,966,21,0xf5e7ca,M.plaster)
  g.sign(x,y,124,598,873,titles[number],{size:400,art:(c,w,h)=>{
    c.scale(w/600,h/876)
    const dark=['#13524e','#743238','#22425a'][number]
    const sky=c.createLinearGradient(0,0,0,660)
    sky.addColorStop(0,['#308a8e','#c94632','#3379a0'][number]);sky.addColorStop(1,'#f3cf89')
    c.fillStyle=sky;c.fillRect(0,0,600,876)
    c.fillStyle='#fbd891';c.beginPath();c.arc(423,319,157,0,PI*2);c.fill()
    c.fillStyle=dark;c.fillRect(0,668,600,218)
    c.textAlign='center';c.fillStyle='#fff2cc'
    c.font='bold 76px sans-serif';c.fillText(titles[number],300,105,560)
    c.font='bold 47px Georgia';c.fillText(['MAE KLONG','ROM HUB','MAHA CHAI'][number],300,762,536)
    c.font='30px Georgia';c.fillText('R A I L W A Y    •    0 8',300,830)
    for(const side of [-1,1]){
      c.save();c.translate(300,520);c.scale(side,1);c.fillStyle=dark
      c.beginPath();c.moveTo(0,9);c.lineTo(300,-156);c.lineTo(301,153);c.lineTo(0,151);c.fill()
      for(let j=0;j<5;j++){c.fillStyle=j%2?dark:'#fff2cc';c.fillRect(160+j*26,-111-j*3,25,48)}
      c.fillStyle=dark
      c.beginPath();c.moveTo(198,2);c.quadraticCurveTo(194,-191,251,-294);c.quadraticCurveTo(212,-132,218,-9);c.fill()
      c.translate(251,-294)
      for(let j=0;j<9;j++){c.rotate(.697);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(100,-17,125,44);c.quadraticCurveTo(97,20,0,0);c.fill()}
      c.restore()
    }
    c.fillStyle='#b82d2a';c.beginPath();c.roundRect(151,332,298,300,47);c.fill()
    c.fillStyle='#f2ac45';c.fillRect(151,514,298,91)
    c.fillStyle=dark;c.fillRect(151,489,298,17)
    for(let i=0;i<3;i++){
      c.fillStyle='#222b35';c.fillRect(166+i*93,393,81,83)
      c.fillStyle='#fce3ac';c.fillRect(172+i*93,401,70,43)
    }
    c.fillStyle='#fff1ce';for(const j of sides){c.beginPath();c.arc(300+j*17,360,13,0,PI*2);c.fill()}
    c.fillStyle=dark;c.fillRect(241,574,118,64)
    c.fillStyle='#fff1ce';c.font='bold 27px monospace';c.fillText(['1227','1212','MC 12'][number],390,557)
  }})
}
export function bench(stage:Stage,g:Shop,updates:Update[]){
  const [w,,d]=room.room,floor=-room.table[1],rnd=rng(360)
  const enclosure=g.catalog.add('shell',[0,floor,0],room.room,w*d/1e6)
  const lodge=new T.Group(),dome=new T.Group(),glow={...g.materials,solid:stage.backdrop}
  const floorShop=new Shop(g.catalog,g.materials,lodge,0,enclosure)
  for(let i=0;i<25;i++)floorShop.box(0,floor-12,-d/2+80+i*160,w,24,159.1,tint(oak,rnd(.85,1.12)),M.parquet)
  floorShop.finish()
  for(let i=0;i<4;i++){
    const angle=i*PI/2,l=i%2?d:w,r=(i%2?w:d)/2
    const wall=new T.Group(),s=new Shop(g.catalog,g.materials,wall,0,enclosure)
    wall.position.set(Math.sin(angle)*r,0,-Math.cos(angle)*r);wall.rotation.y=-angle
    stage.wall(wall,new T.Plane(new T.Vector3(Math.sin(angle),0,-Math.cos(angle)),90-r))
    s.box(0,610,-26,l,3100,52,0xe5d7b8,M.plaster)
    for(const h of [floor+47,-186,-126,2077])s.box(0,h,24,l,81,57,oak,M.veneer)
    for(let j=0;j<Math.round(l/130);j++)s.box(-l/2+65+130*j,-546,12,128,669,28,tint(oak,rnd(.81,1.149)),M.veneer)
    for(const k of [-1,0,1])s.box(k*(l*.5-45),610,16,104,3100,87,oak,M.veneer)
    if(!i){
      for(const k of sides)window(s,k*2261)
      for(let j=0;j<3;j++)print(s,(j-1)*970,882,j)
    }else if(i===2){
      const x=-room.door.x
      s.box(x,72,56,1000,2076,76,0x472e21,M.veneer)
      s.box(x,72,99,room.door.width,2040,66,ink,M.casework)
      for(const k of sides)for(let j=0;j<3;j++)s.box(x+k*211,-571+642*j,147,355,536,29,0x23504c,M.casework)
      s.oval(x+384,48,187,69,74,118,brass,M.steel)
      window(s,-1570)
    }else for(const k of sides)window(s,k*981)
    s.finish()
  }
  const ceiling=new T.Group(),f=new Shop(g.catalog,g.materials,ceiling,0,enclosure)
  stage.wall(ceiling,new T.Plane(new T.Vector3(0,1,0),-1758))
  f.box(0,2179,0,w,36,d,0xd7b28c,M.parquet)
  for(let j=-2;j<=2;j++){
    f.box(j*1390,2076,0,128,149,d,oak,M.veneer)
    for(const k of sides){
      const x=j*1390,z=k*711
      f.cyl(x,1862,z,8,431,iron,M.zinc)
      f.shape('cone',x,1639,z,395,177,395,ink,M.satin)
      f.cyl(x,1555,z,402,18,brass,M.steel)
      f.cyl(x,1542,z,354,16,0xffda9f,M.softbox)
      f.oval(x,1519,z,119,123,119,0xffca73,M.lamp)
    }
  }
  f.finish();lodge.add(...stage.roomSet.children.slice())
  const sky=new Shop(g.catalog,glow,dome,0,enclosure)
  sky.shape('mk-sky',0,0,0,8500,8520,8500,0xffffff,M.deltaSky)
  sky.finish();dome.visible=false;stage.roomSet.add(lodge,dome)
  stage.panorama=inside=>{
    const p=stage.camera.position
    const show=inside&&p.y<804&&Math.abs(p.x)<3050&&Math.abs(p.z)<1810
    if(dome.visible===show)return
    dome.visible=show;lodge.visible=!show
    stage.backdropChanged()
  }
  const plank=g.catalog.add('timber',[0,base-11,0],[width,165,depth],
    (width*depth+2*(width+depth)*180+5*depth*94+10*4*91*791+414*256)/1e6)
  g.use(plank,()=>{
    g.box(0,base-9,0,width,18,depth,oak,M.veneer)
    for(const x of [-2100,-1100,0,1140,2100]){
      g.box(x,base-65,0,81,94,depth,oak,M.veneer)
      for(const k of sides){
        g.box(x,-523,760*k,91,791,91,oak,M.veneer)
        g.box(x,-918,760*k,116,46,116,ink,M.casework)
        g.box(x,-133,760*k,99,61,99,brass,M.steel)
      }
    }
    for(const k of sides)for(const q of [0,1]){
      const l=q?depth:width
      g.at(q?[k*(width/2+4),0,0]:[0,0,k*(depth/2+4)],q?PI/2:0,()=>{
        g.box(0,base-89,0,l+16,172,10,ink,M.casework)
        for(const h of [base-6,base-172])g.box(0,h,0,l+18,8,13,brass,M.steel)
        for(let i=-4;i<=4;i++)g.cyl(l*.11*i,base-151,0,8,12,brass,M.steel,[PI/2,0,0])
      })
    }
    g.box(773,-118,955,891,97,19,brass,M.satin)
    g.sign(773,-118,965,871,84,'08   •   แม่กลอง     M A E   K L O N G',{bg:'#143e38',ink:'#fbdda4',font:'Georgia'})
    g.box(-585,-341,984,446,17,278,oak,M.veneer)
    for(const x of [-789,-381])g.box(x,-251,869,42,168,55,ink,M.casework)
  })
  controllerBank(g,stage,updates,controllers,-332,1034,'แม่กลอง',{tagged:true})
  for(const [i,x] of controllers.entries()){
    g.kit('mk-bus',[x,-289,880],[52,15,24],()=>{
      g.box(0,0,0,52,14,24,0x2a373e,M.satin)
      for(const j of [-1.5,-.5,.5,1.5])for(const k of sides){
        g.box(j*7,6.8,k*5.7,6.3,1.9,9.5,k<0?0xb13620:0x245688,M.satin)
        g.cyl(j*7,8.3,k*5.7,3.6,1.58,brass,M.steel)
        g.box(j*7,9.12,k*5.7,2.85,.11,.58,0x50331e,M.dark,j*.57)
      }
      // The short input pair is part of the terminal block kit. Its two
      // insulated leads run to the rear of the matching power pack.
      for(const k of sides){
        const c=k<0?0xbb371c:0x215a99
        const tail:V3[]=[[-20,0,5*k],[-32,0,5*k],[-39,-3,17+k*4],[-39,-12,42+k*3],
          [-31,-14,63+k*3],[-27+k*2,-15,75],[-27+k*2,-15,93]]
        for(let j=1;j<tail.length;j++)g.tube(tail[j-1],tail[j],2.5,c,M.satin)
      }
      g.box(-27,-15,89,12,9,10,0x182630,M.satin)
      g.box(0,7,0,1,1,23,0xe3e3de,M.paint)
    },0,1,undefined,'Bus-'+(i?'B':'A'))
  }
  for(const {id,route,anchor,length,p} of feeders){
    const part=g.catalog.add('mk-feed',anchor,[8,6,13],length*.0011,p.a,undefined,id)
    g.use(part,()=>{
      for(const k of sides){
        const cable=route.map(([x,y,z]):V3=>[x+k*1.37,y,z+k*1.1])
        cable[cable.length-1]=[p.x-k*4.775*Math.sin(p.a),p.y-2,p.z+k*4.775*Math.cos(p.a)]
        for(let j=1;j<cable.length;j++)g.tube(cable[j-1],cable[j],1.58,k<0?0xc34629:0x3874a9,M.satin)
      }
    })
  }
}
