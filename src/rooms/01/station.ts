import { Shop,M,tint } from '../../render/workshop.ts'
import type { Stage } from '../../render/stage.ts'
import { rng,PI } from '../../core/geometry.ts'
import { stationBuilding } from './depot.ts'
import { town,median,elevation,upper } from './tracks.ts'
import { bench,person,vending } from './life.ts'
import { Nursery } from './planting.ts'
import { darkWood,sides,facadeWindow,fence } from './joinery.ts'

const deck=6.07
const plaque={bg:'#fcf8eb',ink:'#192729',stripe:'#e36e21',secondary:'Minasegawa',size:110}
const name='水 瀬 川'
function nameboard(g:Shop,x:number,z:number,high=false,dual=false){
  const w=high?18.7:21.3
  for(const q of sides){
    g.box(x+q*w/2,7.19,z,.65,14.29,.74,0x838579,M.zinc)
    g.box(x+q*w/2,.62,z,1.57,1.25,1.73,0xada797,M.concrete)
  }
  g.box(x,10.11,z,w,7.79,.84,0x676858,M.zinc)
  for(const s of dual?sides:[1]){
    g.sign(x,10.17,z+.46*s,w-.7,7.21,high?'杉　峠':name,high?{...plaque,secondary:'Sugitōge'}:plaque,s<0?PI:0,1)
  }
}
function lamp(g:Shop,stage:Stage,x:number,z:number) {
  g.cyl(x,10.63,z,.78,21.26,0x51483c,M.zinc)
  g.cyl(x,2.1,z,1.24,4.2,0x827b69,M.zinc)
  g.beam([x,20.47,z],[x,20.47,z+3.4],.51,0x534e43,M.zinc)
  g.tube([x,17.74,z],[x,20.47,z+2.91],.29,0x534e43,M.zinc)
  g.box(x,20.23,z+3.56,3.9,.8,1.64,0x726d60,M.zinc)
  g.box(x,19.68,z+3.56,3.53,.58,1.38,0xfff5d6,M.lamp)
  stage.light(g.world(x,19.61,z+3.56),-41)
}
function floor(g:Shop,w:number,d:number,island:boolean,end=false) {
  const col=island?0x908e87:0x8e8a7f
  const at=g.world(0,0,0)
  const weather=rng(Math.floor(at[0]*11.31+at[2]*19.43))
  const h=13.37
  g.box(0,-h*.5-.42,0,w-.16,h-.59,d-1,0x797369,M.concrete)
  g.box(0,-.76,0,w-.08,1.49,d,col,M.asphalt)
  for(const s of island?sides:[1]){
    const z=s*(d*.5-.52)
    g.box(0,-2.64,z,w,1.91,.82,0x695e4d,M.rock)
    for(let n=0;n<w/7.75;n++){
      const u=(n+.5)*7.75-w*.5
      if(u>w/2)break
      const trim=Math.max(0,u+3.84-w*.5)
      g.box(u-trim/2,-.42,z-s*.71,7.68-trim,.91,2.36,tint(0xbfb9a5,weather(.881,1.031)),M.concrete)
      if(!end)g.box(u,.059,z-3.52*s,7.68,.12,1.86,tint(0xe7b738,weather(.922,1.052)),M.paint)
      for(let k=0;k<3;k++){
        const off=k===1?2.58:0
        const cut=n===Math.ceil(w/7.75)-1?Math.max(0,u+off+3.79-w*.5):0
        const colour=tint(0x99968a,weather(.922,1.061))
        g.box(u+off-cut*.5,-4.91-k*3.12,z,7.58-cut,2.99,.64,colour,M.platformWall)
        if(k===1&&n===0)g.box(u-3.87+off*.5,-8.03,z,off-.16,2.99,.64,colour,M.platformWall)
        if(k===1&&n%4===1){
          g.cyl(u+off,-8.13,z+s*.333,1.06,.075,0x6a6457,M.concrete,[PI/2,0,0])
          g.cyl(u+off,-8.13,z+s*.382,.73,.065,0x292421,M.dark,[PI/2,0,0])
        }
      }
    }
    for(let i=-w*.5+2.28;i<w*.5;i+=4.12)g.box(i,.049,z-1.18*s,1.68,.07,.36,0xfff2d7)
    if(!end && island)for(let j=0;j<3;j++)g.box(0,.13,z-s*(2.99+j*.51),w-.14,.07,.114,0xf4d067)
  }
}
// One handed pair per pack. Run the local axis outwards from the platform.
// Only the 62 × 27.5 footprint is specified. The fall and masonry are visual.
function platformEnd(g:Shop,u:number){
  const end=30.96,fall=9.64,depth=(x:number)=>-Math.max(x,0)*fall/end
  const lip=0xa9a697,iron=0x908f84,mortar=0x696961
  const edge=(a:number,b:number,y:number,z:number,h:number,d:number,col:number,m:number)=>{
    const dy=depth(b)-depth(a)
    g.box((a+b)*u/2,y+(depth(a)+depth(b))/2,z,Math.hypot(b-a,dy),h,d,col,m,[0,0,u*Math.atan2(dy,b-a)])
  }
  g.box(0,-12.15,0,61.87,2.44,26.24,0x8c8a80,M.concrete)
  g.box(0,-10.84,0,61.93,.47,27.49,lip,M.concrete)
  for(const [a,b] of [[-end,0],[0,end]]){
    edge(a,b,-.55,0,1.09,26.93,0x65645f,M.asphalt)
    // Masonry rises from the same base on the level section and the incline.
    const l=u>0?a:b,r=u>0?b:a
    for(const s of sides){
      const z=12.83*s,x=s>0?l:r,k=s>0?r:l
      g.face([[x*u,-10.95,z],[k*u,-10.95,z],[k*u,depth(k)-.63,z],[x*u,depth(x)-.63,z]],mortar,M.concrete)
    }
    for(let i=0;i<5;i++)
      edge(a+i*6.192+.038,a+i*6.192+6.15,-.58,13.11,1.16,1.27,lip,M.concrete)
    for(const h of [1.19,3.28,5.37])edge(a,b,h,-12.95,.73,.71,iron,M.zinc)
  }
  for(const d of [-end,end]){
    const x=d*u,z=Math.sign(x)*12.84
    g.face([[x,-11,z],[x,-11,-z],[x,depth(d)-.67,-z],[x,depth(d)-.67,z]],lip,M.concrete)
  }
  for(let i=0;i<5;i++){
    const base=-10.67+i*1.93,upper=base+1.82
    const cut=-(base+1.22)*end/fall
    for(let j=0;j<=10;j++){
      const start=-end+5.95*j-(i%2)*2.97
      const a=Math.max(-end,start)+.07,b=Math.min(start+5.9,cut-.04,end)
      if(b-a<.15)continue
      const x=u>0?a:b,k=u>0?b:a
      g.face([[x*u,base,12.93],[k*u,base,12.93],[k*u,Math.min(upper,depth(k)-1.1),12.93],
        [x*u,Math.min(upper,depth(x)-1.1),12.93]],tint(0xa19f93,.96+.04*Math.sin(i*7.5+j)),M.concrete)
    }
  }
  for(let x=-30;x<=30;x+=6)g.box(u*x,depth(x)+2.81,-13.04,.94,6.66,1.09,iron,M.zinc)
  for(let i=0;i<7;i++)g.box((-28.63+i*4.13)*u,.036,10.29,1.68,.084,.41,0xfff4de,M.paint)
}
function canopy(g:Shop,stage:Stage,w:number,island=true) {
  const a=island?18.77:12.41,e=21.67,color=island?0x5c7770:0x716d66
  const n=island?7:4
  g.box(0,e-.99,0,w,1.23,2.28,darkWood,M.wood)
  for(let k=0;k<n;k++){
    const x=(k-(n-1)/2)*(w/n)
    g.box(x,e*.5,0,1.51,e,1.84,0x786958,M.zinc)
    g.box(x,1.36,0,2.49,2.67,2.91,0xa29e8c,M.concrete)
    g.box(x,14.33,0,1.75,.97,2.19,0x504942)
    for(const s of sides){
      g.beam([x,15.57,0],[x,e+.37,11.75*s],.84,0x71685e,M.zinc,1.02)
      g.box(x,20.33,10.3*s,12.72,.72,.83,0xf5eed5,M.lamp)
    }
    if(k%2===0)stage.light(g.world(x,19,0),-32)
    if(island&&k%3===0){
      for(const s of sides){
        g.box(x,16.86,12.94*s,5.8,5.8,.56,0x174039)
        g.sign(x,16.86,13.26*s,5.69,5.67,s===1?'２':'１',{bg:'#154338',ink:'#fff9dd'},s===1?0:PI,1)
        g.box(x,20.13,12.94*s,.37,1.68,.37,0x656358)
      }
    }
  }
  for(const s of sides) {
    g.box(0,e+1.28,a*.5*s,w,1.45,a+.2,color,M.zinc,[-s*.113,0,0])
    g.box(0,e+2.43,a*s,w+.4,1.72,1.01,tint(color,.68))
    g.box(0,e+2.84,a*s,w+.4,.43,1.21,tint(color,1.55),M.zinc)
    for(let i=2-w/2;i<w/2;i+=3.11)
      g.box(i,e+2.05,a*.5*s,.23,.39,a,tint(color,1.24),M.zinc,[-s*.113,0,0])
    for(let j=1;j<4;j++)g.box(0,e-.9+.55*j,j*a*.22*s,w,.69,.76,0x514f47)
  }
}
function kiosk(g:Shop,x:number,z:number){
  g.at([x,0,z],0,()=>{
    g.box(0,9.02,0,22,18.04,12.34,0xd7c5a5,M.plaster)
    facadeWindow(g,0,10,6.29,18.78,9.81,3,darkWood,1)
    g.box(0,6.12,7.29,20.18,.92,3.5,0x694739,M.wood)
    g.sign(0,16.45,6.37,21.92,3.21,'駅弁  ・  木曽の味',{bg:'#86372c',ink:'#fff6dc'},0,1)
    for(let i=0;i<8;i++)g.box(i*2.19-7.3,7.48,7.51,1.87,1.66,1.41,[0xb65638,0xb59953,0x33684a][i%3])
  })
}
export function buildStation(stage:Stage,g:Shop,n:Nursery){
  const r=rng(345)
  for(const i of [-2,-1,0,1]) {
    const x=124+i*248
    g.kit(i<0?'23-173':i===0?'23-171':'23-172',[x,deck,median],[248,36,42],()=>{
      floor(g,248,42,true)
      if(i>=0)canopy(g,stage,248)
      if(i===0)kiosk(g,35,0)
      if(i===1){
        g.box(0,3.14,0,34.22,6.28,10.11,0x88847b,M.concrete)
        g.box(0,6.32,0,32.4,.36,8.33,0x252925,M.dark)
        g.sign(0,5.92,5.34,24,3.71,'↙  出口　改札口',{bg:'#d99929',ink:'#202525'})
      }
      if(i<0){
        for(const u of [-78,56])lamp(g,stage,u,-2)
        for(const u of [-44,29,93])bench(g,u,0,1.33)
        nameboard(g,0,0,false,true)
        for(const u of [-20,73])n.garden(u,0,.9,11.43,4.18,true,1)
      }else{
        nameboard(g,-68,3.29,false,true)
        bench(g,-26,0,4.24)
      }
    })
  }
  for(const s of sides)g.kit('23-174',[596*s,deck,median],[200,13.37,42],()=>{
    floor(g,200,42,true,true)
    fence(g,s*92,0,0,34,6.47,0x696b65,PI/2)
    lamp(g,stage,41*s,0)
    nameboard(g,0,0,false,true)
  })
  for(let i=-4;i<=4;i++){
    const x=i*124
    if(i===0){
      const z=town-12.5-48.65
      g.kit('23-241',[0,deck,z],[124,46,97.3],()=>{
        g.at([0,0,34.9],0,()=>floor(g,124,27.5,false))
        stationBuilding(g,stage)
        for(const s of sides)g.kit('23-241',[573.5*s,0,34.9],[31,13.37,27.5],()=>{
          floor(g,31,27.5,false,true)
          fence(g,0,0,-13,31,6.66)
          fence(g,s*14.99,0,0,27.3,6.66,0xada894,PI/2)
        },0,0,['站房隨附月台端','End included with station'])
      })
    }else{
      g.kit(i===-2?'23-134':'23-133',[x,deck,town-26.25],[124,13.37,27.5],()=>{
        floor(g,124,27.5,false)
        fence(g,0,0,-13.08,124,7.27)
        if(i===-2)canopy(g,stage,124,false)
        else lamp(g,stage,-38,-10)
        bench(g,30,0,-8)
        nameboard(g,1,-8)
        n.garden(-21,0,-9,12.95,4.07,true,i+13)
        if(i===1||i===3)vending(g,47,0,-8,true,i===1?'L':'M')
      })
    }
  }
  // The hill stop uses the same extension sections with its own two ramps.
  for(const j of [-1,0,1]){
    g.kit(j?'23-133':'23-134',[350+124*j,elevation+deck,upper-26.25],[124,35,27.5],()=>{
      floor(g,124,27.5,false)
      if(j===0)canopy(g,stage,124,false)
      else {nameboard(g,0,-8,true);lamp(g,stage,-32,-8)}
      bench(g,30,0,-8)
      if(j===0)vending(g,48,0,-8,true,'S')
      fence(g,0,0,-13.1,124,6.44)
    })
  }
  for(const u of sides){
    const ramp=g.kit('23-135',[350+217*u,elevation+deck,upper-26.25],[62,13.37,27.5],()=>platformEnd(g,u))
    ramp.variant=u<0?'left':'right'
  }
  for(const [x,z,act] of [
    [-146,median+11,'camera'],[-170,median+1.33,'sit'],[-165,median+1.33,'read'],
    [-102,median+6,'bag'],[-84,median+8,'wait'],[-51,median+10,'walk'],
    [-36,median-4,'phone'],[-13,median+3,'guard'],[19,median+8,'walk'],[44,median+11,'bag'],
    [-487,median+13,'wave'],[-181,town-18,'walk'],[-94,town-34.25,'sit'],[38,town-24,'walk'],[49,town-19,'bag'],
    [107,town-22,'phone'],[133,town-17,'guard'],[507,town-19,'wave']
  ] as const)person(g,[x,deck,z],act==='sit'||act==='read'?0:act==='camera'?.42:act==='wave'?.59:r(-1.4,1.45),act,act==='wave'?0xf1c336:undefined)
  for(const [i,x] of [-455,-431,-388,-365,-327,-316,-222,71,113,121,143,168,230,241,266,292,313,356,399,420,471,481,528].entries()){
    const act=(['walk','ticket','wait','child','travel','phone','walk','bag'] as const)[i%8]
    person(g,[x,deck,median+r(6,10)],r(-1.2,1.38),act)
  }
  person(g,[349,elevation+deck,upper-17],0,'bag')
}
