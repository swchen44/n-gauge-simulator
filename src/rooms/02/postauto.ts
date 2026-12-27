import {scraps} from './fittings.ts'
import {PI,type V3} from '../../core/geometry.ts'
import {Shop,M} from '../../render/workshop.ts'
import {loft,wheels,type Ring} from '../01/vehicles.ts'
import {person} from './travellers.ts'
import {sides} from './craft.ts'

const yellow=0xf2b419,red=0xbd2318,black=0x161a1b,tin=0xadada3,clear=0x283c44
const metal=M.zinc,body=M.coach,trim=M.lacquer
const head:V3=[0,PI/2,0]

// Graubünden. Dimensions of the white 30 × 8 cm front and 50 × 11 cm
// long rear plates at N scale, including the raised black surround.
// Fictional miniature registrations. Only the rear carries the shields.
export function plate(g:Shop,x:number,y:number,s:number,n:string){
  const small=s>0,w=small?1.91:3.17,h=small?.53:.715,num='GR · '+n.replace('-','2')
  g.at([x,y,0],-s*PI/2,()=>{
    g.box(0,0,0,w+.112,h+.114,.16,black,M.dark)
    g.sign(0,0,.086,w,h,(small?'front':'rear')+num,{size:31,bg:'#eeefe6',art:(c,W,H)=>{
      c.scale(W/100,H/24)
      c.fillStyle='#131514'
      c.font='bold 20px Arial'
      c.textAlign='center';c.textBaseline='middle'
      c.fillText(num,50,13,small?94:72)
      if(small)return
      c.fillStyle='#c4251d';c.fillRect(2,4,10,12);c.fillRect(3.5,16,7,2)
      c.fillStyle='#fff';c.fillRect(5.8,5,2.45,10);c.fillRect(3,9,8,2.73)
      c.fillStyle='#262a29';c.fillRect(88,4,10,14)
      c.fillStyle='#fff';c.fillRect(92,4,2,7);c.fillRect(89,11,8,6)
      c.fillStyle='#d4ac3d';c.fillRect(94,4,4,7)
      c.fillStyle='#2c5986';c.fillRect(94,4,4,3.5)
      c.fillStyle='#262a29';c.fillRect(91,12,4,3)
    }})
  })
}

function badge(g:Shop,x:number,y:number,r:number){
  // Three spokes in a raised metal ring.
  const dot=(a:number):V3=>[x,y+r*Math.cos(a),r*Math.sin(a)]
  for(let k=0;k<21;k++){
    const p=dot(k*PI*2/21)
    g.tube(p,dot((k+1)*PI*2/21),.11,0xdad4bb,M.steel)
    if(k%7===0)g.beam([x+.054,y,0],p,.12,0xdad4c5,M.steel)
  }
}

// Post-horn panel, hand painted in the same atlas as the station signs.
function horn(c:CanvasRenderingContext2D,W:number,H:number){
  c.scale(W/137,H/47)
  c.fillStyle='#fbe1a6'
  c.beginPath();c.moveTo(0,0);c.lineTo(137,0);c.lineTo(50,47);c.closePath();c.fill()
  c.strokeStyle='#ae6018';c.lineWidth=5
  c.beginPath();c.arc(59,19,15,-PI*.2,PI*1.08);c.stroke()
  c.fillStyle='#eaba50'
  c.beginPath();c.moveTo(36,14);c.quadraticCurveTo(39,26,49,31)
  c.lineTo(42,33);c.lineTo(21,21);c.closePath();c.fill()
  c.fillStyle='#953d1b'
  c.beginPath();c.ellipse(29,17.3,9,2,-.37,0,2*PI);c.fill()
  for(let i=0;i<4;i++)c.fillRect(40+i*10,0,6,4)
  c.beginPath();c.moveTo(72,19);c.lineTo(80,13);c.lineTo(86,13);c.stroke()
}

function coachSeats(g:Shop){
  g.box(0,2.14,0,74.6,.64,15.32,black,M.dark)
  g.box(-25.27,4.96,0,23.41,5.42,14.93,0x4c4540,M.dark)
  g.box(-.12,17.96,0,72.83,.41,14.75,0xd5ceae,M.seat)
  g.box(35.42,7.66,-3.8,3.76,2.81,6.84,black,M.dark)
  g.box(34.34,9.15,-4.04,2.22,.42,3.85,0x424749,M.satin,[0,0,-.18])
  g.box(31.92,4.09,-4.49,7.12,.33,5.54,0x434642,M.dark)
  g.tube([33.83,7.4,-4.52],[32.77,9.91,-4.52],.41,black,metal)
  for(let i=0;i<14;i++){
    const point=(k:number):V3=>[32.77+.97*Math.cos(k*PI/7),9.91+.494*Math.cos(k*PI/7),-4.52+1.14*Math.sin(k*PI/7)]
    g.tube(point(i),point(i+1),.182,0x272826,M.satin)
  }
  person(g,[30.61,4.23,-4.52],-PI/2,'engineer',0x263c47)
  for(const s of sides){
    wheels(g,-17.18,s,3.105,15.52,true)
    wheels(g,19.39,s,3.105,15.52,true)
    const hand=0xeab536
    for(const x of [-28.1,-14.14,-4.91,4.17,15.44,25.92]){
      g.cyl(x,11.23,3.18*s,.182,11.87,hand,M.satin)
    }
    g.tube([-31,15.15,3.18*s],[28,15.15,3.18*s],.193,hand,M.satin)
    for(let i=0;i<14;i++){
      const x=-33.25+4.91*i,y=i<=3?10.36:i>=10&&i<12?8.91:7.04
      if((s>0&&(i===7||i===8))||i===13&&s>0)continue
      for(const lane of [4.06,6.39]){
        const z=i===13?-4.55:lane*s
        if(i===13&&lane>5)continue
        g.box(x,y,z,3.07,.55,2.21,0x4f697e,M.upholstery)
        g.box(x-1.43,y+1.55,z,.55,3.56,2.27,0x324951,M.upholstery,[0,0,.12])
        g.box(x-1.61,y+3.32,z,.51,.37,2.33,hand,M.satin)
        g.box(x,y*.5,z,.41,y,.38,0x625f57,metal)
      }
    }
  }
}

function panels(g:Shop,s:number){
  const side=s>0
  g.at([0,0,s*7.962],side?0:PI,()=>{
    function panel(x:number,y:number,w:number,h:number,col:number=black,m:number=trim,z=.072){
      g.box(s*x,y,z,w,h,.116,col,m)
    }
    const bars=side?[-36.2,-29.85,-21.81,-13.13,-4.16,.59,8.82,17.42,26.17,35.83]:
      [-36.2,-29.85,-21.81,-13.13,-4.16,4.71,13.48,21.87,27.11,35.83]
    for(const x of bars){
      const height=x< -23?7.27:9.48
      panel(x,17.72-height/2,x*x>1192?1.24:.58,height)
      if(x>-10)panel(x+.21,17.72-height/2,.11,height,0x474b47,M.satin,.14)
    }
    panel(-29.58,8.94,12.73,2.92)
    for(const x of [-25.8,-8.67,side?12.99:17.68]){
      panel(x,14.74,8.12,.29)
      panel(x,14.57,7.73,.078,tin,metal)
    }
    for(const x of [-34.64,-23.94,-12.88,-6.83,12.38,25.6]){
      panel(x,4.79,.071,5.18,0xba8226,M.satin)
      panel(x+.164,4.81,.089,5.18,0xf3c843,trim)
    }
    for(const x of [-29,-10.73,12.35,28]){
      if(side&&x>19)continue
      panel(x,5.98,1.23,.29,0x625d3e,M.dark)
      panel(x,5.96,.86,.115,tin,metal,.14)
    }
    for(let i=0;i<10;i++)panel(-29.74,3.03+i*.285,7.79,.131,0x554531,M.satin)
    for(const x of [-35.2,-10.11,14.18,26.05]){
      panel(x,2.51,1.01,.392,0xaf6c2d,M.dark)
      panel(x,2.54,.793,.26,0xeb8c34,M.lampLens,.151)
    }
    // Raised guards follow the tyres. Do not bridge across either door.
    for(const x of [-17.18,19.39]){
      for(let i=0;i<13;i++){
        const a=(i+.5)*PI/13
        g.box(s*(x+3.49*Math.cos(a)),3.09+3.49*Math.sin(a),.178,.882,.23,.368,0x49433c,trim,[0,0,s*(a+PI/2)])
      }
    }
    const centre=side?-6.57:-1.44
    g.sign(s*centre,5.01,.16,10.83,3.714,'PTT-Horn',{bg:'#f1b319',size:68,art:horn})
    g.sign(s*(side?-9.91:9.75),3.43,.168,5.07,1.11,'POSTAUTO',{size:32,transfer:true,ink:'#52422e'})
    if(side){
      for(const x of [4.68,31.14]){
        panel(x,9.72,8.66,15.96)
        for(const t of sides){
          const u=x+t*2.04
          panel(u,9.72,3.69,15.21,0x394144,M.satin,.175)
          panel(u,9.72,3.39,14.89,black,M.dark,.26)
          panel(u,10.04,2.96,13.72,0x415052,M.polished,.329)
          panel(u-t*.9,8.24,.198,7.42,0xc89b33,metal,.415)
          panel(u,2.64,3.56,.32,tin,metal,.344)
          panel(u,9.21,.92,.86,0xcd9d39,M.satin,.404)
        }
        panel(x,2.12,8.03,.16,tin,metal,.414)
        panel(x,9.46,.198,14.37,0x777368,metal,.39)
        g.cyl(x-4.75,8.14,.25,.69,.22,0xa7d194,M.lampLens,[PI/2,0,0])
      }
      panel(21.89,15.77,8.3,2.45)
      g.sign(21.89,15.77,.151,8.09,2.08,'42 Bahnhof',{size:42,bg:'#152321',ink:'#fdbe55'},0,1)
    }else{
      panel(31.6,13.78,8.16,.24)
      panel(30.4,14.07,.19,7.18)
      panel(28.91,6.85,1.14,.338,0x584837,metal)
      panel(-31.1,13.8,8.23,6.81)
      for(let i=0;i<13;i++)panel(-31.1,11+i*.472,7.88,.231,0x424847,M.satin,.18)
    }
  })
}
function nose(g:Shop){
  // Lens pockets in the swept corners and two blade/pantograph wipers.
  g.box(37.031,16.99,0,.331,2.35,13.65,black,trim,[0,0,.038])
  g.sign(37.278,17.02,0,12.61,1.979,'42   Bahnhof',{bg:'#17211f',ink:'#ffbe46',size:64},head,2)
  g.box(37.54,4.25,0,.129,.121,7.73,0xe9a82a,M.satin)
  for(let i=0;i<4;i++)g.box(37.56,3.23+i*.492,0,.126,.094,7.84,0xc79024,M.satin)
  g.box(37.593,1.682,0,.238,.297,14.57,black,trim)
  for(const s of sides){
    const surround=(x:number,scale:number,c:number,m:number)=>{
      const pt=[[4.144,2.963],[7.17,2.963],[7.12,4.39],[5.12,4.47],[4.37,3.73]]
      const xy=pt.map(([u,y])=>[x,3.711+(y-3.711)*scale,s*(5.67+(u-5.67)*scale)] as V3)
      g.face(s>0?xy.reverse():xy,c,m)
    }
    surround(37.603,1.17,black,trim)
    surround(37.629,1.02,tin,M.steel)
    for(const t of [1,-1]){
      g.cyl(37.68,3.58,(5.44+t*.42)*s,.786,.135,0xd3d0b6,M.lampLens,[0,0,PI/2])
    }
    g.box(37.669,3.684,s*6.72,.08,1.24,.549,0xd9c6a2,M.lampLens)
    g.box(37.633,2.31,s*5.99,.18,.447,1.17,tin,M.lampLens)
    g.box(37.001,11.84,s*7.012,.33,8.37,.661,black,trim,[0,0,.034])
    g.tube([37.77,7.61,-5.22*s],[37.76,8.37,.13*s],.149,black,M.dark)
    g.tube([37.77,7.53,4.52*s],[37.73,8.22,1.33*s],.117,black,trim)
    g.box(37.735,7.615,5.28*s,.281,.421,.57,black,trim)
    g.beam([35.118,16.37,7.68*s],[37.6,16.03,s*9.61],.33,black,trim)
    g.beam([37.6,16.03,s*9.61],[38.26,13.118,s*9.91],.318,black,trim)
    g.box(38.11,12.89,s*9.95,.896,3.14,1.533,black,trim)
    g.box(37.63,12.89,s*9.95,.11,2.937,1.179,0x7e8584,M.polished)
    g.box(-37.524,4.893,6.653*s,.15,3.81,.991,red,M.lampLens)
    g.box(-37.614,5.38,6.653*s,.098,.863,.983,0xe48018,M.lampLens)
    g.box(-37.616,4.32,6.653*s,.102,.411,.981,tin,M.lampLens)
    plate(g,37.677*s,2.121,s,'64-13')
  }
  g.box(-37.314,16.188,0,.317,2.418,5.42,black,trim)
  g.sign(-37.514,16.19,0,4.26,1.874,'42',{size:43,ink:'#ffe273',bg:'#18221f'},[0,-PI/2,0],1)
  for(let i=0;i<5;i++)g.box(-37.549,3.21+i*.296,0,.106,.122,9.431,0x564335,M.satin)
  badge(g,37.736,4.198,.882)
  g.sign(37.584,5.13,-3.224,3.368,1.154,'posthorn',{size:44,art:horn,bg:'#f0b31d'},head)
  g.sign(37.673,4.44,2.593,1.996,.439,'CITARO',{size:34,transfer:true,ink:'#604226'},head)
  g.sign(-37.551,5.733,0,6.14,1.32,'POSTAUTO',{transfer:true,ink:'#513725'},[0,-PI/2,0])
}

export function postbus(g:Shop,height:number){
  const section=(y:number,w=75,d=15.93,r=1.13,x=0):Ring=>[y,x,w,d,r]
  g.kit('16078',[-904,height,407.36],[75.8,19.93,16.01],()=>{
    g.shadow(0,.11,0,90,24,.96)
    loft(g,section(1.46,74.8,15.85),section(3.027),0xe1a226,body)
    loft(g,section(3.027),section(7.45),yellow,body)
    loft(g,section(7.45),section(8.07),red,trim)
    loft(g,section(8.07),section(8.54),black,trim)
    loft(g,section(8.54),section(17.813,74.36,15.872,1.24,-.13),clear,M.windshield)
    loft(g,section(17.813,74.36,15.872,1.24,-.13),section(18.36,74.31,15.84,1.22,-.153),black,trim)
    loft(g,section(18.36,74.31,15.84,1.22,-.153),section(18.88,74.18,15.65,1.28,-.16),0xd3cdb9,body)
    loft(g,section(18.88,74.18,15.65,1.28,-.16),section(19.19,73.66,14.89,1.38,-.21),0xcac5b7,body,true)
    coachSeats(g)
    for(const s of sides)panels(g,s)
    nose(g)
    for(const x of [26.84,-23.98]){
      g.box(x,19.32,0,5.64,.298,6.74,0x686964,M.satin)
      g.box(x,19.524,0,5.511,.277,6.54,0xc2beb0,body)
    }
    loft(g,[19.18,3.989,15.65,10.27,1.31],[19.923,4.021,14.61,9.73,1.24],0xd1c9b6,body,true)
    for(const s of sides){
      g.cyl(1.56,19.963,2.674*s,3.431,.12,0x393a39,M.dark)
      for(let i=-5;i<=5;i++)g.box(1.56+i*.267,20.049,2.674*s,.123,.079,Math.sqrt(2.899-i*i*.073)*2,0x959990,metal)
      for(let i=0;i<6;i++)g.box(7.28+i*.39,19.982,2.171*s,.155,.134,3.766,0x535753,M.satin)
    }
  },0,1,undefined,'Post-42')
}

// Narrow, two-sided information board with a separate eye-level display.
// The schedule is for the fictional line on this model.
export function stop(g:Shop,h:number){
  g.kit('sbb-sign',[-860.86,h,423.09],[6.5,20,1.33],()=>{
    g.shadow(0,.12,0,4.72,3.47,.77)
    g.cyl(0,9.64,0,.556,19.28,0x626561,M.steel)
    g.cyl(0,.93,0,.86,1.85,0x454445,metal)
    g.box(0,16.83,0,6.24,5.83,.71,0x343838,metal)
    g.box(0,8.94,0,4.37,6.335,.79,0x7e7f74,metal)
    for(const s of sides)g.at([0,0,0],s>0?0:PI,()=>{
      g.sign(0,17.82,.379,5.98,3.69,'Falkental',{bg:'#f5b925',ink:'#261f16',size:66,secondary:'Bahnhof'})
      g.sign(0,15.08,.378,5.98,1.76,'42  Oberalp',{bg:'#f7f4e6',ink:'#1b2123',size:52})
      g.sign(0,8.94,.419,4.061,5.996,'Oberalp-42',{size:151,bg:'#efecdf',art:(c,W,H)=>{
        c.scale(W/111,H/166)
        c.fillStyle='#f3b825';c.fillRect(0,0,111,23)
        c.fillStyle='#12263a';c.font='bold 15px Arial';c.fillText('42  Oberalp',8,17)
        c.font='bold 8px Arial';c.fillText('FALKENTAL  via  Dorf',7,35)
        c.fillRect(6,41,99,1)
        for(let i=0;i<10;i++){
          c.fillStyle=i%2?'#f6f3e7':'#d6dce3';c.fillRect(6,43+i*11,99,11)
          c.fillStyle='#192c3c';c.fillRect(6,43+i*11,17,11)
          c.font='bold 8px Arial';c.fillStyle='#ffffff';c.fillText(String(i+8).padStart(2,'0'),10,52+i*11)
          c.fillStyle='#212627';c.fillText(i===9?'12   42':'12   27   42   57',29,52+i*11)
        }
        c.fillStyle='#b43823';c.fillRect(6,158,99,2)
      }})
    })
    g.box(-12.1,.061,0,8.181,.142,7.89,0xe8dec2,M.tactile)
  },0,1,['郵政巴士 42 路・鷹谷站','Route 42 at Falkental station'],'Bahnhof-42').materials=scraps.sign(6.24,5.83+6.335)
}

// The short bonnet, roof-edge glazing and open basket distinguish LC3103
// from the city bus. Longitudinal axis +X, kerb +Z, basis 8.63 × 2.42 m.
const alloy=0xb4b0a6,ochre=0xf0a623
function luggage(g:Shop){
  // Straps turn over the top, front and back of the individual cases.
  for(const x of [-19.66,-12.29,-5.03]){
    g.box(x,18.175,0,.57,.42,11.39,tin,metal)
    for(const s of sides)g.box(x,17.55,s*5.02,.4,1.41,.32,tin,metal)
  }
  for(let i=0;i<9;i++)g.box(-12.37,18.53,(i-4)*1.26,15.47,.19,.839,0x97704c,M.wood)
  for(const s of sides){
    for(const t of sides)g.box(-12.37+7.736*t,19.674,s*5.35,.24,2.51,.26,tin,M.steel)
    for(const x of [-15.78,-9.39])g.box(x,19.674,s*5.35,.214,2.51,.25,tin,M.steel)
    for(const y of [18.61,19.67,20.82]){
      g.box(-12.37,y,5.35*s,15.57,.177,.162,tin,M.steel)
      g.box(-12.37+7.736*s,y,0,.176,.18,10.815,tin,M.steel)
    }
  }
  for(const [x,z,w,h,d,c,rot] of [[-16.37,-2.52,6.8,1.9,3.89,0x443126,.07],[-15.82,1.86,5.5,1.75,4.07,0x8b4a33,-.07],
    [-9.7,1.99,5.01,1.694,4.04,0x3a5144,.072],[-8.96,-2.33,6.24,1.871,3.74,0x975937,.01]]){
    g.at([x,18.607,z],rot,()=>{
      const ring=(y:number,k:number):Ring=>[y,0,w-k,d-k,.37]
      loft(g,ring(0,.244),ring(.221,0),c,M.satin)
      loft(g,ring(.221,0),ring(h-.15,0),c,M.satin)
      loft(g,ring(h-.15,0),ring(h,.2),c,M.satin,true)
      for(const t of sides){
        g.box(w*.32*t,h+.039,0,.296,.088,d-.037,0xc29b61,M.wood)
        for(const u of sides)g.box(w*.32*t,h/2,u*d/2,.292,h,.148,0xbd9255,M.wood)
      }
      g.box(0,h*.53,d/2+.114,1.38,.29,.332,0x473627,M.dark)
    })
  }
  for(const x of [-16.35,-9.63])g.tube([x,20.82,5.35],[x,20.82,-5.35],.19,0x433428,M.satin)
}
function saloonWindows(g:Shop,s:number){
  g.at([0,0,7.51*s],s>0?0:PI,()=>{
    const line=(x:number,y:number,w:number,h:number,c:number,m:number=M.steel,z=.12)=>
      g.box(x*s,y,z,w,h,.158,c,m)
    for(const x of [-23.09,-18.62,-10.61,-2.46,5.78,13.39,18.549]){
      line(x,11.96,.52,5.42,0x564d41,metal)
      line(x,11.96,.306,5.42,alloy,M.steel,.201)
    }
    line(-2.44,9.471,42.914,.223,0x43372c)
    line(-2.44,9.637,42.914,.238,alloy,metal,.26)
    line(-2.44,14.229,42.68,.302,alloy)
    line(-2.44,14.49,42.68,.216,0x555553,metal)
    line(-4.42,12.167,36.668,.254,alloy)
    for(let i=0;i<3;i++){
      // Three transom windows curve into the roof above the main panes.
      const x=-14.61+i*8.17
      g.at([s*x,15.763,-.628],[-.61,0,0],()=>{
        g.box(0,0,0,7.903,2.177,.509,0x37332e,metal)
        g.box(0,0,.269,7.63,1.86,.192,0x48616b,M.polished)
        g.box(0,0,.373,7.65,.152,.147,alloy,M.steel)
      })
    }
    for(const x of [-22.501,-9.44,13.39,18.61])line(x,5.94,.107,6.77,0xbd7d2c,M.satin)
    for(const x of [14.27,-21.3,-8.54])line(x,8,1.211,.24,0xaaa99d)
    line(-23.01,2.96,7.035,.226,alloy)
    line(1.48,2.96,24.58,.226,alloy)
    for(let k=0;k<2;k++)line(-3.68,3.63+1.67*k,7.875,.086,0xb57522,M.satin)
    for(const x of [-7.58,.25])line(x,4.395,.108,1.78,0xb57522,M.satin)
    g.box(5.83*s,6.57,.204,2.33,3.721,.145,0x484437,metal)
    g.box(5.83*s,7.168,.302,2.25,2.432,.108,0xb42515,trim)
    for(const t of sides)g.box(5.83*s,7.168,.38,t>0?1.724:.546,t>0?.545:1.701,.065,0xeee9d5,M.paint)
    g.sign(5.83*s,5.35,.287,2.12,.921,'PTT',{size:34,bg:'#25322f',ink:'#e6c985'})
    // The slats cover the side of the engine bonnet.
    for(let i=0;i<5;i++){
      g.box(23.367*s,5.408+i*.673,-4.481,3.59,.241,.211,0xae7028,metal)
      g.box(23.367*s,5.499+i*.673,-4.41,3.68,.223,.18,0xe4ac3d,body)
    }
  })
}

function mudguard(g:Shop,x:number,y:number,s:number){
  // Extruded rolled lip. The bullnose at the front grows wider as
  // it merges into the running board under the two headlamps.
  const profile=[[3.145,6.64],[3.145,7.984],[3.311,8.117],[3.663,8.079],[3.83,7.85],[3.84,6.81]]
  const at=(i:number,j:number):V3=>{
    const a=i*PI/26,u=Math.cos(a),v=Math.sin(a),[r,z]=profile[j]
    const nose=x>0&&i<=13
    return [x+r*u+(nose?4.902*u**3:0),y+r*v,z*s-(nose?u*u*s*(j===0||j===5?4.36:1.51):0)]
  }
  const normal=(i:number,j:number):V3=>{
    const a=i*PI/26,b=[-PI,-2.33,-1.46,-.99,-.26,0][j]
    return [Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),-s*Math.sin(b)]
  }
  for(let i=0;i<26;i++){
    for(let j=0;j<5;j++){
      const ids=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]]
      if(s>0)ids.reverse()
      g.face(ids.map(([k,h])=>at(k,h)),j===2?0x595957:0x282929,j===2?metal:trim,undefined,
        ids.map(([k,h])=>normal(k,h)))
    }
  }
  for(const k of [0,26])g.face(profile.map((_,j)=>at(k,j)),0x282929,trim)
}

export function oldtimer(g:Shop,y:number){
  g.kit('LC3103',[-804.44,y,112],[54,21,15.27],()=>{
    g.shadow(0,.093,0,64.81,22.68,.93)
    const low:Ring=[2.186,-3.47,46.85,14.73,3.223],belt:Ring=[9.441,-3.512,46.97,15.126,3.069]
    const rim:Ring=[14.523,-4.37,45.114,15.077,2.986]
    g.box(0,2.34,0,51.546,1.744,11.196,black,M.dark)
    loft(g,low,belt,ochre,body,true)
    loft(g,belt,rim,clear,M.windshield)
    loft(g,rim,[16.31,-4.488,44.171,13.914,3.061],alloy,body)
    loft(g,[16.31,-4.488,44.171,13.914,3.061],[17.314,-4.472,43.396,11.748,2.844],alloy,body)
    loft(g,[17.314,-4.472,43.396,11.748,2.844],[17.71,-4.39,41.851,9.544,2.91],alloy,body,true)
    g.box(-4.41,14.88,0,43.173,.673,13.61,0xd3c9ad,M.seat)
    // Sculpted cab corners remain solid above the bonnet.
    g.box(19.23,11.889,0,.51,5.39,.291,tin,M.steel,[0,0,.34])
    for(const s of sides){
      for(const [x,r] of [[-14.773,2.81],[17.728,2.814]]){
        wheels(g,x,s,r,14.48,true)
        mudguard(g,x,r,s)
        g.oval(x,r,7.961*s,2.44,2.44,.524,0xb7b09b,M.steel)
        g.cyl(x,r,8.201*s,1.32,.184,0x8b8c81,M.zinc,[PI/2,0,0])
      }
      g.box(16.497,11.91,6.211*s,.546,5.46,2.338,alloy,M.steel,[0,-s*.48,.321])
      g.beam([20.2,9.34,5.17*s],[18.547,14.51,4.796*s],.56,tin,M.steel)
      g.tube([20.024,9.851,4.13*s],[19.473,11.924,1.03*s],.143,black,trim)
      g.tube([19.913,10.64,2.257*s],[18.963,13.183,.3*s],.197,black,trim)
      g.cyl(18.323,14.133,5.049*s,.735,.454,tin,metal,[0,0,PI/2])
      g.oval(18.587,14.133,5.049*s,.356,.583,.594,0xe4973e,M.lampLens)
      g.tube([18.04,11.522,6.892*s],[19.35,12.99,8.34*s],.179,black,M.steel)
      g.box(19.41,12.741,8.394*s,.51,1.879,1.249,black,M.steel)
      g.box(19.122,12.741,8.394*s,.138,1.76,1.164,alloy,M.polished)
      for(const x of [-22.13,-17.33,-12.45,-7.61,-2.67,2.17,7.133,12.731]){
        g.box(x,9.756,s*4.799,3.55,.41,4.237,0x915834,M.seat)
        g.box(x-1.711,10.927,s*4.799,.652,2.78,4.213,0x763c29,M.satin,[0,0,.19])
        g.box(x-1.933,12.442,s*4.799,.716,.63,4.027,0xb8a778,M.upholstery)
      }
      saloonWindows(g,s)
      g.box(-26.96,11.979,s*3.343,.327,5.384,.421,tin,metal)
      g.box(-26.984,6.183,s*4.01,.22,1.42,.771,red,M.lampLens)
      g.box(-26.922,8.917,0,.3,.477,9.34,alloy,M.steel)
      g.cyl(24.61,5.019,s*4.833,1.764,2.69,black,trim,[0,0,PI/2])
      g.cyl(25.93,5.019,s*4.833,1.863,.574,alloy,M.steel,[0,0,PI/2])
      g.cyl(26.26,5.019,s*4.833,1.46,.228,0xe6d8b1,M.lampLens,[0,0,PI/2])
      g.box(26.423*s,2.689,0,1.393,1.353,s>0?13.83:11.63,0x232321,trim)
      g.box(27.143*s,2.937,0,.25,.313,s>0?13.63:11.433,tin,M.steel)
      plate(g,27.31*s,2.585,s,'19-55')
    }
    loft(g,[2.65,22.492,8.76,6.39,.79],[8.559,22.367,8.567,6.13,.92],ochre,body)
    loft(g,[8.559,22.367,8.567,6.13,.92],[9.26,22.296,8.52,5.834,1.03],alloy,body)
    loft(g,[9.26,22.296,8.52,5.834,1.03],[9.623,22.188,8.433,5.046,1.07],alloy,body)
    loft(g,[9.623,22.188,8.433,5.046,1.07],[9.715,22.122,8.426,4.217,1.13],alloy,body,true)
    g.box(26.72,6.359,0,.501,6.31,5.471,alloy,M.steel,[0,0,.09])
    g.box(26.962,6.357,0,.191,5.89,4.811,black,M.dark,[0,0,.09])
    for(let k=-5;k<=5;k++)g.box(27.119,6.359,k*.421,.132,5.77,.175,0x8b8c81,M.steel,[0,0,.09])
    badge(g,27.534,6.698,1.201)
    g.cyl(25.708,9.731,0,.371,.652,tin,M.steel)
    badge(g,25.77,10.466,.461)
    // Luggage ladder fixed to the nearside of the rear panel.
    for(const z of [-1.29,1.29]){
      g.cyl(-27.837,10.31,z,.186,14.9,tin,M.steel)
      for(const h of [3.94,8.926,14.917])g.tube([-27.83,h,z],[-26.87,h,z],.178,tin,metal)
      g.tube([-27.837,17.76,z],[-26.42,18.46,z],.19,tin,M.steel)
      g.tube([-26.42,18.46,z],[-24.43,17.92,z],.19,tin,M.steel)
    }
    for(let j=0;j<9;j++)g.tube([-27.826,3.93+j*1.69,-1.29],[-27.826,3.93+j*1.69,1.29],.176,tin,metal)
    luggage(g)
  },PI/2,1,undefined,'Dorfpost')
}
