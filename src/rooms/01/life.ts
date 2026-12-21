import { Shop,M,tint } from '../../render/workshop.ts'
import { type V3,PI } from '../../core/geometry.ts'
export {person,type Action} from './figures.ts'
const boots=0x352b25,ink=0x202837
export function bench(g:Shop,x:number,y:number,z:number,yaw=0,w=15){
  g.at([x,y,z],yaw,()=>{
    for(const a of [-5,5]){
      g.box(a,1.19,0,.79,2.36,2.85,0x40433c,M.steel)
      g.box(a,3.51,-1.36,.6,3.91,.54,0x40433c,M.steel)
    }
    for(let i=0;i<4;i++)g.box(0,2.61,i*.75-1.05,w,.44,.64,w===12?0xcda879:w===14?0x7b5036:0x976641,M.wood)
    for(let i=0;i<3;i++)g.box(0,3.64+i*.71,-1.02,w,.57,.41,w===12?0xb59163:w===14?0x654329:0x855136,M.wood)
  })
}
// Width, height and depth of the three sizes used from Sankei MP04-63.
// A small cabinet has a vertical bottle rack instead of a modern light box.
export function vending(g:Shop,x:number,y:number,z:number,red:boolean,size:'L'|'M'|'S',yaw=0) {
  const w=size==='L'?9:size==='M'?7:4.5,d=size==='S'?3.5:4.5,front=d/2
  g.kit('vending',[x,y,z],[w,12,d],()=>{
    const color=red?0x9f261f:0xe0dfd7
    g.box(0,6.24,0,w,11.52,d,color)
    g.box(0,.24,0,w-.81,.48,d-.53,0x393634,M.zinc)
    if(size==='S'){
      g.sign(0,10.42,front+.059,3.92,1.61,red?'珈琲':'牛乳',{bg:red?'#743024':'#2e5369',ink:'#fff8d2'},0,1)
      g.box(-.92,6.45,front+.047,1.43,5.96,.16,0x393b36)
      for(let k=0;k<6;k++){
        g.box(-.92,k*.95+4.09,front+.16,1.18,.75,.23,k===5?0xdcc3ac:0xf1ecdf)
        g.cyl(-.91,k*.95+4.09,front+.3,.34,.18,k%2?0x8e483e:0x688391,M.steel,[Math.PI/2,0,0])
      }
      g.box(.98,7,front+.15,1.07,1.81,.33,0x877b64,M.zinc)
      g.box(.98,7.31,front+.34,.67,.17,.09,0x242a2b)
      g.box(.98,4.14,front+.13,1.41,1.13,.25,0x302b29)
      return
    }
    const count=size==='L'?9:7,step=(w-1.12)/count
    g.box(0,8.37,front+.07,w-.74,5.88,.19,0xf7ebcc,M.glow)
    for(let k=0;k<3;k++){
      for(let i=0;i<count;i++){
        const c=[0x184673,0xb9381e,0xf5ebbd,0x6a783c,0xfdbf3a][(i+2*k+(red?2:0))%5]
        const u=(i-(count-1)/2)*step
        g.cyl(u,6.54+k*1.83,front+.28,.62,1.23,c)
        g.box(u,6.6+k*1.83,front+.59,.45,.29,.08,0xfff7ce)
        g.box(u,5.83+k*1.83,front+.54,.5,.14,.08,0xc5dfde,M.glow)
      }
      g.box(0,5.81+k*1.83,front+.27,w-1.19,.27,.43,0x858788)
    }
    g.box(0,1.73,front+.057,w-2.31,1.44,.22,0x272936)
    g.box(w/2-1.26,3.96,front+.16,1.43,1.77,.32,0x474741,M.zinc)
    g.sign(-1,3.81,front+.13,w-2.91,1.83,red?'木曽茶':'天然水',{bg:red?'#a73227':'#265288',ink:'#fffdeb'},0,1)
  },yaw).variant=size
}
export {car} from './vehicles.ts'
export function cycle(g:Shop,p:V3,yaw:number,c:number){
  g.kit('bike',p,[18,8,5],()=>{
    for(const x of [-3.61,3.61]){
      for(let i=0;i<18;i++){
        const on=(a:number):V3=>[x+Math.sin(a)*2.12,2.18+Math.cos(a)*2.12,0]
        g.tube(on(PI*i/9),on(PI*(i+1)/9),.21,0x2b2925)
        if(i%3===0)g.tube(on(PI*i/9),[x,2.18,0],.062,0xb3b2ac,M.zinc)
      }
    }
    const a:V3=[-3.61,2.18,0],b:V3=[-1.12,4.85,0],d:V3=[2.56,4.88,0],e:V3=[-.48,1.73,0]
    for(const [j,k] of [[a,b],[a,e],[b,d],[b,e],[d,e],[d,[3.61,2.18,0] as V3]])g.tube(j,k,.25,c)
    g.tube(d,[2.1,6.62,0],.29,0xa3a5a0,M.steel)
    g.tube([2.1,6.62,-1.96],[2.1,6.62,1.96],.23,ink)
    g.oval(-1.36,5.21,0,2.03,.58,1.34,boots)
    g.box(3.41,5.45,0,1.86,1.11,2.48,0x6e7777,M.zinc)
    g.box(-3.83,4.71,0,3.61,.29,2.02,c)
    g.tube([-4.86,4.59,0],[-3.61,2.21,0],.14,c)
    g.box(5.81,.36,0,6.21,.32,1.29,0x838478,M.zinc)
    g.box(-7.12,.36,0,3.77,.32,1.29,0x838478,M.zinc)
  },yaw)
}
