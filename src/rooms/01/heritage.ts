import {Shop,M,tint} from '../../render/workshop.ts'
import {PI,rng,type V3,type Bilingual} from '../../core/geometry.ts'
import {sides,mincho} from './joinery.ts'
import {person,bench} from './life.ts'
import {pathY,pathZ,historic} from './parkplan.ts'

const history:Bilingual=[
  '木曾森林鐵道曾載木材，也載山村居民。1975 年停駛，1987 年在赤澤重新載客。這座虛構的紀念台保留了山裡的記憶。輪距按舊線 762 mm 縮至 5.08 mm，僅供靜態展示。',
  'The Kiso Forest Railway carried both timber and villagers. Trains stopped in 1975 and passengers returned at Akasawa in 1987. This imagined memorial recalls that shared ride. Its 762 mm gauge scales to 5.08 mm. Static display only.'
]
const iron=0x322e28,frame=0x643328,cream=0xe9d8ac,wine=0x972f25
const cross:V3=[0,0,PI/2],axle:V3=[PI/2,0,0]
// Restored narrow gauge lorry pair on concrete saddles. A static display,
// never counted as running track or used by the 9 mm DC circuits.
function gear(g:Shop,x:number,length:number,span:number,c:number){
  for(const s of sides){
    g.box(x,2.82,3.582*s,length,1.57,.58,c,M.steel)
    g.box(x,3.73,s*4.16,length,.38,1.43,tint(c,1.13),M.steel)
    for(const f of sides){
      const u=x+f*span
      g.cyl(u,1.61,2.54*s,3,.81,0x3b3430,M.steel,axle)
      g.cyl(u,1.61,2.985*s,2.49,.1,iron,M.zinc,axle)
      g.cyl(u,1.61,3.062*s,1.76,.098,tint(c,.67),M.zinc,axle)
      g.cyl(u,1.61,1.993*s,3.32,.21,0x49463e,M.steel,axle)
      g.box(u,1.869,3.63*s,1.338,1.44,.86,c,M.steel)
      g.cyl(u,1.669,4.11*s,1.085,.54,0x554d3d,M.zinc,axle)
      g.cyl(u,1.669,4.367*s,.617,.085,0x777262,M.steel,axle)
      for(const v of sides)g.cyl(u+v*.51,2.83,3.911*s,.206,.163,0xb19d76,M.zinc,axle)
      for(let a=0;a<3;a++)g.box(u,3.04+.189*a,3.923*s,3.76-.526*a,.109,.48,iron,M.zinc)
    }
    g.box(x+s*(length*.5-.28),2.549,0,.56,2.536,8.56,c,M.steel)
    g.box(x+s*(length*.5+.28),2.41,0,1.6,.911,1.62,iron,M.steel)
  }
  g.box(x,3.842,0,length,.431,9.31,tint(c,.88),M.steel)
  for(const s of sides)g.cyl(x+s*span,1.61,0,.714,7.4,iron,M.steel,axle)
}

function tractor(g:Shop) {
  gear(g,0,24.75,6.081,frame)
  g.box(0,4.313,0,25.3,.519,10.61,wine,M.satin)
  g.box(-4.37,7.343,0,12.27,5.61,6.55,wine,M.lacquer)
  g.box(-4.37,10.079,0,12.83,.426,6.94,cream,M.satin)
  for(const s of sides){
    for(let k=0;k<10;k++)
      g.box(-9.44+k*.613,7.552,s*3.326,.28,2.684,.191,0x4c2320,M.steel,[0,s*.41,0])
    g.box(-1.55,7.328,s*3.39,3.37,4.75,.27,0x79261b,M.satin)
    g.sign(-1.55,8.16,s*3.57,2.85,1.34,'木 曽',{bg:'#352b25',border:'#b8945d',ink:'#ddbc74'},s===1?0:PI)
    for(const x of [-9.77,1.28]){
      g.cyl(x,6.24,s*4.69,.2,3.51,0xcab585,M.steel)
      g.tube([x,7.94,s*4.69],[x,7.94,s*3.15],.216,0xceb98f,M.steel)
    }
    g.tube([-9.77,7.94,s*4.69],[1.28,7.94,s*4.69],.216,0xdcbe89,M.steel)
    g.box(-8.99,3.106,s*5.54,1.76,2.33,.33,frame,M.steel)
    g.box(-8.99,1.99,s*5.71,2.4,.241,1.53,0x55504a,M.zinc)
  }
  g.box(-10.659,7.48,0,.37,5.372,6.29,0x241c16,M.dark)
  for(let k=0;k<17;k++)g.box(-10.902,7.49,(k-8)*.323,.23,4.854,.104,0x736455,M.zinc)
  for(const y of [5.27,7.31,9.788])g.box(-11,y,0,.192,.22,6.352,0x483c2c,M.zinc)
  g.cyl(-7.29,12.29,1.23,.688,4.46,iron,M.zinc)
  g.cyl(-7.29,12.571,1.23,1.01,1.421,0x383833,M.steel)
  g.cyl(-10.34,11.237,0,1.964,1.352,iron,M.zinc,cross)
  g.cyl(-11.026,11.237,0,1.632,.201,0xe6d6a5,M.polished,cross)
  g.box(6.508,7.41,0,9.42,5.96,10.212,wine,M.lacquer)
  g.box(6.508,9.749,0,9.611,1.226,10.33,cream,M.lacquer)
  g.box(6.69,11.4,-.39,3.087,2.91,3.87,0x5e4533,M.wood)
  g.box(8.073,12.71,-.39,.742,4.092,3.61,0x564334,M.wood)
  g.box(2.81,11.18,0,1.8,2.099,4.93,iron,M.steel)
  for(const s of sides){
    for(const x of [2.013,6.41,10.999])g.box(x,12.637,5.014*s,.408,5.277,.49,cream,M.satin)
    g.box(6.506,15.341,5.017*s,9.695,1.352,.453,cream,M.satin)
    g.box(6.514,12.571,s*4.997,8.668,4.591,.127,0x374943,M.glass)
    g.box(s*4.471+6.51,12.559,0,.132,4.61,9.93,0x394242,M.glass)
    g.box(s*4.471+6.51,12.559,0,.432,4.83,.434,cream,M.lacquer)
    g.box(s*4.471+6.51,15.317,0,.452,1.327,10.182,cream,M.lacquer)
    g.sign(8.63,7.482,5.177*s,2.94,1.68,'5t',{ink:'#f3d994',bg:'#3b3024',border:'#d8bc81'},s===1?0:PI)
    g.box(5.58,6.944,s*5.164,.137,4.45,.14,0x63221c,M.steel)
    g.box(5.126,8.312,s*5.304,.655,.185,.219,0xb79969,M.zinc)
    for(let i=0;i<2;i++)g.box(4.012,1.934+i*1.32,s*(6.16-.4*i),3.459,.342,1.157,iron,M.zinc)
    for(const x of [2.414,5.632])g.box(x,3.274,s*5.675,.312,2.923,.536,frame,M.steel)
  }
  for(let i=-4;i<=4;i++)
    g.box(6.57,16.13-.0271*i*i,i*1.38,11.229,.391,1.469,0x423732,M.zinc,[i*.039,0,0])
  g.cyl(6.51,16.67,0,3.425,.77,0x534237,M.zinc)
}

function load(g:Shop){
  const r=rng(149278)
  const cut=Array.from({length:10},()=>r(41.8,45.7))
  const sticks=g.kit('70133',[16,6.8,0],[47,11,13],()=>{
    let k=0
    for(let i=0;i<4;i++)for(let j=0;j<4-i;j++){
      const length=cut[k++],y=i*2.495,z=(j-1.5+.5*i)*2.92
      const start=r(-.813,.879),col=tint(0x794222,r(.73,1.21))
      g.cyl(start,y,z,2.99,length,col,M.wood,cross)
      for(const s of sides){
        for(const [depth,w,c] of [[0,2.72,0xc09463],[.026,2.22,0x996037],[.052,2.152,0xd0a168],[.076,1.42,0xb0734b],[.099,1.293,0xd7a673]])
          g.cyl(start+s*(length/2+depth),y,z+r(-.026,.026),w,.056,c,M.satin,cross)
      }
      for(let t=0;t<8;t++){
        const a=t*PI/4
        g.box(start,y+Math.sin(a)*1.481,z+Math.cos(a)*1.481,length*.961,r(.038,.099),.061,tint(col,r(.63,1.545)),M.wood)
      }
    }
    for(const x of [-12.11,12.11])for(const s of sides){
      const rope:V3[]=[[x,9.098,0],[x,8.88,s*.86],[x,8.31,s*1.431],
        [x,.753,s*5.904],[x,-.147,s*6.049],[x,-1.448,s*6.311]]
      for(let i=1;i<rope.length;i++)g.tube(rope[i-1],rope[i],.257,0x272622,M.steel)
    }
  },0,(cut.reduce((a,v)=>a+v,0)+12*.91)*1.12/1000,history)
  sticks.materials=[{sku:'wire',qty:.052}]
}
export function museum(g:Shop){
  const x=historic,y=pathY(x),z=pathZ(x)+20
  g.at([x,y,z],PI,()=>{
    g.kit('masonry',[0,0,0],[92,2.931,19],()=>{
      g.box(0,.832,0,92,2.95,19,0x756f61,M.concrete)
      g.box(0,2.551,0,93,.59,19.56,0xaa9d89,M.rock)
      for(let j=-9;j<=9;j++)g.box(j*4.68,3.08,0,1.326,.52,9.17,0x4f3f2f,M.wood)
      for(const s of sides)g.box(0,3.839,s*2.54,88,1.017,.437,0x585044,M.steel)
      g.sign(0,1.36,9.563,27.94,1.94,'木曽森林鉄道　運材列車',{bg:'#584836',ink:'#f4ddb5',font:mincho,border:'#d1aa67'})
    },0,.00248,history)
    const build=g.kit('shed',[0,4.302,0],[82,17.07,13.7],()=>{
      g.at([-23.741,0,0],0,()=>tractor(g))
      for(const a of [3.889,28.11]){
        gear(g,a,10.71,3.031,0x344432)
        g.box(a,4.688,0,2.491,1.295,13.84,0x395339,M.steel)
        for(const s of sides)g.box(a,7.819,s*6.461,.658,7.461,.74,0x414637,M.zinc)
      }
      g.box(-6.08,2.342,0,9.38,.657,1.07,iron,M.zinc)
      g.box(15.98,2.342,0,22.62,.625,.976,iron,M.zinc)
      load(g)
    },0,.00321,history)
    build.materials=[{sku:'greenhouse',qty:.00024}]
    g.kit('shed',[-53,0,1],[14,14,4],()=>{
      for(const u of sides)g.box(5.37*u,6.07,0,.798,12.31,.893,0x614630,M.wood)
      g.box(0,9.38,0,14,7.711,.96,0x4d4229,M.wood)
      g.sign(0,11.56,.512,13,2.148,'森林鉄道の記憶',{ink:'#ebdebc',bg:'#274033',font:mincho})
      g.sign(0,9.487,.509,13,1.753,'木曽ひのきと人を運ぶ',{ink:'#463421',bg:'#dac7a6'})
      g.sign(0,7.461,.511,13,2.253,'762 mm   •   1975',{ink:'#463421',bg:'#dac7a6'})
      g.box(0,13.615,0,15.652,.51,4.16,0x413f2d,M.steel,[.068,0,0])
    },0,.000374,history)
    person(g,[-42.52,.016,12.62],1.869,'wave',0xc95b42,['在展車旁揮手，請家人拍張照。','Waving to the family for a picture by the locomotive.'])
    person(g,[-57.814,.012,10.107],-1.409,'camera',0xb5a990,['在運材車旁，為家人拍一張紀念照。','A souvenir photo by the old logging train.'])
    person(g,[23.41,.008,14.631],2.646,'child',0xe9a535,['第一次見到比自己還粗的原木。','The first time seeing logs wider than oneself.'])
    person(g,[27.36,.008,14.415],2.271,'wait',0x5e796c,['和孩子數原木，講起從前山裡的小火車。','Counting the logs and telling a child about the little train in the hills.'])
    g.kit('shed',[55,0,-1],[13,6,5],()=>bench(g,0,0,0,0,13),0,.000275)
    person(g,[55,0,-.347],-.04,'read')
  })
}
