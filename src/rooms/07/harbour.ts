import {PI,type V3} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {ivory,ink,red} from './town.ts'
import {sea} from './land.ts'

const yellow=0xd49735,steel=0x6c7777,blue=0x273b4a,grey=0x858789,sides=[-1,1]
function hold(g:Shop){
  const stations=[[-360,23,7],[-336,57,1],[-279,67,0],[191,67,0],[269,58,1],[337,31,9],[361,.5,14]]
  const layers=[[-8,.78],[9,.89],[12,.91],[45,1],[50,1]]
  for(const k of sides){
    for(let j=1;j<stations.length;j++){
      const point=(u:number,t:number):V3=>{
        const [x,w,h]=stations[u],[y,f]=layers[t]
        return [x,y+h*f,k*w*f]
      }
      for(let t=0;t<4;t++)g.face([point(j-1,t),point(j,t),point(j,t+1),point(j-1,t+1)],[0x97372a,0xb7543c,blue,ink][t],M.satin)
      const a=point(j-1,4),b=point(j,4)
      g.face([a,b,[b[0],b[1],0],[a[0],a[1],0]],steel,M.zinc)
      for(const h of [1,6])g.tube([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.46,ivory,M.steel)
      const count=Math.ceil((b[0]-a[0])/14)
      for(let n=0;n<count;n++)g.cyl(a[0]+n*(b[0]-a[0])/count,a[1]+n*(b[1]-a[1])/count+3,a[2]+n*(b[2]-a[2])/count,.56,6,ivory,M.steel)
    }
    g.sign(0,26,67.39*k,199,18.8,'N O R D H A V',{ink:'#fff6db',transfer:true,font:'Georgia'},k===1?0:PI)
    for(let i=0;i<12;i++){
      const x=i*5.85+163
      g.box(x,39,66.38*k,3,1,.43,ivory)
    }
  }
  g.box(-360,24,0,.94,60,46,blue,M.satin)
  // Seven open hatch coamings and their corrugated covers.
  for(let j=0;j<7;j++){
    const x=-176+67*j
    g.box(x,53,0,61,6.67,92,red,M.zinc)
    g.box(x,56.47,0,58,1.12,87,0x302a27,M.dark)
    if(j!==3)for(let k=-8;k<=8;k++)g.box(x+k*3.47,59.61,0,3.39,k%2?4.92:5.42,91,0x8e4236,M.zinc)
    else{
      for(let m=-1;m<=1;m++)g.shape('boulder',x,57.24,m*24,54,12,38,0x4c413b,M.crushed)
    }
  }
  for(let l=0;l<5;l++){
    const w=l===4?52:45,d=l===4?125:76,y=61+14*l
    g.box(-277,y,0,w,15,d,ivory,M.satin)
    for(const k of sides){
      g.box(-275,y-6,k*d/2,w+7,1.2,4,grey,M.zinc)
      for(let j=-2;j<=2;j++)g.box(-277+j*7.82,y+2.5,k*d/2,4.09,4.72,.74,0x4b6b73,M.window)
      const n=l===4?7:4
      for(let j=-n;j<=n;j++)g.box(-277+k*w/2,y+2.5,j*8,.73,5.36,6.34,0x3b5961,M.window)
    }
  }
  g.box(-277,125,0,58,2,127,ivory,M.snowRoof)
  for(const x of [-286,-275,-264]){
    g.cyl(x,142,0,1.13,x===-275?39:28,ivory,M.steel)
    for(const y of [134,141])g.box(x,y,0,.74,.57,19,ivory,M.steel)
  }
  g.box(-323,91,0,22,68,24,red,M.satin)
  g.box(-323,125,0,23,13,25,ink,M.satin)
  for(const k of sides)g.oval(-300,81,k*48,24,10,11,0xec6621,M.satin)
  for(const x of [-196,249,328]){
    g.cyl(x,88,0,1.61,71,ivory,M.zinc);g.oval(x,124,0,3.7,4,3.7,0xffc670,M.lamp)
    for(const s of sides)g.tube([x,119,0],[x-9,55,s*38],.52,steel,M.cable)
  }
}
function boat(g:Shop,k:number){
  g.oval(0,1.23,0,91,17,31,k?0xb03923:blue,M.satin)
  g.oval(0,7,0,82,8,29,ivory,M.satin)
  g.box(-9,16.42,0,26,14,18,ivory,M.wood)
  for(const s of sides)for(let j=-1;j<=1;j++)g.box(-9+j*6.5,18.58,s*9,5.05,4.73,.73,0x456682,M.window)
  g.box(-9,24,0,31,2.3,21,red,M.snowRoof)
  g.cyl(-7,33,0,1.2,19,steel,M.zinc)
  for(const s of sides)g.tube([-7,40,0],[26,9,9*s],.43,ink,M.cable)
  g.oval(30,12,0,5,4,6,yellow)
}
export function docks(stage:Stage,g:Shop){
  g.kit('of-ship',[-1432,sea,1057],[720,164,135],()=>hold(g))
  g.kit('of-jetty',[-1440,sea,914],[880,142,107],()=>{
    g.box(0,123,0,880,27,107,0x777879,M.concrete)
    g.box(0,137,0,880,2.44,107,0x666b6a,M.snowRoof)
    for(let j=-10;j<=10;j++){
      const x=j*42.6
      for(const z of [-37,31])g.cyl(x,53,z,14.28,121,steel,M.zinc)
      g.box(x,54,53,16,109,11,ink,M.dark)
      g.cyl(x,139,42,5.44,6.31,yellow,M.zinc)
      g.cyl(x,142,42,7.12,1.52,yellow,M.zinc)
      g.box(x,127.5,54,39,3,1.6,j%2?yellow:ink)
      if(j<10)g.beam([x,13,31],[x+42.6,109,31],3.4,steel,M.zinc)
    }
    for(const k of sides)for(const j of sides)g.tube([k*310,52,142+21*j],[k*421,142,45],1.04,0xa09168,M.cable)
  })
  g.kit('of-port',[-1407,-7,947],[328,159,225],()=>{
    for(const x of sides)for(const z of [-56,0]){
      g.box(32*x,1,z,14,7,17,steel,M.steel)
      g.beam([32*x,2,z],[18*x,87,z+8],4.8,yellow,M.zinc)
      g.beam([28*x,19,z],[18*-x,79,z+8],2.92,yellow,M.zinc)
    }
    for(const y of [41,78]){
      g.box(0,y,-20,61,3.64,61,yellow,M.steel)
      for(const k of sides)g.box(29*k,y+7,-20,.53,.61,61,ink,M.steel)
    }
    g.box(-22,89,-20,22,17,26,ivory,M.zinc)
    g.box(-22,92,-6,21,6,2,0x35576b,M.window)
    for(const k of sides){
      g.beam([k*10,139,-21],[k*10,72,-23],4,yellow,M.zinc)
      for(const v of [-94,108])g.tube([k*10,136,-22],[k*10,93,v],1.17,steel,M.cable)
      for(const y of [83,99])g.box(k*11,y,6,2.05,2.08,219,yellow,M.zinc)
      for(let j=0;j<21;j++)g.beam([k*11,83+j%2*16,-103+10.39*j],[k*11,99-j%2*16,-92.61+10.39*j],1.35,yellow,M.steel)
      g.oval(k*10,139,-21,3,4,3,0xff4d17,M.lamp)
      g.box(262*k,22,-56,16,44,42,ink,M.zinc)
    }
    g.box(0,91,4,19,5.1,222,ink,M.steel)
    g.box(0,80,110,17,16,17,red,M.zinc)
    g.box(0,47.4,-56,715,12.6,31,0x898789,M.zinc)
    for(let i=-5;i<=5;i++){
      g.box(i*65,22,-56,4.18,45,24,0x5a686f,M.steel)
      g.oval(i*65,54,-41,4.14,4.6,4,0xffbf66,M.lamp)
    }
  })
  for(const x of [-1690,-1419,-1172])stage.light([x,33,915],82)
  for(const [j,[x,z,a]] of [[160,858,.54],[284,1087,2.53],[516,787,-1.11]].entries())
    g.kit('of-boat',[x,sea,z],[91,44,31],()=>boat(g,j),a)
}
