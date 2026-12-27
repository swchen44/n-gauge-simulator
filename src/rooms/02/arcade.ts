import {PI,rng,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {brass,iron,sides,typeface} from './craft.ts'
import {gallery} from './aperture.ts'

const {face,rear,pitch,x}=gallery
const stone=0x928675,slate=0x6e6f69,dressed=0xc0b5a2,soot=0x5b534a,patina=0x496052
const middle=(face+rear)/2,depth=rear-face
const spring=84,high=97.1,radius=16.4,rise=10.37

// Segmental arches cast as masonry over an open insert. Both springings
// are visible: from the room at the back and, looking out, from the train.
function arch(g:Shop,u:number){
  const r=rng(u),n=19
  const crown=(a:number,z:number,d=0):V3=>[u+Math.cos(a)*(radius+d),spring+Math.sin(a)*(rise+d),z]
  const top=(a:number,z:number):V3=>[u+Math.cos(a)*radius,high,z]
  for(let j=0;j<n;j++){
    const a=PI*j/n,b=PI*(j+1)/n,key=j===9
    g.face([crown(a,face),crown(a,rear),crown(b,rear),crown(b,face)],tint(soot,r(.93,1.11)),M.ashlar)
    for(const s of sides){
      const z=s<0?face:rear
      g.face([crown(a,z),crown(b,z),top(b,z),top(a,z)],s<0?stone:0x887964,M.ashlar)
      const zf=z+s*(key?1.76:1.14),h=key?3.32:2.41
      const c=tint(key?0xd0c0a6:dressed,r(.85,1.1))
      const q=a+.003,t=b-.003
      g.face([crown(q,zf,-.23),crown(t,zf,-.23),crown(t,zf,h),crown(q,zf,h)],c,M.concrete)
      g.face([crown(q,zf,h),crown(t,zf,h),crown(t,z,h),crown(q,z,h)],tint(c,.85),M.concrete)
      g.face([crown(q,zf,-.23),crown(t,zf,-.23),crown(t,z),crown(q,z)],tint(c,.74),M.concrete)
      for(const v of [q,t])g.face([crown(v,zf,-.23),crown(v,zf,h),crown(v,z,h),crown(v,z)],soot,M.concrete)
    }
  }
  // Recessed step in the back wall with a cast air grille and four
  // diagonal steel hangers supporting the access walk.
  g.box(u,26.32,face+17.17,33.13,67.31,23.31,slate,M.ashlar)
  g.box(u,62.83,middle,33.1,6.32,depth,stone,M.ashlar)
  g.box(u,65.6,middle,33.18,.98,depth+.08,0x958c7e,M.concrete)
  g.box(u,45.48,face+5.38,13.76,7.89,.81,iron,M.steel)
  for(let j=-3;j<=3;j++)g.box(u,45.48+j*.91,face+4.69,13.22,.34,1.26,patina,M.zinc,[.351,0,0])
  for(const s of sides){
    g.box(u+7.7*s,63.21,face-1.11,2.03,3.77,4.73,soot,M.ashlar)
    g.beam([u+7.7*s,54.58,face+5.62],[u+7.7*s,64.09,face-6.94],.86,patina,M.steel)
    g.box(u+7.7*s,64.32,face-1.06,1.1,.92,13.99,iron,M.zinc)
  }
  g.box(u,65.09,face-3.44,40.19,1,7.57,patina,M.steel)
  for(let i=0;i<6;i++)g.box(u,65.8,face-.72-1.14*i,39.87,.51,1.09,0x775339,M.wood)
}

function pier(g:Shop,u:number,edge:boolean){
  const w=edge?9.64:7.2
  g.box(u,45,middle,w,104.2,depth,stone,M.ashlar)
  g.box(u,25,face+.11,w+.71,64.62,4.92,slate,M.ashlar)
  g.box(u,57.22,face-.33,w+1.79,3.69,6.18,dressed,M.concrete)
  g.box(u,60.3,face-.44,w+.78,3.04,5.44,stone,M.ashlar)
  for(const t of sides){
    const z=t===1?rear:face
    for(let i=0;i<5;i++){
      g.box(u,67.68+3.26*i,z+.431*t,w-.08,3.16,1.17,tint(dressed,i%2?.84:.94),M.concrete)
    }
    g.box(u,82.77,z+.68*t,w+1.49,1.63,1.43,0xb0a394,M.concrete)
    g.box(u,83.86,z+.7*t,w+1.92,.55,1.99,dressed,M.concrete)
  }
  g.box(u,65.17,face-3.56,w+.49,1.97,7.81,stone,M.concrete)
}

function walk(g:Shop,stage:Stage){
  const r=rng(922)
  for(let j=-2;j<=2;j++)arch(g,x+j*pitch)
  for(let i=0;i<=5;i++){
    const u=x+(i-2.5)*pitch
    pier(g,u,!i||i===5)
    g.box(u,80.77,face-2.03,.71,.61,3.21,iron,M.zinc)
    g.cyl(u,79.63,face-3.29,.266,2.63,iron,M.zinc)
    g.shape('cone',u,78.64,face-3.29,2.87,.87,2.87,patina,M.zinc)
    g.oval(u,77.95,face-3.29,1.92,1.31,1.92,0xffdfa5,M.lamp)
    if(i>0&&i<5)stage.light([u,77.84,face-3.29],20)
  }
  for(let j=-10;j<=10;j++){
    const u=x+j*10
    g.box(u,68.43,face-7,.42,6.49,.47,patina,M.steel)
    g.box(u,65.39,face-7.12,1.12,1.14,.64,iron,M.zinc)
    g.cyl(u,65.39,face-7.51,.373,.21,brass,M.zinc,[PI/2,0,0])
  }
  for(const y of [68.54,71.72])g.tube([x-100,y,face-7],[x+100,y,face-7],.367,patina,M.zinc)
  for(const t of sides){
    const u=x+100*t
    for(const y of [68.54,71.72])g.tube([u,y,face-7],[u,y,face],.367,patina,M.zinc)
    g.cyl(u,89.74,face-1.37,1.28,40.41,patina,M.zinc)
    for(const h of [72.41,86.64,101.1])g.cyl(u,h,face-1.37,1.61,.7,iron,M.steel)
  }
  g.box(x,101.82,middle+.14,210,9.46,depth-.64,stone,M.ashlar)
  for(let j=-10;j<=10;j++){
    const u=x+j*10
    g.box(u,97.91,face-.47,9.92,1.57,2.17,tint(dressed,r(.86,1.04)),M.concrete)
    g.box(u,106.59,face+.83,9.96,1.51,5.13,tint(dressed,r(.82,.97)),M.concrete)
  }
  g.box(x,107.5,middle-.14,212,.91,depth+2.01,patina,M.zinc,[-.033,0,0])
  g.tube([x-105,106.8,face-1.98],[x+105,106.8,face-1.98],1.46,patina,M.zinc)
  g.box(x,102.16,face-.98,60.37,6.99,2.07,iron,M.zinc)
  g.sign(x,102.15,face-2.06,59.82,6.61,'F E L S G A L E R I E',{bg:'#f0e4c7',ink:'#313738',font:typeface,border:'#765b3e',size:72},PI)
  for(const t of sides){
    g.box(x+84*t,102.15,face-.37,11.47,6.08,1.22,0xb7a483,M.concrete)
    g.sign(x+84*t,102.15,face-1.07,11.14,5.74,t<0?'1908':'III',{ink:'#453a30',bg:'#c3b199',font:typeface,size:44},PI)
  }
}

export function arcade(g:Shop,stage:Stage){
  const part=g.catalog.add('fenster',[x,-7,middle-3.63],[212,115.8,depth+8.36],1,PI,undefined,'A-fenster')
  part.materials=[{sku:'masonry',qty:.0338},{sku:'stripwood',qty:1.18},{sku:'wire',qty:.62}]
  g.use(part,()=>walk(g,stage))
}
