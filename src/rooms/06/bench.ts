import * as T from 'three'
import {PI,rng,type V3} from '../../core/geometry.ts'
import type {Stage} from '../../render/stage.ts'
import {M,Shop,tint,cast} from '../../render/workshop.ts'
import {width,depth,wiring,splitterX,controlX,splitterY} from './tracks.ts'
import {controllerBank} from '../01/power.ts'
import type {Update} from '../../render/rails.ts'
import {room} from './room.ts'

const oak=0x82432a,teal=0x19403d,gold=0xc59048
function poster(n:number){
  return {art:(c:CanvasRenderingContext2D,w:number,h:number)=>{
    c.fillStyle='#f6e3b6';c.fillRect(0,0,w,h)
    const sky=c.createLinearGradient(0,0,0,h*.6)
    sky.addColorStop(0,['#1d6060','#283456','#b6371b'][n]);sky.addColorStop(1,'#eca94e')
    c.fillStyle=sky;c.fillRect(.046*w,.033*h,.908*w,.91*h)
    c.fillStyle='#ffdc88';c.beginPath();c.arc(w*(.34+n*.155),h*.315,w*.236,0,2*PI);c.fill()
    for(let j=0;j<3;j++){
      c.fillStyle=['#da6738','#9c4125','#2e393a'][j]
      c.beginPath();c.moveTo(.046*w,h*.92)
      for(let i=0;i<=80;i++){
        const a=i/80
        const crest=Math.abs(Math.cos(a*6.81+j*3+n))
        c.lineTo(w*(.046+.908*a),h*(.482+j*.086-(crest<.34?.192-.027*j:.073*(1-crest))+.014*Math.sin(i*1.51)))
      }
      c.lineTo(.954*w,.92*h);c.fill()
    }
    c.textAlign='center';c.fillStyle='#ffe5af';c.font='bold '+.127*h+'px Georgia'
    c.fillText(['SANTA FE','ROUTE 66','GALLUP'][n],w*.5,h*.787,w*.8)
    c.font='bold '+.039*h+'px Georgia';c.fillText('N E W   M E X I C O',w*.5,h*.858,w*.784)
  }}
}
// A continuous cyclorama keeps the cloud streaks straight as a rider
// looks across the corners of the room. The room walls return on zoom out.
cast('nm-sky',new T.CylinderGeometry(.5,.5,1,120))
export function bench(stage:Stage,g:Shop){
  const [W,H,D]=room.room,floor=-room.table[1],wood=rng(330)
  const enclosure=g.catalog.add('shell',[0,floor,0],room.room,W*D/1e6)
  const roomBox=new T.Group(),joinery=new Shop(g.catalog,g.materials,roomBox,0,enclosure)
  for(let j=0;j<24;j++)joinery.box(0,floor-10,-D/2+82.5+j*165,W,20,164.6,tint(0x976546,wood(.89,1.08)),M.parquet)
  joinery.finish();stage.roomSet.add(roomBox)
  for(let k=0;k<4;k++){
    const a=k*PI/2,l=k%2?D:W,r=(k%2?W:D)/2
    const wall=new T.Group(),s=new Shop(g.catalog,g.materials,wall,0,enclosure)
    wall.position.set(Math.sin(a)*r,0,-Math.cos(a)*r);wall.rotation.y=-a
    stage.wall(wall,new T.Plane(new T.Vector3(Math.sin(a),0,-Math.cos(a)),90-r))
    s.box(0,floor+H*.5,-13,l,H,26,0xe2c8a1,M.plaster)
    s.box(0,-454,6,l,920,19,0x644534,M.veneer)
    for(let x=-l*.5+114;x<l*.5;x+=229)s.box(x,-451,16,226,895,16,tint(oak,wood(.8,1.15)),M.veneer)
    for(const y of [-852,0,1974])s.box(0,y,22,l,89,55,0x462b20,M.veneer)
    for(const y of [63,154])s.box(0,y,6,l,17,15,teal,M.casework)
    for(let x=-l/2+80;x<l/2;x+=166){
      s.box(x,108,9,51,51,11,0xa54d28,M.satin,[0,0,PI/4])
      s.box(x,108,16,29,29,7,gold,M.satin,[0,0,PI/4])
    }
    if(k===2){
      const x=-room.door.x
      s.box(x,129,42,room.door.width+90,2090,55,oak,M.veneer)
      s.box(x,100,65,room.door.width,2028,42,teal,M.casework)
      s.oval(x+387,104,125,54,54,90,gold,M.steel)
    }
    for(let i=-1;i<=1;i++){
      const x=i*(k%2?984:1725)
      if(k===2&&i===1)continue
      s.box(x,1010,19,696,982,38,0x39241b,M.veneer)
      s.box(x,1010,40,657,943,9,gold,M.steel)
      s.sign(x,1010,46,636,921,'NM '+i,poster(i+1))
    }
    s.finish()
  }
  const ceiling=new T.Group(),panel=new Shop(g.catalog,g.materials,ceiling,0,enclosure)
  panel.box(0,2126,0,W,28,D,0xf3e2cc,M.plaster)
  for(let i=-2;i<=2;i++){
    panel.box(i*1220,1964,0,411,86,2180,teal,M.casework)
    panel.box(i*1220,1917,0,385,21,2148,0xfff2d5,M.softbox)
  }
  panel.finish();stage.wall(ceiling,new T.Plane(new T.Vector3(0,1,0),-1810))
  const shell=new T.Group(),vista=new T.Group()
  shell.add(...stage.roomSet.children.slice())
  const sky=new Shop(g.catalog,{...g.materials,solid:stage.backdrop},vista,0,enclosure)
  sky.shape('nm-sky',0,0,0,8780,7210,8780,0xffffff,M.desertSky)
  sky.finish();vista.visible=false;stage.roomSet.add(shell,vista)
  stage.panorama=inside=>{
    const p=stage.camera.position
    const show=inside&&p.y<755&&Math.abs(p.x)<3400&&Math.abs(p.z)<2100
    if(vista.visible===show)return
    shell.visible=!show;vista.visible=show
    stage.backdropChanged()
  }
  const half=width/2,edge=depth/2
  const stock=g.catalog.add('timber',[0,-218,0],[width,249,depth],
    (width*depth+2*(width+depth)*219+5*depth*65+3*width*64+10*4*89*640+395*252)/1e6)
  g.use(stock,()=>{
    g.box(0,-177,0,width,18,depth,0x986047,M.veneer)
    for(const x of [-2230,-1115,0,1115,2230]){
      g.box(x,-219,0,72,65,depth,oak,M.veneer)
      for(const k of [-1,1]){
        g.box(x,-567,k*813,89,657,89,0x71472e,M.veneer)
        g.box(x,-897,k*813,105,34,105,teal,M.satin)
        g.box(x,-267,k*813,107,78,107,0x593623,M.veneer)
      }
    }
    for(const z of [-955,0,955])g.box(0,-220,z,width,64,54,oak,M.veneer)
    for(const s of [-1,1]){
      g.box(0,-248,s*(edge+5),width+20,219,12,0x65372b,M.veneer)
      g.box(s*(half+5),-248,0,12,219,depth,0x65372b,M.veneer)
      for(const y of [-166,-330]){
        g.box(0,y,s*(edge+13),width+24,18,6,teal,M.casework)
        g.box(s*(half+13),y,0,6,18,depth,teal,M.casework)
        g.box(0,y,s*(edge+17),width+24,3,1.3,gold,M.steel)
      }
      g.box(0,-726,s*813,4510,83,62,oak,M.veneer)
    }
    // Slide-out shelf and the two brackets carrying the speed controls.
    g.box(-219,-406,1063,395,16,252,oak,M.veneer)
    g.box(-219,-402,1189,395,2.56,1.2,gold,M.zinc)
    for(const x of [-398,-40]){
      g.box(x,-346,1018,11,144,14,teal,M.zinc)
      g.box(x,-419,1062,13,10,247,teal,M.zinc)
      g.beam([x,-333,1042],[x,-397,1153],8.17,teal,M.zinc)
    }
    g.sign(640,-245,edge+13,727,103,'S A N T A   F E    ◆    1 9 5 1',
      {font:'Georgia',bg:'#133d3a',ink:'#ffe39e',border:'#e0a757',size:72})
  })
}

const white=0xf6ecd6,blue=0x235c93,caseGrey=0x273034
const leadColor=(s:number)=>s===1?blue:white
export function electrical(g:Shop,stage:Stage,updates:Update[]){
  for(const [id,{sku,anchor,route}] of wiring){
    const [x,y,z]=anchor,join=sku==='24-818'
    const wire=g.catalog.add(sku,anchor,join?[8,5,14]:[12,7,24],1,0,undefined,id)
    g.use(wire,()=>{
      if(!join)g.at(anchor,0,()=>{
        g.box(0,0,-5,9,6.7,11,white,M.satin)
        g.box(0,0,5,8.33,6.32,9.66,0xe3dbbf,M.satin)
        g.box(0,0,.5,9.1,6.8,.5,0x7f817d,M.zinc)
        g.box(0,3.38,1.2,4.4,1.2,9.3,white,M.satin)
        for(const s of [-1,1]){
          g.box(s*2.66,0,10.72,2.71,4.26,1.74,white,M.satin)
          g.box(0,3.29,5.4+s*1.2,7.6,.61,.54,0xd7c8a5,M.satin)
          g.box(s*4.6,0,-5,.46,2.37,5.5,0xd7c8a5,M.satin)
        }
      })
      for(const s of [-1,1]){
        const wirePath=route.map(([a,b,c]):V3=>[a+s*1.01,b,c])
        if(join){
          wirePath.pop()
          const rail=z+s*4.775
          wirePath.push([x+s*1.01,y-11,z],[x,y-5,rail],[x,y-.39,rail])
          g.box(x,y+.35,rail,5.13,1.17,1.44,0xabab9f,M.steel)
          g.box(x,y-.24,rail,5.46,.36,1.69,0x8a6f4a,M.clip)
          for(const side of [-1,1])g.box(x,y+.61,rail+side*.74,4.8,.83,.18,0xc3b795,M.zinc)
          g.cyl(x,y-.64,rail,1.79,.92,0x8a7849,M.steel)
        }
        for(let j=1;j<wirePath.length;j++)g.tube(wirePath[j-1],wirePath[j],1.61,leadColor(s),M.cable)
      }
    })
  }
  controllerBank(g,stage,updates,controlX,-398,1104,'SANTA FE',{tagged:true})
  for(const [i,x] of controlX.entries()){
    const sx=splitterX(i),name='AB'[i]
    g.kit('24-833',[sx,splitterY,987],[32,10,23],()=>{
      for(const j of [-10,0,10]){
        g.box(j,0,0,9.6,8,20,white,M.satin)
        g.box(j,0,-10,7.1,5.89,.44,caseGrey,M.dark)
        g.box(j,4.14,0,3,.8,14,0xd4bd97,M.satin)
        if(j)g.box(j,0,-12,8.32,6.53,5,white,M.satin)
        for(const s of [-1,1]){
          g.box(j+s*1.66,0,-10.28,1.37,1.52,.61,0xc9973f,M.steel)
          g.tube([j+s,0,9],[s,-7,24],1.56,leadColor(s),M.cable)
        }
      }
      for(const s of [-1,1])g.tube([s,-7,24],[x-sx+s,6,55],1.63,leadColor(s),M.cable)
    },0,1,undefined,'P-NM-DC-'+name)
  }
}
