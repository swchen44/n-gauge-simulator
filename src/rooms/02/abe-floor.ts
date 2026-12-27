import {PI} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import {signs as sides,across} from '../01/machine.ts'
import {centreDoor as x0,well,wideWindow} from './abe-plan.ts'

const red=0xac342e,gold=0xd79b24,metal=0xbabdb7,light=0xdadbd3,dark=0x3c464d
const {drop,run,half}=well,rise=half+run
const [low,high]=wideWindow

// One-colour stencils. Using paths here also keeps the tiny icons intact
// on phones with a different symbol font.
export function pictograms(c:CanvasRenderingContext2D,w:number,h:number){
  c.scale(w/70,h/233)
  c.strokeStyle=c.fillStyle='#fff';c.lineJoin=c.lineCap='round'
  c.lineWidth=3.2
  const round=(x:number,y:number,r:number,solid=false)=>{
    c.beginPath();c.arc(x,y,r,0,PI*2);if(solid)c.fill();else c.stroke()
  }
  for(const y of [2,83,164])c.strokeRect(2,y,66,66)
  round(28,15,5,true)
  c.stroke(new Path2D('M28 23L31 39H44L51 54L57 51M30 29H43M22 32A14 14 0 1 0 39 47'))
  round(18,125,10);round(52,125,10)
  c.stroke(new Path2D('M18 125L28 107L34 125H18M34 125L47 106H28L26 102H31M23 102H29M52 125L44 98H52'))
  round(23,216,4);round(46,216,4)
  c.stroke(new Path2D('M9 177H16L23 204H49L55 192H20M38 192V177Q52 178 54 192M24 210H48'))
}

// One bay of the centre car is open for luggage and wheelchairs. Connect
// the aisle to both bogie platforms with a continuous strip on each ramp.
export function lowSaloon(g:Shop,a:number,b:number,z:number){
  const edge=z-.94,carpet=0x74736b
  const h=(x:number)=>10-drop*Math.min(1,Math.max(0,(rise-Math.abs(x))/run))
  const ends=[a,-rise,-half,half,rise,b]
  for(let i=1;i<ends.length;i++){
    const l=ends[i-1],r=ends[i],d=r-l,x=(l+r)*.5
    const mid=(h(l)+h(r))*.5,angle=Math.atan2(h(r)-h(l),d),w=Math.hypot(d,h(r)-h(l))
    const core=Math.min(h(l),h(r))-.097
    g.box(x,(core+7.18)*.5,0,d,core-7.18,z*2-1.46,carpet,M.seat)
    if(angle)g.box(x+.206*Math.sign(x),mid-.884,0,w-.037,1.603,z*2-1.473,carpet,M.seat,[0,0,angle])
    g.box(x,mid-.107,0,w+.036,.233,z*2-1.441,carpet,M.seat,[0,0,angle])
    g.box(x,mid+.027,0,w+.011,.039,3.64,0x6c6a61,M.upholstery,[0,0,angle])
    for(const s of sides){
      g.tube([l,h(l)+.053,s*1.876],[r,h(r)+.053,s*1.876],.121,metal,M.steel)
      if(!angle)continue
      g.box(x,mid-1.043,5.07*s,d,1.118,5.84,light,M.seat,[0,0,angle])
      g.box(x+.75*Math.sign(x),mid+.247,s*5.012,.28,.054,5.88,gold,M.satin,[0,0,angle])
    }
  }
  for(const s of sides){
    for(const [l,r] of [[a,x0-5.27],[x0+5.27,low],[high,b]]){
      g.box((l+r)/2,10.706,s*(z-.817),r-l,5.165,.285,light,M.plaster)
      g.box((l+r)/2,13.314,s*(z-.947),r-l,.334,.622,0x908470,M.seat)
    }
    g.box((low+high)/2,9.021,s*(z-.817),high-low,1.729,.294,light,M.plaster)
    g.box((low+high)/2,9.949,s*(z-.942),high-low,.321,.702,metal,M.steel)
    for(const y of [12.15,13.574])g.tube([low+.065,y,s*(edge-.452)],[high-.065,y,s*(edge-.452)],.157,metal,M.steel)
    for(const x of [low+.126,high-.126])g.cyl(x,12.86,s*(edge-.45),.199,1.72,metal,M.steel)
    g.box(x0,8.276,s*6.91,10.294,.135,1.748,gold,M.satin)
    for(let i=-1;i<=1;i++)g.box(x0,8.352,s*(6.911+.311*i),10.073,.043,.161,dark,M.satin)
  }
  // Compact lavatory and sliding door opposite a strap-down bay. Keep
  // the straight path for the observer's head clear at all heights.
  g.box(4.874,14.883,5.266,13.701,13.229,5.522,light,M.interior)
  g.box(4.818,14.721,2.413,12.567,12.585,.238,metal,M.zinc)
  g.box(4.818,14.631,2.226,11.99,12.163,.153,0xe0dcd1,M.plaster)
  g.sign(5.472,17.029,2.117,3.892,2.58,'WC',{ink:'#f5f6ec',bg:'#354656',size:49},PI,1)
  g.box(.373,14.762,2.076,1.241,2.382,.13,dark,M.satin)
  for(const k of sides)g.cyl(.371,14.762+k*.515,1.945,.72,.14,k<0?red:0x55a275,M.satin,across)
  g.box(4.977,13.107,-7.72,13.521,9.807,.514,light,M.plaster)
  for(const k of sides){
    g.box(4.939+k*2.348,13.23,-7.25,4.351,3.571,.837,0x2b4156,M.tweed)
    g.box(4.939+k*2.348,11.468,-7.167,4.491,.461,1.627,metal,M.steel)
    g.cyl(4.939+k*5.163,14.833,-6.744,.288,13.114,gold,M.satin)
  }
  g.sign(5.117,16.935,-7.392,8.811,1.54,'Velo  ·  Gepäck',{bg:'#33546b',ink:'#fff7df',font:'Arial',size:53},0,1)
}

// The window can be seen from the far side as well as from its aisle.
// Slot the sill down into the bodyside and glaze the extra aperture.
export function lowSight(g:Shop,s:number,z:number,body:number){
  const width=high-low,x=(low+high)*.5
  g.box(x,8.044,s*(z-.47),width,3.803,.93,body,M.coach)
  g.box(x,9.9,s*(z-.42),width,.513,1.09,0x1b2228,M.lacquer)
}
