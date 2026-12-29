import * as T from 'three'
import {PI,rng} from '../../core/geometry.ts'
import type {Stage} from '../../render/stage.ts'
import type {Layout} from '../../core/types.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {width,depth} from './tracks.ts'
import {gallery} from './gallery.ts'
import {cables} from './wiring.ts'
import {muralMode,backdropMode,type sea} from './ocean.ts'

const blue=0x193c45,oak=0x9a623b,metal=0xc99a56
const salt=0xf0e8d4
function print(name:string){
  return {art:(ctx:CanvasRenderingContext2D,w:number,h:number)=>{
    ctx.fillStyle='#f8f0d7';ctx.fillRect(0,0,w,h)
    ctx.translate(.054*w,.042*h);w*=.892;h*=.912
    const sky=ctx.createLinearGradient(0,0,0,h*.63)
    const light=name==='SYLT'
    sky.addColorStop(0,light?'#315b7a':'#c96746');sky.addColorStop(1,light?'#a7c8cc':'#f9d397')
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h*.67)
    ctx.fillStyle='#ffe4ab';ctx.beginPath();ctx.arc(w*.7,h*.32,w*.166,0,PI*2);ctx.fill()
    for(let i=0;i<3;i++){
      ctx.fillStyle=['#658684','#2b6568','#174447'][i]
      ctx.beginPath();ctx.moveTo(0,h*.78)
      for(let j=0;j<=80;j++)ctx.lineTo(j*w/80,h*(.564+.046*i+Math.cos(j*.057+i)*.061))
      ctx.lineTo(w,h*.78);ctx.fill()
    }
    ctx.fillStyle='#fff6d8'
    if(light){
      ctx.beginPath();ctx.moveTo(w*.216,h*.604);ctx.lineTo(w*.25,h*.236);ctx.lineTo(w*.31,h*.236);ctx.lineTo(w*.362,h*.604);ctx.fill()
      ctx.fillStyle='#bd4133';ctx.fillRect(w*.238,h*.338,w*.088,h*.112)
      ctx.fillRect(w*.228,h*.21,w*.105,h*.024)
      ctx.fillStyle='#193f49';ctx.fillRect(w*.249,h*.176,w*.061,h*.04)
    }else{
      ctx.translate(.1*w,h*.064)
      ctx.fillRect(w*.024,h*.5,w*.68,h*.044);ctx.fillRect(w*.04,h*.256,w*.008,h*.264)
      for(const x of [.06,.37,.51,.65]){
        ctx.fillStyle=x===.06?'#b2372c':'#fff1d4';ctx.fillRect(w*x,h*.444,w*(x===.06?.29:.13),h*.057)
        ctx.fillStyle='#274044';ctx.fillRect(w*(x+.012),h*.454,w*.076,h*.023)
      }
      ctx.translate(-.1*w,-h*.064)
    }
    ctx.fillStyle='#163f49';ctx.fillRect(0,h*.752,w,h*.253)
    ctx.textAlign='center';ctx.fillStyle='#ffeec4'
    ctx.font='bold '+h*.118+'px Georgia';ctx.fillText(name,w*.5,h*.879,w*.92)
    ctx.font='bold '+h*.04+'px sans-serif';ctx.fillText('N O R D S E E    ·    1 9 2 7',w*.5,h*.957,w*.94)
  }}
}

export function bench(stage:Stage,g:Shop,scenery:Shop,room:Layout,canvas:ReturnType<typeof sea>){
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
    c.box(0,H/2+floor,-11,len+14,H,22,0xe5e0cf,M.emulsion)
    c.box(0,floor+62,11,len,124,21,0x694531,M.veneer)
    c.box(0,1836,13,len,54,34,oak,M.veneer)
    if(!(j%2)){
      const sky=canvas(wall,shell)
      sky.face([[-len/2,-312,8],[len/2,-312,8],[len/2,1724,8],[-len/2,1724,8]],0x597888,muralMode)
      sky.finish()
      for(const y of [-312,1724])c.box(0,y,15,len,54,36,0x7a4d2e,M.veneer)
      if(j===2){
        const x=-room.door.x,w=room.door.width
        c.box(x,152,43,w+116,2204,40,0x774c31,M.veneer)
        c.box(x,130,61,w,2060,30,0xc2a579,M.veneer)
        c.cyl(x-w*.42,106,121,35,104,0xa58c5a,M.zinc,[PI/2,0,0])
        c.box(x-w*.42+52,106,165,145,28,30,0xad8f5a,M.zinc)
      }
    }else{
      const sky=canvas(wall,shell)
      sky.face([[-len/2,-312,8],[len/2,-312,8],[len/2,779,8],[-len/2,779,8]],0x597888,muralMode)
      sky.finish()
      c.box(0,-312,15,len,54,36,0x7a4d2e,M.veneer)
      for(let k=-1;k<=1;k++){
        const text=k===0?'SYLT':k<0?'WATT':'NIEBÜLL'
        c.box(k*916,1283,29,648,928,43,0x453328,M.veneer)
        c.box(k*916,1283,45,604,881,15,salt,M.paper)
        c.sign(k*916,1283,70,561,830,text,print(text))
      }
      c.box(0,765,71,len-48,41,167,0x815434,M.veneer)
    }
    c.finish()
  }
  // A low sightline from inside a train can look past the ends of the
  // removable background or high enough to see the wall shelves. Extend
  // the painted sky over the four walls only for an on-board camera.
  const surround=new T.Group()
  const sky=canvas(surround,shell),x=W/2-202,z=D/2-215
  for(const s of [-1,1]){
    sky.face([[-x,-801,z*s],[x,-801,z*s],[x,1772,z*s],[-x,1772,z*s]],0x597888,muralMode)
    sky.face([[x*s,-801,-z],[x*s,-801,z],[x*s,1772,z],[x*s,1772,-z]],0x597888,muralMode)
  }
  sky.face([[-x,1772,z],[x,1772,z],[x,1772,-z],[-x,1772,-z]],0x597888,muralMode)
  sky.finish();surround.visible=false;stage.roomSet.add(surround)
  stage.panorama=inside=>{
    const eye=stage.camera.position
    surround.visible=inside&&Math.abs(eye.x)<x-40&&Math.abs(eye.z)<z-40&&eye.y<575
  }
  const ceiling=new T.Group(),roof=new Shop(g.catalog,g.materials,ceiling,0,shell)
  roof.box(0,H+floor,0,W,40,D,0xeae4d7,M.emulsion)
  for(let k=-2;k<=2;k++){
    roof.box(k*1060,1930,0,406,69,1841,0x354141,M.casework)
    roof.box(k*1060,1888,0,374,16,1806,0xfff6dd,M.softbox)
  }
  roof.finish();stage.wall(ceiling,new T.Plane(new T.Vector3(0,1,0),-1780))

  g.kit('timber',[0,0,0],[width,-floor,depth],()=>{
    g.box(0,-96,0,width,40,depth,0x6f492c,M.veneer)
    for(const s of [-1,1]){
      g.box(0,-159,s*deep,width+31,173,24,blue,M.fascia)
      g.box(s*(half+1),-159,0,24,173,depth,blue,M.fascia)
      for(const y of [-78,-239]){
        g.box(0,y,s*(deep+13),width+31,6,5,metal,M.zinc)
        g.box(s*(half+14),y,0,5,6,depth,metal,M.zinc)
      }
      for(const x of [-2020,-696,696,2020]){
        g.box(x,-503,s*514,146,769,164,0x724834,M.veneer)
        g.box(x,floor+26,s*514,174,52,193,0x49352c,M.casework)
        if(s>0)g.box(x,-183,0,82,133,1441,0x895639,M.veneer)
      }
      g.box(0,-750,s*514,4040,113,73,0x684934,M.veneer)
      g.box(0,-149,s*(deep+14),512,106,9,0xaa8953,M.zinc)
      g.box(0,-149,s*(deep+19),496,91,4,blue,M.casework)
      g.sign(0,-149,s*(deep+21.4),448,64,'S Y L T    ·    1 9 2 7',{ink:'#f5d692',bg:'#173e47',font:'Georgia'},s>0?0:PI)
    }
    for(let i=-2;i<=2;i++){
      const x=i*1000
      for(const s of [-1,1])g.cyl(x+s*462,-155,764,18,9,metal,M.zinc,[PI/2,0,0])
    }
    g.box(528,-336,819,408,20,236,oak,M.veneer)
    for(const x of [332,724]){
      g.box(x,-297,759,17,104,323,blue,M.casework)
      g.box(x,-302,912,17,93,19,metal,M.zinc)
    }
  },0,16.62)
  cables(g)
  const screen=scenery.kit('fr-sky',[0,0,-530],[3690,437,206],()=>{
    gallery(scenery)
    scenery.box(0,46.4,-86,3690,9.3,160,0x917352,M.veneer)
    // A real dark interior behind the seascape. The removable screen
    // leaves 41.75 mm above railhead for both hidden return tracks.
    scenery.box(0,14,-3.5,3690,78,7,0x343130,M.wood)
    scenery.box(0,14,-168,3690,78,7,0x2f322e,M.wood)
    scenery.box(0,205,-5,3690,324,8,0x6d756a,M.veneer)
    scenery.box(0,369,-5,3701,7,13,0x8d714e,M.zinc)
    for(const s of [-1,1]){
      scenery.box(s*1845,184,-3,6,364,11,0x67492d,M.veneer)
      for(let i=0;i<=16;i++)scenery.box(s*(97+106*i),14,-158,5,52,8,0x34352e)
    }
  })
  const horizon=canvas(stage.sceneryLids,screen)
  horizon.face([[-1842,-78,-529],[1842,-78,-529],[1842,366,-529],[-1842,366,-529]],0xcfdfed,backdropMode)
  horizon.finish()
}
