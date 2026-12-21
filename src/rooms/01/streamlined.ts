import * as T from 'three'
import { PI,lerp,smooth,type V3 } from '../../core/geometry.ts'
import type { Vehicle } from '../../core/types.ts'
import { Shop,M } from '../../render/workshop.ts'
import { signs,sideOn,faceOn,seal,rubber,rounded,lens,wiper,type Bulb } from './machine.ts'
import { finish } from './liveries.ts'
import { shell } from './cabs.ts'

const ink=0x11151b,frost=0xeff0ee,slate=0x535b61,navy=0x233e6e,canary=0xffca10,jade=0x008f8b
function city(g:Shop,v:Vehicle,e:number,b:Bulb[]){
  const p=finish(v),len=p.nose,w=v.width*.5,local=v.shell==='green'
  const c=local?0xb4babb:frost,stripe=local?0x98c949:0xae263d
  const f=local?.87:1
  const a=e-len
  g.box(a+1.33,15.34,0,2.21,14.84,17.82,0x1e2226,M.interior)
  g.box(a+7.13,12.94,0,7.41,1.07,12.04,0x2e3233,M.interior)
  for(const s of signs){
    g.box(a+3.27,14.31,s*3.13,3.22,1.11,4.86,ink,M.interior)
    g.box(a+2.61,16.84,s*3.13,1.15,4.73,4.44,ink,M.interior)
  }
  if(local)shell(g,e,len,true,[
    [2.38,2.44,3.73,7.19,1.25,slate],[3.28,3.04,1.48,8.18,1.59,slate],
    [5.51,6.81,.61,9.11,2.28,c],[8.11,8.07,.19,w,2.89,c],[8.57,10.06,0,w,3.62,ink,M.lacquer],
    [9.31,11.31,0,w,4.18,c],[9.81,11.97,.11,w,4.38,stripe],
    [10.14,13.77,.21,w,4.61,stripe],[10.47,13.94,.29,w,4.69,ink,M.lacquer],
    [13.77,14.28,1.21,w,4.8,0x22282c,M.lacquer],[14.21,14.82,1.49,w,4.47,ink,M.lacquer],
    [19.55,20.15,5.09,w,3.56,ink,M.lacquer,true],[20.73,20.69,5.91,w,3.5,ink,M.lacquer],
    [22.07,21.56,6.97,9.43,3.31,ink,M.lacquer],[23.35,22.97,8.08,8.81,2.48,c],
    [24.55,24.45,10.61,6.72,1.67,c],[24.93,24.93,12.2,2.89,1.26,c]
  ])
  else shell(g,e,len,true,[
    [2.81,3.21,5.67,7.14,1.46,0x44474c],[4.59,5.56,2.36,8.96,2.34,0x797c82],
    [6.66,7.33,.66,9.42,3.11,c],[8.76,7.76,0,w,3.29,c],[9.21,8.02,0,w,3.81,c],
    [9.83,9.11,.15,w,4.09,ink,M.lacquer],[10.47,10.72,.29,w,4.17,ink,M.lacquer],
    [11.33,12.7,.58,w,4.46,ink,M.lacquer],[13.53,14.31,1.83,w,4.1,ink,M.lacquer],
    [14.22,14.63,2.41,w,4.31,0x1c2329,M.lacquer],
    [20.02,20.43,7.83,w,3.51,ink,M.lacquer,true],[21.63,21.38,9.61,w,3.12,ink,M.lacquer],
    [22.21,21.89,10.88,w,3.17,ink,M.lacquer],[22.71,22.22,11.84,w-.11,3.33,stripe],
    [23.91,23.64,13.64,w-.91,2.51,c],[24.62,24.61,15.49,6.77,1.91,c],[24.94,24.94,16.29,3.66,1.16,c]
  ])
  for(const q of signs){
    const x=e-(local?1.57:2.63)
    wiper(g,x+.38,14.49,q*4.81,-q,4.41,local?.68:.931)
    g.at([e-(local?1.21:1.78),12.39,6.15*q],[0,q*.23,local?.34:.55],()=>{
      rounded(g,.067,0,0,1.73,3.94,.74,ink,M.lacquer,faceOn)
    })
    lens(g,b,e-(local?1.13:1.64),12.23,6.11*q,1.02)
    lens(g,b,e-(local?.84:1.16),11.23,6.04*q,.62,.62,'tail')
    g.tube([e-.3,7.84,5.91*q],[e-.2,7.64,1.61*q],.16,0x414947,M.zinc)
    g.box(a+2.82,14.71,w*q,.16,13.54,.18,0x44474a,M.satin)
    g.box(a+3.82,12.19,(w+.12)*q,1.42,.21,.23,0xb9c0bc,M.steel)
  }
  g.sign(e-(local?5.38:8.44),20.24,0,4.82,1.16,local?'區間車':'新自強',{size:36,ink:'#ffa45c',bg:'#10171a'},[0,PI/2,0],1)
  if(local)g.sign(e-.35,11.54,0,2.85,.92,'電 車',{size:24,bg:'#22272a',ink:'#cbd3ce'},faceOn)
}

// Longitudinal sections, measured back from the point of the nose.
// depth, half beam, chin, line, shoulder, crown, canopy height, canopy radius
type Section=[number,number,number,number,number,number,number,number]
const u3:Section[]=[
  [0,.01,10.43,10.46,10.49,10.52,0,1],
  [.81,2.63,8.96,10.4,10.9,11.54,0,1],
  [2.5,4.78,7.55,10.07,11.18,12.24,0,1],
  [6,6.39,6,9.85,11.37,12.56,0,1],
  [12,7.29,5.16,9.57,11.54,12.92,0,1],
  [22,7.95,4.34,9.69,12.13,13.84,0,1],
  [32,8.81,3.74,10.07,12.28,14.67,0,1],
  [39,9.31,3.59,10.73,12.56,15.34,.17,3.45],
  [46,9.77,3.4,11.36,13.16,15.96,1.18,4.21],
  [49,9.97,3.14,11.7,13.41,16.25,2.19,4.59],
  [54,10.19,2.95,12.1,14.16,16.82,3.81,5.16],
  [60,10.36,2.88,12.47,15.15,17.73,4.2,5.62],
  [63,10.41,2.82,12.59,15.64,18.21,4.04,5.77],
  [66,10.44,2.82,12.59,16.12,18.65,3.92,5.93],
  [72,10.47,2.87,12.59,17.36,20.32,2.46,6.51],
  [79,10.47,2.9,12.59,18.47,21.75,1.24,6.95],
  [86,10.47,2.96,12.59,19.18,22.86,.3,7.17],
  [91.64,10.47,2.96,12.59,19.48,23.22,0,7.27]
]
const t5:Section[]=[
  [0,.04,8.29,8.33,8.48,8.57,0,1],
  [1,3.64,6.41,8.01,9.64,10.41,0,1],
  [3.1,6.39,5.42,7.9,10.04,11.66,0,1],
  [7.2,8.07,4.45,7.89,10.86,12.71,0,1],
  [11.6,8.95,4.07,8.2,11.61,13.52,0,3.44],
  [15.2,9.41,3.44,8.63,12.06,14.27,.61,4.48],
  [18.7,9.81,3.11,9.36,12.6,15.18,1.82,5.11],
  [22.1,10.04,2.94,10.47,13.45,15.86,3.71,5.66],
  [25,10.21,2.91,11.55,14.49,16.64,4.33,6.07],
  [29,10.32,2.92,12.36,15.62,17.58,4.68,6.45],
  [32.1,10.47,2.96,12.61,16.33,18.52,4.26,6.81],
  [35,10.515,2.96,12.64,17.03,19.39,3.57,7.12],
  [43,10.515,2.96,12.64,18.32,21.26,1.78,7.53],
  [52.2,10.515,2.96,12.64,19.54,22.96,.1,7.71],
  [57.2,10.515,2.96,12.64,19.78,23.06,0,7.71]
]
// Monotone cubic tangent in each measured channel, avoiding ripples at
// the start and end of the taper and at the blend into the driver's hood.
function section(rows:Section[],i:number,f:number){
  const a=rows[i],b=rows[i+1],l=rows[Math.max(0,i-1)],r=rows[Math.min(i+2,rows.length-1)]
  const span=b[0]-a[0],t=Math.max(.00001,a[0]-l[0]),u=Math.max(.00001,r[0]-b[0])
  const slope=(a:number,b:number)=>a*b>0?2*a*b/(a+b):0
  return a.map((x,k)=>{
    if(!k)return x+f*span
    const d=b[k]-x
    const m0=slope((x-l[k])*span/t,d),m1=slope(d,(r[k]-b[k])*span/u)
    return x+f*(m0+f*(3*d-2*m0-m1+f*(m0+m1-2*d)))
  }) as Section
}

function bullet(g:Shop,v:Vehicle,e:number,b:Bulb[]){
  const east=v.shell==='falcon',rows=east?u3:t5
  const roof=east?jade:canary,chin=east?0xbfc7c7:0x81817a
  const cabin= east?[46,49,60,63,66,72]:[18.7,22.1,29,32.1,35,43]
  const xyz=(p:V3)=>new T.Vector3(...p)
  for(const sign of signs){
    const grid:V3[][]=[],index:number[]=[],planes:Section[]=[]
    function cut(row:Section){
      const [d,w,low,waist,shoulder,high,h,span]=row
      const x=e-d
      const ring:V3[]=[]
      const point=(y:number,z:number)=>ring.push([x,y,z*sign])
      const step=Math.max(low,Math.min(6.6,low+(waist-low)*.58))
      point(low,0)
      point(low,w*.73)
      for(let j=1;j<=5;j++){
        const a=j*PI*.1
        point(lerp(low,step,1-Math.cos(a)),(.73+.237*Math.sin(a))*w)
      }
      point(step+.12*(waist-step),w*.974)
      const band=east?1:smooth(10,28,d)
      point(lerp(step,waist,.37),w*.987)
      for(const h of (east?[1.16,.87,.0]:[2.31,2.0,1.83,.31,0])){
        point(waist-Math.min((waist-step)*.61*band,h*band),w*(1-h*.0023))
      }
      point(shoulder,w)
      for(let j=1;j<=21;j++){
        const f=j/21*Math.PI*.5,z=w*Math.cos(f)
        const swell=h*Math.pow(Math.max(0,1-(z/span)**2),1.34)
        point(shoulder+(high-shoulder)*Math.sin(f)+swell,z)
      }
      index.push(east?12:14)
      grid.push(ring);planes.push(row)
    }
    for(let k=0;k<rows.length-1;k++){
      const n=Math.max(2,Math.ceil((rows[k+1][0]-rows[k][0])/1.68))
      for(let j=0;j<n;j++)cut(section(rows,k,j/n))
    }
    cut(rows.at(-1)!)
    const normals=grid.map((r,i)=>r.map((p,j)=>{
      const rise=xyz(r[Math.min(j+1,r.length-1)]).sub(xyz(r[Math.max(0,j-1)]))
      const along=xyz(grid[Math.min(i+1,grid.length-1)][j]).sub(xyz(grid[Math.max(i-1,0)][j]))
      const normal=rise.cross(along).multiplyScalar(sign)
      if(j===0||j===r.length-1)normal.z=0
      return normal.normalize().toArray()
    }))
    for(let i=1;i<grid.length;i++){
      const d=(planes[i][0]+planes[i-1][0])*.5
      const a=grid[i-1],r=grid[i],n=normals[i-1],m=normals[i]
      for(let j=0;j<r.length-1;j++){
        const z=Math.abs((a[j][2]+r[j+1][2])*.5)
        const crown=j>=index[i]
        const cutout=planes[i][7]
        let color=j<7?chin:!east?canary:j<10?0xe9ece7:j===10?0xda3488:jade
        let material:number=j<7?M.satin:M.coach
        if(j<7&&d<(east?13:6))color=east?0xe9ece7:canary
        if(!east&&d>12&&[9,11].includes(j))color=navy
        if(crown&&d>cabin[0]&&d<cabin[5]){
          const band=.86+.22*smooth(cabin[0],cabin[1],d)
          if(d<cabin[3]&&z<cutout*band){
            material=M.lacquer;color=ink
            if(z<cutout*(band-.115)&&d>cabin[1]-.83&&d<cabin[2]+.78){
              color=0x162838;material=M.polished
            }
          }else if(d>cabin[3]&&d<cabin[4]+1.72&&z>cutout*.67&&z<cutout*.97){
            color=0x152536;material=M.polished
          }
        }
        g.face([a[j],a[j+1],r[j+1],r[j]],color,material,undefined,[n[j],n[j+1],m[j+1],m[j]])
      }
    }
    const line=(i:number,j:number,k:number,l:number,c:number,d=.12)=>{
      const q=(a:number,b:number)=>xyz(grid[a][b]).addScaledVector(xyz(normals[a][b]),.054).toArray()
      g.tube(q(i,j),q(k,l),d,c,M.satin)
    }
    for(const d of [east?12:7.2,east?79:43]){
      const i=planes.findIndex(v=>v[0]>=d-.02)
      for(let j=2;j<grid[i].length-1;j++)line(i,j,i,j+1,east?0x616e6f:0xad8719,.101)
    }
    const q=planes.findIndex(v=>v[0]>=cabin[0]-.1),k=planes.findIndex(v=>v[0]>=cabin[2]-.05)
    const j=grid[q].length-1
    for(let i=q+1;i<=k;i++)line(i-1,j,i,j,0x1b1f21,.24)
    const edge=east?4:5
    line(q+2,j-edge,q+4,j-edge+2,0x434445,.18)
    line(q+2,j-edge,q+5,j-edge,0x151616,.16)
    if(east){
      for(let i=0;i<4;i++){
        const u=e-21.44-i*2.04
        g.box(u,5.76+i*.07,sign*(7.54+i*.16),1.54,.35,.24,0x71777a,M.satin,[0,sign*.06,0])
      }
    }
  }
  const x=e-(east?50.27:12.77)
  for(const q of signs){
    if(east){
      // Lights at the upper edge of the windscreen.
      const x=e-61.95
      g.oval(x,22.15,q*.79,2.02,.71,1.61,0x272827,M.lampLens)
      lens(g,b,x+.63,22.16,.88*q,1.42,.53,'head',false)
      lens(g,b,x+.69,22.11,1.84*q,.56,.41,'tail',false)
    }else{
      g.oval(x,12.67,q*5.26,3.39,.62,3.82,0x584021,M.lampLens,[0,q*.13,-.18])
      lens(g,b,x+.85,12.79,q*5.03,1.99,.73,'head',false)
      lens(g,b,x+.92,12.42,q*6.34,.71,.62,'tail',false)
    }
  }
}
export function streamlined(g:Shop,v:Vehicle,e:number,b:Bulb[]){
  if(v.shell==='hitachi'||v.shell==='green')city(g,v,e,b)
  else bullet(g,v,e,b)
}
