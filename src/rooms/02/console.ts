import * as T from 'three'
import {M,Shop} from '../../render/workshop.ts'
import {PI,type V3} from '../../core/geometry.ts'
import {type MakeGroup} from '../01/rolling.ts'
import {type Train} from '../../core/operation.ts'
import {rubber,seal,along,black,aluminium,signs as sides} from '../01/machine.ts'

// Early-series Ge 4/4 III. Two sticks on the armrests and two displays.
// The switch labels, screen diagram and indications belong to this model,
// not to any real driving procedure.
const frame=0x343438,slate=0x424b52,desk=0x5a646a,ash=0x9a9d9a,leather=0x393d42,gold=0xefbe2b
const plane=(g:Shop,side:number,make:()=>void)=>g.at([45.49,14.23,side],[0,0,-.376],()=>g.at([0,0,0],PI/2,make))
const speed=-2.48,diagnostic=2.54
const colours=[0xe05337,0xf5aa34,0x64be88,0x437cba,0xece9d9]

function monitor(g:Shop,z:number){
  const primary=z===speed
  plane(g,z,()=>{
    g.box(0,0,-.157,4.82,1.73,.44,slate,M.zinc)
    g.box(0,.078,.056,2.63,1.39,.13,rubber,M.satin)
    g.box(0,.111,.119,2.39,1.22,.097,0x1a2730,M.zinc)
    g.box(0,.52,.17,2.22,.287,.026,0x325676,M.glow)
    for(const s of sides){
      g.box(s*1.83,.069,.123,.86,1.21,.08,0x383b3e,M.satin)
      for(let k=0;k<3;k++)for(let j=-1;j<2;j++){
        const active=(j+1)*3+k===(s>0?6:2)
        g.box(s*(1.56+k*.263),j*.26+.113,.181,.181,.159,.053,active?gold:ash,active?M.glow:M.satin)
      }
      for(const d of sides)g.cyl(s*2.276,d*.71,.086,.096,.071,aluminium,M.steel,[PI/2,0,0])
    }
    for(let j=0;j<5;j++){
      const c=j<3?colours[(j+(primary?2:0))%5]:ash
      g.box(j*.426-.85,-.634,.115,.331,.193,.087,c,j<3?M.glow:M.zinc)
    }
    if(primary){
      g.sign(.602,.522,.20,.947,.211,'km/h',{ink:'#fff5de',bg:'#325676',size:38,font:'Arial'},0,2)
      g.sign(-.517,.522,.20,.924,.211,'RhB',{ink:'#fff5de',bg:'#325676',size:38,font:'Arial'},0,2)
      for(let j=0;j<4;j++)g.box(.757,.24-.144*j,.181,.42,.067,.031,j===1?0x57d2b5:0x608289,j===1?M.lamp:M.zinc)
    }else{
      g.sign(0,.516,.203,1.91,.235,'Ge 4/4 III   644',{bg:'#325676',ink:'#f5ecd8',font:'Arial',size:45},0,2)
      for(let j=-1;j<=1;j++){
        g.box(j*.667,.047,.2,.55,.263,.034,0x70adbf,M.glow)
        g.box(j*.667,-.16,.2,.585,.079,.044,0x62bd85,M.lamp)
        for(const k of sides)g.box(j*.666+.121*k,.08,.23,.153,.09,.047,0x364c59,M.seat)
      }
    }
  })
}

function armchair(g:Shop){
  const cx=41.046,z=3.24
  g.box(cx,11.41,z,2.62,2.75,2.19,slate,M.zinc)
  g.box(cx,13.06,z,3.27,.94,3.21,leather,M.seat)
  g.box(cx-1.53,14.39,z,.71,2.13,3.26,leather,M.seat,[0,0,.116])
  g.box(cx-1.825,16.41,z,.76,2.67,3.32,leather,M.seat,[0,0,.157])
  for(const d of sides){
    g.cyl(cx-2.06,17.77,z+.72*d,.16,1.33,aluminium,M.steel)
    const w=z+1.53*d
    g.box(cx-.33,14.36,w,2.12,.428,.628,rubber,M.lacquer)
    g.box(cx+1.274,13.58,w,1.466,2.124,.829,seal,M.satin)
    g.cyl(cx+.932,12.96,w+.42*d,.445,.087,gold,M.satin,[PI/2,0,0])
    g.box(cx+1.538,14.665,w,.733,.092,.746,0x595e61,M.steel)
    const x=cx+1.612
    g.cyl(x,15.027,w,.153,.825,black,M.satin)
    for(let k=0;k<4;k++)g.cyl(x,14.76+k*.096,w,.387-.05*k,.077,rubber,M.zinc)
    g.cyl(x,15.32,w,.213,.17,gold,M.satin)
    g.oval(x,15.46,w,.26,.21,.27,black,M.lacquer)
    for(let k=0;k<2;k++)g.cyl(cx+.719+.264*k,14.69,w,.164,.168,k?0x468cac:gold,M.zinc)
  }
  g.box(cx-2.09,18.12,z,.63,1.33,2.412,leather,M.seat,[0,0,-.063])
}
function handset(g:Shop){
  const x=43.46,z=-6.17
  g.box(x,13.108,z,.883,.461,2.27,seal,M.satin)
  g.box(x,13.446,z,.618,.26,2.43,rubber,M.lacquer)
  for(const s of sides)g.box(x,13.29,z+s*1.084,.74,.522,.541,0x252525,M.satin)
  // Coiled lead and ferrule.
  g.cyl(x-.44,13.198,z+1.051,.24,.41,0x484747,M.steel,along)
  let p:V3=[x-.612,13.198,z+1.051]
  for(let j=1;j<=43;j++){
    const k=j/43,a=j*1.635
    const q:V3=[x-.728+.103*Math.sin(a),13.139-2.467*k,z+1.051+.119*Math.cos(a)]
    g.tube(p,q,.072,rubber,M.satin)
    p=q
  }
  g.tube(p,[x+.09,10.42,z+1.14],.087,black,M.satin)
}

export function deskInterior(g:Shop){
  g.box(45.45,11.43,0,3.568,2.746,15.58,0x686c70,M.zinc)
  g.box(45.49,12.97,0,4.56,.474,16.63,desk,M.zinc)
  g.box(46.85,13.866,0,2.71,1.91,14.75,slate,M.satin,[0,0,-.031])
  g.box(46.267,14.991,0,1.372,.232,14.17,seal,M.zinc)
  g.tube([45.557,15.087,-7.087],[45.557,15.087,7.087],.189,0x26292a,M.satin)
  monitor(g,speed);monitor(g,diagnostic)
  for(const d of sides){
    g.box(43.44,13.61,d*8.266,7.65,1.186,.29,ash,M.interior)
    g.box(42.26,17.23,d*8.29,.151,5.818,.318,0x302d2b,M.satin)
    g.box(41.862,16.68,d*8.23,.329,1.134,.224,black,M.steel)
    g.box(40.37,20.143,d*7.838,8.07,.45,.44,seal,M.satin)
    g.box(45.388,13.98,d*5.99,1.04,1.511,2.13,slate,M.zinc,[0,0,-.35])
    for(let j=-1;j<=1;j++){
      const col=colours[1+j+(d>0?0:2)]
      g.box(44.819,14.047,5.98*d+j*.409,.201,.331,.314,black,M.dark)
      g.box(44.692,14.077,5.98*d+j*.409,.109,.235,.259,col,M.glow)
    }
    // Cab ceiling, rolled sun shades and light.
    g.cyl(45.267,20.28,d*3.706,.417,6.747,rubber,M.satin,[PI/2,0,0])
    g.box(45.19,20.037,d*3.67,.095,.446,6.38,0x68604d,M.satin)
    g.box(45.18,19.825,d*3.67,.118,.138,6.6,frame,M.zinc)
    g.box(42.676,20.79,d*3.82,.374,.147,4.11,0xeac693,M.glow)
    for(let j=-2;j<=2;j++){
      const z=d*3.28+j*.626
      g.cyl(44.452,13.24,z,.299,.077,black,M.steel)
      g.cyl(44.452,13.365,z,.203,.183,colours[j+2],M.satin)
      g.box(44.099,13.248,z,.188,.051,.302,ash,M.zinc)
    }
  }
  g.box(45.323,14.116,0,1.008,1.806,.628,rubber,M.satin,[0,0,-.376])
  g.box(44.706,13.249,0,.746,.1,1.418,frame,M.zinc)
  for(const s of sides)g.tube([44.629,13.27,.364*s],[44.32,13.698,.364*s],.124,seal,M.satin)
  g.tube([44.317,13.698,-.445],[44.317,13.698,.445],.235,rubber,M.satin)
  armchair(g);handset(g)
}

// Fourteen segments form one small instanced mesh. Retract unlit segments
// behind the screen on an integer speed change. It has the locomotive's
// motion tag, depth and reflection, even when viewed through the side pane.
const patterns=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011']
export function tachometer(group:MakeGroup,body:T.Group){
  const node=group(g=>plane(g,speed,()=>{
    for(const x of [-.738,-.108]){
      const yy=-.05
      const h=(y:number)=>g.box(x,yy+y,.218,.336,.078,.039,0xb2efb5,M.lamp)
      const v=(y:number,d:number)=>g.box(x+.189*d,yy+y,.218,.069,.268,.039,0xb2efb5,M.lamp)
      h(.351);v(.177,1);v(-.177,1);h(-.351);v(-.177,-1);v(.177,-1);h(0)
    }
  }),body)
  const mesh=node.children[0] as T.InstancedMesh
  if(!mesh.isInstancedMesh||mesh.count!==14)throw Error('Missing speed display')
  node.name='Vitesse 644'
  mesh.frustumCulled=false
  const positions=Array.from({length:14},(_,i)=>{
    const visible=new T.Matrix4()
    mesh.getMatrixAt(i,visible)
    const hidden=visible.clone()
    hidden.elements[12]+=.266
    return {visible,hidden}
  })
  let last=-1
  return (train:Train)=>{
    const speed=Math.min(99,Math.round(train.v))
    if(last===speed)return
    last=speed
    const lit=patterns[Math.floor(speed/10)]+patterns[speed%10]
    positions.forEach(({visible,hidden},i)=>mesh.setMatrixAt(i,lit[i]==='1'?visible:hidden))
    mesh.instanceMatrix.needsUpdate=true
  }
}
