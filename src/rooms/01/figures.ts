import {Shop,M,tint,mould} from '../../render/workshop.ts'
import { type V3,type Bilingual,PI,rng } from '../../core/geometry.ts'

const sides=[-1,1],ink=0x1d2735,boot=0x292521,fabric=M.plaster
export type Action='wave'|'bag'|'walk'|'guard'|'sit'|'camera'|'phone'|'wait'|'ticket'|'angler'|'travel'|'read'|'child'|'clerk'|'driver'|'coffee'|'engineer'|'operator'|'vendor'|'porter'
mould('coat',[[0,-.5],[.46,-.5],[.48,-.47],[.42,-.14],[.47,.17],[.5,.34],[.47,.407],[.26,.471],[.16,.5],[0,.5]],12)
mould('hem',[[0,-.5],[.49,-.5],[.5,-.47],[.43,-.12],[.39,.27],[.32,.49],[0,.5]])
mould('limb',[[.34,-.5],[.46,-.43],[.5,-.25],[.479,.12],[.39,.43],[.29,.5]],8)
mould('slacks',[[.44,-.5],[.5,-.38],[.459,-.17],[.43,.27],[.45,.43],[.48,.49],[0,.5]],8)
mould('face',[[0,-.5],[.19,-.47],[.34,-.38],[.47,-.159],[.5,.065],[.46,.38],[.28,.465],[0,.5]],12)
mould('hair',[[.38,-.5],[.48,-.24],[.5,.05],[.457,.28],[.331,.43],[.13,.49],[0,.5]],12)
mould('hand',[[0,-.5],[.39,-.42],[.5,-.23],[.48,.163],[.3,.411],[0,.5]],7)

type Rand=ReturnType<typeof rng>
export type FigurePatterns={
  head:(g:Shop,skin:number,hair:number,style:number,r:Rand,hat:boolean,action:Action)=>void
  coat:(g:Shop,paint:number,uniform:boolean,slim:boolean,long:boolean)=>void
  shoes:(g:Shop,shoe:number)=>void
  hand:(g:Shop,spot:V3,action:Action,skin:number,side:number)=>void
  newspaper:(g:Shop)=>void
  apron?:(g:Shop,coat:number)=>void
  railGrip?:{lean:number,wrist:V3}
  trouser:string,sleeve:string,skirt:string
}
function hairdo(g:Shop,skin:number,hair:number,style:number,r:Rand){
  g.shape('face',0,.06,0,1.38,1.61,1.41,skin,fabric)
  const long=style===1||style===2
  const fringe=style===0?.41:.29
  g.shape('hair',0,.526,-.116,1.57,.99,1.63,hair,fabric,[-.28,r(-.26,.25),-.087])
  g.oval(0,.14,-.406,1.53,1.26,.91,hair,fabric)
  g.oval(-.24,.58,.41,1.15,fringe,.67,tint(hair,1.07),fabric,[.22,.086,.25])
  if(style===2){
    g.oval(0,.18,-.79,.58,.55,.51,tint(hair,1.13),fabric)
    g.oval(0,-.48,-.932,.71,1.48,.61,hair,fabric,[.22,0,0])
  }
  if(style===1)g.shape('coat',0,-.32,-.532,1.73,1.84,1.09,hair,fabric,[.092,0,0])
  for(const s of sides){
    g.oval(s*.657,-.019,-.015,.238,.396,.279,skin,fabric)
    if(long)g.oval(s*.653,-.003,-.005,.334,style===1?1.68:.96,.893,hair,fabric,[.19,0,0])
    g.oval(s*.266,.048,.639,.118,.071,.046,0x503328,fabric)
    g.oval(s*.273,.182,.63,.26,.047,.054,tint(hair,1.3),fabric)
  }
  g.oval(0,-.076,.695,.197,.278,.215,tint(skin,1.06),fabric,[.44,0,.06])
  g.oval(0,-.312,.608,.242,.068,.069,0x9a5e4a,fabric)
}
function cap(g:Shop,r:Rand,hat:boolean,guard:boolean){
  if(hat){
    const c=guard?ink:[0xcab08a,0x8a5e3c,0xc29662,0xe0d0a3,0x47536c][Math.floor(r(0,5))]
    g.shape('hair',0,.877,-.061,1.86,.68,1.89,c,fabric)
    g.cyl(0,.711,-.017,1.84,.28,c,fabric)
    g.cyl(0,.646,-.017,1.87,.125,guard?0xd8b069:0x776340,M.satin)
    if(guard){
      g.oval(0,.531,.68,1.82,.154,1.31,0x1b2022,M.lacquer)
      g.box(0,.85,.92,.33,.28,.079,0xdfbd72,M.zinc)
    }else g.cyl(0,.515,.046,2.56,.138,c,fabric)
  }
}
function caseBag(g:Shop,hand:V3,s:number,c:number,rolling:boolean){
  if(rolling){
    g.at([s*2,0,.18],s*.26,()=>{
      for(const q of sides){
        g.tube([0,3.78,q*.53],[0,5.53,q*.53],.112,0x918f84,M.steel)
        for(const v of sides)g.cyl(v*.57,.185,q*.97,.38,.21,ink,M.satin,[PI/2,0,0])
      }
      g.tube([0,5.53,-.61],[0,5.53,.61],.17,ink)
      g.box(0,2.26,0,1.75,3.85,2.37,c,M.satin)
      for(let i=-2;i<=2;i++)g.box(s*.896,2.26,i*.412,.11,3.45,.111,tint(c,1.32))
      g.box(0,2.26,0,.16,3.94,2.51,tint(c,.53))
      g.box(.09,1.1,0,1.88,.41,2.51,0xdaaa63)
    })
  }else g.at(hand,0,()=>{
    g.box(0,-1.31,0,.79,1.71,2.56,c,fabric)
    g.box(s*.057,-.79,0,.821,.81,2.52,tint(c,.92),fabric)
    for(const q of sides)g.tube([0,-.61,q*.54],[0,.05,q*.41],.122,0x5d493b)
    g.tube([0,.05,-.44],[0,.05,.44],.146,0x4b372f)
    g.box(s*.48,-1.26,0,.105,.25,.31,0x9b8864,metallic)
  })
}
const metallic=M.zinc

const notes:Partial<Record<Action,Bilingual>>={
  camera:['候車時拍進站的信濃號','Photographing the arriving Shinano'],
  wave:['在月台尾端揮手道別','Waving goodbye at the platform end'],
  guard:['指認出發號誌的站員','Station attendant confirming departure'],
  angler:['在淺灘試竿的釣客','Angler casting beside the shallows'],
  travel:['拉著行李箱的旅人','Traveller with a rolling suitcase']
}
export function person(g:Shop,p:V3,yaw=0,action:Action='wait',shirt?:number,note?:Bilingual,rodTip?:(p:V3)=>void,inKit=false,patterns?:FigurePatterns){
  const r=rng(Math.imul(Math.floor(p[0]*7903+p[2]*523+p[1]*229),15713127))
  const pick=(cs:number[])=>cs[Math.floor(r(0,cs.length))]
  const engineer=action==='engineer'||action==='operator'
  const pushing=action==='porter'?patterns?.railGrip:undefined
  const clerk=action==='clerk',guard=action==='guard',driver=action==='driver'||engineer,child=action==='child',sit=action==='sit'||action==='read'||action==='coffee'||engineer,walk=action==='walk'
  const skin=pick([0xe2ad87,0xf4cead,0xd89775,0xe1b388])
  const coat=guard?0x28354b:shirt??pick([0xae4134,0x416966,0xefe3cc,0x36444d,0xe7dece,0x756584,0xc39036,0x637b8f,0x453944,0x838b79,0xdac3af])
  const pants=guard?ink:pick([0x333845,0x2b3233,0x3a4e62,0x594539,0xb1a695,0x383632])
  const locks=pick([0x392a27,0x252221,0x46332c,0x241d1e,0x544940,0x443839,0x75695e])
  const hair=guard||driver||pushing?0:Math.floor(r(0,4)),slim=hair===2||hair===1
  const skirt=slim&&!child&&!sit&&r()<.71
  const hat=action!=='operator'&&(guard||driver||clerk||child||!!pushing||action==='angler'||r()<.133)
  const shoe=walk&&r()<.37?0xe9e1ce:boot
  const hands=pick(sides)
  const caseColor=pick([0x7c3f27,0xb46e45,0x31445b,0x43352d,0x514b3e,0xac8237])
  const bag=action==='bag'||action==='travel'||walk&&r()<.26
  const backpack=!bag&&(walk&&r()<.45||child||action==='angler')
  const wave=action==='wave'
  const garment=guard||driver||!!pushing||r()<.58
  const sku=guard?'24-207':sit?'24-205':walk?'24-207':'24-204'
  const aboard=g.motion>0&&sit
  const h=aboard?3.904:sit?3.22:walk?5.24:5.49
  const size=sit||driver||pushing?1:child?.706:r(.958,1.063)-(slim?.045:0)
  const width=aboard?.843:pushing?1:child?.84:slim?.925:r(.961,1.064)
  const stance=walk?pick(sides):1
  const draw=()=>g.scale(width,size,aboard?.956:width,()=>{
    g.shadow(0,.047,0,4.12,3.36,.65)
    const lean=pushing?pushing.lean:walk?.127:sit?.128:action==='phone'?.085:wave?.082:driver?.115:r(-.042,.032)
    const tilt=pushing?0:wave?.105:r(-.047,.052)
    const style=skirt?tint(pants,1.21):pants
    for(const s of sides){
      const t=s*stance
      const foot=sit?2.14+(.36*t):walk?1.217*t:pushing?.812*t:wave?.62*t:r(-.362,.35)
      const knee:V3=[s*(sit?.49:.536),aboard?3.84:sit?3.14:walk?2.87:3.046,sit?2.37:skirt?foot*.361+.152:foot*.53+.245]
      const ankle:V3=[s*(wave?.727:r(.5,.69)),.37,foot]
      const thigh:V3=[s*.516,h-.052,.0]
      if(!skirt)g.tube(thigh,knee,1.02,style,fabric,'limb')
      const lower=skirt||child?skin:pants
      if(!skirt)g.oval(...knee,.786,.84,.773,lower,fabric)
      if(patterns&&!skirt&&!child)g.tube(knee,ankle,.881,lower,M.paintedResin,patterns.trouser)
      else g.tube(knee,ankle,skirt||child?.565:.791,lower,fabric,skirt||child?'limb':'slacks')
      if(child||skirt)g.cyl(ankle[0],.66,foot,.574,.491,0xdddacf,fabric)
      g.at([ankle[0],0,foot],-s*r(.014,.22),()=>{
        if(patterns)patterns.shoes(g,shoe)
        else{
          g.oval(0,.129,.213,.754,.239,1.596,0x242424,M.satin)
          g.oval(0,.272,.21,.69,.47,1.499,shoe,M.satin,[.093,0,0])
        }
        g.shadow(0,.032,.204,1.36,2.14,.811)
      })
    }
    if(skirt)g.shape(patterns?.skirt??'hem',0,h-1.61,.085,walk?2.659:2.441,2.604,walk?2.601:1.967,style,patterns?M.paintedResin:fabric,[.04,0,.022])
    g.oval(0,h-.15,0,1.88,1.18,1.26,style,fabric)
    if(action==='travel')caseBag(g,[0,0,0],hands,caseColor,true)
    g.at([0,h,0],[lean,walk?-.145*stance:0,tilt],()=>{
      if(patterns)patterns.coat(g,coat,guard||driver,slim,garment)
      else{
        g.shape('coat',0,1.54,0,2.518,4.029,1.646,coat,fabric)
        g.shape('hem',0,-.298,0,2.568,.576,skirt?1.979:1.743,tint(coat,.969),fabric)
      }
      g.cyl(0,3.716,0,.743,1.087,skin,fabric)
      if(!patterns){
        const collar=guard||driver?0xd9ddd7:tint(coat,.85)
        g.cyl(0,3.52,0,1.067,.25,collar,fabric)
        for(const s of sides)g.beam([s*.532,3.35,.56],[s*.183,2.987,.747],.227,collar,fabric,.147)
        if(garment){
          g.box(0,1.97,.78,.067,1.93,.066,tint(coat,.63),fabric)
          for(const h of [1.151,1.701,2.23,2.72])g.oval(.052,h,.767,.114,.103,.096,guard?0xe1cca4:tint(coat,1.36))
        }
      }
      if(guard){
        g.box(.673,2.77,.62,.53,.255,.124,0xc8b27f)
        g.box(0,2.72,.773,.27,1.29,.14,ink)
        g.box(-.61,2.17,.636,.751,.694,.14,0x1e2b3b,fabric)
      }
      if(action==='vendor')patterns?.apron?.(g,coat)
      const nod=action==='read'&&patterns?.497:action==='phone'||action==='read'||action==='ticket'?.345:guard?-.083:wave?-.173:driver?-.123:action==='coffee'?.212:r(-.125,.102)
      g.at([0,patterns?4.437:4.568,patterns?.133:.074],[nod,action==='camera'?0:wave?.214:driver?-.29:r(-.59,.59),r(-.086,.084)],()=>{
        const face=patterns?.head??hairdo
        face(g,skin,locks,hair,r,hat,action)
        cap(g,r,hat,guard||clerk||driver||!!pushing)
      })
      if(driver&&action!=='operator'){
        g.oval(0,3.51,.037,1.26,.4,1.31,0xb6452e,fabric,[.148,0,.135])
        g.tube([-.117,3.431,.618],[.196,2.573,.844],.242,0xa33324,fabric,'limb')
      }
      if(wave&&!inKit){
        // The bag falls towards the planted foot. Paint a red scarf at
        // this scale with two short strokes over the edge of the collar.
        g.oval(0,3.531,.054,1.29,.409,1.331,0xb3412c,fabric,[.135,0,.139])
        g.tube([-.034,3.453,.614],[-.174,2.791,.866],.211,0xc54631,fabric,'limb')
        g.tube([-.72,3.54,.14],[-.27,2.78,.852],.107,0x895432,fabric)
        g.tube([-.27,2.78,.852],[.857,1.42,.857],.107,0x895432,fabric)
        g.tube([.857,1.42,.857],[1.066,.16,.822],.107,0x895432,fabric)
        g.box(1.072,.024,.721,1.31,1.26,.62,0x704025,M.wood,[.119,.37,.086])
        g.box(1.191,.28,.983,1.264,.687,.101,0x8a5132,fabric,[.119,.37,.086])
        g.oval(1.258,.037,1.04,.22,.206,.163,0xeba542,M.zinc)
      }
      if(backpack){
        for(const s of sides){
          g.tube([s*.87,3.38,-.48],[s*.94,2.78,.551],.213,caseColor)
          g.tube([s*.94,2.78,.551],[s*1.02,1.49,.215],.185,caseColor)
        }
        g.shape('coat',0,1.748,-1.14,2.199,3.054,1.64,caseColor,fabric,[-.057,0,.04])
        g.box(0,1.16,-1.905,1.48,1.2,.456,tint(caseColor,.86),fabric)
        g.box(0,1.49,-2.148,1.448,.15,.08,0xb2a187,metallic)
      }
      for(const s of sides){
        const shoulder:V3=[s*.994,2.926,0]
        const swing=walk&&!(bag&&s===hands)?-stance*s*.98:.071
        let elbow:V3=[s*1.337,1.527,swing*.63-.041],hand:V3=[s*1.452,.069,swing+.352]
        if((action==='wave'||guard)&&s===-1){
          elbow=[-2.312,3.915,.465];hand=guard?[-2.06,4.06,2.31]:[-2.549,5.632,1.158]
        }else if(wave){
          elbow=[1.553,1.65,.092];hand=[1.08,1.311,.919]
        }else if(action==='camera'||action==='phone'||action==='ticket'||clerk||action==='read'){
          const a=action==='camera'?4.435:action==='read'?2.07:2.512
          elbow=[s*1.251,a-1.154,1.079];hand=[s*(action==='read'?(patterns?1.134:.963):.527),a,1.593]
        }else if(pushing){
          const [x,y,z]=pushing.wrist
          elbow=[s*1.363,1.423,.453]
          hand=[s*x,y,z]
        }else if(action==='vendor'){
          elbow=[s*1.339,1.335,.267]
          hand=[s*.927,s>0?1.237:.929,s>0?1.973:1.869]
        }else if(action==='operator'){
          elbow=[s*1.393,1.257,.324];hand=[s*1.874,1.128,2.121]
        }else if(engineer){
          // Hands on the two side controllers of the first Ge 4/4 III cab.
          elbow=[s*1.69,1.258,.22];hand=[s*1.807,1.676,1.409]
        }else if(driver){
          elbow=[s*1.29,1.411,.9];hand=[s*.936,1.71+s*.42,2.11]
        }else if(action==='coffee'&&s===1){
          elbow=[1.375,2.26,.34];hand=[.743,2.692,2.076]
        }else if(sit){
          elbow=[s*1.251,1.395,.45];hand=[s*.71,.687,1.97]
        }else if(action==='travel'&&s===hands){
          elbow=[s*1.58,1.579,.073];hand=[s*2,.041,.193]
        }else if(action==='angler'){
          elbow=[s*1.431,1.773,.859];hand=[s*.627,1.576+s*.196,2.331]
        }else if(!bag&&action==='wait'&&hands===s){
          elbow=[s*1.387,1.46,.187];hand=[s*.54,1.4,1.229]
        }
        g.oval(s*.944,2.865,-.029,.831,.89,.92,coat,fabric)
        if(patterns)g.tube(shoulder,elbow,.894,coat,M.paintedResin,patterns.sleeve)
        else g.tube(shoulder,elbow,.777,coat,fabric,'limb')
        g.oval(...elbow,.594,.65,.655,coat,fabric)
        if(patterns&&garment)g.tube(elbow,hand,.747,coat,M.paintedResin,patterns.sleeve)
        else g.tube(elbow,hand,garment?.617:.488,garment?coat:skin,fabric,'limb')
        const raised=wave&&s===-1
        if(patterns)patterns.hand(g,hand,action,guard?0xf3efdb:skin,s)
        else g.shape('hand',...hand,raised?.649:.474,raised?.984:.746,raised?.314:.557,guard?0xf3efdb:skin,fabric,[raised?-.24:.459,0,raised?.447:.174*s])
        if(action==='coffee'&&s===1)g.at(hand,0,()=>{
          g.cyl(-.391,.04,.084,.599,.603,0xefeee5,M.satin)
          g.cyl(-.391,.307,.084,.621,.069,0xb45735,M.lacquer)
          g.cyl(-.391,.357,.084,.526,.019,0x402216,M.polished)
          g.tube([-.151,.206,.085],[.063,.191,.085],.113,0xefeee5,M.satin)
        })
        if(raised&&!patterns)g.oval(hand[0]+.293,hand[1]-.049,hand[2]+.043,.229,.43,.256,skin,fabric,[-.218,0,-.72])
        if(s===hands&&bag&&action!=='travel')caseBag(g,hand,s,caseColor,false)
      }
      if(action==='camera'){
        g.box(0,4.387,1.409,1.543,.961,.754,0x1c1d21)
        g.box(.243,4.981,1.592,.49,.193,.496,0x545557,M.zinc)
        g.cyl(0,4.48,2.059,.829,.773,0x25292d,M.steel,[PI/2,0,0])
        g.cyl(0,4.48,2.465,.664,.079,0x192f41,M.polished,[PI/2,0,0])
        for(const s of sides)g.tube([s*.69,4.23,1.479],[s*.714,3.412,.247],.084,ink)
      }else if(action==='phone'||action==='ticket'||clerk){
        g.box(.057,2.705,1.571,.906,1.258,.134,action==='phone'?ink:0xe8d9b5,M.zinc,[-.223,0,.064])
      }else if(action==='read'&&patterns){
        patterns.newspaper(g)
      }else if(action==='read'){
        for(const s of sides){
          g.box(.553*s,2.069,1.691,1.117,1.648,.042,0xd6d0bf,fabric,[.19,-s*.264,0])
          for(let i=-3;i<4;i++)g.box(.563*s,2.064+i*.179,1.757+i*.034,.791,.046,.031,0x897c6d,fabric,[.19,-s*.264,0])
        }
      }else if(action==='angler'){
        g.tube([-.671,1.249,2.208],[1.181,2.099,2.495],.24,0x705132)
        const tip:V3=[3.702,8.45,26.42]
        g.tube([1.182,2.087,2.498],[2.842,6.87,18.13],.163,0x393733,M.zinc)
        g.tube([2.842,6.87,18.13],tip,.119,0x413f3b,M.zinc)
        g.tube([2.842,6.87,18.13],[2.866,6.913,18.36],.187,0xaf6535,M.zinc)
        rodTip?.(g.world(...tip))
        g.cyl(.39,1.544,2.34,.584,.56,0x7a8a81,M.steel,[PI/2,0,0])
      }
    })
  })
  if(inKit){
    // A bundled figure belongs to the same pick ID and purchase as its kit.
    g.at(p,yaw,draw)
    return g.source
  }
  return g.kit(sku,p,[4.08*width,(h+5.79)*size,3.5*width],draw,yaw,1,note??notes[action])
}
