import * as T from 'three'
import {clamp,rng,lerp} from '../core/geometry.ts'

// Periodic noise at several physical scales and a packed tessellation of
// irregular ballast grains. All channels are used as data, in linear space.
export function makeNoise(){
  const r=rng(101079), n=512
  const data=new Uint8Array(4*n*n)
  const base=Float32Array.from({length:n*n},()=>r())
  const grid=(x:number,y:number)=>base[(x&511)+(y&511)*512]
  function value(x:number,y:number,p:number){
    const i=Math.floor(x/p),j=Math.floor(y/p)
    const a=x/p-i,b=y/p-j
    return lerp(lerp(grid(i*p,j*p),grid((i+1)*p,j*p),a),
      lerp(grid(i*p,(j+1)*p),grid((i+1)*p,(j+1)*p),a),b)
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const index=4*(y*n+x)
    let best=10,second=10,h=0,t=0
    const u=x/8,v=y/8
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const s=Math.floor(u)+a,k=Math.floor(v)+b
      const sx=u-s-grid(s*8,k*8)*.91,sy=v-k-grid(s*8+1,k*8)*.91
      const d=sx*sx+sy*sy
      if(d<best){
        second=best;best=d;h=grid(s*8+2,k*8);t=sx*.25+sy*.32
      }else second=Math.min(second,d)
    }
    const edge=clamp((Math.sqrt(second)-Math.sqrt(best))*8)
    data[index]=grid(x,y)*255
    data[index+1]=255*clamp(.5+(value(x,y,128)*.38+value(x,y,64)*.26+value(x,y,32)*.15+value(x,y,16)*.11+value(x,y,8)*.06+value(x,y,4)*.04-.5)*1.96)
    data[index+2]=255*clamp(.09+(.1+h*.55+.16+t)*(.37+.63*edge))
    data[index+3]=255*h
  }
  const texture=new T.DataTexture(data,n,n)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
  texture.anisotropy=4;texture.needsUpdate=true
  return texture
}
export function makeLeaves(cedar:boolean){
  const c=document.createElement('canvas')
  c.width=c.height=512
  const g=c.getContext('2d')!,r=rng(cedar?4410:29210)
  g.translate(256,256)
  const leaf=(x:number,y:number,s:number,a:number,value:number)=>{
    const l=Math.floor(clamp(value,0,1)*255)
    g.fillStyle='rgb('+l+','+l+','+l+')'
    g.beginPath();g.ellipse(x,y,s,s*r(.38,.8),a,0,Math.PI*2);g.fill()
  }
  const branch=(x:number,y:number,x1:number,y1:number,w:number)=>{
    g.lineWidth=w;g.strokeStyle='#585858';g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()
  }
  if(cedar){
    // A single curved bough. Several dozen are arranged around each trunk.
    branch(0,243,0,-210,7)
    for(let i=0;i<36;i++){
      const t=(i+r())/36,side=i%2?1:-1
      const x=r(-7,7),y=219-t*429,w=r(.56,1.13)*(20+151*Math.pow(1-t,.54))
      const dy=-r(56,122)*(1-.874*t)
      branch(0,y,x+side*w,y+dy,3.6-t*2.15)
      for(let k=0;k<13;k++){
        const d=r(.1,1.1),u=x+side*d*w,v=y+dy*d
        const du=side*r(-21,37),dv=-r(14,44),val=r(.31,.73)+t*.14
        branch(u,v,u+du,v+dv,1.49)
        for(let j=0;j<22;j++){
          const a=r(),b=r(-14,14)
          leaf(u+du*a+b,v+dv*a+r(-8,8),r(2,8.7),-.83*side+b*.041,val+r(-.15,.17)+a*.084)
        }
      }
    }
  }else{
    // Irregular clumps on smaller twigs. Large unfilled spaces between
    // lobes reveal the warm trunk and the next layer of vegetation.
    for(let i=0;i<24;i++){
      const a=i*2.399,v=r(.51,1)
      const x=161*v*Math.cos(a),y=162*v*Math.sin(a)
      branch(0,0,x,y,2.96)
      for(let k=0;k<5;k++){
        const u=x+r(-49,49),w=y+r(-48,48),rad=r(15,53)
        const val=r(.38,.89)-w*.00054
        branch(x*.73,y*.73,u,w,1.8)
        for(let j=0;j<40;j++){
          const a2=r(0,6.28),r2=rad*r()**.72
          const dx=r2*Math.cos(a2),dy=.84*r2*Math.sin(a2)
          leaf(u+dx,w+dy,r(2.16,6.15),r(-3,3),val+r(-.23,.17)-dy*.002-.11*r2/rad)
        }
      }
    }
  }
  const t=new T.CanvasTexture(c)
  t.anisotropy=4
  return t
}

// A 42 mm patch of chopped grass over dark, stippled earth. Each fibre is
// tapered from a shaded root to a dusty tip. The two middle channels carry
// its direction and the last records the dry straw fraction. Mips average
// individual strands at a distance instead of making the ground sparkle.
export function makeFlock(){
  const n=768,r=rng(281997),a=new Uint8Array(4*n*n)
  for(let i=0;i<a.length;i+=4){
    a[i]=r(38,147);a[i+1]=r(58,192);a[i+2]=r(58,192);a[i+3]=r(12,234)
  }
  for(let j=0;j<115000;j++){
    const x=r(0,n),y=r(0,n)
    const wind=.8*Math.sin(6.283*x/n)+.71*Math.cos(18.85*y/n)
    const angle=r(-2.84,3.1)+wind
    const sx=Math.cos(angle),sy=Math.sin(angle)
    const len=2+Math.floor(18*r()**2.73),tint=r(),v=r(63,179)
    const cx=sx*94,cy=sy*94
    for(let k=0;k<len;k++){
      const t=k/len,u=x+sx*k,w=y+sy*k
      const xi=Math.floor(u),yi=Math.floor(w),dx=u-xi,dy=w-yi
      const light=Math.min(255,v*(.71+.79*t))
      for(let i=0;i<4;i++){
        const p=i&1,q=i>>1
        const f=Math.min(1,(p?dx:1-dx)*(q?dy:1-dy)*(2.63-1.15*t))
        const m=((xi+p+n)%n+n*((yi+q+n)%n))*4
        a[m]+=(light-a[m])*f
        a[m+1]+=(128+cx-a[m+1])*f
        a[m+2]+=(128+cy-a[m+2])*f
        a[m+3]+=(tint*255-a[m+3])*f
      }
    }
  }
  const t=new T.DataTexture(a,n,n)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
  t.anisotropy=4;t.needsUpdate=true
  return t
}
