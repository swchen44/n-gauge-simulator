import type { Vehicle } from '../../core/types.ts'
import { PI, type V3 } from '../../core/geometry.ts'
import { Shop,M,tint,mix } from '../../render/workshop.ts'
import { signs,seal,rubber,brass,aluminium,black,sideOn,faceOn,rounded,css,pickups,radiator,lens,knuckle,underbody,type Bulb,type Fittings } from './machine.ts'
import { finish,shinkansen,type Finish } from './liveries.ts'
import { saloon } from './seating.ts'
import { driversEnd } from './drivers.ts'
import { streamlined } from './streamlined.ts'

import { coachPlan,type Opening,type Plan } from './windows.ts'

// A real aperture with a deep reveal, retaining strip and curved rubber lip.
// The pane is a single transparent surface to avoid sorting a glass box
// front against its back when looking out from a seat.
function aperture(g:Shop,s:number,op:Opening,p:Finish,v:Vehicle){
  const {x,w,port}=op,y=(p.head+p.sill)*.5,z=v.width*.5
  const h=port?w:p.head-p.sill,r=port?w/2:Math.min(w*.48,h*.48,p.radius)
  const right=s>0?0:PI
  const tourist=v.shell==='sea'||v.shell==='mist'
  g.at([x,y,s*z],right,()=>{
    if(port)for(const q of signs)g.box(0,q*((p.head-p.sill)+h)*.25,-.425,w,(p.head-p.sill-h)*.5,.85,p.window,p.mat)
    g.face([[-w/2,-h/2,-.41],[w/2,-h/2,-.41],[w/2,h/2,-.41],[-w/2,h/2,-.41]],p.glass,M.glass)
    const layers=[
      [.054,.255,p.trim,M.zinc],[.095,.095,p.rubber,M.satin],
      [-.387,-.087,0x202426,M.dark],[-.799,-.093,p.liner,M.seat],[-.927,.055,p.liner,M.seat]
    ]
    const corners=[[1,1],[-1,1],[-1,-1],[1,-1]]
    const rim=(k:number,arc:number,layer:number):V3=>{
      const [a,b]=corners[k%4],ang=PI*.5*(k+arc)
      const [d,e]=layers[layer]
      return [a*(w/2-r)+Math.cos(ang)*(r+e),b*(h/2-r)+Math.sin(ang)*(r+e),d]
    }
    const steps=port?9:r>.8?4:2
    for(let k=0;k<4;k++){
      const [a,b]=corners[k]
      for(let j=0;j<=steps;j++){
        const from=(i:number)=>rim(k,j/steps,i)
        const to=(i:number)=>j===steps?rim(k+1,0,i):rim(k,(j+1)/steps,i)
        if(j<steps){
          g.face([[a*w*.5,b*h*.5,-.021],from(0),to(0)],p.window,p.mat)
          g.face([[a*w*.5,b*h*.5,-.9],to(4),from(4)],p.liner,M.seat)
        }
        for(let i=0;i<4;i++)g.face([from(i),to(i),to(i+1),from(i+1)],layers[i][2],layers[i][3])
      }
    }
    const split=p.split&&v.shell!=='sobu'
    if(split){
      g.box(0,h*.18,-.174,w,.31,.51,p.trim,M.zinc)
      g.box(0,h*.18+.19,-.15,w,.12,.45,seal,M.satin)
    }
    if(w>16.8&&!tourist&&v.shell!=='chu'){
      for(const d of [-1,1])g.box(d*w*.247,0,-.187,.45,h,.61,p.rubber,M.zinc)
    }
    // A shallow inner ledge visible in a passenger's peripheral vision.
    g.box(0,-h*.5-.174,-1.037,w+.64,.28,.82,tourist?brass:p.liner,tourist?M.satin:M.seat)
  })
}

const liveries:Record<string,[string,string,number,number]>={
  mist:['山　嵐','S H A N L A N',0x5a5229,0xb8bd69],
  sea:['海　風','H A I F E N G',0x275953,0x7abdac],
  future:['鳴　日','F U T U R E',0xf0c17f,0x171c23],
  kiso:['水 瀬 森 林','MINASE',0xf9e3b4,0x235246],
  taiwan:['島 嶼 之 旅','T A I W A N',0xf9eddb,0xb4263e]
}
const destinations:Record<string,string>={
  blue:'普通',chu:'莒 光',pp:'自 強',sobu:'千　葉',chuo:'高　尾',patrol:'MO-5278',
  british:'臺 北',silver:'光 華',green:'區 間',taiwan:'宜 蘭',daewoo:'基 隆',metro:'荻 窪',sassho:'札 幌',kiha40:'石狩当別',
  hitachi:'臺 東',falcon:'新青森',yellow:'試　験',sleeper:'みちのく'
}
function sideWall(g:Shop,s:number,v:Vehicle,index:number,{lo,hi,doors,dw,openings}:Plan){
  const p=finish(v),kind=v.shell,w=hi-lo,mid=(hi+lo)*.5,z=v.width*.5,turn=sideOn(s)
  const bullet=shinkansen(kind),front=kind==='hitachi',y0=p.lower
  const slab=(x:number,y:number,l:number,h:number,c:number,d=.86,lift=0,m=p.mat)=>{
    if(l>.001&&h>.001)g.box(x,y,s*(z+lift-d/2),l,h,d,c,m)
  }
  slab(mid,(p.sill+y0)*.5,w,p.sill-y0,p.body)
  slab(mid,(p.shoulder+p.head)/2,w,p.shoulder-p.head,p.top)
  for(const [y,h,c] of p.stripes)slab(mid,y,w,h,c,.123,.066)
  const floor=kind==='kiso'?7.65:9.24
  const top=Math.min(21.92,p.shoulder-.02)
  const liner=(x:number,length:number,a:number,b:number)=>{
    if(length<.001||b<=a)return
    const q=s*(z-.901)
    g.face([[x,a,q],[x+length,a,q],[x+length,b,q],[x,b,q]],p.liner,M.seat)
  }
  liner(lo,w,floor,p.sill)
  liner(lo,w,p.head,top)
  if(p.head<top-.17){
    slab(mid,p.head+.088,w,.16,tint(p.liner,.86),.48,-.851,M.seat)
    if(!p.double)slab(mid,p.head+.315,w,.33,tint(p.liner,.93),.44,-.98,M.seat)
  }
  let x0=lo
  for(const window of openings){
    const left=window.x-window.w*.5
    slab((left+x0)*.5,(p.sill+p.head)*.5,left-x0,p.head-p.sill,p.window)
    liner(x0,left-x0,p.sill,p.head)
    aperture(g,s,window,p,v)
    if(kind==='sleeper'){
      // Upper-berth lights, each set in its own pale aluminium bezel.
      for(const d of signs){
        const x=window.x+d*2.09
        rounded(g,x,22.46,z*s+s*.052,2.97,1.48,.39,0x9b8f7a,M.zinc,turn)
        rounded(g,x,22.46,z*s+s*.089,2.66,1.19,.33,0x425465,M.polished,turn)
      }
    }
    x0=left+window.w
  }
  slab((x0+hi)*.5,(p.sill+p.head)*.5,hi-x0,p.head-p.sill,p.window)
  liner(x0,hi-x0,p.sill,p.head)
  if(p.fluting){
    const step=(kind==='silver'?4.64:3.43)/p.fluting
    for(let j=0;j<p.fluting;j++){
      const y=y0+.39+j*step
      slab(mid,y,w,.27,tint(p.body,.77),.22,.13,M.satin)
      slab(mid,y+.16,w,.162,tint(p.body,1.04),.24,.14,M.zinc)
    }
    if(kind==='silver')for(let j=0;j<3;j++)slab(mid,20.74+j*.55,w,.25,aluminium,.25,.17,M.zinc)
  }
  if(kind==='metro')for(let i=0;i<42;i++){
    const u=lo+(i+.5)*w/42
    const a=(n:number):V3=>[u+n*w/84,21.72+.45*Math.sin((i+n*.5)*.91),s*(z+.11)]
    g.tube(a(-1),a(1),.15,0xc0242d)
  }
  for(const x of doors){
    const local=p.double,panels=local?2:1
    const top=bullet?19.73:21.45,dh=top-y0-.32
    const y=y0+.17+dh/2
    const frame=kind==='hitachi'||bullet?p.door:seal
    slab(x,y,dw+.213,dh+.18,frame,.33,.194,M.satin)
    for(let j=0;j<panels;j++){
      const l=dw/panels-.19,u=x+dw*((j+.5)/panels-.5)
      slab(u,y,l,dh-.2,p.door,.22,.232)
      const h=bullet?4.82:p.double?6.72:5.61
      const d=bullet?2.21:local?2.81:3.12,center=bullet?16.08:16.95
      rounded(g,u,center,(z+.264)*s,d+.48,h+.5,.65,rubber,M.satin,turn)
      rounded(g,u,center,(z+.294)*s,d,h,.54,0x254053,M.polished,turn)
      if(kind==='falcon')slab(u,10.48,l,4.94,p.body,.056,.259)
      if(kind==='taiwan')slab(u,10.04,l,3.22,p.body,.095,.27)
      if(kind==='british'||kind==='sassho'||local||bullet)
        for(const [v1,v2,col] of p.stripes)if(v1<13.5)slab(u,v1,l,v2,col,.056,.31)
    }
    if(!local){
      slab(x+dw*.33,13,.23,1.19,aluminium,.17,.347,M.steel)
      slab(x+dw*.33,12.5,.66,.22,0x8b8982,.18,.367,M.steel)
    }
    if(!bullet)slab(x,y0-.014,dw+.61,.44,0x74706b,1.44,.39,M.steel)
    if(['blue','silver','sassho','kiha40','patrol'].includes(kind)){
      const u=x+(x>0?-1:1)*(dw*.5+.42)
      g.tube([u,10.4,s*(z+.32)],[u,15.31,s*(z+.32)],.21,aluminium,M.steel)
      for(const h of [10.4,15.31])g.tube([u,h,s*z],[u,h,s*(z+.36)],.253,aluminium,M.steel)
    }
  }
  const brand=liveries[kind]
  if(brand){
    const [name,en,ink,bg]=brand
    const bridge=kind==='future',small=kind==='mist'||kind==='sea'
    const u=kind==='taiwan'?19.65:0
    g.sign(u,small?9.65:bridge?10.1:9.88,s*(z+.158),bridge?7.52:8.68,small?2.16:2.39,name,
      {size:36,bg:css(bg),ink:css(ink),secondary:en},turn)
  }
  const num=kind==='patrol'?v.code:kind==='hopper'?v.code.replace(' · ',''):v.code.replace(' · ','-')
  const ink=kind==='blue'||p.body<0x575757||['taiwan','pp','chu','future'].includes(kind)?0xf6eee4:0x202325
  const numberX=kind==='patrol'?0:kind==='kiso'?-9:kind==='falcon'&&v.direction?v.seat!.x:lo+(w*.395)
  const y=kind==='patrol'?11.51:y0+1.04
  const logo=kind==='patrol'
  g.sign(numberX,y,s*(z+.19),logo?15.2:7.55,logo?2.28:1.19,num,{ink:css(ink),bg:css(p.body),size:27,weight:600},turn)
  const destination=destinations[kind]
  if(destination&&!bullet&&!logo){
    const x=doors.length===3?doors[2]-10.62:hi-16.31
    g.sign(x,p.shoulder-.96,s*(z+.175),front?6.23:5.14,1.43,destination,{bg:'#101818',ink:front?'#ffa84f':'#f9ecd8',size:36},turn,1)
  }
  if(kind!=='kiso'&&kind!=='patrol'){
    const u=doors[0]??lo+5
    g.sign(u+dw/2+1.21,bullet?18.76:20.01,s*(z+.162),1.41,1.42,String(index+1),{bg:'#394457',ink:'#f5eee3',size:25},turn)
  }
  if(kind==='patrol'){
    for(let i=-5;i<=5;i++)slab(11+i*.53,11.14,.26,4.94,0x493f21,.19,.142)
    for(let i=-4;i<=4;i++)slab(11,11.14+i*.56,5.8,.16,0x6b5a2c,.13,.21)
  }
}

function coachRoof(g:Shop,v:Vehicle,{lo,hi}:Plan,index:number) {
  const s=v.shell,p=finish(v),mid=(lo+hi)*.5,l=hi-lo,z=v.width*.5
  const r=p.crown-p.shoulder,bullet=shinkansen(s)
  const col=p.roof,paint=p.smooth||s==='hitachi'?M.coach:M.zinc
  // The curvature eases into the rain channel. Light makes a continuous
  // line along it as the coach moves beneath the display lights.
  const ring=(i:number,x:number):V3=>[x,p.shoulder+r*Math.sin(i*PI/24),z*Math.cos(i*PI/24)]
  const normal=(i:number):V3=>[0,Math.sin(i*PI/24),r/z*Math.cos(i*PI/24)]
  for(let j=0;j<24;j++){
    const c=j===0||j===23?p.top:col
    g.face([ring(j,lo),ring(j,hi),ring(j+1,hi),ring(j+1,lo)],c,paint,undefined,
      [normal(j),normal(j),normal(j+1),normal(j+1)])
  }
  for(const x of [lo,hi])g.face(Array.from({length:25},(_,i)=>ring(i,x)),p.top,p.mat)
  if(!bullet){
    for(const q of signs){
      g.tube([lo,p.shoulder+.061,q*z],[hi,p.shoulder+.061,q*z],.178,tint(p.top,.84),M.zinc)
      if(s==='silver'||s==='daewoo'||s==='patrol')for(let i=0;i<3;i++){
        const t=4.61+i*1.07,y=p.shoulder+r*Math.sqrt(1-(t/z)**2)+.083
        g.tube([lo,y,q*t],[hi,y,q*t],.23,tint(col,1.1),M.steel)
      }
    }
    for(let i=1;i<l/15.1;i++){
      const x=lo+i*15.1
      for(let j=0;j<12;j++)g.tube(ring(2*j,x),ring(2*j+2,x),.114,tint(col,.89),M.zinc)
    }
  }
  if(s==='kiso')return
  if(bullet){
    if(s==='yellow'&&(index===2||index===4)){
      const q=index===2?1:-1
      // Observation dome looking along the neighbouring car's shoe.
      g.at([q*40.51,p.crown-.71,0],sideOn(q),()=>{
        g.box(0,1.12,0,12.66,2.45,9.07,0xe6bb17,M.coach)
        g.oval(-.51,1.76,0,12.87,4.53,9.53,0xf9cb20,M.coach)
        g.box(3.84,2.48,0,3.91,2.51,6.52,0x38393a,M.satin)
        rounded(g,5.86,2.52,0,5.81,1.89,.35,0x20425b,M.polished,faceOn)
        g.box(5.92,2.52,0,.16,1.98,.25,0x888987,M.zinc)
        g.cyl(-10,.8,1.48,2.11,2.93,0xebe6d2,M.satin)
      })
    }
    if(s==='yellow'&&index===3)for(const x of [-42,-24,24,42]){
      g.box(x,p.crown+.04,0,9.7,.44,5.65,0xf6c122,M.coach)
      for(const q of signs)g.box(x+2.22*q,p.crown+.29,0,1.83,.24,3.92,0x4d4730,M.satin)
    }
    for(const x of v.pantos){
      for(const q of signs){
        const a=x-17.32,b=x+17.32
        const z1=q*6.63,y=p.crown-.97
        const wall:V3[]=[[a,y,z1],[a+4.18,y+3.4,z1],[a+7.09,y+4.32,z1],[b-4.57,y+4.32,z1],[b,y+2.41,z1],[b,y,z1]]
        g.face(wall,s==='falcon'?0xb5b7ad:col,M.satin)
        for(let j=1;j<wall.length;j++)g.tube(wall[j-1],wall[j],.35,tint(col,.83),M.zinc)
      }
      if(s==='yellow')for(const q of signs){
        g.box(x+q*12.52,p.crown+1.26,0,4.02,2.82,6.4,0xa5a59b,M.zinc)
        g.box(x+q*10.52,p.crown+1.53,0,.41,1.43,5.84,0xfff2cc,M.glow)
      }
    }
    return
  }
  if(p.vent){
    const n=p.vent
    for(let i=0;i<n;i++){
      const x=mid+l*.85*((i+.5)/n-.5)
      if(v.pantos.some(q=>Math.abs(q-x)<15))continue
      if(s==='blue'){
        g.cyl(x,p.crown+.33,0,2.02,1.09,0x56585a,M.zinc)
        g.cyl(x,p.crown+.9,0,3.04,.38,tint(col,1.13),M.satin)
      }else if(s==='british')radiator(g,x,p.crown-.69,0,17.88,8.9,0x646065,2)
      else{
        const color=s==='sleeper'?0xd2d1cd:0x878986
        g.box(x,p.crown+.49,0,4.57,1.34,5.96,color,M.zinc)
        for(const q of signs)for(let j=-2;j<=2;j++)g.box(x+j*.64,p.crown+.67,3*q,.39,.69,.16,0x50534f,M.zinc)
      }
    }
  }else if(['sea','mist','chu','future','pp'].includes(s)){
    for(const q of signs)radiator(g,mid+q*(l*.5-12.44),p.crown-.33,0,16.12,11.98,tint(col,1.09),2)
  }else if(s==='silver'){
    for(const x of [-27,21]){
      radiator(g,x,p.crown-.56,0,32,10.91,0x76614c,2)
      g.box(x-16.7,p.crown+.26,0,3.66,1.34,11.04,0x726554,M.satin)
    }
  }else if(s==='hitachi'){
    for(const x of v.pantos.length?[-24]:[-25,22])radiator(g,x,p.crown-.34,0,24.6,10.66,0x989896)
  }else if(v.pantos.length){
    radiator(g,-Math.sign(v.pantos[0])*16,p.crown-.46,0,34.61,11.42,0x929591)
  }else{
    for(const x of s==='chuo'||s==='sobu'?[0]:[-25.22,25.22])radiator(g,x,p.crown-.51,0,x===0?38.6:24.7,11.13,tint(col,1.24))
  }
  if(v.pantos.length)for(const q of signs)for(let j=0;j<=1;j++)g.tube([lo+1.7,p.crown-.37,(5.15+j*.44)*q],[hi-1.7,p.crown-.37,(5.15+j*.44)*q],.24,0x74746a,M.steel)
}

function bellows(g:Shop,v:Vehicle,x:number,bank:Bulb[]){
  const p=finish(v),tiny=v.shell==='kiso',bullet=shinkansen(v.shell)
  const h=p.shoulder-p.lower,width=v.width
  g.box(x-.16,p.lower+h/2,0,.34,h,width-.04,p.body,p.mat)
  const top=p.shoulder-.51,bottom=tiny?7.1:7.85
  const height=top-bottom,y=(top+bottom)/2,w=bullet?width-1.53:tiny?6.4:9.04
  g.box(x+.4,y,0,1.56,height,w,tiny?0x333332:rubber,M.dark)
  for(let j=0;j<4;j++)g.box(x+.18+j*.362,y,0,.114,height+.38,w+.63,bullet?p.body:0x484848,M.satin)
  g.box(x+1.31,y,0,.14,height-1.11,w-1.19,black,M.dark)
  if(!bullet){
    for(const s of signs){
      const z=s*(width*.5-2.39)
      g.box(x+.137,12.14,z,.37,1.76,1.74,0x342f2f,M.zinc)
      lens(g,bank,x+.344,12.14,z,1.18,1.18,'tail')
      if(!tiny)g.tube([x+.25,14.02,z],[x+.25,17.36,z],.21,aluminium,M.steel)
    }
    if(tiny)g.box(x+1.1,8.04,0,1.52,.55,13.51,0x312b1f,M.wood)
  }
}
export function coach(g:Shop,v:Vehicle,index:number,last:boolean,fixtures:Fittings){
  const plan=coachPlan(v),{end,lo,hi,doors}=plan
  const p=finish(v),s=v.shell,bullet=shinkansen(s)
  underbody(g,v,bullet?p.nose*.5:1.67,bullet)
  for(const q of signs)sideWall(g,q,v,index,plan)
  const color=v.code.includes('EM1-B')?0x81483f:p.seat
  saloon(g,v,lo,hi,doors,color,Math.min(21.92,p.shoulder-.02),p.liner)
  coachRoof(g,v,plan,index)
  pickups(g,v,p.crown)
  for(const q of signs){
    const own=q>0?index===0:last,bank=q>0?fixtures.front:fixtures.back
    const cab=v.direction===2||v.direction===q
    g.at([0,0,0],sideOn(q),()=>{
      if(cab){
        if(bullet||s==='hitachi'||s==='green')streamlined(g,v,end,bank)
        else driversEnd(g,v,end,bank)
      }else{
        bellows(g,v,end,bank)
        if(own)knuckle(g,end-.67)
      }
    })
  }
  if(bullet){
    for(const q of signs){
      const z=q*v.width*.5
      g.box((lo+hi)/2,6.94,z-q*.48,hi-lo,1.71,.923,p.body,M.coach)
      const c=s==='falcon'?0xbabebc:0xa3a19a
      const length=Math.min(v.pivot-19.39,hi-lo)
      const x=Math.min(hi-length*.5,Math.max(lo+length*.5,0))
      g.box(x,4.53,z-q*.94,length,3.83,1.47,c,M.satin)
      for(let u=x-length*.5+2.05;u<x+length*.5;u+=8.44){
        g.box(u,4.69,z-q*.158,.154,3.51,.15,tint(c,.58),M.zinc)
        g.box(u+1,5.21,z-q*.15,.88,.24,.184,0x585a59,M.satin)
      }
      g.box((lo+hi)/2,6.12,z-q*.43,hi-lo,.71,.81,0x858584,M.satin)
    }
  }
}
