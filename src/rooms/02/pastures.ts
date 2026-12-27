import {PI,lerp,rng,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {Nursery} from '../01/planting.ts'
import {person} from './travellers.ts'
import {Relief,benchFloor,peak} from './relief.ts'
import {chalet} from './houses.ts'
import {lantern,brass,walnut,dark,iron,sides,linen} from './craft.ts'

const viewNote:[string,string]=['在步道旁拍山景','Photographing the mountains from the trail']

export function railing(g:Shop,a:V3,b:V3,metal=false,continueRun=false){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  const n=Math.ceil(L/12),h=metal?6.43:7.66,c=metal?iron:walnut
  const at=(t:number,y:number):V3=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)+y,lerp(a[2],b[2],t)]
  const m=metal?M.steel:M.wood
  const item=g.catalog.add('stockade',at(.5,0),[L,h+2,.99],L*.001,Math.atan2(b[2]-a[2],b[0]-a[0]))
  g.use(item,()=>{
    for(let i=continueRun?1:0;i<=n;i++){
      const p=at(i/n,h)
      g.beam(at(i/n,-1.6),p,metal?.54:1.14,c,m)
      if(metal)g.oval(...p,.83,.87,.83,brass,M.zinc)
    }
    for(const rise of [h*.39,h-.47])g.beam(at(0,rise),at(1,rise),metal?.52:.83,metal?iron:0x89603e,m,metal?.52:1.19)
  })
  item.materials=[{sku:metal?'wire':'stripwood',qty:L*.0032}]
}

export function walk(g:Shop,points:V3[],wide:number,c=0xae9878,rails=false){
  let len=0
  const edges=points.slice(1).map(([x,,z],i)=>{
    const dx=x-points[i][0],dz=z-points[i][2],L=Math.hypot(dx,dz)
    return [-dz/L,dx/L]
  })
  // Mitre the parallel run at the corner. Keep the same physical
  // upright for both bars, including on the steeper switchbacks.
  const corner=(i:number,r:number):V3=>{
    const [x,y,z]=points[i],[a,b]=edges[i-1]??edges[i],[u,v]=edges[i]??edges[i-1]
    const m=r/(1+a*u+b*v)
    return [x+(a+u)*m,y,z+(b+v)*m]
  }
  for(let i=1;i<points.length;i++){
    const u=points[i],p=points[i-1],dx=u[0]-p[0],dz=u[2]-p[2],L=Math.hypot(dx,dz)
    const h=u[1]-p[1],yaw=Math.atan2(dz,dx),steps=Math.ceil(Math.abs(h)/1.41)
    const a:V3=[(p[0]+u[0])/2,p[1],(p[2]+u[2])/2]
    const item=g.kit('way',a,[L,Math.abs(h)+1.41,wide],()=>{
      if(steps<2)g.box(0,-.38+h/2,0,Math.hypot(L,h)+wide*.2,1.41,wide,c,M.soil,[0,0,Math.atan2(h,L)])
      else{
        for(let j=0;j<steps;j++){
          const x=L*((j+.5)/steps-.5),y=h*(j+.5)/steps,t=2.73+2.3*Math.abs(h)
          g.box(x,y-t/2,0,L/steps+.08,t,wide,0x8b7b63,M.ashlar)
          g.box(x,y+.15,0,L/steps+.15,.74,wide+.67,tint(c,j%2===0?.98:1.04),M.concrete)
        }
      }
    },yaw,Math.hypot(h,L)/1000)
    item.materials=[{sku:steps<2?'gravel':'masonry',qty:steps<2?L*wide*.00038:L*wide*.00000139}]
    if(rails){
      railing(g,corner(i-1,wide*.46),corner(i,wide*.46),true,i>1)
      if(i>1&&steps<2){
        const [a,b]=edges[i-2],[u,v]=edges[i-1],r=Math.sign(a*v-b*u)*-wide/2
        const [cx,,cz]=corner(i-1,r)
        const cap:V3[]=[[p[0],p[1]+.324,p[2]],[p[0]+r*a,p[1]+.324,p[2]+r*b],
          [cx,p[1]+.324,cz],[p[0]+r*u,p[1]+.324,p[2]+r*v]]
        g.use(item,()=>{
          g.face(cap,c,M.soil)
          for(let j=1;j<=2;j++){
            const A=cap[j],B=cap[j+1]
            g.face([A,B,[B[0],p[1]-1,B[2]],[A[0],p[1]-1,A[2]]],0x84755d,M.concrete)
          }
        })
      }
    }
    len+=L
  }
  return len
}
function cow(g:Shop,x:number,z:number,yaw:number,small:boolean,i:number){
  const y=benchFloor,k=small?.681:1
  const hide=[0x704733,0x734324,0x815135,0x543627,0x93623f][i%5]
  const item=g.kit('36722',[x,y,z],[16*k,11*k,5.3*k],()=>{
    g.scale(k,k,k,()=>{
      g.shadow(-1,.21,0,19.29,7.24,.89)
      g.shape('braunvieh',0,5.92,0,16.73,12.72,5.18,hide,M.satin)
      g.oval(7.06,3.42,0,2.05,1.35,1.67,0xb2987b,M.satin)
      for(const s of sides){
        g.oval(6.62,5.46,s*.93,.39,.39,.23,0x231d17,M.polished)
        g.oval(7.87,3.37,s*.43,.46,.33,.34,0x392e24,M.satin)
        g.oval(5.5,6.18,s*1.57,.57,.67,.19,0xc49a4f,M.zinc)
        for(const u of [-4.89,1.71]){
          g.oval(u,.29,s*1.22,1.42,.74,.94,0x473529,M.satin)
          g.oval(u,.89,s*1.22,1.13,1.11,.84,0xbda888,M.satin)
        }
        if(!small){
          g.tube([6.15,6.39,s*.631],[5.91,7.41,s*1.21],.43,0xc7ae7d,M.satin,'cone')
          g.tube([4.73,7.89,0],[4.76,6.06,s*1.43],.48,0x82271a,M.wood)
        }
      }
      g.tube([-6.24,8.11,0],[-7.33,4.47,.38],.49,hide,M.satin)
      g.tube([-7.33,4.47,.38],[-6.86,2.18,.83],.42,dark,M.satin)
      g.oval(-6.86,2.09,.86,.59,1.61,.64,0x2d231d,M.satin)
      if(!small)g.shape('bell',4.64,4.39,0,1.24,1.22,1.26,brass,M.steel)
    })
  },yaw)
  item.variant=small?'calf':'cow'
}
export function hillside(g:Shop,stage:Stage,land:Relief){
  const y=benchFloor,n=new Nursery(g,8376),r=rng(732)
  chalet(g,[-196,y,-212],-.067,{seed:4,style:'farm',wood:0x865337,roof:0x535654,shutters:0x584032,wash:0xe6dac4})
  chalet(g,[-67,y,-237],.089,{seed:6,style:'pension',name:'Pension Edelweiss',roof:0x704332,shutters:0x4a3029})
  chalet(g,[34,y,-197],.318,{seed:1,width:77,depth:73,wood:0x59402d,wash:linen,shutters:0x394c38})
  walk(g,[[-272,y,-137],[-222,y,-124],[-108,y,-133],[-78,y,-172],[-46,y,-177],[25,y,-141],[57,y,-76]],14.16)
  walk(g,[[-190,y,-170],[-190,y,-125]],10.61)
  walk(g,[[-66,y,-215],[-69,y,-174]],9.84)
  walk(g,[[48,y,-181],[28,y,-144]],9.46)
  for(const [x,z,u,v] of [[-267,-106,-267,-54],[-267,-54,-32,-54],[-32,-54,-32,-132],[-32,-132,-74,-132],[-90,-122,-249,-111]])
    railing(g,[x,y,z],[u,y,v])
  for(const [i,[x,z,a]] of [[-217,-83,2.4],[-163,-71,-.96],[-123,-94,.65],[-99,-91,.14],[-57,-115,2.14],[-184,-94,-2.7],
    [-204,-78,2.56],[-92,-78,1.2],[-62,-101,2.5]].entries())cow(g,x,z,a,i>5,i)
  for(const [x,z,a] of [[-175,-130,.3],[-121,-133,1.2],[-66,-158,2.4],[-82,-158,-.2]])
    person(g,[x,y+.32,z],a,x===-175?'child':x===-121?'camera':'walk',undefined,x===-121?viewNote:undefined)
  for(const [x,z,h] of [[-264,-168,51],[-120,-245,36],[-112,-170,31],[13,-93,61],[47,-103,29],[-249,-139,25]])
    n.tree(x,y-1,z,h,h>58,true)
  for(let i=0;i<42;i++){
    const x=r(-267,-36),z=r(-107,-58)
    g.kit('24-410',[x,y,z],[9,2,9],()=>n.tuft(0,.01,0,4.11,27,0xa09c48),0,.02)
  }
  for(const [x,z] of [[-157,-145],[-248,-151],[-62,-190],[-4,-249]])n.bush(x,y,z,13,9)
  g.finish()

  // A sun-facing row above the stone bridge, a smaller guesthouse to
  // the west and a separate low farm settlement on the valley line.
  const jobs:[number,number,number,number,number,string?][]=[
    [880,299.4,-121,-.079,2],[963,299.4,-122,.043,8,'Gasthaus zur Krone'],[1040,299.4,-122,.07,0],
    [396,361.3,-231,-.081,5,'Höhenblick'],
    [985,-5.15,415,-.12,7,'Pension Edelweiss'],[1087,-5.15,399,.099,10],[1175,-5.15,424,.26,3]
  ]
  for(const [x,h,z,a,seed,name] of jobs){
    chalet(g,[x,h,z],a,{seed,width:seed===8?79:70,depth:seed===5?61:67,style:seed===7?'pension':name?'hotel':'chalet',name})
    if(h>200)lantern(g,stage,x+21,h,z+35.27,15)
    for(const s of sides)if(seed!==5)n.bush(x+s*30,h,z+33.68,9,6.73)
  }
  for(const [x,h,z,w] of [[954,299.4,-77.1,226],[401,361.3,-201,97],[1073,-5.15,475,244]]){
    walk(g,[[x-w/2,h,z],[x+w/2,h,z]],8.71)
    railing(g,[x-w/2,h,z+6],[x+w/2,h,z+6])
    for(let j=0;j<4;j++)person(g,[x+(j-2)*w*.119,h+.4,z+r(-2.41,2.43)],j*1.49,j===0?'camera':j===1?'wait':'walk',undefined,j===0?viewNote:undefined)
  }
  // Follow the ridge from the castle door to a small lookout. A short
  // switchback skirt runs down the exposed eastern face.
  const gate:V3=[830.52,peak+.22,-301.4]
  const path:V3[]=[gate,[832,peak,-297],[858,peak,-300],[881,peak,-327],[892,peak,-351]]
  for(const [x,z] of [[894,-366],[905,-366],[911,-376],[917,-389],[928,-395],[941,-396],[949,-404]]){
    const h=land.height(x,z)
    path.push([x,h+.92,z])
  }
  walk(g,path,8.4,0xb3a288,true)
  for(const [x,z,a] of [[839,-298,0],[844,-298,1.71],[856,-298,2.71],[879,-325,-.2]]){
    person(g,[x,peak+.325,z],a,a===0?'camera':'walk',undefined,a===0?viewNote:undefined)
  }
  for(let i=0;i<39;i++){
    const a=r(.15,Math.PI*2-.1),x=814+Math.cos(a)*r(67,78),z=-355+Math.sin(a)*r(49,63)
    if(x>819&&z>-408||x<773&&z>-390&&z<-308)continue
    const h=land.height(x,z)
    if(peak-h<12)n.bush(x,h-.9,z,r(5.11,11),r(2.48,6.42))
  }
  g.finish()
}
