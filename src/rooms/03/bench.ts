import * as T from 'three'
import {PI,type V3,rng,pos} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Layout} from '../../core/types.ts'
import {wiring,joints,tray} from './wiring.ts'
import {width,depth} from './tracks.ts'
const green=0x23483e,wood=0x815038,brass=0xb28a47
export function bench(stage:Stage,g:Shop,room:Layout){
  const [W,H,D]=room.room,floor=-room.table[1],half=width/2,deep=depth/2
  const shell=g.catalog.add('shell',[0,floor,0],room.room,W*D/1e6)
  const backlit={...g.materials,solid:stage.backdrop}
  const rand=rng(1928)
  const roomParts=new T.Group(),floorShop=new Shop(g.catalog,g.materials,roomParts,0,shell)
  // Trim the staggered floorboards to the walls. Their cut ends become
  // visible when pulling the camera right out of the room.
  const boards=Math.ceil(D/184)
  for(let j=0;j<boards;j++)for(let k=-3;k<=3;k++){
    const x=k*1050+(j%2)*479,a=Math.max(-W/2,x-524.5),b=Math.min(W/2,x+524.5)
    const z=j*184,length=Math.min(D-z,183)
    if(b>a)floorShop.box((a+b)/2,floor-11,z+length/2-D/2,b-a,21.6,length,tint(0x986641,rand(.83,1.08)),M.parquet)
  }
  floorShop.finish();stage.roomSet.add(roomParts)
  // Each wall disappears when the camera passes through it from within.
  for(let j=0;j<4;j++){
    const a=j*PI/2,len=j%2?D:W,span=(j%2?W:D)/2
    const wall=new T.Group()
    wall.position.set(Math.sin(a)*span,0,-Math.cos(a)*span);wall.rotation.y=-a
    stage.wall(wall,new T.Plane(new T.Vector3(Math.sin(a),0,-Math.cos(a)),111-span))
    const c=new Shop(g.catalog,g.materials,wall,0,shell)
    c.box(0,H/2+floor,-11,len+14,H,22,0xe6e0cd,M.emulsion)
    c.box(0,floor+60,11,len,120,21,0x68462e,M.veneer)
    c.box(0,11,13,len,64,33,wood,M.veneer)
    c.box(0,1854,14,len,73,33,0x6e4833,M.veneer)
    if(j===0){
      const item=g.catalog.add('horizon',[0,877,-span+28],[W,1710,26],1)
      c.use(item,()=>{
        c.box(0,872,20,W-45,1704,26,wood,M.veneer)
      })
      const panel=new Shop(g.catalog,backlit,wall,0,item)
      panel.face([[-W/2+43,82,35],[W/2-43,82,35],[W/2-43,1662,35],[-W/2+43,1662,35]],0xffffff,M.horizon)
      panel.finish()
      for(const k of [-1,1])c.box(k*(W/2-35),870,28,47,1710,54,0x6f4126,M.casework)
    }else if(j===1){
      for(let i=-1;i<=1;i++){
        c.box(i*765,771,26,713,1276,38,0x6a482c,M.casework)
        c.box(i*765,771,56,656,1229,21,0xe4d9bf,M.ricePaper)
        for(let k=-3;k<=3;k++)c.box(i*765,771+143*k,83,697,12,26,wood,M.wood)
        for(let k=-1;k<=1;k++)c.box(i*765+k*188,771,85,11,1245,28,wood,M.wood)
      }
    }else{
      for(const x of [-991,0,991]){
        c.box(x,707,32,817,880,54,0x4b3729,M.casework)
        c.box(x,707,61,765,829,12,0xe5d5af,M.paper)
        const label=x===0?'阿 里 山':x>0?'嘉 義 驛':'神 木'
        c.sign(x,702,69,700,757,label,{size:320,art:(ctx,w,h)=>{
          ctx.fillStyle=x<0?'#39675a':x===0?'#395570':'#85382d'
          ctx.fillRect(0,0,w,h);ctx.fillStyle='#f4d5a0';ctx.beginPath()
          ctx.arc(w*.52,h*.37,h*.206,0,PI*2);ctx.fill()
          for(let i=0;i<4;i++){
            ctx.fillStyle=['#b9814a','#485644','#214539','#142f2a'][i]
            ctx.beginPath();ctx.moveTo(0,h)
            for(let n=0;n<=85;n++)ctx.lineTo(n*w/85,h*(.45+i*.077+.096*Math.sin(n*.049+i*2)+rand(-.024,.024)))
            ctx.lineTo(w,h);ctx.fill()
          }
          ctx.fillStyle='#fff4d9';ctx.textAlign='center';ctx.font='bold '+h*.107+'px serif';ctx.fillText(label,w/2,h*.814)
          ctx.font=h*.037+'px Georgia';ctx.fillText('FORMOSA     ·     1912',w/2,h*.914)
        }})
      }
    }
    c.finish()
  }
  const lid=new T.Group(),roof=new Shop(g.catalog,g.materials,lid,0,shell)
  roof.box(0,H+floor,0,W,40,D,0xe6e2d4,M.emulsion)
  for(let k=-2;k<=2;k++){
    roof.box(k*972,1780,0,482,83,2062,0x515448,M.casework)
    roof.box(k*972,1736,0,441,14,2023,0xfff7de,M.softbox)
  }
  roof.finish();stage.wall(lid,new T.Plane(new T.Vector3(0,1,0),-1660))
  g.kit('timber',[0,0,0],[width,-floor,depth],()=>{
    g.box(0,-99,0,width,42,depth,0x573523,M.veneer)
    for(const s of [-1,1]){
      g.box(0,-161,s*deep,width+29,174,22,green,M.fascia)
      g.box(s*half,-161,0,24,174,depth,green,M.fascia)
      for(const y of [-80,-233]){
        g.box(0,y,s*(deep+12),width+29,5,6,brass,M.zinc)
        g.box(s*(half+13),y,0,5,6,depth,brass,M.zinc)
      }
      for(const x of [-1490,0,1490]){
        g.box(x,-490,s*676,182,740,254,0x684731,M.veneer)
        g.box(x,floor+24,s*676,216,48,285,0x46342b,M.casework)
        g.box(x,-306,s*676,207,324,272,0x704a35,M.veneer)
      }
      g.box(0,-617,s*657,width-945,94,87,wood,M.veneer)
    }
    for(let i=-3;i<=3;i++)g.box(i*530,-175,0,54,118,1978,wood,M.veneer)
    g.box(0,-153,1015,835,112,14,brass,M.copper)
    g.sign(0,-153,1022.8,818,101,'03　阿 里 山 林 業 鐵 路　ALISHAN  ▪  762 mm',{bg:'#153c35',ink:'#ffe1a5',size:87})
  },0,14.9)
  controls(g)
  // On board or on foot the painted mountain panel continues behind
  // the visitor. A single shell replaces the room, preserving all scenery,
  // raised track, rolling stock and the full physical model underneath.
  const interior=new T.Group(),vista=new T.Group()
  interior.add(...[...stage.roomSet.children])
  const sky=new Shop(g.catalog,backlit,vista,0,shell)
  sky.box(0,0,0,6411,6370,6411,0xffffff,M.panorama)
  sky.finish()
  vista.visible=false
  stage.roomSet.add(interior,vista)
  stage.panorama=(inside:boolean)=>{
    if(vista.visible===inside)return
    interior.visible=!inside;vista.visible=inside
    stage.still.clear()
    stage.pausedFrame.invalidate()
  }
}
function controls(g:Shop){
  g.kit('board',[865,-342,950],[540,169,192],()=>{
    g.box(0,0,0,535,138,174,0x784d35,M.veneer)
    g.box(23,0,88,481,116,8,0x193b32,M.casework)
    g.sign(-32,3,93,208,97,'林 鐵　分 道',{ink:'#fff1cd',bg:'#173d37',size:54})
    for(let i=0;i<4;i++){
      g.cyl(101+39*i,12,94,14,6,0xc29943,M.steel,[PI/2,0,0])
      g.cyl(101+39*i,12,98,8,3,0x83ba4a,M.glow,[PI/2,0,0])
      g.sign(101+39*i,-17,93,22,17,'Z'+(i+1),{ink:'#ffe4b2',bg:'#173d37'})
    }
    g.kit('22-018BK',[-174,0,91],[130,95,72],()=>{
      g.box(0,0,0,120,105,44,0x2f2e2c,M.satin)
      g.cyl(0,-6,30,65,25,0x232727,M.satin,[PI/2,0,0])
      g.box(0,13,44,2.82,19.8,1.8,0xe1d7b2)
      g.sign(0,37,23,89,13,'KATO   SX',{bg:'#142923',ink:'#faf7d3'})
    })
    g.kit('22-082',[0,-68,-203],[83,40,143],()=>g.box(0,0,0,83,40,143,0x282827,M.satin))
  })
  for(const [id,{anchor,length}] of wiring){
    const root=g.catalog.add('250-01-25',anchor,[25,18,32],length*.001,0,undefined,id)
    g.use(root,()=>{for(const d of [-1,1]){
      const a:V3=[anchor[0]+d*2,anchor[1],anchor[2]]
      g.tube(tray,a,2.3,d===1?0xbc4428:0x28282b)
      // Above the deck the cable runs inside the terrain to the joiner.
      g.tube(a,[a[0],-92,a[2]],2.3,d===1?0xbc4428:0x28282b)
    }})
  }
  for(const {pose:p,key,feed} of joints){
    g.kit(feed?'2539':'2535',pos(p),[8,2,12],()=>{
      for(const d of [-1,1]){
        g.box(0,-1.4,d*4.91,7,1.1,.79,0xb69c72,M.steel)
        if(feed)g.cyl(0,-4.37,d*4.91,.77,5.81,d===1?0xaa321b:0x28282b,M.cable)
      }
    },p.a,feed?1:2,undefined,key)
  }
}
