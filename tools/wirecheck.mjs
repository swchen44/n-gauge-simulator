import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
import { room } from '../src/rooms/01/room.ts'
import { supports, wireHeight } from '../src/rooms/01/wireplan.ts'
import { bodyAt,bodyPoint } from '../src/core/operation.ts'
import { mod } from '../src/core/geometry.ts'

// Evaluate the lateral intersection of each of the two carbon strips with
// the 3D wire chords in plan. On a branch, include the common running line
// on the approach to its first post. No electrical or mechanical contact.
export function wirecheck(){
  const data={sampleStep:1,stripHalfWidth:4.28,nominalWireHeight:wireHeight,
    minimumVerticalAllowance:wireHeight-.117/2-34.08,paths:{}}
  for(const route of room.circuits){
    for(const path of [route.path,route.siding?.path].filter(Boolean)){
      const posts=supports(route,path)
      const branch=path!==route.path
      const row={masts:posts.filter(p=>!['portal','shared'].includes(p.mount)).length,
        maximumOpenSpan:0,maximumWireOffset:0,wireSamples:0,collectors:{}}
      data.paths[path.id]=row
      const segs=[]
      for(let i=0;i<posts.length-(branch?1:0);i++){
        const a=posts[i],b=posts[(i+1)%posts.length]
        const length=(b.s||path.length)-a.s
        const ax=a.contact[0],az=a.contact[2],vx=b.contact[0]-ax,vz=b.contact[2]-az
        if(a.mount!=='portal'||b.mount!=='portal')row.maximumOpenSpan=Math.max(row.maximumOpenSpan,length)
        for(let j=0;j<=length;j++){
          const p=path.at(a.s+j)
          const offset=Math.hypot(ax+vx*j/length-p.x,az+vz*j/length-p.z)
          row.maximumWireOffset=Math.max(row.maximumWireOffset,offset)
          row.wireSamples++
        }
        segs.push({ax,az,vx,vz,a:a.s,b:a.s+length})
      }
      for(const stock of room.stock){
        const groups=stock.vehicles
          ? stock.vehicles.flatMap(car=>car.pantos.map(x=>[car.pivot,x]))
          : (stock.id==='383'?[48.02]:[34.02,-46.02]).map(x=>[stock.pivot,x])
        if(!groups.length)continue
        const result={maximumLateralOffset:0,margin:Infinity,sampled:0,missed:0,maxTilt:0,stripHigh:0}
        row.collectors[stock.id]=result
        const byBase=new Map()
        for(const [base,x] of groups){
          if(!byBase.has(base))byBase.set(base,new Set())
          byBase.get(base).add(x)
        }
        const first=branch?route.siding.joint:0,dir=branch?route.siding.sign:1
        for(const [base,pans] of byBase)for(const orientation of [-1,1]){
          const t={route,stock,orientation,onSpur:branch}
          for(let s=branch?-50:0;s<path.length-(branch?52:0);s+=data.sampleStep){
            const car=bodyAt(t,first+dir*s,stock.lengths[0],base)
            const tx=Math.cos(car.pose.a),tz=Math.sin(car.pose.a)
            const [cx,cy,cz]=bodyPoint(car,0,stock.tilt?.shoe??33.74)
            const half=data.stripHalfWidth*Math.cos(car.roll)
            result.maxTilt=Math.max(result.maxTilt,Math.abs(car.roll)*180/Math.PI)
            // 0.23 bounds the raised strip radius after scaling its bracket.
            const highest=cy-car.pose.y+data.stripHalfWidth*Math.abs(Math.sin(car.roll))+.23
            result.stripHigh=Math.max(result.stripHigh,highest)
            data.minimumVerticalAllowance=Math.min(data.minimumVerticalAllowance,wireHeight-.117/2-highest)
            for(const point of pans)for(const shoe of [-.67,.67]){
              const x=point+shoe,q=s+dir*orientation*x
              if(branch&&(q<1.1||q>path.length-22))continue
              const along=branch?q:mod(q,path.length)
              let lat=Infinity
              for(const {ax,az,vx,vz,a,b} of segs){
                if((along<=a-3||along>=b+3)&&(along+path.length<=a-3||along+path.length>=b+3)
                  &&(along-path.length<=a-3||along-path.length>=b+3))continue
                const u=(x-(ax-cx)*tx-(az-cz)*tz)/(vx*tx+vz*tz)
                if(u<-.00001||u>1.00001)continue
                lat=Math.abs((az+u*vz-cz)*tx-(ax+u*vx-cx)*tz)
                break
              }
              if(!isFinite(lat))result.missed++
              else{
                result.sampled++
                result.margin=Math.min(result.margin,half-lat)
                if(lat>result.maximumLateralOffset){
                  result.maximumLateralOffset=lat
                  result.at={s,orientation,x}
                }
              }
            }
          }
        }
      }
    }
  }
  return data
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const data=wirecheck()
  if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(data,null,2)+'\n')
  console.table(Object.entries(data.paths).map(([path,d])=>({
    path,masts:d.masts,maximumOpenSpan:d.maximumOpenSpan,
    maxWireOffset:d.maximumWireOffset,minimumSideMargin:Math.min(...Object.values(d.collectors).map(p=>p.margin)),
    maxTiltDeg:d.collectors['383'].maxTilt,tiltingMargin:d.collectors['383'].margin,
    missedStrips:Object.values(d.collectors).reduce((n,c)=>n+c.missed,0)
  })))
  console.log('Nominal vertical allowance',data.minimumVerticalAllowance)
}
