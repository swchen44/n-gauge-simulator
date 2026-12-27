import {lampParts} from './fittings.ts'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {Nursery} from '../01/planting.ts'
import {cycle} from '../01/life.ts'
import {person} from './travellers.ts'
import {squareFloor as soil,Relief,crossAt} from './relief.ts'
import {sides,walnut,iron,roof,flowerbox,lantern} from './craft.ts'
import {railing,walk} from './pastures.ts'

const green=[0x445b2a,0x647532,0x55662c,0x677b3d,0x4a5827]
const timber=[0x684736,0x816044,0x765537,0x9d7450,0xb58c62]
const canvas=[0xeee6ce,0x8ea5b7,0x946562,0xe8e1da,0x354362,0xcaa169,0x739393]
const kerb=soil+1.14
// A run of individual flagstones. Stop at the first stair of the chalet and
// seat the far end against the raised pavement, even on a short path.
function paving(g:Shop,x:number,z:number,u:number,v:number,y=soil,rise=1.14){
  const L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x),n=Math.ceil(L/4.6),r=rng(Math.round(9871+x+3*z))
  const part=g.kit('way',[(u+x)/2,y,(v+z)/2],[L,2.31,9.42],()=>{
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const w=r(8.65,9.41),c=tint(0xbcb19c,r(.86,1.07))
      g.box((t-.5)*L,rise*t-.84,0,L/n-.17,2.24,w,c,M.concrete,r(-.049,.049))
    }
    g.box(0,-.8,0,L,1.4,10,0x726049,M.soil,[0,0,Math.atan2(rise,L)])
  },a,L/1000)
  part.materials=[{sku:'masonry',qty:L*9.42*.00000139}]
}
function border(g:Shop,x:number,z:number,u:number,v:number,y:number,h:number,n:Nursery){
  const L=Math.hypot(u-x,v-z),r=rng(Math.round(x*21+z)),width=h*.95
  const col=n.pick(green)
  g.kit('foliage',[(x+u)/2,y,(z+v)/2],[L,h,width],()=>{
    g.box(0,h*.12,0,L,1.52,width*.75,0x504630,M.soil)
    g.box(0,h*.43,0,L*.992,h*.81,width*.65,tint(col,.68),M.hedge)
    for(let k=-L*.49;k<L*.5;k+=r(1.3,2.46))
      n.cluster(k,r(.4,.57)*h,r(-.18,.17)*width,r(.71,1.12)*width,h*r(.74,1.21),tint(col,r(.68,1.15)))
  },Math.atan2(v-z,u-x),L*h*width*.00031)
}
export function planter(g:Shop,n:Nursery,x:number,y:number,z:number,a=0){
  const tray=g.kit('trough',[x,y,z],[21,4.6,6],()=>{
    g.box(0,1.1,0,21,2.78,6,0x897a63,M.ashlar)
    g.box(0,2.48,0,21.36,.39,6.3,0xb9a38d,M.concrete)
    flowerbox(g,0,2.64,0,20.36,Math.floor(3621+x+2*z))
    for(const s of sides)n.tuft(s*9.31,.1,-2.69,2.86,17)
  },a)
  tray.materials=[{sku:'flowers',qty:.065},{sku:'24-410',qty:.014}]
}
function lane(g:Shop,n:Nursery){
  for(const [x,z,u,v] of [
    [-1188,-104,-1160.84,-93],[-1178,-8,-1160.84,-8],[-1219,109,-1212,140.51],
    [-1049,-59,-1045,-9.51],[-966,-59,-966,-11],[-878,-58,-878,-9.46],[-747,-46,-774.97,-27],
    [-1060,-241,-1060,-231.86],[-930,-243,-930,-231.86],[-827,-248,-825,-231.86],
    [-696,-240,-697,-231.86]
  ])paving(g,x,z,u,v)
  walk(g,[[-1171,soil,-244],[-1173,soil,-215],[-1154,soil,-192],[-1145,soil,-189]],9.8)
  walk(g,[[-1144.59,soil,-200],[-1190,soil,-200],[-1232,soil,-202]],21,0xa99479)
  walk(g,[[-1267,soil,155],[-1284,soil,163],[-1281,soil,208],[-1247,soil,245]],11.5)
  for(const [x,z,u,v] of [
    [-1242,-56,-1169,-56],[-1170,-56,-1169,-103],[-1258,32,-1170,38],[-1256,121,-1230,122],
    [-1205,128,-1171,128],[-1171,128,-1170,67],[-1082,-56,-1082,-22],[-1038,-43,-986,-43],
    [-1016,-46,-1012,-112],[-895,-34,-892,-54],[-864,-37,-837,-32],[-1102,-242,-1104,-294],
    [-1003,-238,-1006,-311],[-761,-239,-768,-296],[-715,-28,-714,-15],
    [-721,238,-721,273],[-773,238,-729,238],[-771,-15,-719,-15],[-1166,203,-1166,295]
  ])border(g,x,z,u,v,soil,5.31,n)
  for(const [x,z,a] of [[-1169,-120,PI/2],[-1200,118,-.04],[-1027,-19,0],[-943,-20,.03],
    [-860,-22,0],[-767,262,PI/2],[-1225,-237,.06],[-712,-54,PI/2]])planter(g,n,x,soil,z,a)
  for(const [x,z,yaw,c] of [[-943,266,.3,0xaf3824],[-923,269,-.15,0x295b6b],[-896,264,.09,0x3c5255],
    [-1059,-21,1.33,0x385d4b],[-1193,131,.19,0xb98822],[-756,252,.19,0x932b21]])
    cycle(g,[x,soil+.23,z],yaw,c)
  for(const [x,z,yaw] of [[-1048,-33,.29],[-821,192,1.29],[-1155,211,2.53],[-1094,307,1.29],
    [-700,247,-.34],[-993,-222,.4],[-780,-73,.6],[-1119,-227,-.52]])
    person(g,[x,z===-33?soil+.91:kerb+.37,z],yaw,'bag')
}

// Open-front wood store. Separate log rounds, thin spacer strips, planks
// and a ladder remain visible from the garden path through the frame.
function timberYard(g:Shop){
  g.kit('272530',[-1245,soil,-204],[72,30,48],()=>{
    const r=rng(1701)
    g.box(0,-.09,0,71.8,.89,47.8,0x8c7659,M.soil)
    g.shadow(0,.43,-3,63,46,.82)
    for(let j=-1;j<=1;j++){
      const x=j*19
      for(const s of sides){
        g.box(x,11.9,s*11-6,1.56,23.4,1.51,walnut,M.wood)
        g.beam([x,18.5,s*11-6],[x,22.8,s*6.6-6],1.11,walnut,M.wood)
      }
      g.box(x,22.7,-6,1.41,1.34,24.4,0x553424,M.wood)
      for(const level of [1.17,12.34]){
        g.box(x,level,-6,1.25,1.43,25,0x613e27,M.wood)
      }
    }
    for(let j=-9;j<=9;j++){
      g.box(j*2.13,11.84,-17.05,1.98,22.57,.71,tint(0x604232,r(.83,1.14)),M.timberWall)
      g.box(j*2.13,12.95,-6.09,2.03,.68,23.41,tint(0x775038,r(.83,1.18)),M.wood)
    }
    for(const s of sides){
      g.box(0,23.2,s*11-6,41,1.21,1.19,walnut,M.wood)
      g.box(0,12.35,s*11-6,41,1.09,1.37,walnut,M.wood)
      g.beam([0,14,-6+11*s],[s*9,22.56,-6+11*s],1.14,walnut,M.wood)
      g.box(26*s,6.7,0,1.07,13.41,1.11,0x635140,M.wood)
      for(const v of sides)g.box(s*31,6.76,v*9-5,1.24,13.4,1.23,0x66442b,M.wood)
      g.box(s*25.3,15.07,-5,14.76,1.18,23.47,0x554337,M.shingle,[0,0,-s*.31])
    }
    roof(g,23,39,22,5.08,0x56372b,2.06)
    for(const x of [-10,10]){
      const top=x<0?15:21
      for(let i=0;i<top;i++){
        const h=Math.floor(i/7),k=i%7,p=x+(k-3)*2.19+.52*(h%2),a=r(-1.13,2.5)
        const d=r(1.89,2.27)
        g.cyl(p,1.83+h*2.12,-2+a,d,22,tint(0x69412a,r(.7,1.23)),M.wood,[PI/2,0,0])
        g.cyl(p,1.83+h*2.12,9.05+a,d*.81,.19,0xbc9463,M.wood,[PI/2,0,0])
      }
      for(let j=0;j<(x>0?6:4);j++){
        for(let i=0;i<5;i++){
          const c=tint(0xad8157,r(.86,1.19))
          g.box(x+(i-2)*2.85,13.68+j*1.22,-5+r(-1.62,1.5),2.76,.792,19.8,c,M.wood)
        }
        for(const z of [-10,2])g.box(x,14.32+j*1.22,z,14.02,.39,1.04,walnut,M.wood)
      }
    }
    for(let j=0;j<10;j++){
      const col=timber[j%5]
      g.box(25.2,.8+1.04*j,-3.98,8.11,.97,25.17,tint(col,1.1),M.wood)
      if(j<6)g.box(-24.57,.8+1.53*j,-3.7,6.94,1.37,22.11,tint(col,1.23),M.wood)
      g.box(-15.16+.74*j,1.05+.57*j,16.21+1.14*(j%3),17.46,.47,2.13,0xb59464,M.wood,.166)
    }
    for(const s of sides)g.beam([4+2.13*s,.53,17],[4+s*2.13,24.7,7.2],.53,0x583a26,M.wood)
    for(let j=1;j<12;j++)g.box(4,j*1.97,17-j*.8,4.26,.56,.58,0x996239,M.wood)
    for(const t of sides){
      const x=34.28*t
      for(const z of [-21,-6,9,22])g.box(x,3.04,z,.89,6,.86,walnut,M.wood)
      for(const h of [1.83,4.4])g.box(x,h,.39,1.06,.82,44.17,walnut,M.wood)
    }
    g.sign(14.31,11.96,7.11,11.8,3.31,'HOLZLAGER',{size:36,bg:'#c4ad7c',ink:'#33241c'})
  },-PI/2)
  person(g,[-1218,soil+.41,-194],-.6,'walk',0x69432e)
}

// Five figures under one accessory ID. The top seam follows the line.
// Individual hems hang lower at the centre, lifting slightly in a breeze.
function laundry(g:Shop,x:number,y:number,z:number){
  const r=rng(1058)
  g.kit('79050',[x,y,z],[47,15,21],()=>{
    const line=(s:number):V3=>[s,11.14+1.12*(s/19)**2,0]
    for(const d of sides){
      g.cyl(19*d,6.48,0,.69,13.42,0x817264,M.wood)
      g.cyl(19*d,13.11,0,.76,.51,0xcfbda2,M.zinc)
      g.tube([d*18.9,8,0],[d*22,.14,0],.372,iron,M.zinc)
    }
    for(let i=-19;i<19;i++)g.tube(line(i),line(i+1),.104,0xc3c1b0,M.cable)
    for(const [index,[start,w,h]] of [[-16.7,5.83,6.12],[-9.88,2.62,4.1],[-5.91,7.16,6.48],[2,5.65,7.26],[9.5,5.79,5.6]].entries()){
      const c=canvas[index]
      const strip=(t:number,v:number):V3=>{
        const s=start+w*t
        const hem=v*(1-v)*4,folds=Math.sin(t*(11+1.11*index)+v*.58+start)+.61*Math.cos(t*27-v*1.97)
        const drop=.26*Math.sin(t*PI)+.15*Math.sin(t*7.1+start)
        return [s+.27*v+.21*hem+t*.21*v,line(s)[1]+.21-h*v-drop*v,
          .018+.26*hem+.13*v+folds*(.018+.227*v+.081*hem)]
      }
      function normal(t:number,v:number):V3{
        const a=strip(t-.008,v),b=strip(t+.008,v),p=strip(t,v-.008),q=strip(t,v+.008)
        const x=(a[2]-b[2])/(b[0]-a[0]),y=(p[2]-q[2])/(q[1]-p[1]),d=Math.hypot(x,y,1)
        return [x/d,y/d,1/d]
      }
      const rows=[0,.064,.34,.62,.86,.93,1]
      for(let k=0;k<32;k++)for(let j=1;j<rows.length;j++){
        const a=rows[j-1],b=rows[j],u=k/32,t=(k+1)/32
        if(index===4&&k>=14&&k<18&&a>=.34)continue
        const stripe=(index===1||index===3)&&b===.93||index===2&&k%7===3
        const colour=stripe?index===2?0xcc9a7e:0xf5e4ba:tint(c,r(.99,1.02))
        g.face([strip(u,a),strip(u,b),strip(t,b),strip(t,a)],colour,M.plaster,undefined,
          [normal(u,a),normal(u,b),normal(t,b),normal(t,a)])
      }
      for(const p of [.12,.88])g.box(...strip(p,0),.26,1.04,.41,0xa47845,M.wood)
    }
    for(const [u,v] of [[-6,-4.11],[9,3.56],[18,-4]]){
      g.oval(u,1.04,v,4.97,2.18,3.71,0x8c613e,M.wood)
      for(let j=0;j<4;j++)g.oval(u+r(-.95,.9),1.89,v+r(-.8,.8),2.36,1.49,1.92,canvas[3+j],M.plaster)
      const rim=(a:number):V3=>[u+2.24*Math.sin(a),1.67,v+1.68*Math.cos(a)]
      for(let j=0;j<18;j++)g.tube(rim(j*PI/9),rim((j+1)*PI/9),.29,0xc99b5d,M.wood)
      g.shadow(u,.072,v,7.42,6.67,.71)
    }
    const positions:[number,number,number,'wave'|'wait'|'walk'][]=[
      [-8.62,2.42,2.94,'wave'],[4.42,2.23,PI,'wave'],[-14,5.74,1.86,'wait'],
      [-20,5.76,-1.96,'wait'],[17.67,4.54,1.78,'wait']]
    for(const [i,[u,v,a,action]] of positions.entries())g.scale(.964,.964,.964,()=>{
      person(g,[u,.13,v],a,action,canvas[(i+2)%7],undefined,undefined,true)
    })
  },-.061)
}

function lowerPlots(g:Shop,n:Nursery,stage:Stage){
  const y=-5.15
  paving(g,989.6,453.1,991,471,y)
  paving(g,1084,429,1088,471,y,.38)
  paving(g,1167,452,1160,471,y,.29)
  paving(g,882,-91,881,-81,299.4,.31)
  paving(g,961,-93,961,-81,299.4,.33)
  paving(g,1038,-93,1039,-81,299.4,.33)
  border(g,1014,460,1031,460,y,5.94,n)
  border(g,1034,433,1064,433,y,5.68,n)
  border(g,1104,438,1104,466,y,4.71,n)
  border(g,1154,464,1126,464,y,4.21,n)
  border(g,1174,465,1197,468,y,4.82,n)
  border(g,934,408,940,465,y,6.21,n)
  for(const [x,z,a] of [[965,460,.06],[1096,448,PI/2],[1131,455,.116],[1188,457,.42]])planter(g,n,x,y,z,a)
  for(const [x,z,u,v] of [[943,468,980,468],[943,468,942,400],[1002,467,1029,470],
    [1031,471,1030,389],[1112,469,1110,390],[1112,469,1152,469]])
    railing(g,[x,y,z],[u,y,v])
  laundry(g,1056,y,455)
  for(const [x,z,h] of [[931,386,43],[945,435,36],[1065,362,41],[1131,381,40],[1120,444,31],[1195,381,37]])
    n.tree(x,y-1,z,h,false,true,n.pick(green),21)
  for(const [x,z] of [[956,461],[1018,445],[1100,459],[1186,448]])n.bush(x,y,z,9,6)
  for(const [x,z] of [[981,462],[1096,466],[1152,467]])g.kit('laterne',[x,y,z],[5,23,6],()=>lantern(g,stage,0,0,0,18)).materials=lampParts(18)
}
export function gardens(g:Shop,land:Relief,stage:Stage){
  const n=new Nursery(g,7548),r=rng(1609)
  lane(g,n)
  timberYard(g)
  lowerPlots(g,n,stage)
  // Orchard between the west houses and the double track. Vary spacing,
  // including the transition to the forest at the upper and lower corners.
  for(const [x,z] of [[-1270,-288],[-1287,-243],[-1321,-128],[-1303,-64],[-1286,-20],[-1307,43],
    [-1288,138],[-1317,188],[-1289,272],[-1225,302],[-1251,356],[-1202,350],[-1163,372],
    [-1132,-328],[-988,-318],[-766,-314],[-989,-241],[-903,-144],[-988,-25],
    [-713,255],[-838,260],[-860,8],[-905,-19],[-741,-137],[-1276,118]]){
    const y=land.height(x,z)
    if(y<soil-3||y>4||land.slope(x,z)>.32||crossAt(x,z,40).length)continue
    n.tree(x,y-1,z,r(27,48),false,true,n.pick(green),r(17,24))
    n.bush(x-4,y,z+6,r(9,14),r(5,7))
  }
  for(let i=0;i<221;i++){
    const x=r(-1334,-1289),z=r(-292,382),y=land.height(x,z)
    if(y<soil-3||y>5||land.slope(x,z)>.49||crossAt(x,z,34).length)continue
    if(i%5===0)n.bush(x,y,z,r(8,17),r(5,10))
    else g.kit('24-410',[x,y,z],[6,2.5,6],()=>n.tuft(0,0,0,3.1,32,tint(0xa89a53,r(.64,1.22))),0,.013)
  }
  for(const [x,z] of [[-1155,-45],[-1094,-163],[-1004,-224],[-783,-225],[-641,139],[-818,252],
    [-825,-42],[-1154,126],[-1097,259],[-702,42],[-694,243],[-712,-223]])
    g.kit('laterne',[x,kerb,z],[5,23,6],()=>lantern(g,stage,0,0,0,18)).materials=lampParts(18)
  g.finish()
}
