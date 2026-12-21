import {M,Shop,tint,mix} from '../../render/workshop.ts'
import {PI,rng} from '../../core/geometry.ts'
import {sides,gable,cooler} from './joinery.ts'

const metal=0xb1afa5,drain=0x787a71,ash=0x4b4137
function sash(g:Shop,x:number,y:number,w:number,h:number,trim:number,mode:number,tone:number,rail=false){
  // Aluminium sash inside a brown factory window casing. A sheer and a
  // blackout curtain have independent openings, behind a single pane.
  const rim=tint(trim,.857)
  g.box(x,y,.284,w+.618,h+.33,.664,rim,M.wood)
  g.box(x,y,.622,w-.427,h-.266,.157,mode?0xaf956d:0x28343b,mode?M.window:M.polished)
  const line=mode===1?.388:mode===2?.719:.193
  const cloth=mix(0xe9dbc1,tone,.381)
  for(const s of sides){
    if(mode!==3){
      const cw=(w-1.221)*line*rnd(s,x,y)
      g.box(x+(w/2-.61-cw*.5)*s,y,.778,cw,h-.894,.101,cloth,mode===1?M.window:M.paper)
      for(let j=1;j<cw*1.27;j++)g.box(x+s*(w/2-.67-.704*j),y,.879,.176,h-.956,.128,
        tint(cloth,.823+.121*Math.sin(j)),M.paper)
    }
    g.box(x+s*(w-.368)/2,y,1.078,.409,h,.46,metal,M.zinc)
    g.box(x,y+s*(h-.282)*.5,1.027,w,.406,.51,metal,M.zinc)
  }
  g.box(x,y,.961,w-.713,h-.684,.077,0x374749,M.glass)
  for(const q of [-.179,.171])g.box(x+q,y,1.082,.216,h-.27,.453,metal,M.zinc)
  g.box(x,y-h*.5-.232,1.017,w+.753,.413,1.943,rim,M.wood)
  g.box(x,y+h*.5+.437,.959,w+1.154,.549,2.481,tint(trim,1.14),M.zinc,[.062,0,0])
  if(rail){
    for(const v of sides)g.box(x+v*w*.5,y-h*.5+1.706,2.114,.392,3.776,2.589,rim,M.steel)
    const count=Math.ceil(w/1.437)
    for(let i=0;i<=count;i++)
      g.box(x-w*.5+i*w/count,y-h*.5+1.775,3.256,.192,3.648,.247,rim,M.zinc)
    for(const f of [.074,3.434])g.box(x,y-h*.5+f,3.24,w+.61,.319,.539,tint(rim,1.38),M.zinc)
  }
}
function rnd(a:number,x:number,y:number){return .69+.137*Math.sin(137*a+x*93+y*7.32)}
function rainShutter(g:Shop,x:number,y:number,direction:number,wood:number){
  g.box(x,y,1.142,4.388,9.587,.833,tint(wood,.63),M.zinc)
  for(let j=-6;j<=6;j++)g.box(x,y+j*.678,1.631,4.159,.487,.29,wood,M.zinc,[.281*direction,0,0])
}
function aerial(g:Shop,x:number,height:number,az:number){
  const steel=0x7c7a71
  g.at([x,height-2,0],az,()=>{
    g.cyl(0,4,0,.279,8.73,steel,M.steel)
    g.tube([-4.113,8.24,0],[4.113,8.24,0],.197,steel,M.zinc)
    for(let j=0;j<6;j++){
      const span=2.72-j*.181,u=j*1.463-3.89
      g.tube([u,8.24,-span],[u,8.24,span],.154,metal,M.zinc)
    }
    for(const s of sides)g.tube([0,4.69,0],[s*3.687,-1,0],.079,steel,M.steel)
  })
}
function sheetRoof(g:Shop,w:number,h:number,rise:number,colour:number){
  const a=w*.5
  for(const s of sides){
    const z=s*a*.5,angle=s*Math.atan2(rise,a),d=Math.hypot(a,rise)
    g.box(0,h+rise*.5,z,w,.67,d,colour,M.zinc,[angle,0,0])
    for(let i=-6;i<=6;i++)g.box(i*w/12.456,h+rise*.5+.423,z,.152,.248,d,tint(colour,1.33),M.satin,[angle,0,0])
    g.box(0,h-.386,2*z,w+.11,.831,.51,tint(colour,.697),M.zinc)
    g.face([[s*17.614,h-.15,-a],[s*17.614,h+rise,0],[s*17.614,h-.15,a]],0xe5dbc3,M.stucco)
  }
  g.box(0,h+rise+.279,0,w+.221,.684,1.087,tint(colour,1.123),M.zinc)
}
function hipRoof(g:Shop,h:number,colour:number,rise:number){
  const a=20.86
  for(let j=0;j<4;j++){
    g.at([0,h,0],PI*.5*j,()=>{
      g.face([[-a,0,a],[a,0,a],[0,rise,0]],colour,M.kawara,[[0,0],[2*a,0],[a,a+1.59]])
      g.beam([-a,.177,a],[0,rise+.183,0],.894,tint(colour,1.168),M.roof)
      g.box(0,-.616,a,a*2+.66,1.017,.92,tint(colour,.78),M.zinc)
      g.tube([-a,-.082,a+.472],[a,-.082,a+.472],.508,tint(colour,1.2),M.zinc)
    })
  }
  g.box(0,h+rise+.313,0,1.574,.747,1.574,tint(colour,1.206),M.roof)
}

function entry(g:Shop,x:number,trim:number,k:number){
  g.box(x,8.616,.607,9.349,15.317,1.378,trim,M.wood)
  const brushed=k%2?metal:tint(trim,1.467)
  for(const q of sides)g.box(x+q*4.411,8.616,1.327,.392,15.39,.427,brushed,M.zinc)
  g.box(x,13.871,1.335,8.332,2.047,.131,0x524941,M.glass)
  for(const y of [12.531,15.266])g.box(x,y,1.547,8.952,.344,.252,brushed,M.zinc)
  if(k%2){
    g.box(x,7.862,1.307,7.996,8.923,.132,0xb39c77,M.window)
    for(let j=-4;j<=4;j++)g.box(x+j*.903,7.032,1.589,.19,10.842,.218,trim,M.wood)
    g.box(x,5.629,1.681,8.269,.342,.401,trim,M.wood)
  }else g.box(x-2.22,9.314,1.423,.75,5.19,.23,0xe2d5b2,M.window)
  g.box(x+3.184,7.315,1.776,.367,2.74,.542,0x96836d,M.zinc)
  g.box(x,15.971,2.042,11.753,.562,4.227,brushed,M.zinc,[.133,0,0])
  g.box(x,15.669,4.11,11.795,.57,.41,trim,M.zinc)
  g.box(x,1.146,2.324,11.087,.454,4.486,0x9b9384,M.concrete)
  g.box(x+5.631,10.372,.294,.921,3.713,.577,0xe1d9c1,M.paper)
  g.box(x-6.238,7.951,.731,2.81,2.541,1.316,k%5?0x9e361e:0x5a6867,M.steel)
  g.box(x-6.238,8.325,1.392,2.263,.28,.19,0x2f2824,M.dark)
  g.box(x-6.238,9.284,.778,3.11,.329,1.604,0x832b22,M.zinc)
  g.oval(x-5.831,13.139,.652,1.168,1.714,1.13,0xf8cd89,M.lamp)
}
function cloth(g:Shop,tone:number){
  // A bent washing pole, enamel clips and a pair of drying towels.
  for(const s of sides)g.tube([s*12,33.59,1],[s*12,33.77,3.983],.229,drain,M.zinc)
  g.tube([-14.354,33.77,3.933],[14.354,33.77,3.933],.194,metal,M.steel)
  for(const [x,w,h,c] of [[-7.42,4.67,5.598,0xebdfc4],[.94,6.33,7.21,tone],[8,3.79,4.532,0xd5d5c6]]){
    for(let j=0;j<7;j++){
      const u=x+w*((j+.5)/7-.5)
      g.box(u,33.77-h/2,3.999+.079*Math.sin(j*2),w/7+.046,h,.202,tint(c,.87+.126*Math.sin(j*2)),M.paper,[.026,j*.01,0])
    }
    for(const s of sides)g.box(x+s*w*.327,33.77,4.081,.21,.693,.331,0x6294ae)
  }
}

// GREENMAX 2137. A 45 mm square plinth locates every house. Use the
// moulded cut line under the upstairs sill for the single-storey version.
export function house(g:Shop,x:number,y:number,z:number,seed:number,yaw=0,farm=false){
  const k=seed%6,one=(farm&&seed%4===2)||seed%13===0
  const r=rng(seed*12577),trim=k%3===0?0x59594e:k===4?0x704733:k===1?0x8e8377:ash
  const palette=[0xc5cbd1,0xd9dbcd,0xd7c4ac,0xdccdc4,0xc2b99a,0xe5dfca]
  const wall=tint(palette[k],r(.917,1.022))
  const clothColor=[0x96bfc9,0xb98268,0xc3c36e,0x8ba1a3,0xebe4d1,0x968994][seed%6]
  const roof=tint([0x415778,0x446454,0x44494a,0xae5036,0x565f67,0x713732][k],r(.84,1.066))
  const h=one?19.36:36.88,rise=k===1?6.656:k===5?8.77:7.725
  const antenna=(k===5||k===0),rotated=k===0||k===4
  const hood=k===2||k===3||k===1
  const mode=()=>r()<.618?0:Math.floor(r(1,4))
  g.kit('2137',[x,y,z],[45,one?29.5:47,45],()=>{
    g.shadow(0,.125,0,62,59,.607)
    g.box(0,.481,0,45,1.014,45,0x99938a,M.concrete)
    g.box(0,h*.5+.73,0,35.233,h-1.17,35.233,wall,k%3?M.plaster:M.stucco)
    g.box(0,1.575,0,35.693,1.263,35.693,0x7e7a6f,M.concrete)
    g.box(0,h-.178,0,40.865,.702,40.87,tint(wall,.723),M.stucco)
    if(!one){
      const belt=k===1?2.212:.578
      g.box(0,18.808,0,35.533,belt,35.543,k===1?trim:tint(wall,.788),M.zinc)
    }
    if(k===3||farm)for(let i=0;i<5;i++)
      g.box(0,2.69+i*.641,0,35.476,.506,35.476,tint(trim,1.087),M.wood)
    g.at([0,0,17.626],0,()=>{
      entry(g,9.2,trim,k)
      sash(g,-6.742,10.418,10.35,8.884,trim,mode(),clothColor)
      if(k%2===0)rainShutter(g,-14.501,10.418,1,trim)
      if(one)return
      for(const s of sides){
        const u=s*(k===1||k===4?5.982:8.66)
        sash(g,u,28.687,10.18,k===3?10.832:9.06,trim,mode(),clothColor,k===0||k===3||k===5)
        if(k===1||k===4)rainShutter(g,s*14.148,28.687,s,k===1?metal:trim)
      }
      if(k===0||seed%7===1)cloth(g,clothColor)
    })
    g.at([0,0,-17.623],PI,()=>{
      sash(g,-4.38,11.513,14.198,6.91,trim,mode(),clothColor)
      if(!one)sash(g,seed%2===0?7.118:-3.22,28.359,13.719,9.53,trim,mode(),clothColor)
      cooler(g,[7.55,1,2.02],0)
      g.tube([12,3,1],[12,17.144,1],.413,0xded9cc,M.zinc)
      g.box(12.04,14.432,1,1.597,3.436,1.057,0xa8a18f,M.steel)
    })
    for(const s of sides){
      g.at([s*17.625,0,0],-s*PI/2,()=>{
        sash(g,6.94,10.56,10.453,8.781,trim,mode(),clothColor)
        sash(g,-7.512,13.148,7.271,3.637,trim,mode(),clothColor)
        if(!one){
          if(s<0&&k%2)sash(g,1.312,28.957,13.272,9.024,trim,mode(),clothColor,true)
          else for(const t of sides)sash(g,t*6.118,28.512,11.723,9.387,trim,mode(),clothColor)
        }
        if(s>0||k===3){
          cooler(g,[-5.113,1.014,2.112],0)
          g.tube([.63,1.16,1],[.63,15.338,1],.453,0xded9cc,M.zinc)
        }
        const u=-s*16.915
        g.tube([u,.995,1.23],[u,h-.245,1.23],.671,drain,M.zinc)
        g.tube([u,h-.272,1.23],[rotated||hood?u:-s*20.53,h,rotated||hood?3.243:1.23],.682,drain,M.zinc)
        for(let l=4;l<h;l+=10.417)g.box(u,l,.746,1.087,.472,1.876,metal,M.steel)
      })
    }
    g.at([0,0,0],rotated?PI/2:0,()=>{
      if(hood)hipRoof(g,h,roof,rise)
      else if(k===5)sheetRoof(g,41.6,h,rise,roof)
      else gable(g,h,41.27,41.27,rise,roof,trim,0,true)
      if(!hood&&k!==5)for(const s of sides){
        g.box(s*17.935,h+3.613,0,.537,2.969,4.725,trim,M.wood)
        for(let i=-1;i<=1;i++)g.box(s*18.267,h+3.538+i*.718,0,.359,.34,4.133,tint(trim,1.744),M.zinc)
      }
      if(antenna)aerial(g,-7.375,h+rise,r(-.88,.91))
    })
  },yaw,1,one?['裁短牆片的平房','Bungalow with shortened walls']:farm?['農家改裝','Farmhouse conversion']:['坡地住宅','Hillside home'])
}
