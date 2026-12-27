import {clamp,offset,PI,rng,smooth,TAU} from '../../core/geometry.ts'
import {M,Shop,mix,tint} from '../../render/workshop.ts'
import {Nursery} from '../01/planting.ts'
import {back,front,bank,ravine,millRun,millGully,hx} from './outline.ts'
import {Relief,crossAt,ripple,fort,sunTerrace,innTerrace,plaza,pasture,mouth,gates,tailwater,millWater} from './relief.ts'
import {circuits} from './tracks.ts'
import {gallery} from './aperture.ts'
import type {Turf} from './turf.ts'

const larch=[0xb88833,0xc59838,0x90542d,0xb96232,0xaa7d34,0xad872d]
const spruce=[0x214333,0x294635,0x344e37,0x1d4137,0x355434,0x304b3a]
const lime=[0x617331,0x586339,0x536636,0x677535,0x444f2a,0x465d28]
const heath=[0x394f22,0x506a30,0x7d883e,0x667c30,0x446036,0x354823,0x8c8439]
function reserved(x:number,z:number,pad:number){
  // Keep the buildings, platform edges and their sight lines open.
  return plaza(x,z)>.35||pasture(x,z)>.36||sunTerrace(x,z)>.14||innTerrace(x,z)>.15||fort(x,z)<74+pad||
    (x>-1352-pad&&x< -606+pad&&z>-331-pad&&z<505+pad)||
    (x>-1114-pad&&x< -557+pad&&z>417&&z<659+pad)||
    (x>495-pad&&x<987+pad&&z<-573+pad)||
    (x>915-pad&&x<1232+pad&&z>356-pad&&z<507+pad)
}
function room(x:number,y:number,z:number,h:number){
  let clear=bank(x,z)
  if(z>-127&&Math.abs(ravine(x,z))<97&&y<tailwater(x,z)+2.9)return 0
  if(millRun(x,z)>65&&Math.abs(millGully(x,z))<97&&y<millWater(millRun(x,z))+2.6)return 0
  for(const q of crossAt(x,z,98)){
    // Deep inside a portal the rock lid thins very quickly at the
    // shoulders. Leave space for the full lining as well as the train.
    if(y>q.pose.y+54||y+h<q.pose.y-13&&q.span<0)continue
    clear=Math.min(clear,q.d-(q.buried||q.span>0?22:18.5))
  }
  return clear
}
function rocks(g:Shop,land:Relief,n:Nursery){
  const r=rng(5218)
  // Exposed ledges of slate and limestone, interspersed with small mats
  // of dwarf juniper. Align broad rocks along the contours of the cut.
  for(let i=0;i<4440;i++){
    const x=r(-626,1506),z=r(-745,462)
    if(bank(x,z)<15||reserved(x,z,0)||mouth(x,z,28,43))continue
    const slope=land.slope(x,z,9)
    if(slope<.73||slope>7.7||ripple(x*.206,z*.21)<-.47)continue
    const y=land.height(x,z)
    if(y<8&&z<270)continue
    const clear=room(x,y-33,z,56)
    if(clear<8)continue
    const dir=Math.atan2(land.height(x+5,z)-land.height(x-5,z),land.height(x,z-5)-land.height(x,z+5))
    const size=Math.min(r(9,43),clear*1.02)
    const base=mix(0x827e74,0xaaa396,r())
    const k=r(1,3.6)
    // Follow the same exposed bed a few millimetres uphill if the
    // original outcrop would now protrude through a station window.
    const u=z< -643&&x>gallery.left-16&&x<gallery.right+16&&y>42&&y<129?z+11:z
    // Place loose talus on the bank, clear of the middle waterfall.
    const onFall=z> -104&&z< -80&&Math.abs(x-423)<14
    const pos:[number,number,number]=onFall?[x-21,land.height(x-21,u),u]:[x,u===z?y:land.height(x,u),u]
    g.kit('rock',pos,[size,size*.79,size*.54],()=>{
      for(let j=0;j<k;j++){
        const w=size*r(.46,1)
        g.shape(w<9?'bead':'boulder',r(-.31,.31)*size,r(-.46,.38)*size,0,
          w,w*r(.39,.92),w*r(.36,.71),tint(base,r(.79,1.13)),M.schist,[r(-.32,.44),r(-.28,.27),r(-.52,.24)])
      }
    },dir,size*size*.0046)
    if(r()<.43){
      const w=r(.21,.6)*size
      g.kit('foliage',pos,[size,w,size],()=>{
        for(let j=0;j<4;j++)n.cluster(r(-.54,.54)*size,w*.37,-size*.122,
          w*r(.71,1.27),w*r(.48,1.04),n.pick(heath))
      },dir,w**3*.00037)
    }
  }
}
function firs(g:Shop,land:Relief,n:Nursery,turf:Turf){
  const r=rng(436)
  type Tree={x:number,z:number,w:number}
  const planted:Tree[]=[]
  function plant(x:number,z:number,deep:boolean){
    const y=land.height(x,z)
    if(bank(x,z)<18||y< -9||reserved(x,z,18)||mouth(x,z,36,48))return
    if(z>355&&Math.abs(ravine(x,z))<239||millRun(x,z)>260&&Math.abs(millGully(x,z))<170)return
    const steep=land.slope(x,z)
    if(steep>1.48||y<45&&steep>.85)return
    const backdrop=z< -500||x<-1443||x>1447
    const under=x> -542&&x<40&&z> -137&&z<308&&y<131
    const clear=room(x,y-5,z,124)
    if(clear<12.7||under&&z>5&&x< -150&&r()<.84)return
    const patch=ripple((x+54)*.165,z*.099)
    const pine=!under&&(r()<.42+smooth(46,352,y)*.32+(backdrop?.19:0))
    const autumn=r()+patch*.065>(pine?.955:.77)
    const grown=pine?r(60,deep||backdrop?121:78):r(23,under?39:backdrop?87:y>155?67:53)
    const h=z< -670&&Math.abs(x-gallery.x)<116?Math.min(grown,pine?60:46):grown
    const reserve=Math.min(clear*.93,grown*(pine?.498:.7))
    const w=Math.min(reserve,h*(pine?.498:.7))
    if(planted.some(t=>(x-t.x)**2+(z-t.z)**2<((t.w+reserve)*(deep?.283:.355))**2))return
    const c=tint(n.pick(autumn?larch:pine?spruce:lime),r(.88,1.16))
    const rich=r()<.19
    if(x>1429&&z>128&&z<356||x>300&&x<490&&z<212&&z> -201)return
    planted.push({x,z,w:reserve})
    // Transplant the two conifers in the gallery footprint to the
    // verge. Keep the grove's spacing and seeds everywhere else.
    const move=z> -698&&z< -652&&Math.abs(x-gallery.x)<116&&y<64
    if(move){
      x+=x<gallery.x?2:20
      z=-715+5*Math.sin(x)
    }
    const bed=move?land.height(x,z):y
    const base=Math.min(bed,turf.surface(x,z,bed)+.34)
    n.tree(x,base-1.6,z,h,pine,rich,c,w)
    if(pine){
      // Short inner sprays close up an Alpine spruce without enlarging
      // the outer silhouette or the reserved loading gauge.
      const item=g.catalog.items.at(-1)!
      g.use(item,()=>{
        for(let j=0;j<21;j++){
          const u=j/21,d=w*(1-u*.82),a=2.39996*j+x,k=d*.178
          n.cluster(x+Math.sin(a)*k,base+h*(.232+u*.685),z+Math.cos(a)*k,d*.456,h*.147,tint(c,.78+u*.27))
        }
      })
    }
  }
  for(let i=0;i<260;i++){
    const x=r(-1493,1487),z=r(-728,488)
    const deep=z<-548||x>625&&z< -55||x< -1298
    if(!deep&&r()<.32)continue
    const count=deep?r(8,24):r(3,12)
    for(let j=0;j<count;j++){
      const a=j*2.39996,rad=Math.sqrt(j)*r(18,35)
      plant(x+Math.cos(a)*rad,z+Math.sin(a)*rad,deep)
    }
  }
  for(let i=0;i<1030;i++){
    const x=r(-1494,1494)
    plant(x,r(back(x)+22,front(x)-51),false)
  }
  for(const {p,sin,cos} of gates)for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      const lateral=r(51,76)*side,along=r(-24,48)
      plant(p.x+cos*along-sin*lateral,p.z+sin*along+cos*lateral,false)
    }
  }
}
function scrub(g:Shop,land:Relief,n:Nursery){
  const r=rng(9111)
  for(let i=0;i<5113;i++){
    const x=r(-hx+13,hx-13),z=r(back(x)+11,front(x)-10)
    if(reserved(x,z,3)||mouth(x,z,16,33))continue
    const y=land.height(x,z)
    if(y<-24||room(x,y-.81,z,17)<6.2||ripple(.37*x,.27*z)<-.47)continue
    const w=clamp(r(6,23)+ripple(x,z),5,Math.min(bank(x,z)*.855,room(x,y-2,z,31)*(z>570?1.07:1.23)))
    if(w<5.2)continue
    const col=r()<.053?n.pick(larch):n.pick(heath)
    const h=w*r(.43,1.15)
    // Keep the original seed sequence when a patch is transplanted from
    // the new station terrace to the top of the cutting behind it.
    const u=x>547&&x<773&&z< -551?-548+Math.abs(Math.sin(x))*9:
      x>gallery.left-12&&x<gallery.right+12&&z< -642&&z> -689?-708-13*Math.cos(x):z
    const base=u===z?y:land.height(x,u)
    g.kit('foliage',[x,base-.8,u],[w,h,w],()=>{
      for(let j=0;j<4;j++)n.cluster(w*r(-.31,.31),r(.21,.75)*h,w*r(-.21,.21),w*.79,h,tint(col,r(.77,1.2)),3)
      if(land.slope(x,z,3)<.07)g.shadow(0,.97,0,w*1.3,w*1.08,.44)
    },0,w*w*h*.00029)
  }
  for(const c of circuits){
    for(let s=0;s<c.path.length;s+=r(7,17)){
      if(c.tunnel.some(([a,b])=>s>a-15&&s<b+15))continue
      const p=c.path.at(s)
      for(const sign of [-1,1]){
        const [x,,z]=offset(p,0,0,sign*r(16.3,31))
        if(bank(x,z)<8||reserved(x,z,0)||mouth(x,z,23,42))continue
        const y=land.height(x,z)
        if(Math.abs(p.y-y-7.3)>8.6||crossAt(x,z,24).some(q=>q.d<=15.5||q.span> -12&&q.span<18))continue
        const k=Math.min(r(2.4,6.7),Math.max(1.14,Math.hypot(x-p.x,z-p.z)-18.1))
        g.kit('24-410',[x,y,z],[k*2,3,k*2],()=>{
          n.tuft(0,.12,0,k,Math.floor(r(14,46)),tint(0x8e9c48,r(.68,1.17)))
          if(r()<.31)n.cluster(0,.71,0,k*1.31,k*.68,n.pick(heath))
        },0,.0041*k)
      }
    }
  }
}
// Small outcrops and dwarf junipers sit on the returns of the two valley
// portals. Keep the coping stones and the dates visible from the platforms.
function talberg(g:Shop,land:Relief,n:Nursery){
  const r=rng(884)
  for(const [x,z,w,h] of [
    [1369,150,14,8],[1379,158,9,5],[1386,158,8,6],[1396,144,17,9],[1402,153,12,6],
    [1409,153,14,11],[1418,157,10,6],[1446,159,15,8],[1452,139,16,10],[1435,130,15,13],
    [1350,172,15,11],[1343,200,9,6],[1340,203,7,4],[1352,182,11,7],
    [1465,169,12,9],[1467,182,9,6],[1471,197,12,6],[1478,212,7,5],
    [1480,222,12,9],[1461,223,8,4],[1459,226,5,4],[1414,213,6,3]
  ]){
    const y=land.height(x,z)
    const clump=g.kit('foliage',[x,y,z],[w,h,w],()=>{
      const green=n.pick(heath)
      for(let j=0;j<7;j++){
        const a=j*2.4,span=j===0?0:w*.36
        n.cluster(Math.sin(a)*span,r(.05,.67)*h,Math.cos(a)*span,
          w*r(.48,.83),h*r(.62,1.3),tint(green,r(.65,1.17)))
      }
      n.tuft(.17*w,1.32,.22*w,w*.74,23,0x9c9b48)
    },0,w*w*h*.00036)
    clump.materials=[{sku:'24-410',qty:.007}]
  }
  for(const [x,z,w] of [[1463,154,16],[1461,162,11],[1465,164,15],[1468,174,9],[1464,184,4],[1468,191,6],
    [1345,179,8],[1353,172,11],[1340,187,13],[1338,192,6],[1342,201,4]]){
    const y=land.height(x,z)
    g.kit('rock',[x,y,z],[w,w*.88,w],()=>{
      g.shape('boulder',0,w*.112,0,w,w*.88,w*.96,tint(0x89847f,r(.77,1.18)),M.schist,[.4,r(0,PI),-.2])
    },0,w**3*.00043)
  }
}
export function woodland(g:Shop,land:Relief,turf:Turf){
  const n=new Nursery(g,741)
  rocks(g,land,n)
  firs(g,land,n,turf)
  scrub(g,land,n)
  talberg(g,land,n)
  g.finish()
}
