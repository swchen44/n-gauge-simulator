import * as T from 'three'
import {rng,PI,type V3} from '../../core/geometry.ts'
import {Shop,M,cast,tint,type Item} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {S,H,iron,teak,lightwood,brass,red,cream,steel,navy,fabric,green,blue,garland,visitor,signboard,lantern} from './craft.ts'
import {front,marketX,marketCount,marketStart,marketEnd} from './tracks.ts'
import {ground} from './land.ts'
import {syncMarket} from './experience.ts'

cast('mk-plum',new T.SphereGeometry(.5,7,4))
const fruit=[0x91a630,0xe4ad28,0xc6312d,0x44713b,0xfe7a22,0x7f3954,0xf6d97d,0x519533]
const tub=[0x1f5791,0x169764,0x9c3834,0xd7b838,0x83b2a1]
const price=['10','15','20','25','30','35','40','50','60','80']
const names=['ผลไม้สด','ปลาทู','กล้วยหอม','ตลาดร่มหุบ','น้ำมะพร้าว','แม่กลอง','กุ้งสด','ข้าวแกง','กาแฟโบราณ','มะม่วง','ขายปลีก','สมุทรสงคราม']
const papers=['#9b2f1e','#094e59','#163e79','#9f3c2c','#196044','#a15614']

// A slatted fruit crate or a tray of mackerel. All the moving goods use
// the same small collection of moulds, independent of the number of stalls.
export function tray(g:Shop,x:number,y:number,z:number,w:number,d:number,seed:number,small=false){
  const r=rng(seed*37+176),fish=seed%5===1,crate=tub[seed%tub.length]
  g.box(x,y+.42,z,w,.84,d,fish?0xb5d3d1:crate,M.satin)
  for(const k of S){
    g.box(x,y+.71,z+k*d*.48,w,1.41,.22,crate,M.satin)
    g.box(x+k*w*.48,y+.71,z,.21,1.41,d,crate,M.satin)
    g.box(x,y+1.34,z+k*d*.49,w+.23,.17,.34,tint(crate,1.2),M.satin)
  }
  if(!small)for(let j=1;j<=6;j++)
    g.box(x-w/2+w*j/7,y+.63,z+d/2,.27,1.14,.21,tint(crate,1.23),M.satin)
  if(fish){
    for(let j=0;j<5;j++){
      const tx=x+(j-2)*w*.173
      g.oval(tx,y+1.33,z,.92,.71,d*.71,0x9dafa8,M.steel,.138)
      g.oval(tx+.16,y+1.54,z,.49,.38,d*.58,0x475f71,M.zinc,.138)
      g.shape('chip',tx+.18,y+1.42,z-d*.35,.97,.38,d*.24,0x617f85,M.zinc)
      g.shape('bead',tx-.23,y+1.52,z+d*.24,.22,.22,.22,iron,M.dark)
    }
  }else{
    const kind=seed%8,c=fruit[kind],melon=kind===3,banana=kind===6
    const cols=melon||banana?3:small?4:5,n=melon||banana?2:3
    for(let i=0;i<cols;i++)for(let k=0;k<n;k++){
      const tx=x+(i+.5-cols*.5)*w*.88/cols+r(-.09,.09)
      const tz=z+(k+.5-n*.5)*d*.86/n+r(-.09,.09)
      const m=w*.826/cols*r(.91,1.08),b=.89+.46*m+(k===1?.22:0)
      const color=tint(c,r(.81,1.14))
      if(small){
        g.shape('mk-plum',tx,y+b,tz,m*.98,m*.98,m*1.11,color,M.satin)
      }else if(melon){
        // Alternate whole fruit and a red cut face with a pale rind.
        if(i===1&&k===1){
          g.at([tx,y+b-.23,tz],[.63,.14,.03],()=>{
            g.oval(0,-.24,0,m,m*.79,m,0x396434,M.satin)
            g.cyl(0,.09,0,m*.984,.17,0xe6eab3,M.satin)
            g.cyl(0,.192,0,m*.85,.064,0xe03531,M.satin)
            for(let j=0;j<9;j++)g.shape('chip',.58*Math.sin(j*.7),.235,.58*Math.cos(j*.7),.11,.064,.19,0x402331,M.dark,j*.7)
          })
        }else{
          g.oval(tx,y+b,tz,m,m*.97,m*1.26,color,M.satin)
          for(const h of [-.28,0,.28])g.oval(tx+h*m,y+b,tz,.14*m,m*(h?.833:.99),m*(h?1.08:1.279),tint(c,1.41),M.leaf)
          g.shape('bead',tx,y+b+.04,tz+m*.62,.24,.2,.21,0x59512e,M.leaf)
        }
      }else if(banana){
        for(const h of [-1,0,1]){
          const x0=tx+.48*h
          g.shape('mk-plum',x0,y+b-.32,tz,.55,.68,m,tint(0xf4c131,r(.82,1.13)),M.satin,[.14,h*.23,0])
          g.shape('mk-plum',x0+h*.22,y+b-.02,tz+.82,.43,.51,.88,0xeac43e,M.satin,[-.89,h*.18,0])
          g.shape('bead',x0+h*.22,y+b+.31,tz+1.07,.18,.21,.16,0x392a14,M.dark)
        }
      }else{
        const mango=kind===1||kind===5,ry=m*(mango?1.21:.965)
        g.shape('mk-plum',tx,y+b,tz,.984*m,ry,m*(mango?1.17:1),color,M.satin,[mango?.71:.1,r(-.5,.5),r(-.23,.18)])
        if((i+k+seed)%3!==0){
          g.shape('chip',tx+.14,y+b+ry*.465,tz,.47,.13,.26,kind===5?0x9b963b:0x416828,M.leaf,[0,r(-.56,.43),.37])
          if(kind!==5)g.shape('chip',tx,y+b+ry*.497,tz,.11,.29,.09,0x513717,M.wood)
        }
      }
    }
  }
}
function scales(g:Shop,x:number,y:number,z:number){
  g.box(x,y+.25,z,3.82,.52,3.16,green,M.zinc)
  g.shape('cone',x,y+1.73,z,3.42,2.94,3.08,green,M.coach)
  g.cyl(x,y+2.06,z+1.02,2.77,.26,silver,M.steel,[H,0,0])
  g.cyl(x,y+2.06,z+1.19,2.41,.135,0xfff7dc,M.satin,[H,0,0])
  g.box(x-.21,y+2.38,z+1.286,.12,.93,.098,red,M.paint,[0,0,.51])
  g.cyl(x,y+3.56,z,4.87,.27,silver,M.steel)
}
const silver=0xb4b6ab
function trolley(g:Shop,seed:number){
  for(const k of S){
    g.box(0,.68,k*2.37,16.73,.68,.51,steel,M.zinc)
    for(const d of S){
      g.cyl(d*6.78,.69,k*2.8,1.38,.55,iron,M.dark,[H,0,0])
      g.cyl(d*6.78,.69,k*3.09,.74,.12,steel,M.steel,[H,0,0])
    }
    g.box(k*8.18,1.78,0,.51,1.11,6.14,lightwood,M.wood)
  }
  g.box(0,1.29,0,16.83,.46,6.67,teak,M.wood)
  for(let j=0;j<2;j++)tray(g,-3.96+7.92*j,1.56,0,7.59,5.71,seed+j*2)
}
function awning(g:Shop,seed:number){
  // Five fabric bays with a scalloped edge, two runners and a rolled hem.
  const r=rng(seed+84),c=fabric[(seed*5+Math.floor(seed/7))%fabric.length]
  const stripe=seed%4===1?0xe8dacc:seed%7===4?0xd5ad5c:c
  const run=r(22.67,24.37),fall=r(3.06,5.55),a=Math.atan2(fall,run),wide=23.66
  for(let j=0;j<9;j++){
    const x=(j-4)*wide/9,t=j%2?stripe:c
    const dip=(j-4)**2*.022
    g.box(x,dip-fall*.5,run*.5,wide/9+.034,.249,Math.hypot(run,fall),tint(t,r(.956,1.06)),M.awning,[a,0,0])
    g.box(x,dip-fall-.62,run,wide/9+.031,1.39,.19,t,M.awning)
    g.oval(x,dip-fall-1.18,run,wide/9,.91,.19,t,M.awning)
    if(j%3===0)g.box(x-1.26,dip-fall/2+.141,run/2,.173,.135,Math.hypot(run,fall),tint(c,1.17),M.cord,[a,0,0])
  }
  g.tube([-11.88,-fall-.41,run-.47],[11.88,-fall-.41,run-.47],.42,silver,M.steel)
  for(const k of S){
    g.tube([k*11.39,-.19,0],[k*11.39,-fall-.27,run-.38],.38,steel,M.steel)
    g.tube([k*10.91,-.7,1],[k*10.91,-fall-.51,run-.4],.18,iron,M.cable)
    g.cyl(k*11.1,-fall-1.01,run-.62,.47,1.46,iron,M.steel)
  }
  // The hooked prop rests outboard of the goods.
  if(seed%3!==1)g.tube([10.81,-20.86,run-5.36],[10.81,-fall-.36,run-.52],.36,steel,M.zinc)
}
type Drive={item:Item,index:number,side:number,roof:boolean,group:T.Matrix4,last:number}
function driveStalls(group:T.Group,drives:Map<number,Drive>,updates:Update[]){
  // Each instance stores its original matrix. Re-evaluate from that fixed
  // matrix, so pausing, changing directions or returning cannot drift.
  const batches=(group.children as T.InstancedMesh[]).map(mesh=>{
    const items=mesh.geometry.getAttribute('iTag')
    const entries=Array.from({length:mesh.count},(_,i)=>({
      driver:drives.get(items.getX(i))!,m:new T.Matrix4().fromArray(mesh.instanceMatrix.array,i*16),i
    }))
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.computeBoundingSphere();mesh.boundingSphere!.radius+=30
    return {mesh,entries}
  })
  const mat=new T.Matrix4()
  updates.push((r,dt)=>{
    const s=syncMarket(r,r.paused?0:dt)
    const changed=new Set<Drive>()
    for(const d of drives.values()){
      const q=s.folded[d.index]
      if(d.last===q)continue
      d.last=q;changed.add(d)
      if(d.roof){
        const pivot=front+d.side*26.1,scale=1-q*.659
        d.group.makeScale(1,1,scale).setPosition(0,0,pivot*(1-scale))
      }else{
        d.group.makeTranslation(0,0,d.side*7.28*q)
        d.item.pos[2]=front+d.side*(9.56+7.28*q)
      }
    }
    if(!changed.size)return
    for(const {mesh,entries} of batches){
      let dirty=false
      for(const {driver,m,i} of entries)if(changed.has(driver)){
        mesh.setMatrixAt(i,mat.multiplyMatrices(driver.group,m))
        dirty=true
      }
      if(dirty)mesh.instanceMatrix.needsUpdate=true
    }
  })
}

function shopfront(g:Shop,seed:number){
  for(const k of S){
    g.cyl(k*11.51,10.56,0,.63,21.12,steel,M.zinc)
    g.cyl(k*11.51,5.03,0,.76,10.1,k===1?green:navy,M.coach)
    g.box(k*11.46,18.29,-2.35,.36,.54,5.13,iron,M.zinc)
  }
  g.box(0,20.91,0,24.1,.71,.71,iron,M.zinc)
  g.box(0,19.34,-6.97,23.92,.56,16.59,0x9d9990,M.zinc,[.08,0,0])
  g.box(0,17.53,.26,11.62,.92,.87,steel,M.zinc)
  g.box(0,17.19,.58,10.41,.57,.56,0xffefc7,M.lamp)
  // Timber stall, wall shelves and merchandise behind the serving aisle.
  g.box(0,2.46,-8.6,22.91,4.92,7.24,seed%2?green:teak,M.wood)
  g.box(0,5.13,-8.6,23.14,.62,7.46,lightwood,M.wood)
  for(const y of [8.91,12.78])g.box(0,y,-12.34,22.45,.45,3.15,teak,M.wood)
  for(let j=0;j<3;j++){
    tray(g,-7+j*7,5.46,-7.6,6.75,4.75,seed*7+j,true)
    for(let n=0;n<6;n++){
      const x=-9.5+j*6.94+n*1.15,y=9.96+(j%2)*3.87
      g.cyl(x,y,-11.92,1.04,1.72,tub[(j+seed)%5],M.satin)
      g.cyl(x,y+.99,-11.92,.59,.38,cream,M.satin)
    }
  }
  const si=seed%names.length
  signboard(g,0,14.69,-.36,17.11,3.48,names[si],papers[seed%papers.length])
  if(seed%3)garland(g,[9.56,16.14,.37],.74)
  else lantern(g,8.84,14.36,1.16,red,1.16)
  // Half barrels, scales, stacks of empty baskets and hand-lettered prices.
  for(const k of S){
    const x=k*8.9
    g.cyl(x,1.78,3.33,3.93,3.56,tub[(seed+5+k)%5],M.satin)
    for(const y of [.96,2.13,3.55])g.cyl(x,y,3.33,4.06,.21,cream,M.satin)
    g.cyl(x,3.66,3.33,3.71,.21,0x524338,M.dark)
  }
  if(seed%3===1)scales(g,-8.91,3.76,3.12)
  else for(let j=0;j<7;j++)g.shape('bead',-9.03+Math.cos(j)*1.17,3.94,3.33+Math.sin(j)*1.03,.98,1.18,1.04,fruit[(seed+3)%8],M.satin)
  g.box(8.83,4.31,4.2,.16,4.24,.17,lightwood,M.wood)
  g.sign(8.83,6.13,4.36,3.23,2.06,price[seed%10],{bg:'#fff4b0',ink:'#9e1917',weight:900,size:45})
}

// The stalls on the dry quays stay put while the rail-side carts retract.
// Centre posts and individual counters can be marked separately in the plan.
function parasol(g:Shop,n:number){
  const c=fabric[n%fabric.length],radius=11.17
  g.kit('mk-parasol',[0,0,-3.18],[radius*2,21.63,radius*2],()=>{
    g.cyl(0,.48,0,4.55,.96,0x797d73,M.concrete)
    g.cyl(0,10.49,0,.39,20.98,steel,M.steel)
    g.oval(0,20.67,0,.84,.96,.84,brass,M.steel)
    g.tube([-4.11,16.77,2.48],[-4.11,19.36,2.48],.11,iron,M.cable)
    lantern(g,-4.11,13.68,2.48,n%2?0xe6a224:red,.86)
    const panel=(j:number,k:number):V3=>{
      const a=j*PI/6,r=radius*k
      return [Math.cos(a)*r,20.52-1.71*k-k*k*2.65,Math.sin(a)*r]
    }
    for(let i=0;i<12;i++){
      const a=panel(i,1),b=panel(i+1,1),half=panel(i,.58),other=panel(i+1,.58)
      const ink=i%3===1?cream:c
      g.face([[0,20.52,0],other,half],tint(ink,1.11),M.awning)
      g.face([half,other,b,a],ink,M.awning)
      g.face([a,b,[b[0],b[1]-1.23,b[2]],[a[0],a[1]-1.23,a[2]]],ink,M.awning)
      g.tube([0,13.12,0],half,.129,steel,M.steel)
      g.tube(half,a,.16,cream,M.cord)
    }
  })
}
function quayStall(stage:Stage,g:Shop,x:number,z:number,angle:number,n:number,fish:boolean){
  g.at([x,ground+.136,z],angle,()=>{
    if(n%4!==3)parasol(g,n)
    g.kit('mk-quay',[0,0,1.4],[22.18,12.8,11.7],()=>{
      const c=n%2?blue:green
      for(const k of S){
        for(const j of S)g.box(k*9.77,2.33,j*2.93,.56,4.66,.61,steel,M.steel)
        g.box(0,3.21,k*3.11,20.21,2.74,.37,c,M.paint)
        g.box(0,1.91,k*3.42,20.44,.19,.47,cream,M.paint)
      }
      g.box(0,4.66,0,21.8,.54,7.74,lightwood,M.wood)
      for(const k of S)tray(g,5.12*k,4.95,0,9.61,6.69,fish?1+5*(n+k+1):n+9+k)
      if(n%2)scales(g,-8.2,0,5.11)
      else for(let j=0;j<2;j++){
        g.box(-5.64,1.14+1.91*j,5.84,7.83,1.93,3.92,j?blue:cream,M.satin)
        g.box(-5.64,2.01+1.91*j,5.84,8.07,.22,4.13,c,M.satin)
      }
      g.cyl(9.91,5.74,3.37,.19,11.48,lightwood,M.wood)
      g.sign(8.62,10.38,3.57,4.28,2.83,price[(n+4)%10],{bg:'#ffe398',ink:'#9a1b0f',size:52,weight:900})
      signboard(g,1.78,3.26,3.62,10.44,2.53,fish?'ปลาทู':'ผลไม้สด',fish?'#054377':'#146138')
    })
    if(n%4!==3)stage.light(g.world(-4.11,12.35,.15),23)
    visitor(g,[n%2?-4.29:4.73,0,-5.7],-.21,'wait',fabric[(n+1)%8],n%3===1)
    if(n%3!==2)visitor(g,[2.81,0,9.68],PI+.46,'bag',n%2?cream:navy)
  })
}
function quays(stage:Stage,g:Shop){
  for(const [j,z] of [-262,-236,-210,-184,-158,-132,-106,143,169].entries())
    quayStall(stage,g,930,z,H,j,true)
  for(const [j,z] of [9,35,61,87,113,139].entries())
    quayStall(stage,g,608,z,-H,13+j,j%3===0)
  for(const [j,x] of [-1681,-1655,-1629,-1553,-1527,-1501,-1405,-1379].entries())
    quayStall(stage,g,x,578,PI,j+16,false)
  for(const [j,x] of [1381,1407,1433,1459,1583,1609,1635].entries())
    quayStall(stage,g,x,555,PI,j+9,false)
}
export function stalls(stage:Stage,g:Shop,updates:Update[]){
  const racks=new T.Group(),m=new Shop(g.catalog,g.materials,racks,0)
  const drives=new Map<number,Drive>()
  stage.sceneryMotion.add(racks)
  const len=marketEnd-marketStart
  const pavement=g.catalog.add('mk-lane',[(marketStart+marketEnd)/2,-.16,front],[len,7.12,86],len/1000,0,
    ['鐵道市場的共用街面','The shared street through the market'],'MK-STREET')
  g.use(pavement,()=>{
    for(const d of S){
      g.box(marketStart+len/2,-3.87,front+27*d,len,7.23,37.1,0xb2a38d,M.concrete)
      g.box(marketStart+len/2,-1.49,front+6.98*d,len,2.15,3.41,0x95826b,M.concrete)
      for(let j=0;j<88;j++){
        const x=marketStart+3.75+j*7.5
        g.box(x,-.505,front+5.97*d,7.37,.32,1.03,0x865443,M.brick)
        g.box(x,-.391,front+8.12*d,7.38,.43,1.06,0x8f7860,M.setts)
      }
    }
    // Leave the flangeways and the rail heads clear.
    for(let j=0;j<110;j++)g.box(marketStart+3+j*6,-1.33,front,5.85,1.44,7.09,j%6?0x9d7351:0x846347,M.wood)
  })
  for(let j=0;j<marketCount;j++)for(const side of S){
    const x=marketX(j),z=front+side*26.1,seed=29+j*11+Math.floor(j/4)+side*(j%2?3:1)
    const yaw=side>0?PI:0,key='MK-S'+String(j+1).padStart(2,'0')+(side<0?'L':'R')
    const item=g.kit('mk-stall',[x,-.23,z],[23.92,21.7,35.82],()=>shopfront(g,seed),yaw,1,
      ['第 '+(j+1)+' 對 · '+names[seed%names.length],'Pair '+(j+1)+' · '+names[seed%names.length]],key)
    m.use(item,()=>m.at([x,20.82,z],yaw,()=>awning(m,seed)))
    const cart=m.kit('mk-crate',[x,-.18,front+side*9.56],[17.08,5.24,6.79],()=>trolley(m,seed),yaw,1,undefined,key+'-C')
    cart.animated=true
    for(const part of [item,cart])drives.set(part.id,{index:j,item:part,side,roof:part===item,group:new T.Matrix4(),last:-1})
    visitor(g,[x+side*(j%3-1)*4.11,-.24,front+side*24.62],yaw+.21*Math.sin(seed),j%4?'wait':'bag',fabric[(seed+2)%8],j%5===1)
    if(j%3===0)visitor(g,[x-side*5.61,-.21,front+side*27.81],yaw+.71,'phone',cream)
    if(j%2===0)stage.light([x,15.46,z-side*4.87],37)
  }
  quays(stage,g)
  m.finish()
  driveStalls(racks,drives,updates)
}
