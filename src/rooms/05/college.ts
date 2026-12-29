import {PI,type V3} from '../../core/geometry.ts'
import {M} from '../../render/workshop.ts'
import {Builder,brass,green,ink,lit,stone,slate,cream,oxid,lamp,random,tree,person} from './builder.ts'

const pale=0xe1c59a,block=0xb39972,roof=0x384951

function lancet(g:Builder,x:number,y:number,z:number,w:number,h:number,light=false){
  // Paired narrow lights below a pointed, two-centred arch.
  g.at(x,y,z,0,()=>{
    const spring=h-.86*w
    g.box(0,spring*.5,0,w+2,spring,2.2,0x9d835c)
    g.box(0,spring*.5,1,w,spring,1.41,light?lit:0x614523,0,light?'glow':M.window)
    g.box(0,spring*.5,1.74,1.14,spring,.92,stone)
    g.box(0,spring*.56,1.82,w,.93,.81,stone)
    g.box(0,.53,.7,w+4,2.11,4,pale)
    for(const t of [-1,1]){
      const point=(i:number):V3=>[t*w*(Math.cos(i*PI/12)-.5),spring+w*Math.sin(i*PI/12),1.62]
      for(let i=0;i<4;i++){
        g.rod(point(i),point(i+1),2.37,pale)
        g.shop.face([[0,spring,1.32],point(i),point(i+1)],light?0xf8bf6c:green,light?M.lamp:M.window)
      }
      g.box(t*w*.52,spring*.5,1,1.48,spring+1,2.6,pale)
    }
    g.box(0,spring,1.94,w,1.2,.67,stone)
    g.box(0,spring+w*.3,2,w*.28,w*.28,1,brass,[0,0,PI/4])
  })
}
function flag(g:Builder,x:number,y:number,z:number,c:number){
  g.cyl(x,y+23,z,1.41,46,brass)
  g.orb(x,y+47,z,2.82,brass)
  for(let j=0;j<8;j++){
    const p=(i:number,t:number):V3=>[x+4.33*i,y+37+t*(7-i*.43)+2.1*Math.sin(i*.95),z+3.2*Math.sin(i*.82)]
    g.shop.face([p(j,1),p(j+1,1),p(j+1,-1),p(j,-1)],j===3?0xd2ae53:c,M.tweed)
  }
}
function tower(g:Builder,x:number,z:number,tall:boolean){
  const h=tall?178:124,r=tall?39:31
  g.at(x,132,z,0,()=>{
    g.place('oct',0,h/2,0,2*r,h,2*r,block,0,'ashlar')
    for(const y of [5,60,h-18,h-8,h])g.place('oct',0,y,0,2*r+5,4,2*r+5,pale)
    for(let k=0;k<8;k++)g.at(0,0,0,k*PI/4,()=>{
      lancet(g,0,14,r*.925,11.7,38,k%2===0)
      lancet(g,0,67,r*.925,14.2,tall?60:32,k!==3)
      if(tall)g.cyl(0,142,r*.937,12.4,3,green,[PI/2,0,0])
      const a=r*.383,u=r*.922
      g.cyl(a,h*.5,u,3.48,h+11,pale)
      g.cyl(a,h-7,u,6.47,13,stone)
      g.place('cone',a,h+8,u,6.4,20,6.4,roof)
      g.orb(a,h+18,u,1.76,brass)
      for(const s of [-1,1])g.box(s*r*.194,h+3.3,r*.961,r*.22,6.8,4.1,pale)
    })
    if(tall){
      g.place('cone',0,h+44,0,r*1.94,95,r*1.94,slate,0,'slate')
      for(let j=0;j<8;j++){
        const a=j*PI/4
        g.rod([r*.9*Math.sin(a),h,r*.9*Math.cos(a)],[0,h+91,0],1.13,oxid)
      }
      g.orb(0,h+92,0,5.34,brass)
      g.rod([0,h+91,0],[0,h+109,0],1.06,brass)
    }else flag(g,0,h+2,0,x>4000?green:0x9e4333)
  })
}

function bed(g:Builder,x:number,z:number,w:number,d:number){
  const r=random(x+z)
  g.box(x,132.11,z,w,1.32,d,0x849357,0,M.flock)
  for(const s of [-1,1]){
    g.box(x,134.32,z+s*d/2,w,5.2,5.1,0x4f6834,0,M.hedge)
    g.box(x+s*w/2,134.32,z,5.1,5.2,d,0x52663c,0,M.hedge)
  }
  for(let i=0;i<20;i++){
    const u=x+r(-.441,.441)*w,v=z+r(-.373,.373)*d
    g.place('leaf',u,135.77,v,r(7,13),r(4,11),r(6,14),[0x8c663e,0xb67a45,0xd89d50,0x5d763f,0x627330][i%5],0,M.hedge)
  }
}

export function faculty(g:Builder){
  for(const x of [3614,4386]){
    tower(g,x,836,true)
    tower(g,x,1074,false)
  }
  // A Gothic frame for the instruments and saloons.
  for(const x of [3787,4225]){
    for(const side of [-1,1]){
      const u=x+side*98
      g.box(u,198,848,42,128,25,block,0,'ashlar')
      g.place('spire',u,287,849,48,54,35,roof)
      g.cyl(u,316,849,1.65,19.32,brass)
      g.orb(u,327,849,4,brass)
      for(let i=-1;i<=1;i++)lancet(g,u+i*11,189,861,8,50,true)
      for(const k of [-1,1]){
        g.box(u+k*20,202,862,4.1,141,6.32,pale)
        g.place('spire',u+k*20,281,862,6.34,19.31,6.34,slate)
      }
      g.box(u,181,862,41,3.6,4,cream)
      g.box(u,253,862,41,3.6,4,cream)
      g.enamel(u,245,863.55,22,5.6,'✦    ✦    ✦')
    }
  }
  for(const [x,s] of [[3652,-1],[4356,1]]){
    g.at(x-s*67,132,1003,-s*PI/2,()=>{
      for(let i=-2;i<=2;i++)lancet(g,i*21,17,0,13,75,i%2===0)
      g.box(0,97,1,124,4.31,7.1,cream)
    })
    // Buttresses and stepped gable on the quadrangle side.
    for(let j=-3;j<=3;j++){
      const h=106-4*Math.abs(j)
      g.box(x+j*21,132+h*.5,1068,4.6,h,8,pale)
      g.place('spire',x+j*21,139+h,1068,6,14,8,slate)
    }
    for(const k of [-1,1])g.rod([x+69*k,245,1067],[x,278,1067],3.48,pale)
    g.cyl(x,254,1067,16.3,2.3,green,[PI/2,0,0])
    g.cyl(x,254,1068,12.44,1.77,lit,[PI/2,0,0],'glow')
    bed(g,x-s*180,1036,152,91)
  }
}

export function courtyard(g:Builder){
  const r=random(850)
  for(const x of [3688,4304])bed(g,x,1161,111,51)
  // Thin stone hoops in the paving, concentric with the spinning orrery.
  for(const d of [55,61,91]){
    for(let i=0;i<48;i++){
      const point=(k:number):V3=>[4004+d*Math.cos(k*PI/24),132.23,1133+d*Math.sin(k*PI/24)]
      g.rod(point(i),point(i+1),1.33,d===61?brass:0x7f6c57)
    }
  }
  for(let j=0;j<12;j++){
    const a=j*PI/6
    g.box(4004+78*Math.sin(a),132.29,1133+78*Math.cos(a),6,.53,6,ink,a+PI/4)
  }
  for(const x of [3789,4187]){
    for(let j=0;j<12;j++){
      const u=x+(j-5.5)*31
      for(const z of [1220,1270]){
        g.cyl(u,134.71,z,8.5,5.86,stone)
        g.cyl(u,138.1,z,6.84,1.8,pale)
        g.cyl(u,167.2,z,7.81,2.99,pale)
        if(z===1220){
          g.cyl(u,153,z,5,43,pale)
          for(const s of [-1,1])g.rod([u,156,z],[u+s*12,171,z],5,stone)
        }
      }
      g.box(u,181,1279,29,3.2,1.76,0xe5c592)
      g.box(u,190,1274,7.76,7.22,8,stone)
      g.box(u,193.9,1274,8.61,1.3,8.5,pale)
      if(j%2===0){
        g.cyl(u,167,1246,.52,14,ink)
        g.place('oct',u,160,1246,4.1,6.66,4.1,lit,0,'glow')
        g.light(u,160,1246,38)
      }
    }
    for(let j=0;j<5;j++){
      const u=x-142+71*j
      if(Math.abs(u-4151)>31)person(g,u,132.13,1298+r(-13,12),[0x804137,0x353948,green][j%3],r(0,6),j%2===0)
    }
    // A hanging indigo banner faces the lake on each side of the arch.
    for(const s of [-1,1]){
      const u=x+s*160
      g.box(u,162,1278,12.46,28,.78,0x28394c,0,M.tweed)
      g.box(u,175,1278,19.87,.85,1.1,brass)
      g.box(u,164,1278.5,5.6,5.6,.73,brass,[0,0,PI/4])
      g.box(u,151.65,1278.51,12.8,1.56,.53,brass)
    }
  }
  // Gatehouse around the open central sight line from the landing.
  for(const s of [-1,1]){
    const x=3988+s*20
    g.place('oct',x,174,1246,17,84,17,stone,0,'ashlar')
    g.place('oct',x,208,1246,19,4,19,pale)
    g.place('cone',x,236,1246,21,51,21,slate,0,'slate')
    g.orb(x,262,1246,3.78,brass)
    lancet(g,x,163,1254,7,27,true)
    g.rod([x,156,1256],[3988,180,1256],4,stone)
    g.box(4170+s*52,111.1,1443,1.2,1.2,210,brass,[.27,0,0])
    for(let j=0;j<25;j++){
      const z=1550-j*8.75,y=71+j*2.52
      g.cyl(4170+s*51.99,y+4.7,z,1.43,9.36,stone)
    }
    flag(g,4170+68*s,132,1324,s===1?0x8d352c:green)
  }
  g.box(3988,184,1246,33,12,26,pale,0,'ashlar')
  g.clock(3988,197,1262,13.44)
  g.enamel(3988,183,1260,28.5,4.8,'TIDEMERE')
  for(const x of [3600,4395])for(let j=0;j<5;j++)tree(g,r,x+r(-11,12),132,1125+j*35,r(47,97))
  for(const x of [3715,3930,4137,4333])for(let j=0;j<11;j++)
    tree(g,r,x+r(-65,65),132,r(550,666),r(56,98))
  for(const x of [3691,3854,4047,4255,4394])for(let j=0;j<4;j++){
    const v=x+r(-29,29),z=r(1376,1463)
    if(v<4098||v>4240)tree(g,r,v,62,z,r(59,97))
  }
  for(const x of [3764,3911,4061,4266,4390])lamp(g,x,132,1312,22)
}

export function stationTrim(g:Builder){
  for(const x of [3804,3961]){
    for(let j=0;j<5;j++){
      const u=x-56+j*28
      g.box(u,98,1545.05,1.16,24.71,1,green)
      g.box(u,99,1545.1,16.13,1,1,green)
      g.box(u,85,1545,18.37,2.16,3,pale)
      g.box(u,111,1545,18.96,2.13,3,stone)
      g.box(u,75,1543,20,6.16,1.1,0x633e2a,0,M.wood)
    }
    for(const s of [-1,1]){
      for(const y of [73,78,111,118])g.cyl(x+s*69,y,1597,5.31,2.27,brass)
      g.rod([x+s*69,119,1597],[x+s*69,119,1545],3.41,green)
      g.rod([x+s*2,118,1606],[x+s*27,140,1606],1.79,green)
      for(let i=1;i<8;i++)g.rod([x+s*i*9,120,1605],[x+s*i*9,152-i*3.73,1605],.79,green)
      g.box(x+s*69,71.66,1597,7,2.7,7,stone)
      g.rod([x+s*42,120,1589],[x+s*42,109,1589],.61,blackIron)
      g.orb(x+s*42,107,1589,4.6,lit,'glow')
      // Platform benches, with gaps for the entrance to each shelter.
      g.box(x+s*33,76,1553,28,1.48,4.7,0x8f5731,0,M.wood)
      g.box(x+s*33,79.65,1550.46,28,5.31,1,0x895936,0,M.wood)
      for(const t of [-1,1])g.box(x+s*33+t*9,73.49,1553,1.1,5,3.74,green)
    }
    g.cyl(x,156,1606,1.2,10,green)
    g.orb(x,161,1606,3.08,brass)
    g.rod([x,152,1606],[x,124,1606],1.77,brass)
    g.place('oct',x,137,1606,9.3,1.51,9.3,brass,[PI/2,0,0])
  }
  for(const [x,z] of [[3669,1580],[4051,1585],[4278,1573]]){
    for(let i=0;i<3;i++){
      const v=x+8*i,h=i===1?7:5
      g.box(v,71.24+h*.5,z,7.41,h,5.21,i===2?0x452e2a:0x965530,0,M.wood)
      for(const t of [-1,1])g.box(v+t*2.26,71.24+h*.5,z,.41,h+.11,5.32,brass)
    }
  }
}
const blackIron=0x252321
