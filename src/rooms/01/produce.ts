import {Shop,M,tint} from '../../render/workshop.ts'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {cycle,person} from './life.ts'
import {sides} from './joinery.ts'
import {Nursery} from './planting.ts'
import {elevation} from './tracks.ts'

const deck=elevation-7.3
// A pole tent inspired by a roadside stand at Kaida. Early-summer
// produce rather than the late-summer ears of corn in the reference.
export function produce(g:Shop,n:Nursery,x:number,z:number){
  const r=rng(3903)
  const tarp=0x397fa4,leg=0x6a6d67,fabric=0xdad7c4
  g.kit('shed',[x,deck+.52,z],[38,23,21],()=>{
    const height=(u:number,v:number)=>19.53-4.46*Math.abs(v)/10-
      .67*Math.sin(PI*(u+18)/36)*Math.sin(PI*v/10)
    for(const s of sides){
      for(const t of sides){
        const u=s*17.55,v=t*9.58
        g.cyl(u,7.61,v,.442,15.27,leg,M.zinc)
        g.box(u,.134,v,1.527,.239,1.526,leg,M.zinc)
        g.tube([u,9.44,v],[u-s*4.97,14.998,v],.38,leg,M.zinc)
        g.tube([u,15,v],[u,19.48,0],.37,leg,M.zinc)
      }
      g.box(0,15,s*9.62,35.56,.33,.37,leg,M.zinc)
      // Scalloped hem, with tension lines at the corners and central ridge.
      for(let i=0;i<18;i++){
        const u=-18+2*i,edge=(v:number):V3=>[v,15.22,s*10.01]
        g.face([edge(u),edge(u+2),[u+2,13.86,s*10.02],[u+1,13.55,s*10.08],[u,13.86,s*10.02]],fabric,M.paper)
        for(let j=0;j<4;j++){
          const p=(a:number,b:number):V3=>[a,height(a,b),b]
          const v=s*j*2.5,w=v+s*2.5
          g.face([p(u,v),p(u,w),p(u+2,w),p(u+2,v)],tint(fabric,1-.013*((i+2)%3)),M.paper)
        }
      }
    }
    for(let j=0;j<38;j++){
      const fold=(k:number,y:number):V3=>[-17.63+.928*k,y,-9.43+.41*Math.sin(3.47*k+y*.08)]
      g.face([fold(j,.82),fold(j+1,.82),fold(j+1,14.997),fold(j,14.997)],tint(tarp,r(.87,1.12)),M.satin)
    }
    g.box(0,4.721,2.41,30,.593,6.25,0x9d7b4a,M.wood)
    for(const u of [-13,0,13])for(const t of sides)g.box(u,2.389,2.41+t*2.3,.55,4.771,.55,leg,M.zinc)
    for(let j=0;j<5;j++){
      const u=(j-2)*5.61
      const c=[0xb57423,0x275c80,0x386a41,0xb07a22,0xa88c61][j]
      g.box(u,5.727,2.66,5.38,1.44,4.98,c,M.paint)
      for(const v of [1,2,3,4])g.box(u-2.39+.961*v,5.679,5.189,.68,.52,.083,0x433c2a)
      g.box(u,6.461,2.66,5.64,.228,5.26,tint(c,1.19))
      for(let k=0;k<12;k++){
        const food=[0x85a353,0xd89638,0x59834b,0x86a154,0xb54d27][j]
        const long=j===1||j===2
        g.oval(u+(k%4-1.5)*1.22+r(-.13,.13),6.76+r(-.16,.26),1.07+Math.floor(k/4)*1.53,
          long?.59:1.08,.871,long?2.367:1.32,tint(food,r(.79,1.19)),M.paint,[.33,r(-.26,.29),-.48])
      }
      const name=['ピーマン','人参','きゅうり','キャベツ','トマト'][j]
      g.at([u,5.596,5.385],[-.16,0,j%2?.029:.136],()=>{
        g.box(0,0,0,2.754,1.048,.143,0xe6debc,M.paper)
        g.sign(0,.008,.081,2.72,.996,name,{bg:'#ebe2c4',ink:'#452922',weight:800})
      })
    }
    g.sign(6.45,11.91,-8.807,16.45,3.076,'朝どり野菜',{bg:'#e9e7d3',ink:'#365331'})
    for(const s of sides)g.cyl(s*17,7.17,7.32,.691,14.14,0x566264,M.zinc)
    g.cyl(20,10.442,8.911,.336,20.83,0xa7aaa0,M.zinc)
    g.box(22.475,20.681,8.911,5.181,.285,.301,0x909383,M.zinc)
    g.box(20,.674,8.911,3.961,1.359,2.313,0x606464,M.concrete)
    for(const s of sides)g.sign(22.372,13.81,8.911+s*.071,4.52,13.277,'直売所',{bg:'#e6ebd4',ink:'#276543',vertical:true},s>0?0:PI)
    g.shadow(0,.062,0,46,25,.53)
  },PI,.00204,['木曾高原的農產小攤。薄板篷架、調色防水布及蔬果籃，約 20.4 cm²。','A Kiso roadside stall. Allow 20.4 cm² for the frame, tinted tarp and produce crates.'])
  person(g,[x+6.92,deck+.521,z+3.2],PI-.163,'wave',0xc5a358,['直賣所的攤主正向列車打招呼','The seller waves to a passing train'])
  person(g,[x-4.915,deck+.521,z-9.18],.126,'bag',0x9d7252)
  person(g,[x-8.41,deck+.521,z-10.2],.41,'child',0xb74c30)
  cycle(g,[x+26.4,deck+.516,z-3.67],-.41,0x487685)
  n.garden(x-36,deck,z-2.43,24.7,4.22,false,2,-1.484)
}
