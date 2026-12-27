import {PI,rng,type V3} from '../../core/geometry.ts'
import {Shop,M,tint,mix} from '../../render/workshop.ts'
import type {Stage} from '../../render/stage.ts'

export const sides=[-1,1],brass=0xb68c4d,bronze=0x796037,dark=0x3c2a20,walnut=0x65422c,
  linen=0xece3cb,chalk=0xddd1b4,iron=0x343834,copper=0x457469,slate=0x575b5a
export const typeface='Georgia, "Times New Roman", serif'

// On a 32-unit square, a 6-unit stroke with four 7-unit arms. Both
// faces use the same warped fabric, including the hem and the cross.
export function swissFlag(g:Shop,point:(u:number,v:number)=>V3){
  const slices=[0,3,6,9,13,16,19,22,26,29,32].map(n=>n/32)
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
    const u=slices[i],U=slices[i+1],v=slices[j],V=slices[j+1]
    const white=i>=4&&i<6&&j>=2&&j<8||j>=4&&j<6&&i>=2&&i<8
    g.face([point(u,v),point(U,v),point(U,V),point(u,V)],white?0xf5f3e6:0xbb2521,M.paper)
  }
}

export function flowerbox(g:Shop,x:number,y:number,z:number,w:number,seed:number,red=0xb22924){
  const r=rng(seed*114.27|0)
  g.box(x,y,z,w,1.29,1.63,0x7a422b,M.wood)
  g.box(x,y+.4,z,w+.23,.3,1.8,0xb36743,M.wood)
  for(const s of sides)g.box(x+.37*w*s,y-.72,z,.47,.46,1.94,dark,M.steel)
  for(let i=0;i<Math.ceil(w*.8);i++){
    const dx=x+r(-.46,.46)*w
    g.shape('wadding',dx,y+1,z,2.27,r(.85,1.89),r(1.41,2.14),tint(0x416527,r(.76,1.3)),M.leaf)
    for(let k=0;k<3;k++){
      const t=r(.34,.83)
      g.shape('bead',dx+r(-.76,.76),y+r(1.05,1.89),z+r(-.42,.84),t,t*.92,t,
        r()<.15?0xffdcc0:tint(red,r(.84,1.39)),M.bloom)
    }
  }
}
// Paired frame, two layers of glazing, an actual projecting stone sill
// and opened louvred shutters. Local +Z is the weather side.
export function windowFrame(g:Shop,x:number,y:number,w:number,h:number,seed:number,shutter=0,flowers=false,
    trim=linen,depth=0,lit=1){
  const r=rng(10037+seed*2371|0)
  const curtain=lit===0?0x293536:lit===2?0xe8ac63:r()<.57?0xb08c5a:r()<.5?0x373b38:0x725437
  g.at([x,y,depth],0,()=>{
    g.box(0,0,.17,w+1.19,h+.9,.46,dark,M.wood)
    g.box(0,0,.441,w,h,.25,curtain,M.curtain)
    if(r()<.62)for(const s of sides)
      g.box(w*.345*s,0,.58,w*.23,h-.48,.15,curtain===0x293536?0x53504a:0x98856a,M.curtain,[0,0,s*.037])
    g.box(0,0,.73,w,h,.21,0x497178,M.glass)
    for(const t of sides){
      g.box((w-.26)*t/2,0,.87,.46,h+.17,.41,trim,M.wood)
      g.box(0,(h-.27)*t/2,.873,w,.42,.411,trim,M.wood)
      if(shutter){
        const dx=(w*.716+.65)*t
        g.box(dx,0,.71,w*.431,h+.29,.59,shutter,M.wood)
        g.box(dx,0,1.02,w*.299,h-1.22,.19,tint(shutter,.57),M.wood)
        for(let k=0;k<7;k++)
          g.box(dx,(h-1.47)*(k-3)/7,1.19,w*.318,(h-1.23)/8,.25,tint(shutter,.93+k*.013),M.wood,[.42,0,0])
        for(const u of sides)g.box(t*(w*.52+.44),u*h*.34,1.28,.82,.46,.31,iron,M.steel)
      }
    }
    g.box(0,0,.89,.283,h,.26,trim,M.wood)
    g.box(0,h*.139,.911,w,.263,.246,trim,M.wood)
    g.box(0,-h/2-.26,.87,w+1.59,.61,1.94,chalk,M.concrete)
    if(flowers)flowerbox(g,0,-h/2+.29,2.22,w+1.07,seed)
  })
}
export function door(g:Shop,x:number,y:number,w:number,h:number,c:number,glazed=true){
  g.box(x,y+h*.5,.293,w+1.56,h+1,.72,0x302720,M.wood)
  g.box(x,y+h*.5,.74,w,h,.35,c,M.wood)
  if(glazed){
    g.box(x,y+h*.667,1.06,w*.73,h*.488,.64,0x9f8055,M.curtain)
    g.box(x,y+h*.667,1.42,w*.73,h*.488,.17,0x4d6d73,M.glass)
    g.box(x,y+h*.667,1.55,.36,h*.49,.33,c,M.wood)
    g.box(x,y+h*.68,1.56,w*.73,.45,.36,c,M.wood)
  }else{
    for(let i=-2;i<=2;i++)g.box(x+i*w/5,y+h/2,.99,w*.186,h,.32,tint(c,.96+.05*Math.sin(i*7)),M.wood)
    for(const s of sides)g.box(x,y+(s*.31+.51)*h,1.41,w,.68,.39,iron,M.steel)
  }
  for(const s of sides)g.box(x+s*w*.217,y+h*.213,1.17,w*.34,h*.24,.52,tint(c,.84),M.wood)
  g.box(x+w*.32,y+6.21,1.49,.59,1.83,.33,brass,M.steel)
  g.cyl(x+w*.32,y+6.63,1.74,.58,.47,brass,M.steel,[PI/2,0,0])
  g.box(x,y+.22,1.45,w+2.4,.61,3.14,0x988878,M.concrete)
}
export function chimney(g:Shop,x:number,y:number,z:number,h=11,c=0xb2a287){
  g.box(x,y+h/2,z,4.92,h,4.3,c,M.stucco)
  g.box(x,y+h-.81,z,6.2,1.29,5.37,0x6b5c4d,M.ashlar)
  for(const a of sides)for(const b of sides)g.box(x+1.8*a,y+h+1,z+1.49*b,.44,2.72,.48,iron,M.steel)
  g.box(x,y+h+2.6,z,6.77,.64,5.97,slate,M.zinc)
  g.cyl(x,y+h,z,2.92,.15,0x211e1b,M.dark)
}
// The ridge runs along X. Tiles follow the local fall of the roof, even
// when the whole building is set at an angle to the street.
export function roof(g:Shop,y:number,w:number,d:number,rise:number,tile:number,over=4.1,trim=walnut,
    gable=walnut,face=M.timberWall as number,chip=false){
  const W=w+2*over,D=d+2*over,angle=Math.atan2(rise,d/2),L=D/2/Math.cos(angle),top=y+rise
  const foot=y-over*Math.tan(angle)
  for(const s of sides){
    const end=w*.5*s,edge=s*W/2
    g.face([[end,y,-d/2],[end,top,0],[end,y,d/2]],gable,face)
    g.box(0,(foot+top)/2,s*D/4,W,1.29,L+.09,trim,M.wood,[s*angle,0,0])
    g.box(0,(foot+top)/2+.84,s*D/4,W+.77,.66,L+.68,tile,M.shingle,[s*angle,0,0])
    g.box(0,foot-.22,s*D/2,W+.44,1.53,1.01,trim,M.wood)
    g.tube([-W/2,foot-.62,s*(D/2+.72)],[W/2,foot-.62,s*(D/2+.72)],.79,0x686b61,M.zinc)
    const x=(w/2-.89)*s
    g.tube([x,1.1,s*(d/2+.83)],[x,foot-2.47,s*(d/2+.83)],.81,0x575c53,M.zinc)
    g.tube([x,foot-2.47,s*(d/2+.83)],[x,foot-.62,s*(D/2+.73)],.81,0x575c53,M.zinc)
    for(const u of sides){
      g.box(edge,(foot+top)/2-.43,u*D/4,1.18,1.84,L+.63,trim,M.wood,[u*angle,0,0])
      g.box(edge+s*.69,(foot+top)/2-.07,u*D/4,.29,.29,L+.37,tint(trim,1.46),M.wood,[u*angle,0,0])
    }
    for(let j=-3;j<=3;j++){
      const off=j*d/7.7
      g.box(end+(over-.38)*s/2,top-Math.abs(off)*Math.tan(angle)-1.48,off,over+.89,1.32,1.11,tint(trim,.89),M.wood)
    }
    const count=Math.round(W/4)
    for(let j=0;j<count;j++)
      g.box(W*((j+.5)/count-.5),foot-.79,s*(d/2+over*.51),.88,1,over,trim,M.wood,[s*angle,0,0])
    if(chip){
      for(let i=1;i<4;i++){
        const z=D/8*i
        g.box(0,top-z*Math.tan(angle)+1.81,z*s,W-2.5,1.13,1.64,dark,M.wood,[s*angle,0,0])
        for(let k=-3;k<4;k++)
          g.shape('boulder',k*W/7,top-z*Math.tan(angle)+2.93,z*s,3.41,2.19,2.66,
            0x8b7f6e,M.rock,[s*angle,.18*k,i*.21])
      }
    }
  }
  g.tube([-W/2-.55,top+.92,0],[W/2+.55,top+.92,0],1.97,tint(tile,.92),M.roof)
}
export function balcony(g:Shop,y:number,w:number,depth:number,col:number,seed:number,bloom=true){
  const count=Math.ceil(w/1.45)
  g.box(0,y,depth/2,w+1.6,1.18,depth+.48,col,M.wood)
  g.box(0,y+3.12,depth,w,5.56,.83,tint(col,.91),M.timberWall)
  g.box(0,y+6.29,depth,w+1.43,.86,1.45,tint(col,1.28),M.wood)
  g.box(0,y+1.03,depth,w,.33,1.26,tint(col,1.24),M.wood)
  for(let j=0;j<count;j++){
    const x=w*((j+.5)/count-.5)
    g.box(x,y+3.26,depth+.48,w/count*.876,5.29,.41,tint(col,1.14+.14*Math.sin(j*3.97)),M.wood)
    if(j%2===0)g.box(x,y+4.49,depth+.73,.57,.57,.13,dark,M.dark,[0,0,.785])
  }
  const n=Math.round(w/12.5)
  for(let j=0;j<=n;j++){
    const x=w*(j/n-.5)
    g.box(x,y+2.68,depth,1.26,6.64,1.36,col,M.wood)
    g.box(x,y-1.07,depth*.5,1.19,1.17,depth+1.3,dark,M.wood)
    g.beam([x,y-1.28,depth-.76],[x,y-5.61,.33],1.14,col,M.wood)
    if(bloom&&j<n&&j%2===0)flowerbox(g,x+w*.5/n,y+5.74,depth+1.52,w/n*.79,seed+5*j)
  }
  for(const t of sides){
    g.box(t*w/2,y+3.07,depth/2,.84,5.42,depth,col,M.wood)
    g.box(t*w/2,y+6.26,depth/2,1.25,.89,depth+1,tint(col,1.29),M.wood)
  }
}
export function clockFace(g:Shop,x:number,y:number,z:number,d:number,frame=iron){
  g.at([x,y,z],0,()=>{
    g.shape('dial',0,0,0,d,.77,d,frame,M.steel,[PI/2,0,0])
    g.shape('dial',0,0,.34,d*.934,.214,d*.934,brass,M.steel,[PI/2,0,0])
    g.shape('dial',0,0,.43,d*.89,.32,d*.89,0xf5dfab,M.clock,[PI/2,0,0])
    for(let j=0;j<60;j++){
      if(j%5===0)continue
      const a=j*PI/30
      g.box(Math.sin(a)*d*.403,Math.cos(a)*d*.403,.593,d*.009,d*.037,.012,iron,M.paint,[0,0,-a])
    }
    for(let j=0;j<12;j++){
      const a=j*PI/6
      g.box(Math.sin(a)*d*.365,Math.cos(a)*d*.365,.64,d*(j%3?.039:.056),d*.093,.123,iron,M.paint,[0,0,-a])
    }
    g.shape('dial',0,0,.702,d*.096,.23,d*.096,0xab3524,M.steel,[PI/2,0,0])
  })
}
export function bell(g:Shop,x:number,y:number,z:number,d:number){
  g.shape('bell',x,y,z,d,d*.94,d,0xaf8041,M.steel)
  g.cyl(x,y-d*.19,z,d*.072,d*.85,iron,M.steel)
  g.oval(x,y-d*.61,z,d*.234,d*.25,d*.237,bronze,M.steel)
  g.box(x,y+d*.57,z,d*1.12,d*.19,d*.22,dark,M.wood)
}
export function lantern(g:Shop,stage:Stage,x:number,y:number,z:number,h=19){
  g.cyl(x,y+h/2,z,.8,h,iron,M.steel)
  g.cyl(x,y+2.58,z,1.68,5.17,0x3d4b44,M.steel)
  for(const k of [4.87,h-1.61,h])g.cyl(x,y+k,z,1.3,.48,brass,M.zinc)
  g.shape('cone',x,y+h+.41,z,3.25,.78,3.25,iron,M.steel)
  g.box(x,y+h+2.35,z,2.33,3.06,2.33,0xe3c490,M.streetLight)
  for(const t of sides)for(const u of sides)g.box(x+t*1.21,y+h+2.35,z+u*1.21,.25,3.18,.25,iron,M.steel)
  g.shape('cone',x,y+h+4.59,z,4.41,1.37,4.41,0x3e5549,M.copper)
  g.shape('finial',x,y+h+5.81,z,1.07,1.43,1.07,brass,M.steel)
  stage.light(g.world(x,y+h+2.31,z),36)
}
