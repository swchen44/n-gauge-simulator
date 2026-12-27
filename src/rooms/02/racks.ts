import {PI} from '../../core/geometry.ts'
import {M,Shop,tint,type Label} from '../../render/workshop.ts'
import {signs as sides,across,faceOn,seal,brass,aluminium,black} from '../01/machine.ts'
import {railPrint} from './posters.ts'
import {centreDoor} from './abe-plan.ts'

const dark=0x34353b,ivory=0xe7dac2,red=0xc32e2d,gold=0xe4b024,walnut=0x693d21,ash=0xb78d5b
const brown=[0x60321d,0x996135,0x475345,0x844029],nylon=[0x2d5262,0x66444d,0x2d2e33,0x473342]

// All the small items belong to the car casting. The rack face stays
// above the clear height of seated passengers and the camera.
function suitcase(g:Shop,x:number,y:number,z:number,s:number,c:number,period:boolean){
  const strap=period?0x402a1f:black,catchColor=period?brass:aluminium
  g.at([x,y,z],s===1?0:PI,()=>{
    g.shape('seatPad',0,.732,0,3.939,1.312,2.23,c,M.upholstery)
    g.shape('seatPad',0,.65,0,3.981,.113,2.271,tint(c,.63),M.seat)
    for(const d of sides){
      g.box(d*1.35,.689,0,.143,1.39,2.263,strap,M.seat)
      g.box(d*1.35,.641,-1.16,.204,.291,.083,catchColor,M.steel)
      g.box(d*.456,.596,-1.163,.144,.16,.199,strap,M.seat)
      for(const j of sides)g.box(d*1.839,.746,j*1.021,.19,1.118,.189,strap,M.seat)
    }
    g.tube([-.473,.599,-1.251],[.473,.599,-1.251],.153,strap,M.seat)
    if(period)g.sign(.854,.968,-1.157,.524,.302,'CH',{bg:'#dbb287',ink:'#6a3917',size:31,border:'#863b27'},PI)
    else for(let k=-3;k<=3;k++)g.box(k*.352,1.397,0,.084,.04,1.755,tint(c,1.24),M.seat)
  })
}

function rack(g:Shop,s:number,z:number,a:number,b:number,period:boolean,seed:number){
  const w=b-a,mid=(a+b)/2,y=19.659,edge=z-4.255,c=period?brass:aluminium
  g.tube([a,y,s*edge],[b,y,s*edge],.203,c,M.steel)
  g.box(mid,y-.17,s*(edge+.084),w,.164,.201,period?walnut:dark,M.satin)
  g.box(mid,y,s*(z-1.191),w,.26,.176,c,M.steel)
  if(period){
    for(let j=1;j<6;j++){
      const zz=s*(edge+j*.504)
      g.tube([a,y,zz],[b,y,zz],.082,0x9f773d,M.steel)
    }
    const slats=Math.floor(w/.672)
    for(let k=1;k<slats;k++)g.box(a+w*k/slats,y-.055,s*(edge+1.535),.055,.048,3.02,0x684a30,M.coachWood)
  }else{
    g.box(mid,y,s*(edge+1.537),w,.092,3.008,0xc3cfcc,M.transparent)
    g.tube([a,y-.11,s*(edge+.414)],[b,y-.11,s*(edge+.414)],.068,0xfff6d9,M.glow)
  }
  const hangers=Math.ceil(w/13.7)
  for(let k=0;k<=hangers;k++){
    const x=a+w*k/hangers
    g.box(x,y,s*(edge+1.58),.152,.247,3.146,c,M.steel)
    g.beam([x,y,s*edge],[x,21.47,s*(edge-.887)],.106,c,M.steel,.177)
    g.box(x,y,s*edge,.274,.332,.301,c,M.satin)
  }
  if(w<17)return
  for(let k=0;k<(w>44?2:1);k++){
    const i=(seed+k*3+(s>0?3:0))%4
    const x=a+(k===0?.142+i*.076:.77+(3-i)*.038)*w
    suitcase(g,x,y+.062,(edge+1.604)*s,s,(period?brown:nylon)[i],period)
  }
}

function print(g:Shop,x:number,y:number,z:number,p:number){
  g.box(x,y,z,.19,4.678,3.524,0x532f18,M.coachWood)
  g.box(x+.1,y,z,.054,4.451,3.37,0xe3cf9e,M.seat)
  g.sign(x+.138,y,z,3.136,4.179,'Travel · '+p,{size:119,art:(c,w,h)=>railPrint(c,w,h,p)},faceOn,1)
}

function antiqueDoor(g:Shop,z:number,plate:number){
  g.box(0,15.63,0,.39,11.87,z*2-1.55,ash,M.coachWood)
  g.box(.201,15.576,0,.164,11.192,6.656,walnut,M.coachWood)
  g.box(.283,15.532,0,.108,11.058,6.161,0x97633b,M.coachWood)
  g.box(.321,17.074,0,.174,5.714,5.522,0x41281c,M.coachWood)
  g.box(.384,17.074,0,.123,5.414,5.29,0x344347,M.lampLens)
  for(const y of [16.572,17.426]){
    g.box(.447,y,0,.019,.033,5.247,0xafad92,M.seat)
    g.box(.447,y+(y<17?-.081:.081),0,.019,.017,5.247,0xafad92,M.seat)
  }
  g.sign(.45,16.998,0,3.128,.768,plate===2?'BERNINA':'RhB',
    {bg:'#354247',ink:'#c0bca1',font:'Georgia',size:55},faceOn,1)
  g.sign(.38,20.402,0,3.84,.593,'AUSGANG',{ink:'#f1dcb6',bg:'#194437',border:'#cbab5c',font:'Georgia',size:41},faceOn,1)
  for(const s of sides){
    g.box(.38,12.139,s*1.41,.14,3.299,2.424,0x653616,M.coachWood)
    g.box(.43,12.139,s*1.41,.133,3.041,2.207,0x814b23,M.coachWood)
    g.box(.263,12.05,s*5.269,.16,4.106,3.909,walnut,M.coachWood)
    for(let j=-2;j<=2;j++)g.box(.358,12.05,s*5.269+j*.692,.125,3.411,.641,0x885225,M.coachWood)
    g.box(.328,14.221,s*5.282,.277,.23,4.059,walnut,M.coachWood)
    g.box(.313,20.2,s*3.442,.32,2.17,.349,walnut,M.coachWood)
    print(g,.289,17.328,s*5.322,s>0?plate:3)
    for(const y of [11.879,18.571])g.cyl(.385,y,s*3.159,.133,.673,brass,M.steel)
  }
  g.box(.424,14.149,2.784,.211,1.373,.391,brass,M.steel)
  g.tube([.49,14.294,2.786],[.734,14.294,2.786],.181,brass,M.steel)
  g.tube([.734,14.294,2.786],[.734,14.294,1.932],.154,brass,M.steel)
}

export function woodLining(g:Shop,z:number,a:number,b:number,rows:number[],seed:number,bb:boolean){
  const mid=(b+a)/2,w=b-a
  g.box(mid,21.36,0,w,.241,2.201,0xd8bb96,M.coachWood)
  for(let k=0;k<5;k++){
    const x=mid+w*(k-2)/5
    g.shape('turning',x,21.271,0,1.878,.282,1.878,0x66391d,M.coachWood)
    g.shape('turning',x,21.081,0,1.567,.198,1.567,brass,M.steel)
    g.oval(x,20.933,0,1.324,.742,1.324,0xffdc9c,M.glow)
    g.cyl(x,20.587,0,.29,.204,brass,M.steel)
    for(const s of sides)g.box(x,21.394,s*4.192,.192,.134,6.502,ash,M.coachWood)
  }
  for(const s of sides){
    g.at([s>0?b:a,0,0],s>0?PI:0,()=>antiqueDoor(g,z,bb?2:0))
    rack(g,s,z,a+.681,b-.681,true,seed)
    g.box(mid,21.264,s*2.157,w,.364,.38,walnut,M.coachWood)
    for(const j of [3.471,5.193,6.351])g.box(mid,21.355,s*j,w,.187,.128,tint(ash,.87),M.coachWood)
    g.box(mid,20.664,s*(z-.961),w,1.439,.261,walnut,M.coachWood)
    g.box(mid,20.196,s*(z-1.113),w,.118,.257,ash,M.coachWood)
    g.box(mid,13.438,s*(z-1.111),w,.198,.307,brass,M.steel)
    for(const [j,x] of rows.entries()){
      const xx=j?(x+rows[j-1])*.5:x-5.57
      if(j>0){
        g.box(xx,16.842,s*(z-.96),1.569,6.619,.418,walnut,M.coachWood)
        g.box(xx,16.842,s*(z-1.186),1.242,6.349,.119,0xa86b3f,M.coachWood)
        for(const v of sides)g.box(xx+v*.651,16.842,s*(z-1.219),.092,6.349,.069,0xd09969,M.coachWood)
        g.box(xx,18.311,s*(z-1.268),.446,.758,.079,brass,M.steel)
        g.tube([xx,18.22,s*(z-1.28)],[xx,18.47,s*(z-1.813)],.113,brass,M.steel)
        g.oval(xx,18.47,s*(z-1.813),.201,.201,.201,brass,M.steel)
      }
      if(!bb)g.box(x,18.707,s*(z-.623),9.84,.16,.491,ash,M.coachWood)
      g.box(x,13.721,s*(z-.951),1.664,.221,.498,brass,M.steel)
      g.tube([x-.582,13.932,s*(z-1.093)],[x+.582,13.932,s*(z-1.093)],.118,brass,M.steel)
      for(const d of sides)g.cyl(x+d*.542,13.832,s*(z-1.093),.134,.211,brass,M.steel)
    }
  }
}

// An interior destination display, not an extra stop in the dispatcher.
const monitor:Label={size:118,bg:'#e0e2de',art(c,w,h){
  c.scale(w/280,h/157);c.textBaseline='alphabetic'
  c.fillStyle='#32393d';c.fillRect(0,0,280,37)
  c.fillStyle='#bd3532';c.fillRect(0,0,96,37)
  c.fillStyle='#f9f2e4';c.font='bold 19px Arial'
  c.fillText('Regio',14,24);c.fillText('RhB',225,24)
  c.strokeStyle='#bc2422';c.lineWidth=3.5;c.beginPath();c.moveTo(24,52);c.lineTo(24,150);c.stroke()
  for(const y of [71,105,139]){
    c.fillStyle='#f9f2e4';c.beginPath();c.arc(24,y,6,0,Math.PI*2);c.fill();c.stroke()
  }
  c.fillStyle='#253139';c.font='bold 25px Arial';c.fillText('Falkental',42,79)
  c.fillStyle='#5b6063';c.font='17px Arial';c.fillText('Allegra 3506',42,112)
  c.fillText('Anna von Planta',42,145)
  c.fillStyle='#b9c2c1';c.fillRect(189,42,1,111)
  c.fillStyle='#475965';c.font='bold 51px Arial';c.fillText('2',219,93)
  c.font='bold 16px Arial';c.fillText('Klasse',211,119)
}}

function commuterDoor(g:Shop,z:number,first:boolean){
  if(first){
    // The centre glass leaf and the fixed side panels share a broad view
    // of the front. Leave the first-class aisle sightline unobstructed.
    g.box(.08,11.157,0,.394,2.396,z*2-1.418,0xc1beb4,M.plaster)
    g.box(.014,16.49,0,.083,8.723,z*2-1.729,0x36454c,M.windshield)
    g.box(.092,21.12,0,.492,.872,z*2-1.472,ivory,M.plaster)
    for(const s of sides){
      for(const q of [3.301,z-1.294]){
        g.box(.066,16.508,s*q,.366,8.772,.232,aluminium,M.steel)
        g.box(.212,16.508,s*q,.119,8.772,.104,seal,M.satin)
      }
      g.box(.147,16.43,s*5.585,.051,.147,4.135,0xcecdcc,M.satin)
      g.box(.112,11.259,s*3.303,.239,2.209,.212,aluminium,M.steel)
      g.box(.107,12.421,s*4.046,.344,.199,7.987,aluminium,M.steel)
    }
    for(const h of [13.475,15.516])g.tube([.047,h,2.729],[.653,h,2.729],.156,aluminium,M.steel)
    g.cyl(.641,14.502,2.729,.203,2.354,aluminium,M.steel)
    g.sign(.345,21.043,0,3.672,.523,'3506   •   1.',{ink:'#fbf3e0',bg:'#483a37',size:38},faceOn,1)
    return
  }
  g.box(0,15.666,0,.41,11.828,z*2-1.48,0xc5c3bb,M.plaster)
  g.box(.226,15.668,0,.163,11.39,6.445,aluminium,M.satin)
  g.box(.357,15.664,0,.161,10.977,5.831,0x445054,M.lampLens)
  g.box(.462,15.762,0,.093,11.028,.24,0xc4c1b9,M.seat)
  g.box(.469,16.656,0,.072,.221,5.897,red,M.seat)
  for(const s of sides){
    for(let k=0;k<8;k++){
      const w=2.672-(k%2?.563:0)
      g.box(.473,16.092-k*.456,s*1.475,.03,.153,w,0x898d8b,M.satin)
    }
    g.box(.38,15.662,s*2.987,.231,11.122,.207,aluminium,M.steel)
    g.box(.56,14.774,s*.233,.103,1.619,.23,seal,M.seat)
    g.oval(.634,14.635,s*.233,.089,.179,.173,0xf4d881,M.glow)
    const q=5.43*s
    g.box(.287,17.948,q,.203,3.112,4.496,0x252b2f,M.satin)
    if(s>0){
      g.sign(.398,17.952,q,4.227,2.587,'3506 2',monitor,faceOn,1)
    }else{
      g.sign(.399,17.946,q,4.158,2.826,'2',{ink:'#f5f6e6',bg:'#384656',size:58,secondary:'AUSGANG   ↑    WC'},faceOn,1)
    }
    g.box(.266,13.022,q,.17,5.252,4.016,0xbcbcb4,M.satin)
    for(let j=0;j<4;j++)g.box(.361,11.146+j*.192,q,.038,.097,3.49,0x6a6e6e,M.seat)
  }
  g.box(.341,21.187,0,.418,.36,12.324,0xece3d1,M.seat)
}

export function unitLining(g:Shop,z:number,a:number,b:number,car:number,dir:number){
  const centre=car===1,door=centre?centreDoor:0
  for(const s of sides){
    g.at([s>0?b:a,0,0],s>0?PI:0,()=>commuterDoor(g,z,!centre&&s===dir))
    for(const [l,r] of [[a+.688,centre?-23.374:-9.267],[centre?23.425:9.267,b-.688]])rack(g,s,z,l,r,false,car+Number(l>0))
    g.box((a+b)*.5,20.692,s*(z-1.016),b-a,.421,.231,0xc0c0b9,M.satin)
    g.box((a+b)*.5,21.138,s*6.263,b-a,.748,3.292,ivory,M.plaster,[s*.12,0,0])
    g.box((a+b)*.5,21.261,s*2.668,b-a,.349,.24,0xc9c3b9,M.satin)
    g.box((a+b)*.5,21.217,s*2.982,b-a,.383,.456,0xfff9e8,M.glow)
    g.box((a+b)*.5,21.189,s*3.416,b-a,.311,.31,0xb3b7b4,M.steel)
    const at=s*(z-1.164),facing=s>0?PI:0
    for(const t of sides){
      const first=!centre&&t===dir
      const x=door+t*(centre?6.816:6.554)
      g.box(x,15.437,at,centre?3.016:5.124,10.967,.383,0xcac8c2,M.plaster)
      g.sign(x,18.528,s*(z-1.364),1.818,2.236,first?'1':'2',{bg:first?'#652c31':'#374458',ink:'#fbf9ed',font:'Arial',size:49},facing,1)
      // Handrail and illuminated door release at the sliding door jamb.
      const post=door+t*(centre?5.486:4.114)
      g.cyl(post,15.721,s*(z-2.034),.197,11.358,gold,M.satin)
      for(const h of [10.267,20.088])g.tube([post,h,s*(z-1.164)],[post,h,s*(z-2.114)],.327,seal,M.steel)
      const control=x-t*.31
      g.box(control,15.759,s*(z-1.344),.931,1.712,.156,seal,M.satin)
      g.cyl(control,15.846,s*(z-1.419),.754,.083,gold,M.satin,across)
      g.cyl(control,15.846,s*(z-1.481),.502,.097,0x9caf56,M.glow,across)
    }
    if(!centre){
      const e=dir>0?b:-a
      g.box((34.548+e)*.5*dir,16.991,s*(z-1.026),e-34.548,7.694,.145,0xbab6ac,M.plaster)
      g.sign(36.91*dir,16.977,s*(z-1.115),3.52,.934,'3506',{bg:'#e0e0d5',ink:'#363632',size:33},facing)
    }
    for(const u of sides){
      if(!centre&&u===dir)continue
      const q=(u>0?b:-a),w=q-(centre?(u>0?46.05:45.81):45.74)
      g.box(u*(q-w*.5),16.981,s*(z-1.016),w+.093,7.422,.219,0xc1c0b8,M.plaster)
    }
  }
}

export function greenLining(g:Shop,z:number,a:number,b:number,rows:number[],seed:number){
  const width=b-a,mid=(a+b)*.5
  for(const s of sides){
    g.at([s>0?b:a,0,0],s>0?PI:0,()=>antiqueDoor(g,z,0))
    rack(g,s,z,a+.719,b-.719,true,seed)
    g.box(mid,21.474,s*3.231,width,.236,.846,brass,M.steel)
    g.box(mid,20.961,s*(z-.917),width,1.246,.232,ash,M.coachWood)
    for(let x=a+6.5;x<b-3;x+=11.034)g.box(x,21.293,s*3.231,7.151,.157,.571,0xffedba,M.glow)
    for(let k=0;k<rows.length;k+=2){
      const x=(rows[k]+rows[k+1])*.5
      g.shape('seatPad',x,14.42,s*6.96,2.573,.158,2.263,walnut,M.coachWood)
      g.shape('seatPad',x,14.512,s*6.941,2.412,.059,2.073,0xe2c99d,M.coachWood)
      g.beam([x,14.359,s*6.051],[x,12.544,s*7.957],.183,brass,M.steel)
    }
  }
}
