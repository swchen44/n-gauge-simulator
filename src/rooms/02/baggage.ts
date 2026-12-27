import {PI,type V3,type Bilingual} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {sides,brass,iron} from './craft.ts'
import {person} from './travellers.ts'
import {luggageCart} from './fittings.ts'
import {caseNames,deckTop,handleX,handleY,handleHalf,manAt,numberOf,porterStory,positions,reach,type Cart} from './baggage-plan.ts'

type Bag=ReturnType<typeof positions>[number]
const leather=0x523021,oxide=0x3e3326,rubber=0x242420

// The domed lid is planked across the short axis, with a brass band at
// each end. The two curved end panels and individual straps meet its arc.
function lid(g:Shop,w:number,h:number,d:number,c:number,belt:number){
  const x=w/2-.033,y=h-.759,z=d/2-.033
  const point=(u:number,j:number,k=0):V3=>{
    const t=(j-6)/6
    return [u,y+.752*(1-t*t)+k,t*z]
  }
  for(let i=0;i<12;i++){
    g.face([point(-x,i),point(-x,i+1),point(x,i+1),point(x,i)],tint(c,i%3===1?.95:1.04),M.upholstery)
    for(const s of sides){
      const u=s*w*.311
      g.face([point(u-.093,i,.021),point(u-.093,i+1,.021),point(u+.093,i+1,.021),point(u+.093,i,.021)],belt,M.satin)
      g.face([[x*s,y-.032,0],point(x*s,i),point(x*s,i+1)],tint(c,.86),M.upholstery)
      g.tube(point((x-.032)*s,i),point((x-.032)*s,i+1),.106,leather,M.satin)
    }
  }
}

function suitcase(g:Shop,q:Bag,i:number){
  const {w,h,d,tone:c,kind}=q,box=kind==='box'||kind==='chest',arch=kind==='trunk'
  const base=arch?h-.729:h,lap=base*(arch?.94:box?.846:.652)
  const belt=arch?0xb08036:box?0x85603f:i%2?0x684732:0xbd8643
  const hw=w/2,hd=d/2
  const body=box?M.coachWood:M.upholstery
  g.shape(box?'boxLid':'valise',0,base*.5,0,w-.019,base,d-.019,c,body)
  if(arch){
    g.shape('boxLid',0,base-.075,0,w,.144,d,tint(c,.946),body)
    lid(g,w,h,d,tint(c,1.119),belt)
  }
  // A dark lip between shell and lid, narrow corner guards and two catches.
  g.shape(box?'boxLid':'valise',0,lap,0,w,.094,d,tint(c,.528),M.satin)
  if(box)g.box(0,(base+lap)/2,0,w-.018,base-lap,d-.018,tint(c,1.06),body)
  for(const s of sides){
    const x=w*.311*s
    if(box){
      for(const k of sides){
        g.box(hw*s,lap*.505,k*(hd-.164),.069,lap,.229,0x836441,M.coachWood)
        g.box(hw*s,.259,k*(hd-.192),.091,.39,.343,oxide,M.steel)
      }
      g.box(0,lap*.508,s*(hd-.012),w*.313,.301,.051,0x4c3427,M.coachWood)
      g.box(0,lap*.508+.061,s*hd,w*.278,.123,.062,0x775338,M.coachWood)
      g.box(x,h-.05,0,.304,.116,d-.006,belt,M.coachWood)
    }else{
      if(kind!=='folio'){
        for(const k of sides)g.box(x,base*.5,k*(hd-.012),.187,base,.072,belt,M.satin)
        if(!arch)g.box(x,h-.034,0,.187,.074,d,belt,M.satin)
      }
      for(const k of sides){
        g.box(s*(hw-.079),base*.155,k*(hd-.064),.181,Math.min(.48,base*.31),.146,leather,M.satin)
        g.box(s*(hw-.079),base*.89,k*(hd-.064),.188,Math.min(.315,base*.22),.146,leather,M.satin)
        g.box(s*(hw-.082),base*.132,k*hd,.055,.055,.039,brass,M.steel)
      }
    }
    const lock=box?.113:arch?.233:.192
    g.box(x,lap-.061,hd,lock,.25,.083,brass,M.steel)
    g.box(x,lap-.042,hd+.046,lock*.63,.084,.016,oxide,M.steel)
    g.box(x,lap,-hd,.275,.15,.061,brass,M.steel)
    if(!box){
      g.box(s*.526,lap-.188,hd+.022,.213,.167,.107,brass,M.steel)
      g.tube([s*.526,lap-.188,hd+.053],[s*.394,lap-.29,hd+.219],.085,leather,M.satin)
    }
  }
  if(!box)g.tube([-.419,lap-.29,hd+.219],[.419,lap-.29,hd+.219],.133,leather,M.upholstery)
  if(kind==='trunk'||kind==='chest'){
    // Applied transfer, not an additional purchased accessory.
    const label=['BERNINA','ALPINA','DAVOS'][i%3]
    g.sign(-w*(box?.309:.155),base*(box?.634:.396),hd+.012,w*.188,.553,label,
      {ink:'#f8e6bb',bg:i%2?'#853827':'#1c4a4d',border:'#ddbe76',size:27},[0,0,i%2?.144:-.094])
    g.sign(0,base*.46,-hd-.036,1.22,.491,'FALKENTAL',
      {ink:'#452e1f',bg:'#dfcd9c',size:26,border:'#ac7938'},PI)
  }
  if(!box&&i%3===2){
    g.tube([-.424,lap-.19,hd+.18],[-.636,lap-.316,hd+.191],.021,0xb8a483,M.paper)
    g.sign(-.688,lap-.423,hd+.194,.413,.22,'CH',{ink:'#693825',bg:'#e9cf91',size:24},[0,0,.184])
  }
}

function coachwork(g:Shop,t:Cart){
  const paint=t.paint
  g.shadow(0,.012,0,19.2,9.21,.73)
  // Seven 1 × 0.5 Evergreen strips, oriented longitudinally.
  for(let j=-3;j<=3;j++){
    const v=j*1.015
    g.shape('boxLid',0,deckTop-.25,v,14.32,.5,1,tint(0x81512f,.95+.114*Math.cos(j*1.823)),M.coachWood)
    for(const b of sides)g.cyl(b*6.231,deckTop,v,.102,.019,0x554631,M.zinc)
  }
  for(const s of sides){
    g.box(0,2.539,s*3.598,14.464,.917,.167,paint,M.paint)
    g.box(0,2.067,s*3.383,14.464,.166,.597,tint(paint,.837),M.paint)
    g.box(0,2.969,s*3.598,14.422,.066,.182,tint(paint,1.192),M.paint)
    g.box(0,2.152,s*1.984,14.37,.906,.266,paint,M.paint)
    g.box(7.161*s,2.336,0,.164,.535,6.82,paint,M.steel)
    g.sign(0,2.554,s*3.694,3.57,.629,'F T    ·    '+t.id,
      {ink:'#efe0bf',bg:'#22332c',size:25,border:'#a88c61'},s>0?0:PI)
    for(const k of sides){
      const x=4.426*k
      g.box(x,1.786,2.147*s,1.047,1.383,.374,paint,M.steel)
      g.cyl(x,1.194,1.934*s,.326,2.236,iron,M.steel,[PI/2,0,0])
      g.shape('cartTyre',x,1.194,2.854*s,2.388,.652,2.388,rubber,M.satin,[PI/2,0,0])
      g.cyl(x,1.194,2.854*s,1.464,.542,paint,M.paint,[PI/2,0,0])
      g.cyl(x,1.194,3.119*s,1.117,.164,0x48514b,M.zinc,[PI/2,0,0])
      g.cyl(x,1.194,3.224*s,.555,.176,0x96865e,M.steel,[PI/2,0,0])
      for(let a=0;a<5;a++){
        g.cyl(x+Math.cos(a*1.257)*.412,1.194+Math.sin(a*1.257)*.412,3.224*s,.105,.093,0x2f342d,M.steel,[PI/2,0,0])
      }
      for(let j=0;j<3;j++)g.cyl(k*(3.549+j*1.484),2.49,3.689*s,.147,.053,0x948467,M.steel,[PI/2,0,0])
    }
    const p:V3=[-6.86,2.21,handleHalf*s],b:V3=[handleX,handleY,handleHalf*s]
    g.tube(p,b,.317,paint,M.paint)
    g.tube([-7.023,2.545,handleHalf*s],[-7.361,3.3,handleHalf*s],.493,iron,M.steel)
    g.oval(...b,.332,.332,.332,paint,M.paint)
    // The grip sleeves follow the same datum as the porter's hands.
    g.tube([handleX,handleY,s*.823],[handleX,handleY,s*1.805],.386,0x553929,M.coachWood)
    for(const k of [.841,1.784])g.cyl(handleX,handleY,k*s,.419,.052,brass,M.steel,[PI/2,0,0])
  }
  g.tube([handleX,handleY,-handleHalf],[handleX,handleY,handleHalf],.318,paint,M.paint)
}

export function trolley(g:Shop,t:Cart){
  const {x,z,yaw,station}=t
  const name=numberOf(t)
  const label:Bilingual=[station+'  ·  '+t.id,station+'  ·  '+t.id]
  const item=g.kit('gepaeck',[x,0,z],[16.61,7.43,7.4],()=>coachwork(g,t),yaw,1,label,name)
  item.materials=luggageCart()
  g.at([x,0,z],yaw,()=>{
    for(const [i,q] of positions(t).entries()){
      const piece=g.kit('N3088',[q.x,q.base,q.z],[q.w,q.h,q.d+.291],()=>suitcase(g,q,i),q.yaw,1,caseNames[q.kind],q.id)
      piece.inspection={id:'inspect',name:caseNames[q.kind],
        target:g.world(q.x,q.base+q.h*.54,q.z),eye:g.world(q.x+3.87,q.base+7.481,q.z+9.87),fov:32,aperture:.019}
    }
    if(t.porter){
      const staff=person(g,[handleX-reach,0,0],-PI/2,'porter',t.porter,porterStory)
      staff.key=manAt(t)
      staff.inspection={id:'inspect',name:porterStory,
        target:g.world(-9.566,7.31,0),eye:g.world(-4.398,10.24,11.671),fov:41,aperture:.037}
    }
    // Stay on the platform side of both rolling envelopes, even with
    // trains alongside. The island is flanked by two working lines.
    const island=t.id==='F3'
    item.inspection={id:'inspect',name:label,
      target:g.world(-1.741,4.78,0),eye:g.world(island?12.6:-15.011,11.103,13.55),fov:46,aperture:.068}
  })
}
