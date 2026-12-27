import {PI,TAU,rng,type V3} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {brass,bronze,iron,sides,typeface} from './craft.ts'

const green=0x3b5d4d,lip=0xb1a387,wall=0x958973
const plane=4.311

// Six mitred sandstone courses on a common apothem. Keep the end
// joints open by a hair so a seam survives the miniature close-up.
function course(g:Shop,y:number,h:number,inset:number,out:number,c:number,gap=.047){
  const edge=(r:number,v:number,s:number):V3=>[s*(r/Math.sqrt(3)-gap),v,r]
  const a=edge(inset,y,-1),b=edge(inset,y,1),d=edge(out,y,-1),e=edge(out,y,1)
  const A=edge(inset,y+h,-1),B=edge(inset,y+h,1),D=edge(out,y+h,-1),E=edge(out,y+h,1)
  g.face([a,A,B,b],tint(c,.932),M.concrete)
  g.face([d,e,E,D],c,M.concrete)
  g.face([A,D,E,B],tint(c,1.035),M.concrete)
  g.face([e,d,a,b],tint(c,.765),M.concrete)
  g.face([a,d,D,A],tint(c,.813),M.concrete)
  g.face([b,B,E,e],tint(c,.79),M.concrete)
}

function spill(g:Shop,i:number){
  // Turned collars behind a little brass dropper. Water represented by
  // a clear bent core, varnished highlights and three uneven broken rings.
  const r=rng(2163+i*17)
  for(const [z,d,len,tone] of [[2.408,1.819,.53,bronze],[2.773,1.446,.394,green],[3.952,.632,2.31,bronze],
    [3.214,.921,.348,brass],[4.581,.905,.292,brass],[5.053,1.036,.39,green]])
    g.cyl(0,12.313,z,d,len,tone,M.zinc,[PI/2,0,0])
  g.cyl(0,12.019,5.031,.877,.778,bronze,M.zinc)
  g.cyl(0,11.706,5.031,1.033,.276,brass,M.zinc)
  g.cyl(0,11.56,5.031,.743,.072,iron,M.dark)
  g.tube([0,12.398,3.838],[0,12.968,3.838],.253,bronze,M.zinc)
  g.tube([-.615,12.934,3.839],[.615,12.934,3.839],.186,brass,M.zinc)
  for(const t of sides)g.oval(.59*t,12.926,3.838,.356,.317,.299,bronze,M.zinc)
  const fall=(u:number):V3=>[.029*Math.sin(8*u+i),11.619-7.416*u,5.027+.353*u+.031*Math.cos(u*4)]
  for(let j=0;j<15;j++){
    const a=fall(j/15),b=fall((j+1)/15),d=.364-j*.012+r(-.039,.037)
    g.tube(a,b,d,0x94a9a1,M.glass)
    g.tube([a[0]+d*.33,a[1],a[2]],[b[0]+d*.33,b[1],b[2]],.058,0xc2cfb8,M.crystal)
  }
  for(let j=0;j<3;j++){
    const w=.678+j*.669
    const path=(i:number):V3=>{
      const a=i*TAU/23+.596*j,t=w+.106*Math.sin(a*5)
      return [t*Math.sin(a),plane+.048+.022*Math.cos(a*3),5.383+t*Math.cos(a)]
    }
    for(let k=0;k<23;k++)if(r()>.204+j*.097)g.tube(path(k),path(k+1),.132-.031*j,j?0x98aea2:0xdfdfca,M.crystal)
  }
  for(let k=0;k<29;k++){
    const t=r(0,1.281),a=r(0,TAU),b=r(.052,.279)
    g.oval(t*Math.sin(a),plane+r(.019,.472)*(1.28-t),5.384+t*Math.cos(a),b,b*r(.68,1.84),b,
      k%2?0xe2e0c8:0xaac2b7,k%6?M.glass:M.satin)
  }
}

function ibex(g:Shop){
  // Both front hooves have their own shelf. The toe heights come from
  // the Blender pattern and the green plinth is its ground datum.
  g.at([0,17.576,0],.421,()=>{
    g.box(0,-.18,0,8.994,.412,4.287,green,M.copper)
    g.box(0,-.453,0,9.358,.263,4.706,bronze,M.zinc)
    g.oval(-1.307,.002,0,5.231,.224,3.457,green,M.copper)
    g.shape('boulder',1.836,.213,-.71,3.356,1.266,2.241,0x405548,M.copper)
    g.shape('boulder',2.432,.287,.744,3.418,2.147,2.205,green,M.copper)
    g.shape('boulder',.456,.228,.251,1.639,.957,1.848,0x455948,M.copper)
    g.shape('ibex',0,4.76,0,10,10,4,0x354d3c,M.copper)
    for(const s of sides){
      g.oval(3.218,6.094,.104+s*.543,.165,.107,.112,0x67472c,M.zinc,[0,.094,.079])
      g.oval(3.191,6.111,.104+s*.601,.083,.097,.071,0x25251e,M.dark)
      g.oval(4.171,5.618,.206+s*.388,.113,.071,.066,0x253328,M.dark)
    }
  })
}

export function fountain(g:Shop,x:number,y:number,z:number){
  const part=g.kit('brunnen',[x,y,z],[34.4,26.98,34.4],()=>{
    g.shadow(0,.123,0,43,43,.84)
    g.shape('turning',0,1.596,0,28.76,1.837,28.76,0x486957,M.rock)
    g.shape('turning',0,2.496,0,28.772,.112,28.772,0x3a665c,M.polished)
    for(let i=0;i<6;i++)g.at([0,0,0],PI*i/3,()=>{
      course(g,.052,1.142,9.67,14.893,0x746858,.016)
      course(g,1.193,3.817,12.315,14.123,tint(wall,1-.037*(i%3)))
      course(g,4.963,.312,12.098,14.34,0x786b59)
      course(g,5.267,.716,11.829,14.608,tint(lip,1-.028*(i%2)))
      course(g,5.974,.173,11.948,14.49,lip)
      g.face([[-7.132,plane,12.337],[7.132,plane,12.337],[0,plane,0]],0x507f72,M.water,
        [[.048,.026],[.095,.15],[.144,.265]])
      if(i%2===0)spill(g,i)
      else for(const s of sides){
        g.box(7.356*s,3.14,14.258,.611,3.802,.294,green,M.copper)
        for(const v of sides)g.oval(s*7.356,3.128+v*1.346,14.462,.349,.336,.172,bronze,M.zinc)
      }
    })
    for(const [h,d,b,c] of [[4.449,6.871,1.132,green],[5.352,6.113,.756,0x807562],
      [5.976,5.704,.526,lip],[10.012,4.556,8.748,0x998a70],[6.409,5.121,.416,bronze],
      [13.969,5.209,.504,bronze],[14.449,5.738,.427,lip],[15.683,6.037,2.081,wall],
      [16.758,7.361,.376,0xae9e7b],[17.043,8.217,.312,0x73654d]])
      g.shape('turning',0,h,0,d,b,d,c,c===green||c===bronze?M.zinc:M.concrete)
    for(let i=0;i<12;i++)g.at([0,0,0],PI*i/6,()=>{
      g.cyl(0,9.235,2.171,.511,5.138,0x958369,M.concrete)
      if(i%3===0){
        g.box(0,15.631,2.945,3.012,1.516,.254,bronze,M.zinc)
        g.sign(0,15.633,3.079,2.741,1.251,'1881',{font:typeface,size:35,ink:'#e1c38d',bg:'#304337'})
      }
    })
    ibex(g)
  },0,1,undefined,'Steinbock')
  part.materials=[{sku:'water',qty:.91},{sku:'rock',qty:3.8}]
}
