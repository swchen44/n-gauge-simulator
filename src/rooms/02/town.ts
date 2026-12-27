import {lampParts,slattedSeat} from './fittings.ts'
import {PI,rng} from '../../core/geometry.ts'
import {Shop,M} from '../../render/workshop.ts'
import {market} from './market.ts'
import type {Stage} from '../../render/stage.ts'
import {person,type Action} from './travellers.ts'
import {car} from '../01/vehicles.ts'
import {plate,postbus,stop,oldtimer} from './postauto.ts'
import {Nursery} from '../01/planting.ts'
import {squareFloor as soil,Relief} from './relief.ts'
import {sides,linen,lantern,flowerbox} from './craft.ts'
import {fountain} from './fountain.ts'
import {benchSeat} from './stations.ts'
import {cafe} from './terrace.ts'
import {mill} from './mill.ts'
import type {Update} from '../../render/rails.ts'
import {church} from './landmarks.ts'
import {merchant,chalet} from './houses.ts'
import {planter} from './gardens.ts'

const road=soil+.49,walk=road+.98,plaza=walk+.12
const paint=0xe0d6ac,curb=0xa69a87,asphalt=0x636466
const crossings=[-1036,-844,-728]
function street(g:Shop){
  function link(x:number,z:number,w:number,d:number,major=false){
    const across=w>d,L=Math.max(w,d),D=Math.min(w,d)
    const part=g.kit('dorf',[x,road,z],[L,1.69,D],()=>{
      g.box(0,across?-.591:-.67,0,L,1.19,D,asphalt,M.asphalt)
      for(const side of sides){
        // Both sides of the two cross streets open onto the square lanes.
        const cuts=across&&z>0&&major&&side>0?[[-248,-69.3],[32.1,248]]:
          across&&major&&(z>0?side<0:side>0)?[[-206,80],[109.5,206]]:
          !across&&x===-1124&&side>0?[[-L/2,39.6],[69,L/2]]:[[-L/2,L/2]]
        for(const [a,b] of cuts)g.box((a+b)/2,.077,side*(D/2-1.31),b-a,.11,.51,0xdcd7b9,M.paint)
        for(let i=20;i<L;i+=43){
          const u=i-L/2
          g.box(u,.08,(D/2-2.68)*side,3.54,.14,1.65,0x343833,M.dark)
          for(let k=-3;k<=3;k++)g.box(u+k*.42,.19,(D/2-2.68)*side,.15,.13,1.41,0x77786c,M.zinc)
        }
      }
      if(major)for(let k=-L/2+29;k<L/2-15;k+=29.4){
        if(across&&(Math.abs(k)>199||Math.abs(k-95)<22||
          z>0&&crossings.some(t=>Math.abs(t-x-k)<18)))continue
        g.box(k,.071,0,13.4,.12,.59,paint,M.paint)
      }
      if(major&&across&&z>0)for(let k=0;k<12;k++){
        g.box(-64.8+k*8.4,.158,16.445,11.89,.088,.791,0xe4b036,M.paint,(k%2?1:-1)*Math.atan(7.57/8.4))
      }
    },across?0:PI/2,L*D/1e6)
    part.materials=[{sku:'road',qty:L*D*1.09e-6}]
  }
  function pav(x:number,z:number,w:number,d:number,h=walk){
    const across=w>d,L=Math.max(w,d),D=Math.min(w,d),edge=Math.ceil(L/12.8)
    const part=g.kit('dorf',[x,h,z],[L,2.7,D],()=>{
      g.box(0,-1.28,0,L,2.56,D,0xb1a58e,M.setts)
      for(const t of sides){
        for(let i=0;i<edge;i++)g.box(-L/2+(i+.5)*L/edge,-.621,t*(D/2-.61),
          L/edge-.137,1.36,1.24,curb,M.concrete)
      }
    },across?0:PI/2,L*D*1e-6)
    part.materials=[{sku:'masonry',qty:L*D*1.12e-6}]
  }
  link(-897,397,496,43,true)
  link(-1124,100.75,42,549.5,true)
  link(-670,100.75,42,549.5,true)
  link(-897,-195,496,42,true)
  link(-802,100.75,29,549.5)
  link(-1206,155,121,29)
  pav(-960,364.8,280,21.2)
  pav(-740,364.8,92,21.2)
  pav(-900,431.25,465,25.26)
  for(const x of [-1095,-699,-641])pav(x,99,15.72,546.21)
  pav(-1153,-16.91,15.72,314.82)
  pav(-1153,271.13,15.72,203.26)
  for(const x of [-823,-781])pav(x,99,11.82,546.21)
  pav(-898,-224,486,15.68)
  pav(-986,-166,189,15.46)
  pav(-742,-166,67,15.46)
  pav(-958,111,218,241,plaza)
  pav(-964,245,240,27.4,walk+.061)
  pav(-1077,140,26,68,walk+.071)
  pav(-840,112,23,62,walk+.078)
  pav(-950,-36.6,52,55,walk-.05)
  pav(-963,349.1,276,11,walk+.093)
  pav(-735,348.25,95,13,walk+.093)
  // Swiss pedestrian crossings use yellow bars.
  for(const x of crossings){
    const mark=g.catalog.add('dorf',[x,road,397],[21,1,42],.00023)
    g.use(mark,()=>{
      for(let k=-4;k<=4;k++)g.box(x,.18+road,397+k*4.61,20.68,.091,2.31,0xdfac32,M.paint)
      for(const s of sides)g.box(x-s*16.48,road+.157,397+s*10.52,1.17,.081,18.91,linen,M.paint)
    })
  }
}
function shops(g:Shop,stage:Stage){
  const front:[number,string,string,number,number,number,string|undefined,number,number,'gable'|'inn'|'timber'|'mansard'][]=[
    [-1059,'Bäckerei','BROT   &   ZOPF',56,0xe1cca5,0x68321e,'a8452f',0x82503e,2,'gable'],
    [-988,'Hotel Adler','ZIMMER   •   RESTAURANT',72,0xe4d2ad,0x275544,undefined,0x5c5e5c,3,'inn'],
    [-912,'Café Linnea','KAFFEE    &    KUCHEN',61,0xc99774,0x4c3427,'386047',0x875039,3,'timber'],
    [-851,'Bücher','LESEN AM GLEIS',47,0xe0ceac,0x33475a,undefined,0x575552,2,'mansard'],
    [-742,'ZUM STEINBOCK','GASTHAUS   •   1864',73,0xdcba83,0x81372b,'9b3425',0x77422a,3,'gable']
  ]
  for(const [i,[x,name,sub,width,hue,color,awning,top,levels,style]] of front.entries()){
    merchant(g,stage,[x,soil,312],0,{name,sub,width,depth:62,seed:i+4,hue,awning,color,top,levels,style})
  }
  for(const [i,[name,sub,z,levels]] of ([
    ['Uhren','SCHMID   &   SOHN',32,3],['Dorfpost','POST   •   1897',112,2],['Apotheke','APOTHEKE',192,3]
  ] as const).entries())merchant(g,stage,[-744,soil,z],PI/2,{name,sub,levels,seed:i+22,width:69,depth:58,
    hue:[0xd5b086,0xd6b598,0xf0ddbc][i],awning:i===2?'3b6051':undefined,top:[0x874735,0x695346,0x7a4227][i],
    color:[0x47402b,0x843424,0x286145][i],style:i===0?'timber':'mansard'})
  merchant(g,stage,[-878,soil,-94],.03,{name:'Ochsen',sub:'KÄSEREI',levels:3,width:79,depth:68,seed:17,
    hue:0xe1c4a2,awning:'c79e41',top:0x905a38,color:0x663827,style:'timber'})
  const homes:[number,number,number,number,number,number][]=[
    [-1223,-110,-1.40,94,82,3],[-1214,-12,-1.46,85,79,1],[-1227,79,-.24,81,70,10],
    [-1046,-91,.11,69,72,16],[-968,-91,-.043,71,74,2],[-744,-79,.073,68,75,5],
    [-1174,-277,-.12,91,76,9],[-1057,-274,.091,81,73,0],[-931,-275,-.02,86,71,11],
    [-821,-277,.21,84,66,12],[-702,-273,-.17,85,74,4]
  ]
  for(const [x,z,a,width,depth,seed] of homes)chalet(g,[x,soil,z],a,
    {seed,width,depth,storeys:seed===11?3:2,style:seed%3===0?'hut':'chalet'})
}
function traffic(g:Shop,stage:Stage){
  const colors=[0x7e2621,0x456270,0x304439,0x908779,0xa59d8c,0x2c3643,0xb99666]
  for(const [i,[x,z,yaw]] of [[-1069,407,0],[-983,386,PI],[-764,386,PI],[-680,-37,PI/2],[-660,275,-PI/2],
    [-1134,26,PI/2],[-1113,224,-PI/2],[-837,-184,0],[-1057,-205,PI],[-798,201,-PI/2]].entries())
    car(g,[x,road+.08,z],yaw,colors[i%7],i===2,false,plate)
  postbus(g,road+.084)
  for(const x of [-1086,-1011,-949,-819,-704]){
    g.kit('laterne',[x,walk,425],[5,25,6],()=>lantern(g,stage,0,.31,0,20)).materials=lampParts(20)
  }
  stop(g,walk)
  oldtimer(g,road+.06)
  const party=[[-917,430,2.46],[-909,427,2.71],[-903,425,2.41],[-899,429,3.94],
    [-889,431,2.81],[-881,424,2.46],[-877,425,2.61],[-871,428,3.49]]
  for(const [i,[x,z,a]] of party.entries())person(g,[x,walk+.02,z],a,i%2?'bag':'wait',
    [0x73724c,0xa26d21,0x2c6658,0xe3d6bc,0x68434d,0x937968,0x344d63,0x99342a][i])
}
export function village(g:Shop,stage:Stage,land:Relief,updates:Update[]){
  const n=new Nursery(g,1891),r=rng(205)
  street(g)
  shops(g,stage)
  mill(g,stage,land,updates)
  church(g,stage,-969,37,.019)
  fountain(g,-950,plaza,141)
  market(g,plaza)
  for(const [j,[x,z]] of [[-1014,195],[-987,196],[-931,193],[-902,196],[-874,192]].entries())cafe(g,x,z,plaza,j)
  for(const [x,z,a] of [[-1049,134,-1.57],[-1049,186,-1.57],[-870,141,1.57],[-982,167,0]]){
    g.kit('bahnbench',[x,plaza,z],[14,6,4],()=>benchSeat(g,0,0),a).materials=slattedSeat()
  }
  for(const x of [-1056,-974,-888,-752]){
    g.kit('laterne',[x,walk,369],[4.1,23,4],()=>lantern(g,stage,0,0,0)).materials=lampParts(19)
  }
  for(const [x,z] of [[-1053,104],[-1054,219],[-860,112],[-861,218],[-970,158]]){
    g.kit('laterne',[x,plaza,z],[4.1,23,4],()=>lantern(g,stage,0,0,0)).materials=lampParts(19)
  }
  const actions:Action[]=['walk','bag','wave','wait','camera','child','phone','wait','travel']
  // Pairs browsing the stalls, a family at the fountain and people crossing the square.
  const shoppers=[
    [-1034,102,3.1,1],[-1039,104,-2.76,3],[-1024,115,.7,0],[-1027,118,.7,5],
    [-999,101,3,1],[-993,104,3.6,7],[-1004,125,-.8,6],[-1009,128,2.41,3],
    [-966,112,.3,0],[-940,117,-2.72,4],[-948,119,.19,5],[-970,133,-.9,1],
    [-905,104,-3,3],[-898,106,3.3,1],[-887,114,2.2,0],[-871,105,-3.3,7],
    [-913,156,1.35,8],[-910,151,1.35,0],[-1025,162,-.41,3],[-1028,167,2.73,2],
    [-1032,165,2.48,5],[-999,175,-.57,8],[-944,168,1.42,0],[-937,182,.24,3],
    [-878,157,-1.5,4],[-901,186,-.81,7],[-871,211,-.2,8],[-978,194,1.62,0]
  ]
  for(const [x,z,a,i] of shoppers)person(g,[x,plaza+.11,z],a,actions[i],undefined,
    actions[i]==='camera'?['在早市拍照','Photographing the market']:actions[i]==='wave'?['向攤販揮手','Waving to the stallholder']:undefined)
  for(const x of [-1053,-996,-905,-853,-738])for(const s of sides){
    person(g,[x+s*5.13,walk+.09,361+r(-3.71,3.71)],r(-1.27,1.57),s>0?'walk':'bag')
  }
  traffic(g,stage)
  const beds=new Nursery(g,991)
  for(const x of [-1084,-998,-930,-874,-705])planter(g,beds,x,walk,370.86)
  g.finish()
  for(const [x,z] of [[-1281,-133],[-1276,-64],[-1286,86],[-1163,-64],[-1162,96],[-1290,217],[-1178,278],
    [-1079,87],[-1075,188],[-1064,25],[-1074,-20],[-870,-32],[-861,30],[-854,54],[-872,258],[-1073,256],
    [-635,258],[-639,343],[-655,-253],[-771,-312],[-872,-287],[-990,-269],[-1116,-277],[-1266,-250],
    [-1066,439],[-1213,-233],[-1243,308],[-1167,328],[-1173,416],[-1040,465],[-629,457]]){
    const y=land.height(x,z)
    if(y<-11)continue
    n.tree(x,y-1,z,r(26,53),false,true)
    n.bush(x+6,y,z-1,11.63,7.37)
  }
  for(const z of [1,95,162,229])for(const x of [-1080,-836]){
    if(z===162||z===95)continue
    n.bush(x,soil,z,10.63,6)
  }
  for(const [x,z] of [[-1044,213],[-985,217],[-918,214],[-889,170]])g.kit('trough',[x,plaza,z],[21,3,6],()=>{
    g.box(0,1.22,0,21,2.5,6,0x998675,M.ashlar)
    flowerbox(g,0,2.59,0,20.65,x+3111)
  }).materials=[{sku:'flowers',qty:.065}]
  g.finish()
}
