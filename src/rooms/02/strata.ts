import * as T from 'three'
import {rng,lerp,clamp} from '../../core/geometry.ts'

// A tileable plaster mould, in relief. Each bed has its own throw, fractures
// and cant. Dry brushing catches the lips, a darker wash stays in the fissures.
// The packed channels hold the two slopes, value and mineral tint. Generate
// only when entering the mountain room and let the GPU filter the fine work.
let pattern:Uint8Array|undefined
const n=512,mask=n-1
function relief(){
  const r=rng(19750328),field=Float32Array.from({length:n*n},()=>r(-.5,.5))
  const hash=(x:number,y:number)=>field[(x&mask)+n*(y&mask)]
  const index=(x:number,y:number)=>(x&mask)+n*(y&mask)
  const noise=(x:number,y:number,d:number,e=d)=>{
    const u=Math.floor(x/d)*d,v=Math.floor(y/e)*e,t=(x-u)/d,s=(y-v)/e
    return lerp(lerp(hash(u,v),hash(u+d,v),t),lerp(hash(u,v+e),hash(u+d,v+e),t),s)
  }
  const height=new Float32Array(n*n),ore=new Float32Array(n*n)
  const tone=new Float32Array(n*n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=index(x,y)
    const long=noise(x+35,y-32,128,64),cross=noise(x,y,64,128)
    const small=noise(x+12,y+53,16,8),cut=noise(x+222,y-117,4)
    const warped=x+57*cross+18*noise(x,y,16,32)+4*cut
    const up=y+39*long+10*small+3*cut+1.7*noise(x,y,2)
    let h=11*long+10*cross+1.8*small+1.3*cut+.31*hash(x,y)
    let dark=0,colour=0
    for(let j=0;j<3;j++){
      const w=128>>j,l=j===0?64:j===1?32:8
      const sy=up+noise(warped+187,up+66,l,l)*l*.23+37*j
      const row=Math.floor(sy/l),v=sy/l-row
      const shift=hash(243,row*l+26)
      const sx=warped+shift*w+v*l*shift*1.74
      const col=Math.floor(sx/w),u=sx/w-col
      const id=hash(col*w+77,row*l+61),pitch=hash(col*w+9,row*l+103)
      const dist=Math.min(Math.min(v,1-v)*l,Math.min(u,1-u)*w)
      const gap=clamp(1-dist/(.55+l*.086))
      const strength=(.73+id*.52)*(.68+noise(x+38*j,y,64,32))
      const joint=gap*strength
      h+=l*(.198*id+.133*pitch*(u-.5)+v*.079-.169*joint)
      dark+=joint*.165
      colour+=id/(j+1)
    }
    // Slate chips flake off along finer inclined seams.
    const thin=noise(warped,up,16,4)
    h+=.88*thin-.85*Math.abs(2*noise(warped,up,8,8)-.12)
    height[k]=h
    ore[k]=.5+.51*colour+.44*noise(warped+34,up-81,128,64)
    tone[k]=.52+.236*colour+.141*hash(x,y)+.11*thin+.15*small-dark
  }
  const data=new Uint8Array(4*n*n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=index(x,y),h=height[k]
    const d=(dx:number,dy:number)=>height[index(x+dx,y+dy)]
    const gx=d(-1,0)-d(1,0),gy=d(0,-1)-d(0,1)
    const l=.48/Math.sqrt(3.4+gx*gx+gy*gy)
    let wash=0,edge=0
    for(let j=1;j<=16;j*=2){
      const hollow=((d(-j,0)+d(j,0)+d(0,-j)+d(0,j))*.25-h)/j
      wash+=clamp(hollow)*.174
      edge+=clamp(-hollow)*.109
    }
    data[k*4]=255*(.5+gx*l)
    data[k*4+1]=255*(.5+gy*l)
    data[k*4+2]=255*clamp(tone[k]-wash+edge)
    data[k*4+3]=255*clamp(ore[k])
  }
  return data
}
export function stoneTexture(){
  pattern??=relief()
  const t=new T.DataTexture(pattern,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.generateMipmaps=true
  t.minFilter=T.LinearMipmapLinearFilter
  t.magFilter=T.LinearFilter
  t.anisotropy=4
  t.needsUpdate=true
  return t
}
