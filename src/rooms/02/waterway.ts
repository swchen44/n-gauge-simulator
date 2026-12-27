import {rng,clamp,smooth,lerp,type V3,type Bilingual} from '../../core/geometry.ts'
import {Shop,M,mix,tint,type Item} from '../../render/workshop.ts'
import type {Resin} from '../../render/resin.ts'
import {Nursery} from '../01/planting.ts'
import {bank,front,ravine,stream,millRun,millGully} from './outline.ts'
import {Relief,crossAt,tailwater,millWater,ripple} from './relief.ts'
import type {Turf} from './turf.ts'

// The two rivers descend over sculpting gel into horizontal clear pours.
// Intersect each terrain triangle with the local water plane. Reusing the
// diagonal and jittered vertices avoids hard edges and dry wedges midstream.
type Corner={point:V3,d:number,lip:boolean}
export function wetted(a:Corner,b:Corner,c:Corner){
  const path:Corner[]=[]
  let last=c
  for(const next of [a,b,c]){
    if(last.d*next.d<0){
      const t=last.d/(last.d-next.d),[x,y,z]=last.point,[u,v,w]=next.point
      path.push({point:[lerp(x,u,t),lerp(y,v,t),lerp(z,w,t)],d:0,lip:last.lip&&next.lip})
    }
    if(next.d>=0)path.push(next)
    last=next
  }
  return path
}
function area(a:V3,b:V3,c:V3){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
  return .5*Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)
}

type Streamline=(l:number,w:number)=>V3
const talbach:Streamline=(z,w)=>[stream(z)+w,tailwater(0,z),z]
const brook:Streamline=(t,w)=>{
  const u=w+5*Math.sin(t/27)
  return [-1040-.7547*t+.6561*u,millWater(t),223+.6561*t+.7547*u]
}

type View=[V3,V3,number,number]
const bankViews:Record<string,View>={
  'Talbach-1':[[454,117,171],[408,37,26],33,.284],
  'Talbach-2':[[300,64,213],[370,-18,134],37,.219],
  'Talbach-3':[[182,130,359],[145,-99,301],26,.381],
  'Talbach-4':[[38,-41,634],[8,-117,473],28,.232],
  'Muehlbach-1':[[-1274,49,388],[-1224,-47,345],38,.219],
  'Muehlbach-2':[[-1457,27,650],[-1365,-80,505],23,.283]
}

function shingle(g:Shop,turf:Turf,r:ReturnType<typeof rng>,sap:Nursery,bundle:Item,a:V3,b:V3){
  // Grade fine gravel into coarse scree by following the wet edges. Embed
  // each piece in the actual triangle, even along a nearly vertical face.
  const length=Math.hypot(b[0]-a[0],b[2]-a[2])
  const t=r(),x=lerp(a[0],b[0],t),z=lerp(a[2],b[2],t)
  const flow=x< -600?millWater(millRun(x,z)):tailwater(x,z)
  const side=ripple(x*.31,z*.57)
  if(bank(x,z)<7||length<.55||x< -600&&(z<284||x> -1185)||r()<.31-.21*side)return
  if(x>0&&z< -12&&x>379&&x<454)return
  const c=r()<.64?0x8d8170:0x676258
  g.use(bundle,()=>{
    for(let k=0;k<7;k++){
      const u=x+(k?r(-4.76,4.76):0),v=z+(k?r(-5.21,5.21):0)
      const level=x< -600?millWater(millRun(u,v)):tailwater(u,v)
      const y=turf.surface(u,v,-500)
      const d=k===0?2.81+6.36*r()**1.64:.86+2.28*r()**2
      if(y<level-2.7-d*.44||y>level+11.22||bank(u,v)<d*.72)continue
      const height=d*r(.554,.926)
      g.shape(k||d<5?'bead':'boulder',u,y+height*.115,v,d*1.235,height,d,
        tint(c,r(.81,1.31)*(y<level+.7?.785:1)),k?M.rock:M.schist,[r(-.43,.38),r(0,6),r(-.21,.52)])
      bundle.qty+=d*d*height*.00064
      if(k===0&&d>3.21&&side>.13&&Math.abs(flow-y)<4.7){
        const radius=d*.54
        sap.tuft(u,y+height*.213,v,radius*.42,11,r()<.71?0x959852:0xbca15c)
        for(let j=0;j<4;j++)g.shape('bead',u+r(-.47,.47)*d,y+r(.23,.44)*height,v+r(-.33,.33)*d,
          radius*.754,radius*.538,radius*.731,tint(0x5e672b,r(.632,1.12)),M.hedge)
        bundle.materials![0].qty+=.000124*radius**2
        bundle.materials![1].qty+=.00071*radius**3
      }
    }
  })
}

export function creeks(g:Shop,ground:Relief,resin:Resin,turf:Turf){
  const r=rng(7721),scatter=rng(26172),sap=new Nursery(g,721)
  function bed(at:Streamline,start:number,end:number,major:boolean){
    const station=major?(x:number,z:number)=>z:millRun
    const offset=major?ravine:millGully
    const reach=(id:string,atPoint:V3,size:V3,slow:boolean,note:Bilingual)=>{
      const item=g.catalog.add(slow?'water':'C1212',atPoint,size,0,0,note,id)
      const [eye,target,fov,aperture]=bankViews[id]
      item.inspection={id:'inspect',name:note,eye,target,fov,aperture}
      item.materials=[{sku:'gravel',qty:0}]
      return item
    }
    const sites=major?[
      reach('Talbach-1',at(42,4),[132,49,161],false,['石拱橋下的深潭','Plunge pool below the viaduct']),
      reach('Talbach-2',at(155,0),[171,69,121],false,['鐵橋下的急流','Rapids below the iron arch']),
      reach('Talbach-3',at(303,33),[219,62,194],false,['岩縫裡的彎道','The bend in the gorge']),
      reach('Talbach-4',at(456,-6),[128,1.5,125],true,['木棧橋下的靜水','Still water under the trestles'])
    ]:[
      reach('Muehlbach-1',at(247,-13),[143,67,164],false,['磨坊出水口下游','Below the mill outlet']),
      reach('Muehlbach-2',at(430,0),[141,1.5,162],true,['桁架橋下的靜水','Still water under the trusses'])
    ]
    const scree=sites.map(item=>{
      const stone=g.catalog.add('rock',item.pos,[item.size[0],item.size[1]+11,item.size[2]],0,0,item.note,item.key+'-Ufer')
      stone.inspection=item.inspection
      stone.materials=[{sku:'24-410',qty:0},{sku:'foliage',qty:0}]
      return stone
    })
    const index=(t:number)=>major?t<102?0:t<201?1:t<401?2:3:t<316?0:1
    const corner=([x,y,z]:V3):Corner=>{
      const h=major?tailwater(x,z):millWater(millRun(x,z))
      return {point:[x,h,z],d:h-y,lip:Math.abs(front(x)-z)<.003}
    }
    const strip=(a:Corner,b:Corner,c:Corner)=>{
      if(a.d<=0&&b.d<=0&&c.d<=0)return
      const wet=wetted(a,b,c)
      if(wet.length<3)return
      const ps=wet.map(q=>q.point)
      const x=(ps[0][0]+ps[1][0]+ps[2][0])/3,z=(ps[0][2]+ps[1][2]+ps[2][2])/3
      const t=station(x,z)
      const item=sites[index(t)]
      const width=area(ps[0],ps[1],ps[2])+(ps.length===4?area(ps[0],ps[2],ps[3]):0)
      if(width<.000001)return
      // Measure the developed wet area, accounting for the steep slopes.
      item.qty+=width*(item.sku==='water'?.0015:.0025)
      item.materials![0].qty+=width*.00047
      const colors:number[]=[],foam:number[][]=[]
      for(const {point:[x,,z],d} of wet){
        const t=station(x,z),fine=ripple(x,z),wash=ripple(x*.41,z*.32)
        const shallow=1-smooth(.7,10.2,d)
        const rapid=major?smooth(-23,137,t)*smooth(391,307,t):smooth(109,172,t)*smooth(332,261,t)
        const plunge=major?1-smooth(9,33,Math.hypot((x-421)*1.18,z+38)):0
        const jet=1-smooth(4,major?36:27,Math.abs(offset(x,z)-wash*4-(major?11:-14)))
        const air=clamp(.053+.19*wash+.182*fine+.17*rapid+.36*shallow)
        const color=mix(0x164745,0x789e82,clamp(.176+.646*shallow+.057*wash+.089*fine))
        colors.push(mix(color,0xa5d2c6,.68*plunge+.146*air+.17*jet*rapid))
        foam.push([2.111+.881*clamp(.166*air+rapid*(.34+.51*jet)+plunge),
          .168+.16*rapid+.417*jet*rapid+.658*air+1.13*plunge])
      }
      if(major&&t>=401)resin.include(Math.min(...ps.map(q=>q[0])),Math.min(...ps.map(q=>q[2])),
        Math.max(...ps.map(q=>q[0])),Math.max(...ps.map(q=>q[2])),-120)
      g.use(item,()=>{
        g.face(ps,colors,M.water,foam)
        // Show the cut face of the transparent river behind the fascia.
        for(let j=0;j<wet.length;j++){
          const a=wet[j],b=wet[(j+1)%wet.length]
          if(!a.d&&!b.d)shingle(g,turf,scatter,sap,scree[index(t)],a.point,b.point)
          if(a.lip&&b.lip){
            const A=a.point,B=b.point,edge:V3[]=[A,B]
            if(b.d>0)edge.push([B[0],B[1]-b.d,B[2]])
            if(a.d>0)edge.push([A[0],A[1]-a.d,A[2]])
            if(edge.length>2)g.face(edge,0x3a7062,M.glass)
          }
        }
      })
    }
    const limits:[number,number,number,number]=major?[-135,-103,579,526]:[-1525,174,-1068,706]
    turf.triangles(...limits,(a,b,c)=>{
      const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3
      if(station(x,z)<start||Math.abs(offset(x,z))>112)return
      strip(corner(a),corner(b),corner(c))
    })
    for(let i=0;i<(major?1060:478);i++){
      const t=r(start,end),side=r()<.5?-1:1,span=r()<.21?r(0,34):r(27,major?83:66)
      const [x,level,z]=at(t,span*side)
      if(bank(x,z)<8)continue
      const y=turf.surface(x,z,ground.height(x,z))
      if(y>level+21||y<level-14||crossAt(x,z,16).some(q=>q.span<15&&q.pose.y-y<17))continue
      const d=1+r()**2.5*12,c=tint(r()<.5?0x887a6a:0x8a8985,r(.62,1.29)*(y<level+1?.78:1))
      const H=d*r(.59,1.08),angle:V3=[r(-.35,.6),r(0,6),r(-.5,.5)]
      if(!major&&(x+d*.72> -1162||z<279||x> -1239&&z<300))continue
      if(major&&z< -12&&Math.abs(x-421)<15)continue
      const stones=scree[index(t)]
      g.use(stones,()=>g.shape(d>6?'boulder':'bead',x,y+.18*H,z,d*1.22,H,d,c,M.rock,angle))
      stones.qty+=d*d*H*.00064
    }
    for(const stones of scree)stones.materials=stones.materials!.filter(q=>q.qty>0)
  }
  bed(talbach,-96,525,true)
  bed(brook,90,485,false)
}
