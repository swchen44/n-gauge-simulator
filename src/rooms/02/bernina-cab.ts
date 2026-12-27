import {PI,type V3} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import {aluminium,black,seal,along,faceOn,signs as sides,lens,knuckle,type Bulb} from '../01/machine.ts'
import type {Rider} from '../01/rolling.ts'
import {endWalls} from './bernina-plan.ts'
import {person} from './travellers.ts'
import './bezel.ts'

const honey=0xf7b627,ochre=0xd49014,wood=0x73391c,inside=0x989579,brass=0xbd8c43,iron=0x373634,gray=0x737364
const glass=0x364552,ink=0x30201a,porcelain=0xefe7c9
const squareDark=0x454237

// Soft chamfers formed from real rails and stiles. Keep both the
// translucent pane and its cutout open when looking from the rear.
function opening(g:Shop,x:number,y:number,z:number,w:number,h:number,front:boolean){
  g.at([x,y,z],front? -PI/2:0,()=>{
    g.box(0,0,-.177,w-.154,h-.094,.069,glass,M.windshield)
    for(const d of sides){
      g.box(d*w*.5,0,-.292,.247,h+.169,.817,honey,M.coach)
      g.box(d*(w*.5-.146),0,-.177,.136,h-.126,.191,ink,M.lacquer)
      g.box(0,d*(h*.5-.064),-.161,w-.145,.208,.276,ink,M.satin)
      g.box(d*(w*.5+.063),0,-.751,.356,h+.216,.219,inside,M.interior)
      g.box(0,d*(h*.5+.088),-.684,w+.173,.271,.211,inside,M.interior)
      for(const t of sides){
        const r=front?.536:.435
        const p=(a:number,z:number):V3=>[d*(w*.5-.146+r*(Math.cos(a)-1)),t*(h*.5-.102+r*(Math.sin(a)-1)),z]
        for(let j=0;j<5;j++){
          const a=j*PI/10,b=(j+1)*PI/10
          g.face([[d*w*.5,t*h*.5,-.021],p(a,-.021),p(b,-.021)],honey,M.coach)
          g.face([p(a,-.021),p(b,-.021),p(b,-.474),p(a,-.474)],inside,M.interior)
          g.tube(p(a,-.138),p(b,-.138),.148,ink,M.satin)
        }
      }
    }
  })
}
function steps(g:Shop,x:number,z:number){
  for(let j=0;j<3;j++){
    const y=4.527+j*1.41,w=z+.093-j*.157
    g.box(x,y,w,4.533,.281,.984,iron,M.steel)
    g.box(x,y+.141,w+.497,4.497,.098,.172,0x9c9781,M.zinc)
    for(const s of sides)g.cyl(x+s*1.927,6.018,w-.342,.207,3.35,seal,M.steel)
  }
}

function access(g:Shop,ext:number,z:number,start:number,end:number,s:number){
  const door=start+2.413,dx=4.282,joint=door+dx*.5,cab=ext-.923,u=(joint+cab)*.5,span=cab-joint
  g.at([0,0,0],s>0?0:[0,PI,0],()=>{
    const doorX=door*s,cabX=u*s
    steps(g,doorX,z)
    g.box(doorX,7.276,z-.438,4.886,.636,1.632,iron,M.steel)
    g.box(doorX,7.731,z-.154,4.63,.141,.591,aluminium,M.steel)
    // Recessed door leaf with a tall window and panel below.
    const edge=doorX+s*2.459
    g.box(doorX,10.648,z-1.024,dx,5.798,.614,ochre,M.coach)
    g.box(doorX,10.66,z-.663,dx-.455,5.341,.117,honey,M.coach)
    g.box(doorX,21.062,z-.922,dx+.326,1.294,1.046,honey,M.coach)
    for(const t of sides){
      g.box(doorX+t*1.895,16.953,z-.913,.639,7.03,.831,honey,M.coach)
      g.box(doorX+t*2.208,14.53,z-.884,.32,13.753,1.641,wood,M.coachWood)
      g.box(doorX+t*2.259,14.583,z-.39,.106,13.526,.889,honey,M.coach)
      g.cyl(doorX+t*1.928,11.924,z-.517,.167,6.468,brass,M.steel)
    }
    opening(g,doorX,16.945,z-.553,3.053,6.884,false)
    g.box(doorX,13.193,z-.634,3.81,.112,.229,wood,M.satin)
    g.box(doorX+s*1.481,13.842,z-.401,.339,.876,.309,brass,M.steel)
    g.tube([doorX+s*1.482,14.001,z-.317],[doorX+s*.857,14.001,z-.299],.176,aluminium,M.steel)
    // Cab side windows and route boards. One side has the enamel board.
    g.box(cabX,10.538,z-.537,span,5.704,1.046,honey,M.coach)
    g.box(cabX,21.035,z-.538,span,1.391,1.051,honey,M.coach)
    for(const t of sides)g.box(cabX+t*(span*.5-.22),16.96,z-.487,.497,7.249,.976,honey,M.coach)
    opening(g,cabX,16.935,z,span-.834,7.054,false)
    g.box(cabX,13.281,z,span,.217,.223,ink,M.lacquer)
    g.box(cabX,7.798,z,span,.192,.151,wood,M.satin)
    g.sign(cabX,9.363,z+.063,span*.85,1.177,'ABe⁴⁄₄  30',{transfer:true,ink:'#672614',font:'Georgia',weight:700,size:57},0)
    if(s===end){
      g.box(cabX,12.066,z+.056,span*.899,1.416,.173,brass,M.steel)
      g.sign(cabX,12.064,z+.156,span*.876,1.317,'Veltlin',{bg:'#72241f',ink:'#f9e6c3',size:47,font:'Georgia'},0)
    }
    for(const t of sides){
      const x=t<0?doorX-2.636*s:edge
      g.cyl(x,12.095,z+.284,.171,6.785,honey,M.lacquer)
      for(const y of [8.839,15.411])g.tube([x,y,z-.117],[x,y,z+.293],.18,brass,M.steel)
    }
  })
}

function headlamp(g:Shop,bank:Bulb[],x:number,y:number,z:number,d:number){
  g.cyl(x-.452,y,z,d*1.036,1.142,honey,M.coach,along)
  g.cyl(x+.122,y,z,d,.274,0x939690,M.steel,along)
  g.cyl(x+.247,y,z,d*.871,.127,brass,M.steel,along)
  g.cyl(x+.336,y,z,d*.76,.093,0x584839,M.zinc,along)
  lens(g,bank,x+.399,y,z,d*.687)
  g.box(x-.046,y+.521*d,z,.559,.113,d*.442,iron,M.steel)
  for(const k of sides)g.cyl(x+.29,y-.258*d,z+.35*k*d,.126,.113,aluminium,M.steel,along)
}

function endWall(g:Shop,x:number,z:number,bank:Bulb[]){
  const front=x+.296
  g.box(x-.517,10.363,0,1.144,5.857,2*z-1.492,honey,M.coach)
  g.box(x-.527,21.431,0,1.162,1.971,2*z-1.741,honey,M.coach)
  // A window through the centre vestibule door, flanked by driver's
  // and observer's windows on a slightly swept facade.
  g.box(x-.454,10.571,0,1.583,5.686,4.273,honey,M.coach)
  g.box(x-.388,21.578,0,1.582,2.061,4.381,honey,M.coach)
  opening(g,front+.058,16.979,0,3.427,7.148,true)
  g.box(x+.411,10.973,0,.193,4.407,3.887,honey,M.coach)
  g.sign(x+.519,11.191,0,2.36,1.358,'30',{transfer:true,ink:'#631c16',font:'Georgia',size:59},faceOn)
  // Folded gangway plate and tread bars.
  g.box(x+.517,9.036,0,.262,2.932,3.971,0x494a47,M.steel)
  g.box(x+.711,9.105,0,.183,2.852,3.823,0x8b8a81,M.zinc,[0,0,.172])
  g.cyl(x+.882,7.63,0,.327,4.012,seal,M.steel,[PI/2,0,0])
  for(const s of sides){
    g.box(x-.346,16.998,s*1.991,1.316,7.484,.581,honey,M.coach)
    g.box(x-.362,16.919,s*2.342,1.072,7.489,.758,honey,M.coach)
    g.box(x-.661,16.967,s*7.666,.883,7.874,1.209,honey,M.coach)
    g.box(x-.793,14.643,s*7.987,.814,13.985,.839,honey,M.coach,.167*s)
    g.box(x-.899,17.218,s*7.39,.946,7.913,.831,honey,M.coach)
    g.at([x-.091,0,s*4.914],.092*s,()=>{
      opening(g,.05,16.975,0,4.837,7.111,true)
      g.box(-.397,13.289,0,.966,.313,5.247,ink,M.lacquer)
      g.box(-.412,21.321,0,1.089,1.377,5.279,honey,M.coach)
      // Wiper mounted outside the gasket.
      const u=1.754*s
      g.tube([.136,20.934,1.493*s],[.196,17.354,u],.087,iron,M.steel)
      g.tube([.207,14.037,u],[.207,19.149,u],.117,seal,M.satin)
      g.cyl(.21,20.999,1.494*s,.364,.471,honey,M.steel,along)
    })
    const a=2.782*s,b=1.151*s
    g.tube([x+.139,13.708,a],[x+.879,13.708,a],.142,brass,M.steel)
    g.tube([x+.879,13.702,a],[x+.846,13.708,b],.164,honey,M.lacquer)
    g.tube([x+.846,13.714,b],[x+.852,11.646,b],.178,honey,M.lacquer)
    g.tube([x+.852,11.646,b],[x+.523,11.646,b],.182,brass,M.steel)
    g.tube([x+.063,14.491,3.081*s],[x+.153,8.219,3.081*s],.144,brass,M.steel)
    headlamp(g,bank,x+.729,11.257,s*5.719,2.117)
    lens(g,bank,x+.102,12.856,s*6.832,.643,.643,'tail')
    // Horn bells above the three frames.
    g.cyl(x+.206,22.184,s*3.53,.812,1.667,honey,M.coach,along)
    g.cyl(x+1.017,22.184,s*3.53,1.043,.267,honey,M.lacquer,along)
    g.cyl(x+1.158,22.184,s*3.53,.788,.124,0x6d5123,M.dark,along)
    // Brake hose, stopcock and curved snow deflector.
    const tube:V3[]=[[x+.149,9.876,5.619*s],[x+.936,9.304,5.737*s],[x+1.391,7.043,6.507*s],
      [x+.88,5.422,6.317*s],[x+.06,5.385,5.847*s],[x-.311,6.029,4.641*s]]
    for(let k=1;k<tube.length;k++)g.tube(tube[k-1],tube[k],.267,iron,M.satin)
    g.cyl(...tube[1],.461,.431,brass,M.steel)
    g.box(x+.747,9.123,5.623*s,.969,.161,.166,s>0?honey:0xbc4b30,M.coach)
    const blade=(h:number,r:number):V3=>[x+1.583-h*.21-r*.144,h,s*r]
    g.face([blade(2.143,.051),blade(2.143,7.391),blade(5.359,7.398),blade(5.359,.051)],iron,M.steel)
    g.tube(blade(2.21,0),blade(2.21,7.385),.263,squareDark,M.steel)
    g.box(x-.513,4.664,s*4.936,1.069,3.573,2.017,iron,M.zinc)
    g.cyl(x+.191,7.276,s*5.784,.469,.366,honey,M.steel,along)
  }
  for(const s of sides){
    for(const q of [2.5,4.1,6.92])g.cyl(x+.586,7.196,q*s,.189,.124,0x595240,M.steel,along)
    g.box(x+.099,8.176,4.753*s,.073,.821,2.313,ochre,M.coach)
    for(let k=0;k<2;k++)g.cyl(x+.137,8.29,4.151*s+k*.877*s,.134,.096,brass,M.steel,along)
  }
  g.box(x+.066,6.827,0,.943,1.802,z*2-1.126,iron,M.steel)
  g.cyl(x+.434,6.141,0,.312,5.929,squareDark,M.steel,[PI/2,0,0])
  headlamp(g,bank,x+.836,22.677,0,1.812)
  knuckle(g,x+.214)
}

function gauges(g:Shop){
  // Sister unit 34 provides the reference for the olive fittings, bare
  // instrument faces and the radio hook in this interpretation of 30.
  g.box(42.059,11.791,-5.107,1.715,3.888,4.769,gray,M.zinc)
  g.box(41.279,13.991,-5.124,3.678,.259,4.78,inside,M.interior)
  g.box(40.197,10.01,-4.763,1.591,.195,2.944,squareDark,M.satin)
  for(const s of sides)g.box(40.63,10.249,-4.848+.591*s,.693,.246,.581,iron,M.zinc,[0,0,.361])
  g.at([40.616,14.201,-6.917],-.845,()=>g.at([0,0,0],[0,0,-.276],()=>{
    g.box(.467,0,0,.866,1.948,3.581,gray,M.zinc)
    for(const d of sides){
      const u=d*.811
      g.cyl(-.033,0,u,1.492,.261,seal,M.steel,along)
      g.cyl(-.157,0,u,1.354,.135,porcelain,M.plaster,along)
      for(let i=-4;i<5;i++){
        const a=.557*i
        g.box(-.237,.544*Math.cos(a),u+.544*Math.sin(a),.026,.145,.04,ink,M.satin,[a,0,0])
      }
      g.box(-.266,.113,u,.036,.789,.067,0x5a2715,M.satin,[d*.529,0,0])
      g.cyl(-.297,0,u,.192,.141,black,M.satin,along)
    }
  }))
  g.cyl(40.221,14.193,-4.823,2.171,.247,black,M.steel)
  g.cyl(40.228,14.377,-4.823,1.962,.281,brass,M.steel)
  g.box(40.226,14.611,-4.637,.797,.261,2.823,seal,M.zinc)
  for(const s of sides)g.cyl(40.225,14.709,-4.681+s*1.34,.424,.719,wood,M.coachWood)
  g.box(41.447,11.65,5.063,3.057,3.414,4.398,gray,M.interior)
  g.box(41.392,13.417,5.089,3.428,.222,4.638,inside,M.interior)
  g.box(41.859,13.559,5.076,2.209,.134,3.974,0x655744,M.zinc)
  for(const k of [-1,0,1]){
    const z=5.431+k*.738
    g.cyl(41.126,13.656,z,.548,.116,iron,M.steel)
    g.tube([41.141,13.671,z],[41.342,14.029,z],.179,seal,M.satin)
    g.oval(41.342,14.045,z,.313,.254,.232,k===0?brass:0x372e26,M.zinc)
  }
  // Side brake pedestal with turned flange and a brass handle.
  g.cyl(40.722,12.517,3.123,.862,4.558,iron,M.steel)
  for(const y of [11.211,13.571,14.671])g.shape('bezel',40.722,y,3.123,1.112,.246,1.112,brass,M.steel)
  g.shape('bezel',40.722,14.874,3.123,.838,.293,.838,iron,M.zinc)
  g.cyl(40.722,15.001,3.123,.516,.091,brass,M.steel)
  g.cyl(40.722,15.087,3.123,.234,.133,iron,M.steel)
  for(let i=0;i<7;i++){
    const a=(i-3)*.315
    g.box(40.722-.468*Math.cos(a),14.794,3.123+.468*Math.sin(a),.116,.056,.043,black,M.satin,[0,a,0])
  }
  g.tube([40.729,14.913,3.091],[40.514,14.867,4.54],.137,brass,M.steel)
  g.oval(40.521,14.874,4.421,.324,.359,1.186,wood,M.coachWood)
  g.cyl(40.497,14.867,4.887,.243,.084,brass,M.steel,[PI/2,0,0])
  g.cyl(40.621,14.889,3.986,.257,.103,brass,M.steel,[PI/2,0,0])
  for(const s of sides){
    g.cyl(41.954,13.687,5.514+s*.851,.699,.163,0x333231,M.lacquer)
    g.cyl(41.954,13.821,5.514+s*.851,.545,.146,s<0?0x42715d:0xb7422b,M.lampLens)
    for(const j of sides)g.cyl(41.871+j*.912,13.655,5.161+s*1.596,.103,.073,brass,M.steel)
  }
  g.box(42.864,13.434,1.391,.654,1.077,1.234,iron,M.steel)
  g.box(42.434,14.119,1.391,.729,1.951,1.043,squareDark,M.zinc)
  g.box(42.554,14.134,1.393,.724,1.799,.901,ink,M.satin)
  g.box(42.081,14.552,1.403,.126,.59,.841,black,M.satin)
  g.sign(42.004,14.536,1.403,.739,.469,'30',{bg:'#758062',ink:'#20221c',font:'monospace',size:43},PI/2,1)
  for(let i=-1;i<=1;i++)g.box(42.052,14.911,1.339+i*.149,.059,.029,.074,i===1?0xeeb952:0x8a987c,i===1?M.glow:M.zinc)
  g.cyl(42.341,15.43,1.628,.101,1.278,black,M.satin)
  g.cyl(42.341,15.106,1.628,.223,.31,iron,M.steel)
  g.box(42.025,13.839,1.395,.117,.843,.819,seal,M.lacquer)
  for(const x of [-1,0,1])for(const t of [-1,0,1]){
    const k=x*3+t+5
    g.box(41.953,13.872+x*.229,1.39+t*.227,.103,.18,.196,0x979183,M.zinc)
    g.sign(41.893,13.872+x*.229,1.39+t*.227,.091,.114,String(k),
      {transfer:true,ink:'#111718',size:24},PI/2)
  }
}

export function berninaCab(g:Shop,end:number,x:number,z:number,bank:Bulb[],riders:Rider[]){
  const rear=end>0?endWalls[1]:-endWalls[0],span=x-rear,mid=(rear+x)/2
  for(const s of sides)access(g,x,z,rear,end,s)
  endWall(g,x,z,bank)
  g.box(mid-.381,8.894,0,span-.762,2.119,z*2-2.876,0x755031,M.coachWood)
  g.box(mid,21.641,0,span,.623,z*2-1.603,0xeee6d1,M.plaster)
  for(let k=1;k<10;k++)g.box(rear+k*(span-1)/10,9.961,0,.049,.04,13.97,0x462c14,M.satin)
  g.box(rear+.21,15.639,0,.256,11.722,6.351,wood,M.coachWood)
  g.box(rear+.372,15.644,0,.099,11.323,5.848,0xa56b36,M.coachWood)
  g.box(rear+.451,17.38,0,.137,5.159,5.266,ink,M.satin)
  g.box(rear+.527,17.38,0,.127,4.788,4.926,0x374248,M.lampLens)
  g.box(rear+.53,12.614,0,.171,3.458,4.771,0x814120,M.coachWood)
  g.box(rear+.691,14.143,-2.231,.343,1.738,.401,brass,M.steel)
  g.tube([rear+.947,14.34,-2.274],[rear+.947,14.34,-1.061],.177,brass,M.steel)
  for(const s of sides){
    const z=5.345*s
    g.box(rear+.241,15.609,z,.252,11.447,3.988,wood,M.coachWood)
    g.box(rear+.322,15.461,z,.207,10.923,3.473,0x965124,M.coachWood)
    for(const k of sides)g.cyl(rear+.574,14.989+k*4.097,s*3.079,.203,1.267,brass,M.steel)
  }
  g.box(rear+.481,16.871,5.342,.162,4.93,3.261,0x62452a,M.coachWood)
  g.sign(rear+.597,16.871,5.342,2.984,4.637,'BERNINA',{font:'Georgia',bg:'#efe3c6',ink:'#654323',
    secondary:'30    •    1953',border:'#946338',size:72},faceOn)
  g.box(rear+.791,19.082,5.339,.284,.267,1.124,brass,M.steel)
  for(let j=-2;j<=2;j++)g.box(rear+.61,15.201+j*.156,5.327,.046,.043,1.884+(j%2)*.53,wood,M.satin)
  g.box(mid,21.33,0,3.16,.189,1.833,brass,M.steel)
  g.box(mid,21.211,0,2.832,.266,1.501,0xffedbe,M.glow)
  for(const k of sides)g.box(mid+.914*k,21.063,0,.126,.064,1.611,brass,M.steel)
  const panel=x-1.674,front=x-1.132
  g.box(panel,21.103,0,1.044,1.576,14.736,0xb1ac8e,M.interior,[0,0,-.207])
  g.sign(panel-.587,20.954,0,1.464,.993,'30',{bg:'#32261c',ink:'#f5e6bc',font:'Georgia',size:50},PI/2,1)
  g.box(front,11.323,0,.349,3.771,4.118,inside,M.interior)
  g.box(front-.208,12.688,1.821,.197,1.088,.322,brass,M.zinc)
  g.tube([front-.284,12.877,1.774],[front-.433,12.882,.589],.142,iron,M.steel)
  for(const s of sides){
    g.box(panel-.553,21.051,s*4.741,.273,1.134,4.384,0x989275,M.interior)
    for(let j=0;j<4;j++)g.cyl(panel-.747,21.043,s*(3.471+j*.817),.512,.193,iron,M.steel,along)
    g.box(front-.081,16.954,2.312*s,.509,7.892,.409,inside,M.interior)
    g.box(front-.348,16.954,7.293*s,.712,7.548,.561,inside,M.interior)
    g.box(front-.499,13.359,5.086*s,.994,.26,4.219,gray,M.steel)
    g.box(rear+1.589,15.483,s*(z-1.683),.623,11.653,.39,inside,M.coachWood)
    g.box(rear+2.411,11.572,s*(z-1.295),4.189,3.492,.379,inside,M.interior)
    g.box(rear+4.723,15.343,s*(z-1.397),.356,11.463,.711,gray,M.interior)
  }
  gauges(g)
  g.cyl(37.962,11.435,-4.844,1.483,3.032,iron,M.zinc)
  g.shape('seatPad',37.938,13.309,-4.915,3.057,.848,3.307,0x633924,M.seat)
  g.shape('recline',36.799,14.772,-4.915,.65,3.139,3.34,0x633924,M.seat,[0,0,.154])
  if(end>0){
    const part=person(g,[37.978,9.899,-4.918],-PI/2,'operator',0x293847,
      ['伯連納黃電車的司機','Driver of the yellow Bernina railcar'])
    part.key=g.source.key+'-driver-0';part.moving=true
    riders.push({part,car:0,at:part.pos,yaw:part.yaw})
  }
}
