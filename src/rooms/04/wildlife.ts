import * as T from 'three'
import {M,Shop,tint} from '../../render/workshop.ts'
import {PI,rng,smooth,type V3} from '../../core/geometry.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {waterline} from './tide.ts'
import {spine} from './tracks.ts'
import type {Coast} from './relief.ts'
import {signs} from '../01/machine.ts'

export function groynes(g:Shop,h:Coast){
  const r=rng(192703)
  function run(u:number,v:number,q:number,t:number){
    const len=Math.hypot(q-u,t-v),n=Math.ceil(len/6.23),x=(u+q)/2,z=(v+t)/2,a=Math.atan2(t-v,q-u)
    const water=-30.7+r(-1.54,1.54)
    g.kit('fr-groyne',[x,water,z],[len,7.14,3.31],()=>{
      // Brushwood bundles trap sediment between two slightly uneven rows
      // of weathered stakes. Deliberate gaps let each enclosure drain.
      const span=len/n
      for(let j=0;j<n;j++){
        const dx=(j+.5)*span-len/2
        const y=h.height(x+Math.cos(a)*dx,z+Math.sin(a)*dx)-water
        if(y>=1.87||y< -19.77)continue
        const top=r(-.56,.59)
        const height=Math.max(.37,top-y+1)
        if(j!==0&&j!==n-1){
          g.box(dx,top-height/2,0,span+.087,height,1.741,tint(0x5d5139,r(.82,1.138)),M.wood)
          g.shape('bead',dx,top-.073,0,span*1.92,1.05,2.07,tint(0x716241,r(.72,1.19)),M.hedge)
          for(let f=0;f<2;f++)g.box(dx,top+r(-.18,.32),r(-.76,.73),span*1.45,.26,.376,tint(0x766348,r(.76,1.17)),M.wood,r(-.14,.18))
        }
        for(const s of signs){
          const x0=dx+r(-.92,1.461),z0=1.03*s,h1=height+r(.27,2.81)
          g.shape('pipe',x0,y-1+h1/2,z0,.812,h1,.861,tint(0x453e32,r(.69,1.259)),M.wood,[r(-.04,.032),0,r(-.066,.073)])
          g.shape('pipe',x0,y-1+h1,z0,.78,.131,.783,0xa59071,M.wood)
        }
      }
    },a)
  }
  for(const s of signs){
    const grid=(x:number,u:number)=>spine+s*(u+8.5*Math.sin(x*.00563)+1.83*Math.sin(x*.0083))
    const north=s<0
    for(let j=0;j<14;j++){
      const x=-763+j*109
      const end=north?j===13?178:282:250
      const z=grid(x,end),Z=grid(x+109,end)
      if(north&&j>=12)continue
      if(!(j===2||j===7||j===11||!north&&(j===3||j===8)))run(x,z,x+109,Z)
      if(j!==3&&j!==7&&j!==8)run(x,grid(x,109),x,z)
      if(j%3===0&&j!==6)run(x+54,grid(x+54,124),x+54,(z+Z)/2)
    }
  }
}

const white=0xf4efe1,grey=0x63737c,black=0x22282b,beak=0xd88828
function wader(g:Shop,sit:boolean){
  const y=sit?.674:1.995
  g.oval(0,y,0,2.92,1.439,1.375,white,M.satin)
  g.oval(-.473,y+.294,0,2.917,1.086,1.398,black,M.satin)
  g.oval(.943,y+.684,0,1.072,1.696,.998,black,M.satin,[0,0,-.421])
  g.oval(1.376,y+1.042,0,1.124,1.112,1.013,black)
  g.tube([1.812,y+1.091,0],[3.641,y+.651,0],.319,0xcc5623,M.satin,'reed')
  for(const s of signs){
    g.oval(1.511,y+1.106,s*.453,.175,.192,.158,0xd99a36)
    g.oval(1.517,y+1.105,s*.512,.109,.118,.092,0x151a1c)
    g.oval(-.603,y+.114,s*.532,2.59,.674,.553,black,M.satin,[0,0,-.091])
    for(let k=0;k<4;k++){
      g.tube([-1.2+k*.154,y+.081,s*.767],[-1.896+k*.178,y-.023,s*.51],.064,0x333638,M.satin,'reed')
    }
    if(!sit){
      g.tube([s*.23,0,s*.288],[s*.273,y-.358,s*.259],.098,0xc76d3c)
      g.tube([s*.23,.116,s*.288],[s*.23+.42,.021,s*.288],.126,beak)
    }
  }
  g.shadow(0,.084,0,4.31,2.005,.65)
}
function wing(g:Shop,s:number){
  const rows=[[0,0,.521,1.628],[.978,.537,.874,1.731],[2.867,1.019,1.035,1.54],
    [4.513,1.261,.832,1.97],[5.798,1.106,.091,1.617],[7.326,.831,-1.19,.774],[8.147,.557,-2.189,.075]]
  for(let j=1;j<rows.length;j++){
    const [z,y,x,d]=rows[j],[v,b,a,q]=rows[j-1],c=j>5?black:j>4?grey:0xb4c2c6
    const pts:V3[]=[[a,b,v*s],[a-q,b+.116,v*s],[x-d,y+.114,z*s],[x,y,z*s]]
    g.face(pts,c,M.satin)
    g.tube(pts[0],pts[3],.148,j>5?black:white)
    for(let k=0;k<4;k++)g.tube([a-q*k/4,b,v*s],[x-d*k/4,y,z*s],.181,j>5?k===2?white:black:c)
  }
}
export function wildlife(g:Shop,h:Coast,stage:Stage,updates:Update[]){
  const r=rng(562911)
  // Birds leave successive strips of the shore as their feet get wet.
  // Combine similar heights to keep the number of draw calls low.
  const flocks=new Map<number,Shop>()
  const band=(elevation:number)=>{
    const y=Math.floor(elevation)
    let flock=flocks.get(y)
    if(!flock){
      const birds=new T.Group()
      stage.sceneryLids.add(birds)
      flock=new Shop(stage.catalog,stage.materials,birds)
      flocks.set(y,flock)
      updates.push(r=>birds.visible=waterline(r,stage.inspection?.sku)<y+.41)
    }
    return flock
  }
  for(const [x,z] of [[-348,463],[-317,438],[40,-128],[346,366],[-531,-339],[386,-41],[68,586]]){
    for(let j=0;j<9;j++){
      const X=x+r(-18,24),Z=z+r(-12,19),y=h.height(X,Z)
      if(y< -43.343||y> -28.3)continue
      const ground=band(y)
      ground.kit('fr-gull',[X,y,Z],[5.1,3.86,2.16],()=>wader(ground,j%4===0),r(-PI,PI))
    }
  }
  for(const group of flocks.values())group.finish()
  for(let j=0;j<9;j++){
    const cx=[-413,-376,-551,332,249,592,661,711,-158][j],z=[376,437,421,-224,-161,-101,44,97,521][j],y=r(42,103)
    const f=r(.111,.17),phase=j*2.211,radius=r(58,113)
    const part=g.catalog.add('fr-gull',[cx,y,z],[5.71,3.34,16.6],1)
    const root=new T.Group(),body=new Shop(stage.catalog,stage.materials,root,0,part)
    body.oval(0,0,0,4.715,1.556,1.178,white,M.satin)
    body.oval(1.962,.166,0,1.361,1.342,1.361,white,M.satin)
    body.tube([2.426,.034,0],[3.731,-.268,0],.471,beak,M.satin,'reed')
    for(const s of signs)body.oval(2.055,.35,.601*s,.174,.185,.153,black)
    body.face([[-1.54,.15,-.32],[-1.54,.15,.32],[-3.716,.614,1.126],[-3.716,.61,-1.126]],white,M.satin)
    body.finish()
    const arms=signs.map(s=>{
      const tip=new T.Group(),w=new Shop(stage.catalog,stage.materials,tip,0,part)
      wing(w,s);w.finish();root.add(tip);return tip
    })
    stage.sceneryLids.add(root)
    updates.push(rail=>{
      if(stage.inspection===part)return
      const a=rail.time*f+phase
      root.position.set(cx+Math.cos(a)*radius,y+6.81*Math.cos(3.1*a),z+Math.sin(a)*radius)
      root.rotation.set(-.224,-a-PI/2,.048*Math.sin(3.1*a),'YXZ')
      part.pos=root.position.toArray();part.yaw=a+PI/2
      const tip=(.18+.531*smooth(.33,.74,Math.sin(a*2.497)))*Math.sin(rail.time*8.734+phase)
      arms[0].rotation.x=-tip;arms[1].rotation.x=tip
    })
  }
}
