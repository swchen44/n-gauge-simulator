import {PI,type V3} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import {signs,along,across,sideOn,black,brass,lens,type Fittings} from '../01/machine.ts'
import type {Vehicle} from '../../core/types.ts'

const silver=0xc1c4c1,steel=0x868b8b,blacktop=0x33383b,red=0xc6281c,blue=0x194372,yellow=0xffbc21
const tire=0x272d2f
export function chassis(g:Shop,v:Vehicle,c=blacktop){
  const h=v.length/2-2.9
  g.box(0,6.89,0,h*2,1.07,v.width-.63,c,M.steel)
  const l=v.pivot-v.wheelbase-10
  g.box(0,4.58,0,l,3.83,12.2,tire,M.dark)
  for(const s of signs){
    g.cyl(0,3.82,5.76*s,3.24,l*.93,c,M.zinc,along)
    for(let i=0;i<3;i++){
      const w=l*.27,x=(i-1)*l*.303
      g.box(x,4.94,s*7.64,w,3.81,2.63,c,M.zinc)
      g.box(x,5.09,s*9,w-.51,2.96,.19,steel,M.zinc)
      for(const k of signs)g.box(x+k*w*.29,5.31,9.18*s,.21,2.71,.19,blacktop,M.steel)
    }
    g.box(0,7.08,s*9.37,h*2,.54,.43,steel,M.steel)
    g.cyl(s*(h+.74),4.32,0,1.76,3.64,tire,M.dark,along)
  }
}
function fan(g:Shop,x:number,y:number,r:number){
  g.cyl(x,y,0,r*2+.61,.64,steel,M.zinc)
  g.cyl(x,y+.36,0,r*2,.22,blacktop,M.dark)
  for(let j=0;j<8;j++){
    const a=j*PI/4
    g.box(x+r*.46*Math.cos(a),y+.51,r*.46*Math.sin(a),r*.91,.17,r*.26,0x696f71,M.steel,a+.23)
  }
  for(let j=-6;j<=6;j++){
    const z=r*j/6.5
    g.box(x,y+.74,z,2*Math.sqrt(r*r-z*z),.136,.128,steel,M.zinc)
  }
  g.cyl(x,y+.82,0,1.33,.23,0x959690,M.steel)
}
export function diesel(g:Shop,v:Vehicle,lamps:Fittings){
  const cab=v.shell==='f7a',goods=v.sku==='nm-blue'
  const body=goods?blue:silver,nose=goods?blue:red
  const front=cab?18:45,back=-45
  chassis(g,v,goods?blacktop:steel)
  g.box((front+back)/2,15.93,0,front-back,17.44,19.42,body,M.satin)
  g.box(-44.97,15.93,0,.4,17.21,17,blacktop,M.steel)
  g.box(-45.46,14.19,0,1.03,14.07,8.52,tire,M.dark)
  for(let i=0;i<16;i++){
    const a=i*PI/16,b=(i+1)*PI/16
    const point=(x:number,t:number):V3=>[x,24.54+2.52*Math.sin(t),9.73*Math.cos(t)]
    for(const [x,u,c] of [[back,cab?16:45,body],...(cab?[[16,30,nose]]:[])]){
      g.face([point(x,a),point(u,a),point(u,b),point(x,b)],c,M.satin)
    }
  }
  for(const x of [-39,-30,-21,-12])fan(g,x,26.97,3.85)
  for(const x of [-4,8]){
    g.box(x,26.99,0,6.3,.64,7.71,steel,M.zinc)
    g.box(x,27.4,0,4.74,.51,2.85,blacktop,M.dark)
  }
  for(const s of signs){
    const z=s*9.73
    const wall=(x:number,y:number,w:number,h:number,d:number,c:number,m:number=M.steel)=>
      g.box(x,y,z+s*d,w,h,.109,c,m)
    for(let i=0;i<8;i++)wall((back+front)*.5,7.38+i*.37,front-back,.141,.08,i%2?steel:silver)
    wall((back+front)*.5,9.68,front-back,1.18,.19,yellow,M.lacquer)
    wall((back+front)*.5,10.32,front-back,.18,.19,black)
    const end=cab?16:43
    wall((end-43)/2,21.72,end+43,4.66,.09,blacktop)
    for(let j=0;j<10;j++)wall((end-43)/2,19.64+j*.451,end+43,.178,.19,goods?0xd4ad52:silver)
    for(let x=-43;x<end;x+=4.89)wall(x,21.74,.259,4.63,.31,steel)
    for(let x=-41;x<end;x+=8.19){
      wall(x,14.37,.095,8.11,.11,steel)
      for(let j=0;j<6;j++)g.oval(x,10.86+j*1.39,z+s*.23,.198,.18,.14,silver,M.steel)
    }
    for(const x of (cab?[-34,8]:[-34,0,34])){
      for(const [d,c,h] of [[4.94,steel,0],[4.52,silver,.09],[3.98,black,.15],[3.57,0x30434d,.23]])
        g.cyl(x,16.5,z+s*(.16+h),d,.134,c,c===0x30434d?M.window:M.steel,across)
    }
    for(const x of (cab?[-41,21]:[-41,41])){
      wall(x,15.62,6.14,15.36,.23,black)
      wall(x,15.74,5.88,14.99,.32,x>17&&cab?nose:body,M.satin)
      wall(x,20.88,3.76,4.14,.44,black,M.window)
      for(const k of signs)g.tube([x+k*3.41,4.1,s*10.4],[x+k*3.41,17.36,s*10.4],.208,silver,M.steel)
      for(const y of [3.11,4.96,6.81])g.box(x,y,9.36*s,6.96,.29,2.16,steel,M.zinc)
    }
    if(cab){
      // Layered scimitar lining curves around the top of the doorway.
      for(const [delta,c] of [[-1.21,black],[-1.01,yellow],[-.13,black],[0,nose]]){
        const x=(y:number)=>14.1+delta+2.31*Math.sin((y-8)*.379)
        for(let j=0;j<24;j++){
          const y=7.18+j*.725,t=y+.725,a=(10.08+.13*delta)*s
          g.face([[x(y),y,a],[18.15,y,a],[18.15,t,a],[x(t),t,a]],c,M.lacquer)
        }
      }
    }
    g.sign(-13.6,cab?14.46:12.74,s*10.046,29.8,4.09,'S A N T A   F E',
      {ink:goods?'#ffcb4b':'#302921',transfer:true,font:'Georgia',size:54},sideOn(s))
    if(cab)g.sign(-32,11.73,s*10.02,7.1,1.82,v.code,{ink:goods?'#ffca42':'#302921',transfer:true},sideOn(s))
  }
  if(!cab)return
  g.box(25,12.66,0,14,10.5,19.54,nose,M.lacquer)
  g.box(25,17.92,0,14,.26,18.91,0x34423c,M.satin)
  for(const s of signs){
    g.box(24,21.27,9.49*s,12.2,6.83,.42,nose,M.lacquer)
    g.box(30.5,18.58,9.47*s,7.94,1.72,.52,nose,M.lacquer)
    g.box(30.96,21.72,9.34*s,6.23,4.85,.12,0x5f8a94,M.glass)
    for(const x of [28.34,32.94])g.box(x,21.61,9.54*s,.32,5.33,.38,silver,M.steel)
    g.box(30.91,24.42,9.43*s,7.92,.94,.48,nose,M.lacquer)
    g.box(26.4,19.46,s*4.11,3.46,1.05,4.52,0x4d3930,M.tweed)
    g.box(24.56,21.56,s*4.11,.72,4.3,4.58,0x443631,M.tweed)
  }
  // The upper edge of the nose falls away below the two cab windscreens.
  const profile=[[7,31.8,13.87,9.3],[7.82,31.8,14.3,9.58],[15.85,31.8,14.34,9.73],
    [17.08,31.8,14.02,9.67],[18.02,31.8,13.28,9.54],[18.97,31.8,11.98,9.48],
    [19.49,31.8,9.8,9.46],[19.73,31.8,6.87,9.46],[20.1,31.8,5.64,9.49],
    [23.91,30.43,5.73,9.39],[24.42,30,5.77,9.39],[25.26,30,5.37,8.91],
    [26.23,30,4.41,7.14],[26.88,30,3.31,4.14],[27.08,30,1,.04]]
  const pt=(j:number,t:number):V3=>{
    const [y,x,r,w]=profile[j]
    return [x+r*Math.cos(t),y,w*Math.sin(t)]
  }
  for(let j=0;j<profile.length-1;j++){
    for(let i=-24;i<24;i++){
      const a=i*PI/48,b=a+PI/48
      const window=j===8&&Math.abs(i+.5)<21&&Math.abs(i+.5)>.52
      const frame=j===8&&[1.5,20.5].includes(Math.abs(i+.5))
      const c=frame?blacktop:window?0x406073:nose
      g.face([pt(j,a),pt(j+1,a),pt(j+1,b),pt(j,b)],c,frame?M.steel:window?M.windshield:M.lacquer)
    }
  }
  for(const s of signs){
    {
      const x=42.46,y=15.19,z=7.34
      const rot:V3=[0,s>0?.71:PI-.71,0]
      g.box(x,y,z*s,4.9,2.82,1.35,blacktop,M.satin,rot)
      g.sign(x+.53,y,z*s+.61*s,4.36,2.2,v.code,{bg:'#16181c',ink:'#f4e7c6'},rot,1)
    }
    g.cyl(39.47,16.78,s*8.1,.81,.49,silver,M.steel,across)
    for(const dy of [0,.6,1.2]){
      for(let i=0;i<18;i++){
        const a=i*PI/36,b=(i+1)*PI/36
        g.tube([31.8+14.47*Math.cos(a),9+dy,s*9.86*Math.sin(a)],
          [31.8+14.47*Math.cos(b),9+dy,s*9.86*Math.sin(b)],.357,yellow,M.satin)
      }
      g.box(24.86,9+dy,9.91*s,14.12,.32,.12,yellow,M.satin)
    }
    g.tube([37.76,20.01,4.32*s],[36.46,23.24,2.86*s],.143,blacktop,M.steel)
    g.tube([36.3,22.53,1.65*s],[35.73,22.53,5.25*s],.165,blacktop,M.steel)
    for(let j=0;j<3;j++)g.tube([31,27.15,4.15*s+j*.59],[33-j*.47,27.15,4.15*s+j*.59],.549,silver,M.steel)
    g.box(33.78,18.49,4.7*s,3.62,1.35,8.29,0x405149,M.zinc)
    g.box(34.55,19.72,4.7*s,1.85,.62,7.95,0x3b5148,M.interior)
    // Recess the gauges under a glare shield on the cab side of the windscreen.
    g.box(34,19.72,4.73*s,.52,1.96,6.75,0x374741,M.interior)
    g.box(33.82,20.74,4.73*s,1.2,.17,6.81,0x2a3532,M.interior)
    for(let j=0;j<3;j++){
      const z=s*(2.83+j*1.88),y=19.94
      g.shape('dial',33.71,y,z,1.51,.206,1.51,silver,M.steel,along)
      g.shape('dial',33.57,y,z,1.29,.124,1.29,0x161f20,M.interior,along)
      for(let k=-4;k<=4;k++)g.box(33.48,y+.49*Math.cos(k*.54),z+.49*Math.sin(k*.54),.057,.1,.066,0xffefda,M.interior)
      g.beam([33.47,y,z],[33.47,y+.39,z+(j-1)*.28],.064,0xf2b478,M.lamp)
      g.cyl(33.43,y,z,.183,.087,brass,M.steel,along)
    }
  }
  g.box(31.5,15.12,0,1.1,8.76,18.78,blacktop,M.satin)
  g.box(32.31,18.69,0,1.2,.97,18.61,0x4c5e51,M.satin)
  for(let j=-4;j<=4;j++){
    g.cyl(31.78,19.18,j*1.65,.87,.22,silver,M.steel,along)
    g.cyl(31.64,19.18,j*1.65,.72,.18,0x1a2426,M.dark,along)
    g.box(31.495,19.27,j*1.65,.056,.24,.068,0xffbe68,M.lamp)
  }
  // The herald follows the rounded front instead of floating on a flat board.
  for(let j=-14;j<14;j++){
    const p=(i:number,h:number):V3=>{
      const a=i*.059
      return [31.8+14.63*Math.cos(a),10.07+h*Math.sqrt(Math.max(0,1-(i/14)**2)),10.12*Math.sin(a)]
    }
    g.face([p(j,-2.02),p(j,2.02),p(j+1,2.02),p(j+1,-2.02)],yellow,M.lacquer)
    for(const k of signs)g.tube(p(j,2.02*k),p(j+1,2.02*k),.183,black,M.satin)
  }
  for(let j=-3;j<=3;j++){
    const a=j*.176
    g.sign(31.8+14.89*Math.cos(a),10.07,10.42*Math.sin(a),1.69,2.25,'EFATNAS'[j+3],
      {font:'Georgia',transfer:true,ink:'#232020',size:42},[0,PI/2-a*1.24,0])
  }
  for(const [i,c] of [[0,black],[1,yellow]]){
    g.box(46.18+.127*i,15.32,0,.24,6.82,4.28-.41*i,c,M.lacquer)
    g.oval(46.07+.062*i,17.65,0,.66,3.81-i*.5,4.32-i*.42,c,M.satin)
  }
  lens(g,lamps.front,46.46,17.28,0,2.45)
  lens(g,lamps.front,46.54,13.12,0,2.06)
  for(const k of signs)g.cyl(46.54,14.95,1.77*k,.14,5.98,silver,M.steel)
  for(let i=0;i<4;i++)g.box(44.14,6.68-i*.48,0,3.21,.29,16.94,silver,M.steel)
  g.box(43.47,3.13,0,2.94,4.02,17.71,steel,M.steel,[0,0,.21])
  for(let j=-6;j<=6;j++)g.box(45.11,3.53,j*1.25,.31,3.88,.34,silver,M.steel,[0,0,.21])
  g.box(45.87,4.14,0,3.52,1.96,2.9,black,M.steel)
}
