import {lerp,offset,type V3,type Pose} from '../../core/geometry.ts'
import {bridgePlans,halfBent,type BridgePlan} from './bridgeplan.ts'
import {boards,blade,lindenLength,trim,type Board} from './linden.ts'

// Physical midpoint coordinates of the two end faces. The drawing, 3D
// model and cutting schedule consume the same member, including on curves.
export type Use='cap'|'sill'|'post'|'brace'|'tie'|'girt'|'wall'|'packer'|'stringer'|'edge'|'walk'
type Face=-1|1
export type Elevation=[number,number] // transverse offset and drop below rail head
export type Member={
  id:string,site:string,bridge:string,index:number,use:Use,sku:Board,a:V3,b:V3,normal:V3,
  side:number,length:number,blank:number,front?:[Elevation,Elevation]
}
export type Bent={
  site:string,index:number,bridge:string,parent:string,p:Pose,depth:number,
  members:Member[],levels:number[]
}
export type BridgeWood={
  id:string,plan:BridgePlan,site:string,bents:Bent[],bay:Member[][],members:Member[]
}

const faces:Face[]=[-1,1]
const pair=(j:number)=>String(j).padStart(2,'0')
const direction=(p:Pose,axis:number):V3=>{
  const [x,y,z]=offset(p,...(axis===0?[1,0,0]:axis===1?[0,1,0]:[0,0,1]))
  return [x-p.x,y-p.y,z-p.z]
}
export const stringerTop=4.18,capTop=stringerTop+4,postTop=capTop+3
const levels=(top:number,base:number)=>{
  const lifts=Math.max(1,Math.round((base-top)/24.5))
  return Array.from({length:lifts+1},(_,i)=>lerp(top,base,i/lifts))
}

function frame(plan:BridgePlan):BridgeWood{
  const {seats,key,span}=plan,n=seats.length-1
  const parent='Span-'+span.id
  const members:Member[]=[],bents:Bent[]=[],bay:Member[][]=[]
  function cut(site:string,index:number,use:Use,sku:Board,a:V3,b:V3,normal:V3,side:number,front?:[Elevation,Elevation]){
    const order=front?bents[index-1].members:bay[index]
    const length=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const blank=Math.ceil((length+trim*2)*2-1e-8)*.5
    const id=key+'-'+(front?'T':'L')+pair(index)+'-'+pair(order.length+1)
    const item={id,site,bridge:key,index,use,sku,a,b,normal,side,length,blank,front}
    order.push(item)
    members.push(item)
  }
  for(let i=1;i<n;i++){
    const {p,f,legs}=seats[i],site='BT-'+key+'-'+pair(i)
    const base=f-1.5,tiers=levels(postTop,base),axis=direction(p,0)
    bents.push({site,index:i,bridge:key,parent,p,depth:f,levels:tiers,members:[]})
    const line=(use:Use,sku:Board,u:number,a:Elevation,b:Elevation)=>{
      const world=([z,d]:Elevation)=>offset(p,u,-d,z)
      cut(site,i,use,sku,world(a),world(b),axis,Math.sign(u),[a,b])
    }
    const end=halfBent(-f)+2.76
    line('cap','322-3303',0,[-12.81,capTop+1.5],[12.81,capTop+1.5])
    line('sill','322-3303',0,[-end,f],[end,f])
    for(const {w} of legs){
      const t=w/halfBent(-f)
      line('post','322-3250',0,[halfBent(-postTop)*t,postTop],[halfBent(-base)*t,base])
    }
    // A cross on opposite faces of the posts. Horizontal ties occupy
    // their own band. The two low approach frames only have 5.5 mm of
    // clear height and take no diagonals.
    for(const face of faces)for(let j=1;j<tiers.length;j++){
      const a=tiers[j-1],b=tiers[j]
      if(b-a<10)continue
      const top=a+(j===1?1.21:2.01),bottom=b-(j===tiers.length-1?1.21:2.01)
      line('brace','322-3102',face*1.75,[-face*halfBent(-top),top],[face*halfBent(-bottom),bottom])
      if(j>1){
        const r=halfBent(-a)+1.018
        line('tie','322-3151',face*2,[-r,a],[r,a])
      }
    }
  }
  // Each bay uses real chords, not repeated copies of the centreline
  // pitch. This also accounts for the 2.7% rise on Westbogen.
  for(let i=0;i<n;i++){
    const {p,f}=seats[i],{p:q,f:end}=seats[i+1]
    const mid=span.route.path.at(lerp(span.from,span.to,(i+.5)/n))
    const side=direction(mid,2),up=direction(mid,1)
    bay.push([])
    const between=(use:Use,sku:Board,d:number,r:number,normal:V3)=>{
      cut(parent,i,use,sku,offset(p,0,-d,r),offset(q,0,-d,r),normal,Math.sign(r))
    }
    for(const s of faces){
      for(const z of [3.743,5.814])between('stringer','322-3204',stringerTop+2,s*z,side)
      between('edge','322-3152',capTop-1,s*8.624,side)
    }
    const facing=span.route.id==='D'?-1:1
    for(let j=0;j<4;j++)between('walk','322-3102',3.814,(10.941+j*2.067)*facing,up)
    if(!i||i===n-1)continue
    // No diagonal through the bank when the next foot is on higher
    // ground. Keep opposite diagonals in separate layers over the girts.
    const top=postTop+1.134,base=Math.min(f,end)-2.781
    if(base-top<8)continue
    const tier=levels(top,base)
    for(const s of faces){
      // In plan the outside chord cuts into the edge of each post.
      // Offset it by the run over half the 2.5 mm post. In section all
      // the wall layers lean out at the same batter as the end posts.
      const turn=Math.atan2(Math.sin(q.a-p.a),Math.cos(q.a-p.a))
      const bow=Math.max(0,-s*1.25*Math.tan(turn*.5))
      const slope=halfBent(-1)-halfBent(0),fac=Math.hypot(1,slope)
      const normal=side.map((v,k)=>(v+s*slope*up[k])/fac) as V3
      const reach=(d:number,off:number)=>s*(halfBent(-d)+off*fac+bow)
      // Insets are measured along a chord. Using the tangent at its
      // ends twists the packers away from the braces on the outer face.
      const at=(pose:Pose,x:number,d:number,off:number):V3=>{
        const r=reach(d,off),a=offset(pose,0,-d,r),b=offset(pose===p?q:p,0,-d,r)
        const v=Math.abs(x)/Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
        return [lerp(a[0],b[0],v),lerp(a[1],b[1],v),lerp(a[2],b[2],v)]
      }
      for(const d of tier)between('girt','322-3152',d,reach(d,2),normal)
      for(let j=1;j<tier.length;j++){
        const a=tier[j-1],b=tier[j]
        for(const layer of [0,1]){
          const rise=layer?b:a,fall=layer?a:b,z=layer?5:3.5
          const first=at(p,1.123,rise,z),last=at(q,-1.123,fall,z)
          cut(parent,i,'wall','322-3151',first,last,normal,s)
          if(!layer)continue
          // At intermediate joints the adjacent inner brace already
          // backs this one. Only the two free ends need a spacer block.
          for(const [pose,sign,y] of [[p,1,rise],[q,-1,fall]] as const){
            if(sign>0?j!==tier.length-1:j!==1)continue
            cut(parent,i,'packer','322-3151',at(pose,.294*sign,y,3.5),at(pose,2.674*sign,y,3.5),normal,s)
          }
        }
      }
    }
  }
  return {id:key,plan,site:parent,bents,bay,members}
}

export const timberBridges=bridgePlans.filter(q=>q.span.style==='wood').map(frame)
export const timberBySite=new Map<string,BridgeWood>()
export const bentByKey=new Map<string,Bent>()
for(const b of timberBridges){
  timberBySite.set(b.site,b)
  timberBySite.set('Base-'+b.plan.span.id,b)
  for(const t of b.bents){
    timberBySite.set(t.site,b)
    bentByKey.set(t.site,t)
  }
}

export function allowances(members:Member[]){
  const total=new Map<Board,number>()
  for(const cut of members)total.set(cut.sku,(total.get(cut.sku)??0)+cut.blank+blade)
  return [...total].map(([sku,mm])=>({sku,qty:mm/1000}))
}

export type SawCut={part:Member,start:number,end:number}
export type Stock={sku:Board,id:number,cuts:SawCut[],left:number}
function stockPlan(sku:Board):Stock[]{
  const rows=timberBridges.flatMap(q=>q.members).filter(t=>t.sku===sku)
    .sort((a,b)=>b.blank-a.blank||(a.id<b.id?-1:1))
  const sticks:Stock[]=[]
  for(const part of rows){
    const gross=part.blank+blade
    if(gross>lindenLength)throw Error(part.id+' exceeds stock length')
    let stick=sticks.find(t=>t.left>=gross)
    if(!stick){
      stick={sku,id:sticks.length+1,cuts:[],left:lindenLength}
      sticks.push(stick)
    }
    const start=lindenLength-stick.left
    stick.cuts.push({part,start,end:start+part.blank})
    stick.left-=gross
  }
  return sticks
}
export const lindenStock=boards.flatMap(stockPlan)
export const timberCut=new Map(lindenStock.flatMap(s=>s.cuts.map(p=>[p.part.id,{...p,stick:s.id}] as const)))
