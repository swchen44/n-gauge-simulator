import {PI,rng,type V3} from '../../core/geometry.ts'
import {Shop,M,tint,cast} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {signs,across,sideOn,brass,black} from '../01/machine.ts'
import {person,type Action} from '../01/figures.ts'
import {cottonwood,floor} from './land.ts'
import {depotX,front,spacing} from './tracks.ts'
import * as T from 'three'

export const adobe=0xeac38b,ivory=0xf9e5bd,brick=0xad4828,clay=0xb45231,wood=0x603626,
  dark=0x362c26,verde=0x1a4b44,iron=0x444340,lit=0xffcb71,cyan=0x377a76
cast('nm-cap',new T.SphereGeometry(.5,24,9,0,PI*2,0,PI/2))
export function tileRoof(g:Shop,x:number,y:number,z:number,w:number,d:number,h:number,c=clay){
  const l=Math.hypot(d/2,h)
  for(const k of signs){
    const p:V3[]=[[-w*.5,0,0],[-w*.5,-h,d*.5],[w*.5,-h,d*.5],[w*.5,0,0]]
    g.at([x,y+h,z],sideOn(k),()=>{
      g.face(p,c,M.pantile,[[0,l],[0,0],[w,0],[w,l]])
      g.box(0,-h-.56,d/2,w,1.21,1.81,wood,M.wood)
      g.box(0,-h-1.43,d/2-.51,w,.63,1.23,0x733520,M.wood)
      const tiles=Math.ceil(w/1.62)
      for(let j=0;j<tiles;j++)g.cyl((j+.5)*w/tiles-w/2,-h,d/2,1.28,1.76,tint(c,.94+.061*(j%3)),M.satin,across)
      const side=w*.5-.92
      g.face([[side,-h,-d/2],[side,0,0],[side,-h,d/2]],adobe,M.stucco)
      for(const s of signs)g.tube([side,0,0],[side,-h,d*.5*s],2,brick,M.satin)
    })
  }
  g.cyl(x,y+h,z,2.24,w+1.2,brick,M.satin,[0,0,PI/2])
}
function arch(g:Shop,x:number,y:number,z:number,r:number,top:number,thickness:number,c:number){
  const pt=(i:number,rr:number,q=0):V3=>[x+rr*Math.cos(PI*i/18),y+rr*Math.sin(PI*i/18),z+q]
  for(let j=0;j<18;j++){
    const p=pt(j,r),q=pt(j+1,r)
    const t=pt(j,r,-thickness),u=pt(j+1,r,-thickness)
    g.face([q,p,[p[0],top,z],[q[0],top,z]],c,M.stucco)
    g.face([t,u,[u[0],top,t[2]],[t[0],top,t[2]]],c,M.stucco)
    g.face([p,q,u,t],tint(c,.85),M.plaster)
    g.face([pt(j,r,.31),pt(j,r+1.71,.31),pt(j+1,r+1.71,.31),pt(j+1,r,.31)],j%2?0xd6a879:0xe3bc8a,M.concrete)
  }
}
export function windowPane(g:Shop,x:number,y:number,z:number,w:number,h:number,c=verde,arched=false){
  g.box(x,y,z,w+.99,h+1.37,.94,wood,M.wood)
  g.box(x,y,z+.52,w,h,.36,0x28383c,M.window)
  g.box(x,y,z+.87,.43,h+.31,.42,c,M.wood)
  for(const k of signs){
    g.box(x,y+.166*k*h,z+.82,w,.43,.47,c,M.wood)
    g.box(x+k*w/2,y,z+.81,.79,h+.98,.66,c,M.wood)
  }
  const top=y+.5*h
  if(arched){
    g.cyl(x,top,z+.6,w+.41,.71,c,M.satin,across)
    g.cyl(x,top,z+1,w-.96,.29,0x313734,M.window,across)
    for(let j=0;j<=6;j++){
      const a=j*PI/6
      g.beam([x,top,z+1.252],[x+Math.cos(a)*.49*w,top+Math.sin(a)*.49*w,z+1.252],.41,c)
    }
  }else g.box(x,top+.8,z+.6,w+2,1.51,1.88,ivory,M.stucco)
  g.box(x,y-.5*h-.83,z+.73,w+2,1.42,2.33,0xbd906a,M.stucco)
}
function arcade(g:Shop,n:number,pitch:number,depth:number){
  const w=n*pitch
  g.box(0,27.76,-depth*.5,w+6.41,1.61,depth+4.95,wood,M.wood)
  g.box(0,.41,-depth*.5,w+6.12,.82,depth+4.21,0xc5a179,M.setts)
  for(let i=0;i<=n;i++){
    const x=-w*.5+i*pitch
    g.box(x,13.6,-2.3,4.52,27.2,4.6,adobe,M.stucco)
    for(const [y,d,h] of [[1.89,6.81,3.78],[4.12,5.68,.72],[13.78,5.71,1.45],[14.8,6.21,.61]])
      g.box(x,y,-2.3,d,h,d,y>6?ivory:0xad7953,M.concrete)
    if(i<n){
      const dx=x+pitch/2
      arch(g,dx,14,0,(pitch-4.52)/2,27.38,4.6,adobe)
      g.cyl(dx,22,-depth*.47,.38,9,black,M.steel)
      g.shape('cone',dx,18.43,-depth*.47,3.88,1.37,3.88,wood,M.zinc)
      g.oval(dx,17.24,-depth*.47,2.63,2.71,2.63,lit,M.lamp)
      windowPane(g,dx,9.67,-depth,9.81,15.66,verde,true)
    }
    for(const t of [0,1])g.box(x+t*pitch*.5,27.13,1.75,1.21,1.91,9.64,wood,M.wood)
  }
  const d=depth+9.4
  g.face([[-w/2-4,39,-depth],[ -w/2-4,28.72,6],[w/2+4,28.72,6],[w/2+4,39,-depth]],
    brick,M.pantile,[[0,d],[0,0],[w,0],[w,d]])
  g.box(0,28.12,6,w+9,1.17,1.27,wood,M.wood)
  for(let j=0;j<w/1.62;j++)g.cyl(1.62*j-w/2,28.7,6,1.21,1.42,clay,M.satin,across)
}
// Mission parapet over a projecting bay. The stepped bell motif and
// the arcade share the same stucco, with a separate stone coping.
function crest(g:Shop,x:number,y:number,z:number,w:number,h:number){
  const pt=(i:number):V3=>{
    const t=i/40
    return [x+w*(t-.5),y+h*(.11+.22*Math.sin(PI*t)+.67*Math.exp(-(((t-.5)*6)**2))),z]
  }
  for(let i=0;i<40;i++){
    const a=pt(i),b=pt(i+1)
    g.face([[a[0],y-.18,z],[b[0],y-.18,z],b,a],adobe,M.stucco)
    g.beam(a,b,1.97,0xbe9064,M.concrete,3.18)
  }
  for(const k of [-1,0,1])windowPane(g,x+k*6.27,y+3.77,z+.1,3.34,6+(k===0?4:0),wood,true)
  for(const k of signs)g.oval(x+k*w*.367,y+h*.32,z,3.26,3.46,3.26,0xc7905c,M.stucco)
}
function tower(g:Shop,x:number,z:number,w:number,h:number,clock=false){
  g.at([x,0,z],0,()=>{
    g.box(0,h*.5,0,w,h,w,adobe,M.stucco)
    for(const [y,d,dy] of [[2,2,4],[h*.56,1,2.21],[h-29,.7,1.6],[h-2,2.1,2.5],[h,4,1.66]]){
      g.box(0,y,0,w+d,dy,w+d,0xcca277,M.concrete)
    }
    for(let k=0;k<4;k++)g.at([0,0,0],k*PI/2,()=>{
      const v=w*.5
      if(clock){
        const y=h-19
        for(const [offset,d,c] of [[.43,24,wood],[1.21,22.21,brass],[1.98,20,ivory]])g.shape('dial',0,y,v+offset,d,1.26,d,c,c===ivory?M.clock:M.steel,across)
        for(let j=0;j<12;j++){
          const a=PI*j/6
          g.box(8.21*Math.sin(a),y+8.21*Math.cos(a),v+2.68,.48,1.81,.173,dark,M.satin,[0,0,-a])
        }
      }else for(const s of signs)windowPane(g,s*w*.166,h-12,v,w*.158,9.4,wood,true)
      for(const s of signs)windowPane(g,s*w*.16,14,v,8.9,17,verde,true)
      if(h>100){
        for(const s of signs)windowPane(g,s*w*.176,h*.636,v,5.8,13.4,wood,true)
        for(let j=-1;j<=1;j++)windowPane(g,j*w*.277,51.68,v,w*.143,11.67,wood,true)
      }
      g.box(0,h+12.8,v-2,w+2,1.76,5,ivory,M.stucco)
    })
    for(const a of signs)for(const b of signs)g.box(a*(w*.5-2),h+6.4,b*(w*.5-2),4.16,12.8,4.16,adobe,M.stucco)
    g.cyl(0,h+8.61,0,4.19,4.8,brass,M.steel)
    g.shape('cone',0,h+5.91,0,7.74,3,7.74,brass,M.steel)
    g.box(0,h+14,0,w+4,1.29,w+4,wood,M.wood)
    g.shape('nm-cap',0,h+14.41,0,w+1,w*.886,w+1,0x507b6d,M.copper)
    g.cyl(0,h+15+w*.43,0,1.03,8.81,brass,M.steel)
    g.oval(0,h+19+w*.43,0,2.19,2.19,2.19,brass,M.steel)
  })
}
function wing(g:Shop,w:number,d:number,n:number,high=62){
  g.box(0,high*.5,0,w,high,d,adobe,M.stucco)
  g.box(0,3.06,0,w+2.51,6.12,d+2.7,0xb68257,M.ashlar)
  g.box(0,high-.91,0,w+3.63,2.37,d+3.88,ivory,M.stucco)
  for(let k=0;k<4;k++)g.at([0,0,0],k*PI*.5,()=>{
    const len=k%2?d:w,face=(k%2?w:d)*.5
    const m=k%2?Math.floor(len/19):n
    for(let j=0;j<m;j++){
      const x=len*((j+.5)/m-.5)
      if(high>48)windowPane(g,x,high-11.3,face,7.23,12.82,wood)
      if(k!==0)windowPane(g,x,13.42,face,9.22,14.93,verde,true)
    }
  })
  tileRoof(g,0,high+.3,0,w+10,d+8.55,d*.211)
}

export function lamp(stage:Stage,g:Shop,x:number,y:number,z:number,high=31){
  g.kit('nm-lamp',[x,y,z],[5,high+3,5],()=>{
    g.shadow(0,.085,0,6,6)
    const paint=0x263d37
    g.cyl(0,high*.5,0,.89,high,paint,M.steel)
    for(const [h,w,t] of [[.46,3.41,.92],[2.14,2.43,3.24],[3.86,1.95,.71],[6.16,1.39,4.61],
      [8.7,1.77,.57],[high-4.8,1.62,.59],[high-2.78,2.59,1.05],[high-2.07,3.62,.42]])
      g.cyl(0,h,0,w,t,paint,M.steel)
    g.oval(0,high,0,4.21,4.66,4.21,0xffe6a3,M.streetLight)
    g.shape('cone',0,high+2.21,0,3.56,1.05,3.56,paint,M.zinc)
    g.oval(0,high+2.88,0,.78,.82,.78,brass,M.steel)
    stage.light(g.world(0,high,0),57)
  })
}
function cart(g:Shop,x:number,y:number,z:number,yaw=0){
  g.kit('nm-cart',[x,y,z],[23,10,9],()=>{
    g.shadow(0,.081,0,27,13)
    for(const s of signs){
      g.box(0,2.38,s*3.26,20.12,.76,.88,verde,M.steel)
      for(const k of signs){
        for(const [d,len,clr] of [[2.96,1.09,dark],[2.28,1.21,clay],[.86,1.4,black]])
          g.cyl(6.83*k,1.49,s*3.48,d,len,clr,M.steel,across)
        g.box(9.95*k,4.81,3.25*s,.54,5.29,.54,verde,M.steel)
        g.cyl(9.95*k,7.45,0,.57,7.1,verde,M.steel,across)
      }
    }
    for(let j=-6;j<=6;j++)g.box(j*1.58,3.1,0,1.48,.71,8.29,0x9e6535,M.wood)
    for(const [a,b,c,w,h,d,t] of [[-5,5.11,0,8.39,3.32,5.6,0x633320],[4.32,5.4,0,8.42,3.92,6.87,0x9d441f],
      [-5,7.93,0,6.23,2.31,4.84,0xb8804f],[3.31,8.93,-.33,6.35,3.12,5.06,0x414635]]){
      g.box(a,b,c,w,h,d,t,M.tweed)
      for(const s of signs)g.box(a+s*w*.326,b,c,.53,h+.14,d+.19,0xc39b62,M.satin)
      g.box(a,b,c+d*.53,1.71,.48,.46,brass,M.steel)
    }
    g.beam([10.15,2.7,.22],[15.13,6.33,.22],.39,verde,M.steel)
    g.cyl(15.13,6.33,.22,.52,3.27,verde,M.steel,across)
  },yaw)
}
function bench(g:Shop,x:number,y:number,z:number,s=1,seated=false){
  g.kit('nm-bench',[x,y,z],[22,6,6],()=>{
    g.shadow(0,.062,0,25,9)
    for(const k of signs){
      g.box(k*8.74,1.46,0,.68,2.92,4.35,verde,M.steel)
      g.beam([k*8.74,2.21,-1.21],[k*8.74,6.05,-2.4],.51,verde,M.steel)
      g.box(k*8.74,4.03,.12,.72,.64,4.27,verde,M.steel)
    }
    for(let i=0;i<4;i++){
      g.box(0,2.67,i*1.07-1.53,22,.68,.94,wood,M.wood)
      g.box(0,3.33+i*.82,-1.65-i*.25,22,.71,.52,wood,M.wood,[ -.304,0,0])
    }
    if(seated)person(g,[-3,0,0],0,'sit')
  },sideOn(s))
}
function platSign(g:Shop,x:number,y:number,z:number,name:string,w=68){
  for(const s of signs){
    g.box(x+s*(w*.5-2),9.83+y,z,1.59,19.66,1.59,verde,M.wood)
    g.oval(x+s*(w*.5-2),19.96+y,z,1.82,2.12,1.82,brass,M.steel)
    g.sign(x,y+14.66,z+s*.91,w,8.61,name,{size:48,ink:'#fff7e2',bg:'#13453a',font:'Georgia',border:'#ffda9c'},sideOn(s),1)
  }
  g.box(x,y+14.66,z,w+.73,9.1,1.79,wood,M.wood)
}
function platform(stage:Stage,g:Shop,x:number,z:number,s:number,len:number,busy:number){
  const top=-1.81,dy=top-floor
  g.kit('nm-platform',[x,floor,z],[len,dy,59],()=>{
    g.box(0,dy*.5,0,len,dy,59,0xd6bc9a,M.setts)
    g.box(0,dy*.5,s*28,len,dy+.02,3.1,ivory,M.concrete)
    g.box(0,dy+.031,s*25.36,len,.062,.87,0xc59d52,M.satin)
    for(let j=0;j<len/13;j++)g.box(j*13-len*.5,dy,s*28,.113,.13,3.11,0x956044,M.dark)
    for(const k of signs){
      g.box(k*(len*.5-15),dy*.5,0,30,dy+.06,59,0xc8b398,M.concrete)
      for(let j=1;j<=6;j++)g.box(k*(len*.5+j*2.2-1.11),(dy-j*.78)*.5,0,2.2,dy-j*.78,24,0xc8b398,M.concrete)
    }
    const n=Math.round(len/111)
    for(let j=0;j<n;j++)lamp(stage,g,len*((j+.5)/n-.5),dy,s*9.28,28)
    for(const k of [-1,0,1])platSign(g,k*(len*.5-(busy===1?152:122)),dy,s*4,busy===2?'GALLUP':'ALBUQUERQUE',busy===2?43:69)
    const r=rng(6613+busy)
    const acts:Action[]=['wave','walk','ticket','bag','travel','guard','porter','wait','read','child','coffee']
    const count=busy===1?10:busy===2?4:2
    for(let i=0;i<count;i++){
      const dx=(len-94)*((i+.5)/count-.5)
      bench(g,dx,dy,-s*14,s,!!busy&&i%3===1)
      if(busy&&i%2===0)cart(g,dx+47,dy,-s*11,.11)
      for(let j=0;j<(busy===1?6:3);j++){
        const u=dx+j*8.4+r(-1.5,1.5)-21
        person(g,[u,dy,s*r(14,21)],sideOn(s)+r(-1.1,.84),acts[Math.floor(r()*acts.length)])
      }
    }
    if(busy===1){
      cart(g,572,dy,10,.28)
      person(g,[586,dy,13],1.63,'porter',0x202d39)
      person(g,[593,dy,13],-1.51,'travel',0xc6a277)
      person(g,[578,dy,5],.31,'child',0xcc3725)
      cart(g,308,dy,3,-.24)
    }
  })
}

function courtyard(g:Shop){
  g.cyl(0,1.2,0,70,2.4,0xc99568,M.stucco)
  g.cyl(0,2.8,0,58,3.4,0xf5d1a3,M.stucco)
  g.cyl(0,4.51,0,53,1,0x438f98,M.water)
  g.cyl(0,9.93,0,5.39,13.5,0xdeb887,M.concrete)
  for(const [y,d] of [[10,19],[15,9]]){
    g.cyl(0,y,0,d,1.47,ivory,M.concrete)
    g.cyl(0,y+.73,0,d*.89,.42,cyan,M.glass)
    g.oval(0,y-1,0,d*.74,5,d*.74,0xd4aa7c,M.concrete)
  }
  for(let j=0;j<12;j++){
    const a=j*PI/6
    g.tube([9*Math.cos(a),10,9*Math.sin(a)],[10.71*Math.cos(a),5,10.71*Math.sin(a)],.33,0x9ad8d5,M.glass)
  }
  for(const s of signs){
    bench(g,s*53,.63,33,1,true)
    for(const k of signs){
      g.box(s*90,1.88,k*42,47,3.76,17,brick,M.ashlar)
      for(let j=-3;j<=3;j++){
        g.shape('wadding',s*90+j*6,5.55,k*42,9.66,j%2?7.2:11.92,15,0x456532,M.hedge)
        for(let t=-1;t<=1;t++)g.oval(s*90+j*6+t*1.44,7.51+j%2,k*48,1.8,1.7,1.61,j%2?0xffb52f:0xdc4934,M.leaf)
      }
    }
  }
}
function hotel(stage:Stage,g:Shop){
  const r=rng(1815)
  g.kit('nm-hotel',[-1036,floor,506],[814,151,290],()=>{
    g.shadow(0,.21,0,916,362,.75)
    g.box(0,.23,0,833,.46,301,0xd0ad81,M.setts)
    // A recessed garden with a low arcade allows views across the plaza
    // from the dome windows of the train.
    for(const s of signs){
      g.at([254*s,0,52],0,()=>{
        wing(g,186,111,10)
        g.at([0,0,92],0,()=>arcade(g,7,26.6,36.5))
        crest(g,0,62,56.77,116,28.4)
        for(const t of signs)g.box(t*74,77,-12,9.21,25,10.1,adobe,M.stucco)
        g.sign(0,46.71,56.74,61,10,'ALVARADO',{font:'Georgia',bg:'#f2cf97',ink:'#462a1a',border:'#57301e'})
        g.sign(0,30.1,99.75,77,6.88,s===1?'TICKETS    •    BAGGAGE':'DINING ROOM   •   LUNCH',{font:'Georgia',bg:'#295043',ink:'#fff4c9'},0,1)
      })
      tower(g,s*374,112,52,s===1?114:92,s===1)
      tower(g,s*139,117,42,87)
      g.at([261*s,0,-79],PI,()=>wing(g,269,81,13,54))
      g.at([365*s,0,36],-PI/2*s,()=>wing(g,135,59,7,46))
      g.at([0,0,s===1?142:-45],0,()=>arcade(g,9,26,32))
      for(const t of signs){
        cottonwood(g,r,s*85,.3,t===1?77:-18,r(49,71))
        cottonwood(g,r,s*330+t*34,.5,-132,r(44,68))
      }
      for(let i=0;i<3;i++){
        lamp(stage,g,s*(54+129*i),.5,-137,31)
        lamp(stage,g,s*(60+129*i),.5,136,29)
      }
      for(const k of signs)stage.light(g.world(s*256,18,127+k*6),62)
      for(let i=0;i<5;i++){
        const x=s*(177+i*37)
        person(g,[x,.5,132],r(-1.5,1.5),i%2?'walk':'vendor')
      }
    }
    g.at([0,0,-99],0,()=>wing(g,244,61,11,61))
    crest(g,0,61,-66.42,98,28)
    g.at([0,0,26],0,()=>courtyard(g))
    g.sign(0,31.3,150.6,101,8.77,'A L B U Q U E R Q U E',{font:'Georgia',ink:'#fff8db',bg:'#165348',border:'#fee19e'},0,1)
    g.box(0,31.3,149.7,103,9.82,1.64,verde,M.wood)
    for(let j=0;j<17;j++)person(g,[r(-85,85),.55,r(78,100)],r(-2.4,2.4),j%2?'walk':'bag')
  })
}
function gallup(g:Shop){
  g.kit('nm-depot',[-1000,floor,-585],[330,86,104],()=>{
    g.shadow(0,.14,0,386,166,.73)
    g.box(0,.43,0,380,.86,132,0xc59c74,M.setts)
    wing(g,316,56,16,44.5)
    g.at([0,0,59],0,()=>arcade(g,12,26.5,31))
    g.at([0,0,-7],0,()=>wing(g,83,73,4,64))
    crest(g,0,63,34,76,23)
    g.sign(0,48,33,50,10,'GALLUP',{font:'Georgia',ink:'#452312',bg:'#efcb91',border:'#653c23'},0,1)
    for(const s of signs)g.box(144*s,42,0,7.33,36,7.33,brick,M.brick)
  },PI)
}
export function stations(stage:Stage,g:Shop){
  platform(stage,g,depotX,front-45,1,1640,1)
  platform(stage,g,depotX,front+spacing+45,-1,1640,0)
  platform(stage,g,-1000,-front+45,-1,770,2)
  hotel(stage,g);gallup(g)
  const r=rng(1912)
  for(const [x,z,n,dx,dz] of [[-1871,604,7,54,0],[-586,596,5,52,0],[-1693,-630,7,69,0],
    [-1437,-444,13,61,0],[-572,-616,6,53,0],[-1924,317,7,47,0]]){
    for(let j=0;j<n;j++)cottonwood(g,r,x+dx*j+r(-15,15),floor,z+dz*j+r(-9,9),r(41,83))
  }
}
