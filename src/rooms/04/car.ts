import {PI,type V3} from '../../core/geometry.ts'
import {type Shop,M,tint} from '../../render/workshop.ts'
import {signs,along,across,aluminium,black,seal,faceOn} from '../01/machine.ts'
import {wheel,meter} from './fittings.ts'

export const yellow=0xf2b320
export const paints=[0x718082,0xdbdedb,0xe8e5dc,0x323534,0x24394f,0x9b2520,0xcac8ba,0x343c45,0x1f647b,0xf3efdf,0xa8b3b4,0x586650,0x453233]
const lining=0x343435,glass=0x557782

// The passenger sits in a physical opening between the A and B pillars.
// Do not substitute a photograph or opaque side insert on the rideable car.
function interior(g:Shop){
  g.box(.4,2.59,0,16.36,.31,9.51,0x2c2a27,M.dark)
  for(const s of signs){
    const z=s*2.42,seat=s<0?0x313440:0x413731
    g.box(-.48,3.36,z,4.01,1.36,3.76,seat,M.upholstery)
    g.box(-2.54,4.96,z,.863,3.87,3.93,seat,M.upholstery,[0,0,.147])
    g.box(-2.95,7.21,z,1.02,1.87,2.39,seat,M.upholstery)
    g.box(-6.32,3.64,z,3.95,1.61,4.76,lining,M.seat)
    g.box(-8.12,5.01,z,.88,3.64,4.8,lining,M.upholstery,[0,0,.112])
    g.box(-8.38,6.92,z,.89,1.29,2.13,seat,M.seat)
    g.box(-.84,4.18,s*4.998,16.89,2.58,.45,0x373637,M.interior)
    g.box(.56,4.43,s*4.81,3.36,.361,.57,0x454240,M.interior)
    g.box(2.72,5,s*4.729,1.24,.162,.243,aluminium,M.steel)
    g.box(2.87,8.64,s*2.32,.28,.584,3.69,0x353336,M.interior,[0,0,.13])
    g.tube([1.44,8.67,s*4.04],[.29,8.67,s*4.04],.115,0xa39e89)
    for(const x of [.29,1.44])g.tube([x,8.67,s*4.04],[x,8.94,s*4.09],.127,aluminium)
  }
  g.box(6.12,4.31,0,4.45,2.01,9.865,0x292b2e,M.interior)
  g.box(5.514,5.464,0,3.392,.36,9.75,0x303337,M.satin)
  g.box(4.17,5.47,-2.28,.98,1.22,2.97,0x1e2121,M.interior)
  for(const z of [-2.89,-1.73])meter(g,3.63,5.537,z,.455,z)
  g.cyl(3.354,5.31,-2.33,.342,1.44,black,M.satin,along)
  wheel(g,2.683,5.368,-2.33,1.19)
  g.box(3.901,4.524,0,.27,1.329,1.865,0x101315)
  g.box(3.714,4.759,0,.094,.679,1.584,0x32515c,M.interior)
  for(let j=0;j<4;j++)g.cyl(3.711,4.064,j*.369-.554,.163,.111,j===1?0xbd331f:aluminium,M.interior,along)
  for(const z of [-.61,.61,3.92])for(let i=0;i<4;i++)
    g.box(3.861,5.239+i*.107,z,.122,.053,.83,black)
  g.box(1.95,3.33,0,3.68,1.21,1.18,seal,M.interior)
  g.tube([1.43,3.94,0],[1.21,4.66,0],.161,black)
  g.oval(1.21,4.69,0,.39,.383,.41,0x6a6155,M.zinc)
  g.box(-1.01,8.963,0,8.78,.23,8.04,0x8d887b,M.interior)
  g.tube([3.11,8.841,0],[3.58,8.06,0],.142,seal)
  g.box(3.57,8.03,0,.259,.594,1.862,seal,M.satin)
  g.box(3.431,8.03,0,.059,.476,1.67,0x9aa8a6,M.steel)
}

function wheels(g:Shop,x:number,r:number,half:number,pro:boolean){
  for(const s of signs){
    const z=s*(half-.746)
    const ring=(offset:number,diameter:number,depth:number,paint:number,finish:number)=>
      g.shape('tyre',x,r,z+s*offset,diameter,depth,diameter,paint,finish,across)
    ring(0,r*2,1.447,0x1c1d1d,M.dark)
    ring(.726,r*1.26,.17,0xa1a197,M.steel)
    ring(.832,r*1.034,.07,0x393e40,M.zinc)
    if(pro)for(let j=0;j<5;j++)g.box(x,r,z+s*.87,.166,r*1.094,.112,aluminium,M.steel,[0,0,j*PI/5])
    ring(.926,r*(pro?.473:.862),.09,aluminium,M.steel)
    if(pro)ring(.997,r*.206,.041,seal,M.steel)
  }
}

// The bumper follows the wing all the way to the wheel arch. A continuous
// belt and a tapered valance keep the corners solid in a low three-quarter view.
function endPanel(g:Shop,s:number,c:number,detail:boolean){
  const nose=s>0,end=nose?13.125:12.876,edge=tint(c,.761)
  const pts=[[10.361,5.313],[11.41,5.301],[end-.545,5.151],[end-.14,4.917],[end,4.261],[end,0]]
  const rings=[[1.138,-.082,black],[1.438,-.02,edge],[1.737,.009,c],
    [2.252,.033,c],[2.639,.097,seal],[2.739,.038,c],[3.372,.054,c],[3.906,0,c]]
  for(const z of signs){
    for(let j=1;j<pts.length;j++){
      const point=(i:number,k:number):V3=>{
        const [u,v]=pts[i],[y,b]=rings[k]
        const t=i===0?0:i<=2?.41:1
        return [(u+t*b)*s,y,(v+(1-t)*b)*z]
      }
      for(let k=1;k<rings.length;k++)g.face([point(j-1,k-1),point(j,k-1),point(j,k),point(j-1,k)],
        rings[k][2],k===1||k===4?M.satin:M.lacquer)
      g.face([point(j-1,0),point(j,0),[s*10.31,1.138,0]],black,M.dark)
    }
    const x=s*end
    g.box(x+.049*s,3.748,z*3.492,.215,1.149,2.415,seal,M.satin)
    g.oval(x+.177*s,3.795,z*3.49,.366,1.063,2.486,nose?0xe1ddbc:0x9f1722,M.lampLens)
    g.oval(x+.271*s,3.805,z*4.368,.214,.713,.441,nose?0xf6b04a:0xd46130,M.interior)
    g.box(s*(end-.849),2.432,z*5.256,.764,.298,.076,seal,M.satin)
    if(detail){
      g.oval(x+.358*s,3.831,z*3.048,.149,.737,.805,nose?0xf4f3e1:0xf05945,M.lampLens)
      g.box(x+.062*s,1.911,z*3.705,.109,.518,1.439,black,M.satin)
      g.oval(x+.143*s,1.928,z*3.977,.139,.427,.611,nose?0xe7dcc2:0xba221e,M.lampLens)
    }
  }
  const x=end*s
  g.box(x+.092*s,1.793,0,.178,.627,5.113,black,M.satin)
  g.box(x+.172*s,2.502,0,.177,.942,3.872,0x262729,M.satin)
  g.box(x+.288*s,2.491,0,.087,.747,3.533,whitePlate,M.satin)
  if(nose){
    g.box(x+.09*s,3.748,0,.177,1.061,4.897,black,M.dark)
    for(const t of [-1,0,1])g.box(x+.199*s,3.749+t*.282,0,.081,.083,4.547,detail?0x938f87:0x606165,M.steel)
    g.cyl(x+.273*s,3.705,0,.685,.097,aluminium,M.steel,along)
  }else{
    g.box(x-.21,3.749,0,.536,1.013,4.99,c,M.lacquer)
    g.box(x-.483,3.526,0,.132,.186,1.487,seal,M.satin)
  }
  if(detail)g.sign(x+s*.351,2.49,0,3.421,.746,'NF  SY  27',{ink:'#151f28',bg:'#f4f0dd',weight:700},s>0?faceOn:[0,-PI/2,0])
}
export function axle(g:Shop){
  g.at([0,-1.943,0],0,()=>wheels(g,0,1.943,5.184,true))
}

/** A compact hatchback in millimetres. Tyre contact patch is the origin. */
export function motor(g:Shop,c:number,pro=false){
  const gloss=M.lacquer,rim=tint(c,.76),w=5.314
  g.shadow(0,.036,0,29.91,13.38,.76)
  g.box(-.13,2.35,0,24.56,2.51,8.21,0x333331,M.dark)
  // Bonnet, hatch and lower pan each use a faceted cross section. The
  // wheeltubs cut up into the body instead of laying discs on flat doors.
  const stations=[[-12.89,3.31,4.31],[-12.545,4.952,4.955],[-11.53,5.307,5.256],
    [-8.11,5.584,5.329],[-1.2,5.496,w],[6.77,5.465,w],[8.56,5.346,w],
    [11.78,4.722,5.19],[12.78,4.316,4.932],[13.156,3.477,4.637]]
  for(const [i,[x,y,b]] of stations.entries()){
    if(!i)continue
    const [X,Y,B]=stations[i-1]
    for(const s of signs){
      const z=b*s,Z=B*s
      g.face([[X,3.884,Z],[x,3.884,z],[x,y-.42,z],[X,Y-.42,Z]],c,gloss)
      g.face([[X,Y-.42,Z],[x,y-.42,z],[x,y,z*.913],[X,Y,Z*.913]],c,gloss)
    }
    if(x< -10||x>6.9)g.face([[X,Y,-B*.913],[x,y,-b*.913],[x,y,b*.913],[X,Y,B*.913]],c,gloss)
  }
  for(const s of signs){
    const z=s*w
    g.box(0,2.596,z*.968,11.64,2.721,.358,c,gloss)
    g.box(0,1.286,z,11.671,.345,.188,rim,M.satin)
    g.box(-.12,2.526,z,11.74,.23,.124,seal,M.satin)
    for(const x of [-8.13,8.13]){
      const axle=x===8.13?8.13:-8.13
      g.shape('tyre',x,2.04,z*.847,4.38,.56,4.38,black,M.dark,across)
      for(let j=0;j<10;j++){
        const A=PI*j/10,B=PI*(j+1)/10
        const a=axle+Math.cos(A)*2.26,b=axle+Math.cos(B)*2.26
        const p:V3=[a,1.94+2.214*Math.sin(A),z],q:V3=[b,1.94+2.214*Math.sin(B),z]
        g.face([p,q,[b,4.22,z],[a,4.22,z]],c,gloss)
        if(pro)g.tube(p,q,.132,rim,M.satin)
      }
    }
    g.box(-.96,5.579,z*.921,18.66,.21,.369,black,M.satin)
    g.face([[-10.32,5.38,z*.916],[7.45,5.41,z*.916],[3.31,8.949,z*.736],[-8.075,8.976,z*.736]],
      pro?glass:0x233947,pro?M.glass:M.window)
    for(const [x,d,a] of [[-10.38,-8.49,.853],[-1.68,-1.69,.553],[7.32,3.16,.312]]){
      g.beam([x,5.441,z*.926],[d,8.957,z*.727],a,x===-1.68?black:c,M.satin,.352)
      if(x<5)g.box(x*.974,3.45,z*1.001,.046,3.582,.04,rim,M.satin)
    }
    for(const x of [-7.32,-.246])g.box(x,4.57,z*1.012,1.289,.213,.237,rim,M.satin)
    g.oval(5.26,5.819,s*5.467,1.231,.809,1.295,c,gloss)
    g.box(5.02,5.581,z,.564,.262,.911,black)
    g.oval(4.835,5.846,s*5.56,.269,.603,1.034,seal,M.steel)
    g.box(-3.28,8.937,z*.726,10.524,.292,.39,c,gloss)
  }
  for(const s of signs)endPanel(g,s,c,pro)
  const shade=pro?M.windshield:M.window
  g.face([[7.443,5.43,-4.87],[7.443,5.43,4.87],[3.26,8.975,3.898],[3.26,8.975,-3.898]],glass,shade)
  g.face([[-11.86,5.283,-4.747],[-11.86,5.283,4.747],[-8.49,8.983,3.88],[-8.49,8.983,-3.88]],glass,shade)
  for(const s of signs)g.face([[-11.86,5.28,s*4.747],[-8.49,8.981,s*3.88],[-10.02,5.39,s*4.941]],c,gloss)
  g.box(-2.594,9.09,0,11.966,.27,7.78,c,gloss)
  g.oval(-2.62,9.16,0,11.56,.54,7.786,c,gloss)
  g.box(-8.4,8.97,0,.948,.299,7.84,c,gloss)
  if(!pro)for(const s of signs)wheels(g,s*8.13,1.943,5.184,false)
  if(pro){
    for(const s of signs){
      g.tube([7.411,5.474,s*4.837],[3.287,8.973,s*3.886],.367,c,M.lacquer)
      g.tube([7.512,5.499,s*4.551],[3.251,8.97,s*3.624],.231,seal,M.satin)
      g.tube([6.758,5.892,s*2.919],[7.171,5.53,s*1.44],.094,black)
      g.tube([6.901,5.765,s*4.02],[6.688,5.931,s*1.242],.114,seal)
      g.box(-2.551,9.216,s*3.533,11.591,.106,.207,seal,M.satin)
      g.box(-1.662,4.073,s*5.331,.054,2.792,.048,rim,M.satin)
    }
    g.box(-8.69,9.063,0,.913,.166,7.87,c,gloss)
    g.box(-9.099,9.016,0,.131,.192,3.65,0xc83223,M.lampLens)
    g.tube([-6.341,9.232,0],[-7.572,10.836,0],.135,seal,M.satin)
    interior(g)
  }
}
const whitePlate=0xefeae0
