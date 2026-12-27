import {Shop,M,tint} from '../../render/workshop.ts'
import type {V3,Bilingual} from '../../core/geometry.ts'
import {person as figure,type Action,type FigurePatterns} from '../01/figures.ts'
import {newspaper} from './press.ts'
import {handleY,reach} from './baggage-plan.ts'
export type {Action}
const paint=M.paintedResin

function spectacles(g:Shop,width:number){
  const wire=0x7a5433
  for(const s of [-1,1]){
    const loop=(j:number):V3=>{
      const a=j*Math.PI/7
      return [s*(width*.194+.181*Math.cos(a)),.014+.129*Math.sin(a),.59-.063*Math.cos(a)]
    }
    for(let j=0;j<14;j++)g.tube(loop(j),loop(j+1),.024,wire,M.steel)
    const hinge:V3=[s*.5,.078,.389]
    g.tube(loop(1),hinge,.029,wire,M.zinc)
    g.tube(hinge,[.506*s*width,.082,-.103],.032,wire,M.zinc)
    g.tube(loop(6),[0,.084,.656],.028,wire,M.steel)
  }
}

// The wrist ends behind the bar. Reverse the torso lean to find that
// point in arm space, and reverse it again to mould the curled fingers.
const lean=.128,h=handleY+.119-5.49,d=reach-.31
export const railGrip={lean,wrist:[1.313,h*Math.cos(lean)+d*Math.sin(lean),d*Math.cos(lean)-h*Math.sin(lean)] as V3}
const patterns:FigurePatterns={
  railGrip,
  newspaper,
  apron(g,coat){
    const c=coat===0xf1e3cb?0x952c22:coat===0xe1c693?0x415973:0xd5c39e
    for(const s of [-1,1]){
      g.beam([s*.427,3.595,.282],[s*.628,2.465,.886],.149,c,M.plaster,.118)
      g.beam([s*.953,.446,.678],[s*1.27,.539,-.245],.218,c,M.plaster,.154)
      g.face([[s*.917,.465,.91],[s*1.292,.426,.371],[s*1.185,-2.032,.741],[s*1.121,-1.978,1.074]],tint(c,.916),M.plaster)
    }
    g.face([[-.687,2.703,.896],[-.919,.4,.914],[.919,.4,.914],[.687,2.703,.896]],c,M.plaster)
    g.face([[-.919,.446,.912],[-1.121,-1.978,1.074],[1.121,-1.978,1.074],[.919,.446,.912]],c,M.plaster)
    g.box(0,-.677,1.014,1.381,.993,.113,tint(c,.939),M.plaster,[-.069,0,0])
    g.box(0,-.166,1.015,1.418,.078,.114,0xecd4a9,M.plaster)
  },
  sleeve:'sleeve',trouser:'trouser',skirt:'pleats',
  head(g,skin,locks,style,r,hat,action){
    const turn=r(-.13,.116)
    const long=style===1,ponytail=style===2
    const slim=long||ponytail
    const width=slim?1.135:1.213
    const hair=!hat&&turn>.099?0xa78155:turn<-.114?0x80766c:locks
    g.shape('portrait',0,0,0,width,slim?1.523:1.594,1.511,skin,paint)
    for(const s of [-1,1]){
      // Two strokes over each eye socket, with a darker upper lash.
      // Leave some of the ivory showing even in the shadow of a visor.
      const x=width*.186*s
      g.oval(x,.027,.437,.184,.062,.091,0xc8ae97,M.plaster,-s*.372)
      g.oval(x-.006,.028,.479,.071,.061,.037,0x48342c,M.satin,-s*.37)
      g.oval(x,.056,.46,.173,.028,.041,0x6c5042,M.plaster,[-.1,s*.396,.09*s])
      g.oval(x,.157,.491,.242,.042,.029,tint(hair,1.42),M.plaster,[.05,s*.41,-.06*s])
    }
    g.oval(0,-.397,.552,.24,.035,.031,0x985c50,M.plaster)
    if(action==='read')spectacles(g,width)
    for(const s of [-1,1])if(!long){
      g.oval(s*(width*.456),-.042,-.022,.201,.372,.237,tint(skin,.936),M.plaster,[.124,.03,.11*s])
      g.oval(s*(width*.511),-.019,.018,.086,.212,.166,tint(skin,.838),M.plaster)
    }
    g.shape(long?'bob':'quiff',0,hat?-.037:.006,-.015,width+.127,hat?1.72:long?2.032:1.827,1.769,hair,paint,
      [long?.013:.045,turn,-.047])
    if(ponytail){
      g.oval(0,.16,-.78,.53,.431,.454,0x8d4a41,M.plaster)
      g.shape('limb',0,-.38,-.918,.52,1.269,.487,hair,M.plaster,[.23,.016,.172])
    }
  },
  coat(g,c,uniform,slim,long){
    const collar=uniform?0xd6d9d5:long?tint(c,.91):tint(c,.81)
    g.shape('anorak',0,1.563,0,slim?2.548:2.626,4.282,1.792,c,paint)
    // Sculpted folded collar, lapels, placket and button highlights.
    g.oval(0,3.496,-.045,1.246,.48,1.092,collar,M.plaster,[.089,0,.017])
    for(const s of [-1,1]){
      g.tube([s*.476,3.497,.171],[s*.195,3.071,.662],.362,collar,M.plaster,'limb',.215)
      if(long)g.beam([s*.37,3.273,.551],[s*.044,2.675,.801],.144,tint(c,1.084),M.plaster,.11)
    }
    if(!long)return
    const path:V3[]=[[.02,2.868,.758],[.029,2.313,.819],[.021,1.601,.764],
      [.014,.902,.766],[-.034,.297,.787],[-.051,-.31,.772]]
    for(const [i,p] of path.slice(1).entries()){
      g.tube(path[i],p,.058,tint(c,.783),M.plaster)
      g.oval(p[0]+.018,p[1],p[2]+.006,.11,.097,.097,uniform?0xcca763:tint(c,1.17),M.satin)
    }
    for(const s of [-1,1])g.beam([s*.828,1.121,.527],[s*1.019,.397,.291],.077,tint(c,.85),M.plaster,.117)
  },
  hand(g,p,action,c,s){
    if(action==='porter'){
      g.at(p,[-lean,0,0],()=>{
        g.oval(0,.061,.165,.531,.328,.524,c,M.plaster,[-.25,0,0])
        g.oval(-.236*s,-.132,.201,.164,.422,.213,tint(c,.93),M.plaster,[-.304,0,-s*.228])
        for(let j=-1.5;j<2;j++){
          const x=j*.126,z=.315-.013*j*j
          g.oval(x,.099,z+.092,.137,.168,.373,c,M.plaster,[.467,0,0])
          g.oval(x,-.067,z+.206,.145,.348,.175,tint(c,.95),M.plaster,[-.041,0,0])
          g.oval(x,-.224,z+.151,.141,.133,.181,tint(c,.89),M.plaster,[-.44,0,0])
        }
      })
      return
    }
    if(action==='wave'&&s<0){
      g.at(p,[-.218,0,.18],()=>{
        g.shape('hand',0,-.096,0,.565,.627,.286,c,M.plaster)
        for(let j=0;j<4;j++){
          const k=j-1.5
          g.oval(.131*k,.276-.033*k*k,.047,.136,.577,.154,c,M.plaster,[.158,0,-.083*k])
        }
        g.oval(.283,-.074,.088,.183,.464,.183,c,M.plaster,[.041,0,-.76])
      })
      return
    }
    if(action==='guard'&&s<0){
      g.at(p,.035,()=>{
        g.shape('hand',0,0,0,.537,.527,.707,c,M.plaster)
        g.oval(.161,.216,.382,.162,.16,.709,c,M.plaster,[.014,.136,0])
        g.oval(.215,.061,.124,.176,.286,.437,c,M.plaster,[.17,0,.414])
      })
      return
    }
    if(action==='read'){
      g.at(p,0,()=>{
        g.oval(.067*s,-.078,-.029,.293,.491,.357,c,M.plaster)
        g.oval(-.122*s,.032,-.032,.299,.203,.21,c,M.plaster)
        for(let j=0;j<4;j++)g.oval(-.054*s,.133-j*.102,.211-.019*j,.391,.139,.146,tint(c,1.03-j*.036),M.plaster,-s*.066)
      })
      return
    }
    const hold=['camera','phone','ticket','clerk'].includes(action)
    g.at(p,[hold?-.225:.359,0,(hold?-.564:.094)*s],()=>{
      g.shape('hand',0,0,0,.38,.666,.492,c,M.plaster)
      g.oval(-.106*s,.022,.154,.221,.249,.304,c,M.plaster)
      if(hold)for(let i=0;i<3;i++)g.oval(-.078*s,.215-i*.122,.119,.317,.138,.204,tint(c,.944+i*.018),M.plaster)
    })
  },
  shoes(g,c){
    g.shape('loafer',0,.312,.259,.759,.628,1.523,c,paint)
    g.oval(0,.087,.251,.742,.16,1.537,0x312829,M.satin)
  }
}

// Use the same scale, poses, paint variations, part codes and ownership
// as Minasegawa. Only the physical patterns change.
export function person(g:Shop,p:V3,yaw=0,action:Action='wait',shirt?:number,note?:Bilingual,rodTip?:(p:V3)=>void,inKit=false){
  return figure(g,p,yaw,action,shirt,note,rodTip,inKit,patterns)
}
