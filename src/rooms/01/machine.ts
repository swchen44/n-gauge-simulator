import { PI, type V3 } from '../../core/geometry.ts'
import { Shop, M, tint, type Rotation } from '../../render/workshop.ts'
import type { Vehicle } from '../../core/types.ts'

export const signs=[-1,1],rubber=0x222529,seal=0x343536,aluminium=0xc7c8c2,brass=0xb28847,black=0x171b20,glass=0x24405a
export const sideOn=(s:number)=>s>0?0:PI
export const faceOn:V3=[0,PI*.5,0]
export const along:V3=[0,0,PI*.5]
export const across:V3=[PI*.5,0,0]
export const css=(n:number)=>'#'+n.toString(16).padStart(6,'0')
export function rounded(g:Shop,x:number,y:number,z:number,w:number,h:number,r:number,c:number,m=0,rot:Rotation=0){
  r=Math.min(r,w*.5,h*.5)
  const points:V3[]=[]
  for(const [a,b,start] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
    for(let i=0;i<=4;i++){
      const t=(start+i*.25)*PI*.5
      points.push([a*(w*.5-r)+r*Math.cos(t),b*(h*.5-r)+r*Math.sin(t),0])
    }
  }
  g.at([x,y,z],rot,()=>g.face(points,c,m))
}

// Lamp lenses stay in the casting. Only the bulbs change with direction.
export type Bulb={x:number,y:number,z:number,w:number,h:number,type:'head'|'tail',round:boolean}
export type Fittings={front:Bulb[],back:Bulb[]}
export function lens(g:Shop,bank:Bulb[],x:number,y:number,z:number,w:number,h=w,type:'head'|'tail'='head',round=true) {
  const rim=type==='head'?0xc7c4b3:0x962b27
  function surface(dx:number,f:number,c:number,m:number){
    if(round)g.shape('turning',x+dx,y,z,h*f,.122,w*f,c,m,along)
    else rounded(g,x+dx+.06,y,z,w*f,h*f,h*.18,c,m,faceOn)
  }
  surface(0,1.16,seal,M.zinc)
  surface(.05,1.04,rim,M.steel)
  surface(.12,.89,black,M.lampLens)
  surface(.16,.67,type==='head'?0x778189:0x7e1914,M.lampLens)
  bank.push({x:x+.24,y,z,w,h,type,round})
}
export function bulbs(g:Shop,bank:Bulb[],head:boolean){
  for(const {x,y,z,w,h,type,round} of bank){
    if(head!==(type==='head'))continue
    const c=head?0xffe5a7:0xff1612
    if(round){
      g.shape('turning',x,y,z,h*.83,.079,w*.83,c,M.lamp,along)
      g.oval(x+.04,y,z,.12,h*.55,w*.55,head?0xfffadf:0xff2711,M.lamp)
    }else rounded(g,x+.049,y,z,w*.82,h*.82,h*.2,c,M.lamp,faceOn)
  }
}
export function wiper(g:Shop,x:number,y:number,z:number,s:number,len=3.44,rake=.035){
  g.cyl(x,y,z,.33,.27,0x62635c,M.steel,along)
  g.tube([x+.1,y,z],[x-rake*2+.14,y+1.87,z+s*1.17],.134,0x393b3d,M.steel)
  g.tube([x-rake*.48+.19,y+.48,z+s*1.66],[x-rake*len+.19,y+len,z+s*.76],.174,0x181920,M.dark)
}
export function pilot(g:Shop,x:number,striped=false,w=16.87,h=4.96,top=7.27){
  g.box(x-.94,top-h*.5,0,1.86,h,w,striped?0xf2b72a:0x555a5e,M.zinc)
  if(striped){
    // Clip the diagonal paint at all four edges of the plough.
    for(const s of signs){
      const slope=.78,hw=w*.5
      for(let start=-h;start<hw;start+=4.22){
        const low=Math.max(0,-(start+2.08)/slope)
        const high=Math.min(h,(hw-start)/slope)
        if(high<=low)continue
        const range=[low,-start/slope,(hw-start-2.08)/slope,high].filter(v=>v>=low&&v<=high).sort((a,b)=>a-b)
        for(let i=1;i<range.length;i++){
          const section=(a:number,d=0):V3=>[x+.011,top-h+a,s*Math.max(0,Math.min(hw,start+a*slope+d))]
          const a=range[i-1],b=range[i]
          g.face([section(a),section(a,2.08),section(b,2.08),section(b)],rubber,M.coach)
        }
      }
    }
  }
  g.box(x+.025,top-h+.32,0,.29,.61,w*.92,0x454440,M.zinc)
  g.box(x+.046,4.55,0,.24,3.32,5.95,black,M.dark)
}
export function knuckle(g:Shop,x:number,c=0x524c45){
  g.box(x-.21,4.3,0,3.92,1.23,1.57,seal,M.steel)
  g.box(x+1.9,4.49,0,1.58,1.94,2.77,c,M.zinc)
  g.box(x+2.44,4.49,-1.12,1.68,1.85,1.06,c,M.steel,[0,-.21,0])
  g.box(x+2.62,4.49,.36,.31,1.35,.89,black,M.dark)
  g.box(x+2.76,4.49,1.37,1.33,1.8,.84,c,M.zinc)
  g.cyl(x+2.37,5.56,-1.07,.57,.32,tint(c,1.19),M.steel)
  for(const s of signs){
    g.cyl(x+.12,6.02,s*3.84,.58,1.12,0x7d756b,M.steel,along)
    const line:V3[]=[[x+.69,6.02,s*3.84],[x+.92,3.55,s*4.08],[x+.48,2.26,s*3.34],[x-.8,2.79,s*2.67]]
    for(let i=1;i<line.length;i++)g.tube(line[i-1],line[i],.28,rubber)
    g.box(x+.81,5.71,s*3.84,.61,.47,.63,s>0?0xae3430:0xc7a345,M.satin)
  }
}

export function pantograph(g:Shop,x:number,d:number,base:number,shoe=33.74){
  const scale=(shoe-base)/(33.74-24.88)
  g.at([x,shoe-33.74*scale,0],d>0?0:PI,()=>g.scale(1,scale,1,()=>{
    for(const s of signs)for(const q of signs){
      for(let i=0;i<3;i++)g.cyl(q*3.68,24.94+i*.44,s*2.22,1.19,.26,0xddd8b4)
      g.cyl(q*3.68,25.5,s*2.22,.68,1.6,0x948d80,M.zinc)
    }
    g.box(0,26.21,0,10.86,.58,5.23,0x73766d,M.zinc)
    for(const s of signs) {
      g.tube([-4,26.6,s*1.46],[3.3,30.47,s*.88],.54,0x4d5250,M.steel)
      g.tube([2.76,30.28,s*.84],[-2.98,33.49,s*.77],.39,0x363a35,M.zinc)
      g.tube([-1,26.45,s*1.41],[1.44,30.77,s*.85],.18,0x42453d)
      g.tube([-3.02+s*.67,33.74,-4.28],[-3.02+s*.67,33.74,4.28],.34,0x423e36,M.steel)
      g.tube([-3.02,33.74,s*4.19],[-3.02,32.59,s*5.42],.29,0x3d3d35,M.steel)
    }
    g.box(-3,33.39,0,1.57,.29,6.25,0x85877d,M.zinc)
    g.tube([3.3,30.47,-1.08],[3.3,30.47,1.08],.94,0x62665e,M.zinc)
  }))
}

export function pickups(g:Shop,v:Vehicle,height=24.9){
  for(const x of v.pantos){
    const d=x>=0?-1:1
    const diamond=['ge','sunrise','sleeper','british','db'].includes(v.shell)
    if(diamond){
      const y=height+1.3,mid=(y+33.57)/2
      g.box(x,y,0,11.6,.64,6.18,0x6c716a,M.zinc)
      for(const s of signs)for(const j of signs){
        g.cyl(x+s*4.5,height+.66,j*2.5,.77,1.55,0x918969,M.steel)
        for(let k=0;k<3;k++)g.cyl(x+s*4.5,height+.19+k*.35,j*2.5,1.24,.19,0xe7dfbf)
        g.tube([x+s*3.38,y,j*2.39],[x+s*7.77,mid,j*2.04],.42,0x504d46,M.steel)
        g.tube([x+s*7.77,mid,j*2.04],[x+s*.54,33.45,j*1.19],.31,0x444340,M.steel)
        g.tube([x+s*5.81,mid-1.55,j*2.05],[x+s*1.04,y+.52,-j*2.07],.18,0x5c5852,M.steel)
      }
      for(const s of signs){
        g.cyl(x+s*7.77,mid,0,.77,4.62,seal,M.zinc,across)
        g.tube([x+s*.67,33.74,-4.28],[x+s*.67,33.74,4.28],.34,0x453f3a,M.steel)
        g.tube([x,33.74,s*4.19],[x,32.6,s*5.42],.29,seal,M.steel)
      }
      g.box(x,33.43,0,1.77,.28,6.56,0x88837a,M.zinc)
    }else pantograph(g,x+d*3.02,d,height)
    for(const s of signs){
      g.box(x,height+.15,s*4.53,18.12,.41,.74,0x7e817e,M.steel)
      for(let i=-2;i<=2;i++)g.box(x+i*4.1,height+.37,s*4.53,3.8,.18,1.91,0x8b8c87,M.zinc)
    }
    const next=x+15.5*d
    for(let i=0;i<2;i++){
      const u=next+i*4.56*d
      g.cyl(u,height+1.44,.26,1.09,3.17,0x66625a,M.steel)
      for(let j=0;j<5;j++)g.cyl(u,height+.34+j*.48,.26,2.11,.27,0xb9af90,M.zinc)
      g.oval(u,height+3.23,.26,.72,.62,.87,brass,M.steel)
    }
    g.tube([next,height+3,.26],[next+4.56*d,height+3,.26],.26,0xa07b4e,M.steel)
    g.tube([next,height+3,.26],[next-9.4*d,height+1.92,.26],.21,0x63493a)
  }
}

export function radiator(g:Shop,x:number,y:number,z:number,length:number,w:number,c=0xa4a6a3,fans=2){
  g.box(x,y+.71,z,length,1.48,w,tint(c,.79),M.zinc)
  g.box(x,y+1.54,z,length-.69,.55,w-.33,c,M.satin)
  for(let i=0;i<fans;i++){
    const u=x+length*((i+.5)/fans-.5),r=Math.min(w*.779,length/fans*.74)
    g.cyl(u,y+1.831,z,r,.16,seal,M.satin)
    g.cyl(u,y+1.92,z,r*.21,.18,c,M.zinc)
    for(let j=0;j<8;j++)g.box(u,y+1.93,z,.174,.146,r*.92,tint(c,.65),M.steel,j*PI/8)
    for(let j=-5;j<=5;j++)g.box(u+j*r*.084,y+2.09,z,.18,.17,r*Math.sqrt(1-(j*.16)**2),c,M.zinc)
  }
  for(const s of signs)for(let i=0;i<length/1.26-1;i++){
    g.box(x-length*.5+1.18+i*1.26,y+.86,z+s*w*.5,.76,.89,.083,0x3c4241,M.satin)
  }
}

export function serviceTruck(g:Shop,wb:number,axles:number){
  const triple=axles===3,h=triple?wb/2+3.68:3.1
  g.box(0,5.2,0,2*h,2.31,13.02,0x383a3d,M.dark)
  for(const s of signs){
    const z=s*7.13
    g.box(0,4.92,z,h*2,1.7,1.74,0x46474a,M.zinc)
    g.box(0,3.92,z,h*1.71,1.89,1.19,0x595a58,M.satin)
    for(const d of triple?[-1,0,1]:[0]){
      const x=d*wb*.5
      g.box(x,3.51,z,4.21,3.52,1.49,0x4c4d4b,M.zinc)
      g.cyl(x,3.02,8.1*s,2.48,1.04,0x323334,M.satin,across)
      g.cyl(x,3.02,8.7*s,1.59,.45,0x676562,M.steel,across)
      for(const b of signs)g.cyl(x+b*.48,3.02,8.98*s,.3,.24,0xb0a99a,M.zinc,across)
      if(triple)for(const t of signs){
        const u=x+3.1*t
        g.cyl(u,3.99,z,1.06,2.65,0x353534,M.dark)
        for(let j=0;j<4;j++)g.cyl(u,3.17+j*.47,z,1.64,.22,0x696966,M.zinc)
        g.tube([u,2.67,z],[x,2.18,z],.64,0x494846,M.zinc)
        g.tube([x+t*1.64,4.6,s*8.51],[u,5.56,s*8.51],.35,0x9a927b,M.steel)
      }
    }
    if(triple){
      g.tube([-h+.52,2.36,z],[h-.52,2.36,z],.36,0x85837a,M.steel)
      for(const d of signs)g.cyl(wb*.25*d,4.85,8.12*s,1.87,3.17,0x373735,M.steel,along)
    }
  }
}
export function underbody(g:Shop,v:Vehicle,ends=0,bullet=false){
  const half=v.length*.5-2.8,w=v.width-1.2
  const trim=ends*(v.direction===2?2:Math.abs(v.direction))
  const center=v.direction===2?0:-v.direction*ends*.5
  g.box(center,7.18,0,2*half-trim,1.53,w,0x393b3c,M.dark)
  const span=v.pivot-v.wheelbase-9
  if(span<4)return
  g.box(0,5.49,0,span,2.47,w-3,0x383834,M.dark)
  for(const s of signs){
    const z=s*(w*.5-2.68),n=Math.max(2,Math.floor(span/10))
    const step=span/n
    for(let i=0;i<n;i++){
      const c=tint(0x70716c,.88+.08*((i+1)%3)),h=i%3===1?4.5:3.64
      const x=-span*.5+(i+.5)*step
      g.box(x,6.79-h*.5,z,step-.35,h,4.16,c,M.zinc)
      g.box(x,6.7-h*.5,z+s*2.16,step-.82,h-.5,.18,tint(c,1.12),M.satin)
      if(i%2)for(let j=0;j<5;j++)g.box(x,6.06-j*.52,z+s*2.29,step-.99,.24,.134,rubber)
      else for(const q of signs)g.box(x+q*step*.28,5.15,z+s*2.29,.42,.93,.18,0xb0a694,M.steel)
    }
    if(!bullet)g.tube([-span*.5,6.64,z+s*2.64],[span*.5,6.64,z+s*2.64],.38,seal,M.steel)
  }
}
