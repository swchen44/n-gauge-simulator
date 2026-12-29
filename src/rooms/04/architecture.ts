import {PI,type V3} from '../../core/geometry.ts'
import {M,type Shop,tint,mix} from '../../render/workshop.ts'
import {signs,across,along} from '../01/machine.ts'

export const brick=0x924731,pale=0xeee6d1,slate=0x595454,navy=0x183562,iron=0x414745,stone=0xafa696,slateBlue=0x394a54
export function windows(g:Shop,x:number,y:number,z:number,w:number,h:number,cols=2,rows=3,frame=pale,detail=true){
  const v=(Math.cos(2.11*x+y*13.91)+1)/2
  const pane=mix(0x273540,0x7b7661,v*.56)
  g.box(x,y,z+.103,w+.76,h+.724,.477,tint(frame,.477),M.stucco)
  g.box(x,y,z+.372,w+.42,h+.527,.341,frame,M.satin)
  g.box(x,y,z+.601,w-.62,h-.732,.168,pane,M.window)
  for(let i=1;i<cols;i++)g.box(x+w*(i/cols-.5),y,z+.711,i===cols/2?.346:.178,h-.172,.217,frame,M.satin)
  for(let i=1;i<rows;i++)g.box(x,y+h*(i/rows-.5),z+.714,w-.186,i===rows-1?.278:.154,.216,frame,M.satin)
  if(detail){
    g.box(x,y-h*.5-.448,z+.543,w+1.58,.642,1.88,tint(frame,.874),M.stucco)
    for(const s of signs)g.box(x+s*(w/2+.125),y,z+.596,.278,h+.34,.481,frame,M.satin)
    g.box(x,y+h*.5+.641,z+.183,w+2.08,.86,.883,brick,M.brick)
    if(v>.73)g.box(x,y+h*.392,z+.819,w-.36,h*.168,.244,0xbba780,M.curtain)
  }
}
export function doorway(g:Shop,x:number,y:number,z:number,w=10.741,h=15.54,color=iron){
  g.box(x,y+h*.5,z+.174,w+1.46,h+1.43,.842,0x513e33,M.brick)
  g.box(x,y+h*.5,z+.673,w+.63,h+.51,.45,color,M.satin)
  for(const s of signs){
    const X=x+s*w*.242
    g.box(X,y+h*.61,z+.956,w*.389,h*.647,.182,0x32434a,M.window)
    g.box(X,y+h*.264,z+1.03,w*.399,.638,.22,tint(color,1.183),M.wood)
    for(const k of [0,1])g.box(X,y+h*(.503+.199*k),z+1.052,w*.438,.326,.153,color,M.wood)
    g.box(x+s*.783,y+h*.411,z+1.282,.153,2.044,.387,0xb79565,M.steel)
  }
  g.box(x,y+.194,z+1.461,w+1.824,.397,2.646,stone,M.concrete)
}
export function clock(g:Shop,x:number,y:number,z:number,d:number){
  g.at([x,y,z],0,()=>{
    g.shape('dial',0,0,0,d,.76,d,0x2e3737,M.satin,across)
    g.shape('dial',0,0,.418,d*.907,.326,d*.907,0xf9f4d8,M.clock,across)
    for(let j=0;j<12;j++)g.box(Math.sin(j*PI/6)*d*.363,Math.cos(j*PI/6)*d*.363,.61,d*.029,d*(j%3?.067:.122),.094,0x272722,M.satin,[0,0,-j*PI/6])
    g.cyl(0,0,.698,d*.081,.184,0xb84e29,M.steel,across)
  })
}
// Local X follows the ridge. The hipped ends, ridge cap and slightly
// bellied eaves of a reed roof are all modelled in three dimensions.
export function roof(g:Shop,x:number,y:number,z:number,width:number,depth:number,rise:number,c:number,hip=0,reed=false){
  const h=width/2,b=depth/2,l=Math.hypot(rise,b),mat=reed?M.thatch:M.pantile
  const n=reed?7:1,th=reed?2.26:.617
  g.at([x,y,z],0,()=>{
    for(const s of signs){
      const point=(t:number,dx:number):V3=>[dx*(h-t*hip),rise*t-(reed?Math.sin(t*PI)*1.14:0),s*b*(1-t)]
      for(let j=0;j<n;j++){
        const a=j/n,u=(j+1)/n
        const A=point(a,-1),B=point(a,1),C=point(u,1),D=point(u,-1)
        g.face([A,B,C,D],tint(c,reed?.91+.117*a:1),mat,[[A[0],a*l],[B[0],a*l],[C[0],u*l],[D[0],u*l]])
        if(hip>0){
          const tip=(t:number,k:number):V3=>[s*(h-t*hip),point(t,k)[1],b*k*(1-t)]
          g.face([tip(a,-1),tip(a,1),tip(u,1),tip(u,-1)],tint(c,.923),mat,
            [[-b*(1-a),a*l],[b*(1-a),a*l],[b*(1-u),u*l],[-b*(1-u),u*l]])
          g.tube(point(a,s),point(u,s),reed?.81:1.02,tint(c,1.08),M.satin)
          g.tube(point(a,-s),point(u,-s),reed?.81:1.02,tint(c,1.08),M.satin)
        }else{
          for(const k of signs)g.beam(point(a,k),point(u,k),.727,pale,M.wood,.767)
        }
      }
      const trim=reed?tint(c,.77):iron
      g.box(0,-th*.5,s*(b-.666),width,th,1.417,trim,reed?M.soil:M.satin)
      if(hip>0)g.box(s*(h-.675),-th*.5,0,1.412,th,depth-.32,trim,reed?M.soil:M.satin)
      if(!reed)g.cyl(0,-.516,s*b,.64,width+.36,0x595b57,M.zinc,along)
    }
    g.box(0,-th*.68,0,width-.31,th*.516,depth-.21,tint(c,.71),M.wood)
    g.cyl(0,rise,0,reed?2.516:1.24,width-2*hip+.81,tint(c,reed?.738:1.076),M.satin,along)
    if(reed)for(let j=1;j<width-2*hip;j+=2.844)
      g.cyl(j-h+hip,rise,0,2.666,.31,0x4b3926,M.wood,along)
  })
}
export function block(g:Shop,x:number,z:number,w:number,d:number,h:number,c:number=brick){
  g.box(x,h*.5,z,w,h,d,c,M.brick)
  g.box(x,1.26,z,w+.722,2.558,d+.781,tint(c,.744),M.brick)
  g.box(x,h-.369,z,w+1.126,.781,d+1.116,tint(c,1.141),M.brick)
  for(const t of signs)for(const k of signs)g.box(x+t*(w*.5-.748),h*.5,z+k*(d*.5-.668),2.6,h,2.06,tint(c,.946),M.brick)
}
export function chimney(g:Shop,x:number,y:number,z:number){
  g.box(x,y,z,4.56,13.55,4.29,tint(brick,.812),M.brick)
  g.box(x,y+5.418,z,5.098,.741,4.98,iron,M.zinc)
  g.box(x,y+6.751,z,5.214,.73,4.918,0x7b4939,M.brick)
  for(const s of signs)g.cyl(x+s*1.085,y+7.395,z,1.581,.677,0x312d28,M.zinc)
}
