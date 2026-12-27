import {PI,type V3} from '../../core/geometry.ts'
import {M,Shop,tint,type Label} from '../../render/workshop.ts'
import {signs as sides,seal,brass,faceOn} from '../01/machine.ts'

const anthracite=0x332e2a,crema=0xf6f2df,nut=0xb58253,ash=0xc39b72,silver=0xb8b4ab
const panels=[0xa48164,0x828178,0x69817b,0x665144,0x948377,0x585654,0x687680,0xb4a181]
const blue=[0x1d3251,0x182b46,0x20344c,0x243048]

// Direction d is the local direction of a seated passenger. The outer
// leather and the inset use the same foam pattern, with the wool inset
// projecting just proud of the piping around the perimeter.
export function armchair(g:Shop,x:number,z:number,d:number,j:number,panorama:boolean,first:boolean,vintage:boolean){
  const ink=panorama?anthracite:vintage?0x412720:0x292f37
  const fabric=panorama?panels[(j*3+(z<0?2:z>4?4:0))%panels.length]:
    vintage?(first?0x904333:0x59755f):first?0x642736:blue[j%4]
  const textile=panorama?M.tweed:vintage||first?M.cord:M.check
  g.at([x,0,z],d>0?0:PI,()=>{
    g.shape('seatPad',.05,13,0,3.79,.92,2.88,ink,M.upholstery)
    g.shape('seatPad',.19,13.27,0,3.24,.548,2.47,tint(fabric,.89),textile)
    const lean:V3=[0,0,.113]
    g.shape('recline',-1.964,15.08,0,1.022,4.29,2.897,ink,M.upholstery,lean)
    g.shape('recline',-1.651,14.932,0,.882,3.702,2.41,fabric,textile,lean)
    g.shape('bolster',-2.134,17.466,0,1.204,1.56,2.79,ink,panorama?M.headcloth:M.upholstery)
    if(panorama){
      for(const t of sides)g.tube([-1.37,13.41,t*1.178],[-1.702,16.636,t*1.156],.038,0x937968,M.seat)
    }else if(first||vintage){
      g.shape('bolster',-2.138,17.489,0,1.243,1.582,2.071,vintage?0xe3d5b7:0xd2c7c0,M.upholstery)
    }
    // A folded tray and the retaining clip on the rear shell.
    g.box(-2.487,15.077,0,.165,2.014,2.38,0x474744,M.satin,lean)
    g.box(-2.572,15.077,0,.086,1.851,2.203,panorama||vintage?nut:0xc3c1b7,panorama||vintage?M.coachWood:M.seat,lean)
    g.box(-2.769,16.108,0,.12,.319,.496,silver,M.steel)
    for(const s of sides)g.box(-2.509,14.06,s*1.019,.182,.178,.341,silver,M.steel)
    if((first&&z<0)||Math.abs(z)<4){
      const inward=-Math.sign(z)*d
      const handle=vintage?brass:0xdedbd3
      for(const end of [-1,1])g.box(-1.942,16.51+end*.547,inward*1.579,.163,.149,.51,handle,M.seat)
      g.cyl(-1.942,16.51,inward*1.807,.159,1.223,handle,M.seat)
    }
  })
}

export function armrest(g:Shop,x:number,s:number,z:number,d:number){
  g.box(x-.69*d,13.644,z,1.136,1.51,.26,0x494846,M.satin)
  g.box(x-.46*d,14.31,z,3.16,.21,.323,0x3f4143,M.steel)
  g.shape('seatPad',x-.402*d,14.56,z,3.193,.387,.438,0x413834,M.upholstery)
  g.box(x-.78*d,13.884,z-.162*s,.99,.571,.109,0x252126,M.satin)
  for(const i of [-1,0,1])g.oval(x-.78*d+i*.251,13.90,z-.224*s,.109,.109,.037,i===0?0xe2b25a:0xa4a39e,M.satin)
}

const frieze:Label={
  art(ctx,w,h){
    ctx.fillStyle='#b8916c';ctx.fillRect(0,0,w,h)
    for(let k=0;k<21;k++){
      ctx.fillStyle=k%3?'#c49c7938':'#825f4847'
      ctx.fillRect(0,(k+.41)*h/21,w,Math.max(1,h/26))
    }
    // A line drawing of a curved bridge, printed on the wood partition.
    ctx.strokeStyle='#614236';ctx.lineWidth=h*.022
    ctx.beginPath();ctx.moveTo(0,.18*h);ctx.bezierCurveTo(.4*w,.27*h,.7*w,.38*h,w,h*.019);ctx.stroke()
    for(let j=-1;j<5;j++){
      const x=j*.221*w-.041*w
      const y=h*(.535-.38*Math.pow(x/w-.37,2))
      ctx.beginPath();ctx.moveTo(x,h);ctx.lineTo(x,y)
      ctx.bezierCurveTo(x,y-.242*h,x+.161*w,y-.242*h,x+.161*w,y);ctx.lineTo(x+.161*w,h);ctx.stroke()
    }
    ctx.beginPath();ctx.moveTo(0,h*.61);ctx.quadraticCurveTo(w*.4,h*1.31,w,h*.45);ctx.stroke()
  }
}
const sign:Label={bg:'#b99672',ink:'#483327',size:43,font:'Arial',weight:600}

function vestibule(g:Shop){
  // Plane x = 0 is the door jamb. All fittings point into the saloon.
  g.box(0,15.917,0,.306,11.88,16.24,ash,M.coachWood)
  g.box(-.04,22.684,0,.361,2.42,7.99,crema,M.plaster)
  g.box(.091,21.579,0,.207,1.393,13.395,nut,M.coachWood)
  g.sign(.204,21.58,0,8.064,.799,'G L A C I E R   ·   E X P R E S S',sign,faceOn)
  g.box(.181,15.348,0,.073,10.74,5.473,silver,M.steel)
  g.box(.274,15.271,0,.149,10.354,5.144,seal,M.satin)
  g.box(.358,15.325,0,.046,10.012,4.822,0x594538,M.coachWood)
  g.box(.389,16.676,0,.044,6.618,4.584,0x786557,M.lampLens)
  g.box(.411,12.056,0,.056,4.111,4.58,0xcab198,M.seat)
  g.sign(.421,17.57,0,4.303,.512,'AUSGANG ↑',{bg:'#6b6353',ink:'#fcfae9',size:36},faceOn,1)
  for(const s of sides){
    g.box(.196,15.353,s*2.87,.237,10.76,.283,0x865f44,M.coachWood)
    g.box(.266,20.832,s*5.514,.158,.147,4.789,0xfff1ce,M.glow)
    g.box(.27,18.035,s*5.493,.214,3.38,4.679,s<0?0x232427:nut,M.satin)
    if(s<0)g.sign(.389,18.041,s*5.48,4.365,3.067,'GLACIER',{bg:'#e8e6da',ink:'#524535',secondary:'EXPRESS',font:'Georgia',size:58},faceOn,1)
    else g.sign(.389,18.041,s*5.48,4.611,3.302,'Kronenbrücke',frieze,faceOn)
    g.cyl(.419,14.456,s*3.148,.168,3.296,silver,M.steel)
    g.box(.422,14.674,s*3.573,.249,1.055,.42,0x292d28,M.seat)
    g.oval(.579,14.66,s*3.573,.079,.268,.268,0xd7d6a6,M.glow)
  }
}

export function saloonTrim(g:Shop,a:number,b:number,rows:number[],first:boolean){
  // The end blocks of the outer shell begin at ±45.045 mm. Keep the
  // finished face visible from the gangway on both sides of the coach.
  for(const s of sides){
    g.at([44.933*s,0,0],s>0?PI:0,()=>vestibule(g))
    g.box(0,21.033,s*7.934,b-a,.954,.563,crema,M.plaster)
    g.box(0,21.047,s*7.634,b-a,.584,.069,ash,M.coachWood)
    g.box(0,20.656,s*7.66,b-a,.084,.092,silver,M.steel)
    g.box(0,23.961,s*3.698,b-a,.381,.408,crema,M.plaster)
    for(let i=0;i<rows.length;i+=2){
      const x=(rows[i]+rows[i+1])*.5
      const idx=(i+2)*10+(s>0?1:6)
      g.sign(x,21.037,s*7.582,1.771,.433,idx+' | '+(idx+1),
        {bg:'#ece8d3',ink:'#2c2c29',font:'Arial',size:31},s>0?PI:0)
      const reach=(rows[i+1]-rows[i])*(first?.78:.731)
      for(const d of sides){
        for(let k=1;k<5;k++){
          const u=x+d*(1.168+(reach-1.168)*k/4)
          for(const sign of sides)g.box(u,21.048,s*7.587,.286,.067,.026,0x765036,M.coachWood,[0,0,sign*.75])
          g.box(u,21.048,s*7.583,.053,.337,.037,0x765036,M.coachWood)
        }
      }
      if(i===0)continue
      const u=(rows[i-1]+rows[i])*.5
      g.box(u,17.084,s*7.949,.93,7.39,.197,crema,M.plaster)
      g.beam([u,21.05,7.99*s],[u,24.06,3.69*s],.566,crema,M.plaster,.749)
      for(const t of sides)g.box(u+t*.48,17.134,s*7.987,.072,7.153,.078,seal,M.satin)
    }
  }
  g.box(0,24.058,0,b-a,.174,2.078,nut,M.coachWood)
  for(let j=-4;j<=4;j++)g.box(0,23.949,j*.224,b-a,.046,.056,0x664836,M.coachWood)
  for(let j=-5;j<=5;j++){
    for(const s of sides){
      const x=j*7.75
      g.cyl(x+1.194*s,23.903,0,.474,.107,0xf4deaf,M.glow)
      g.box(x,24.013,s*1.168,7.72,.095,.057,0x544537,M.satin)
      g.cyl(x,23.943,2.902*s,.42,.123,silver,M.steel)
      g.cyl(x,23.849,2.902*s,.266,.098,0xfff0c4,M.glow)
      for(let k=0;k<5;k++)g.box(x+(k-2)*1.471,23.985,s*1.791,.795,.071,.373,0xa6997a,M.seat)
    }
  }
}

function goblet(g:Shop,s:number){
  // Short, level foot, canted crystal. The transparent wall and the dark
  // resin insert have separate rims, leaving air in the top of the bowl.
  g.shape('turning',0,.018,0,.566,.036,.566,0xe1edeb,M.crystal)
  g.cyl(0,.054,0,.197,.088,0xe4e1db,M.crystal)
  g.at([0,.056,0],[0,0,s*.139],()=>{
    g.shape('goblet',0,.47,0,.63,.94,.63,0xdeeef3,M.crystal)
    g.oval(0,.356,0,.494,.327,.494,0x671f2d,M.lampLens)
    g.shape('turning',0,.446,0,.517,.134,.517,0x4b0c19,M.lampLens)
    g.shape('turning',0,.528,0,.558,.124,.558,0x721b24,M.lacquer,[0,0,-s*.139])
    const lip=(i:number):V3=>[.299*Math.sin(i*PI/9),.937,.299*Math.cos(i*PI/9)]
    for(let j=0;j<18;j++)g.tube(lip(j),lip(j+1),.013,0xd0ccc2,M.steel)
  })
}

function stem(g:Shop,red:boolean){
  g.cyl(0,.37,0,.631,.74,0xe2d9c6,M.seat)
  g.cyl(0,.715,0,.67,.092,0xeee8db,M.satin)
  g.cyl(0,.767,0,.57,.017,0x443627,M.seat)
  for(const k of [-1,1]){
    const p:V3=[k*.193,k===1?1.653:1.431,k*.116]
    g.tube([0,.756,0],p,.052,0x515e35,M.seat)
    g.oval(.276*k,1.08,k*.102,.44,.11,.143,0x537047,M.seat,[0,0,.6*k])
    g.at(p,[.45,k*.86,-.316*k],()=>{
      g.oval(0,0,0,.221,.141,.198,0xd99438,M.seat)
      for(let i=0;i<7;i++)g.at([0,0,0],2*PI*i/7,()=>{
        g.oval(.175,.055,0,.239,.091,.153,red&&k===1?0xc44a36:crema,M.seat,[0,0,.351])
      })
    })
  }
}

// A souvenir ticket at the window. Drawn once in the lettering atlas,
// including its stub, old station stamp and a print of the snow line.
const ticket:Label={size:134,bg:'#f9edd6',art(g,w,h){
  g.fillStyle='#f5ead3';g.fillRect(0,0,w,h)
  g.fillStyle='#b9342e';g.fillRect(0,0,w,.18*h)
  g.fillStyle='#315063';g.fillRect(0,.856*h,w,.144*h)
  g.fillStyle='#fff9eb';g.font='bold '+.113*h+'px Georgia'
  g.fillText('GLACIER EXPRESS',.041*w,.131*h)
  g.fillStyle='#89a4aa'
  for(const [x,y] of [[.063,.493],[.26,.31],[.483,.383],[.596,.51]]){
    g.beginPath();g.moveTo(w*x,h*y);g.lineTo(w*(x+.223),h*.69);g.lineTo(w*(x-.21),h*.69);g.fill()
    g.fillStyle='#fff';g.beginPath();g.moveTo(w*x,h*y);g.lineTo(w*(x+.054),h*(y+.093))
    g.lineTo(w*x,h*(y+.062));g.lineTo(w*(x-.054),h*(y+.093));g.fill()
    g.fillStyle='#476778'
  }
  g.fillStyle='#263f46';g.font='bold '+.114*h+'px Arial'
  g.fillText('Zermatt   —   St. Moritz',w*.039,.807*h,w*.702)
  g.setLineDash([3,4]);g.strokeStyle='#64533c';g.lineWidth=1.3
  g.beginPath();g.moveTo(.804*w,0);g.lineTo(.804*w,h);g.stroke()
  g.fillStyle='#a53029';g.font='bold '+.17*h+'px Georgia'
  g.fillText('01',w*.848,.49*h);g.font='bold '+.089*h+'px Georgia'
  g.fillText('1314',w*.842,.693*h)
}}

export function dining(g:Shop,x:number,s:number,first:boolean,placeSetting:boolean){
  const y=14.651
  g.shape('seatPad',x,y-.172,s*5.576,3.195,.307,4.877,silver,M.satin)
  g.shape('seatPad',x,y-.059,s*5.576,3.102,.135,4.842,0xd4b28a,M.coachWood)
  g.box(x,12.372,s*7.12,.96,3.94,.68,silver,M.steel)
  g.beam([x,14.31,s*3.865],[x,11.087,s*7.109],.24,seal,M.satin,.471)
  g.at([x,y,s*7.131],0,()=>stem(g,first))
  if(!placeSetting)return
  g.at([x+.071,y+.018,s*5.907],(s>0?PI:0)-.093,()=>{
    g.box(0,0,0,1.971,.026,.993,0xe7dfc5,M.seat)
    g.sign(0,.019,0,1.973,.994,'Zermatt 1314',ticket,[-PI*.5,0,0])
  })
  if(first){
    g.at([x-.734,y,s*4.574],0,()=>goblet(g,s))
    g.at([x+.787,y,s*4.468],0,()=>goblet(g,s))
  }
}
