import * as T from 'three'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {cast,M,Shop,tint} from '../../render/workshop.ts'
import {height,sea,quay,promontory,townPad,summitPad} from './land.ts'
import {nearest} from './tracks.ts'
// Each whorl consists of individual curved sprays. The needle mask is
// shared with the mountain rooms, including the shadow and pick passes.
for(let j=0;j<4;j++){
  const points:number[]=[],uv:number[]=[],index:number[]=[],random=rng(88+j*234)
  function spray(a:number,h:number,r:number,width:number,drop:number,twist:number){
    const start=points.length/3
    for(let along=0;along<3;along++)for(let across=0;across<3;across++){
      const t=along*.5,q=across-1
      const w=q*width,x=t*r
      const y=h-drop*(1.32*t-.32*t*t)-Math.abs(w)*.196+w*twist+Math.sin(PI*t)*.035
      points.push(Math.cos(a)*x-Math.sin(a)*w,y,Math.sin(a)*x+Math.cos(a)*w)
      uv.push(across*.5,t)
      if(across*along){
        const i=start+3*along+across
        index.push(i-4,i-3,i-1,i-3,i,i-1)
      }
    }
  }
  for(let level=0;level<15;level++){
    const u=level/14,y=-.27+u*.746
    const n=Math.round(9.1-4.2*u)
    for(let k=0;k<n;k++){
      const a=2*PI*k/n+level*2.37+random(-.194,.192)
      const r=(.515-.433*u)*(j%2?1.08:.954)*random(.82,1.16)
      spray(a,y+random(-.023,.021),r,r*random(.54,.81),random(.09,.153)-.054*u,random(-.19,.19))
      if((level+k)%3===0)spray(a+.16,y+.022,r*.92,r*.42,.058-u*.081,random(-.46,.43))
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  cast('of-fir'+j,geo)
}
export function fir(g:Shop,x:number,z:number,h:number,seed:number){
  const w=Math.min(h*(.373+.056*Math.sin(seed*.71)),(nearest(x,z).d-20)/1.06)
  const y=height(x,z)
  g.kit('25087',[x,y,z],[w,h,w],()=>{
    g.shape('cone',0,h*.423,0,h*.027,h*1.061,h*.027,0x4b3529,M.wood)
    g.shape('of-fir'+(seed%4),0,h*.491,0,w,h,w,tint(0x173626,.83+.28*Math.sin(seed)),M.bough,seed*.927)
    g.shadow(0,.22,0,w*.94,w*.8,.67)
  })
}
function birch(g:Shop,x:number,z:number,h:number,seed:number){
  const rnd=rng(seed)
  g.kit('of-birch',[x,height(x,z),z],[h*.361,h,h*.361],()=>{
    const shift=rnd(-2.3,2.3),p:V3=[shift,h*.47,1.1]
    g.tube([0,-4,0],p,1.55,0xc3bbae,M.wood,'cone')
    g.tube(p,[shift,h*.89,1],1.03,0x816759,M.wood,'cone')
    for(let j=0;j<9;j++){
      const i=j/9,t=2.4*j,r=h*(.21-i*.125),u:V3=[shift+Math.cos(t)*r,h*(.49+i*.415),Math.sin(t)*r]
      g.tube([shift,(i*.42+.32)*h,1],u,.77,0x766251,M.wood,'cone')
      for(const k of [-1,1])g.tube(u,[u[0]+k*3.95,u[1]+h*.101,u[2]+k*2.8],.39,0x644e42,M.wood,'reed')
    }
  })
}
function deer(g:Shop,x:number,z:number,a:number,size:number,buck:boolean){
  const hide=buck?0x725647:0x87685a,white=0xe6dfce
  g.kit('of-deer',[x,height(x,z),z],[13*size,13*size,5*size],()=>g.scale(size,size,size,()=>{
    g.oval(0,6.53,0,9.03,4.94,3.81,hide,M.tweed)
    g.oval(-3.71,6.78,0,2.24,3.61,3.2,white,M.tweed)
    g.oval(3.72,8.3,0,3.01,5.99,2.59,0xb39d85,M.tweed,[0,0,-.51])
    g.oval(5.199,10.44,0,3.2,2.07,2.04,hide,M.tweed,[0,0,-.14])
    g.oval(6.73,10.11,0,1.17,.91,1.29,0x3c302c,M.dark)
    for(const k of [-1,1]){
      g.oval(5.71,10.88,.802*k,.332,.32,.31,0x232121,M.polished)
      g.oval(4.34,11.24,k*1.27,.89,1.35,.64,hide,M.tweed,[.82*k,0,.56])
      for(const v of [-1,1]){
        const d=2.7*v,m=d-.52*k*v
        g.tube([d,6.12,k*1.07],[m,2.16,k*1.22],1.32,hide,M.tweed,'cone')
        g.tube([m,2.21,k*1.22],[m+.34*v,-.37,k*1.37],.57,0x4b4139,M.tweed)
        g.oval(m+.49*v,.27,k*1.37,1.15,.81,.77,0x322a23,M.dark)
      }
      if(buck){
        const horn:V3[]=[[4.95,11,.53*k],[4.8,12.36,1.32*k],[3.41,13.7,2.5*k],[4.1,15.41,2.77*k],[5.43,15.96,2.48*k]]
        for(let j=0;j<4;j++){
          const p=horn[j]
          g.tube(p,horn[j+1],.41-.047*j,0x604731,M.wood)
          if(j)g.tube(p,[p[0]+1.1,p[1]+1.18,p[2]+k*.34],.26,0x614b34,M.wood)
        }
      }
    }
    g.shadow(0,.13,0,14,6,.55)
  }),a)
}
export function forest(g:Shop){
  const rnd=rng(2771)
  let count=0
  for(let j=0;j<5280&&count<914;j++){
    const x=rnd(-2659,2659),z=rnd(-1183,1164)
    if(townPad(x,z)||summitPad(x,z)||quay(x,z)||promontory(x,z)||z< -899&&x>347&&x<1190)continue
    const y=height(x,z)
    if(y<sea+25||y>261||x> -1457&&x< -880&&z< -423&&z> -939)continue
    if((x< -118&&x> -710&&z>625&&z<822)||nearest(x,z).d<55||Math.abs(height(x+7,z)-height(x-7,z))>12||Math.abs(height(x,z+7)-height(x,z-7))>12)continue
    if(Math.cos(.007*x-.011*z)+Math.cos(.012*z+.006*x)<-.5)continue
    if(y>194||rnd()<.22)birch(g,x,z,rnd(32,69),j)
    else fir(g,x,z,rnd(80,120),j)
    count++
  }
  for(let j=0;j<16;j++)fir(g,1140+j*32,174+rnd(-35,10),rnd(80,111),j)
  for(let j=0;j<8;j++)fir(g,260+25*j,-1021-rnd(0,104),rnd(80,116),j)
  for(const [i,[x,z,a]] of [[1380,278,2.8],[1404,258,1.98],[1452,251,2.18],[1461,287,1.1],[1418,284,2.1],[1491,227,-1.2]].entries())
    deer(g,x,z,a,i===3?.64:1,i===0||i===4)
  const x=1333,z=309
  g.kit('of-fox',[x,height(x,z),z],[8,3.4,2],()=>{
    const m=M.ermine,c=0x7b614b
    g.oval(0,1.8,0,4.62,2.5,1.67,c,m)
    g.oval(2,2.81,0,2.21,2.11,1.85,c,m)
    g.oval(3.03,2.62,0,1.21,.71,1.05,0x36281e,M.tweed)
    for(const k of [-1,1]){
      g.shape('reed',1.64,3.74,.53*k,.71,1.03,.61,c,m)
      g.oval(2.61,3.14,.647*k,.26,.27,.26,0x26242b,M.polished)
      for(const l of [-1,1])g.cyl(l*1.35,.77,k*.64,.44,2.01,c,m)
    }
    g.oval(-3.11,1.03,0,3.85,1.41,1.69,c,m,[0,0,.36])
  },2.27)
}
