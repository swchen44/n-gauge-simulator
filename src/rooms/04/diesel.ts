import {PI,type V3} from '../../core/geometry.ts'
import type {Vehicle} from '../../core/types.ts'
import {type Shop,M,tint} from '../../render/workshop.ts'
import {across,aluminium,black,seal,signs,along,faceOn,sideOn,rounded,lens,wiper,radiator,type Fittings} from '../01/machine.ts'
import {buffers,blood,ruby,white,marine,chassis,dash} from './fittings.ts'

type Ring=[number,number,number,number] // y, half length, half width, corner radius
function corners([y,x,z,r]:Ring):V3[]{
  const p:V3[]=[]
  for(let k=0;k<4;k++)for(let i=0;i<=6;i++){
    const a=(k+i/6)*PI/2
    p.push([(k===0||k===3?1:-1)*(x-r)+r*Math.cos(a),y,(k<2?1:-1)*(z-r)+r*Math.sin(a)])
  }
  return p
}
function skin(g:Shop,lower:Ring,upper:Ring,c:number,m:number,ends=false){
  const a=corners(lower),b=corners(upper)
  for(let i=0;i<a.length;i++){
    if(ends&&i%14===6)continue
    const j=(i+1)%a.length,glass=ends&&i%14===13
    g.face([a[i],b[i],b[j],a[j]],glass?0x658990:c,glass?M.windshield:m)
  }
}
function grill(g:Shop,x:number,y:number,z:number,w:number,h:number,c:number,s:number,count=11){
  g.box(x,y,s*z,w,h,.092,tint(c,.41),M.dark)
  for(let i=0;i<count;i++){
    g.box(x,y+h*((i+.5)/count-.5),s*(z+.068),w-.19,h/count*.69,.094,tint(c,1-.012*i),M.satin,[-s*.11,0,0])
  }
  for(const u of [-1,0,1])g.box(x+u*(w*.5-.073),y,s*(z+.112),.113,h,.081,c,M.satin)
}
function roof(g:Shop,x:number,modern:boolean){
  const iron=modern?0x56595c:0x626464
  g.box(0,24.2,0,2*x-13,2.62,12.04,iron,M.zinc)
  for(let i=-3;i<=3;i++){
    const dx=i*(modern?13:10.26)
    g.box(dx,25.592,0,modern?12.64:10.13,.29,11.53,tint(iron,i%2?.97:1.047),M.satin)
    for(const z of signs){
      g.box(dx,25.795,z*5.14,modern?11.19:8.61,.14,.151,0x73746e,M.steel)
      g.box(dx-3.58,25.86,z*4.48,.61,.193,.38,0x373a3b,M.steel)
    }
  }
  if(modern){
    radiator(g,-8,25.17,0,36,11,0x616364,3)
    g.box(29,26.1,0,16.43,1.48,7.91,seal,M.zinc)
    for(let i=0;i<8;i++)g.box(23+i*1.77,26.89,0,.76,.24,6.7,black,M.dark)
  }else{
    radiator(g,18.62,24.93,0,19.63,11.18,0x777877,2)
    for(const t of signs){
      const X=-5.2+t*2.18
      g.box(X,26.74,.3,3.57,2.18,3.61,0x494748,M.zinc,[0,0,t*.167])
      g.box(X-t*.24,27.84,.3,3.59,.38,3.81,0x666465,M.satin,[0,0,t*.167])
      g.box(X-t*.24,28.014,.3,2.79,.22,3.01,0x181918,M.dark,[0,0,t*.167])
    }
  }
  for(const s of signs){
    g.box(s*(x-6.9),25.27,0,4.09,.34,7.94,iron,M.zinc)
    for(const z of signs)g.cyl(s*(x-6.87),25.58,z*3.54,.49,.39,0x535655,M.zinc)
    g.cyl(s*(x-9.5),26.15,2.92,.25,1.58,0x383935,M.satin)
    g.cyl(s*(x-9.5),26.06,2.92,.62,.57,0x5a5955,M.zinc)
  }
}
function driverEnd(g:Shop,x:number,b:number,bank:Fittings['front'],code:string,modern:boolean){
  const color=modern?marine:blood,trim=modern?0x1c2025:color
  const head=modern?x-.63:x-.3
  buffers(g,x)
  const xx=x-.38
  g.box(x-.98,7.58,0,2.36,1.16,16.33,chassis,M.zinc)
  // A painted wing on each side of the fleet mark.
  if(!modern){
    for(const s of signs){
      g.box(x+.049,12.67,s*4.691,.14,1.99,5.57,white,M.satin)
      g.box(x+.03,14.86,s*4.75,.147,.13,5.8,0xf7dfbd,M.steel)
      g.tube([x+.24,14.92,s*7.39],[x+.24,14.92,s*2.18],.123,0xbeb8a9,M.zinc)
      g.tube([x+.23,14.93,s*2.18],[x+.23,14.21,s*2.18],.121,seal,M.zinc)
      g.cyl(x+.16,14.18,s*2.18,.27,.23,seal,M.zinc,along)
    }
    g.sign(x+.081,12.67,0,3.14,2.14,'DB',{ink:'#bd1a13',bg:'#faf5e3',border:'#ba2519',weight:900},faceOn)
    g.sign(x+.11,15.81,4.89,4.43,.81,code,{ink:'#f8ebd2',transfer:true},faceOn)
    rounded(g,x+.083,9.21,0,14.96,2.14,1,0x292b2b,M.satin,faceOn)
    for(let i=0;i<4;i++)g.box(x+.16,8.59+i*.39,0,.14,.09,6.39,0x77746b,M.steel)
  }else{
    g.box(x+.14,11.51,0,.28,7.41,14.54,white,M.satin)
    for(const s of signs){
      g.box(x+.353,10.54,s*6.65,.34,4.53,2.14,seal,M.dark)
      for(let i=0;i<5;i++)g.box(x+.33,9.03+i*.71,s*3.89,.19,.195,2.79,black,M.dark)
    }
    g.sign(x+.309,13.87,0,8.5,1.16,'AUTOZUG  Sylt',{ink:'#154878',bg:'#eaeae2'},faceOn)
  }
  for(const z of signs){
    lens(g,bank,x+(modern?.59:.16),modern?9.21:9.22,z*(modern?6.65:6.01),modern?1.29:1.56)
    lens(g,bank,x+(modern?.59:.16),modern?11.17:9.21,z*(modern?6.65:4.23),1.14,1.14,'tail')
    // Windscreen frame follows the front rake. The rubber lip and corner
    // pillars are separate pieces, leaving a clear sightline from the cab.
    const w=b-2.11
    const bottom:V3=[head+.05,16.63,w*z],top:V3=[head-1.04,22.143,(w-.84)*z]
    g.tube(bottom,top,.44,trim)
    g.tube([head+.03,16.64,0],bottom,.263,black)
    g.tube([head-1.01,22.13,0],top,.274,black)
    g.tube([head+.07,16.71,z*(w-.176)],[head-.987,22.035,z*(w-1.037)],.221,black)
    g.tube([head-.023,17.09,z*(w-.23)],[head+.015,16.69,z*(w-.64)],.21,black)
    wiper(g,head+.012,16.78,z*2.04,z,4.31,.19)
    g.box(x-2.86,22.12,0,.432,.46,12.82,0x394041,M.interior)
  }
  g.tube([head,16.38,0],[head-1.134,22.48,0],.64,trim,M.satin)
  for(const z of signs)g.tube([head+.11,16.77,z*.33],[head-.982,22.13,z*.33],.126,black)
  g.box(head-1.51,23.37,0,1.19,1.91,2.23,0x393b3d,M.satin)
  lens(g,bank,head-.96,23.37,0,1.31)
  if(modern)g.box(xx-1.524,22.81,0,.65,1.03,13.2,0x202427,M.satin)
  dash(g,x,modern)
}

export function diesel(g:Shop,v:Vehicle,light:Fittings){
  const modern=v.shell==='oceanDE',color=modern?marine:blood,b=v.width/2,x=v.length/2-2.58
  const end=modern?x-.63:x-.3
  const mid=modern?45.23:33.62
  const beam:Ring=[5.93,x-.11,b-.34,1.52],lower:Ring=[7.81,x,b,1.72]
  const waist:Ring=[15.98,x,b,2.01],sill:Ring=[16.57,end,b-.21,1.9]
  const lintel:Ring=[22.21,end-1.084,b-1.046,1.84],lip:Ring=[22.79,end-1.21,b-1.13,1.92]
  const tile:Ring=[24.61,end-2.81,b-2.77,2.25],cap:Ring=[25.43,end-4.93,b-4.05,2.31]
  skin(g,beam,lower,chassis,M.zinc)
  skin(g,lower,waist,color,M.coach)
  skin(g,waist,sill,modern?0x21354b:color,M.lacquer)
  skin(g,sill,lintel,modern?white:color,M.coach,true)
  skin(g,lintel,lip,modern?white:color,M.coach)
  skin(g,lip,tile,modern?white:0x52565a,M.satin)
  skin(g,tile,cap,0x616368,M.zinc)
  g.face(corners(cap),0x636762,M.zinc)
  g.box(0,7.14,0,2*x-2.31,1.84,b*2-1.41,0x343738,M.satin)
  g.box(0,15.34,0,2*mid-.13,15.41,2*b-2.16,0x343735,M.interior)
  g.box(-2.77,4.21,0,25.52,5.29,14.77,0x333435,M.satin)
  for(const s of signs){
    g.box(0,6.68,b*s,2*x-4.06,.19,.19,0x827d72,M.steel)
    g.cyl(-1.39,4.37,s*7.15,3.76,20.77,seal,M.zinc,along)
    for(const u of [-7.46,-2.49,5.84])g.cyl(u,4.37,s*7.15,3.88,.51,0x4f4e4a,M.zinc,along)
    const panel:V3=[-.147*s,0,0]
    g.box(0,19.41,(b-.785)*s,mid*2.04,5.995,.37,modern?marine:0x5c5c59,M.zinc,panel)
    for(let i=0;i<11;i++){
      const w=mid*2/11
      g.box((i-5)*w,19.49,(b-.593)*s,w-.259,5.21,.21,i===2||i===5?0x363a3d:0x777772,M.satin,panel)
      if(i!==2&&i!==5)for(let j=-4;j<=4;j++)g.box((i-5)*w,19.34+.501*j,(b-.47-j*.073)*s,w-.35,.257,.127,0x393a37,M.satin,panel)
    }
    if(modern){
      for(const dx of [-31,28]){
        grill(g,dx,12,b+.024,12.32,7.26,0x53606b,s)
        for(const a of signs)g.box(dx+a*2.99,12,s*(b+.219),.68,9.1,.18,marine,M.satin,[0,0,a*.617])
      }
      g.sign(0,12.76,s*(b+.062),28.41,4.46,'AUTOZUG   Sylt',{ink:'#f3f2e4',transfer:true},sideOn(s))
    }else{
      for(const dx of [-24.55,-15.37,-5.74,13.62,23.6])grill(g,dx,12.18,b+.013,5.98,5.17,ruby,s,12)
      g.sign(3.49,12.62,s*(b+.112),3.12,2.01,'DB',{ink:'#b21a1c',bg:'#f9f0df',border:'#b21a1c',weight:900},sideOn(s))
      g.sign(3.49,9.58,s*(b+.113),7.56,1.14,v.code,{ink:'#fff6dc',transfer:true},sideOn(s))
    }
    g.sign(-mid+5.74,6.98,s*(b+.049),8.69,.665,'R  2   16,4 m    90 t',{transfer:true,ink:'#dedacc'},sideOn(s))
    for(const d of signs){
      const fx=d*(x-7.82),door=fx-3.32*d
      const wx=fx+1.34*d
      g.box(fx-3.63*d,19.38,s*(b-.686),4.11,5.93,.148,color,M.satin,panel)
      g.box(fx+4.928*d,19.38,s*(b-.686),1.412,5.93,.148,color,M.satin,panel)
      for(const t of signs){
        g.box(wx,19.38+t*2.608,s*(b-.686-t*.388),6.23,.764,.175,color,M.satin,panel)
        g.box(wx,19.38+t*2.239,s*(b-.558-t*.329),5.87,.179,.254,seal,M.satin,panel)
        g.box(wx+t*2.806,19.38,s*(b-.596),.294,4.672,.224,seal,M.satin,panel)
      }
      g.box(wx,19.36,s*(b-.595),5.58,4.43,.081,0x395062,M.glass,panel)
      g.box(fx+3.28*d,19.38,s*(b-.41),.132,4.56,.182,0x8c8880,M.satin,panel)
      g.box(door,12,s*(b+.039),4.34,8.23,.082,seal,M.dark)
      g.box(door,12,s*(b+.094),4.1,8.11,.1,color,M.coach)
      g.box(door,19.41,s*(b-.55),3.51,4.46,.252,black,M.dark,panel)
      g.box(door,19.41,s*(b-.42),3.12,4.08,.189,0x364951,M.window,panel)
      for(const t of signs){
        g.tube([door+t*2.37,8.59,s*(b+.259)],[door+t*2.37,14.5,s*(b+.259)],.146,aluminium,M.steel)
        for(const y of [8.59,14.5])g.cyl(door+t*2.37,y,s*(b+.132),.239,.427,0x878881,M.zinc,across)
      }
      g.box(door+d*1.46,12.87,s*(b+.215),.54,.14,.17,aluminium,M.steel)
      g.box(door,6.21,s*(b-.348),4.61,3.79,.82,black,M.satin)
      for(const y of [4.73,6.13,7.59])g.box(door,y,s*(b+.12),4.25,.255,1.361,0x88877d,M.steel)
    }
    g.at([0,0,0],sideOn(s),()=>driverEnd(g,x,b,s>0?light.front:light.back,v.code,modern))
  }
  roof(g,x,modern)
}
