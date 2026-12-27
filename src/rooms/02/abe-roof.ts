import {PI,type V3} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {aluminium,signs as sides,black,pantograph,rubber,seal} from '../01/machine.ts'
import {smoke,frame,nickel} from './saloon.ts'
import {resting} from './savognin.ts'
import {collector} from './abe-plan.ts'

// AC collector on the low-floor trailer. The two DC collectors are parked
// above the front bays on the motor cars. Dimensions include the folded shoe.
export const fairing=0xa5aaab
const band=0x999c9c,deck=25.17,z=8.91,lip=22.82,tray=0x656768
const skin=0xc31f2d,silver=0xb1b3ae,ochre=0xe6bd33
const tilt=Math.atan2(2.15,deck-lip)
const vent=(c:CanvasRenderingContext2D,w:number,h:number)=>{
  c.fillStyle='#515558';c.fillRect(0,0,w,h)
  for(let j=0;j<2;j++){
    c.fillStyle=j?'#aaaaab':'#929594'
    for(let i=-14;i<16;i++){
      c.beginPath();c.moveTo(0,i*h/11);c.lineTo(w,(i+(j?7:-7))*h/11)
      c.lineTo(w,(i+.275+(j?7:-7))*h/11);c.lineTo(0,(i+.275)*h/11);c.fill()
    }
  }
}

function intake(g:Shop,x:number,w:number,h:number,c:number){
  g.box(x,.108,0,w,.283,h,band,M.zinc)
  g.sign(x,.255,0,w-.81,h-.77,'Allegra screen',{bg:'#707578',size:116,art:vent},[-PI/2,0,0])
  for(const q of sides){
    g.box(x,.264,q*h*.468,w-.124,.23,.206,c,M.zinc)
    g.box(x+q*(w*.5-.196),.29,0,.227,.226,h,c,M.zinc)
    for(const s of sides)g.cyl(x+q*(w*.5-.188),.369,s*(h*.5-.219),.212,.123,tray,M.steel)
  }
}
function side(g:Shop,s:number,a:number,b:number,slots:number[],air:number[]){
  const upper=(x:number):V3=>[x,deck,s*(z-2.86)]
  g.face([[a,lip,s*(z-.71)],[b,lip,s*(z-.71)],upper(b),upper(a)],tray,M.zinc)
  g.box((a+b)*.5,22.44,s*(z-.74),b-a,.95,1.54,skin,M.coach,[-s*.61,0,0])
  for(let j=1;j<slots.length;j++){
    const x=(slots[j]+slots[j-1])*.5,w=slots[j]-slots[j-1]
    g.at([x,24.039,s*(z-1.716)],[-s*tilt,0,0],()=>{
      const grille=air.includes(j)
      g.box(0,0,0,w-.096,3.131,.193,grille?0x858988:tint(fairing,1+.049*Math.sin(j)),M.zinc)
      if(grille){
        g.box(0,.018,s*.125,w-.61,2.579,.116,0x505654,M.dark)
        for(let k=-3;k<=3;k++){
          g.box(.013,k*.358,s*.194,w-.66,.177,.118,aluminium,M.steel,[-s*.183,0,0])
        }
        for(const t of sides)g.box(t*w*.256,0,s*.223,.132,2.613,.132,band,M.zinc)
      }else if(j%3===2){
        g.box(0,0,s*.118,w*.727,1.954,.111,band,M.zinc)
        g.box(0,0,s*.174,w*.727-.29,1.664,.114,silver,M.zinc)
      }
      for(const t of sides)g.cyl(t*(w*.5-.36),-1.198,s*.129,.211,.115,frame,M.steel,[PI/2,0,0])
    })
  }
  g.tube([a,25.208,6.056*s],[b,25.208,6.056*s],.154,aluminium,M.steel)
}

function resistor(g:Shop){
  g.box(0,.083,0,17.342,.221,10.628,tray,M.zinc)
  for(const s of sides){
    g.box(0,.257,s*5.179,17.224,.35,.306,silver,M.zinc)
    g.box(s*6.286,.382,0,.349,.697,9.983,aluminium,M.steel)
    for(let j=0;j<5;j++)g.box(7.467*s,.306,j*1.994-3.988,1.44,.379,.156,black,M.satin)
    for(const t of sides)g.box(5.052*t,.526,s*3.072,.768,.745,3.117,ochre,M.lacquer)
  }
  for(let j=-2;j<=2;j++){
    g.box(.1,.337,j*1.91,10.713,.339,1.706,j===0?rubber:band,M.zinc)
    g.box(0,.592,j*1.919,3.351,.311,1.697,j===0?smoke:ochre,M.lacquer)
    for(const s of sides){
      g.box(s*3.172,.569,j*1.919,2.083,.277,1.277,0x747677,M.zinc)
      g.box(s*3.172,.737,j*1.919,1.841,.137,.233,nickel,M.steel)
    }
  }
  for(const q of sides)g.tube([-5.711,.813,q*2.517],[5.711,.813,q*2.517],.193,aluminium,M.steel)
}

function endEquipment(g:Shop){
  intake(g,-31.185,9.524,10.921,silver)
  intake(g,13.847,9.663,11.367,aluminium)
  g.at([.13,0,0],0,()=>resistor(g))
  g.box(-17.612,.119,0,17.667,.267,10.893,band,M.zinc)
  for(let j=0;j<3;j++){
    const x=-11.831-5.843*j
    g.box(x,.24,-.11,5.736,.213,10.429,silver,M.zinc)
    g.box(x,.396,4.349,5.656,.141,1.571,ochre,M.lacquer)
  }
  for(let j=0;j<6;j++)g.box(-14.794,.384,1.491-.318*j,3.168,.113,.172,tint(tray,1.22),M.zinc)
  // Two circular pressure covers, conduit runs and a recessed contactor.
  g.box(-44.554,.115,0,16.41,.332,9.141,band,M.zinc)
  for(const s of sides){
    g.cyl(-50.243,.482,2.401*s,3.174,.616,silver,M.zinc)
    g.cyl(-50.243,.778,2.401*s,2.615,.158,band,M.zinc)
    g.box(-44.821,.522,2.066*s,3.163,.644,2.983,seal,M.zinc)
    g.box(-44.821,.836,2.066*s,2.794,.213,2.739,nickel,M.zinc)
    g.cyl(-39.612,.636,s*1.682,1.874,3.019,tint(silver,1.075),M.zinc,[PI/2,0,0])
    g.tube([-47.676,.43,s*3.728],[-40.496,.43,s*3.728],.32,nickel,M.steel)
  }
}

export function allegraRoof(g:Shop,centre:boolean){
  const a=centre?-50.2:-53.2,b=centre?50.2:42.38
  const slots=centre?[a,-42.75,-25.64,-18.8,-9.78,.13,14.77,27.152,36.38,b]:
    [a,-42.46,-36.029,-26.392,-20.39,-8.747,8.978,18.749,25.754,37.943,b]
  for(const s of sides)side(g,s,a,b,slots,centre?[5,8]:[3,6,7])
  g.box((a+b)/2,23.47,0,b-a,3.39,2*z-5.66,fairing,M.zinc)
  g.at([0,deck,0],0,()=>{
    if(centre){
      g.box(17.832,.081,0,61.851,.193,10.768,band,M.zinc)
      for(let j=0;j<5;j++){
        const x=-6.694+j*11.947
        g.box(x,.163,0,11.825,.13,10.27,j===3?band:fairing,M.zinc)
        for(const s of sides)g.box(x,.239,s*4.641,.847,.086,.226,frame,M.satin)
      }
      intake(g,-14.773,7.205,10.498,silver)
      intake(g,31.768,8.598,10.382,band)
      g.box(-31.801,.069,0,16.892,.178,8.872,tray,M.zinc)
    }else{
      endEquipment(g)
      g.box(30.364,.086,0,20.854,.23,8.739,band,M.zinc)
      g.box(41.592,.125,0,1.526,.343,5.812,silver,M.zinc)
    }
  })
  if(centre)pantograph(g,collector[1]+3.02,1,deck+.192)
  else{
    resting(g,collector[0]-3.02,deck+.147)
    g.tube([collector[0],deck+2.843,-4.23],[collector[0],deck+2.843,4.23],.23,0x49473d,M.steel)
  }
}
