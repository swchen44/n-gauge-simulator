import {lerp,PI,type V3} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import {aluminium,black,seal,along,faceOn,signs as sides,lens,knuckle,type Bulb} from '../01/machine.ts'
import {cabJoint} from './abe-plan.ts'
import {fairing} from './abe-roof.ts'
import {smoke,frame,nickel,milk} from './saloon.ts'

const red=0xc51f2c,skirt=0xa12027,lip=0x8e141a,dark=0x141b23,glass=0x335260

// Heraldic colours of Graubünden with a miniature ibex, painted on the
// lower portion of the nose. Draw at print resolution for the close lens.
function canton(c:CanvasRenderingContext2D,w:number,h:number){
  c.scale(w/120,h/131)
  c.beginPath();c.moveTo(4,4);c.lineTo(116,4);c.lineTo(116,69);c.bezierCurveTo(116,118,70,122,60,128)
  c.bezierCurveTo(52,122,4,118,4,69);c.closePath();c.clip()
  c.fillStyle='#f5f0df';c.fillRect(0,0,120,131)
  c.fillStyle='#161d23';c.fillRect(4,4,27,55);c.fillRect(31,33,29,26)
  c.fillStyle='#284778';c.fillRect(60,4,56,55)
  c.fillStyle='#ebc64f';c.fillRect(60,26,56,12);c.fillRect(82,4,11,55)
  c.fillStyle='#1f2021'
  c.fill(new Path2D('M39 76L53 68L64 69L72 80L69 88L80 93L84 91L87 96L82 96L80 103L84 113L77 113L74 105L63 105L55 117L49 117L55 108L55 99L47 94L34 95L37 89L47 87L58 88L59 82L49 81L44 85L45 79Z'))
  c.strokeStyle='#292521';c.lineWidth=4;c.beginPath();c.moveTo(60,72);c.quadraticCurveTo(86,56,94,79);c.stroke()
}

// Sections cut normal to the aisle. Each tier has a wide central sheet,
// the swept pillar and narrow return, a separate side light and a flange
// at the door jamb. Coordinates are measured back from the tip.
const tiers=[
  [5.72,1.19,4.02,4.32,.14],[7.64,.51,4.012,4.179,0],[8.19,.28,4.018,4.25,0],
  [8.936,.18,4.06,4.334,0],[10.251,.039,4.138,4.58,0],[11.365,.015,4.289,4.997,0],
  [11.689,.02,4.29,5.137,0],[12.723,.325,4.384,5.421,0],[13.294,.518,4.563,5.709,0],
  [14.214,.82,4.778,6.124,0],[16.943,1.728,5.407,7.09,.027],[19.597,2.63,6.041,8.479,.08],
  [20.57,2.94,6.285,9.568,.146],[21.983,3.416,6.397,10.01,.381],[22.82,3.967,6.018,10.24,.71],
  [23.857,4.81,5.411,10.33,1.369],[24.662,5.738,4.713,10.369,2.112],[25.17,6.848,3.834,10.406,2.86]
]
function sweep(g:Shop,x:number,z:number,s:number){
  const section=([y,d,r,b,cut]:number[]):V3[]=>{
    const a=x-d,w=z-cut,p=(x:number,z:number):V3=>[x,y,s*z]
    return [p(a,0),p(a-.059,r),p(a-.127,r+.239),p(a-.336,r+.852),
      p(a-.611,r+1.041),p(a-1.712,r+(w-r)*.763),p(x-b+.374,w-.122),
      p(x-b,w),p(cabJoint+.279,w),p(cabJoint,w)]
  }
  const rows=tiers.map(section)
  // The recessed lamp band crosses several facets of the cheek. Follow
  // each facet and put the lamps normal to it so no corners disappear.
  function at(u:number,y:number,pad:number):V3{
    const j=tiers.findIndex(row=>row[0]>y),i=Math.floor(u)
    const read=(row:number,axis:number)=>lerp(rows[row][i][axis],rows[row][i+1][axis],u-i)
    const t=(y-tiers[j-1][0])/(tiers[j][0]-tiers[j-1][0])
    const f=(axis:number)=>lerp(read(j-1,axis),read(j,axis),t)
    return [f(0)+pad*.69,y,f(2)+pad*s]
  }
  for(const [a,b] of [[3.69,4],[4,5],[5,6],[6,7],[7,7.034]]){
    for(const [lo,hi] of [[9.976,10.251],[10.251,11.061]]){
      const p=(u:number,h:number)=>at(u,h+(u-5.21)*(h<10?.047:h>11?.11:0),.064)
      g.face([p(a,lo),p(a,hi),p(b,hi),p(b,lo)],dark,M.lampLens)
    }
  }
  for(const u of [4.88,5.741]){
    g.tube(at(u,10.497,.007),at(u,10.497,.161),.699,seal,M.zinc)
    g.tube(at(u,10.497,.156),at(u,10.497,.186),.498,u>5?0xc8b381:0xbaa595,M.lampLens)
  }
  for(let k=1;k<rows.length;k++){
    const last=rows[k-1],row=rows[k]
    for(let i=1;i<row.length;i++){
      const front=k>=9&&k<=12&&i===1,side=k>=9&&k<=12&&i>=5&&i<=8
      const reveal=k>=8&&k<=13&&(i<=2||i>=4&&i<=8)
      const c=front||side?glass:reveal?dark:k===3?milk:k<=2?skirt:k>14?fairing:red
      const m=front||side?M.windshield:reveal?M.satin:k>14?M.zinc:M.coach
      const pts=[last[i-1],last[i],row[i],row[i-1]]
      g.face(s>0?pts.reverse():pts,c,m)
    }
    if(k>=9&&k<=13){
      g.tube(last[2],row[2],.259,red,M.lacquer)
      g.tube(last[3],row[3],.249,red,M.lacquer)
      if(k<13)g.tube(last[1],row[1],.18,dark,M.satin)
    }
  }
  const rim=rows.at(-1)!
  for(let j=1;j<rim.length;j++)g.face([rim[j-1],rim[j],[cabJoint,25.17,0]],fairing,M.zinc)
  g.tube([cabJoint+.278,13.051,z*s],[cabJoint+.278,20.596,(z-.153)*s],.321,black,M.satin)
  // Passenger-facing inner liners. The glazing remains transparent from
  // an observer's seat or through the first-class glass partition.
  for(let j=9;j<=12;j++){
    const at=(k:number,edge:number):V3=>{
      const [a,y,r]=rows[k][edge]
      return [a-.343,y,r-.26*s]
    }
    g.face([at(j-1,1),at(j,1),at(j,4),at(j-1,4)],0xb6b4ad,M.interior)
    g.tube(at(j-1,1),at(j,1),.144,0x524b42,M.seat)
    g.tube(at(j-1,4),at(j,4),.148,seal,M.seat)
  }
  // Small camera pods above the quarter windows.
  g.tube([x-9.506,20.482,s*(z-.414)],[x-9.872,20.515,s*(z+.312)],.323,lip,M.zinc)
  g.oval(x-9.984,20.498,s*(z+.494),1.181,.821,.787,red,M.lacquer,[0,s*.147,0])
  g.oval(x-10.457,20.497,s*(z+.513),.278,.511,.553,smoke,M.lampLens)
}

function skirtBlade(g:Shop,x:number,s:number){
  const a:V3=[x+.57,6.177,0],b:V3=[x-.808,6.177,s*7.866]
  const c:V3=[x-.278,2.468,s*7.997],d:V3=[x+1.65,2.468,0]
  const e:V3=[x-3.167,4.476,s*7.866],f:V3=[x-3.835,6.177,s*7.866]
  g.face([a,b,c,d],0x535759,M.zinc)
  g.face([b,c,e,f],frame,M.steel)
  g.face([a,b,f,[x-3.835,6.177,0]],seal,M.zinc)
  g.tube(c,d,.249,0x3f4449,M.zinc)
  g.tube(a,b,.217,0x60666a,M.zinc)
  g.box(x-1.02,4.238,s*3.714,1.69,3.38,7.292,frame,M.dark)
  for(const t of [4.74,7.198])g.cyl(x+.73-.214*t,3.14,s*t,.22,.289,nickel,M.steel,along)
}

function fittings(g:Shop,x:number,s:number,bank:Bulb[]){
  skirtBlade(g,x,s)
  g.cyl(x-.017,11.978,s*4.006,.946,.357,lip,M.zinc,along)
  lens(g,bank,x+.089,11.986,s*3.969,.697,.687,'tail')
  lens(g,bank,x+.039,11.962,s*2.874,.814)
  g.box(x+.067,11.159,s*3.046,.215,.19,2.33,lip,M.lacquer)
  // Twin brake pipes, brass cocks and downward loop on the buffer beam.
  for(let i=0;i<3;i++){
    const z=s*(2.427+.457*i)
    const pipe:V3[]=[[x-.012,9.921,z],[x+.671,9.855,z],[x+.912,8.957,z+.094*s],
      [x+1.536,6.982,z-.172*s],[x+1.427,6.417,z-.173*s],[x+.246,6.208,z-.177*s]]
    for(let n=1;n<pipe.length;n++)g.tube(pipe[n-1],pipe[n],.289,rubber,M.satin)
    for(const k of [1,3])g.cyl(...pipe[k],.397,.311,i===2?0xbb8842:nickel,M.steel)
    g.cyl(x+.227,9.943,z,.461,.622,i===2?red:seal,M.zinc,along)
  }
  g.box(x+.661,6.623,s*2.801,1.35,1.09,1.822,frame,M.zinc)
  const end=x+1.132
  g.tube([x,9.921,4.32*s],[end,9.603,4.46*s],.362,red,M.zinc)
  g.tube([end,9.603,4.46*s],[end,8.593,4.4*s],.273,red,M.lacquer)
  g.cyl(end,8.6,4.395*s,.406,.25,0xc49443,M.steel)
}

const rubber=0x242526
export function allegraFace(g:Shop,x:number,z:number,bank:Bulb[]){
  for(const s of sides){
    sweep(g,x,z,s)
    fittings(g,x,s,bank)
  }
  // A single wiper sweeps from the central pivot. The rubber edge and
  // parallel arms sit just clear of the sloping windscreen.
  const plane=(y:number,z:number):V3=>[x-.401-(y-13.294)*.333,y,z]
  g.cyl(x-.153,12.998,0,.409,.499,seal,M.zinc,along)
  for(const k of [-.121,.109])g.tube(plane(13.027,k),plane(15.891,-3.368+k),.108,dark,M.steel)
  g.tube(plane(13.84,-3.353),plane(19.854,-3.464),.137,black,M.satin)
  g.cyl(...plane(15.883,-3.415),.338,.209,seal,M.steel,along)
  g.box(x-3.571,21.103,0,.982,1.392,12.721,smoke,M.satin,[0,0,.335])
  g.sign(x-2.941,21.238,0,9.43,1.09,'RE    CHUR',{ink:'#ffcd74',bg:'#121614',font:'Arial',size:41},[-.32,PI/2,0],2)
  g.box(x-4.341,22.893,0,1.061,1.435,3.31,smoke,M.zinc,[0,0,.553])
  lens(g,bank,x-3.729,22.88,0,1.91,.793,'head',false)
  g.sign(x+.021,11.919,0,3.21,1.262,'3506',{transfer:true,ink:'#fdf4df',font:'Arial',size:68},faceOn)
  g.sign(x-.023,9.169,0,2.792,3.247,'Graubünden 3506',{art:canton,bg:'#be202c',size:126},faceOn)
  g.box(x-.512,6.984,0,2.341,1.746,3.78,rubber,M.dark)
  g.box(x+.857,6.827,0,.367,1.461,2.933,seal,M.zinc)
  for(const s of sides)g.box(x+.993,6.83,.831*s,.243,.397,.533,black,M.satin)
  knuckle(g,x+.132)
}
