import {PI,type V3} from '../../core/geometry.ts'
import type {Vehicle} from '../../core/types.ts'
import {Shop,M,type Label} from '../../render/workshop.ts'
import {person} from './travellers.ts'
import {aluminium,black,seal,rubber,brass,along,signs as sides,knuckle,pilot,
  lens,faceOn,css,pantograph,rounded,type Fittings,type Bulb} from '../01/machine.ts'
import type {Rider} from '../01/rolling.ts'
import {chassis,milk,smoke,nickel,frame} from './saloon.ts'
import {deskInterior} from './console.ts'

// The two machine-room doors are at opposite ends. Build each long side
// facing the observer with the cab door on the left and Savognin on the right.
const rhb=0xc61f2c,oxide=0x8d111c,roof=0xa5a8a8,skirt=0x34363b,chrome=0xc1bab0
const paper:Label={transfer:true,bg:css(rhb),ink:'#f5f1dc',font:'Arial',padding:.024,size:47}
const dark:Label={...paper,bg:css(skirt),ink:'#dfdcd1',size:29}
const brow=20.98

// Small two-colour town device. The border and partial wheel are drawn
// with paths so the pad print can also resolve on the cab close-up.
function badge(c:CanvasRenderingContext2D,w:number,h:number){
  c.scale(w/82,h/36)
  c.lineWidth=1.7;c.strokeStyle='#fff7eb';c.fillStyle='#fff7eb'
  c.beginPath();c.moveTo(3,3);c.lineTo(28,3);c.lineTo(28,19)
  c.bezierCurveTo(28,26,23,31,15.5,33);c.bezierCurveTo(8,31,3,26,3,19)
  c.closePath();c.moveTo(3,18);c.lineTo(28,18);c.stroke()
  c.beginPath();c.arc(15.5,18.3,8.25,.02,PI-.02)
  c.moveTo(7.6,18);c.lineTo(12,5);c.lineTo(15.7,18);c.lineTo(20,5);c.lineTo(24.1,18);c.stroke()
  for(let k=1;k<4;k++){
    c.beginPath();c.moveTo(15.5,18);c.lineTo(15.5+Math.cos(k*PI/4)*8.25,18+Math.sin(k*PI/4)*8.25);c.stroke()
  }
  c.font='bold 10px Arial';c.fillText('Savognin',32,13,48)
}
function louvres(c:CanvasRenderingContext2D,w:number,h:number){
  c.scale(w/240,h/80)
  const base=c.createLinearGradient(0,0,0,80)
  base.addColorStop(0,'#74787a');base.addColorStop(.18,'#bfc0bc')
  base.addColorStop(.87,'#979b9b');base.addColorStop(1,'#646464')
  c.fillStyle=base;c.fillRect(0,0,240,80)
  for(let j=0;j<37;j++){
    c.fillStyle='#595954';c.fillRect(2+j*6.4,3,2.8,73)
    c.fillStyle='#e4e0d6';c.fillRect(4.8+j*6.4,3,1.65,73)
  }
  for(const y of [1,26,53,77]){
    c.fillStyle='#616161';c.fillRect(0,y,240,2)
    c.fillStyle='#d2d4d1';c.fillRect(0,y+1.8,240,1.5)
  }
}
function nearSide(g:Shop,l:number,z:number,s:number){
  const m=z+.041
  g.sign(28.31,18.89,m,8.92,3.83,'644 • Savognin',{...paper,art:badge,size:79})
  g.sign(28.36,11.28,m,7.24,4.36,'644',{...paper,weight:700,size:74})
  g.sign(-12.52,10.95,m,13.38,2.21,s>0?'Rhätische Bahn':'Viafier retica',paper)
  g.sign(-21.78,10.95,m,4.72,2.19,'RhB / inscription',{...paper,art:(c,w,h)=>{
    c.scale(w/100,h/45);c.strokeStyle=c.fillStyle='#fff6ee';c.lineWidth=3.2
    c.beginPath();c.moveTo(3,35);c.lineTo(85,35);c.lineTo(94,24);c.lineTo(91,9)
    c.lineTo(39,9);c.lineTo(25,26);c.lineTo(5,26);c.stroke()
    c.font='italic bold 21px Arial';c.fillText('RhB',40,30,40)
  }})
  g.sign(28.46,7.99,z+.188,6.93,1.03,'Ge 4/4 III',dark)
  g.sign(28.46,6.95,z+.188,6.82,.76,'RhB    644    CH',dark)
  g.sign(-20.76,7.16,z+.188,4.89,.91,'SLM   ABB',dark)
  // Flanged access door, narrow inset pane, grab irons and step grating.
  const x=-29.72
  g.box(x,14.99,z+.029,5.44,11.84,.13,oxide,M.satin)
  g.box(x,15.02,z+.107,5.16,11.54,.08,rhb,M.coach)
  rounded(g,x,15.11,z+.179,2.86,8.79,.83,seal,M.lacquer)
  rounded(g,x,15.14,z+.202,2.37,8.39,.65,black,M.lacquer)
  rounded(g,x,15.17,z+.237,2.31,8.31,.59,0x3e596a,M.windshield)
  for(const d of sides){
    const xx=x+2.92*d,yy=11.99
    g.tube([xx,yy-3.1,z+.42],[xx,yy+3.1,z+.42],.145,chrome,M.steel)
    for(const n of sides)g.cyl(xx,yy+n*3.05,z+.22,.22,.53,nickel,M.steel,[PI/2,0,0])
  }
  g.box(x+1.91,13.16,z+.251,.73,.28,.21,aluminium,M.steel)
  g.box(x,6.44,z-.58,5.74,3,1.04,black,M.dark)
  for(let k=0;k<3;k++)g.box(x,5.19+k*1.29,z-.05,5.31,.19,1.02,0x888782,M.zinc)
  g.sign(l-5.46,12.84,m,1.01,.95,s>0?'1':'2',{...paper,size:24})
  for(const d of sides)for(const t of [9.63,13.38])g.cyl(d*(l-4.1),t,m,.2,.068,oxide,M.zinc,[PI/2,0,0])
}

// End structure with a real gap between the bulkhead and the windscreen.
// Lamp centres and the sloping black mask share one rake.
function cab(g:Shop,l:number,z:number,lamps:Bulb[],driver:boolean,riders:Rider[]){
  const y0=13.36,top=brow-.28,rake=.284
  const lip=(y:number)=>l-.21-(y-y0)*rake
  const front=(y:number,t:number,d=0):V3=>[lip(y)+d,y,t]
  const nose=(y:number,w:number,d=0)=>[[lip(y)-1.01,y,-z],[lip(y)-.28+d,y,-w],
      [lip(y)+d,y,-w+.77],[lip(y)+d,y,w-.77],[lip(y)-.28+d,y,w],[lip(y)-1.01,y,z]] as V3[]
  function band(a:number,b:number,w:number,color:number,mat:number,d=0){
    const p=nose(a,w,d),q=nose(b,w,d)
    for(let j=0;j<5;j++)g.face([p[j],p[j+1],q[j+1],q[j]],color,mat)
  }
  band(y0,13.94,z-.45,rhb,M.coach)
  band(13.89,14.35,z-1.04,black,M.lacquer)
  band(14.35,20.17,z-1.04,0x2d4a5a,M.windshield)
  band(20.17,top,z-1,black,M.lacquer)
  band(top,22.26,z-.79,rhb,M.coach)
  g.beam(front(14.28,0,.015),front(20.19,0,.015),.28,black,M.lacquer)
  const start=l-13.6,glassL=l-11.44
  const from=(x:number,y:number,s:number):V3=>[x,y,s*z]
  const window=(y:number,s:number):V3=>from(lip(y)-2.04,y,s)
  for(const s of sides){
    const side=(x:number,y:number)=>from(x,y,s)
    const cheek=(y:number)=>side(lip(y)-1.01,y)
    const a=14.35,b=20.06
    g.face([side(start,y0),cheek(y0),cheek(a),side(start,a)],rhb,M.coach)
    g.face([window(a,s),cheek(a),cheek(b),window(b,s)],rhb,M.coach)
    g.face([side(start,b),cheek(b),cheek(brow),side(start,brow)],rhb,M.coach)
    g.face([side(start,a),side(glassL,a),side(glassL,b),side(start,b)],rhb,M.coach)
    const pane=[side(glassL,a),window(a,s),window(b,s),side(glassL,b)]
    g.face(pane,0x38566a,M.windshield)
    pane.forEach((p,i)=>g.beam(p,pane[(i+1)%4],.34,black,M.lacquer))
    g.beam(cheek(y0+.07),cheek(brow),.33,rhb,M.coach)
    g.beam(side(glassL+2,a),side(glassL+2,b),.17,black,M.lacquer)
    g.box(l-8.66,20.07,s*(z+.15),5.68,.167,.30,skirt,M.zinc)
    g.box(l-8.57,19.76,s*(z-.44),6.23,.55,.37,0x585b5e,M.zinc)
    // Thin wiper linkage and two independent light buckets per end.
    g.beam(front(14.03,s*(z-1.03),.02),front(top,s*(z-1.03),.02),.48,rhb,M.coach,.55)
    const pin=front(14.15,s*2.62,.21),knob=front(16.67,s*4.17,.18)
    g.cyl(...pin,.312,.31,0x575653,M.steel,along)
    g.tube(pin,knob,.108,frame,M.steel)
    g.tube(front(14.68,s*4.50,.143),front(19.69,s*3.67,.143),.139,rubber,M.satin)
    g.cyl(...knob,.212,.197,0x615d59,M.steel,along)
    g.box(l+.028,9.97,s*5.82,.21,2.03,5.44,skirt,M.lacquer)
    g.box(l+.14,10.04,s*5.85,.19,1.48,4.87,rubber,M.satin)
    lens(g,lamps,l+.22,10.06,s*6.43,2.14,1.09,'head',false)
    lens(g,lamps,l+.22,10.06,s*4.31,1,.98,'tail')
    g.tube([l+.32,11.35,s*3.42],[l+.32,11.35,s*7.53],.136,nickel,M.steel)
    for(const t of [3.46,7.51])g.cyl(l+.17,11.35,s*t,.21,.42,chrome,M.steel,along)
    g.box(l-3.18,7.24,s*(z+.011),4.61,.84,.36,skirt,M.zinc)
    // The train lines form shallow loops at either side of the plough.
    const hose:V3[]=[[l+.19,12.23,s*7.45],[l+.94,11.83,s*7.66],
      [l+1.24,9.16,s*7.49],[l+.73,7.69,s*7.14],[l-.05,7.6,s*6.94]]
    for(let k=1;k<hose.length;k++)g.tube(hose[k-1],hose[k],.263,rubber,M.satin)
    g.cyl(l+.11,12.23,s*7.45,.49,.59,seal,M.zinc,along)
    g.box(l-2.74,6.41,s*6.39,6.01,.74,3.76,skirt,M.zinc)
    g.box(l-.37,6.48,s*6.39,.91,1.44,3.12,black,M.dark)
  }
  g.box(l-.056,y0-.14,0,.19,.32,2*z-.21,rhb,M.coach)
  g.box(l-.055,8.26,0,.25,1.21,2*z,skirt,M.zinc)
  g.box(l+.059,8.866,0,.12,.238,2*z-.1,milk,M.coach)
  g.box(lip(21.49)-.11,21.52,0,.51,1.67,2.19,skirt,M.zinc,[0,0,.276])
  lens(g,lamps,lip(21.51)+.1,21.49,0,1.39,.94,'head',false)
  g.sign(l+.078,11.53,0,4.83,2.41,'644',{...paper,size:62,weight:700},faceOn)
  pilot(g,l-.13,false,15.71,4.36,7.14)
  knuckle(g,l+.12)
  // Recessed cab with the two-stick controls of the first series.
  g.box(l-8.91,9.85,0,8.43,.31,2*z-1.41,0x665e56,M.interior)
  g.box(start+.21,16.48,0,.51,9.17,2*z-.39,0x626362,M.interior)
  g.box(start+.53,15.34,1,.17,11.21,5.32,0x3d4243,M.interior)
  g.box(l-9.15,21.64,0,11.19,.43,2*z-.77,0x666360,M.interior)
  deskInterior(g)
  if(driver){
    const yaw=-PI/2
    const part=person(g,[l-8.58,10,3.24],yaw,'engineer',0x667d9b,
      ['冰河特快 644 號司機員，坐姿人偶改造','Glacier Express 644 driver, converted seated figure'])
    part.key=g.source.key+'-driver-0';part.moving=true
    riders.push({part,car:0,at:part.pos,yaw})
  }
}

// Folded No. 1 collector. The trailing bow is the one touching the wire.
// The clearance survey still checks both possible raised shoe positions.
export function resting(g:Shop,x:number,h:number){
  for(const s of sides)for(const q of sides){
    g.cyl(x+q*4.38,h+.55,s*2.43,.65,1.31,0x875b48,M.satin)
    for(let i=0;i<3;i++)g.cyl(x+q*4.38,h+.18+i*.36,s*2.43,1.09,.24,0xad9173,M.zinc)
  }
  for(const s of sides){
    g.box(x,h+1.24,s*2.43,11.47,.36,.51,frame,M.zinc)
    g.tube([x+4.42,h+1.54,s*1.29],[x-4.02,h+1.98,s*.87],.49,seal,M.steel)
    g.tube([x-4.02,h+1.98,s*.87],[x+3.02,h+2.26,s*.7],.29,0x424649,M.steel)
    g.tube([x+3.02+s*.67,h+2.67,-4.28],[x+3.02+s*.67,h+2.67,4.28],.29,skirt,M.steel)
    g.tube([x+3.02,h+2.65,s*4.17],[x+3.02,h+1.72,s*5.39],.23,skirt,M.steel)
    g.cyl(x-4.05,h+1.83,s*1.06,.71,.55,nickel,M.steel,[PI/2,0,0])
    g.box(x+s*4.39,h+1.27,0,.61,.42,5.27,smoke,M.zinc)
  }
  g.box(x+3.02,h+2.33,0,1.57,.291,6.25,0x777a77,M.zinc)
}
function roofPanels(g:Shop,l:number,z:number,s:number){
  const a=l-9.87,h=24.67,top=5.96
  const end:V3=[l-3.41,brow,z],corner:V3=[l-4.81,h,top]
  // Cant the roof inwards over the cab and ventilator bank.
  g.face([[-a,brow,z],[a,brow,z],[a,h,top],[-a,h,top]],roof,M.zinc)
  g.face([[a,brow,z],end,corner,[a,h,top]],roof,M.zinc)
  g.face([[-a,brow,z],[-l+3.41,brow,z],[-l+4.81,h,top],[-a,h,top]],roof,M.zinc)
  g.tube([-a,h,top],corner,.24,aluminium,M.steel)
  g.tube([a,brow,z],end,.15,chrome,M.steel)
  g.face([end,[l-2.72,brow,z-1.06],[l-2.72,brow,-z+1.06],[l-3.41,brow,-z],
    [l-4.81,h,-top],corner],roof,M.zinc)
  // Lower red eyebrow with a raised centre marker.
  const e=l-.21-(brow-13.36)*.284
  g.face([[e,brow,-z+.83],[e,brow,z-.83],[l-3.44,22.34,z-1.47],[l-3.44,22.34,-z+1.47]],rhb,M.coach)
  const width=2*a/8,lean=-Math.atan2(z-top,h-brow),depth=Math.hypot(h-brow,z-top)
  for(let j=0;j<8;j++){
    const x=(j-3.5)*width
    g.sign(x,(h+brow)/2+.037,(top+z)/2+.044,width-.31,depth-.51,'Ge III grille',
      {bg:css(roof),size:104,art:louvres},[lean,0,0])
    g.beam([x-width/2,brow,z+.027],[x-width/2,h+.041,top],.16,nickel,M.steel)
    g.box(x,24.64,4.73,width-.24,.15,1.78,0x989b9c,M.zinc)
    for(const q of sides)g.cyl(x+q*4.19,24.75,5.49,.24,.13,0x797876,M.steel)
  }
  g.beam([a,brow,z],[a,h,top],.18,chrome,M.steel)
  g.tube([-l+3.43,brow,z],[l-3.43,brow,z],.17,chrome,M.steel)
  // Clips, porcelain spools and the bent copper jumper line.
  const contact=0x815240
  const p:V3[]=[[30.1,26.16,2.99],[25.37,26.16,2.99],[23.11,26.84,4.26],[7.48,26.84,4.26],
    [5.09,26.84,3.31],[0,26.84,3.31]]
  for(let j=1;j<p.length;j++)g.tube(p[j-1],p[j],.216,contact,M.steel)
  for(const x of [7.52,16.89,23]){
    g.cyl(x,25.71,4.26,.81,2.15,0x735445,M.zinc)
    for(let i=0;i<5;i++)g.cyl(x,25+i*.34,4.26,1.34,.19,0x8a765e,M.satin)
    g.cyl(x,26.71,4.26,.67,.46,brass,M.steel)
  }
  g.box(31.01,h-.08,0,16.46,.31,7.13,0x868788,M.zinc)
  if(s<0)pantograph(g,31,-1,24.71)
  else resting(g,31,24.71)
  g.box(39.76,h+.17,0,4.51,.34,6.68,roof,M.zinc)
  for(const n of sides)g.cyl(40.73,h+.81,n*1.46,.59,1.13,chrome,M.steel)
  g.box(40.72,h+1.41,0,.86,.28,4.21,0x989889,M.zinc)
}

export function ge644(g:Shop,v:Vehicle,lamp:Fittings,riders:Rider[]){
  const z=v.width*.5,l=v.length*.5-2.81
  chassis(g,v)
  g.box(0,15.11,0,2*(l-13.6),11.74,2*z,rhb,M.coach)
  g.box(0,7.56,0,2*l-2.19,2.43,2*z+.31,skirt,M.zinc)
  g.box(0,8.87,0,2*l-.31,.252,2*z+.244,milk,M.coach)
  g.box(0,9.14,0,2*l-.27,.32,z*2,rhb,M.coach)
  g.box(0,24.51,0,2*l-9.57,.32,11.91,roof,M.zinc)
  for(const s of sides)g.at([0,0,0],s>0?0:PI,()=>{
    g.face([[-l,9.28,z],[-l,13.36,z],[-l+13.6,13.36,z],[-l+13.6,9.28,z]],rhb,M.coach)
    g.face([[l,9.28,z],[l,13.36,z],[l-13.6,13.36,z],[l-13.6,9.28,z]],rhb,M.coach)
    g.box(l-.169,11.16,0,.34,4.36,2*z-.04,rhb,M.coach)
    nearSide(g,l,z,s)
    cab(g,l,z,s>0?lamp.front:lamp.back,s>0,riders)
    roofPanels(g,l,z,s)
  })
  g.tube([0,26.84,3.41],[0,26.84,-3.41],.211,0x754232,M.steel)
  for(let j=-2;j<=2;j++){
    g.box(j*7.59,24.81,0,7.31,.33,6.64,0x8f9293,M.zinc)
    g.box(j*7.59,25.11,0,6.58,.31,5.39,0x818483,M.zinc)
    for(let i=-4;i<=4;i++)g.box(j*7.59,25.29,i*.48,5.91,.135,.19,seal,M.zinc)
  }
  g.box(5.41,25.71,0,1.57,.91,2,0x5d6060,M.steel)
  g.cyl(5.41,26.98,0,.23,2.46,chrome,M.steel)
}
