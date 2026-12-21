import {Shop,M,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {PI} from '../../core/geometry.ts'
import {bench,person} from './life.ts'
import {sides,mincho,gable,fence} from './joinery.ts'

// Scale the secondary measurements from Kato's drawing against the 124 mm
// section between the joints. Keep the origin on the top of its base.
// +Z faces the track. The three LED boards share a single 23-001 kit.
const aisle=-23.29,ridge=7.391,wall=19.231
const timber=0x513525,light=0x79523b,rim=0x453026,ivory=0xe6dac2,steel=0x746e61

function sash(g:Shop,width:number,height:number,n:number){
  for(const s of sides){
    g.box(width*.5*s,0,0,.597,height+.25,.917,timber,M.wood)
    g.box(0,height*.5*s,0,width,.447,1.031,timber,M.wood)
  }
  g.box(0,0,0,width,height,.127,0x536264,M.glass)
  for(let i=1;i<n;i++)
    g.box(width*(i/n-.5),0,.079,i%2?.268:.42,height,i%2?.483:.71,light,M.wood)
  for(const y of [-.197,.235])g.box(0,height*y,.033,width,.301,.481,light,M.wood)
  g.box(0,-height*.5-.353,.285,width+.758,.553,1.76,rim,M.wood)
}
function panel(g:Shop,w:number){
  g.box(0,3.48,0,w,6.994,1,timber,M.wood)
  const n=Math.round(w/1.424),width=w/n
  for(let i=0;i<n;i++)g.box(width*(i+.5)-w/2,3.795,.473,width-.076,5.324,.374,
    tint(timber,1.04+.084*Math.sin(i*125+w)),M.wood)
  g.box(0,.397,0,w,.794,1.19,0xaa9c84,M.concrete)
  for(const y of [1.064,6.686])g.box(0,y,.066,w,.59,1.31,rim,M.wood)
  for(const y of [16.547,20.177])g.box(0,y,.175,w,.944,1.281,timber,M.wood)
  g.box(0,18.327,0,w,3.53,1,ivory,M.plaster)
}
function span(g:Shop,width:number,bays:number){
  panel(g,width)
  const d=width/bays
  for(let i=0;i<bays;i++){
    const x=d*(i+.5)-width/2
    g.at([x,11.747,0],0,()=>sash(g,d-.887,9.317,Math.ceil(d/3.133)))
  }
  for(let j=0;j<=bays;j++)g.box(j*d-width/2,10.47,0,1.187,20.95,1.38,timber,M.wood)
}
function passage(g:Shop,city:boolean){
  const c=city?0x86725d:timber
  for(const s of sides){
    g.box(s*10.12,10.087,.071,1.043,20.13,1.577,timber,M.wood)
    g.box(s*9.47,7.455,.641,.562,14.873,1.342,rim,M.wood)
    if(city){
      // Partly open sliding doors, with a brass pull on the inside stile.
      const x=s*9.291
      g.box(x,2.45,1.171,5.424,4.798,.476,c,M.wood)
      g.box(x,9.385,1.171,5.424,9.166,.185,0x667577,M.glass)
      for(const q of sides)g.box(x+2.617*q,7.352,1.18,.348,14.713,.717,c,M.zinc)
      for(const h of [4.99,11.149,14.374])g.box(x,h,1.155,5.62,.467,.696,c,M.zinc)
      g.box(x-s*2.19,7.167,1.619,.253,2.61,.421,0xd0af74,M.zinc)
    }
  }
  g.box(0,17.909,0,20.446,5.351,1.27,ivory,M.plaster)
  for(const y of [14.77,20.18])g.box(0,y,0,20.683,1.165,1.636,rim,M.wood)
  if(city){
    g.box(0,16.921,1.167,14.846,3.755,.664,0x453223,M.wood)
    g.sign(0,16.91,1.579,14.485,3.418,'みなせがわ',
      {bg:'#3c2b22',ink:'#f7e7be',font:mincho,size:74})
    for(const s of sides)g.tube([s*6.12,18.719,1.242],[s*1.489,20.592,.614],.081,steel,M.zinc)
  }else{
    g.box(0,16.836,.948,16.751,3.89,1.07,0x3b342a,M.wood)
    g.sign(0,16.843,1.528,16.252,3.597,'出口　改札口',
      {bg:'#eab54f',ink:'#1c2927',size:73,secondary:'Exit   •   Ticket gate'},0,1)
  }
}

function clock(g:Shop){
  g.cyl(0,0,.277,4.638,.881,0x39433c,M.zinc,[PI*.5,0,0])
  g.cyl(0,0,.753,4.163,.108,0xeee8cf,M.paper,[PI*.5,0,0])
  for(let j=0;j<12;j++)g.at([0,0,.85],[0,0,j*PI/6],()=>
    g.box(0,1.746,0,j%3?.084:.174,j%3?.298:.497,.074,rim,M.wood))
  for(const [a,d] of [[-2.071,1.564],[.932,1.143]])g.at([0,0,.948],[0,0,a],()=>
    g.box(0,d*.35,0,.137,d*1.25,.124,0x282824,M.steel))
  g.cyl(0,0,1,.333,.263,0x724235,M.zinc,[PI*.5,0,0])
}
function notice(g:Shop,w:number,h:number){
  g.box(0,0,.127,w+.622,h+.557,.379,0x725e46,M.wood)
  g.box(0,0,.364,w,h,.087,0xe5dec9,M.paper)
  g.sign(0,h*.38,.421,w-.526,h*.184,'時 刻 表',{bg:'#304852',ink:'#f1ede2',size:33})
  for(let j=0;j<9;j++){
    const y=h*(.221-j*.076)
    g.box(0,y,.438,w-.648,.076,.048,j%4?0xaaa18d:0x58534a,M.paper)
    for(let i=0;i<11;i++){
      const x=w*(.086*i-.42)
      if(Math.sin(i-j*3.293)>.488)continue
      g.box(x,y-h*.036,.456,w*(.043+.017*Math.sin(i+j)),h*.021,.052,i%4===1?0x983e36:0x546066,M.paper)
    }
  }
  for(const s of sides)g.box(s*w*.25,-h*.081,.474,.083,h*.715,.049,0x75746c,M.paper)
}

function office(g:Shop){
  // Public counter on the west wall of the stationmaster's office.
  g.at([-8.18,0,0],PI/2,()=>{
    const w=wall*2
    panel(g,w)
    g.box(0,7.065,0,w,.521,3.357,0x855e42,M.wood)
    for(const s of sides)g.box(s*7.71,6.098,.88,.481,1.41,1.595,rim,M.zinc)
    g.at([7.424,11.707,0],0,()=>sash(g,22.927,8.917,6))
    g.box(-11.66,11.607,0,14.662,9.28,1.23,0x63716a,M.stucco)
    g.at([-12.123,11.732,.666],0,()=>notice(g,11.841,7.781))
    g.at([-11.836,17.68,.853],0,()=>clock(g))
    g.box(6.69,17.818,1.189,17.463,3.619,.819,0x55605a,M.zinc)
    g.sign(6.69,17.825,1.629,17.018,3.243,'きっぷうりば',
      {bg:'#36504e',ink:'#fff5d3',secondary:'Tickets',size:83},0,1)
    g.box(6.59,7.49,1.46,3.863,.331,1.359,0x295651,M.satin)
    for(let i=0;i<3;i++)g.box(i*1.608-.276,8.472,1.04,1.344,2.374,.301,
      [0x9e493a,0xce873d,0x517a78][i],M.paper,[-.16,0,0])
  })
  // Work surfaces, ticket stock, a rubber stamp and the relay cabinet.
  g.box(1.992,3.085,14.42,13.51,6.073,6.348,0x776453,M.wood)
  g.box(1.992,6.25,14.42,13.836,.461,6.635,0xb6a784,M.wood)
  for(let i=0;i<3;i++)g.box(-1.17,6.625+i*.238,15.12,3.41,.266,1.864,
    i===2?0xe0c69f:0x975948,M.paper,i*.062)
  for(let i=0;i<6;i++)
    g.box(6.57-i*.614,8.035,16.1,.563,2.92+(i%2)*.2,1.78,[0x99613d,0xb1a580,0x54767b][i%3],M.paper)
  g.cyl(1.83,6.999,12.76,.879,1.037,0xb32e23,M.lacquer)
  g.oval(1.83,7.674,12.76,.637,.81,.637,rim,M.satin)
  g.box(15.886,9.917,0,1.24,19.854,38.477,0xd5c5a6,M.plaster)
  g.at([15.227,11.055,-.313],PI/2,()=>notice(g,18.919,9.69))
  g.box(19.012,6.999,12.15,5.006,14.001,13.111,0x696659,M.zinc)
  for(let j=0;j<13;j++)g.box(21.595,12.066-j*.521,11.487,.293,.264,7.891,0x393b35,M.dark)
  person(g,[-5.062,.077,6.951],PI*.53,'clerk',0x96afc3,['售票窗內的站員','Clerk at the ticket window'])
  person(g,[-12.229,.087,7.423],-PI*.5,'ticket',0xb84428,['詢問回程車次','Asking about the train home'])
  bench(g,24.744,0,-15.416)
  bench(g,40.097,0,-15.416)
  person(g,[25.521,0,-15.338],0,'read')
  g.box(43,3.242,6.425,7.231,6.484,14.218,0x6d5035,M.wood)
  g.box(43,6.549,6.425,7.624,.386,14.623,0xb08259,M.wood)
  g.box(44,7.891,6.426,5.228,2.334,8.158,0x575551,M.zinc)
  for(let i=0;i<4;i++)g.box(41.285,7.952,4.069+1.52*i,.263,1.976,.716,
    i===2?0xac4835:0x282c2b,M.satin)
}

function waitingRoom(g:Shop,stage:Stage){
  g.box(0,.005,0,98,.121,38.51,0x9a8e76,M.concrete)
  for(let i=0;i<7;i++)g.box(-48.3+i*6.684,.064,0,.078,.012,38.41,0x6a6357,M.asphalt)
  for(let i=-2;i<=2;i++)g.box(-28.66,.067,i*6.173,40.21,.014,.071,0x747061,M.asphalt)
  for(const [x,y,z,w,d] of [[aisle,.12,-.32,1.846,37.512],[-16.325,.114,6.714,12.12,1.937]]){
    g.box(x,y,z,w,.091,d,0xe5b946,M.satin)
    for(const j of sides)
      g.box(x+(d>w?j*.39:0),y+.044,z+(w>d?j*.382:0),d>w?.188:w,.092,w>d?.176:d,0xeecc66,M.paint)
  }
  for(const s of sides){
    const z=8.832*s
    bench(g,-46.344,.07,z,-PI/2)
    person(g,[-46.073,.07,z-.32],-PI/2,s<0?'read':'sit',s<0?0x23545c:0xb38c4a)
  }
  bench(g,-40.881,.063,16.348,PI,13.785)
  person(g,[-39.992,.063,16.256],PI,'sit')
  person(g,[-34.949,.071,-2.271],-.941,'bag',0x5c7059)
  person(g,[-19.24,.071,-9.432],2.934,'travel',0xbb9352)
  office(g)
  for(const x of [-37.82,-11.361,10.181,29.46])g.box(x,19.513,0,.972,1.28,38.86,timber,M.wood)
  g.box(0,20.522,0,100.044,.869,40.729,0xe4d9c1,M.plaster)
  const kit=g.catalog.add('23-001',g.world(0,19.74,0),[96,1,31],1)
  for(const x of [-24.6,2.739,33.97]){
    g.use(kit,()=>{
      g.box(x,19.753,0,3.657,.78,14.091,0x8e8573,M.steel)
      for(const s of sides)g.box(x+s*.711,19.29,0,.971,.444,13.314,0xffe6ad,M.lamp)
    })
    stage.light(g.world(x,17.817,0),31.53)
  }
  for(const s of sides){
    const yaw=s>0?0:PI
    for(const [u,w,n] of [[-41.356,15.556,1],[2.227,30.93,2],[33.15,30.977,2]])
      g.at([u,0,s*wall],yaw,()=>span(g,w,n))
    g.at([aisle,0,s*wall],yaw,()=>passage(g,s<0))
    g.at([s*48.681,0,0],-s*PI*.5,()=>span(g,2*wall,2))
    for(const q of sides)g.box(48.751*s,10.409,q*wall,1.761,20.798,1.759,rim,M.wood)
  }
}
function portico(g:Shop){
  g.at([aisle,0,-wall],PI,()=>{
    for(const s of sides){
      const x=s*11.394
      g.box(x,8.988,13.183,1.318,18.052,1.462,timber,M.wood)
      g.box(x,1.461,13.183,1.683,2.921,1.816,0x897f6c,M.concrete)
      g.box(x,17.631,7.683,1.243,1.165,17.625,light,M.wood)
      g.beam([x,13.132,13.183],[x,17.441,6.186],.867,timber,M.wood)
      g.beam([x,14.03,13.183],[x-s*4.722,17.532,13.183],.93,timber,M.wood)
    }
    g.box(0,17.462,13.183,24.77,1.137,1.338,rim,M.wood)
    g.at([0,0,9.364],PI/2,()=>gable(g,18.419,15.621,26.891,8.617,0x575652,timber))
    for(const s of sides)g.box(s*3.932,21.28,16.133,.702,4.919,4.404,rim,M.wood)
    g.box(0,21.302,18.186,12.087,5.417,.714,0x342820,M.wood)
    g.sign(0,21.36,18.564,11.701,5.114,'水 瀬 川 駅',
      {font:mincho,bg:'#f8ecd1',ink:'#271f19',secondary:'MINASEGAWA',border:'#a2937e',size:89},0,1)
    g.box(0,17.343,8.786,9.746,.722,.764,0xffedd4,M.lamp)
  })
  // Round post box with a raised cap, posting slot and collection notice.
  g.at([-40.728,0,-28.163],PI,()=>{
    g.cyl(0,.368,0,4.132,.735,0x757165,M.concrete)
    g.cyl(0,4.486,0,3.798,7.956,0xb52b19,M.satin)
    g.cyl(0,8.644,0,4.164,.984,0xbd321a,M.satin)
    g.oval(0,9.162,0,4.427,.755,4.427,0xc2351a,M.lacquer)
    g.box(0,7.45,1.914,2.648,.457,.476,rim,M.dark)
    g.box(0,7.853,1.987,2.933,.363,.973,0x9e281d,M.satin,[.22,0,0])
    g.sign(0,6.284,1.927,1.741,1.644,'〒',{bg:'#b82b1b',ink:'#fbf7ee',size:36})
    g.box(0,3.365,1.913,1.449,2.114,.147,0xebd4b7,M.paper)
    for(let j=0;j<6;j++)g.box(0,2.697+j*.257,1.997,.997,.102,.061,0x696059,M.paper)
  })
  bench(g,18.477,.036,-22.014,PI)
  bench(g,35.183,.036,-22.014,PI)
  person(g,[36.649,.053,-22.45],PI,'read')
  person(g,[-31.317,.03,-26.942],.892,'ticket',0x9b6748)
  person(g,[-15.111,.012,-31.776],2.93,'travel',0x367371)
  person(g,[1.771,.019,-28.545],-2.01,'walk',0x397775)
  person(g,[23.181,.012,-31.267],.691,'bag',0xb69955)
}

function platformSide(g:Shop,stage:Stage){
  const metal=0x625e55
  // A lean-to of corrugated sheet under the eaves, on four timber bents.
  const angle=.126
  g.box(0,19.788,29.264,122.812,.768,22.716,metal,M.zinc,[angle,0,0])
  for(let i=-60;i<=60;i++)
    g.box(i*1.018,20.238,29.264,.334,.37,22.768,tint(metal,1+.142*Math.cos(i*1.41)),M.zinc,[angle,0,0])
  g.box(0,18.187,40.529,122.979,1.067,.701,tint(metal,.81),M.zinc)
  g.tube([-61.374,18.338,40.944],[61.374,18.338,40.944],.582,steel,M.zinc)
  const line=36.458
  for(const x of [-46.41,-15.51,15.51,46.41]){
    g.box(x,9.047,line,1.151,18.158,1.198,timber,M.wood)
    g.box(x,.502,line,1.744,1.003,1.777,0xa49b88,M.concrete)
    g.box(x,18.756,29.551,1.176,1.081,21.675,timber,M.wood,[angle,0,0])
    for(const s of sides)g.beam([x,13.847,line],[x+s*4.448,17.812,line],.758,timber,M.wood)
    g.beam([x,13.789,line],[x,18.27,line-6.719],.712,timber,M.wood)
    g.box(x,9.914,line+.647,1.43,7.017,.174,0x183974,M.satin)
    g.sign(x,9.914,line+.764,1.297,6.933,'みなせがわ',{bg:'#163868',ink:'#fcf8e2',size:56})
  }
  for(let j=-9;j<=9;j++)
    g.box(j*6.683,19.084,29.564,.674,.722,21.811,timber,M.wood,[angle,0,0])
  for(const h of [line,28.9,21.57])
    g.box(0,17.562+(line-h)*.126,h,122.33,1.114,1.096,timber,M.wood)
  for(const x of [-25.565,23.727]){
    g.box(x,17.455,28.873,13.376,.849,1.756,steel,M.zinc)
    g.box(x,16.966,28.873,12.614,.534,1.317,0xfff5d7,M.lamp)
    stage.light(g.world(x,15.21,29.791),-34.042)
  }
  for(const x of [-5.269,1.371]){
    g.box(aisle+x,3.14,22.686,.747,6.28,6.815,timber,M.wood)
    g.box(aisle+x,6.58,22.686,1.389,.634,7.224,rim,M.wood)
    g.box(aisle+x,6.87,26.003,1.425,.397,.627,0x9e8055,M.zinc)
  }
  for(const s of sides){
    for(const x of [aisle+9.959*s,s*55.316])fence(g,x,0,23.262,x*s>40?12.75:4.61,6.491,timber,0,3.077)
    g.tube([s*50.231,.637,19.861],[s*50.231,20.072,19.861],.686,steel,M.zinc)
    g.tube([s*50.231,20.072,19.861],[s*50.231,20.933,25.779],.676,steel,M.zinc)
  }
  g.at([17.481,0,wall+3.038],0,()=>{
    // A projecting window over the lever frame.
    g.box(0,3.375,0,14.877,6.75,5.843,timber,M.wood)
    g.at([0,11.347,2.83],0,()=>sash(g,14.583,9.114,5))
    for(const s of sides)g.at([s*7.191,11.288,0],s*PI/2,()=>sash(g,5.661,9.123,2))
    g.box(0,17.269,0,14.873,2.867,6.167,timber,M.wood)
    for(let i=0;i<6;i++){
      const x=i*1.862-4.655
      g.tube([x,6.638,.057],[x,9.033,.642],.317,steel,M.zinc)
      g.oval(x,9.237,.686,.517,.809,.517,i%3?0x773024:0x29333e)
    }
  })
}

export function stationBuilding(g:Shop,stage:Stage){
  // The measured envelope includes the projecting stairs, not a 97.3 mm
  // rectangular slab. Compress the rise to suit a paved, raised forecourt.
  const depth=19.451
  g.box(0,-6.679,-3.753,124,13.354,50.877,0xb8ab94,M.concrete)
  for(const s of sides){
    for(let i=0;i<9;i++)g.box(s*61.07,.072,i*5.555-25.623,1.838,.146,5.461,0xb7ad96,M.concrete)
    const start=aisle+s*12.489,space=61.918-start*s,n=Math.round(space/6.04),step=space/n
    for(let i=0;i<n;i++)g.box(start+(i+.5)*step*s,.067,-28.052,step-.097,.154,1.883,0xbdb49e,M.concrete)
  }
  for(let j=0;j<8;j++){
    const step=depth/8,u=-48.65+(j+.5)*step,h=(j+1)*(6.07-2.005)/8
    g.box(aisle,-4.065+h*.5,u,24.939,h,step+.011,0x9e9485,M.concrete)
    g.box(aisle,-4.065+h-.061,u-step*.5+.191,24.718,.137,.393,0xd4c5ad,M.concrete)
  }
  for(const s of sides)
    g.box(aisle+12.19*s,-1.984,-38.826,.81,.883,19.515,0xc1b595,M.concrete,[-.208,0,0])
  g.at([0,0,ridge],0,()=>{
    waitingRoom(g,stage)
    portico(g)
    platformSide(g,stage)
    gable(g,21.461,106.187,51.647,10.513,0x525250,timber)
    stage.light(g.world(aisle,14.773,-27.21),34.288)
  })
}
