import { PI, type V3 } from '../../core/geometry.ts'
import { Shop,M,mix,tint } from '../../render/workshop.ts'
import type { Vehicle } from '../../core/types.ts'
import { signs,brass,sideOn,rounded,aluminium,seal } from './machine.ts'

function clubChair(g:Shop,x:number,z:number,a:number,col:number){
  g.at([x,0,z],a,()=>{
    g.cyl(0,10.57,0,1.79,2.32,brass,M.satin)
    g.cyl(0,9.5,0,3.1,.37,brass,M.steel)
    g.oval(0,11.69,0,4.71,1.39,4.54,col,M.seat)
    g.oval(.31,12.08,0,4.06,.68,3.85,mix(col,0xefebe3,.12),M.seat)
    const point=(i:number,high:boolean,inner=false):V3=>{
      const a=i*.285,u=Math.cos(a),w=Math.sin(a)
      const r=(high?2.37:2.14)-(inner?.44:0)
      return [-u*r,high?14.64+1.13*u:11.62,w*r]
    }
    for(let i=-7;i<7;i++){
      const a=point(i,false),b=point(i+1,false),c=point(i+1,true),d=point(i,true)
      const e=point(i,true,true),f=point(i+1,true,true)
      g.face([a,b,c,d],col,M.seat)
      g.face([e,f,c,d],mix(col,0xe7f0e4,.18),M.seat)
      g.face([point(i+1,false,true),point(i,false,true),e,f],tint(col,.88),M.seat)
      g.tube(c,d,.1,0xe6d4a0,M.satin)
    }
  })
}
function table(g:Shop,x:number,z:number,w:number,d:number,wood=false){
  g.cyl(x,11.14,z,1.09,3.64,brass,M.satin)
  g.box(x,12.7,z,w,.28,d,brass,M.zinc)
  g.box(x,12.91,z,w+.07,.32,d+.07,wood?0xb9895c:0xf6e7cd,wood?M.wood:M.seat)
}
function lounge(g:Shop,v:Vehicle,a:number,b:number){
  const fern=v.shell==='mist',c=fern?0x38644b:0x22727b
  const light=fern?0xe0cb9e:0xbcded3
  // Paired outward-facing seats and river tables on the positive side.
  g.box((a+b)*.5,12.75,7.68,b-a,.45,2.41,0xebddbe,M.seat)
  g.box((a+b)*.5,10.97,8.26,b-a,3.52,.47,light,M.seat)
  for(let i=-6;i<=6;i++){
    const x=i*8.51
    if(x<a+3.5||x>b-3.5)continue
    clubChair(g,x,4.27,PI*.5+(i%2)*.08,c)
    if(i%2){
      g.box(x,13.04,7.7,1.62,.039,1.17,0xf4f1db,M.seat,.081)
      g.cyl(x+.41,13.22,7.66,.9,.093,0xe9dbba,M.seat)
      g.cyl(x+.41,13.52,7.66,.62,.58,0xfdf8e2,M.seat)
      g.cyl(x+.41,13.811,7.66,.5,.01,0x6e4730,M.satin)
    }
  }
  if(fern&&v.code.startsWith('EP')){
    // Short buffet counter, away from the seated sight lines.
    const x=a+8.05
    g.box(x,11.68,-5.18,15.06,4.95,5.4,0x5d4028,M.wood)
    g.box(x,14.32,-5.18,15.7,.44,6.21,0xd9c3a1,M.satin)
    g.box(x,9.95,-2.41,15.1,.23,.29,0xffd899,M.glow)
    g.box(x-4.2,16.23,-6.39,3.26,3.43,2.22,seal,M.satin)
    for(let i=0;i<3;i++)g.cyl(x+i*1.53,15.29,-5.67,1.12,1.61,0xb8b9ac,M.zinc)
    a+=16.2
  }
  for(let n=-3;n<=3;n++){
    const x=n*18.8
    if(x<a+7.3||x>b-7.3)continue
    table(g,x,-5.45,6.48,5.36)
    for(const s of signs){
      const u=x+s*5.33,z=-5.33
      g.box(u,11.77,z,4.43,1.19,5.84,c,M.seat)
      g.box(u+s*1.94,13.68,z,.95,4.27,6.3,c,M.seat,[0,0,-s*.12])
      g.oval(u+s*2.13,15.59,z,1.02,1.27,6.07,c,M.seat)
      g.box(u,12.45,z,3.79,.29,5.71,light,M.seat)
      g.box(u,12.89,-2.49,4.36,1.73,.64,c,M.seat)
      g.box(u,10.44,z,3.35,2.38,5.38,0x855e40,M.wood)
      g.box(u,10,-2.63,3.18,.15,.21,0xffe4b5,M.glow)
    }
    if(fern){
      const z=-6.91,vase=x+1.79
      g.cyl(vase,13.71,z,.81,1.24,0xdde1cf,M.satin)
      for(let j=-1;j<=1;j++)g.tube([vase,14.3,z],[vase+j*.5,15.48,z+.13*j],.13,0x637944,M.satin)
      g.oval(vase,15.38,z,.73,.69,.77,0xeeb894,M.seat)
    }
  }
  for(let i=0;i<87;i++){
    const x=a+(b-a)*i/87
    g.cyl(x,21.61,Math.sin(i*13)*3.45,.153+(i%3)*.066,.096,0xfff2cc,M.glow)
  }
}

function suburban(g:Shop,lo:number,hi:number,doors:number[],color:number){
  for(const s of signs){
    const ends=[lo-6,...doors,hi+6]
    for(let i=0;i<ends.length-1;i++){
      const a=ends[i]+5.84,b=ends[i+1]-5.84
      if(b-a<3.1)continue
      const x=(a+b)/2,d=b-a
      g.box(x,10.61,s*6.84,d,2.29,3.2,0x8b8f8a,M.satin)
      g.box(x,11.77,s*6.79,d,.97,3.52,color,M.seat)
      g.box(x,13.33,s*8.09,d,2.87,.72,color,M.seat,[s*.09,0,0])
      for(let j=a+.18;j<b+.09;j+=3.8){
        g.box(j,12.278,s*6.77,.085,.055,3.15,tint(color,.49),M.seat)
        if(j>b-2)continue
        g.box(j+1.58,19.63,s*4.37,.23,1.84,.126,0xcab991,M.seat)
        for(const q of signs)g.tube([j+1.58,18.98,s*4.37],[j+1.58+q*.57,18.15,s*4.37],.16,0xf2e8d3,M.seat)
        g.tube([j+1.01,18.15,s*4.37],[j+2.15,18.15,s*4.37],.18,0xf1e5d1,M.seat)
      }
      for(const u of [a,b]){
        g.box(u,12.17,s*6.77,.29,4.85,3.52,0xd1cfc1,M.seat)
        g.cyl(u,15.35,s*4.61,.24,10.57,0xc9c8b9,M.steel)
      }
    }
    g.tube([lo,20.56,s*4.37],[hi,20.56,s*4.37],.22,aluminium,M.steel)
  }
}

// Cloth follows the crown instead of passing through the rounded cushion.
// The front reaches below the head pad. A short return hangs down the back.
export function headrest(g:Shop,x:number,y:number,z:number,direction:number,width:number,col:number) {
  g.oval(x,y,z,1.34,1.11,width-.17,col,M.upholstery)
  const half=width*.334,ivory=0xf2eddc
  const section=[[.633,-.93],[.632,-.83],[.72,-.16],[.706,.127],[.565,.381],[.313,.544],[0,.60],[-.33,.549],[-.583,.363],[-.721,.103],[-.747,-.38]]
  const point=(i:number,s:number):V3=>[x+section[i][0]*direction,y+section[i][1]+.017*s,z+s*half]
  for(let i=1;i<section.length;i++){
    g.face([point(i-1,-1),point(i-1,1),point(i,1),point(i,-1)],i===1?0xd6cbb3:ivory,M.seat)
  }
}

// Modelled in the same frame as the two local builds' window openings.
// The near side of each partition faces into the passenger compartment.
function partition(g:Shop,local:boolean,i:number,panoramic:boolean){
  const lining=local?0xd2d1c4:i?0xded6c4:0xb49372
  const accent=local?0x337b7d:i?0x35486a:0x654661
  const rim=local?aluminium:0xb29d78
  if(panoramic){
    // The observation car looks directly through the driver's compartment.
    g.box(0,12.08,0,17.5,4.03,.32,lining,M.seat)
    g.box(0,14.07,.17,17.58,.29,.42,rim,M.satin)
    g.box(0,20.99,0,17.5,1.26,.32,lining,M.seat)
    for(const s of signs){
      g.box(s*3.11,17.28,.04,.22,6.56,.28,seal,M.seat)
      g.box(s*8.49,17.28,.07,.48,6.56,.34,lining,M.seat)
    }
    g.box(0,17.28,0,16.7,6.31,.076,0xbfcfcb,M.glass)
    return
  }
  g.box(0,15.86,0,17.62,11.55,.26,lining,M.seat)
  g.box(0,10.42,.16,17.45,.56,.13,0x524e49,M.seat)
  for(const side of signs){
    g.box(side*6.04,15.97,.14,.041,10.63,.03,0x8b847b,M.seat)
    g.box(side*5.96,13.51,.17,5.46,.28,.09,accent,M.seat)
    g.box(side*5.96,13.28,.17,5.46,.068,.09,rim,M.satin)
    g.box(side*3.27,15.19,.19,.21,10.19,.21,rim,M.satin)
    g.box(side*3.49,15.19,.18,.07,10.15,.12,0x635b51,M.seat)
    for(const y of [13.99,17.48])g.box(side*3.98,y,.34,.22,.18,.42,aluminium,M.satin)
    g.cyl(side*3.98,15.735,.56,.16,3.63,aluminium,M.steel)
  }
  g.box(0,15.06,.17,6.37,9.96,.12,0x393c40,M.seat)
  g.box(0,15.06,.24,6.01,9.75,.11,local?0xabaea7:i?0xa99883:0x886343,M.seat)
  rounded(g,0,16.48,.31,4.38,5.67,.61,aluminium,M.satin)
  rounded(g,0,16.48,.34,4.16,5.49,.5,0x292d32,M.seat)
  rounded(g,0,16.48,.37,3.86,5.21,.42,0x304048,M.polished)
  g.box(0,10.36,.3,6.04,.46,.08,aluminium,M.satin)
  g.box(0,20.35,.22,10.76,1.84,.23,seal,M.seat)
  g.sign(0,20.35,.351,7.03,1.29,local?'普通　松 本':'しなの　長 野',{ink:'#ffab49',bg:'#191d20'},0,1)
  g.sign(-4.46,20.35,.351,1.34,1.25,String(i+1),{ink:'#fefdf1',bg:'#354862'})
  for(let j=-2;j<=2;j++)g.box(4.46,20.35+j*.17,.35,1.22,.069,.06,0x777977,M.satin)
}

export function localFittings(g:Shop,x0:number,x1:number,local:boolean,i:number){
  const mid=(x0+x1)*.5,length=x1-x0
  const panels=Math.round(length/15)
  const edge=local?0xa1a59e:0xbcab8e
  g.box(mid,10.108,0,length-.9,.024,3.54,local?0x576468:i?0x435067:0x623f57,M.seat)
  for(const s of signs){
    const end=s>0?x0:x1
    g.at([end+s*.55,0,0],[0,s*PI*.5,0],()=>partition(g,local,i,!local&&!i&&s<0))
    g.box(mid,10.128,s*1.64,length-.96,.028,.095,edge,M.seat)
    g.box(mid,21.53,s*4.61,length-1.38,.17,1.63,edge,M.seat)
    g.box(mid,21.41,s*4.61,length-2,.13,1.14,0xffefd8,M.glow)
    g.box(mid,21.55,s*2.26,length-1.3,.19,.46,0x8b877e,M.seat)
    g.box(mid,21.43,s*2.26,length-1.3,.09,.25,0x595b58,M.seat)
    // A shallow open rail leaves both window sight lines clear.
    g.box(mid,20.56,s*7.38,length-2.1,.17,2.73,local?0xc6c9c1:0xbaab91,M.satin)
    g.tube([x0+1,20.59,s*5.96],[x1-1,20.59,s*5.96],.24,aluminium,M.steel)
    for(let j=1;j<panels;j++){
      const x=x0+length*j/panels
      g.box(x,21.36,s*4.61,.22,.18,1.39,edge,M.satin)
      g.tube([x,20.56,s*5.96],[x,21.56,s*6.45],.18,aluminium,M.steel)
      g.box(x,20.43,s*7.34,.18,.18,2.89,edge,M.satin)
    }
  }
  for(let j=1;j<panels;j++){
    const x=x0+length*j/panels
    g.box(x,21.59,0,.067,.09,7.23,0x948f87,M.seat)
    if(j%2===0){
      g.box(x,21.51,0,3.36,.17,3.32,0xe5dfd2,M.seat)
      for(let n=-4;n<=4;n++)g.box(x+n*.32,21.41,0,.11,.09,2.83,0x766f65,M.seat)
    }
  }
}

function express(g:Shop,v:Vehicle,lo:number,hi:number,doors:number[],col:number,floor:number) {
  const luxury=v.code.includes('EM1-B')||v.shell==='future'
  const boxes=['blue','sleeper','silver','kiso','kiha40','sassho'].includes(v.shell)
  const step=luxury?9.2:boxes?7.1:7.59
  const target=v.seat?.x??0
  const n=Math.floor((lo-target)/step)
  for(let i=n;;i++){
    const x=target+i*step
    if(x>hi-2.8)break
    if(x<lo+2.8||doors.some(d=>Math.abs(d-x)<5.5))continue
    const dir=boxes&&i%2?-1:1
    for(const s of signs){
      const single=s<0&&luxury
      const z=s*(single?5.85:v.shell==='kiso'?4.49:5.12)
      const width=single?4.42:v.shell==='kiso'?5.43:6.3
      const y=floor+2.44,height=boxes?3.73:4.72
      const cls=v.shell==='kiso'?M.wood:M.seat
      g.box(x,y-1.37,z,1.56,2.19,width*.81,0x44433f,M.satin)
      g.box(x,y,z,3.86,1.08,width,col,cls)
      g.box(x-dir*1.88,y+1.68,z,.91,height,width,col,cls,[0,0,.084*dir])
      if(boxes){
        g.box(x-dir*2.02,y+height*.5+1.74,z,1.07,.35,width+.14,0x9c744a,M.wood)
        g.tube([x-dir*1.98,y+height*.5+1.92,z-s*width*.35],[x-dir*1.98,y+height*.5+1.92,z-s*width*.2],.21,brass,M.steel)
      }else{
        for(const q of single?[0]:signs){
          const w=single?width:width*.485
          headrest(g,x-dir*2.01,y+4.13,z+q*w*.5,dir,w,tint(col,1.08))
          g.box(x-dir*2.4,y+2.21,z+q*w*.5,.16,1.73,w*.83,tint(col,.75),M.satin)
        }
        for(const q of single?signs:[-1,0,1])g.box(x,y+1.28,z+q*width*.5,3.14,.41,.32,0x5c5042,M.wood)
      }
    }
  }
}

export function saloon(g:Shop,v:Vehicle,lo:number,hi:number,doors:number[],color:number,ceiling=21.83,inside=0xd8ccaf) {
  const mid=(lo+hi)*.5,w=hi-lo,half=v.width*.5-.62,s=v.shell
  const special=s==='sea'||s==='mist',old=s==='kiso'
  const floor=old?7.65:9.24
  const top=ceiling-.14
  if(w<.2)return
  g.box(mid,floor-.64,0,w,1.28,half*2,special?0x997956:0x5e5850,special?M.wood:M.seat)
  g.box(mid,top+.18,0,w,.36,half*2,inside,M.seat)
  for(const sign of signs){
    g.box(mid,top-.054,sign*4.9,w*.976,.12,.82,0xfff1ce,M.glow)
    if(!special&&!old){
      g.box(mid,top-.67,sign*(half-1.33),w-.19,.24,2.43,0xd2d0bf,M.satin)
      g.tube([lo,top-.46,sign*(half-2.62)],[hi,top-.46,sign*(half-2.62)],.25,aluminium,M.steel)
    }
  }
  for(const x of [lo+.21,hi-.21]){
    g.box(x,(top+floor)*.5,0,.42,top-floor,2*half-.16,inside,M.seat)
    g.box(x+Math.sign(mid-x)*.24,floor+5.6,0,.24,10.8,5.48,special?0xb49472:0x66635d,M.satin)
    rounded(g,x+Math.sign(mid-x)*.389,floor+7.42,0,3.31,5.68,.53,0x2c3740,M.polished,[0,PI*.5,0])
  }
  if(special)lounge(g,v,lo,hi)
  else if(['chuo','sobu','metro','daewoo','green'].includes(s))suburban(g,lo,hi,doors,color)
  else express(g,v,lo,hi,doors,color,floor)
}
