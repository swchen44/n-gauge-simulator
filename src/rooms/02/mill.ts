import {Group} from 'three'
import {PI,rng,TAU,type V3} from '../../core/geometry.ts'
import {M,Shop,mould,tint,type Item} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {squareFloor as soil,type Relief} from './relief.ts'
import {person} from './travellers.ts'
import {Nursery} from '../01/planting.ts'
import {sides,iron,brass,walnut,dark,copper,roof,windowFrame,door,chimney} from './craft.ts'
import {axle,level,millX,millZ,phase,raceX,raceY,raceHalf,rim,well,wheelZ} from './millpond.ts'

const oak=0x845431,bronze=0x886131
const axis:V3=[PI/2,0,0]
const zRoll=(a:number):V3=>[0,0,a]
mould('cornsack',[[0,-.5],[.36,-.5],[.49,-.44],[.5,-.27],[.43,.14],[.38,.22],[.26,.29],[.12,.36],[.18,.5],[0,.5]],11)

// A removable building surrounds a fixed drive. In service view the can,
// spindle, bracket and lead loop remain on the table with the rail supports.
function drive(stage:Stage){
  const g=new Shop(stage.catalog,stage.materials,stage.fixed)
  const motor=g.kit('180629',[millX,soil+axle,millZ+10.4],[30,30,40],()=>{
    const yellow=0xe0b440
    for(const z of [-1.5,1.5])g.shape('turning',0,0,z,30,2.8,30,0x646b66,M.zinc,axis)
    for(const t of sides){
      g.shape('turning',0,0,t*8.27,30,11.46,30,yellow,M.satin,axis)
      g.shape('turning',0,0,t*13.91,29.56,.41,29.56,0xe8bd56,M.satin,axis)
      g.shape('turning',0,0,t*14.18,10.36,.46,10.36,yellow,M.satin,axis)
      g.shape('turning',0,0,t*16,5.01,3.85,5.01,brass,M.zinc,axis)
      for(let j=0;j<3;j++){
        const u=j*TAU/3
        g.cyl(10*Math.cos(u),10*Math.sin(u),t*14.15,1.39,.28,iron,M.zinc,axis)
      }
    }
    g.cyl(0,0,4.2,2.1,36.7,0xbe4831,M.satin,axis)
    g.cyl(0,0,21.12,2.79,2.23,bronze,M.zinc,axis)
    g.box(0,-axle+.08,1,39,1.46,35,0x8d6e45,M.veneer)
    for(const t of sides){
      g.box(t*10.5,-15.94,0,4,5.37,28,0x8d6e45,M.veneer)
      g.box(t*10.52,-12.55,0,4.97,2.1,28,0xb09361,M.veneer,zRoll(.68*t))
      g.box(t*12.66,-15.14,0,1.08,8.47,7,0x656766,M.steel)
      g.box(t*14.86,-18.64,0,5.44,.78,7,0x656766,M.steel)
      for(const z of [-2,2])g.cyl(t*16,-18.06,z,1.13,.44,0x807359,M.zinc)
      for(const z of [-10.8,10.8])g.cyl(t*16,-18.83,z,1.23,.45,0xb8b391,M.zinc)
    }
    // Coloured leads folded back to the service foot.
    g.box(14.96,0,0,2.04,5.29,4.84,0x414548,M.satin)
    for(const t of sides){
      const bend:V3[]=[[15.55,t,0],[18.27,t+.23,-.4],[20.08,t-1.87,-2.4],
        [20.36,t-7.09,-7.44],[19.89,t-13,-10.6],[18+t,-18,-13]]
      for(let k=1;k<bend.length;k++)g.tube(bend[k-1],bend[k],.72,t<0?0x33713f:0x48874d,M.satin)
    }
  },0,1,undefined,'Antrieb')
  motor.underCover=true
  motor.inspection={id:'inspect',name:['水輪同步馬達','Waterwheel motor'],cutaway:true,
    eye:[millX+67,soil+53,millZ+91],target:[millX,soil+17,millZ+9],fov:31,aperture:.14}
  g.finish()
}

function rotor(stage:Stage,item:Item,updates:Update[]){
  const group=new Group()
  group.name='Mühlrad'
  group.position.set(millX,soil+axle,well)
  stage.sceneryLids.add(group)
  const g=new Shop(stage.catalog,stage.materials,group,0,item)
  // Reproject the paddles when the camera tracks a passing locomotive.
  // A zero extent is a moving prop without a vehicle contact shadow.
  g.motion=stage.trackBody(group,0,0,0)
  const count=24,r=rng(2471)
  for(const s of sides){
    const u=s*4.86
    for(let i=0;i<count;i++){
      const a=i*TAU/count,b=a+TAU/count
      const pt=(angle:number,d:number,z=u):V3=>[d*Math.cos(angle),d*Math.sin(angle),z]
      const timber=tint(0x774327,r(.77,1.12))
      g.beam(pt(a,rim),pt(b,rim),1.55,timber,M.wood,1.17)
      g.beam(pt(a,rim-4.7),pt(b,rim-4.7),1.37,walnut,M.wood,1.22)
      g.beam(pt(a,rim,u+s*.58),pt(b,rim,u+s*.58),.44,0x493d2e,M.rust,.27)
      g.cyl(...pt(a,rim,u+s*.66),.54,.43,bronze,M.zinc,axis)
      if(i%3===0){
        g.beam(pt(a,1),pt(a,rim-.12),1.63,tint(oak,r(.82,1)),M.wood,1.33)
        g.beam(pt(a,5,u+s*.72),pt(a,16,u+s*.72),.62,walnut,M.wood,.27)
        for(const d of [5.24,15.8,17.56,20.73])g.cyl(...pt(a,d,u+s*.82),.57,.43,iron,M.steel,axis)
      }
      if(s===1){
        // Close the inside of each scoop, leaving its leading edge open.
        g.beam(pt(a,17.62,0),pt(b,17.62,0),.74,dark,M.wood,9.26)
        g.box(...pt(a,20.14,0),5.87,.89,10.06,tint(0x8a5730,r(.74,1.06)),M.wood,zRoll(a+.31))
        g.box(...pt(a+.034,22.75,0),.56,.97,10.03,0x59402a,M.wood,zRoll(a+.31))
      }
    }
    for(const d of [2.97,6.42,8.91])g.shape('turning',0,0,u,d,d>7?1.63:1.92,d,d>7?walnut:iron,M.steel,axis)
    for(let i=0;i<8;i++)g.cyl(Math.cos(i*PI/4)*3.34,Math.sin(i*PI/4)*3.34,u+s*.96,.68,.42,brass,M.zinc,axis)
  }
  g.cyl(0,0,0,3.49,22.67,dark,M.wood,axis)
  for(const z of [-8.61,0,7.67])g.cyl(0,0,z,4.11,1.67,iron,M.steel,axis)
  g.finish()
  updates.push(r=>{group.rotation.z=phase(r.time)})
}

function outflow(g:Shop,land:Relief){
  // Sill, pit and tail race cut into the removable foam. The water sits
  // lower than even the outer corner of a full bucket.
  const water=level-soil,pour=0x43746b
  const cobble=0x928574
  const r=rng(1122)
  const z=wheelZ
  for(const t of sides){
    g.box(t*26.83,-8.72,z,4.42,19.4,20.24,cobble,M.ashlar)
    g.box(t*26.83,1.32,z,5.44,.77,20.8,0xbca782,M.concrete)
    for(let i=-2;i<=2;i++)g.box(t*26.83,1.91,z+i*4.16,5.16,.49,4,tint(0xa69481,r(.88,1.1)),M.concrete)
  }
  for(const [x,z1,w] of [[0,z-9,56.9],[-7.6,z+9,41.2],[25.35,z+9,5.02]]){
    g.box(x,-8.19,z1,w,18.55,3.77,cobble,M.ashlar)
    const n=Math.ceil(w/6.82)
    for(let i=0;i<n;i++)g.box(x+(i-n/2+.5)*w/n,1.43,z1,w/n-.09,.86,4.09,tint(0x938773,r(.87,1.1)),M.concrete)
  }
  g.box(0,water-.74,z,49.91,1.47,15.1,pour,M.water)
  const pt=(k:number,s:number):V3=>{
    const v=well+7.23+k*2.27
    const x=raceX(v)+raceHalf(v)*s
    return [x-millX,raceY(x,v)-soil,v-millZ]
  }
  let bedArea=0
  for(let k=0;k<18;k++){
    const a=pt(k,1),b=pt(k,-1),c=pt(k+1,-1),d=pt(k+1,1)
    const foam=()=>[2.48,r(.03,.31)*(1+Math.sin(.17*k))]
    g.face([a,b,c,d],pour,M.water,[foam(),foam(),foam(),foam()])
    bedArea+=(a[0]-b[0])*Math.hypot(b[1]-c[1],b[2]-c[2])
    for(const s of sides){
      const [x,y,v]=pt(k,s)
      const channel=r(3.38,7.23)
      const u=x+channel*.32*s
      const bottom=Math.min(y-8.34,land.height(millX+u,millZ+v)-soil-2.72)
      const height=y+3.25-bottom
      g.box(u,bottom+height*.5,v,3.28,height,3.74,0x777069,M.ashlar)
      g.shape('boulder',u,y+r(1,3.52),v,channel,r(4,9),r(4.21,7.24),tint(0x807769,r(.77,1.21)),M.schist,r(0,6))
    }
  }
  // Front bearing and split brass bush.
  g.box(0,axle*.5,z+9.41,7.68,axle,4.64,cobble,M.ashlar)
  g.box(0,axle-2.76,z+9.41,9.56,.93,5.11,0xb2a48a,M.concrete)
  g.box(0,axle-.24,z+9.41,7.72,4.37,4.57,dark,M.steel)
  g.box(0,axle+1.98,z+9.41,9.24,.82,5.01,copper,M.copper)
  g.cyl(0,axle,z+11.82,3.16,.96,brass,M.zinc,axis)
  g.cyl(0,axle,z+12.28,1.68,.28,iron,M.steel,axis)
  for(const s of sides)g.cyl(3.37*s,axle+2.63,z+9.41,.71,.57,brass,M.steel)
  return {pool:49.91*15.1*.0015,race:bedArea*.0025}
}

function flume(g:Shop){
  // A raised head-box feeds an overshot wheel. Keep the trough, bands,
  // posts and cast stream clear of the swept circle of the moving scoops.
  const run=(x:number)=>45.65-.045*x
  const z=wheelZ
  g.at([-51.83,0,z-3.09],0,()=>{
    g.box(0,12.3,0,16.1,28,18.2,0x867560,M.ashlar)
    g.box(0,39.17,0,16.1,26.1,18.2,0x704d33,M.timberWall)
    roof(g,52.23,16.1,18.2,6.23,0x734732,1.96)
    for(const t of sides)g.box(t*6.68,39.08,9.17,1.61,26.22,1.61,walnut,M.wood)
    g.box(0,32.25,10.39,16.8,4.78,1.11,dark,M.wood)
    g.sign(0,32.25,10.991,16.29,4.31,'ALTE MÜHLE',{ink:'#f4e2be',bg:'#34261c',font:'Georgia, serif',size:71,border:'#c4a265'})
    g.box(0,40.9,9.42,7.83,8.51,1.27,dark,M.wood)
    for(let i=0;i<6;i++)g.box(0,37.88+i*1.21,10.21,7.4,.66,.71,0x98744a,M.wood,[.29,0,0])
    for(const t of sides)g.box(5.07*t,15.35,11.28,.91,30.4,.88,dark,M.wood)
    for(let i=0;i<10;i++)g.box(0,1.75+i*3.09,11.28,10.2,.67,.77,0x885f3d,M.wood)
  })
  const x0=-45,x1=5.57
  for(const t of sides){
    const v=z+t*4.14
    g.beam([x0,run(x0)+1.82,v],[x1,run(x1)+1.82,v],4.52,0x573b28,M.wood,1.12)
    g.beam([x0,run(x0)+4.16,v],[x1,run(x1)+4.16,v],.74,oak,M.wood,1.29)
    for(let i=0;i<7;i++){
      const x=x1-2-i*7.23
      g.box(x,run(x)+1.88,v+t*.61,.74,4.79,.32,iron,M.steel)
      g.cyl(x,run(x)+.64,v+t*.83,.48,.39,bronze,M.zinc,axis)
    }
  }
  g.beam([x0,run(x0),z],[x1,run(x1),z],1.19,0x73482b,M.wood,8.74)
  const edge=(x:number,y:number,t:number):V3=>[x,y,z+t*3.66]
  const points=[[x0,run(x0)+1.82],[5.61,run(5.61)+1.82],[6.75,46.96],[7.8,46.42],[8.81,45.19],[9.32,43.13]]
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i]
    const uv=[[2.63,.24],[2.48,.34],[2.49,.31],[2.67,.22]]
    g.face([edge(x,y,1),edge(u,v,1),edge(u,v,-1),edge(x,y,-1)],0x497269,M.water,uv)
  }
  for(const t of sides){
    const v=z+4.12*t
    g.box(-32,23.6,v,2.27,47.62,2.21,walnut,M.wood)
    for(const s of sides)g.beam([-32,33.87,v],[-32+10.61*s,run(-32+10.61*s)-.5,v],1.47,oak,M.wood)
    g.box(-32,.17,v,5.61,2.85,4,0x7d796d,M.ashlar)
  }
  for(const y of [16.1,27.26,45.28])g.box(-32,y,z,2.49,1.94,11.22,walnut,M.wood)
  return points.slice(1).reduce((total,[x,y],i)=>
    total+Math.hypot(x-points[i][0],y-points[i][1])*7.32*.0025,0)
}

function landing(g:Shop,land:Relief){
  const r=rng(88375),sap=new Nursery(g,729)
  const height=(x:number,z:number)=>land.height(millX+x,millZ+z)-soil
  for(const z of [54.9,62.57]){
    g.box(-17.11,.96,z,49.16,1.58,2.05,walnut,M.wood)
    for(const x of [-38.3,-24,-9,4.86]){
      const floor=height(x,z)-3
      g.box(x,floor*.5,z,2.26,-floor+1.68,2.18,dark,M.wood)
      g.box(x,floor+3,z,4.22,4,4.34,0x968a76,M.ashlar)
    }
  }
  for(let j=0;j<20;j++){
    const x=-40.35+2.44*j
    g.box(x,2.08,58.51,2.37,.79,11.89,tint(0x986640,r(.8,1.08)),M.wood)
    for(const z of [54.94,62.56])g.cyl(x,2.48,z,.37,.11,iron,M.steel)
  }
  for(const x of [-40.68,-28.79,-16.93,-5.14,6.71]){
    g.box(x,5.46,63.14,1.19,8.23,1.24,walnut,M.wood)
    g.box(x,9.72,63.14,1.42,.41,1.42,iron,M.zinc)
  }
  for(const y of [5.93,9.1])g.box(-17.02,y,63.21,48.45,.71,1.13,oak,M.wood)
  for(let i=0;i<3;i++){
    const u=(-42.79-2.24*i),v=1.72-i*.74,b=height(u,58.52)-1
    g.box(u,(v+b)*.5,58.52,2.24,v-b,11.7,walnut,M.wood)
    g.box(u,v-.05,58.52,2.34,.363,11.96,0x88664a,M.wood)
  }
  // Flour sacks with short necks, twine, a stave barrel and metal hoops.
  for(const [x,z,h] of [[-33.12,55.28,6.24],[-29.9,55.47,6.11],[-32.07,58.74,5.83],[-35.85,58.1,6.64]]){
    const cloth=tint(0xd1b587,r(.77,1.06))
    g.shape('cornsack',x,2.48+h*.5,z,3.41,h,2.91,cloth,M.wood,[r(-.19,.1),r(0,6),r(-.121,.121)])
    g.cyl(x,2.48+h*.856,z,1.16,.32,0x8a532a,M.wood)
  }
  for(let i=0;i<14;i++){
    const a=i*TAU/14
    g.box(-21.44+2.26*Math.cos(a),5.44,55.9+2.26*Math.sin(a),.58,5.96,.96,
      tint(oak,r(.74,1.07)),M.wood,a)
  }
  g.cyl(-21.44,8.23,55.9,4.49,.22,walnut,M.wood)
  for(const y of [3.56,7.33])g.shape('turning',-21.44,y,55.9,5.3,.53,5.3,iron,M.rust)
  g.at([-10.2,2.47,58.41],-.92,()=>{
    g.shadow(0,.068,.05,5.46,4.97,.62)
    g.shape('turning',0,2.43,0,3.32,.47,3.32,0xa8744a,M.wood)
    for(const a of [0,TAU/3,2*TAU/3]){
      g.beam([Math.cos(a)*1.62,0,Math.sin(a)*1.62],[Math.cos(a),2.37,Math.sin(a)],.47,walnut,M.wood)
    }
  })
  // A hand-painted mill cat watches the cup. Tucked paws, saddle patch,
  // white bib and a tail that curls over a knot in the landing boards.
  g.at([-5.38,2.49,58.71],1.46,()=>{
    const ginger=0xb57338,milk=0xf1e3c9,tabby=0x8b4c24
    g.shadow(0,.053,0,2.24,2.81,.64)
    g.oval(0,.81,-.23,1.41,1.55,1.55,ginger,M.plaster)
    g.oval(0,1.46,.29,1.05,1.96,.97,ginger,M.plaster,[-.04,0,0])
    g.oval(0,1.46,.63,.77,1.25,.47,milk,M.plaster)
    for(const t of sides){
      g.oval(t*.38,.6,.63,.36,1.18,.43,ginger,M.plaster)
      g.oval(t*.38,.17,.77,.38,.32,.54,milk,M.plaster)
    }
    g.at([0,2.19,.34],[-.29,-.24,.03],()=>{
      g.oval(0,0,0,1.23,1.07,.99,ginger,M.plaster)
      g.oval(0,-.14,.389,.72,.52,.47,milk,M.plaster)
      g.oval(0,-.026,.611,.18,.12,.08,tabby,M.plaster)
      for(const t of sides){
        g.shape('cone',t*.36,.42,0,.46,.64,.36,tabby,M.plaster,zRoll(-.25*t))
        g.oval(t*.249,.059,.46,.163,.151,.114,iron,M.satin)
      }
    })
    const curl:V3[]=[[0,.45,-.64],[.43,.18,-1.2],[.93,.16,-1.26],[1.34,.17,-.91],[1.35,.2,-.39],[1.17,.29,-.12]]
    for(let i=1;i<curl.length;i++){
      g.tube(curl[i-1],curl[i],.32,i===5?milk:i%2?ginger:tabby,M.plaster)
      g.oval(...curl[i],.32,.32,.32,i===5?milk:ginger,M.plaster)
    }
  })
  for(let i=0;i<113;i++){
    const x=r(-60,-17),z=r(64.3,77.43)
    if(x< -43&&z<66.3||x> -31&&z>71)continue
    const y=height(x,z)
    const d=r(.75,3.12)
    if(i%6===0)g.shape('boulder',x,y-.22,z,d*1.4,d,d,tint(0x988673,r(.8,1.18)),M.schist,r(0,6))
    else sap.tuft(x,y-.37,z,d,16,tint(0x809239,r(.6,1.4)))
  }
}

export function mill(g:Shop,stage:Stage,land:Relief,updates:Update[]){
  let water=0,gel=0
  const part=g.kit('mill',[millX,soil,millZ],[109,79,94],()=>{
    // Box walls, with a real space for the motor on the lower floor.
    for(const t of sides){
      g.box(38.43*t,12,0,2.14,30,55,0x968675,M.ashlar)
      if(t===1){
        for(const s of sides){
          g.box(s*20,12,26.46,36,30,2.08,0x968675,M.ashlar)
          g.box(0,s<0?7.2:24.65,26.46,4,s<0?20.4:4.7,2.08,0x968675,M.ashlar)
        }
      }else g.box(0,12,-26.46,76,30,2.08,0x968675,M.ashlar)
    }
    for(const t of sides){
      g.box(t*26.6,35.64,0,25.8,17.67,55,0x6b4930,M.timberWall)
      g.box(0,35.64,21*t,30,17.67,13,0x6b4930,M.timberWall)
    }
    roof(g,44.28,79,55,18.57,0x6e4833,5.62)
    chimney(g,-19,52,13,12)
    for(const side of [0,1,2,3]){
      const w=side%2?55:79,d=side%2?79:55
      g.at([0,0,0],side*PI/2,()=>g.at([0,0,d/2+.01],0,()=>{
        if(side!==0)door(g,0,.28,10,15.91,dark,false)
        for(const t of sides){
          if(side!==0||t>0)windowFrame(g,t*w*.35,12,7.48,9.33,side+4,0x41493b)
          windowFrame(g,t*w*.343,34.46,6.52,7.71,8+side,0x68422a,true)
        }
      }))
    }
    const {pool,race}=outflow(g,land)
    water=pool
    gel=race+flume(g)
    landing(g,land)
  },0,1,undefined,'Alte-Muehle')
  part.materials=[{sku:'masonry',qty:.017},{sku:'stripwood',qty:2.97},{sku:'shed',qty:.018},{sku:'water',qty:water},
    {sku:'C1212',qty:gel},{sku:'rock',qty:1.16},{sku:'24-410',qty:.38}]
  const guest=person(g,[millX-10.2,soil+2.47,millZ+58.41],-.92,'coffee',0x365467,['水輪旁喝咖啡','Coffee break at the waterwheel'])!
  guest.key='Miller'
  guest.inspection={id:'inspect',name:guest.note!,eye:[millX-8,7,millZ+63],target:[millX-7.55,.34,millZ+58.6],fov:56,aperture:.015}
  rotor(stage,part,updates)
  drive(stage)
}
