import * as T from 'three'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {person,type Action} from '../01/figures.ts'
import {height} from './land.ts'

export const ivory=0xeee4cf,red=0x9d322a,oak=0x72513a,ink=0x28383f,ice=0x7e9fb3
const green=0x265453,gold=0xefba5c,sides=[-1,1]
export function guest(g:Shop,p:V3,a:number,k:number,action:Action='wait'){
  const coat=[0xd06b14,0x176261,0xb53424,0x405670,0xc69019,0x743633,0x232934,0x74675a][k%8]
  g.kit('of-guest',p,[4.22,11.61,4.1],()=>{
    const dx=(k%19)*31.84
    g.scale(.945,.941,.946,()=>g.at([-dx,0,0],0,()=>person(g,[dx,0,0],0,action,coat,undefined,undefined,true)))
    if(action!=='sit'&&action!=='child'){
      const cap=k%2?coat:0x2e3744
      g.oval(0,10.08,0,1.88,1.37,1.83,cap,M.tweed)
      g.cyl(0,9.84,0,1.91,.46,tint(cap,1.23),M.tweed)
      g.oval(-.06,10.79,0,.58,.54,.58,ivory,M.tweed)
      g.oval(0,8.51,0,2.53,.72,2.18,k%3?0x923c2d:0xd7b273,M.tartan)
    }
    g.shadow(0,.087,0,6,3,.62)
  },a)
}
export function lantern(stage:Stage,g:Shop,p:V3,k=0){
  g.kit('of-light',p,[5,35,5],()=>{
    g.cyl(0,1.31,0,2.41,2.62,ink,M.zinc)
    g.cyl(0,14.8,0,.77,29,ink,M.steel)
    g.cyl(0,28,0,3.11,1.2,ink,M.zinc)
    g.cyl(0,30.32,0,3.36,3.54,0xffcf80,M.lamp)
    for(const l of sides)for(const t of sides)g.box(1.16*t,30.38,1.16*l,.21,3.61,.21,ink,M.steel)
    g.cyl(0,32.39,0,5.21,.53,ink,M.zinc)
    g.shape('cone',0,33.31,0,4.89,1.74,4.89,ink,M.snowRoof)
    g.oval(0,34.8,0,.92,1.37,.92,ink,M.zinc)
  })
  stage.light([p[0],p[1]+30.42,p[2]],k?87:62)
}
function windowFrame(g:Shop,x:number,y:number,w:number,h:number,lit:boolean,detail:boolean){
  g.box(x,y,.45,w+1.46,h+1.46,.84,ivory,M.wood)
  g.box(x,y,.967,w,h,.28,lit?0xe4a866:0x324450,lit?M.curtain:M.window)
  g.box(x,y,1.28,.62,h,.4,ivory,M.satin)
  g.box(x,y+h*.126,1.28,w,.57,.43,ivory)
  g.box(x,y-h*.5-.723,1.05,w+2.55,.73,2.13,ivory,M.snowRoof)
  if(detail){
    g.box(x,y+h*.5+.83,.83,w+2.4,.97,1.73,ivory,M.wood)
    for(const k of sides)g.box(x+w*.5*k,y,.817,.75,h+1.71,1.1,ivory)
    g.box(x,y-h*.21,1.34,w,.27,.31,ivory)
  }
}
// The front is local +Z. Even the gable ends have framed windows and
// sills; there are no empty backs when a train turns around the village.
export function cottage(g:Shop,w:number,h:number,d:number,c:number,seed:number,detail=false){
  const rnd=rng(seed),ridge=d*.364,slope=Math.atan2(ridge,d*.5),length=Math.hypot(ridge,d/2)
  const slate=[0x47525e,0x62463b,0x38494b,0x693d32][seed%4]
  const storeys=h>37?2:1
  g.box(0,-6,0,w+.9,15.3,d+1.1,0x89867e,M.ashlar)
  g.box(0,h*.5+1,0,w,h-2,d,c,M.timberWall)
  g.shadow(0,.15,0,w*1.34,d*1.31,.52)
  for(const k of sides){
    const rz=k*d*.5
    g.at([0,0,rz],k===1?0:PI,()=>{
      const cols=Math.max(3,Math.floor(w/23))
      if(detail)for(let j=1;j<w/2.14;j++)g.box(-w/2+j*2.14,h/2,0,.37,h,.51,tint(c,rnd(.74,1.08)),M.wood)
      for(let l=0;l<storeys;l++)for(let j=0;j<cols;j++){
        const x=(j+.5)*w/cols-w*.5,y=(l+.5)*h/storeys+1
        if(!l&&j===Math.floor(cols/2)&&k>0){
          g.box(x,10,.53,10.44,17.67,1.12,ivory,M.wood)
          g.box(x,10,1.31,8.38,16.5,.76,green,M.wood)
          g.box(x,13,1.83,6.56,5.23,.6,0xd8a369,M.curtain)
          g.box(x,13,2,.31,5.43,.78,ivory)
          g.oval(x+3.1,8.6,2.01,.66,.67,.62,gold,M.steel)
          for(let n=0;n<3;n++)g.box(x,.31+n*.63,5-n,14,.72,10-2*n,0x918679,M.concrete)
          continue
        }
        windowFrame(g,x,y,Math.min(w/cols*.53,12.6),11.2,rnd()>.29,detail)
      }
      for(const l of sides)g.box(l*(w/2-.2),h/2,.23,1.94,h,1.76,ivory,M.wood)
      for(const y of [h-1.12,2.01])g.box(0,y,.41,w,1.45,1.4,ivory,M.wood)
      if(storeys===2)g.box(0,h/2,.41,w,1.06,1.12,ivory,M.wood)
      g.cyl(0,h-1.57,2,.82,w+6,0x373f40,M.steel,[0,0,PI/2])
      g.cyl(w/2-2,h*.5,2,.7,h,0x484f4c,M.zinc)
    })
    g.at([k*w*.5,0,0],-k*PI/2,()=>{
      g.face([[-d/2,h,0],[d/2,h,0],[0,h+ridge,0]],c,M.timberWall)
      for(let l=0;l<storeys;l++)for(const v of sides)windowFrame(g,v*d*.214,(l+.5)*h/storeys+1,8.92,10.93,rnd()>.5,detail)
      if(ridge>13)windowFrame(g,0,h+ridge*.29,7.7,6.28,true,detail)
      for(const v of sides)g.beam([0,h+ridge,2.3],[v*(d/2+3),h-2.1,2.3],1.29,ivory,M.wood)
    })
    g.at([0,h+ridge*.5,rz*.5],[k*slope,0,0],()=>{
      g.box(0,.18,0,w+6.12,1.31,length+5.44,slate,M.roof)
      g.box(0,1.64,0,w+6.5,2,length+5.64,slate,M.snowRoof)
      for(let j=1;j<w/9;j++)g.box(-w/2+9*j,2.62,0,.34,.26,length+5.34,slate,M.snowRoof)
    })
  }
  g.cyl(0,h+ridge+2,0,2.33,w+6.88,slate,M.snowRoof,[0,0,PI/2])
  g.box(-w*.229,h+ridge-.7,5,6.5,21.7,6.4,0x8a4e3b,M.brick)
  g.box(-w*.229,h+ridge+10.3,5,8.34,1.31,7.88,0x6f6762,M.snowRoof)
  g.cyl(-w*.229,h+ridge+11.31,5,3.29,1.57,ink,M.zinc)
}
export const houses:{x:number,z:number,w:number,d:number,h:number,a:number,c:number}[]=[]
const colors=[red,0xbd863c,0xddd8bf,0x496275,0xbc4434,0xa14831,0x607264,0xe4cc99]
const random=rng(6174)
for(const [j,z] of [107,212,401,496].entries())for(let i=0;i<9;i++){
  const x=-1921+120*i+random(-6,6)
  if(i===4||j===2&&[3,5].includes(i))continue
  houses.push({x,z:z+random(-5,5),w:random(64,93),d:random(42,68),h:i%3===1?29:46,a:j%2?0:PI,c:colors[Math.floor(random(0,8))]})
}
// Narrow streets, timber stacks, shop awnings and a small group of
// parked estate cars. Each vehicle remains a separate purchasable shape.
function estate(g:Shop,x:number,z:number,a:number,c:number,rack:boolean){
  g.kit('of-estate',[x,-5.28,z],[30,11,12],()=>{
    g.shadow(0,.08,0,40,17,.82)
    g.box(0,3.46,0,29.71,3.58,11.45,c,M.lacquer)
    g.box(-2.51,6.45,0,21.78,4.23,10.85,0x354552,M.window)
    g.box(-2.59,8.68,0,21.99,.74,11.1,c,M.snowRoof)
    g.box(8.95,6.63,0,1.25,4.46,10.71,0x354552,M.window,[0,0,.54])
    g.box(11.56,5.14,0,6.62,.47,11.23,c,M.snowRoof)
    for(const s of sides){
      for(const side of sides){
        const p=s*9.86
        g.cyl(p,2.08,side*5.81,4.11,1.45,0x242527,M.dark,[PI/2,0,0])
        g.cyl(p,2.08,side*6.56,2.42,.23,0xa7abaa,M.zinc,[PI/2,0,0])
        g.box(s*15,3.83,side*4.12,.34,1.27,2.32,s<0?0xb52824:0xffe6b8,M.lampLens)
      }
      for(const q of [-13,-7,.86,8.57])g.box(q,6.67,s*5.48,.63,4,.47,c,M.coach,q>7?[0,0,.51]:0)
      g.box(s*15,2.46,0,.82,.93,11.86,ink)
      g.box(s*15.57,2.93,0,.33,.72,3.56,ivory)
      g.box(6.98,5.86,s*6,1.72,.97,1.71,c)
      if(rack){
        g.box(-2.11,9.36,s*4.5,19.77,.68,.6,ink)
        g.box(s*6.84,9.81,0,1,.71,11.42,ink)
        for(const q of [-1,1])g.box(0,10.45,s*2.35+q*.61,19.65,.55,.89,q>0?0xcf4424:0xda9f31)
      }
    }
  },a)
}
function streets(stage:Stage,g:Shop){
  const road=g.catalog.add('of-road',[-1428,-6,308],[1100,4,469])
  g.use(road,()=>{
    for(const z of [309,162,449]){
      const w=z===309?53:23
      g.box(-1423,-6,z,1108,1.2,w,0x676461,M.snowRoof)
      for(const k of sides){
        const o=k*w*.5
        g.box(-1423,-5.41,z+o*.5,1108,.113,1.36,0x716f6a,M.concrete)
        if(z===309)for(const j of [-1,1]){
          const x=-1441+j*287
          g.box(x,-4.98,z+o,517,1.12,5.85,0x788485,M.snowRoof)
          g.box(x,-4.95,z+o-k*2.93,517,.63,.71,0x666e70,M.ashlar)
        }
      }
    }
    g.box(-1441,-5.84,310,46,1.19,476,0x7d7871,M.snowRoof)
    for(const s of sides)for(let j=-4;j<=4;j++)
      g.box(-1441+4.51*j,-5.13,309+s*31,2.14,.16,8.49,0xe4d9a6,M.satin)
    for(let i=-4;i<=4;i++)if(i!==0){
      lantern(stage,g,[-1442+i*119,-5.4,345])
      const x=-1442+119*i
      const k=i%2===0?1:-1
      // Reflective snow poles and mailboxes along the waterfront.
      g.cyl(x-29,1.17,309+27.8*k,.87,11.64,oak,M.wood)
      g.box(x-29,6.99,309+27.8*k,4.86,4,2.7,k>0?red:green,M.zinc)
      g.box(x-29,9.07,309+27.8*k,5.36,.76,3.59,ink,M.snowRoof)
      g.box(x-29,7.88,309+26.38*k,3.28,.39,.25,ink)
      g.box(x+26,1.31,309-27.8*k,.55,12.01,.55,0xe06129)
      g.box(x+26,5.18,309-27.8*k,.64,1.29,.64,ivory)
    }
    for(const [i,label] of ['K A F F E','BAKERI','BØKER','MAT'].entries()){
      const h=houses.find(q=>q.z>398-5&&q.z<411&&Math.abs(q.x-[-1920,-1680,-1200,-960][i])<16)!
      if(!h)continue
      const z=h.z-h.d*.5
      g.box(h.x,16.13,z-1,39,6.5,1.52,ink,M.wood)
      g.sign(h.x,16.13,z-1.79,38,6.19,label,{ink:'#ffe8ae',bg:'#29473b',font:'Georgia',weight:700,border:'#cc9e4c'},PI)
      for(let k=-6;k<=6;k++)
        g.box(h.x+2.86*k,11.43,z-4.41,2.86,.77,9.73,k%2?red:ivory,M.satin,[-.28,0,0])
    }
  })
  for(const [i,x] of [-1893,-1810,-1535,-1347,-1111,-994].entries()){
    const k=i%2?1:-1
    estate(g,x,309+k*16,k===1?0:PI,[0xb13c32,0x49637b,0xceb287,0x446a60,0x8c2b22,0xddd7ca][i],i%2===0)
  }
  estate(g,-1448,216,-PI/2,0x314557,true)
  for(const [j,x] of [-1871,-1786,-1703,-1698,-1633,-1500,-1380,-1313,-1251,-1120,-1067,-987].entries()){
    const k=j%2?1:-1
    guest(g,[x,-4.35,309+26.8*k],j%3?1.57:-1.57,j+3,j%3?'walk':'bag')
  }
  return road
}
export function town(stage:Stage,g:Shop,updates:Update[]){
  const smoke:V3[]=[]
  for(const [i,{x,z,w,d,h,a,c}] of houses.entries()){
    const y=height(x,z)+1
    g.kit('of-house',[x,y,z],[w,h+34,d],()=>{
      cottage(g,w,h,d,c,i+55)
      if(i%3===0)smoke.push(g.world(-w*.229,h+d*.364+13,5))
      if(i%2===0){
        for(let j=-5;j<=5;j++)g.box(j*8.63,3.31,d*.5+10,1,8.38,1.06,oak,M.wood)
        for(const q of [2.8,6.7])g.box(0,q,d*.5+10,89.4,.57,.49,oak,M.wood)
      }
    },a)
  }
  const town=streets(stage,g)
  // Tiny wool-like puffs above individual chimneys rather than screen cards.
  const groups=smoke.map((p,j)=>{
    const group=new T.Group(),plumes=new Shop(g.catalog,g.materials,group,0,town)
    for(let k=0;k<6;k++)plumes.shape('bead',k*.77,k*2.51,0,1.3+k*.83,3.91+k*.45,1.58+k*.87,0xa8adaf,M.transparent)
    plumes.finish();group.position.set(...p)
    stage.sceneryMotion.add(group)
    return {group,j}
  })
  updates.push(r=>{for(const {group,j} of groups){
    group.rotation.z=-.13-.177*Math.sin(.53*r.time+j)
    group.scale.y=1.26+.38*Math.cos(r.time*.67+j)
  }})
}
