import {bracket,display,pavement} from './shopfront.ts'
import {PI,rng,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'
import {sides,roof,door,balcony,flowerbox,bell,chimney,windowFrame,linen,chalk,copper,walnut,dark,brass,iron,slate,typeface} from './craft.ts'

type Model={seed:number,width?:number,depth?:number,wash?:number,wood?:number,roof?:number,
  shutters?:number,storeys?:number,name?:string,style?:'pension'|'farm'|'hotel'|'hut'|'chalet'}
const colors=[0xe4d3ab,0xe3cfad,0xc49062,0xdfae77,0xe8dcc5]
const doors=[0x5d442a,0x326052,0x672f1e,0x385247,0x54423a]
const roofColors=[0x844634,0x585351,0x945136,0x655042,0x75462e]
const woods=[0x70452c,0x633b24,0x452c1f,0x7f4b2d,0x704935]
function bellhouse(g:Shop,y:number,z:number,c:number){
  for(const t of sides){
    g.box(3.6*t,y+5.57,z,.8,11.56,1.01,c,M.wood)
    g.box(0,y+8.14,z+1.67*t,8.52,.69,.64,c,M.wood)
    g.beam([3.6*t,y+5,z],[0,y+10,z],.64,c,M.wood)
  }
  g.box(0,y+9.88,z,8.63,.86,3.45,c,M.wood)
  bell(g,0,y+6.61,z,4.6)
  g.at([0,y+10.33,z],PI/2,()=>roof(g,0,5,8,3.06,0x86543c,1.37,c))
}
export function chalet(g:Shop,p:V3,yaw:number,m:Model){
  const r=rng(m.seed*971),farm=m.style==='farm',hotel=m.style==='hotel',pension=m.style==='pension'
  const plain=pension||m.style==='hut'
  const kit=farm?'232232':pension?'232234':hotel?'hotel':'chalet'
  const idx=m.seed%5,shutter=m.shutters??doors[idx],wood=m.wood??woods[idx],wash=m.wash??colors[idx]
  const tile=m.roof??roofColors[idx]
  const levels=farm||pension?2:m.storeys??(hotel?3:2)
  const W=farm?131:pension?82:m.width??85,D=farm?125:pension?82:m.depth??74
  const eave=farm?11.46:pension?5.91:6.87,w=W-2*eave-1.7,d=D-2*eave-3
  const band=farm?23.75:pension?17.76:19.33,h=levels*band,rise=farm?27.2:pension?19.9:w*r(.24,.373)
  const height=farm?92:pension?58:h+rise+2.02
  const part=g.kit(kit,p,[W,height,D],()=>{
    g.shadow(0,.16,0,W*1.44,D*1.57,.81)
    g.box(0,-1.47,0,w+6,4.73,d+6,0x8e7e68,M.ashlar)
    g.box(0,h/2,0,w,h,d,wash,M.stucco)
    g.box(0,2.14,0,w+1.2,3.41,d+1.2,0x9e907e,M.ashlar)
    if(!plain){
      g.box(0,(h+band)/2,0,w+.79,h-band,d+.79,wood,M.timberWall)
      for(let j=0;j<(h-band)/2.23;j++){
        for(const k of sides)for(const t of sides){
          g.box(k*w*.5,band+j*2.23+1.01,t*d*.5,j%2?5.6:2.18,2.17,j%2?2.18:5.6,tint(wood,j%3===1?1.17:1),M.wood)
        }
      }
    }
    for(let l=1;l<=levels;l++)g.box(0,band*l-.28,0,w+2.8,1.46,d+2.8,wood,M.wood)
    for(const t of sides){
      g.at([0,0,t*d/2],t===1?0:PI,()=>{
        const cols=w>91?5:w>53?3:1
        const pitch=w/(cols+.31)
        for(let i=0;i<levels;i++){
          const y=i*band
          const gallery=i>0&&t===1&&!pension
          for(let j=0;j<cols;j++){
            const k=j-(cols-1)/2,x=pitch*k
            if((k===0||cols===1)&&(gallery||i===0)){
              g.at([0,0,i>0&&!plain?.62:0],0,()=>door(g,x,y+1,7.66,i===0?13.76:14.13,i===0?shutter:wood,true))
              if(i===0)for(let step=0;step<3;step++)g.box(x,1.24-step*.53,2.23+step*1.82,13.65,.62,2.55,0xa09481,M.concrete)
            }else windowFrame(g,x,y+band*.505,6.28,8.52,m.seed*11+j+i*15,shutter,t===1&&!gallery&&j%2===0,
              linen,i>0&&!plain?.48:0)
          }
          if(gallery)balcony(g,y-.17,w+.44,farm?8.02:5.15,wood,m.seed+i*11)
        }
        const atticY=h+rise*.343
        if(rise>17.66){
          for(const s of sides)windowFrame(g,s*(farm?10.54:6.34),atticY,4.61,6.03,idx+14,shutter,false,linen)
          if(farm&&t===1)balcony(g,h+.41,35,4.13,wood,19)
        }else g.oval(0,h+5,.22,4.25,4.25,.87,0x24211b,M.dark)
        if(t===1&&m.name){
          const width=Math.min(w*.78,m.name.length*2.27+4.47),yp=pension?band:h+.44
          const thick=pension?1.93:1.66
          g.box(0,yp,thick,width+2.7,4.57,.91,wood,M.wood)
          g.sign(0,yp,thick+.49,width+2.43,4.28,m.name,{bg:pension?'#e1c5a4':'#473024',ink:pension?'#51362a':'#e8d2a0',
            border:pension?'#86593d':'#b99253',font:typeface,size:54})
        }
        if(pension&&t===1){
          g.at([-w*.31,0,0],0,()=>{
            balcony(g,band+.88,w*.246,4.83,wood,7)
            for(const k of sides)g.box(k*w*.119,band+8.47,4.69,.87,14.85,.87,wood,M.wood)
            g.box(0,band+15.66,2.62,w*.302,.71,6.09,tile,M.shingle,[.19,0,0])
          })
        }
      })
      g.at([t*w/2,0,0],-t*PI/2,()=>{
        const cols=Math.max(2,Math.floor(d/18.8))
        for(let i=0;i<levels;i++)for(let j=0;j<cols;j++){
          const x=d*((j+.5)/cols-.5)
          const clerestory=hotel&&i===0
          windowFrame(g,x,band*(i+.525),clerestory?9.41:5.71,clerestory?10.25:7.82,idx*7+j*12+i,
            clerestory?0:shutter,i===0&&j%2===0,linen,i>0&&!plain?.52:0)
        }
        if(farm||hotel)balcony(g,band,d,4.71,wood,m.seed*2)
      })
    }
    g.at([0,0,0],PI/2,()=>roof(g,h,d,w,rise,tile,eave,wood,plain?wash:wood,plain?M.stucco:M.timberWall,farm))
    const cx=w*.294
    chimney(g,cx,h+rise*.31,-d*.204,Math.min(16,rise*.57))
    if(farm)bellhouse(g,h+rise+1.72,d*.47,wood)
  },yaw,1,m.name?[m.name,m.name]:undefined)
  if(!pension&&!farm)part.materials=[{sku:'shed',qty:(2*h*(w+d)+w*d*1.85)*1e-6},{sku:'greenhouse',qty:.00112*levels}]
}

type StreetFront={name:string,sub:string,width:number,depth:number,seed:number,hue:number,awning:string|undefined,
  color:number,top:number,levels?:number,style?:'gable'|'mansard'|'timber'|'inn',shutter?:number}
export function merchant(g:Shop,stage:Stage,p:V3,yaw:number,shop:StreetFront){
  const {width:w,depth:d,hue:wash,top,seed,name,sub,color}=shop
  const trim=woods[seed%5],shutter=shop.shutter??doors[(seed+2)%5]
  const floors=shop.levels??3,h=22+(floors-1)*18.6,front=shop.style==='gable'||shop.style==='timber'
  const rise=front?w*.371:shop.style==='mansard'?d*.381:d*.265
  const split=w>75?4:3
  const part=g.kit(shop.style==='inn'?'hotel':'haus',p,[w+6,h+rise+4,d+12],()=>{
    g.shadow(0,.17,0,w*1.41,d*1.48,.67)
    g.box(0,h*.5-.68,0,w,h+1.36,d,wash,M.stucco)
    g.box(0,1.83,0,w+1.37,4,d+1.37,tint(wash,.68),M.ashlar)
    for(let j=0;j<floors;j++){
      const y=22+j*18.6
      g.box(0,y,0,w+1.96,1.12,d+1.96,front?trim:tint(wash,.8),front?M.wood:M.concrete)
    }
    for(const t of sides)for(const k of sides){
      if(front)g.box(t*w/2,h/2,k*d/2,1.72,h,1.72,trim,M.wood)
      else for(let j=2;j<h;j+=3.46)g.box(t*(w/2-1.17),j,k*(d/2-.73),3.61,3.06,2.67,tint(chalk,j%2<1?.93:.83),M.ashlar)
    }
    for(let side=0;side<4;side++){
      const W=side%2?d:w,D=side%2?w:d,n=side%2?Math.floor(d/18):split
      g.at([0,0,0],side*PI/2,()=>g.at([0,0,D*.5],0,()=>{
        for(let i=side?0:1;i<floors;i++){
          const y=i===0?10.31:31.12+(i-1)*18.6
          for(let k=0;k<n;k++){
            const x=((k+.5)/n-.5)*(W-4)
            if(side===2&&k===1&&i===0)door(g,x,1,7.51,14.3,trim,false)
            else windowFrame(g,x,y,6.01,9.21,seed*13+17*i+k+side,shutter,!side&&(i+k)%2===0,linen)
            if(shop.style==='timber'&&i>0){
              const a=(W-4)/n
              g.box(x+a/2,y,.62,.89,18.9,.84,trim,M.wood)
              if(!k||k===n-1)g.beam([x+(k?1:-1)*a*.43,y+6.48,.39],[x+(k?-1:1)*a*.43,y+9,.39],.73,trim,M.wood)
            }
          }
          if(shop.style==='inn'&&!side)balcony(g,y-8.06,w,4.6,trim,seed)
        }
        if(iGable(side,front)){
          windowFrame(g,0,h+rise*.34,5.74,7.08,seed+18,shutter,false,linen)
          if(front){
            for(const t of sides)g.beam([0,h+rise-1,.54],[t*(W*.5-1),h,.54],1.43,trim,M.wood)
            for(const k of [-2,-1,1,2])g.box(k*W*.14,h+rise*(.5-.14*Math.abs(k)),.53,
              1.23,rise*(1-.28*Math.abs(k)),1.29,trim,M.wood)
          }
        }
      }))
    }
    function iGable(side:number,front:boolean){return side%2===(front?0:1)&&rise>13}
    g.at([0,0,d/2+.07],0,()=>{
      door(g,-w*.282,.53,10,15.7,color)
      const l=-w*.13,u=w*.425,width=u-l,x=(l+u)*.5
      display(g,seed,l,width,trim,color)
      stage.light(g.world(x,13.76,6.69),width*.41+13)
      const fascia=shop.style==='inn'?5.908:2.39
      g.box(0,19.34,fascia-1.15,w-1.79,6.61,2.17,color,M.wood)
      const bg='#'+color.toString(16).padStart(6,'0')
      g.sign(0,19.34,fascia,w-2.53,6.27,name,{font:typeface,ink:'#ffedc4',bg,border:'#d2ad6f',secondary:sub,size:87},0,1)
      if(shop.awning){
        const n=19,cloth=parseInt(shop.awning,16)
        for(let i=0;i<n;i++){
          const v=i%2?linen:cloth,dx=l+width*(i+.5)/n
          g.box(dx,14.37,5.74,width/n+.013,.33,10.13,v,M.paper,[.321,0,0])
          g.box(dx,11.99,10.56,width/n+.014,1.74,.38,v,M.paper)
          g.cyl(dx,11.13,10.56,width/n,.37,v,M.paper,[PI/2,0,0])
        }
        for(const u of [l,l+width])g.beam([u,12.63,10.51],[u,10.73,3.96],.45,iron,M.steel)
      }
      bracket(g,-w*.408,bg,seed)
      pavement(g,w,seed)
    })
    g.at([0,0,0],front?PI/2:0,()=>roof(g,h,front?d:w,front?w:d,rise,top,3.03,trim,wash,M.stucco))
    chimney(g,w*.26,h+rise*.33,-d*.26,rise*.62)
  },yaw,1,[name,name])
  part.materials=[{sku:'shed',qty:(2*h*(w+d)+w*d*1.72)*1e-6},{sku:'greenhouse',qty:.00365}]
}
