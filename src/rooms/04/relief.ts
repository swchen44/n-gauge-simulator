import {base,spine} from './tracks.ts'
import {clamp,lerp,smooth} from '../../core/geometry.ts'

const {sin,cos,abs,hypot,max,min}=Math
const island=(x:number,z:number,cx:number,cz:number,a:number,b:number)=>
  hypot((x-cx)/a,(z-cz)/b)
const arch=(r:number)=>1-smooth(.16,1,r)
export const coastStart=960
export const seaLeft=-1100,seaRight=1100,seaBack=-530,seaFront=750
export const cols=440,rows=256,step=5
// A branching priel drains into each side. Give the channels different
// tidal cross sections, down to a permanent bed well below the lowest ebb.
export function channel(x:number,z:number){
  const f=z-spine,k=f*.013
  const a=x-124+sin(k)*110+cos(k*.31)*212
  const b=x+463+cos(k*.69+1.7)*92+sin(k*1.54+1)*33
  const c=x-556+sin(k*.51)*124+sin(k*1.19)*25
  const fork=a+max(0,abs(f)-224)*.96+sin(k*2)*18
  const thread=b+min(0,241-abs(f))*1.1+cos(k*2.82)*17
  const inc=abs(f)/630
  return min(abs(a)/(42+inc*76),abs(b)/(26+inc*48),abs(c)/(19+inc*51),
    abs(fork)/(21+inc*18),abs(thread)/(16+inc*14))
}
export function shore(x:number,z:number){
  const edge=abs(x)+cos(z*.017)*21+cos(z*.028+x*.006)*10+sin(z*.008)*24
  const radial=island(x,z,661,-366,263,210)
  const beach=island(x,z,1131,558,471,317)
  return max(smooth(724,918,edge),arch(radial),arch(beach))
}
export function relief(x:number,z:number){
  const d=abs(z-spine)
  // Level ground under both KATO loops, the station concourses and ramps.
  if(z<seaBack||d<38)return base
  if(x< -990||x>1610||x>963&&z<331&&z> -109)return base
  const waves=sin(.015*x+.006*z)*2+sin(.023*z-.012*x)*1.46+cos(.048*x+sin(.02*z)*3)*.66
  const harmonic=cos(.067*z+sin(.03*x))*sin(.03*x)*.9+.46*sin(z*.26+x*.16)
  const edge=shore(x,z),c=channel(x,z)
  let bed=-36+waves+harmonic+1.65*sin(x*.0072+z*.005)
  bed+=clamp((abs(x)-341)/349)*3.74-13.3*smooth(457,625,d)
  bed-=arch(c*.63)*21+arch(c*2.56)*3
  const sand=island(x,z,1081,543,503,230),bank=island(x,z,655,-348,251,209)
  const dune=arch(sand)*(.89+.11*cos(x*.041+z*.068))*19.5+arch(bank)*(32.41+waves*2+harmonic)
  const peak=arch(island(x,z,629,-327,124,94))
  const ledge=1-smooth(39,148+waves*3,d)
  const slope=lerp(bed,base,edge)
  const land=max(slope,lerp(-50,base,ledge)-24*smooth(96,171,d))+(1-ledge)*dune
  const steppe=lerp(land,28.5,smooth(.6,.98,peak))
  // Bring the channel down to the lower edge of the removable horizon.
  const mouth=(1-smooth(789,918,abs(x)))*(1-smooth(-530,-458+24*sin(.019*x),z))
  return lerp(steppe,min(steppe,-55+waves),mouth)
}

// The bathymetry map and visible triangles sample exactly the same surface.
export class Coast {
  data=new Float32Array((cols+1)*(rows+1))
  constructor(){
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)
      this.data[(cols+1)*j+i]=relief(seaLeft+i*step,seaBack+j*step)
  }
  height=(x:number,z:number)=>{
    if(x<seaLeft||x>=seaRight||z<seaBack||z>=seaFront)return relief(x,z)
    const x0=(x-seaLeft)/step,z0=(z-seaBack)/step,i=Math.floor(x0),j=Math.floor(z0)
    const u=x0-i,v=z0-j,t=(cols+1)*j+i,k=t+cols+1,a=this.data
    return u>v?a[t]*(1-u)+a[t+1]*(u-v)+a[k+1]*v:a[t]*(1-v)+a[k]*(v-u)+a[k+1]*u
  }
}

// Front edge of the tidal flats. Each run of four vertices belongs to
// one 5 mm terrain segment. Clip sloping banks at their intersection with
// the waterline so that the cut and the soil only share a boundary.
// Coordinates are relative to the moving surface (local y = 0).
export function fitWaterSection(ground:Coast,level:number,xyz:Float32Array){
  const row=rows*(cols+1)
  for(let i=0;i<cols;i++){
    const a=ground.data[row+i]-level,b=ground.data[row+i+1]-level
    const x=seaLeft+i*step,j=i*12
    const left=a>0&&b<0?x+step*a/(a-b):x
    const right=b>0&&a<0?x+step*a/(a-b):x+step
    xyz[j]=xyz[j+3]=left
    xyz[j+6]=xyz[j+9]=right
    xyz[j+4]=Math.min(0,a)
    xyz[j+7]=Math.min(0,b)
  }
}
