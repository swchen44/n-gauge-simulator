import {PI,rng} from '../../core/geometry.ts'
import {M,type Shop} from '../../render/workshop.ts'
import {sideOn,signs} from '../01/machine.ts'
import {base} from './tracks.ts'

const names=['NIEBÜLL','KLANXBÜLL','1. JUNI 1927','WATTENMEER','NORDSEE','LIST OST','KEITUM','WESTERLAND']
const ocean='#155366',ivory='#ffecc6',sienna='#bc4830',navy='#143443'
function plate(i:number){
  return {size:158,art:(g:CanvasRenderingContext2D,w:number,h:number)=>{
    const r=rng(i+443),dawn=i%3===2
    const rect=(x:number,y:number,a:number,b:number,c:string)=>{
      g.fillStyle=c;g.fillRect(w*x,h*y,w*a,h*b)
    }
    const poly=(ps:number[],c:string)=>{
      g.beginPath();g.moveTo(ps[0]*w,ps[1]*h)
      for(let j=2;j<ps.length;j+=2)g.lineTo(ps[j]*w,ps[j+1]*h)
      g.closePath();g.fillStyle=c;g.fill()
    }
    // Captions go above a passenger's line of sight to the carrier rail.
    g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.translate(0,.232*h)
    const sky=g.createLinearGradient(0,0,0,h*.61)
    sky.addColorStop(0,dawn?'#bf5438':'#17668b')
    sky.addColorStop(1,dawn?'#ffce84':'#ffecc6')
    g.fillStyle=sky;g.fillRect(0,0,w,h)
    g.beginPath();g.arc(.793*w,.371*h,h*.221,0,PI*2)
    g.fillStyle=ivory;g.fill()
    for(let j=0;j<3;j++){
      const x=r(.53,.711),y=r(.076,.323)
      g.lineWidth=h*.016;g.strokeStyle=navy;g.beginPath()
      g.moveTo((x-.049)*w,(y-.029)*h)
      g.quadraticCurveTo((x-.017)*w,(y-.028)*h,x*w,(y+.051)*h)
      g.quadraticCurveTo((x+.014)*w,(y-.047)*h,(x+.049)*w,(y-.058)*h);g.stroke()
    }
    rect(0,.548,1,.5,ocean)
    for(let j=0;j<80;j++)rect(r(-.08,1),r(.58,.892),r(.042,.143),r(.006,.034),[navy,'#609493','#277089'][j%3])
    for(let j=0;j<14;j++)rect(r(.721,.839),r(.57,.96),r(.017,.103),r(.006,.017),'#ffd59a')
    if(i===5||i===7){
      poly([.106,.707,.129,.193,.159,.193,.181,.733],ivory)
      rect(.124,.302,.041,.124,sienna);rect(.108,.166,.071,.04,navy)
      rect(.129,.074,.032,.122,navy);rect(.137,.099,.017,.05,ivory)
      poly([0,.671,.141,.637,.391,.743,.62,.76,.09,.93,0,.97],navy)
    }else if(i===0||i===6){
      poly([0,.52,.218,.538,.73,.747,.319,.998,0,1],navy)
      for(const [x,y,s] of [[.279,.51,.73],[.092,.454,.87],[.204,.586,1]]){
        rect(x-.094*s,y-.18*s,.195*s,.194*s,ivory)
        poly([x-.117*s,y-.175*s,x-.072*s,y-.321*s,x+.068*s,y-.321*s,x+.116*s,y-.175*s],i?sienna:navy)
        rect(x-.012*s,y-.123*s,.021*s,.128*s,navy)
        for(const k of signs)rect(x+k*.057*s-.012*s,y-.118*s,.024*s,.071*s,ocean)
      }
    }else if(i===3||i===4){
      poly([.024,.61,.287,.615,.34,.553,.308,.731,.09,.744],navy)
      rect(.121,.472,.089,.133,ivory);rect(.183,.123,.005,.442,navy)
      poly([.105,.234,.179,.154,.179,.441,.044,.551],ivory)
      poly([.194,.19,.341,.503,.194,.558],sienna)
      rect(.131,.493,.057,.054,navy)
    }else{
      rect(0,.638,.687,.058,navy)
      for(let j=0;j<4;j++){
        const x=.027+j*.121
        rect(x,.464,.116,.171,ivory);rect(x,.444,.116,.023,navy)
        for(let k=0;k<5;k++)rect(x+.008+k*.021,.49,.013,.062,navy)
        rect(x,.574,.116,.019,sienna)
      }
      rect(.512,.481,.139,.149,navy);rect(.51,.396,.062,.157,navy)
      rect(.617,.397,.021,.096,navy);rect(.522,.426,.039,.071,ivory)
      rect(.508,.602,.154,.027,sienna)
      for(let j=0;j<6;j++)rect(.013+j*.118,.68,.035,.314,navy)
    }
    g.restore()
    rect(0,0,1,.24,navy);rect(0,.228,1,.013,ivory)
    g.textAlign='center';g.fillStyle=ivory
    g.font='bold '+(.172*h)+'px Georgia';g.fillText(names[i],w*.5,h*.189,w*.9)
  }}
}

// The removable return cover doubles as a miniature railway exhibition.
export function gallery(g:Shop){
  const slate=0x234044,trim=0xc39752
  g.box(0,base-.06,-86,3690,.48,158,0x544d42,M.grit)
  for(const side of signs){
    const z=side>0?-147.5:-8
    g.at([0,0,z],sideOn(side),()=>{
      g.box(0,16.55,-1,3688,49,2,slate,M.casework)
      for(const y of [1,37.1])g.box(0,y,.863,3690,.591,1.72,trim,M.satin)
      for(let i=-17;i<=17;i++){
        const x=i*105,idx=(i+17)*side,art=(idx+40)%8
        g.box(x-51.5,17.671,.61,1.461,48.114,2.834,0x29454a,M.zinc)
        g.box(x,19.421,1.246,93.688,30.726,2.28,trim,M.satin)
        g.box(x,19.421,2.438,92.331,29.542,.514,slate,M.satin)
        g.sign(x,19.421,2.83,90.224,28.519,'SYLT-ILLUSTRATION-'+art,plate(art),0,1)
        g.box(x,35.38,4.146,66.415,1.056,5.395,slate,M.zinc)
        g.box(x,34.891,4.779,63.641,.451,2.462,0xffdfac,M.coach)
        g.box(x,-4.991,4.847,105,4.196,10.991,0x716659,M.concrete)
      }
    })
  }
}
