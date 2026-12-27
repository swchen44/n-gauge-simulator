import {PI,rng,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {brass,dark,iron,linen,sides,typeface,walnut} from './craft.ts'

export const pine=0xb38754,leaf=0x2f5c37
const rind=0xb97330,cream=0xf3ce74

export function slate(g:Shop,x:number,y:number,z:number,word:string,w=4.9){
  g.at([x,y,z],[-.103,.026,-.048],()=>{
    g.box(0,-1.16,0,.174,2.38,.207,walnut,M.wood)
    g.box(0,0,0,w,2.039,.202,pine,M.wood)
    g.sign(0,0,.112,w-.305,1.691,word,{size:32,ink:'#fff6d4',font:typeface,bg:'#253433'})
  })
}

export function casework(g:Shop,x:number,y:number,z:number,w:number,h:number,d:number,tone=pine){
  const board=h>2?3:2,slat=h/board
  g.box(x,y+.148,z,w,.296,d,tint(tone,.89),M.wood)
  for(const s of sides){
    for(const t of sides)g.box(x+s*(w*.5-.399),y+h*.5,z+t*(d*.5-.411),.361,h,.38,tone,M.wood)
    for(let j=0;j<board;j++){
      const c=tint(tone,1-.104*((j+1)%2)),b=y+(j+.522)*slat
      g.box(x,b,z+s*(d*.5-.123),w,slat*.837,.214,c,M.wood)
      g.box(x+s*(w*.5-.128),b,z,.221,slat*.866,d-.458,tint(c,.94),M.wood)
    }
  }
}

export type Crop='Tomaten'|'Rüebli'|'Birnen'|'Äpfel'|'Salat'|'Zwetschgen'|'Brot'
const colour={Tomaten:0xbd3223,Rüebli:0xd66a27,Birnen:0xb3b14a,Äpfel:0xc33b21,Salat:0x618039,Zwetschgen:0x512c49,Brot:0xb57035}
export function basket(g:Shop,x:number,y:number,z:number,kind:Crop,seed:number,label=false){
  const r=rng(seed+404)
  g.at([x,y,z],r(-.036,.044),()=>{
    casework(g,0,0,0,5.11,1.284,4.98,seed%2?0x945c37:0xb68a54)
    if(label)slate(g,r(-.47,.47),3.2,-2.17,kind,kind.length>6?5.13:4.18)
    const tone=colour[kind]
    if(kind==='Brot'){
      for(let i=-1;i<=1;i++){
        const h=.992+.27*Math.cos(i*3)
        g.at([1.372*i,h,r(-.267,.196)],[-.12,r(-.131,.121),0],()=>{
          g.oval(0,0,0,1.44,1.298,4.295,tint(tone,r(.892,1.143)),M.satin)
          for(let j=-1;j<=1;j++)g.oval(0,.593-.058*j*j,j*.96,.986,.148,.243,0xe2b768,M.satin,-.303)
        })
      }
      return
    }
    if(kind==='Rüebli'){
      for(let i=0;i<12;i++){
        const u=i%6-2.5,h=i<6?.775:1.394
        g.at([u*.702+r(-.079,.089),h,r(-.061,.178)],[1.443,r(-.117,.093),0],()=>{
          g.shape('cone',0,0,.066,.824,3.282,.811,tint(tone,r(.87,1.1)),M.satin)
          for(const s of sides)g.shape('chip',s*.193,-1.99,-.103,.49,1.579,.62,tint(leaf,r(.97,1.64)),M.leaf,[.213,.012,s*.375])
        })
      }
      return
    }
    const salad=kind==='Salat',pear=kind==='Birnen'
    const n=salad?2:kind==='Zwetschgen'?5:4
    for(let i=0;i<n*n;i++){
      const a=4.15/n,b=r(.88,1.137)*a,c=tint(tone,r(.84,1.18))
      const u=-(n-1)*a/2+(i%n)*a+r(-.14,.14),v=-(n-1)*a/2+Math.floor(i/n)*a+r(-.14,.14)
      const h=(salad?1.13:1.47)+r(-.14,.19)-.079*(Math.abs(u)+Math.abs(v))
      g.oval(u,h,v,b*1.147,b*(pear?1.251:1.085),b*1.114,c,M.satin)
      if(pear)g.oval(u+.052,h+.355,v,b*.819,b*.893,b*.795,c,M.satin)
      if(salad){
        for(let j=0;j<5;j++){
          const k=j*1.257
          g.shape('chip',u+.761*Math.sin(k),h+.137,v+.701*Math.cos(k),1.26,2.08,.692,tint(c,r(.76,1.55)),M.leaf,
            [.373,k,.23])
        }
      }else if(i%3===1||pear){
        g.tube([u,h+.324,v],[u-.061,h+(pear?.89:.686),v+.1],.073,walnut)
        g.shape('chip',u+.154,h+(pear?.788:.551),v,.632,.22,.383,leaf,M.leaf,[.04,v,.211])
      }
    }
  })
}

function wedge(g:Shop,r:number,h:number,start:number,end:number){
  const at=(a:number,y=0):V3=>[Math.sin(a)*r,y,Math.cos(a)*r]
  const n=Math.ceil((end-start)*5.58)
  for(let i=0;i<n;i++){
    const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n
    g.face([[0,h,0],at(a,h),at(b,h)],cream,M.satin)
    g.face([at(a),at(b),at(b,h),at(a,h)],rind,M.satin)
  }
  for(const a of [start,end]){
    g.face([[0,0,0],at(a),at(a,h),[0,h,0]],0xf2c76e,M.satin)
    for(let i=1;i<=4;i++){
      const d=r*(.111+i*.184)
      g.oval(d*Math.sin(a),h*(i%2?.33:.661),d*Math.cos(a),.186,.126,.181,0xcc8e43,M.satin)
    }
  }
}
export function cheese(g:Shop){
  g.shape('turning',-5,.176,.6,5.511,.403,5.511,0xab7742,M.wood)
  g.at([-5,.373,.6],0,()=>wedge(g,2.459,1.454,.207,4.94))
  g.at([-.66,.033,1.32],.227,()=>wedge(g,2.05,1.456,2.891,4.164))
  for(let i=0;i<3;i++){
    const h=.532+i*1.04
    g.shape('turning',4.14,h,-.611,4.16,1.041,4.16,i===1?0xd48a34:0xb36226,M.satin)
    for(const t of sides)g.cyl(4.14,h+t*.332,-.611,4.212,.083,0xe9b45b,M.satin)
  }
  g.cyl(4.14,3.173,-.611,3.71,.133,0xe8c166,M.satin)
  for(let i=-1;i<=1;i++){
    g.at([3.702+i*1.242,.053,2.298],i*.273,()=>wedge(g,1.51,.861,2.7,3.426))
  }
  g.box(-2.54,.294,3.014,1.807,.236,.264,walnut,M.wood,.089)
  g.box(-.781,.322,3.176,1.782,.254,.462,0xcec4a6,M.steel,.089)
  slate(g,-4.8,3.636,-2.169,'Alpkäse',5.632)
}

export function balance(g:Shop,x:number,y:number,z:number){
  g.at([x,y,z],-.141,()=>{
    g.box(0,.26,0,2.75,.52,2.176,leaf,M.steel)
    g.shape('cone',0,1.276,-.049,2.226,1.61,1.971,leaf,M.steel)
    g.shape('turning',0,1.335,.888,1.894,.53,1.894,brass,M.zinc,[PI/2,0,0])
    g.shape('turning',0,1.335,1.165,1.636,.09,1.636,linen,M.satin,[PI/2,0,0])
    for(let i=-4;i<=4;i++){
      const a=i*.474
      g.box(.692*Math.sin(a),1.335+.692*Math.cos(a),1.227,.048,.17,.034,iron,M.dark,[0,0,-a])
    }
    g.tube([0,1.335,1.278],[.247,1.852,1.278],.061,0x942024,M.paint)
    g.cyl(0,2.28,0,.369,.557,dark,M.zinc)
    g.cyl(0,2.641,0,3.296,.231,0xafaa9b,M.steel)
    g.oval(.129,3.097,.327,1.388,.973,1.345,0xc0a65d,M.satin)
  })
}
