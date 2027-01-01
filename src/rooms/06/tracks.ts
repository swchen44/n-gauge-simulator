import {Path,curve,line,PI,type Section,type V3} from '../../core/geometry.ts'
import type {Circuit,Traffic} from '../../core/types.ts'

// Railhead datum, front of the table at positive z. Each road has four
// identical R481 quadrants. S62s extend BOTH ends of each outer tangent.
export const width=5260,depth=2060,half=1984,radius=481,side=496,front=729,spacing=62
export const depotX=-1114,gallupX=-1000,spanX=620,spanLength=744
export const xBreak=[spanX-spanLength/2,spanX+spanLength/2]
const straights=(n:number,wide:boolean)=>{
  const run=Array.from({length:n},()=>line('20-000',248))
  if(wide){run.unshift(line('20-040',62));run.push(line('20-040',62))}
  return run
}
function mainLine(id:string,wide:boolean){
  const pad=wide?spacing:0,sections:Section[]=[]
  for(const count of [16,2,16,2]){
    sections.push(...straights(count,wide))
    for(let i=0;i<6;i++)sections.push(curve('20-160',radius,-15))
  }
  const path=new Path(id,{x:-half-pad,y:0,z:front+pad,a:0},sections)
  const s=half+pad+depotX
  const route:Circuit={
    path,id,name:wide?['東行貨運線','Eastbound freight']:['西行旅客線','Westbound passenger'],
    speed:wide?50:61,color:wide?'#17647a':'#b44021',
    stop:{s,length:1640,title:['阿布奎基','Albuquerque']},
    tunnel:[],tunnelFollow:true,crossings:[],otherStops:[],
    signals:[{s:half+pad+(wide?-1970:-235),side:wide?1:-1,dir:wide?-1:1,id:id+'1'},
      {s:path.length/2+half+pad-(wide?-250:-1880),side:wide?1:-1,dir:wide?-1:1,id:id+'2'}]
  }
  return route
}
export const circuits=[mainLine('A',false),mainLine('B',true)]
export const west=(x:number)=>half+x
export const east=(x:number)=>half+spacing+x
export const rear=(x:number,i=0)=>circuits[i].path.length/2+half+i*spacing-x
export const gallup=rear(gallupX)
export const starter:Traffic[]=[
  {stock:'CHIEF',circuit:'A',center:west(depotX),dir:1,speed:0,hold:7},
  {stock:'FREIGHT',circuit:'B',center:east(1730),dir:-1,speed:45,hold:0}
]
// Distance to the nearer of the two rounded rectangles. Scenery uses
// this continuous keep-out test rather than checking only section centres.
export function range(x:number,z:number){
  return Math.min(...[0,spacing].map(p=>Math.abs(Math.hypot(Math.max(0,Math.abs(x)-half-p),
    Math.max(0,Math.abs(z)-side/2-p))-radius)))
}
export const controlX=[-305,-133],splitterY=-380
export const splitterX=(i:number)=>controlX[i]-24
const mm=(a:V3,b:V3)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export const feeders=circuits.flatMap(({path,id},i)=>[0,1].map(j=>{
  const s=j?rear(-248,i):half+spacing*i-248
  const at=path.at(s)
  const x=splitterX(i)+(j?10:-10),y=-276-16*j
  const route:V3[]=[[x,splitterY,977],[x,y,943],[x,y,at.z+(j?42:37)],[-248,y,at.z],[-248,-2,at.z]]
  const length=route.slice(1).reduce((n,p,j)=>n+mm(p,route[j]),0)
  return {at,id:'NM-'+id+(j+1),path,s,route,length,anchor:route[4],extension:Math.ceil(length*1.1/900)-1}
}))

// A different selectable location for each plug. The drawing and the 3-D
// wire share the same break points. Cable slack is in the estimate only.
type Cable={sku:'24-818'|'24-825',anchor:V3,route:V3[],turnout:false}
export const wiring=new Map<string,Cable>()
for(const {id,route,length,extension} of feeders){
  const distances=[0]
  for(let j=1;j<route.length;j++)distances.push(distances[j-1]+mm(route[j],route[j-1]))
  const point=(s:number):V3=>{
    let j=1
    while(j<route.length-1&&s>distances[j])j++
    const u=(s-distances[j-1])/(distances[j]-distances[j-1])
    return route[j].map((b,k)=>route[j-1][k]*(1-u)+b*u) as V3
  }
  for(let j=0;j<=extension;j++){
    const lead=j===extension,lo=length*j/(extension+1),hi=lead?length:length*(j+1)/(extension+1)
    const anchor=point(hi)
    wiring.set(lead?id:'X-'+id+'-'+(j+1),{
      sku:lead?'24-818':'24-825',turnout:false,anchor,
      route:[point(lo),...route.filter((_,k)=>distances[k]>lo&&distances[k]<hi),anchor]
    })
  }
}
// Scale timetable, 17:15 to 19:42, with 10 km/h/s automatic acceleration.
export const nightRunMinutes=147
const runMm=gallup-west(depotX)
export const nightSpeed=20*runMm*.576/(10*nightRunMinutes+Math.sqrt((10*nightRunMinutes)**2-20*runMm*.576))
export const trackLength=circuits.reduce((n,c)=>n+c.path.length,0)
export const arcLength=radius*PI/12
