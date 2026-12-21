import type { Vehicle } from '../../core/types.ts'
import { Shop,M,tint,mix } from '../../render/workshop.ts'
import { PI,type V3 } from '../../core/geometry.ts'
import { signs,sideOn,faceOn,along,across,rubber,black,aluminium,seal,brass,knuckle,lens,rounded,wiper,css,pilot,pickups,radiator,underbody,type Bulb,type Fittings } from './machine.ts'
import { steam,tender } from './steam.ts'
import { wrap } from './drivers.ts'
import { shell } from './cabs.ts'

const dark=0x2c2d2d,iron=0x484847,pale=0xeae5d1,cream=0xf3e5c1,orange=0xe7591c,blue=0x223b5d,white=0xf5f5ef
function hopper(g:Shop,v:Vehicle,f:Fittings){
  const e=v.length/2-2.8,z=v.width/2-.13
  g.box(0,7.22,0,2*e,1.73,17.1,0x333436,M.zinc)
  g.box(0,14.76,0,2*e-4.17,8.58,2*z-.64,0x3a3b3e,M.satin)
  for(const q of signs){
    const u=q*(e-2)
    g.box(q*(e-1.4),13.44,0,.71,11.94,2*z-.42,iron,M.satin)
    g.box(q*(e-2.93),19.56,0,3.97,.5,2*z,0x454545,M.steel)
    g.box(0,16.19,z*q,2*e-2.91,6.63,.59,dark,M.coach)
    g.box(0,12.62,z*q,2*e-2.29,.55,.87,0x515254,M.zinc)
    g.box(0,19.49,z*q,2*e-1.84,.39,.88,0x505254,M.steel)
    g.face([[-e+1,12.6,q*z],[e-1,12.6,q*z],[e-1,6.99,q*6.63],[-e+1,6.99,q*6.63]],0x333537,M.satin)
    for(let i=-5;i<=5;i++){
      const x=i*6.77
      g.beam([x,6.92,6.67*q],[x,12.62,q*(z+.13)],.53,iron,M.steel,.67)
      if(i%2!==0)g.box(x,16.03,q*(z+.27),.61,6.31,.59,iron,M.steel)
    }
    g.sign(-q*11.79,15.56,q*(z+.4),18.52,2.39,'幸福水泥公司',{bg:'#2d3033',ink:'#f2f0e5',weight:600,size:31},sideOn(q))
    g.sign(q*9.34,15.61,q*(z+.4),8.53,3.1,'P35BH',{bg:'#2b2b2e',ink:'#e4e2dc',secondary:String(2000+Number(v.code.at(-1))),size:38},sideOn(q))
    g.sign(-q*25.1,16.38,q*(z+.41),3.31,3.66,'幸',{bg:'#843229',ink:'#211d18',size:29},sideOn(q))
    g.sign(25.61*q,14.82,q*(z+.38),4.24,1.39,'35 t',{bg:'#303032',ink:'#d9d7d1',size:24},sideOn(q))
    for(const x of [-11.71,11.71]){
      g.box(x,5.16,0,16.67,3.46,11.18,0x39393a,M.dark)
      g.box(x,3.43,0,10.19,.39,12.21,iron,M.steel)
    }
    g.at([0,0,0],sideOn(q),()=>{
      for(const r of signs)g.tube([e-.32,7.81,r*6.91],[e-.32,19.24,r*6.91],.66,0x545457,M.zinc)
      const p=(i:number):V3=>[e+.58,15.58+Math.cos(i*PI/9)*1.98,Math.sin(i*PI/9)*1.98]
      for(let j=0;j<18;j++){
        g.tube(p(j),p(j+1),.32,pale,M.satin)
        if(j%3===0)g.tube([e+.58,15.58,0],p(j),.22,pale,M.zinc)
      }
      g.cyl(e-.1,15.58,0,.68,1.67,pale,M.zinc,along)
      for(const r of signs)lens(g,q>0?f.front:f.back,e-.98,8.31,r*5.12,.81,.81,'tail')
    })
  }
  const n=Number(v.code.at(-1))
  for(let i=-15;i<=15;i++)for(let j=-4;j<=4;j++){
    const p=(a:number)=>.5+.5*Math.sin(413.43*i+99.32*j+57.74*a+n*7.46)
    const m=1.6+1.69*p(2)
    const x=i*2.08+p(0),y=19.44+1.06*Math.sin(x*.25+n)-.073*j*j+p(1)*.83
    g.shape('bead',x,y,j*1.76,m,1.23+p(3),m,tint(0xa9a8a1,.71+.46*p(4)),M.grit,i+j*91)
  }
}

function hood(g:Shop,x:number,y:number,z:number,w:number,h:number,turn:number,glass=true){
  const texture=glass?M.glass:M.polished
  g.at([x,y,z],turn,()=>{
    g.box(0,0,0,w,h,.19,0x233448,texture)
    for(const q of signs){
      g.box(0,q*h/2,.04,w+.29,.31,.43,black,M.lacquer)
      g.box(q*w/2,0,.04,.29,h+.26,.42,black,M.lacquer)
    }
    g.box(.01,0,.16,.18,h,.19,aluminium,M.steel)
  })
}
function shunter(g:Shop,v:Vehicle,f:Fittings){
  const e=v.length/2-2.8,ochre=0xea881d,z=7.74
  g.box(0,5.91,0,2*e,4.21,14.01,iron,M.dark)
  g.box(0,7.12,0,2*e,.92,z*2,black,M.satin)
  g.box(-4.51,11.51,0,14.86,8.47,15.21,ochre,M.coach)
  g.box(-4.51,21.83,0,16.61,1.69,16.46,0x545650,M.zinc)
  g.box(-4.51,22.82,0,16.39,.71,16.07,0x8d918c,M.satin)
  for(const q of signs){
    const w=q>0?16.22:9.18,x=q>0?11.04:-16.34
    g.box(x,11.09,0,w,7.72,10.96,ochre,M.coach)
    g.box(x,15.04,0,w+.16,.63,11.25,tint(ochre,1.08),M.satin)
    hood(g,-4.51,18.49,q*7.64,11.71,5.64,sideOn(q))
    for(const r of signs){
      g.box(-4.51+r*6.74,18.48,q*6.91,1.38,6.1,1.38,ochre)
      g.box(-4.51+r*6.94,18.49,q*3.18,.39,5.27,5.64,0x234052,M.polished)
    }
    for(let i=0;i<3;i++)g.box(-4.51,6.07-i*1.61,q*7.36,6.48,.41,1.84,iron,M.zinc)
    g.sign(-4.51,11.89,q*7.65,6.7,2.43,'D 10',{bg:'#25282a',ink:'#ffd484',border:'#c09549',size:34},sideOn(q))
    for(let i=0;i<8;i++)g.box(8+i*1.04,11.14,q*5.52,.51,3.56,.33,0x6a4528,M.zinc)
    g.at([0,0,0],sideOn(q),()=>{
      const bank=q>0?f.front:f.back
      pilot(g,e+.13,true,15.49,4.7,7.02)
      knuckle(g,e-.81)
      const u=q>0?19.21:21.21
      g.box(u,11.25,0,.44,5.68,8.33,seal,M.zinc)
      for(let i=0;i<7;i++)g.box(u+.27,9.21+i*.69,0,.21,.19,7.42,0x997956,M.zinc)
      for(const s of signs){
        g.tube([e-.48,7.26,s*6.79],[e-.48,14.51,s*6.79],.33,pale,M.zinc)
        lens(g,bank,e-.43,8.49,s*6.89,.84,.84,'tail')
      }
      g.tube([e-.48,14.51,-6.79],[e-.48,14.51,6.79],.31,pale,M.satin)
      g.cyl(u,16.16,0,2.21,1.89,seal,M.satin,along)
      lens(g,bank,u+1,16.16,0,1.67)
    })
  }
  g.cyl(6.33,18.61,0,1.53,7.06,seal,M.zinc)
  g.cyl(6.33,22.01,0,2.12,.68,black,M.dark)
}

function diesel(g:Shop,v:Vehicle,f:Fittings){
  const g12=v.shell==='g12',e=v.length*.5-2.8,c=v.shell==='rorange'?0xf06519:g12?0x233655:blue
  const z=8.34,cab=g12?20.01:28.46,h=g12?23.32:17.77
  const slot=5.16,u=e-2.15
  g.box(0,7.41,0,2*e,2.19,z*2.08,0x312f2c,M.satin)
  g.box(0,8.64,0,2*e,.61,2.12*z,0x504d48,M.zinc)
  // Main tank and twin air reservoirs between the 3-axle trucks.
  g.box(0,4.29,0,v.pivot-31,4.83,13.92,0x333637,M.dark)
  for(const s of signs)g.cyl(0,5.11,s*6.79,2.91,v.pivot-31,iron,M.satin,along)
  // Long engine hood behind the cab.
  const a=-u,b=cab-8.11,l=b-a
  g.box((a+b)*.5,16.12,0,l,14.97,11.09,c,M.lacquer)
  g.box((a+b)*.5,23.77,0,l,.68,10.36,tint(c,.977),M.satin)
  g.box((a+b)*.5,24.14,0,l,.53,8.58,tint(c,.82),M.satin)
  g.box(cab,11.75,0,16.41,6.29,z*2,c,M.coach)
  g.box(cab,24.75,0,17.55,1.37,z*2+.58,c,M.coach)
  for(const q of signs){
    g.box(cab,25.82,3.93*q,17.37,.83,8.67,tint(c,.91),M.satin,[-q*.12,0,0])
    for(const w of signs)g.box(cab+w*7.47,19.44,q*(z-.81),1.42,10.23,1.46,c,M.coach)
    g.box(cab,16.82,q*(z-.27),15.33,4.09,.64,c,M.coach)
    hood(g,cab,21.05,q*z,13.29,5.91,sideOn(q))
    g.sign(cab-.31,12.19,q*(z+.071),5.41,1.54,v.code,{bg:css(c),ink:'#f1f0db',size:26},sideOn(q))
    g.box(cab,15.79,q*(z+.083),16.43,1.53,.19,pale,M.coach)
    for(const w of signs){
      g.box(cab+w*8.06,17.47,0,.55,6.51,2*z,c,M.coach)
      g.box(cab+w*8.21,21.85,3.68*q,.55,5.17,7.24,0x244153,M.polished)
      g.box(cab+w*8.28,22.12,q*3.16,.57,4.68,.24,seal,M.zinc)
    }
    for(let i=0;i<12;i++){
      const x=a+(i+.5)*l/12
      g.box(x,15.98,q*5.56,l/12-.133,12.76,.17,tint(c,1+(i%3-1)*.038),M.coach)
      g.box(x+l/24-.54,13.49,q*5.73,.28,.86,.21,iron,M.steel)
      const n=i<5?7:4
      for(let j=0;j<n;j++)g.box(x,21.63-j*.56,q*5.77,l/12-.74,.27,.183,0x182435,M.satin)
    }
    // Sweeping waist stripe, stepping down below the radiator mesh.
    const line=(x:number,y:number):V3=>[x,y,q*5.894]
    const stop=a+11.25
    for(const [x1,y1,x2,y2] of [[a,10.86,stop,10.86],[stop,10.86,stop+7.71,15.76],[stop+7.71,15.76,b,15.76]]){
      g.face([line(x1,y1-.76),line(x2,y2-.76),line(x2,y2+.76),line(x1,y1+.76)],pale,M.coach)
    }
    const rail=(x:number,y:number):V3=>[x,y,q*8.59]
    for(const [x,y] of [[a+3.26,a+11.03],[b-6.12,b-.92],[cab+9.19,e-1.53]]){
      g.tube(rail(x,9.04),rail(x,15.22),.236,0x6f7068,M.steel)
      g.tube(rail(x,15.22),rail(y,15.22),.236,0x6f7068,M.steel)
      g.tube(rail(y,15.22),rail(y,8.94),.236,0x6f7068,M.steel)
    }
    for(let j=0;j<3;j++){
      g.box(e-2.69,6.14-1.61*j,q*7.72,3.76,.43,1.78,iron,M.steel)
      g.box(3.26+j*3.89,23.76,q*3.26,3.86,1.53,1.21,tint(c,.81),M.zinc)
    }
  }
  // Short hood and high or low forward sight line.
  const tip=cab+8.06
  g.box((tip+u)/2,(h+8.9)*.5,0,u-tip,h-8.9,2*slot,c,M.coach)
  g.box((tip+u)/2,h+.16,0,u-tip,.36,2*slot-.46,tint(c,.92),M.satin)
  for(const q of signs){
    const color=pale
    g.box((tip+u)/2,15.78,q*(slot+.043),u-tip,1.52,.12,color,M.coach)
    const edge=(j:number,f:number):V3=>[u+.075,11.47+4.23*Math.sqrt(j*.1)+f,q*j*slot*.1]
    for(let j=0;j<10;j++)g.face([edge(j,-.68),edge(j,.81),edge(j+1,.81),edge(j+1,-.68)],color,M.coach)
    g.sign(g12?u+.057:cab+8.69,g12?20.46:23.28,q*3.15,3.24,1.49,v.code,{bg:'#0e171f',ink:'#f1e9cb',border:'#676b6a',size:26},faceOn)
    lens(g,f.front,u+.18,g12?22.28:16.24,q*3.89,.94,.94,'tail')
    for(let i=0;i<3;i++)g.box(-u-.09,13.06+i*1.46,0,.23,.19,3.26,0x444b50,M.zinc)
  }
  const x=g12?u:cab+8.5
  for(const y of [20.72,22.53]){
    lens(g,f.front,x+.26,y,0,1.47)
    g.at([0,0,0],PI,()=>lens(g,f.back,u+.17,y,0,1.42))
  }
  for(const s of signs)g.at([0,0,0],sideOn(s),()=>{
    pilot(g,e+.087,true,17.4,6.11,8.64)
    knuckle(g,e-.68)
  })
  for(const x of [a+7.72,a+17.46,a+28.04]){
    g.cyl(x,24.57,0,8.55,.64,iron,M.zinc)
    g.cyl(x,24.91,0,7.76,.28,0x242523,M.dark)
    for(let k=0;k<13;k++)g.box(x,25.17,0,.172,.22,7.76,0x555455,M.steel,k*PI/13)
  }
  g.cyl(b-7.26,24.81,0,2.96,2.1,seal,M.zinc)
}

function electricCab(g:Shop,v:Vehicle,e:number,q:number,b:Bulb[]){
  const db=v.shell==='db',darkNose=v.shell==='sunrise',tosh=v.shell==='toshiba'
  const wide=v.shell==='stadler',pp=v.shell==='pphead',ge=darkNose||v.shell==='ge'
  const z=v.width/2,a=e-7.63,blackish=0x181d23
  const c=db?0xc92732:darkNose?0x1d2023:wide||pp?white:orange
  if(pp){
    shell(g,e,12.22,false,[
      [3.44,4.86,2.81,7.46,2.18,0x5c5753],[6.06,6.43,.64,z-.22,3.03,0x807774],
      [6.48,7.03,.33,z,3.12,0x982e21],[6.96,7.48,.21,z,3.08,white],
      [9.71,12.41,0,z,3.11,orange],[10.32,12.49,.11,z,3.01,orange],[13.6,14.16,.67,z,2.85,white],
      [18.11,18.86,1.91,z,2.7,white],[21.44,21.46,3.01,z-.44,2.48,white],
      [23.82,23.86,4.52,z-1.59,2.04,white],[25.07,25.17,6.43,3.92,1.66,white]
    ])
    for(const s of signs){
      g.at([e-1.19,16.94,s*3.71],[0,0,.27],()=>{
        rounded(g,.043,0,0,6.79,5.29,.87,seal,M.satin,faceOn)
        rounded(g,.122,0,0,6.44,4.93,.78,0x213444,M.polished,faceOn)
      })
      wiper(g,e-.96,14.57,s*4.26,-s,3.41,.27)
      lens(g,b,e-.026,8.96,s*4.37,1.45)
      lens(g,b,e-.078,8.96,s*5.77,1.11,1.11,'tail')
    }
    rounded(g,e-2.72,21.17,0,3.64,1.64,.78,0x282728,M.lampLens,[0,PI/2,0])
    knuckle(g,e-.67)
    return
  }
  if(ge){
    const upper=darkNose?blackish:cream
    wrap(g,a,e,[
      [6.48,.01,z-.24,c],[11.82,.03,z,c],[15.38,.03,z,upper],[15.7,.078,z,upper],
      [21.88,2.18,z,upper],[23.24,2.51,z-.22,upper],[24.68,3.44,z-2.18,upper],[25.17,4.27,z-4.81,upper]
    ],1.09,.11)
    for(const s of signs){
      g.at([e-.901,18.91,s*4.13],[0,0,.324],()=>{
        rounded(g,.04,0,0,7.58,5.46,.61,0x383736,M.satin,faceOn)
        rounded(g,.12,0,0,7.21,5.04,.51,0x233844,M.polished,faceOn)
      })
      wiper(g,e-.13,16.34,s*5.82,-s,4.27,.33)
      g.sign(e+.072,14.16,4.66*s,4.18,1.65,v.code,{bg:'#1c2023',ink:'#f3e8d7',size:32},faceOn)
      lens(g,b,e-1.77,23.41,s*.94,1.67)
      lens(g,b,e-2.36,22.91,s*6.28,.71,.71,'tail')
      if(!darkNose||q<0){
        const band=(i:number,f:number):V3=>[e+.019-.121*(i/14)**2,8.49+6.26*(i/14)**.65+f,s*i*.581]
        for(let j=0;j<14;j++)g.face([band(j,-.5),band(j,.72),band(j+1,.72),band(j+1,-.5)],cream,M.coach)
      }
    }
    g.box(e-2.47,23.54,0,1.14,2.58,4.28,darkNose?orange:cream,M.coach)
    if(darkNose&&q>0){
      g.box(e+.039,11.01,0,.19,8.96,2.8,orange,M.coach)
      g.box(e-1.19,19.24,0,.14,7.63,.62,orange,M.coach,[0,0,.326])
    }
    pilot(g,e+.04,!darkNose,17.51,4.87,7.02)
  }else if(db){
    wrap(g,a,e,[
      [6.24,.45,z-.27,c],[11.52,0,z,c],[14.88,.65,z,c],[21.78,3.42,z,c],[23.16,3.92,z-.86,c],[24.8,5.31,z-2.65,c]
    ],.88,.16)
    g.box(e+.04,12.47,0,.11,2.19,14.47,white,M.coach,[0,0,.18])
    g.sign(e+.18,12.43,0,3.64,1.79,'DB',{size:31,border:'#be2832',bg:'#f7f1e1',ink:'#bd2331'},faceOn)
    g.sign(e+.084,9.71,0,5.41,.91,'101 003-2',{size:27,ink:'#fff3eb',bg:'#c92732'},faceOn)
    for(const s of signs){
      g.at([e-1.93,18.12,s*3.77],[0,0,.374],()=>{
        rounded(g,.025,0,0,7.35,5.41,.26,black,M.lacquer,faceOn)
        rounded(g,.097,0,0,7,5.01,.23,0x20323d,M.polished,faceOn)
      })
      wiper(g,e-.64,15.45,5.57*s,-s,3.52,.402)
      rounded(g,e-.08,9.34,5.92*s,3.06,1.77,.23,iron,M.zinc,faceOn)
      lens(g,b,e-.041,9.32,5.24*s,1.14)
      lens(g,b,e-.041,9.32,6.64*s,.93,.93,'tail')
      g.cyl(e+.51,5.4,s*5.66,1.26,2.31,seal,M.satin,along)
      g.box(e+1.74,5.4,s*5.66,.41,1.81,3.21,0x3c4143,M.steel)
    }
    lens(g,b,e-4,22.42,0,1.31)
    pilot(g,e-1.65,false,17,3.66,6.6)
  }else{
    const trim=tosh?blackish:c
    wrap(g,a,e,[
      [6.61,.42,z-.18,c],[10.48,.06,z,c],[13.41,.26,z,trim],
      [15.16,.43,z,blackish,trim],[21.63,1.63,z,blackish,trim],[23.08,2.06,z-.17,blackish,trim],[25.04,3.36,z-2.1,trim]
    ],1.55,.41)
    g.at([e-.84,18.23,0],[0,0,.184],()=>{
      rounded(g,.051,0,0,15.64,7.03,tosh?1.71:.72,black,M.satin,faceOn)
      rounded(g,.148,0,0,14.48,5.68,.49,0x243746,M.polished,faceOn)
      g.box(.19,.27,0,.08,5.67,.109,seal,M.zinc)
      g.sign(.281,2.14,-4.97,3.42,.87,v.code,{size:27,ink:'#f3f1e1',bg:'#252e38'},faceOn)
    })
    for(const s of signs){
      wiper(g,e-.11,15.32,s*4.96,-s,3.32,.201)
      rounded(g,e-.038,10.94,s*5.91,4.02,2.21,.39,rubber,M.zinc,faceOn)
      lens(g,b,e+.022,10.98,s*5.61,1.8,1.34,'head',false)
      lens(g,b,e+.022,10.98,s*7.16,.74,.94,'tail',false)
      lens(g,b,e-1.45,22.87,s*.69,1.17,1.1,'head',false)
    }
    g.sign(e-.1,11.37,0,3.01,1.06,'臺 鐵',{size:26,ink:wide?'#293237':'#ffead8',bg:css(c)},faceOn)
    pilot(g,e-.91,false,16.18,4.33,6.48)
    if(wide){
      g.box(e-.09,7.64,0,.51,3.51,7.81,seal,M.zinc)
      for(let i=-2;i<=2;i++)g.box(e+.22,7.64+i*.54,0,.12,.29,7.32,black,M.dark)
    }
  }
  knuckle(g,e-.56)
}

function electric(g:Shop,v:Vehicle,f:Fittings){
  const e=v.length*.5-2.8,z=v.width/2
  const db=v.shell==='db',night=v.shell==='sunrise',ge=v.shell==='ge'||night,wide=v.shell==='stadler'
  const tosh=v.shell==='toshiba',pp=v.shell==='pphead',twin=!pp
  const c=db?0xc92732:night?0x1d2023:wide||pp?white:orange
  const top=db?c:night?0x202327:ge?cream:wide?white:pp?white:orange
  const cut=pp?12.22:7.63,extent=e-cut
  underbody(g,v,3.69)
  for(const d of signs){
    if(twin||d===v.direction)g.at([0,0,0],sideOn(d),()=>electricCab(g,v,e,d===v.direction?1:-1,d>0?f.front:f.back))
    else{
      g.box(d*(e-6.09),15.77,0,12.21,16.89,2*z,c,M.coach)
      g.box(d*(e-.33),14.71,0,1.52,12.98,9.11,seal,M.satin)
      g.box(d*(e-5.97),24.73,0,12.12,.76,15.11,0x848681,M.zinc)
    }
  }
  // Two end cabs with actual apertures on the window side. Keep the
  // equipment room bulkhead behind the cab on the single engines.
  const center=extent-(pp?5:7.31)
  g.box(0,15.51,0,center*2,16.81,2*z-.09,c,M.coach)
  g.box(0,14.06,0,extent*2,1.64,2*z-.81,iron,M.interior)
  for(const q of signs){
    const y=ge?15.52:13.87
    g.box(0,(y+7.01)*.5,q*(z-.26),2*extent,y-7.01,.54,c,M.coach)
    g.box(0,(24.1+y)*.5,q*(z-.26),2*center,24.1-y,.55,top,M.coach)
    g.box(0,23.04,q*(z-.25),2*extent,2.09,.58,top,M.coach)
    g.box(0,7.46,q*z,2*extent,.67,.17,db?iron:tint(c,.72),M.zinc)
    if(ge&&!night){
      g.box(0,15.79,q*z,2*extent,.38,.146,orange,M.coach)
      g.box(0,14.87,q*z,2*extent,.23,.147,cream,M.coach)
    }
    if(pp){
      g.box(0,12.11,q*z,extent*2,4.52,.19,orange,M.coach)
      g.box(0,9.18,q*z,extent*2,.35,.18,0xba2e1f,M.coach)
    }
    if(db)g.box(0,7.28,q*z,2*extent+.41,2.91,.29,iron,M.satin)
    if(wide){
      g.box(0,12.36,q*z,2*center,5.31,.16,0x7d878c,M.satin)
      g.box(0,10.48,q*z,2*center,.29,.21,white,M.coach)
    }
    for(const d of signs){
      const x=d*(extent+center)*.5
      g.box(x,15.18,q*(z-.26),extent-center,1.41,.58,top,M.coach)
      hood(g,x,18.97,q*z,extent-center-.36,6.13,sideOn(q))
      g.box(x-d*2.12,17.66,q*3.19,1.05,4.33,3.07,0x404958,M.seat)
      g.box(x+.18,15.79,q*3.1,3.51,.92,3.39,0x404958,M.seat)
      const u=d*(center-3.79)
      g.box(u,15.17,q*(z+.072),5.71,14.95,.21,seal,M.zinc)
      g.box(u,15.17,q*(z+.17),5.49,14.63,.18,c,M.coach)
      g.box(u,18.94,q*(z+.23),5.49,7.36,.14,top,M.coach)
      rounded(g,u,18.55,q*(z+.366),3.43,5.17,.47,rubber,M.satin,sideOn(q))
      rounded(g,u,18.55,q*(z+.402),2.94,4.73,.37,0x1d374a,M.polished,sideOn(q))
      g.tube([u+d*2.07,10.77,q*(z+.44)],[u+d*2.07,15.19,q*(z+.44)],.15,aluminium,M.steel)
      for(let j=0;j<3;j++)g.box(u,6.88-j*1.28,q*(z-1.81),4.61,.314,2.01,0x686664,M.zinc)
    }
    if(!night&&!db)for(let i=-3;i<=3;i++){
      const w=(center-8.51)/3.5,low=wide?14.91:pp?14.68:tosh?19.21:18.31
      const x=i*w
      g.box(x,15.62,q*(z+.042),.116,14.97,.14,tint(c,.79),M.zinc)
      if(!wide||i<2){
        g.box(x,(low+22.61)*.5,q*(z+.064),w-.81,22.61-low,.17,tint(top,.74),M.satin)
        for(let j=low+.3;j<22.61;j+=.59)g.box(x,j,q*(z+.19),w-1.04,.21,.19,wide||pp?0x3a4142:tint(top,.86),M.zinc)
      }
    }
    if(night){
      const x=-e*.56*q
      g.face([[x-12,7.88,q*(z+.11)],[x+15,7.88,q*(z+.11)],[x+q*5.44,10.89,q*(z+.11)],[x-8,10.89,q*(z+.11)]],orange,M.coach)
    }
    g.sign(0,db?11.64:10.94,q*(z+.162),db?7.61:6.11,1.46,v.code,{bg:css(c),ink:night?'#e17631':wide||pp?'#222936':'#fff1d9',size:31},sideOn(q))
  }
  const roof=night?0x494949:ge?0xe1c477:0x83827e
  g.box(0,24.42,0,2*extent,.99,2*z-1.91,roof,M.zinc)
  g.box(0,25.09,0,2*extent-.33,.49,2*z-5.18,roof,M.satin)
  for(const q of signs)g.box(0,24.23,q*(z-.81),2*extent,.73,2.78,top,M.coach,[q*.47,0,0])
  if(wide){
    for(const u of [-24,0,24])radiator(g,u,25.12,0,21.43,12.98,0x686b6b,2)
    for(const q of signs)g.tube([-42,25.34,q*6.87],[42,25.34,q*6.87],.54,0xb64936,M.satin)
  }else{
    pickups(g,v,25.12)
    if(!pp)radiator(g,0,25,0,19,11,roof,2)
    for(const q of signs){
      g.tube([-extent+1.1,25.48,6*q],[extent-1.1,25.48,6*q],.28,tint(roof,.58),M.steel)
      g.cyl(q*(extent-4.31),25.84,2,2.12,1.41,0x93928a,M.zinc)
      g.cyl(q*(extent-4.31),26.89,2,.52,1.84,0xa59f8f,M.steel)
    }
  }
}
export function locomotive(g:Shop,v:Vehicle,t:Fittings){
  switch(v.shell){
    case 'pacific':case 'puff':return steam(g,v,t)
    case 'tender':return tender(g,v,t)
    case 'hopper':return hopper(g,v,t)
    case 'ten':return shunter(g,v,t)
    case 'rblue':case 'rorange':case 'g12':return diesel(g,v,t)
    default:return electric(g,v,t)
  }
}
