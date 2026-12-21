import {M,Shop,tint,white,mix} from '../../render/workshop.ts'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {person,bench} from './life.ts'
import {sides,mincho,darkWood,linen} from './joinery.ts'

// Front edge of the shop is local z=0. The counter sits in a real reveal,
// 16.5 mm deep, so the view changes through the lattice as you walk past.
const cypress=0xa07a4e,red=0x983222
export const signs=[
  ['手打そば　木曽路','二八そば','木曾路蕎麥麵','Kisoji soba',0x273e43,0xe0c39b],
  ['御宿　川せみ','旅館','翠鳥旅館','Kingfisher inn',0x482e22,0xd4c3a1],
  ['珈琲と本　森の灯','古書','森燈書店咖啡','Forest Light books & coffee',0x6b4938,0xc6aa86],
  ['たばこ　中村商店','たばこ','中村商店','Nakamura general store',0x465f51,0xc4ab80],
  ['山の郵便局','〒','郵局','Post office',0xa73221,0xd5ccb5],
  ['木曽地酒店','地酒','木曾地方酒舖','Kiso sake shop',0x31404d,0xe6d6ac],
  ['理 容　森 田','理容','森田理髮廳','Morita barber',0x487577,0xbdbdaf],
  ['桧細工　みね屋','木工','峰屋檜木工藝','Mineya woodcraft',0x44433b,0xcead93],
  ['みどり薬局','くすり','綠藥局','Midori pharmacy',0x40614a,0xf2e9cd],
  ['山菜料理　ふき','山菜','款冬山菜料理','Fuki wild greens',0x6c632e,0xcfc6ab],
  ['山の宿　杉見','民宿','杉見民宿','Sugimi guest house',0x6a3b24,0xc2b18f],
  ['みそ・漬物　中野','味噌','中野味噌醬菜','Nakano miso & pickles',0x7b432f,0xdbbd92]
] as const
export const hex=(c:number)=>'#'+c.toString(16).padStart(6,'0')
function lantern(g:Shop,x:number,y:number,z:number,tone:number,length=6.36) {
  g.tube([x,y,z],[x,20.4,z],.169,0x3a2921)
  g.oval(x,y,z,3.81,length,3.87,tone,M.glow)
  for(const q of sides)g.cyl(x,y+length*.466*q,z,2.32,.63,0x2c1b13)
  for(let i=-7;i<=7;i++){
    const a=i/8
    g.cyl(x,y+a*.462*length,z,3.891*Math.sqrt(1.-.85*a*a),.092,tint(tone,.59),M.wood)
  }
  g.sign(x,y,z+1.942,1.444,3.45,tone===0xd4975e?'宿':'そば',{bg:hex(tone),ink:darkInk,font:mincho,size:45,vertical:true})
}
const darkInk='#2e1b13'

function noren(g:Shop,x:number,z:number,w:number,h:number,c:number,txt:string,seed:number) {
  const r=rng(seed*219+778)
  const [u,v,u2,v2]=g.catalog.letters.request(txt,w/h,{bg:hex(c),ink:'#fdf3df',font:mincho,size:82,padding:.207})
  const y=18.08,panels=seed%2===0?5:4
  g.tube([x-w*.5-.96,y+.36,z],[x+w*.5+.96,y+.36,z],.34,0x50382b,M.wood)
  for(const s of sides)g.tube([x+s*(w/2+.56),y+.31,z],[x+s*(w/2+.56),19.43,-.134],.39,0x513321,M.zinc)
  for(let j=0;j<panels;j++){
    const l=h*r(.95,1.035),phase=r(0,PI),curl=r(-.26,.29)
    const strand=(i:number,a:number):V3=>{
      const t=i/6,f=(j+t)/panels
      return [x+w*(f-.5)+(.5-t)*(.089+.247*a)+curl*a*a,y-l*a+.139*Math.sin(phase+5*f)*a,
        z+(.34+.66*a)*.293*Math.cos(phase+t*8.63)+a*a*.229]
    }
    const uv=(i:number,a:number)=>[u+(u2-u)*(j+i/6)/panels,v+(v2-v)*a]
    for(let k=0;k<4;k++)for(let i=0;i<6;i++){
      const a=k*.25,b=a+.25
      g.face([strand(i,a),strand(i,b),strand(i+1,b),strand(i+1,a)],tint(white,r(.951,1.0)),M.sign,
        [uv(i,a),uv(i,b),uv(i+1,b),uv(i+1,a)])
    }
    for(const edge of [.12,.88]){
      const u=x+w*((j+edge)/panels-.5)
      g.box(u,y+.249,z+.069,.64,.739,.221,c,M.paper)
    }
  }
}
function seat(g:Shop,x:number,z:number,side:number){
  g.box(x,4.39,z,3.867,.503,3.86,darkWood,M.wood)
  for(const s of sides)for(const u of sides)g.box(x+s*1.52,2.87,z+u*1.53,.37,3.21,.43,darkWood,M.wood)
  for(const u of sides)g.box(x+1.72*side,6.4,z+u*1.58,.406,4.25,.45,darkWood,M.wood)
  g.box(x+1.72*side,7.67,z,.427,1.46,3.66,0x67472f,M.wood)
  g.box(x,4.73,z,3.84,.323,3.55,0x534a3f,M.paper)
}
function dining(g:Shop,p:number,bowl=true){
  const z=-6.52
  g.box(p,6.05,z,8.27,.59,7.49,cypress,M.wood)
  for(const s of sides){
    for(const v of sides)g.box(p+3.49*s,3.735,z+3.14*v,.469,4.79,.49,0x6c4029,M.wood)
    seat(g,p+5.58*s,z,s)
    const u=p+s*2.174
    g.cyl(u,6.49,z,2.693,.29,0x462623,M.lacquer)
    g.cyl(u,6.773,z,2.39,.357,0xb7834f,M.wood)
    g.oval(u,6.988,z,2.15,.508,1.942,bowl?0xe1d3ab:0x668039,M.plaster)
    g.cyl(u+.149,6.706,z+2.24,.93,.795,0x505752,M.lacquer)
    for(const q of sides)g.tube([u-1.26,6.438,z-1.58+q*.072],[u+1.57,6.438,z-1.53+q*.133],.082,0xd7b984,M.wood)
  }
}
function lobby(g:Shop){
  // Slippers at the raised genkan. A guest book and wooden key board behind it.
  g.box(0,1.816,-11.93,55,1.021,8.8,0x845535,M.wood)
  g.box(0,2.253,-7.386,54,.192,.636,0xc29658,M.wood)
  for(let i=0;i<3;i++)for(const s of sides){
    const x=(i-1)*3.43+s*.567
    g.oval(x,2.482,-8.63,.909,.236,1.823,0x503425,M.wood)
    g.oval(x,2.692,-8.321,1.002,.587,.932,0x7e2e1b,M.satin)
  }
  g.box(12,6.29,-8.51,13.04,7.82,3.216,0x563325,M.wood)
  g.box(12,10.432,-8.47,13.631,.631,3.875,0x96603a,M.wood)
  g.box(11,10.862,-8.1,2.275,.169,1.766,0xf4dcbb,M.paper,-.291)
  for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    g.box(8+j*2.361,10.541+2.13*k,-15.04,2.19,2,.757,0x4a3024,M.wood)
    if((j+k)%2===0)g.oval(8+j*2.361,10.661+2.13*k,-14.461,.536,1.21,.39,0xc18037,M.zinc)
  }
  g.sign(2,12.419,-15.136,4.099,10.707,'歓迎',{bg:'#e8dbc5',ink:'#3f281f',font:mincho,vertical:true,size:64})
  g.oval(-9,5,-9.14,4.253,6.278,4.251,0x314342,M.lacquer)
  for(let i=-3;i<=3;i++){
    const u=-9+Math.sin(i*.88)*3.9
    g.tube([-9,7.06,-9.14],[u,11.6+.97*i,-9],.139,0x583e23,M.wood)
    for(let j=0;j<4;j++)g.oval(u+.51*j,11.4+.883*i+j*.44,-9+j*.39,1.45,1.07,1.489,
      [0xe28a86,0xe7bebe,0xeed7b5,0xe8bab1][j],M.paper)
  }
}
function wares(g:Shop,x:number,k:number) {
  const r=rng(k*791+297)
  const sake=k===5||k===11,books=k===2,craft=k===7
  // A low counter at the window with a second bank of stock in depth.
  for(const z of [-12.931,-4.228]){
    const count=z< -10?3:1
    g.box(x,4.14,z,16,5.438,3.83,0x644633,M.wood)
    for(let shelf=0;shelf<count;shelf++){
      const y=6.97+3.593*shelf
      g.box(x,y,z,16.81,.39,4.015,0xb78153,M.wood)
      const colors=[0x5e6244,0xab8047,0x77362c,0x474e54,0xb9a880,0xc6b26c,0xdab795]
      for(let i=0;i<(books?13:7);i++){
        const u=x+(i-(books?6:3))*(books?1.144:2.229)
        const col=colors[Math.floor(r(0,colors.length))]
        if(sake){
          g.cyl(u,y+1.301,z,1.261,2.169,col,M.lacquer)
          g.cyl(u,y+2.593,z,.555,1.302,col,M.lacquer)
          g.cyl(u,y+3.322,z,.675,.236,0xba9651,M.steel)
          g.cyl(u,y+1.216,z,1.325,1.096,0xe8d8ba,M.paper)
        }else if(craft){
          g.cyl(u,y+1.012,z,1.846,1.633,tint(cypress,r(.83,1.13)),M.wood)
          for(const h of [.59,1.537])g.cyl(u,y+h,z,1.9,.106,0x4c3b27,M.zinc)
        }else{
          const h=r(1.93,3.19)
          g.box(u,y+.157+h*.5,z,books?.97:1.78,h,2.08,col,M.paper)
          g.box(u,y+h*.59,z+1.077,books?.712:1.48,h*.39,.06,0xebdfbc,M.paper)
        }
      }
    }
  }
}
function shutters(g:Shop,x:number,w:number,y:number,h:number,z:number,count:number,c:number,lit=false){
  g.box(x,y,z,w-.253,h-.253,.082,lit?0xc5b68f:0x586163,lit?M.window:M.glass)
  for(let i=0;i<=count;i++)
    g.box(x-w/2+w*i/count,y,z+.108,i%3?.211:.462,h,.492,c,M.wood)
  for(const v of [-.5,.239,.5])g.box(x,y+v*h,z+.109,w+.371,.439,.486,c,M.wood)
}
export function store(g:Shop,k:number,wood:number,seed:number){
  const [head,small,,,accent,wall]=signs[k]
  const inn=k===1||k===10,food=k===0||k===9
  const classic=inn||food||k===5||k===11
  const width=inn?16.49:13.777
  const x0=inn?-2:k===3?7.855:k===11?-4:0
  const shadow=tint(wood,.646)
  const lin=inn?0xd8b582:k===8||k===6?0xc8c7b9:0xc59d6e
  g.box(0,10.28,-16.029,59,19.81,.83,lin,M.glow)
  g.box(0,1.343,-7.81,58.9,.41,18.338,0x8b613e,M.wood)
  for(const v of sides){
    g.box(v*29.246,10.769,-7.21,1.573,19.11,16.292,wood,M.wood)
    g.box(v*28.381,10.438,-7.69,.429,17.873,15.59,wall,M.stucco)
    g.box(v*28.052,6.55,-7.69,.548,10.187,15.68,wood,M.wood)
    g.box(v*29.622,11.29,1,.889,20.32,.976,shadow,M.wood)
  }
  for(let i=-3;i<=3;i++)g.box(i*7.85,10.771,-15.471,.774,19.33,.921,wood,M.wood)
  for(const h of [3.27,8.46,16.53])g.box(0,h,-15.312,57,.697,.834,wood,M.wood)
  for(let i=-2;i<=2;i++){
    g.box(i*12.3,19.606,-6.19,.939,1.497,20.398,shadow,M.wood)
    g.box(i*12.3,18.55,-5.91,.159,2.285,.183,0x463629,M.steel)
    g.cyl(i*12.3,16.379,-5.91,1.935,2.763,0xffefc5,M.lamp)
  }
  if(inn){
    lobby(g)
    bench(g,-18,1.533,-4.321,0,13.9)
    person(g,[9.38,2.327,-12.31],.112,'wait',0xb78f68,['旅館櫃台接待客人','Welcoming a visitor at the inn'])
  }else if(food){
    for(const q of sides)dining(g,15*q,k===0)
    g.box(0,5.384,-12.012,19.59,7.944,2.737,wood,M.wood)
    g.box(0,9.522,-12.012,20.37,.431,3.316,0xb48960,M.wood)
    for(let j=-2;j<=2;j++){
      const u=j*3.071
      g.box(u,13.904,-14.011,2.67,7.479,.415,0x5e3821,M.wood)
      g.sign(u,13.914,-13.757,2.498,7.171,['山菜','ざる','そば','月見','とろろ'][j+2],
        {ink:'#f5dfb8',bg:'#40291c',font:mincho,size:40,vertical:true},0,1)
    }
    person(g,[-20.51,1.562,-6.49],-1.57,'sit',0x889b9f,['窗邊的蕎麥麵客人','Lunch at a window table'])
    person(g,[20.51,1.562,-6.49],1.57,'sit',0xc4ae89)
  }else{
    wares(g,16,k)
    wares(g,-15,k)
  }
  // Each entrance has its own sliding rails and two sliding leaves.
  for(const v of sides){
    const outer=v*29,inner=x0+width*.5*v
    const w=Math.abs(outer-inner)-.764,x=(outer+inner)/2
    g.box(x,3.17,.32,w,3.474,1.42,wood,M.wood)
    for(let j=0;j<w/1.767;j++)g.box(x-w/2+j*1.767,3.302,1.064,.188,3.201,.192,shadow,M.wood)
    shutters(g,x,w,10.549,11.62,.66,inn?10:food?v===-1?6:3:k===3?3:2,wood)
    if(inn&&v===-1)for(let j=0;j<=24;j++)g.box(x-w/2+j*w/24,10.637,1.254,.248,12.079,.397,shadow,M.wood)
    g.box(x,4.598,1.053,w+.699,.639,1.51,tint(wood,1.28),M.wood)
    g.box(x,17.522,.432,w+.728,2.168,1.471,wood,M.wood)
    g.box(inner,10.51,.863,.938,18.443,1.217,wood,M.wood)
    const opened=(inn&&v===1)||(k===0&&v===-1)
    const p=opened?x0+v*width*.566:x0+width*.25*v
    const z=opened?-1.024:v*.43-.241
    shutters(g,p,width*.5-.18,11.552,12.126,z,classic?5:2,wood,false)
    g.box(p,3.619,z,width*.5-.067,4.09,.56,wood,M.wood)
    g.box(p-v*width*.171,7.93,z+.451,.253,2.783,.387,0xb09162,M.zinc)
  }
  g.box(x0,1.426,.349,width,.335,2.75,0xb0a595,M.rock)
  for(const v of sides)g.box(x0,1.631,.32+v*.39,width,.127,.145,0x72645a,M.steel)
  g.box(0,19.214,1.091,59.37,1.432,1.223,wood,M.wood)
  if(classic) {
    noren(g,x0,2.679,width+.46,inn?6.089:7.311,k===1?0x554234:accent,food&&k===0?'そ　ば':inn&&k===1?'川 せ み':small,seed)
    if(food||inn)for(const q of sides){
      if(inn&&q===-1)continue
      lantern(g,x0+q*(width/2+2.74),13.448,4.311,inn?0xd4975e:0xb3311b,inn?7.616:5.979)
    }
    if(k===5||k===11){
      g.tube([11,14.333,3],[11,21,3],.199,darkWood)
      g.shape('boulder',11,12.427,3.427,5.97,6.21,6.34,0x5a5529,M.leafage)
      g.box(11,15.281,3.417,5.76,.931,5.776,0x836138,M.wood)
      for(const x of [-22,-16])for(const y of [3.97,9.29]){
        g.cyl(x,y,3.819,5.174,5.34,0xc8b482,M.wood)
        for(const v of sides)g.cyl(x,y+v*1.604,3.819,5.405,.272,0x605332,M.wood)
        g.sign(x,y,6.401,3.43,2.83,small,{bg:'#c7b07c',ink:'#332b1b',font:mincho,size:38})
      }
    }
  }
  if(k===3){
    g.box(-20,4.534,3.657,12.884,6.84,5.868,0x41554b,M.wood)
    shutters(g,-20,12.601,10.959,6.167,6.453,4,darkWood)
    g.box(-20,14.664,4.011,14.737,1.16,6.121,0x354438,M.zinc)
    g.sign(-20,5.262,6.642,10.811,3.91,'たばこ',{bg:'#a63832',ink:'#f8ead2',font:mincho})
  }
  if(k===6){
    g.cyl(23,6.19,3.761,2.617,10.37,0x41423d,M.zinc)
    for(let i=0;i<14;i++)g.cyl(23,3.817+i*.631,3.761,2.69,.652,[0xf3eee9,0xa13222,0x2d4a77][i%3])
    g.oval(23,13.237,3.761,2.7,2.528,2.724,linen,M.glow)
  }
  if(food||inn||k===7){
    const x=inn?-18.5:17.78
    g.at([x,1.247,5.126],-.172,()=>{
      for(const v of sides)g.box(0,3.39,v*.952,5.197,6.961,.633,cypress,M.wood,[-v*.284,0,0])
      g.sign(0,3.684,1.259,4.645,5.719,food?'お品書き':small,{bg:'#272921',ink:'#ffefd4',font:mincho,size:48,vertical:true},[-.284,0,0])
    })
  }
}
