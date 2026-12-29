import type {V3} from '../../core/geometry.ts'
import type {Shop} from '../../render/workshop.ts'
import {M} from '../../render/workshop.ts'
import {supply} from './tracks.ts'

export const desks=[442,614]
type Run={route:V3[],turnout:false,anchor:V3,length:number,extension:number}
export const wiring=new Map<string,Run>()
// Each twin lead leaves the same fan-out as its paired lead. Dimension to
// the rail joint itself, through the board, with bends under the bench.
for(const {line,x,z,id} of supply){
  const i=line==='A'?0:1,y=-278-6*i-(x>0?2:0),u=desks[i]+Math.sign(x)*10
  const route:V3[]=[[u,-301,668],[u,y,639],[x,y,639],[x,y,z],[x,-1.8,z]]
  const length=route.reduce((l,[a,b,c],k)=>l+(k?Math.hypot(a-route[k-1][0],b-route[k-1][1],c-route[k-1][2]):0),0)
  const run:Run={route,turnout:false,anchor:[x,-1.8,z],length,extension:Math.ceil((length*1.1-900)/900)}
  wiring.set(id,run)
  wiring.set('X-'+id,run)
}

export function cables(g:Shop){
  for(const [id,{route,anchor,extension}] of wiring){
    if(!id.startsWith('F-'))continue
    const feed=g.catalog.add('24-818',anchor,[7,4,15],1,0,undefined,id)
    feed.underCover=anchor[2]<0
    g.use(feed,()=>{
      for(const d of [-1,1])g.box(anchor[0],-1.55,anchor[2]+d*4.775,7,.84,1.5,0x8f8c7a,M.steel)
    })
    const t=route[3],part=g.catalog.add('24-825',[t[0],t[1],368],[12,6,470],extension,0,undefined,'X-'+id)
    g.use(part,()=>{
      for(const s of [-1,1]){
        const p=route.map(([x,y,z]):V3=>[x+s*.68,y+s*.7,z+s*.67])
        for(let k=1;k<p.length;k++)g.tube(p[k-1],p[k],1.48,s>0?0x224e9a:0xddd9cd)
      }
      for(let k=0;k<extension;k++)g.box(t[0]+(route[1][0]-t[0])*k/extension,t[1],k?639:375,14,6,11,0xedebda)
    })
  }
  for(const [i,x] of desks.entries()){
    g.kit('24-833',[x,-301,678],[30,7,24],()=>{
      for(const dx of [-10,0,10]){
        g.box(dx,0,0,9,7,20,0xe2dec9)
        g.box(dx,0,-10,6.5,4,.2,0x324344)
      }
      for(const side of [-1,1])g.tube([side,0,8],[side,10,92],1.4,side>0?0x19499b:0xe5dfda)
    })
    g.kit('22-082',[x,-312,542],[73,41,94],()=>{
      g.box(0,0,0,73,41,94,0x2d2e32,M.dark)
      g.tube([27,0,47],[29,18,233],3,0x201f21)
    })
    g.kit('22-018BK',[x,-326,839],[120,66,150],()=>{
      g.box(0,18,0,120,36,150,0x212428,M.casework)
      g.box(0,37,0,118,2,148,0x484e4e,M.casework)
      g.cyl(-7,47,16,68,19,0x223031,M.zinc)
      g.cyl(-7,58,16,60,7,0x151c1f)
      g.box(-7,62,1,4,1,23,0xeeeeda)
      g.box(43,44,21,12,18,45,0x161f1e)
      g.box(43,56,10,14,12,17,0xe3dbcc)
      g.sign(0,38.3,-53,91,16,i?'B   ·   N I E B Ü L L':'A   ·   S Y L T',{ink:'#f7f5e2',bg:i?'#245769':'#ad3324'},[-Math.PI/2,0,0])
    })
  }
}
