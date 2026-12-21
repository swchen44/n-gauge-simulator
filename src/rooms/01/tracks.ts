import { Path, curve, line, onPiece, PI, type Section } from '../../core/geometry.ts'
import type { Circuit, Siding } from '../../core/types.ts'
const S=(length:number,name?:string)=>line(({248:'20-000',186:'20-010',124:'20-020',62:'20-040'} as Record<number,string>)[length],length,name)
function straight(length:number){
  const pieces:Section[]=[]
  if(length%62)throw Error('Non modular straight')
  while(length>0){const size=Math.min(248,length);pieces.push(S(size));length-=size}
  return pieces
}
const feeder=(key:string)=>[S(62,key),S(186)]
const across=()=>line('20-026',124,'crossing')
const sw=()=>line('20-202',186,'turnout')
const projection=186*(Math.cos(PI/6)+Math.sin(PI/6))
export const front=372+381+projection
export const town=front-66
export const upper=460
export const elevation=76
export const highX=1612+315+124*Math.SQRT1_2
export const highZ=upper-315-248
export const far=upper-630-496-248*Math.SQRT1_2
export const median=(front+town)/2
const station:['水瀨川站','Minasegawa']=['水瀨川站','Minasegawa']
function turnout(path:Path,sign:number):Siding {
  const t=path.named('turnout'), start=onPiece(t,sign===1?0:186)
  if(sign<0)start.a+=PI
  const spur=new Path(path.id+'s',start,[
    {...curve('20-202',718,-15,'blade'),shared:true},
    curve('20-150',718,15),...straight(path.id==='A'?1488:992),line('20-046',62,'buffer')
  ],false)
  return {path:spur,joint:t.s+(sign<0?186:0),sign,title:path.id==='A'?['站前側線','Station siding']:['田間留置線','Field siding']}
}
function main(outer:boolean):Circuit {
  const id=outer?'A':'B',z=outer?front:town
  const bend=()=>outer?[curve('20-140',381,-30)]:[curve('20-121',315,-15),curve('20-121',315,-15)]
  const corner=()=>[...bend(),S(186),...bend(),S(186),...bend()]
  const outbound=[...straight(620),across(),...straight(2046),...(outer?[sw()]:[S(186)]),...feeder('feed1'),S(248)]
  const inbound=[S(248),S(248),...(!outer?[sw()]:[S(186)]),...straight(2046),...feeder('feed2'),S(248),S(248)]
  const path=new Path(id,{x:-1736,y:0,z,a:0},[
    ...outbound,...corner(),S(248,'east'),S(248),S(248),...corner(),
    ...inbound,...corner(),S(248),line('20-461',124,'girder1'),line('20-461',124,'girder2'),S(248),...corner()
  ])
  const east=path.named('east').s
  return {id,path, name:outer?['外環・下行','Outer main']:['內環・上行','Inner main'],
    color:outer?'#c34b2c':'#217e74',stop:{s:1736,length:992,title:station},
    speed:outer?78:56, siding:turnout(path,outer?-1:1),tunnel:[[east+92,east+646]],
    crossings:[path.named('crossing').s+62]}
}
function high():Circuit {
  const start=-highX+315
  const quarter=()=>[curve('20-120',315,-45),curve('20-120',315,-45)]
  const long=()=>[curve('20-120',315,-45),S(248),curve('20-120',315,-45)]
  const path=new Path('C',{x:start,y:elevation,z:upper,a:0},[
    ...straight(1240),...feeder('feed1'),...straight(1736),...long(),
    S(248,'east'),S(248),...quarter(),...straight(1488),...feeder('feed2'),...straight(1488),...long(),
    S(124),line('20-430',248,'truss'),S(124),...quarter()
  ])
  const east=path.named('east').s
  return {id:'C',name:['山線・朱橋','High line'],path,color:'#935a23',
    speed:47,stop:{s:350-start,length:372,title:['杉峠站','Sugitōge']},
    tunnel:[[east+55,east+430]],crossings:[]}
}
export const circuits=[main(true),main(false),high()]

// One common removable cover over the mains and a separate one over C.
export const lids=[false,true].map(upper=>{
  const circuit=circuits[upper?2:0]
  const [a,b]=circuit.tunnel[0],p=circuit.path.at(a)
  const c=p.x-(upper?0:33),z0=p.z,z1=p.z-(b-a)
  const half=upper?33:66,reach=upper?141:172
  return {upper,p,c,z0,z1,span:z0-z1,half,reach,left:c-reach,right:Math.min(c+reach,2495)}
})
