import {PI} from '../../core/geometry.ts'
import type {Stock} from '../../core/types.ts'
import {Shop,M} from '../../render/workshop.ts'
import {seal,sideOn,signs as sides,lens,knuckle,along,
  type Bulb,type Fittings} from '../01/machine.ts'
import type {Rider} from '../01/rolling.ts'
import {bays,chassis,crown,rowOfWindows,passengerRoom,smoke,nickel,frame} from './saloon.ts'
import {trailerRows,trailerWindows} from './bernina-plan.ts'
import {berninaMark} from './bernina.ts'
import {platformEnd,footboard} from './vestibule.ts'

const ochre=0xf7b627,line=0x813625,green=0x2c503e,cream=0xeadbc0,
  grey=0x757873,brass=0xc29b50,brown=0x74411d

export function lantern(g:Shop,bank:Bulb[],x:number,y:number,z:number,tail=false,w=2.4){
  g.cyl(x-.57,y,z,w+.21,1.36,seal,M.zinc,along)
  g.cyl(x+.09,y,z,w+.05,.39,brass,M.steel,along)
  g.cyl(x-.63,y+w*.57,z,w*.45,.47,brass,M.zinc)
  g.oval(x-.61,y+w*.67,z,w*.48,.34,.96,seal,M.satin)
  g.box(x-.66,y-w*.56,z,.93,.74,.71,brass,M.steel)
  lens(g,bank,x+.32,y,z,w*.797,w*.797,tail?'tail':'head')
  for(const s of sides)g.tube([x-.98,y,z+w*.45*s],[x-.96,y+w*.98,z+s*.37],.11,frame,M.steel)
  g.tube([x-.96,y+w*.98,z-.39],[x-.96,y+w*.98,z+.39],.13,frame,M.steel)
}

export function heritage(g:Shop,m:Stock,i:number,lamp:Fittings,riders:Rider[]){
  const v=m.vehicles![i],bb=v.shell==='bernina',tail=i===m.lengths.length-1
  const z=v.width*.5,l=v.length*.5-2.85,a=l-5.28,c=bb?ochre:green
  chassis(g,v)
  const panes=bb?trailerWindows:bays(6,-33.42,33.42,1.45)
  passengerRoom(g,m,i,riders,'historic',bb?trailerRows:panes.map(p=>p.x),-32.97,32.97)
  for(const s of sides){
    g.at([0,0,0],s===1?0:PI,()=>{
      const end=s<0&&tail
      platformEnd(g,l,z,c,v.code,end,s<0)
      if(end){
        for(const d of sides)lantern(g,lamp.back,l+.216,10.89,d*4.59,true,1.61)
        knuckle(g,l)
      }
    })
    g.box(0,10.57,s*(z-.46),a*2,5.69,.89,c,M.coach)
    g.box(0,20.97,s*(z-.46),a*2,1.14,.89,c,M.coach)
    g.box(0,7.99,s*(z-.19),a*2,.44,.43,bb?brown:smoke,M.zinc)
    g.box(0,13.36,s*(z-.13),a*2,.16,.47,bb?line:brass,M.steel)
    g.box(0,20.57,s*(z-.13),a*2,.15,.46,bb?brown:brass,M.steel)
    if(!bb)for(let k=-25;k<=25;k++)g.box(k*1.29,10.82,s*z,.097,4.93,.08,0x183828,M.wood)
    rowOfWindows(g,s,z,-33.42,33.42,13.47,20.48,panes,c,bb?brown:0x81542e,cream,.4)
    for(const t of sides){
      const q=(a+33.42)*.5*t
      g.box(q,16.98,s*(z-.42),a-33.42,7.06,.82,c,M.coach)
      footboard(g,t*(l-2.549),z,s)
    }
    // Fine gold lines and sash dividers. Keep the centre of each bay clear.
    for(const {x,w} of panes){
      if(bb&&w<5)g.box(x,16.977,s*(z-.433),w-.442,6.671,.351,0xdfddd4,M.plaster)
      else g.box(x,bb?16.372:18.73,s*(z-.12),w,.162,.312,bb?nickel:brass,M.steel)
      g.box(x,20.71,s*z,w,.21,.28,bb?brown:brass,M.zinc)
      g.box(x,13.37,s*z,w,.21,.29,bb?brown:brass,M.zinc)
    }
    if(bb){
      g.sign(-2.718,10.661,s*(z+.114),8.797,1.866,'Bernina 30',{transfer:true,art:berninaMark,ink:'#732e1a',size:68},sideOn(s))
      g.sign(-2.716,12.476,s*(z+.117),5.681,1.206,'Veltlin',{bg:'#713324',ink:'#f4e1bb',font:'Georgia',size:49},sideOn(s))
      for(const x of [-15.365,8.967])g.box(x,10.761,s*(z+.047),.166,5.14,.172,smoke,M.lacquer)
    }else g.sign(0,11.46,s*(z+.095),22.31,2.05,'Rhätische Bahn',
      {transfer:true,ink:'#e4cca2',font:'Georgia',weight:700,size:50},sideOn(s))
    for(const d of sides)g.sign(d*27.77,11.37,s*(z+.081),1.92,2.38,'2',
      {transfer:true,ink:bb?'#58251c':'#f2ddba',font:'Georgia'},sideOn(s))
    g.sign(-18.6*s,9.58,s*(z+.13),5.84,1.18,v.code,
      {transfer:true,ink:bb?'#58251c':'#f2ddba',size:38},sideOn(s))
    g.box(0,21.55,s*(z-.36),2*l,.41,.94,frame,M.zinc)
    g.box(0,23.52,s*4.83,2*l-2,.35,.68,nickel,M.steel)
  }
  g.box(0,21.63,0,2*l,.39,v.width+.42,0x646460,M.zinc)
  crown(g,-l-.37,l+.37,z+.32,21.78,2.36,grey)
  const vents=bb?2:3
  for(let i=-vents;i<=vents;i++){
    g.cyl(i*10.15,24.38,0,1.51,.89,seal,M.steel)
    g.oval(i*10.15,24.87,0,2.68,.76,2.68,nickel,M.zinc)
  }
}
