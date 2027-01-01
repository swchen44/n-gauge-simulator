import * as T from 'three'
import {PI,onPiece,offset,pos,clamp,type Piece,type V3} from '../../core/geometry.ts'
import {M,Shop} from '../../render/workshop.ts'
import {flexBed,type Update} from '../../render/rails.ts'
import type {Stage} from '../../render/stage.ts'
import {roads,cuts,half,sku,bridgeLength,width,depth,rear,front,shelter,rock,step} from './tracks.ts'
const signs=[-1,1],metal=0x525958,post=0x6c716d,steel=0x585556,wire=0x463c2d
export function permanent(g:Shop){
  for(const {id,stockNo,path,start,end,cover} of cuts){
    const mid=path.at((start+end)/2),len=end-start
    const part=g.catalog.add(sku,pos(mid),[len,7.43,26.8],len/1000,mid.a,
      [id+' · 第 '+stockNo+' 支 · '+len.toFixed(1)+' mm',id+' · #'+stockNo+' · '+len.toFixed(1)+' mm'],id)
    part.underCover=cover
    const bridge=roads.find(r=>r.path===path)!.bridge
    for(const p of path.pieces){
      const l=Math.max(p.s,start),r=Math.min(p.s+p.length,end)
      if(r-l<.001)continue
      const piece:Piece={...p,id,s:l,length:r-l,origin:onPiece(p,l-p.s),sweep:p.sweep*(r-l)/p.length}
      if(l<bridge+bridgeLength&&r>bridge)piece.deck=[Math.max(l,bridge)-l,Math.min(r,bridge+bridgeLength)-l]
      flexBed(g,piece,part,l===start,r===end)
    }
    const a=path.at(start)
    for(const k of signs)g.kit('of-joint',offset(a,0,-1.52,k*4.775),[9,1,1.4],()=>g.box(0,0,0,9,.79,1.31,0xb5ac93,M.steel),a.a)
  }
}

export function catenary(stage:Stage,g:Shop,updates:Update[]){
  for(const [i,{path,route,bridge}] of roads.entries()){
    // Mast spacing shortens on bends. Keep the contact wire vertically
    // above the track within each span, including at straight transitions.
    let serial=0
    for(const piece of path.pieces){
      const n=Math.ceil(piece.length/(piece.radius?91:172))
      for(let j=0;j<n;j++){
        const s=piece.s+piece.length*j/n,next=s+piece.length/n,a=path.at(s)
        const span=next-s,over=bridge<s&&s<bridge+bridgeLength
        const bore=route.tunnel.some(([l,h])=>l<s&&s<h)
        const side=i?-1:(Math.abs(a.z-front)<2&&a.x< -760||Math.abs(a.z-rear[0])<1&&a.x<1240&&a.x>220)?-1:1
        const mast=offset(a,0,0,side*20.66)
        if(!bore)g.kit('of-mast',mast,[5.1,62,4.5],()=>{
          g.box(0,-4.3,0,6.4,10.81,6.63,0x858480,M.concrete)
          if(over)g.box(0,-7,-3.89*side,4,3.2,12.4,metal,M.zinc)
          for(const k of signs)g.box(k*1.86,29.3,0,.43,57.8,2.65,post,M.zinc)
          for(let u=0;u<9;u++)g.beam([1.81,1.4+u*6.3,0],[-1.81,7.7+u*6.3,0],.41,metal,M.zinc)
          g.tube([0,51,0],[0,51,-side*22.16],.57,metal,M.steel)
          g.tube([0,43,0],[0,51,-side*18.5],.53,metal,M.zinc)
          g.tube([0,47,-side*9],[0,40.36,-side*20.66],.39,metal,M.zinc)
          for(let k=0;k<4;k++)g.cyl(0,50.61-.72*k,-side*20.66,2,.42,0x625449,M.polished)
          g.box(0,18,0,4.52,4.9,2.81,0xf0bc42,M.satin)
          g.box(0,58.2,0,4.7,.59,3.19,post,M.snowRoof)
        },a.a,1,undefined,'OF-M'+path.id+'-'+(++serial))
        const length=span*2,w=path.at(s+span/2)
        const cable=g.catalog.add('of-wire',offset(w,0,43),[span,9,1],length*.001,w.a)
        cable.underCover=bore
        g.use(cable,()=>{
          const height=(k:number)=>48.7-1.8*Math.sin(k*PI/6)
          for(let k=0;k<6;k++){
            const p=path.at(s+span*k/6),b=path.at(s+span*(k+1)/6)
            const at=(t:typeof a,y:number):V3=>[t.x,t.y+y,t.z]
            g.tube(at(p,40.4),at(b,40.4),.223,wire,M.cable)
            g.tube(at(p,height(k)),at(b,height(k+1)),.176,wire,M.cable)
            if(k%2)g.tube(at(p,40.4),at(p,height(k)),.122,metal,M.cable)
          }
        })
      }
    }
    for(const {s,side,dir,id} of route.signals!){
      const a=path.at(s),p=offset(a,0,0,side*18.4)
      const sign=g.kit('of-signal',p,[5.33,47,6.2],()=>{
        g.box(0,-2,0,5.4,9.55,5.4,0x756f60,M.concrete)
        g.cyl(0,19.4,0,1.14,38,0x70716f,M.steel)
        g.box(0,34,0,2,11,4.08,0x252727,M.zinc)
        for(const j of [0,1,2])g.cyl(-dir*.86,30.91+j*3,0,2.82,2.4,0x181819,M.dark,[0,0,PI/2])
      },a.a,1,undefined,'OF-S-'+id)
      const lamps=['red','yellow','green'].map((_,j)=>{
        const obj=new T.Group(),f=new Shop(g.catalog,g.materials,obj,0,sign)
        f.oval(...offset(a,-dir*2.25,30.91+j*3,side*18.4),1.93,1.91,1.92,[0xff3316,0xffc938,0x43ff96][j],M.lamp)
        f.finish();stage.sceneryMotion.add(obj)
        return obj
      })
      updates.push(r=>{
        const state=r.aspect(route,s,dir)
        lamps.forEach((p,j)=>p.visible=['red','yellow','green'][j]===state)
      })
    }
  }
}
export function bores(stage:Stage){
  const w=width/5,d=depth/5,values=new Uint8Array(w*d*8)
  for(const [i,{path,atBack}] of roads.entries())for(const [j,[x0,x1]] of [shelter,rock].entries()){
    const z=j?rear[i]:front-step*i
    for(let k=Math.floor((x0+width/2)/5);k<Math.ceil((x1+width/2)/5);k++){
      const x=(k+.5)*5-width/2
      const y=path.at(j?atBack(x):x+half).y
      for(let p=Math.floor((z+depth/2-23)/5);p<(z+depth/2+23)/5;p++){
        const idx=4*(p*w+k)
        values[idx]=Math.round((j?255:154)*clamp(Math.min(x-x0,x1-x)/45))
        values[idx+w*d*4]=Math.round(y*255/192)
      }
    }
  }
  const t=new T.DataTexture(values,w,d*2)
  t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true
  stage.uniform.tBores.value=t
  stage.uniform.uBoreScale.value.z=192
}
