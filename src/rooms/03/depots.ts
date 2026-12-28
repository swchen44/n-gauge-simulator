import {PI,type V3,rng} from '../../core/geometry.ts'
import {M,tint,type Shop} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {person,type Action} from '../01/figures.ts'
import {platforms,type Platform} from './sites.ts'
import {height,benchSeat,stationBoard,stationClock,instructions,railing,timber,iron,cream} from './veranda.ts'
import {gable,lattice,door,depotHouse,post,lantern} from './architecture.ts'

const sides=[-1,1],rust=0x814424,stone=0xa79c8d
function paved(g:Shop,t:Platform){
  const {edge,back,length,at,id}=t
  const oak=['shenmu','dulishan','first','second','pingzhena','mulu','duigaoyue'].includes(id)
  const n=Math.ceil(length/(oak?2.24:t.curved?7:16))
  const y=height,paint=oak?0x956f4e:id==='jiaoliping'?0x6a6b63:id==='fenqihu'?0xb29673:0xaaa597
  for(let j=0;j<n;j++){
    const a=length*(j/n-.5),b=length*((j+1)/n-.5)
    const band=(l:number,r:number,v:number,c:number,m:number)=>g.face([at(a,v,l),at(a,v,r),at(b,v,r),at(b,v,l)],c,m)
    band(-back,-edge,y,tint(paint,1+.047*Math.sin(57*j)),oak?M.wood:M.platform)
    if(oak){
      g.beam(at(a,y,-back),at(a,y,-edge),.076,0x4d3e28,M.wood)
      if(j%6===1)for(const d of [-back+2.46,-edge-1.83]){
        const q=at(a,y-1,d)
        g.box(q[0],q[1]-8,q[2],2.36,16,2.36,0x574530,M.wood,t.poseAt(a).a)
      }
    }
    if(!oak||id==='shenmu'){
      band(-edge-1.27,-edge-.37,y+.081,0xedb53b,M.concrete)
      if(!oak)band(-edge-5.3,-edge-3.38,y+.073,0xe7b644,M.tactile)
    }
    for(const w of [-edge,-back]){
      const m=oak?M.wood:M.platformWall
      g.face([at(a,oak?y-1.88:-14,w),at(b,oak?y-1.88:-14,w),at(b,y,w),at(a,y,w)],oak?0x5a3e2a:0x877f71,m)
      if(!oak)g.beam(at(a,y-.56,w),at(b,y-.56,w),1.17,0xc1b6a2,M.concrete)
    }
  }
  for(const end of sides){
    const u=length*end*.5
    g.face([at(u,oak?y-1.88:-14,-back),at(u,y,-back),at(u,y,-edge),at(u,oak?y-1.88:-14,-edge)],oak?0x664a36:0x857f74,oak?M.wood:M.platformWall)
    if(id==='chiayi'||id==='fenqihu'||id==='zhuqi'||id==='beimen'){
      g.at(at(u,height,-edge-9),t.poseAt(u).a,()=>{
        for(let j=0;j<10;j++)g.box(end*(1.22+j*2.29),-j*1.17-.71,0,2.31,1.48,13.79,0x988b79,M.concrete)
        for(const s of sides)railing(g,[0,0,s*6.6],[22.21*end,-11.45,s*6.6],5.72,iron,6.21,true)
      })
    }
  }
}
function chiayi(g:Shop,stage:Stage){
  const c=0xe5dbc3,brown=0xab673c
  for(const k of sides){
    g.at([0,33.9,-32+k*11.62],[-k*.183,0,0],()=>{
      g.box(0,0,0,396,1.03,24.47,0x797e79,M.zinc)
      for(let i=-60;i<=60;i++)g.box(i*3.28,.54,0,.2,.32,24.54,0x9d9f99,M.zinc)
      g.box(0,-.29,12.36*k,396.6,2.1,.85,c,M.steel)
      g.box(0,-1.39,12.74*k,396.75,.83,1.22,0x846850,M.zinc)
      for(const dz of [1.27,8.15,10.4])g.box(0,-1.29,k*dz,396,1.43,.88,tint(c,.81),M.steel)
    })
  }
  g.box(0,31.2,-32,396,1.66,2.24,0x8e826b,M.zinc)
  for(let x=-180;x<=180;x+=36){
    g.at([x,0,-32],0,()=>{
      g.cyl(0,14.74,0,2.1,29.7,c,M.zinc)
      g.cyl(0,4.14,0,2.23,8.28,brown,M.satin)
      g.cyl(0,1.31,0,2.69,2.62,0x5b5043,M.steel)
      g.shadow(0,.07,0,7.43,8.37,.7)
      for(const h of [8.23,19,22.7,27.9])g.cyl(0,h,0,2.5,.41,tint(c,.73),M.zinc)
      for(const k of sides){
        let a:V3=[0,17.5,0]
        for(let i=1;i<=7;i++){
          const u=i/7,p:V3=[0,17.5+16.5*Math.sin(u*1.42),k*21.86*(1-Math.cos(u*PI/2))]
          g.beam(a,p,.77,c,M.steel,1.02)
          a=p
        }
        g.beam([0,30,0],[0,34.37,k*23.43],1.15,c,M.steel,1.04)
        for(let i=1;i<6;i++){
          const z=i*3.51
          g.beam([0,29.81+.187*z,k*z],[0,23.7+Math.sqrt(z)*2.03,k*(z-1.89)],.39,c,M.steel)
        }
        g.beam([0,21.6,0],[k*8.08,30.65,0],.53,tint(c,.86),M.steel)
        g.box(0,30.3,k*13.13,14,.62,1.52,iron,M.zinc)
        g.box(0,29.93,k*13.13,13.55,.44,1.33,0xffedc3,M.lamp)
      }
      if(x%72===0){
        g.at([.19,20.69,5.2],PI*.5,()=>{
          g.box(0,0,0,5.08,7.83,.82,0x54544e,M.zinc)
          for(const k of sides)g.sign(0,0,.45*k,4.78,7.56,'1',{size:73,ink:'#36456b',bg:'#ede8dc',secondary:'月台'},k<0?PI:0,1)
          g.box(4.21,3.46,0,5,.32,.32,iron,M.steel)
        })
      }
    })
    stage.light(g.world(x,25,-22),48)
  }
  for(const x of [-141,-46,74,143]){
    instructions(g,x,20.2,-24,0,'嘉 義  ・  林 鐵','CHIAYI   •   ALISHAN FOREST RAILWAY',36.5)
    for(const k of sides)g.tube([x+k*15,22,-24],[x+k*15,32.7,-24],.45,0x704a32,M.steel)
  }
  for(const x of [-166,-120,-57,55,122,163])benchSeat(g,x,0,-40,0,0x67432f)
  stationClock(g,108,15.72,-30.61,0,1.09)
}
function beigang(g:Shop,stage:Stage){
  const steel=0x858d88
  // The old timber shed at Beimen is separated from the passenger
  // canopy by the two sidings, as at the edge of the log yard.
  gable(g,0,25,-29,186,39,7.1,0x94918a,0x6b706b,0,true)
  for(let x=-87;x<=87;x+=29){
    for(const s of sides){
      const z=-29+s*11.9
      g.box(x,12.5,z,1.05,25,1.12,steel,M.steel)
      g.beam([x,20,z],[x,25,-29+5*s],.67,steel,M.steel)
      g.beam([x,23.18,-29],[x,30.82,-29],.51,cream,M.steel)
      g.beam([x,23.18,z],[x,29.94,-29],.59,cream,M.steel)
    }
    g.box(x,23.3,-29,1.08,.95,35.1,0x75817a,M.zinc)
    g.box(x,22.64,-29,1.24,.37,12.3,0xffe5b0,M.lamp)
    stage.light(g.world(x,19,-29),34)
  }
  for(const u of [-58,0,57])benchSeat(g,u,0,-36.12)
  stationBoard(g,0,19.3,-21.8,0,'北 門','Beimen',31,false)
}
function beams(g:Shop,stage:Stage,t:Platform){
  const {id,back,stop,length}=t,log=id==='dulishan',narrow=['first','second','pingzhena'].includes(id)
  if(narrow)return
  const w=Math.min(id==='shenmu'?132:68,length*.49)
  const z=-back+(log?12:11),wood=log?0x986237:id==='duigaoyue'?0x613c24:0x7f4126
  gable(g,0,19.91,z,w+8,26,6.33,id==='shenmu'?0x514a40:0x494443,0x513022,0)
  const n=Math.ceil(w/31)
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    for(const k of sides){
      post(g,x,19.8,z+9*k,wood,1.6)
      g.beam([x,15.51,z+k*9],[x,21.27,z+k*2],.89,wood,M.wood)
      g.box(x,20,z,1.34,.95,25.32,tint(wood,.91),M.wood)
    }
    if(i!==n)benchSeat(g,x+w/(2*n),0,z-5)
  }
  g.box(0,18.48,z+9,w+1.81,2.1,1.73,tint(wood,.92),M.wood)
  if(log){
    for(let i=0;i<9;i++){
      const y=1+i*1.81
      g.tube([-w*.5-1.9,y,z-9],[w*.5+1.9,y,z-9],2.03,tint(wood,.99+.083*Math.sin(i*27)),M.wood)
      for(const k of sides)g.tube([k*w/2,y,z-11],[k*w/2,y,z+10],1.87,tint(wood,1.18),M.wood)
    }
  }
  g.box(0,17.72,z+10.26,20,4.27,1.07,0x59311c,M.wood)
  g.sign(0,17.72,z+10.86,19.42,3.96,stop.title[0]+'車站',{size:61,bg:'#522c1d',ink:'#f5d291'},0,1)
  g.box(0,18.6,z,10.41,.41,1.53,cream,M.lamp)
  stage.light(g.world(0,17.66,z),31)
}

function lunch(g:Shop,stage:Stage){
  const cherry=0x942e1d,linen=0xeed6ae
  g.kit('lunch',[51,0,-29],[29,19,14],()=>{
    g.shadow(0,.08,0,35,15,.72)
    for(const x of [-10,10])for(const z of [-4,4]){
      g.cyl(x,1.36,z,2.72,.79,iron,M.satin,[PI/2,0,0])
      g.cyl(x,1.36,z,1.69,1,0xaaa998,M.zinc,[PI/2,0,0])
      g.box(x,10.96,z,.68,12.86,.72,timber,M.wood)
    }
    g.box(0,4.21,0,24.1,4.38,8.27,0xa96232,M.timberWall)
    g.box(0,6.61,0,26.17,.52,11.87,0xc19c69,M.wood)
    g.sign(0,4.16,4.21,16.91,3.13,'奮 起 湖 便 當',{size:86,ink:'#ffe5ad',bg:'#983822',border:'#eaca8e'})
    for(let i=-4;i<=4;i++)g.box(2.94*i,16.81,0,2.95,.41,14.6,i%2?cherry:linen,M.satin,[.194,0,0])
    for(let i=-4;i<=4;i++){
      g.box(2.94*i,14.71,7.05,2.93,2.23,.37,i%2?cherry:linen,M.satin)
      g.oval(2.94*i,13.62,7.05,2.93,1.52,.29,i%2?cherry:linen,M.satin)
    }
    g.box(0,17.25,3.72,21.6,4.17,.46,timber,M.wood)
    g.sign(0,17.25,4.01,21.02,3.86,'奮 起 湖 便 當',{bg:'#fee5ab',ink:'#81231b',size:95},0,1)
    for(let i=0;i<5;i++)for(let j=0;j<2+i%3;j++){
      const x=-9+i*3.39,y=7.19+j*.89
      g.box(x,y,2,2.91,.83,2.17,0xb7804a,M.wood)
      g.box(x,y+.41,2,3.02,.17,2.38,0xe0c495,M.wood)
      g.box(x,y+.01,2,.97,1.03,2.4,0xad3825,M.paper)
      g.box(x,y+.02,2,3.09,1.04,.1,0xf4ead2,M.paper)
    }
    g.cyl(9,9.1,1,4.29,4.41,0x9e9991,M.steel)
    g.cyl(9,11.38,1,4.78,.51,0xc4bdb2,M.steel)
    g.box(9,11.92,1,1.43,.43,.89,iron,M.satin)
    g.at([5.48,8.87,4.2],[-.18,0,0],()=>{
      g.box(0,0,0,3.29,3.81,.27,timber,M.wood)
      g.sign(0,0,.17,3,3.42,'熱賣',{size:57,bg:'#efe1c5',ink:'#b63319',vertical:true})
    })
    lantern(g,stage,-12.17,11.97,3.41,'福')
    person(g,[.67,0,-7.41],-.24,'vendor',0xf9ebdc)
    person(g,[-6.6,0,8.46],-2.84,'ticket',0x528a85)
    person(g,[-11.34,0,8.5],-2.31,'child',0xe7af5b)
  })
}
function fenqihu(g:Shop,stage:Stage){
  g.at([-48,0,-52.5],0,()=>depotHouse(g,stage,'奮起湖車站','FENQIHU',113,32,0x7d4126,0x502f22,0x443f38))
  const white=0xc0bfb4
  for(const s of sides){
    g.box(-49,23.46,-25+6.04*s,196,1.31,12.5,0x787e7a,M.zinc,[-.198*s,0,0])
    g.box(-49,24.35,-25+12*s,196.45,1.81,.81,white,M.steel)
  }
  for(let i=-4;i<=4;i++){
    const x=-49+i*22.2
    g.box(x,10.86,-25,1.71,21.87,1.71,white,M.steel)
    g.box(x,2.93,-25,1.92,5.89,1.92,0x818a85,M.concrete)
    for(const s of sides)g.beam([x,19.51,-25],[x,23.54,-25+s*11.27],1.03,white,M.steel)
    g.box(x,20.94,-20,.89,.43,6.11,cream,M.lamp)
    if(i%2===0)stage.light(g.world(x,19,-20),31.2)
  }
  stationBoard(g,-60,17,-22,0,'奮起湖','Fenqihu',1403,false,25.5)
  stationClock(g,-49,15.9,-23.6)
  lunch(g,stage)
  for(const x of [-168,-127,17,116,158])benchSeat(g,x,0,-43)
}

function logHall(g:Shop,stage:Stage,name:string,en:string,upper:boolean){
  const cedar=0x8c4e2d,wood=0x5f3926
  const w=upper?216:122,front=-43,dim=upper?7:5
  g.box(0,21,-62,w,42,34,0x975638,M.timberWall)
  g.box(0,1.38,-61,w+1.21,2.75,38,0x8f8071,M.ashlar)
  for(let i=0;i<dim;i++){
    const x=w*((i+.5)/dim-.5)
    if(i===Math.floor(dim/2))door(g,x,-44.6,wood,true,18,16.53)
    else lattice(g,x,10.43,-44.83,w/dim-4.05,10.21,wood,5,2,!!(i%2))
    lattice(g,x,31.84,-44.8,w/dim-5.12,13.44,wood,4,3,i%2===0)
  }
  for(let i=0;i<=dim;i++){
    const x=w*(i/dim-.5)
    post(g,x,43.2,front,wood,2.21)
    post(g,x,42.8,-24.5,cedar,2.16)
    for(const s of sides)for(const h of [19,40])g.beam([x,h-6.3,-24.5],[x+s*7.3,h,-24.5],1.28,cedar,M.wood)
    if(i!==dim)stage.light(g.world(x+.5*w/dim,17.2,-28),38.5)
  }
  for(const z of [-78.5,-43,-24.5])g.box(0,19.94,z,w+11,2.63,2.79,wood,M.wood)
  g.box(0,21.53,-34,w+8,1.29,25.1,0x9e714e,M.wood)
  railing(g,[-w/2,22.36,-24],[w/2,22.36,-24],13,cedar,7.31)
  for(const s of sides){
    g.at([w/2*s,0,-62],-s*PI/2,()=>{
      for(const y of [11,32])lattice(g,0,y,.1,22,11.35,wood,5,3)
    })
    railing(g,[w*.5*s,22.36,-24.5],[w*.5*s,22.36,-42],9,cedar,7.31)
    g.box(0,42.66,-51+s*16,w+9,1.52,33.52,0x554d40,M.roof,[s*.257,0,0])
  }
  gable(g,0,42.81,-51,w+14,66,10,0x564b43,wood,cedar,true)
  for(const t of upper?[-1,0]:[0]){
    g.at([t*43,39,-39],PI/2,()=>{
      gable(g,0,4.41,0,53,48,12.4,0x615545,wood,0,true)
      g.box(23,4,0,1.5,1.63,46,cedar,M.wood)
      g.box(23,10.43,0,1.61,11.72,1.5,cedar,M.wood)
      for(const s of sides)g.beam([23,4.21,s*13],[23,14,0],1.19,cedar,M.wood)
    })
  }
  const wsign=upper?76:58
  g.box(0,19.72,-20,wsign,6.68,1.93,0x472917,M.wood)
  g.sign(0,19.72,-18.99,wsign-.88,6.08,name+'車站',{size:103,ink:'#fce7b5',bg:'#45291f',secondary:en+'   •   ALISHAN FOREST RAILWAY'},0,1)
  for(const s of sides)benchSeat(g,s*(w*.5-10),0,-37.12)
}

function hall(g:Shop,stage:Stage,t:Platform){
  const {id,stop,back}=t
  switch(id){
    case 'chiayi':return chiayi(g,stage)
    case 'beimen':return beigang(g,stage)
    case 'fenqihu':return fenqihu(g,stage)
    case 'alishan':case 'zhaoping':return logHall(g,stage,stop.title[0],stop.title[1].toUpperCase(),id==='alishan')
    case 'zhuqi':{
      g.at([-14,0,-58],0,()=>depotHouse(g,stage,'竹崎車站','ZHUQI',79,36,0x52babc,0xafddd5,0x433f3d))
      for(const s of sides){
        for(let i=0;i<3;i++){
          const x=28+i*16.3,z=-47.04+13.4*s
          post(g,x,19.07,z,0x86d1c3)
          g.beam([x,15,z],[x,18.5,z-s*6.97],.69,0xbbefe0,M.wood)
        }
      }
      for(let i=0;i<10;i++)g.box(23+i*4.8,19.74,-48,.53,.72,35.2,0xf1fff0,M.satin)
      g.box(44,19.43,-48,44.32,.41,35.28,0x91cdbf,M.glass)
      for(const z of [-33.61,-60.4])g.box(44,18.96,z,44.53,1.15,1.33,0x79b6ae,M.wood)
      benchSeat(g,42,0,-57)
      break
    }
    case 'mulu':case 'zhangnaoliao':case 'luman':case 'jiaoliping':case 'shuisheliao':case 'duolin':case 'shizilu':{
      const white=id==='zhangnaoliao'||id==='duolin'||id==='shizilu',small=id==='mulu'||id==='duolin'
      const d=small?18:id==='luman'?31:22
      const width=small?34.2:id==='luman'?79:56.5
      g.at([0,0,-back+d/2+4],0,()=>{
        depotHouse(g,stage,stop.title[0]+(small?'站':'車站'),stop.title[1],width,d,white?0xdbcdb3:0x814a2e,white?0x554c3f:0x59341f,id==='duolin'?0x80908b:0x453f39,white)
        if(id==='zhangnaoliao'){
          g.box(0,28,-3.2,41,14.79,18,0xd8cbb7,M.stucco)
          for(const x of [-11,11])lattice(g,x,31,5.92,12.3,5.2,iron,3,1)
          g.box(0,35.76,-3.2,44.72,1.03,20,0x776555,M.zinc)
        }
      })
      break
    }
    default:beams(g,stage,t)
  }
}

export function depots(g:Shop,stage:Stage){
  const random=rng(1912)
  for(const t of platforms){
    const {length,back,edge,at,id,a,stop}=t
    const part=g.catalog.add('stop-'+id,at(0,0,-(edge+back)*.5),[length,t.h,back-edge],1,a)
    g.use(part,()=>{
      paved(g,t)
      g.along({...t.poseAt(0),y:t.p.y+height},()=>hall(g,stage,t))
      const sign=(u:number)=>{
        const z=id==='chiayi'||id==='beimen'?-39:id==='first'||id==='second'?-22:Math.max(-back+3,-34)
        stationBoard(g,...at(u,height,z),t.poseAt(u).a,stop.title[0],stop.title[1],stop.altitude)
      }
      sign(length*.391)
      if(length>166)sign(-length*.411)
      if(id==='first'||id==='second'){
        railing(g,at(-45,height,-24),at(45,height,-24),12,0x664026)
        g.at(at(-21,height,-19),a,()=>{
          g.box(0,6,0,1.56,12,1.66,0x5b5a51,M.zinc)
          g.box(0,13,0,7.52,7.52,.85,0x111915,M.satin,[0,0,PI/4])
          g.sign(0,13,.47,5,5,id==='first'?'一':'二',{size:44,bg:'#111915',ink:'#fff2d3'})
          g.box(0,1,0,2.75,2,2.75,0x74736a,M.concrete)
        })
        return
      }
      if(id==='shenmu'){
        for(const k of sides)railing(g,at(70*k,height,-back+1),at(194*k,height,-back+1),13.4)
      }
      const busy=['chiayi','beimen','alishan','fenqihu'].includes(id)
      const qty=busy?13:stop.dwell?6:id==='zhaoping'?5:2
      const acts:Action[]=['walk','wait','camera','bag','travel','phone']
      for(let i=0;i<qty;i++){
        const u=(i+.5-qty*.5)*length*.78/qty+random(-3,3)
        if(id==='fenqihu'&&u>24&&u<110)continue
        const z=-edge-random(5.52,id==='beimen'||id==='alishan'?9.69:11.16)
        const act=stop.dwell&&i===1?'guard':acts[Math.floor(random(0,acts.length))]
        person(g,at(u,height,z),t.poseAt(u).a+random(-1.29,1.23),act)
      }
      if(id!=='beimen'){
        const u=length*.5-6
        g.at(at(u,height,-back+5),t.poseAt(u).a,()=>{
          g.cyl(0,12,0,.66,24,iron,M.zinc)
          g.cyl(0,1.48,0,1.27,2.93,0x827a67,M.concrete)
          g.tube([0,23.8,0],[0,25.17,6.82],.42,iron,M.steel)
          g.box(0,25,6.42,1.67,.71,4.1,iron,M.zinc)
          g.box(0,24.53,6.43,1.51,.34,3.61,0xffe4a4,M.lamp)
          stage.light(g.world(0,22,6.42),34.31)
        })
      }
    })
  }
}
