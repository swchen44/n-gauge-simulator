import {Shop,M,tint,mix} from '../../render/workshop.ts'
import {PI,TAU,rng,type V3} from '../../core/geometry.ts'

const greens=[0x748436,0x557132,0x577637,0x8d9435,0x6c853e,0x4a652e,0x778e3c,0x49673a]
const pines=[0x304f33,0x314932,0x345938,0x405c2c,0x3e613d]
export class Nursery {
  g:Shop
  r
  constructor(g:Shop,seed=427){this.g=g;this.r=rng(seed)}
  pick(colors:number[]){return colors[Math.floor(this.r(0,colors.length))]}
  cluster(x:number,y:number,z:number,w:number,h:number,c:number,slices=4){
    const g=this.g,r=this.r
    const full=.89+slices*.028
    g.shape('wadding',x,y,z,w*full,h*full,w*r(.79,1.11),tint(c,r(.89,1.095)),M.leaf,[r(-.43,.43),r(-PI,PI),r(-.46,.46)])
  }
  tree(x:number,y:number,z:number,h:number,pine=false,rich=false,color?:number,clear=Infinity) {
    const {g,r}=this
    const code=pine?(h>100?'24-567':'24-566'):(h>80?'24-565':'24-564')
    h=Math.max(pine?60:20,Math.min(pine?150:130,h))
    const green=color??this.pick(pine?pines:greens)
    const w=Math.min(h*r(.61,.86)*(pine?.63:1),clear*.92)
    const bark=tint(0x584531,r(.6,1.3))
    g.kit(code,[x,y,z],[w,h,w],()=>{
      const lean=r(-.046,.046)*h
      const thickness=h*r(.024,.037)
      g.tube([0,-2,0],[lean,h*.86,0],thickness,bark,M.wood,'cone')
      const roots=rich?5:3
      for(let j=0;j<roots;j++){
        const az=j*TAU/roots+.16*lean
        const delta=thickness*(1.24+.18*Math.sin(az))
        g.tube([lean*.06,thickness*2.42,0],[delta*Math.sin(az),-.61,delta*Math.cos(az)],thickness*.61,bark,M.wood,'cone')
      }
      g.shadow(0,.19,0,w*.8,w*.82,.61)
      if(pine){
        const start=r(0,TAU),floor=r(.155,.365)
        const k=rich?48:34
        const drape=r(-.16,.19)
        const tone=mix(green,0x4e5928,r(.03,.39))
        // Twist the branch armature. Each bough has its own bearing, pitch
        // and roll, with shorter, paler tips on the year's new growth.
        for(let i=0;i<k;i++){
          const ang=start+2.39996*i+r(-.28,.28),t=i/k
          const y=h*(floor+(.906-floor)*t+r(-.018,.018))
          const length=w*r(.416,.719)*Math.pow(1.-t*.89,.68)
          const angle=drape+r(-.29,.41)+t*t*.78
          const dx=length*Math.sin(ang)*Math.cos(angle)
          const dz=length*Math.cos(ang)*Math.cos(angle)
          const dy=length*Math.sin(angle)
          const ax=lean*y/(h*.86)
          const tinting=(.836+t*.521)*r(.85,1.18)
          const breadth=length*r(.63,.97)
          g.shape('spray',ax+dx*.48,y+dy*.48,dz*.48,breadth,length,length,
            tint(tone,tinting),M.cedar,[PI*.5-angle,ang,r(-.49,.49)])
          if(i%4===0){
            const width=length*.746
            g.shape('wadding',ax+dx*.35,y+dy*.33,dz*.35,width,width*.73,width,tint(tone,tinting*.843),M.leaf,[.56,ang,i])
          }
          if(i%3===0 || rich){
            g.shape('spray',ax+dx*.49,y+dy*.48,dz*.49,breadth*.79,length*.97,length,
              tint(tone,tinting*1.02),M.cedar,[PI*.5-angle,ang,1.26+r(-.3,.4)])
            g.tube([ax,y,0],[ax+dx*.57,y+dy*.57,dz*.57],Math.min(.74,thickness*.41),bark,M.wood,'cone')
          }
        }
        for(let j=0;j<3;j++)g.shape('spray',lean,h*.906,0,.31*w,.188*h,.29*w,
          tint(tone,1.31),M.cedar,[r(-.14,.17),j*PI/3,r(-.25,.25)])
        return
      }
      const k=rich?14:9
      const start=r(0,TAU)
      for(let i=0;i<k;i++){
        const ang=start+i*2.39
        const radial=i===k-1?0:r(.14,.34)
        const height=h*(.47+.414*(i/k)+r(-.045,.063))
        const dx=Math.sin(ang)*w*radial+lean*.7,dz=Math.cos(ang)*w*radial
        const b=w*r(.44,.69)
        if(rich||i<6){
          const a:V3=[lean*.3,height*.52,0],mid:V3=[dx*.75,height*.76,dz*.75]
          g.tube(a,mid,Math.max(.47,h*.021),bark,M.wood,'cone')
          g.tube(mid,[dx,height,dz],Math.max(.34,h*.014),bark,M.wood,'cone')
        }
        const lit=tint(green,(.775+.51*i/k)*r(.88,1.16))
        this.cluster(dx,height,dz,b,b*r(.61,.91),lit,rich?5:3)
        if(rich||i%3===0){
          const leafY=Math.min(h*.91,height+h*.041)
          this.cluster(dx*1.28,leafY,dz*1.28,b*.66,b*.38,tint(lit,1.115),3)
        }
      }
    })
  }
  bush(x:number,y:number,z:number,w:number,h:number,c?:number){
    const g=this.g,r=this.r
    const col=c??this.pick(greens)
    g.kit('foliage',[x,y,z],[w,h,w],()=>{
      for(let i=0;i<4;i++)this.cluster(w*r(-.26,.26),r(.31,.68)*h,w*r(-.21,.21),w*.78,h,tint(col,r(.79,1.23)),3)
      g.shadow(0,.12,0,w*1.3,w*1.08,.46)
    },0,w*w*h*.00029)
  }
  // Mini Japan No. 7. Each colour has separate small and large mouldings.
  // Use the published dimensions as an envelope, with the foot pin buried.
  hydrangea(x:number,y:number,z:number,large:boolean,shade:number,yaw=0) {
    const {g,r}=this
    const w=large?20:12,h=large?10:7,d=w*r(.69,.88)
    const pal=[[0x5051be,0x756ad2,0x514e9b,0x6c71cc],[0x8eafe2,0x72bbd1,0xa6c3e7,0xb8cfd9],
      [0xd16d97,0xe19ebe,0xa85284,0xc574b9]][shade]
    const green=this.pick([0x506d31,0x557a32,0x55732a,0x677e2f,0x668632])
    const item=g.kit('MJN007',[x,y,z],[w,h,d],()=>{
      g.shadow(0,.067,0,w*1.35,d*1.21,.81)
      g.tube([0,-1.15,0],[0,.566*h,0],.649,0x594827,M.wood)
      this.cluster(0,h*.329,0,w*.78,h*.852,tint(green,.77),5)
      const n=large?18:9,u0=r(0,6.283)
      for(let k=0;k<n;k++){
        const a=u0+k*2.3797,t=(k+.38)/n
        const rh=Math.sqrt(t)*r(.322,.426)
        const u=w*Math.cos(a)*rh,v=d*Math.sin(a)*rh
        const head=h*(.892-.428*t*t+r(-.086,.048))
        const col=tint(green,.89+.39*(1-t)+r(-.09,.114))
        g.beam([u*.19,.55,v*.19],[u,head,v],.175,0x627932,M.leafage)
        this.cluster(u*.917,head-1.69,v*.963,large?5.91:3.85,large?5.33:3.41,col,4)
        // Flighted, folded leaves under the outer row of flower heads.
        for(let j=0;j<5;j++) {
          const angle=a+j*TAU/5+r(-.18,.19)
          const h0=head-r(1.47,2.13),length=r(1.12,2.31)
          const dx=Math.cos(angle)*length,dz=Math.sin(angle)*length
          const tip:V3=[u+dx,h0+r(.13,1.32),v+dz]
          const seed:V3=[u,h0,v]
          for(const s of [-.42,.42]){
            const mid:V3=[u+dx*.623+dz*s,h0+r(-.042,.264),v+dz*.623-dx*s]
            g.face([seed,mid,tip],[tint(col,.72),col,tint(col,1.34)],M.leafage)
          }
        }
        if(k<n-1||r()<.6){
          const size=r(1.16,large?2.212:1.87)
          const hue=tint(this.pick(pal),r(.83,1.09))
          g.shape('flower',u,head,v,size,size*.85,size*r(.83,1.11),hue,M.bloom,[r(-.47,.54),a,r(-.54,.42)])
        }
      }
    },yaw)
    item.variant=shade+(large?'L':'S')
  }
  tuft(x:number,y:number,z:number,radius:number,count:number,base=0x879342){
    const {g,r}=this
    for(let i=0;i<count;i++){
      const a=r(0,TAU),u=x+Math.cos(a)*r(0,radius),v=z+Math.sin(a)*r(0,radius),h=r(.68,2.74)
      const l=r(.033,.116),q=r(.64,1.42)
      const tip:V3=[u+Math.cos(a)*h*.42,y+h,v+Math.sin(a)*h*.42]
      const d=tint(base,q)
      const dx=l*Math.cos(1.6*a),dz=l*Math.sin(1.6*a)
      g.face([[u-dx,y-.29,v-dz],[u+dx,y-.29,v+dz],tip],[tint(d,.48),tint(d,.63),tint(d,1.29)],M.hedge)
      if(i%2===0)g.face([[u-dz,y-.29,v+dx],[u+dz,y-.29,v-dx],[u+dz*3,y+h*.62,v-dx*3]],
        [tint(d,.65),tint(d,.73),tint(d,1.31)],M.hedge)
    }
  }
  garden(x:number,y:number,z:number,w:number,d:number,pots=false,kind=0,yaw=0) {
    const {g,r}=this
    const colors=[0xf9cd50,0xc8382e,0xf3e1bf,0xd57288,0xd9dff1,0x8b6ac7,0x6d7ccc]
    g.kit('flowers',[x,y,z],[w,5,d],()=>{
      const base=pots?2.31:.7
      if(pots){
        const terracotta=this.pick([0xc8926a,0x81634b,0xb4ad97,0xc9c8b6])
        g.box(0,base/2,0,w,base,d,terracotta,M.concrete)
        g.box(0,base,0,w+.44,.55,d+.55,tint(terracotta,1.08),M.concrete)
      }
      g.box(0,base,0,w-.42,.61,d-.41,0x54402e,M.soil)
      for(let j=0;j<w/3;j++)this.cluster(-w/2+j*3+1.5,base+1.34,0,4.89,3.25,this.pick(greens),4)
      for(let k=0;k<w*d*.185;k++){
        const u=r(.45-w*.49,w*.49-.45),v=r(.43-d*.47,d*.47-.43)
        const h=r(2,4),color=colors[(kind+Math.floor(u*.18+10)*2+Math.floor(r(0,1.3)))%colors.length]
        g.tube([u,base+.25,v],[u+.23,base+h,v-.11],.19,0x637d27,M.hedge)
        const size=r(.5,1.29)
        g.shape('flower',u+.23,base+h,v-.11,size*1.26,size*.864,size,tint(color,r(.86,1.13)),M.bloom,[.41,k*2.3,.26])
        if(k%3===0)g.shape('bead',u+.22,base+h+.32,v-.12,.46,.33,.43,0xffdd84,M.bloom)
      }
    },yaw,w*d/100)
  }
}
