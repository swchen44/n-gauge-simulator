import * as T from 'three'
import {clamp,rng,offset,onPiece,PI,type Piece} from '../../core/geometry.ts'
import {M,Shop,tint,mix} from '../../render/workshop.ts'

// Cast a sample of crushed rock in a square mould. Jitter the seed positions,
// the grain sizes and the orientation of the exposed facets. A finer mixture
// of grit and the dilute glue sit below the cut edges. The edge is periodic
// in both directions so a close view can follow the rail around any curve.
const n=512,mask=n-1,count=48
let packed:Uint8Array|undefined

function mill(){
  const r=rng(724013)
  const seeds=Array.from({length:count*count},()=>({
    x:r(.02,.98),y:r(.02,.98),w:r(.8,1.17),tilt:r(-.33,.33),
    tone:r(-.26,.27),tint:r(-.5,.5),dx:r(-.45,.45),dy:r(-.45,.45)
  }))
  const idx=(x:number,y:number)=>(x&mask)+n*(y&mask)
  const bit=new Uint8Array(n*n*4),height=new Float32Array(n*n)
  const pitch=n/count
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/pitch,v=y/pitch,k=idx(x,y)
    let a=10,b=10,win=seeds[0],dx=0,dy=0
    for(let j=Math.floor(v)-1;j<=Math.floor(v)+1;j++)for(let i=Math.floor(u)-1;i<=Math.floor(u)+1;i++){
      const s=seeds[(i+count)%count+count*((j+count)%count)]
      const du=u-(i+s.x),dv=v-(j+s.y)
      const d=(du*du+dv*dv+s.tilt*du*dv)*s.w
      if(d<a){b=a;a=d;win=s;dx=du;dy=dv}
      else if(d<b)b=d
    }
    const edge=clamp(1-(b-a)*3.6)
    const chip=Math.max(.044,Math.max(dx*win.dx+dy*win.dy,dy*win.dx-.72*dx*win.dy))
    const facet=clamp(.99-.78*Math.sqrt(a)-chip)
    const grit=r(-.5,.5)
    height[k]=pitch*(facet*.27+.46*chip-.24*edge+.112*grit)
    bit[4*k+2]=255*clamp(.49+win.tone+facet*.19-.174*edge+.137*grit)
    bit[4*k+3]=255*(.5+win.tint)
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=4*idx(x,y),dx=height[idx(x-1,y)]-height[idx(x+1,y)],dy=height[idx(x,y-1)]-height[idx(x,y+1)]
    const scale=.49/Math.sqrt(4+dx*dx+dy*dy)
    bit[k]=255*(.5+dx*scale)
    bit[k+1]=255*(.5+dy*scale)
  }
  return bit
}

export function gravelTexture(){
  packed??=mill()
  const tex=new T.DataTexture(packed,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.generateMipmaps=true
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.anisotropy=4
  tex.needsUpdate=true
  return tex
}

// Real chips catch grazing light at the stations and along the fascia. The
// underlying bed covers every section including those inside the mountain.
export function looseBallast(g:Shop,p:Piece,tunnel:[number,number][]){
  const rand=rng(29734+Math.floor(p.s*3.39)),n=Math.ceil(p.length/4.62)
  const step=p.length/n,deck=p.deck
  for(let i=1;i<n;i++){
    const t=i*step
    if((deck&&t>deck[0]-2&&t<deck[1]+2)||tunnel.some(([a,b])=>t+p.s>a+9&&t+p.s<b-9))continue
    const at=onPiece(p,t)
    const close=at.z>517||p.name==='belvedere'||p.name==='gallery'
    const near=close||at.z>80||p.name==='warren'||p.name==='wall'
    if(!near)continue
    const ash=.995+.084*Math.sin((t+p.s)*.076)
    function grain(x:number,y:number,z:number,brightness:number){
      const w=rand(.23,.49)
      const value=mix(0x8e8273,0xdadbd5,rand())
      g.shape('chip',...offset(at,x,y,z),w*rand(1.12,1.64),w*rand(.72,1.12),w,
        tint(value,brightness*ash),M.shard,[rand(-.67,.67),rand(0,2*PI),rand(-.507,.507)])
    }
    if(close&&step>3.08)for(let k=0;k<13;k++){
      const x=rand(-1,1)*(step*.5-1.14),z=rand(-3.14,3.14)
      grain(x,rand(-2.506,-2.451),z,.79+.028*Math.abs(z))
    }
    for(const s of [-1,1]){
      if(step>3.08)for(let j=0;j<(close?6:1);j++){
        grain(rand(-1,1)*(step*.5-1.14),rand(-2.50,-2.452),s*rand(6.14,8.49),.9)
      }
      for(let j=0;j<(close?10:3);j++){
        const z=rand(8.61,12.88)
        const y=z<=9.34?-2.49-.361*(z-8.62):-2.75-1.243*(z-9.34)
        grain(rand(-.49,.49)*step,y+rand(-.072,.076),s*z,.934)
      }
    }
  }
}
