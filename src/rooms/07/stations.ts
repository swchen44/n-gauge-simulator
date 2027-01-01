import * as T from 'three'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import type {Update} from '../../render/rails.ts'
import {depot,katterat,front,rear,summit} from './tracks.ts'
import {cottage,lantern,guest,ivory,oak,ink} from './town.ts'

const red=0x9d3029,sides=[-1,1]
const posts=[-284,-149,70,263]
function bench(g:Shop,x:number,z:number){
  for(const k of sides)for(const s of sides)g.box(x+k*6,1.41,z+1.3*s,.71,3.1,.7,ink,M.zinc)
  for(const k of [-1,0,1]){
    g.box(x,3.14,z+k*1.33,16,1,1.25,oak,M.wood)
    g.box(x,5.63+k*.96,z-1.9,16,.86,.86,oak,M.wood)
  }
  for(const k of sides)g.box(x+k*6.1,5,z-2,.58,4.72,.74,ink,M.steel)
}
function platform(stage:Stage,g:Shop,mountain:boolean){
  const x=mountain?katterat:depot,y=mountain?summit[0]:0,z=mountain?rear[0]:front
  const k=mountain?-1:1,w=mountain?710:783,surface=y+4.15
  g.kit('of-platform',[x,surface,z+k*43],[w,15,52],()=>{
    g.box(0,-8,0,w,14.2,52,0x848079,M.platformWall)
    g.box(0,-.53,0,w,1,52,0x8f8980,M.snowRoof)
    for(let j=0;j<w/11-1;j++)g.box(-w*.5+5.5+11*j,-4,-k*25.89,10.87,7.91,.58,0x686460,M.wood)
    g.box(0,.032,-k*23.31,w,.23,5.22,0xb8aca1,M.concrete)
    g.box(0,.187,-k*21.29,w,.09,.78,0xf6c439,M.satin)
    for(let m=0;m<w-26;m+=13.5)g.box(-w*.5+15+m,.184,-k*23.4,12.74,.062,.66,0xe8e0c8,M.satin)
    for(const b of [-240,-103,104,234])g.at([b,0,k*16.3],k>0?PI:0,()=>bench(g,0,0))
    for(const s of sides)if(!mountain||s===1){
      for(let j=0;j<=16;j++)g.box(s*(w/2-11-9*j),3.7,k*25.17,.56,8,.65,ink,M.steel)
      for(let j=0;j<2;j++)g.box(s*(w/2-83),3.68+j*3.57,k*25.17,144,.49,.72,ink,M.snowRoof)
    }
  })
  for(const a of posts)lantern(stage,g,[x+a,surface,z+59*k],1)
  for(const s of sides){
    const px=x+s*196
    g.kit('of-stop',[px,surface,z+k*47],[55,22,3],()=>{
      for(const t of sides)g.box(21*t,9,0,.84,18,.88,ink,M.zinc)
      g.box(0,15.7,0,55,10.76,1.34,ink,M.satin)
      g.box(0,21.33,0,56,.97,2.2,0x59554d,M.snowRoof)
      for(const t of sides){
        g.sign(0,17.34,t*.724,54,6.25,mountain?'KATTERAT':'NARVIK',{ink:'#fffbf2',bg:'#133451',weight:700},t>0?0:PI)
        g.sign(0,12.27,t*.724,54,3.67,mountain?'GÁTTERAK   ·   373 m':'O F O T B A N E N',{ink:'#153447',bg:'#e8e5db'},t>0?0:PI)
      }
    })
  }
  const rnd=rng(mountain?436:221)
  for(let j=0;j<(mountain?16:26);j++){
    const px=x+rnd(-319,319),dz=rnd(25,52)
    if(mountain&&px<x+30&&Math.abs(dz-31)<6||Math.abs(Math.abs(px-x)-196)<6)continue
    guest(g,[px,surface+.13,z+k*dz],(k===1?PI:0)+rnd(-.66,.56),j,(['wave','ticket','wait','bag','phone','walk','camera'] as const)[j%7])
  }
  // Narvik is a compressed town station. Katterat retains the red clapboard
  // station and adjacent low service wing of the mountainside stop.
  const h=mountain?45:48,centre=mountain?-938:758
  g.kit(mountain?'of-katterat':'of-narvik',[x,surface-.37,centre],[mountain?166:328,86,93],()=>{
    const heading=mountain?0:PI
    g.at([0,0,0],heading,()=>{
      cottage(g,mountain?109:214,h,82,mountain?red:0xa2442f,31,true)
      for(const s of sides){
        const xx=s*(mountain?68:136)
        g.at([xx,0,-4],0,()=>cottage(g,mountain?29:66,25,54,mountain?0xb63b31:0xb69467,43,true))
      }
      // A projecting timber entrance with an inset board and roof lights.
      const w=mountain?47:129
      g.box(0,20.32,52,w+6,1.84,21.82,0x61382b,M.wood)
      g.box(0,21.57,52,w+7,1.21,22,0x464440,M.snowRoof)
      for(const k of sides){
        for(const x of [w/2,w/3]){
          g.box(k*x,9.9,60,.96,20.1,1.01,ivory,M.wood)
          g.beam([k*x,15.72,60],[k*x,20,55.36],.97,ivory,M.wood)
        }
        g.oval(11.4*k,18.65,55,3.7,1.65,3.74,0xffc869,M.lamp)
      }
      g.box(0,25.39,61,w*.84,8,2.11,red,M.wood)
      g.sign(0,25.45,62.13,w*.82,6.93,mountain?'KATTERAT':'N A R V I K',{ink:'#fff9ea',bg:'#892b21',font:'Georgia',border:'#ecdcc6'})
      g.box(0,29.85,61.2,w*.84+1.2,.95,3.65,0x715749,M.snowRoof)
      g.cyl(0,35.92,42.21,11,2.2,ink,M.zinc,[PI/2,0,0])
      g.cyl(0,35.92,43.39,9.87,.36,0xffdfa3,M.clock,[PI/2,0,0])
      g.box(0,-.56,29,mountain?166:332,1,76,0x8c7763,M.snowRoof)
    })
  })
  stage.light([x,surface+18,centre-55*k],68)
  if(mountain){
    g.kit('of-house',[1034,surface-6,-965],[115,54,61],()=>cottage(g,115,34,61,0xba8d44,78))
    g.kit('of-house',[1098,surface-6,-1079],[78,49,48],()=>cottage(g,78,32,48,0x923629,30))
  }
}
export const deckY=107.4
function terrace(stage:Stage,g:Shop,updates:Update[]){
  const y=102.15,rnd=rng(163)
  g.kit('of-deck',[500,deckY,-1079],[188,23,124],()=>{
    for(const a of [-1,0,1])for(const k of [-1,0,1])g.box(a*82,-12,k*55,5.49,23,5.49,oak,M.wood)
    g.box(0,-2.9,0,188,3.54,124,oak,M.wood)
    for(let i=0;i<41;i++)g.box(0,-.58,3.02*(i-20),188,1.1,2.944,tint(oak,rnd(.86,1.15)),M.snowRoof)
    for(const k of sides){
      for(let i=0;i<8;i++)g.box(k*92,3.5,-60+i*17.1,1.69,9.6,1.76,oak,M.wood)
      for(let i=0;i<12;i++)if(k===1&&i>6&&i<10)continue
        else g.box(-92+i*16.71,3.5,k*60,1.73,9.6,1.71,oak,M.wood)
      for(const h of [3.5,7.87]){
        g.box(k*92,h,0,1.81,1.2,122,oak,M.snowRoof)
        g.box(0,h,-60,186,1.2,1.81,oak,M.snowRoof)
        g.box(-42,h,60,102,1.2,1.81,oak,M.snowRoof)
        g.box(75,h,60,34,1.2,1.81,oak,M.snowRoof)
      }
    }
    bench(g,-71,37)
    // Sloping boardwalk between platform, fire and terrace. The walk
    // samples its actual change of height instead of flying over steps.
    g.box(64,-12.23,134,122,13.93,150,0x827265,M.snowRoof)
    g.box(34,-6.63,117,84,2.6,116,0x766552,M.snowRoof)
    g.box(124,-6.57,193,149,2.55,38,0x86745e,M.snowRoof)
    g.box(34,-3.48,81,31,1.72,39.91,0x846b55,M.wood,[.132,0,0])
    for(let i=0;i<14;i++)g.box(34,-.23-i*.384,62+i*2.971,30.61,.42,2.89,0x917661,M.snowRoof,[.132,0,0])
    for(const k of sides)g.beam([34+15*k,6.2,62],[34+15*k,1.15,101],.77,oak,M.wood)
    g.box(0,5.04,-54.74,31,7.3,1.35,ink)
    g.sign(0,5.1,-53.99,29,5.9,'NORDLYS   ·   68° N',{bg:'#143041',ink:'#f6dc9a'})
  })
  const fire=g.kit('of-fire',[495,y,-969],[52,9,58],()=>{
    g.cyl(0,-5.39,0,59,10.72,0x785741,M.snowRoof)
    g.cyl(0,1.5,0,12,3,ink,M.zinc)
    for(let j=0;j<14;j++){
      const a=j*PI/7
      g.shape('bead',8*Math.sin(a),.81,8*Math.cos(a),3.54,2.23,3.41,0x615548,M.slate)
    }
    for(let i=0;i<5;i++)g.cyl(0,2.93+i*.45,0,1.3,10,0x422d1e,M.wood,[i*1.31,0,PI/2])
    for(const k of sides){
      g.cyl(0,2,19*k,3.66,26,oak,M.wood,[0,0,PI/2])
      for(const l of sides)g.cyl(l*9,1.23,19*k,2.7,2.46,0x593622,M.wood)
    }
  })
  const flame=new T.Group(),f=new Shop(g.catalog,g.materials,flame,0,fire)
  flame.position.set(495,y+3.62,-969)
  for(let j=0;j<26;j++){
    const a=j*2.4,r=rnd(.06,3.65)
    f.shape('reed',Math.sin(a)*r,2.04,Math.cos(a)*r,rnd(1,1.96),rnd(2.71,8.61),1.82,[0xff571e,0xef3f0c,0xff962b,0xffc459][j%4],M.ember,[rnd(-.41,.33),0,rnd(-.47,.53)])
    f.oval(rnd(-5,6),rnd(4,17),rnd(-4,4),.23,.39,.22,0xffc45a,M.ember)
  }
  f.finish();stage.sceneryMotion.add(flame)
  updates.push(r=>{
    const t=r.time+stage.uniform.uWalkTime.value
    flame.scale.y=.97+.167*Math.sin(9*t)+.132*Math.sin(17.32*t)
    flame.rotation.y=.53*Math.cos(2.48*t)
  })
  for(const a of [-2,2])stage.light([495+a,y+6.3,-969],47)
  for(const a of [-.52,.56,3.55,4.44]){
    const x=495+15.1*Math.sin(a),z=-969+15.1*Math.cos(a)
    guest(g,[x,y,z],a+PI,Math.round(a*4+6),'wait')
  }
  guest(g,[433,deckY,-1119],3,4,'camera')
  guest(g,[570,deckY,-1112],2.8,2,'wave')
  for(const [x,z] of [[615,-872],[579,-978],[506,-1013]])lantern(stage,g,[x,y,z])
  for(const x of [412,588])lantern(stage,g,[x,deckY,-1025])
}
export function stations(stage:Stage,g:Shop,updates:Update[]){
  platform(stage,g,false)
  platform(stage,g,true)
  terrace(stage,g,updates)
}
