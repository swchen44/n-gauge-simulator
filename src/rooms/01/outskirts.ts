import { Shop,M,tint } from '../../render/workshop.ts'
import { PI,rng,smooth,clamp,type V3 } from '../../core/geometry.ts'
import { bank,fence,sides,gable,cooler,facadeWindow,awning } from './joinery.ts'
import { person,cycle,car,bench } from './life.ts'
import { house } from './buildings.ts'
import { Nursery } from './planting.ts'

const paint=0xe7e3d3,stone=0x9a9483,asphalt=0x79766b
// Lanes join the end of the 31.01 mm terrace to the central road. The west
// junction continues straight to the level crossing. On the east the same
// centre line folds back into the town below the clinic.
function curve(g:Shop,s:number) {
  const radius=74,first=127,begin=first+radius*PI/2
  const turn=begin+705.5-609.85,end=s>0?turn+82*PI/2:turn+82
  const point=(u:number,d:number,h:number):V3=>{
    const slope=clamp((u-76)/(turn-73)),y=31.01-29.005*(slope<.09?slope*slope/.1638:slope>.91?1-(1-slope)*(1-slope)/.1638:(slope-.045)/.91)
    let x=0,z=0
    if(u<first){x=853+u;z=535.85-d}
    else if(u<=begin){
      const a=(u-first)/radius
      x=980+(radius+d)*Math.sin(a)
      z=609.85-(radius+d)*Math.cos(a)
    }else if(u<=turn||s<0){
      x=1054+d;z=609.85+u-begin
    }else{
      const a=(u-turn)/82
      x=972+(82+d)*Math.cos(a)
      z=705.5+(82+d)*Math.sin(a)
    }
    return [s*x,y+h,z]
  }
  g.kit('road',[0,0,0],[2220,32,278],()=>{
    const n=Math.ceil(end/6.55)
    const width=(u:number)=>16.9+smooth(first,turn,u)*4.3
    for(let i=0;i<n;i++){
      const a=i*end/n,b=(i+1)*end/n
      const strip=(offset:number,w:number,h:number,col:number,look:number,multiplier=1)=>{
        const side=(u:number)=>width(u)*multiplier+offset
        g.face([point(a,side(a),h),point(a,side(a)+w,h),point(b,side(b)+w,h),
          point(b,side(b),h)],col,look)
      }
      const band=(u:number,q:number,h=0)=>point(u,q*width(u),h)
      g.face([band(a,-1),band(a,1),band(b,1),band(b,-1)],asphalt,M.asphalt)
      if(a>begin&&i%4<2&&i<n-2)strip(-.39,.78,.116,paint,M.asphalt,0)
      for(const k of sides){
        const p=(u:number,v:number,h:number)=>point(u,(width(u)+v)*k,h)
        if(i<n-2||s>0||k>0)strip(-2.8*k-.36,.72,.078,paint,M.asphalt,k)
        strip(k>0?0:-2.2,2.2,.59,0xa6a18f,M.concrete,k)
        g.face([p(a,0,0),p(b,0,0),p(b,0,.59),p(a,0,.59)],0x837a6b,M.concrete)
        const floor=(u:number):V3=>{const [x,,z]=p(u,2.2,0);return [x,-8,z]}
        g.face([p(a,2.2,.59),p(b,2.2,.59),floor(b),floor(a)],0x797569,M.rock)
        if(i<n-1&&a>7&&(k>0||(b<turn-16))){
          for(const h of [2.81,4.77])g.beam(p(a,1,h),p(b,1,h),.687,0xdbd9c9,M.zinc)
          if(i%2===0)g.tube(p(a,1,.44),p(a,1,5.12),.66,0x7f7d72,M.zinc)
          if(i%4===0)g.cyl(...p(a,1,5.25),.987,.53,0xd88816,M.glow)
        }
      }
    }
    if(s<0){
      for(const q of sides)g.box(-1054+q*22.31,-2.51,798.01,2.21,10.21,21.64,0x9a9687,M.concrete)
      g.box(-1054,-2.55,798.01,41.99,9.116,21.66,asphalt,M.asphalt)
      g.box(-1043,2.082,756.4,16.25,.145,1.76,paint,M.asphalt)
      g.box(-1054,2.138,808.41,37,.068,.52,0x757064,M.zinc)
    }
  },0,0,['山城外環路，面積含於街區','Hillside road included in town area'])
}
function slopes(g:Shop,n:Nursery,s:number) {
  const r=rng(51493+s)
  g.kit('masonry',[s*853,-7.31,606.92],[108,38.36,4],()=>{
    bank(g,[0,0,0],108.47,38.35,0,0x867f73,1)
    fence(g,0,38.73,-1.34,105.94,6.13,0x857e69)
  },-s*PI/2,108.47*38.35*1e-6,['住宅邊界擋牆','End wall of terrace'])
  g.kit('masonry',[s*950,27.73,517.46],[194,40.45,5],()=>{
    bank(g,[0,0,0],194,40.45,0,0x746f60,1)
    g.box(0,8.56,-18.65,194,64,36.11,0x768334,M.flock)
    fence(g,0,40.67,-1.11,194,5.88,0x747062)
  },0,194*40.45*1e-6,['線路旁的院牆','Railway retaining wall'])
  // Clear space across both carriageways. Heights here match the planted
  // berm between the roads in Ground.height.
  for(let i=0;i<11;i++){
    const u=r(866,1013),v=r(565,659)
    const grade=Math.min(37.54-34.1*smooth(521,672,v),
      37.39-clamp((u-906+Math.max(0,v-536)*.91)*.155,0,29.005))
    const y=-7.3+grade*smooth(849,870,u)*(1-smooth(994,1093,u))*(1-smooth(651,682,v))
    if(u>968&&v<622)continue
    n.tree(u*s,y-4,v,r(47,98),i%4===0,i%3===0,undefined,Math.min(62,(1027-u)*1.23))
    for(let j=0;j<5;j++)n.bush((u+r(-8,8))*s,y-3.1,v+r(-6,6),r(12,19),r(11,24))
  }
  for(let i=0;i<21;i++)n.bush((855+i*9)*s,67.91,r(496,512),r(14,21),r(8,18))
  for(let j=0;j<6;j++){
    const x=886+30.3*j
    n.tree(x*s,67.76,505.1,r(43,82),j===5,true,undefined,29)
  }
  for(let i=0;i<7;i++) {
    const x=1054+r(1,28)
    n.bush(s*x,39.11,508.1,r(23,42),r(35,65))
    n.bush(s*x,23.48,517.4,r(21,38),r(44,56))
  }
  for(let i=0;i<20;i++){
    const z=r(577,813),x=r(1086,1111)
    n.tree(x*s,-8.93,z,r(56,87),i%3===0,false,undefined,42)
    for(let j=0;j<4;j++)n.bush((x+r(-5,8))*s,-7.31,z+r(-11,12),r(15,34),r(12,27))
  }
}
export function edges(g:Shop,n:Nursery){
  for(const q of sides){curve(g,q);slopes(g,n,q)}
}

function kura(g:Shop,x:number,z:number){
  // Hand cut white storehouse. Recessed shutter, dark waist tiles, plaster
  // firewalls which project past the outer edge of the gable.
  g.kit('shed',[x,3.37,z],[58,51,60],()=>{
    const slate=0x42464b,wall=0xf1e4c6
    g.shadow(0,.2,0,76,71)
    g.box(0,1.52,0,54,3.56,54,stone,M.concrete)
    g.box(0,21.73,0,51,37.19,50,wall,M.stucco)
    g.box(0,9.13,0,51.48,12.38,50.77,0x3b3935,M.concrete)
    for(const s of sides){
      g.at([0,0,s*25.29],s<0?PI:0,()=>{
        for(const u of [-15.28,15.28]){
          g.box(u,28.63,0,10.27,12.18,1.27,0xffecd0,M.stucco)
          g.box(u,28.63,.76,8.84,10.55,.57,0x342a20,M.dark)
          for(const q of [-3,-1,1,3])g.box(u+q,28.66,1.04,.69,10.48,1,0x5d4432,M.wood)
          awning(g,u,34.89,1.22,12.43,3.65,slate)
          g.box(u,23.22,.81,9.92,.97,2.77,wall,M.concrete)
        }
        for(let i=-11;i<=11;i++)for(const a of sides)
          g.box(i*2.14,9,.38,.178,14.21,.188,0xe7dabb,M.plaster,[0,0,.559*a])
        if(s===1){
          g.box(0,10.22,1.21,17.27,20.63,2.04,0x7a563a,M.wood)
          for(let j=-3;j<=3;j++)g.box(j*2.32,10.52,2.29,1.91,18.82,.39,0x52362a,M.wood)
          for(const h of [3.53,11.18,18.58])g.box(0,h,2.61,16.56,.85,.69,0x42372c,M.zinc)
          awning(g,0,21.44,1.42,22,6.3,slate)
        }
      })
      g.box(s*25.79,21.66,0,.88,36.56,51.45,wall,M.plaster)
    }
    gable(g,39.44,57.23,56.92,10.28,slate,0xe2d8b3)
    for(const j of [-2,1,3]){
      const x=j*6.19
      g.cyl(x,2.21,31,3.89,4.11,0x8e6b43,M.wood)
      for(const y of [.86,3.32])g.cyl(x,y,31,4.03,.43,0x42443e,M.zinc)
    }
  },0,(51*38*4+57*61+1100)*1e-6,['白牆土藏，自製','Hand-built plastered storehouse'])
}
function clinic(g:Shop){
  g.kit('shed',[905,3.37,698],[80,48.6,54],()=>{
    const cream=0xe3dbc3,cyan=0x457570,ink=0x305555
    g.shadow(0,.21,0,89,67,.78)
    g.box(0,22,0,76,44,48,cream,M.stucco)
    g.box(0,2.61,0,76.63,5.21,48.83,0x9a9b91,M.concrete)
    g.box(0,44.23,0,79.26,1.47,51.24,0x66756d,M.concrete)
    for(const s of sides){
      g.at([0,0,23.9*s],s<0?PI:0,()=>{
        for(const x of [-35,-17,0,17,35])g.box(x,23.5,.29,1.15,38.42,1.17,0xb2ac93,M.stucco)
        for(const u of [26.4,8.56,-8.56,-26.4]){
          facadeWindow(g,u,32.82,1,14.13,11.07,4,0xb6b7ad,2)
          if(s<0||Math.abs(u)>14)facadeWindow(g,u,11.71,.99,14.12,11.68,4,0xb6b7ad,1)
        }
        g.box(0,41.97,.82,76.3,1.47,1.56,cyan)
        g.box(0,20.77,1,76.27,1.19,1.67,ink,M.zinc)
        if(s<0)return
        for(const k of sides){
          g.box(6.99*k,9.21,.95,14.04,18.34,1.89,cyan,M.satin)
          g.box(7.04*k,10.33,2.06,12.87,12.75,.26,0x374742,M.polished)
          g.cyl(1.28*k,8.57,2.53,.32,4.04,0xded6c7,M.zinc)
          g.box(18.14*k,9,9,.89,17.94,.89,0x687b6e,M.zinc)
        }
        g.box(0,18.83,6,41.21,1.83,13.11,cyan)
        g.box(0,21.04,11,36.04,5.11,2.88,cream)
        g.sign(0,21.03,12.51,35,4.73,'水 瀬 医 院',{bg:'#f6efe4',ink:'#204c49',size:66},0,1)
        g.box(0,1,7.2,32,2,13.87,0xb6b3a7,M.concrete)
        g.box(0,.5,15,32,1,3.34,0xbcb8a9,M.concrete)
      })
      for(const j of [-12,12])cooler(g,[24*s,45.01,j],0)
    }
  },0,(76*48+2*(76+48)*44+1350)*1e-6,['水瀨診所，自製外牆','Minase clinic, scratchbuilt walls'])
  g.kit('road',[989,0,700],[34,10.7,74],()=>{
    g.box(0,-2.36,0,34.03,11.46,72.71,0xb4ae9b,M.concrete)
    for(let i=0;i<4;i++)g.box(-37+18*i,3.403,704-700,.544,.12,35.07,paint)
    g.box(-10,3.429,-14,53.93,.118,.54,paint)
    for(const x of [-28,-10,8])g.box(x,3.91,-13.47,8.822,1.27,1.33,0x817666,M.concrete)
  },0,0,['診所停車區，計入街區','Clinic car park included in town'])
  person(g,[912,3.39,743],1.47,'bag',0x995849)
  for(const x of [961,979,997])car(g,[x,3.38,704],PI/2,x===961?0xe6e3df:x===979?0x364347:0x998979)
}
export function parkLots(g:Shop,n:Nursery){
  const r=rng(2461)
  clinic(g)
  kura(g,-883,704)
  kura(g,580,703)
  for(const [x,z,angle,id] of [[-969,706,.087,81],[-786,703,.044,109],[-663,705,.059,104],[793,698,.01,193]]){
    house(g,x,3.37,z,id,angle)
    for(const s of sides)n.bush(x+s*22,3.39,740,r(12,17),r(9,15))
    n.garden(x-10.1,3.39,743.99,14.44,4.19,true,id)
    if(x<0)cycle(g,[x+35,3.38,726],-1.46,0x385771)
  }
  for(const x of [-1017,-929,-843,-749,-603,-583,620,643,751,839,860,1012]){
    if(x!==1012&&x!==-1017)n.tree(x,3.36,r(682,732),r(43,78),false,true,undefined,40)
    const d=x===1012?10:18
    g.kit('road',[x,3.37,716],[d,1.4,64],()=>{
      g.box(0,.114,0,d,.246,64,0x72813e,M.flock)
      for(const q of sides)g.box((d/2)*q,.573,0,.77,1.14,64,stone,M.concrete)
      for(let i=0;i<11;i++){
        const z=r(-31,30)
        n.bush(r(-d*.41,d*.41),.144,z,r(7,14),r(6,16))
        n.tuft(r(-d*.41,d*.41),.137,z,2.73,14)
      }
    },0,0,['植栽帶，併入人行道','Planted margin included in pavement'])
  }
  for(const s of sides){
    const start=628,end=s>0?1049:1019
    g.kit('masonry',[(start+end)*.5*s,-7.3,898.7],[end-start,9,3.17],()=>{
      bank(g,[0,0,0],end-start,8.54,0,0x777468,1)
      fence(g,0,8.89,-1.85,end-start,5.46,0x757c70,0,11.73)
      g.box(0,4.2,-20,end-start,8.41,39.1,0x737939,M.flock)
    },0,(end-start)*8.54e-6,['綠帶護牆','Planted ledge along the lower railway'])
    for(let j=0;j<55;j++){
      const u=r(start+8,end-9)*s,v=r(858,889)
      n.bush(u,.91,v,r(6,19),r(7,15),j%3===1?0x798339:undefined)
      if(j%9===1)n.tree(u,1.08,v,r(31,62),false,true,undefined,38)
    }
    for(let j=0;j<59;j++)n.bush(s*r(630,972),1.05,r(843,854),r(10,19),r(6,16))
    if(s===1)for(let j=0;j<18;j++){
      const a=r(.14,1.43),d=r(111,132)
      n.bush(972+Math.cos(a)*d,1.04,705.5+Math.sin(a)*d,r(15,23),r(10,17))
    }
  }
}
