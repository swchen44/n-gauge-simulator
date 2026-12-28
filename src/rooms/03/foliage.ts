import {M,tint,mix,type Shop} from '../../render/workshop.ts'
import {lerp,PI,TAU,rng,type V3} from '../../core/geometry.ts'

export type Rand=ReturnType<typeof rng>
const sin=Math.sin,cos=Math.cos
export function tuft(g:Shop,r:Rand,x:number,y:number,z:number,w:number,h:number,c:number){
  g.shape('wadding',x,y,z,w,h,w*r(.78,1.16),tint(c,r(.9,1.12)),M.leaf,[r(-.42,.42),r(-PI,PI),r(-.39,.448)])
}
export function needles(g:Shop,r:Rand,x:number,y:number,z:number,a:number,len:number,w:number,pitch:number,c:number,full=false){
  const px=x+sin(a)*len*.469*cos(pitch),py=y+len*.463*sin(pitch),pz=z+cos(a)*len*.466*cos(pitch)
  g.shape('spray',px,py,pz,w,len*1.14,len,c,M.cedar,[PI*.5-pitch,a,r(-.33,.37)])
  if(full)g.shape('spray',px,py,pz,w*.83,len*1.08,len,tint(c,1.07),M.cedar,[PI*.5-pitch,a,r(1.09,1.76)])
}
export function fern(g:Shop,r:Rand,p:V3,h:number,c:number,count=8){
  const [x,y,z]=p
  for(let j=0;j<count;j++){
    const a=j*TAU/count+r(-.29,.29),len=h*r(.75,1.32),tilt=r(.16,.85)
    needles(g,r,x,y,z,a,len,len*.39,tilt,tint(c,r(.78,1.26)))
    if(count>10){
      const end:V3=[x+sin(a)*len*.76,y+sin(tilt)*len*.79,z+cos(a)*len*.76]
      g.tube(p,end,.145,tint(c,1.26),M.leafage,'reed')
    }
  }
}

// Individual tiers radiate around a trunk. A mature cypress retains
// some broken limbs below a loose canopy. A plantation cedar keeps a
// clear straight lower bole under a much narrower spire.
export function tiered(g:Shop,r:Rand,h:number,w:number,green:number,cedar:boolean,rich=false){
  const bark=cedar?0x624432:0x573c2c,diam=h*r(.022,.038)*(cedar?.79:1.14)
  const dx=h*r(-.034,.034),dz=dx*.44,top=h*.937
  const floor=cedar?r(.423,.663):r(.23,.49),n=rich?33:23
  g.tube([0,-5,0],[dx,top,dz],diam,bark,M.wood,'cone')
  const angle=r(-PI,PI),fall=r(-.17,.08)
  for(let i=0;i<n;i++){
    const t=i/n,k=lerp(floor,.968,t)+r(-.018,.018),a=angle+2.39996*i+r(-.32,.32)
    const y=h*k,lean=y/top,ax=dx*lean,az=dz*lean
    const len=w*Math.pow(1-.89*t,cedar?.62:.48)*r(.42,.66)
    const pitch=fall+r(-.41,.33)+t*t*(cedar?1.01:.73),broad=len*r(.77,1.22)
    const col=tint(green,(.79+.48*t)*r(.84,1.18))
    needles(g,r,ax,y,az,a,len,broad,pitch,col,i%(rich?2:5)===0)
    if(i%5===1)tuft(g,r,ax+.24*len*sin(a),y+len*.24*sin(pitch),az+.24*len*cos(a),broad*.69,broad*(cedar?.73:.53),tint(col,.94))
    if(rich&&i%3===0){
      g.tube([ax,y,az],[ax+.76*len*sin(a),y+len*.76*sin(pitch),az+.76*len*cos(a)],diam*.31,bark,M.wood,'cone')
    }
  }
  if(rich){
    for(let i=0;i<5;i++){
      const a=TAU*i/5,reach=r(1.68,3.24)*diam
      g.tube([dx*.06,diam*3.19,dz*.06],[cos(a)*reach,-1.14,sin(a)*reach],diam*.67,bark,M.wood,'reed')
    }
    for(let i=0;i<4;i++){
      const y=h*floor*(.52+.1*i),a=angle+i*2.316
      g.tube([dx*y/top,y,dz*y/top],[dx*y/top+sin(a)*diam*2,y+diam*.59,dz*y/top+cos(a)*diam*2],diam*.34,bark,M.wood,'cone')
    }
  }
  for(let j=0;j<3;j++)g.shape('spray',dx,h*.936,dz,w*.33,h*.157,w*.35,tint(green,1.29),M.cedar,[r(-.14,.17),j*PI/3,r(-.24,.24)])
}

export function broad(g:Shop,r:Rand,h:number,w:number,colour:number,cherry:boolean,rich=false){
  const bark=cherry?0x463127:0x604633,diam=h*r(.039,.058)
  const sway=r(-.09,.09)*w,count=rich?11:8
  g.tube([0,-5,0],[sway*.7,h*.68,0],diam,bark,M.wood,'cone')
  const begin=r(-PI,PI)
  for(let i=0;i<count;i++){
    const a=i*2.39996+begin+r(-.23,.23),k=i/count
    const radius=w*Math.sqrt(1-.89*k)*r(.27,.415),x=sway*k+radius*sin(a),z=radius*cos(a)
    const y=h*(.51+.36*k+r(-.064,.06)),o:V3=[sway*.65*k,h*(.26+.32*k),0]
    const node:V3=[x*.62,y-h*.11,z*.62],to:V3=[x,y,z]
    g.tube(o,node,diam*.61,bark,M.wood,'cone')
    if(rich||cherry)g.tube(node,to,diam*.37,bark,M.wood,'cone')
    const head=w*r(.328,.568),c=tint(colour,r(.82,1.16)*(.857+.27*k))
    tuft(g,r,x,y,z,head,head*r(.68,1.02),c)
    if(rich||cherry){
      const twig:V3=[x+r(-1,1)*head*.43,y+head*r(.09,.32),z+r(-1,1)*head*.434]
      g.tube(node,twig,diam*.232,bark,M.wood,'reed')
      tuft(g,r,...twig,head*.67,head*.61,cherry?mix(c,0xffddd6,r(.31,.67)):tint(c,1.091))
      if(cherry)for(let j=0;j<4;j++){
        const rad=r(.14,.49)*head,ang=r(-PI,PI)
        g.shape('bead',x+rad*sin(ang),y+head*r(-.15,.31),z+rad*cos(ang),2.98,2.87,3.22,r()<.29?0xc03d58:0xffe5e5,M.plaster)
      }
    }
  }
}

export function palm(g:Shop,r:Rand,h:number,w:number){
  const x=r(-.074,.074)*h,stem=h*.898,scale=h/102
  g.tube([0,-1.1,0],[x,stem,0],1.96*scale,0x736551,M.timberWall)
  for(let i=0;i<24;i++){
    const t=(i+1)/26
    g.cyl(x*t,stem*t,0,2.08*scale,.27,0xae9e85,M.wood)
  }
  g.tube([x*.92,stem*.92,0],[x,stem+.3,0],2.44*scale,0x70934b,M.satin,'cone')
  for(let i=0;i<11;i++){
    const az=i*2.39996,reach=w*r(.37,.583),up=r(4,14),fall=r(5,22)
    const c=tint(i<2?0x98884d:0x527633,r(.81,1.32))
    const mid:V3=[x+reach*sin(az)*.5,stem+up*.5,reach*cos(az)*.5]
    g.tube([x,stem,0],mid,.54,tint(c,1.21),M.leafage)
    for(let k=0;k<10;k++){
      const t=(k+.26)/10,p:V3=[x+reach*sin(az)*t,stem+t*(up*1.52-fall*t*1.39),reach*cos(az)*t]
      const len=reach*(.24+.16*sin(t*PI))*Math.sqrt(1-t)
      for(const side of [-1,1]){
        const b=az+side*(1.247-.636*t)
        g.tube(p,[p[0]+len*sin(b),p[1]-t*len*.71,p[2]+len*cos(b)],reach*.077,tint(c,.918+.31*t),M.leafage,'reed',.26)
      }
      if(k===5)g.tube(mid,p,.43,c,M.leafage)
    }
    needles(g,r,x,stem,0,az,reach*.92,reach*.37,(up-fall*.75)/reach,c)
  }
  for(let j=0;j<7;j++)g.shape('bead',x+1.32*sin(j),stem-r(1,3),1.73*cos(j),.86,1.83,1.02,0x988038,M.leafage)
}
export function bamboo(g:Shop,r:Rand,h:number,w:number,c:number){
  const start=r(-PI,PI)
  for(let i=0;i<7;i++){
    const a=start+i*2.39996,top=h*r(.68,1.05),rad=w*r(.11,.41)
    const at=(k:number):V3=>{
      const reach=rad*(.21+.36*k+.46*k*k)
      return [sin(a)*reach,k*top,cos(a)*reach]
    }
    for(let k=0;k<4;k++){
      const e=at(k*.25),d=at((k+1)*.25)
      g.tube(e,d,1.17-k*.16,0x688343,M.wood)
      g.shape('bead',...d,1.24-k*.16,.76,1.24-k*.16,0xb6a364,M.wood)
    }
    for(let j=0;j<7;j++){
      const k=.41+.087*j,ang=a+r(-1.67,1.67),length=rad*r(.69,1.11)
      needles(g,r,...at(k),ang,length,length*.72,r(.05,.77),tint(c,r(.89,1.27)),j%3===0)
    }
    tuft(g,r,...at(.818),w*.32,h*.33,c)
  }
}
