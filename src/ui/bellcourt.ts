import {Vector3} from 'three'
import {clamp,smooth} from '../core/geometry.ts'
import {currentJourney} from '../core/launch.ts'
import {windowAt,lengthOf,type Railway} from '../core/operation.ts'
import {tr} from '../i18n/index.ts'
import {exhibits} from '../rooms/05/diorama.ts'
import {Passage,type Leg} from '../rooms/05/passage.ts'
import {world} from '../rooms/05/tracks.ts'
import {londonView,type LondonPath} from '../rooms/05/walk.ts'
import type {Interface} from './app.ts'
import {Excursion} from './excursion.ts'
import {tripPicker} from './journeys.ts'
import {icon,type Icon} from './marks.ts'

const words={
  star:['搭星潮號','Ride the Star'],walk:['散步','Walk'],trips:['旅程','Journeys'],
  street:['麵包巷與橋下','Baker’s Yard'],square:['鐘庭大階梯','Grand staircase'],college:['學院柱廊','College cloister'],
  open:['掀棚','Lift roof'],close:['蓋回','Lower roof'],again:['再搭一次','Ride again'],
  return:['結束旅程','End trip'],resume:['跟隨導覽','Guided views'],free:['自由看','Free view'],
  departure:['鐘庭站，開往星潮學院','Bellcourt for Tidemere College'],
  farewell:['月台上的道別','Farewell on the platform'],
  arches:['九孔橋下的麵包巷','Baker’s Yard below the arches'],
  wheel:['左窗的伯爵宮大摩天輪','The Great Wheel on the left'],
  crossing:['跨越泰晤士河','Crossing the Thames'],
  tower:['左窗看西敏宮鐘塔','Westminster on the left'],
  right:['右窗的紅球快落下了','Watch the red ball on the right'],
  signal:['一點整，倒影升起','One o’clock. The reflection rises.'],
  constellation:['黃銅星圖照進車廂','Brass stars light the carriage'],
  arrival:['暮色中的星潮學院','Tidemere at dusk'],
  arrived:['到了，走去看行星儀','Walk to the orrery'],
  replay:['重播報時','Replay the signal']
} as const
type Word=keyof typeof words
const hole='M 56 20 L 60 31 L 72 31 L 62.4 38 L 66.1 49.2 L 56 42 L 45.9 49.2 L 49.6 38 L 40 31 L 52 31 Z'
// The perforation and the glint use the *same* projected mast coordinates.
// The ticket is a passenger-held prop and leaves the screen with the pane.
const ticket=`<i></i>
  <svg viewBox="0 0 188 72" aria-hidden="true">
    <path fill="#f4d79b" fill-rule="evenodd" d="M4 1 H184 Q184 5 187 5 V32 Q177 36 187 40 V67 Q183 67 183 71 H5 Q5 67 1 67 V40 Q11 36 1 32 V5 Q4 5 4 1 Z ${hole}"/>
    <g stroke="#744122" fill="none" stroke-width="1"><rect x="8" y="6" width="172" height="60" rx="3"/>
      <circle cx="56" cy="36" r="22"/><circle cx="56" cy="36" r="19.5"/>
      <path d="M84 9V63 M91 30H174 M91 45H174 M26 6V66" stroke-dasharray="2 2"/></g>
    <g text-anchor="middle" font-family="Georgia,serif" fill="#5d321f">
      <text transform="rotate(-90 19 36)" x="19" y="36" font-size="8">Nº 0501</text>
      <text x="132" y="24" font-size="11" font-weight="bold">BELLCOURT</text>
      <text x="132" y="40" font-size="8">1 PM  ·  SEP 1905</text>
      <text x="132" y="57" font-size="11" font-weight="bold">TIDEMERE</text>
    </g>
  </svg>`

// A break in another room leaves the train exactly where it was. Keep
// only timetable state here, never a camera, renderer or DOM reference.
type Break={story?:Passage,directing:boolean,clock:boolean,arrival:boolean,punched:boolean}
const breaks=new WeakMap<Railway,Break>()
export class BellGuide {
  private ui:Interface
  readonly dock=document.createElement('aside')
  private glass=document.createElement('div')
  private slip:SVGSVGElement
  private jewel:HTMLElement
  private point=new Vector3()
  private autoFollow=false
  private walking=false
  private last=''
  private aimed?:Leg
  private expected=''
  private punched=false
  private clock=true
  private arrival=false
  directing=false
  outing?:Excursion
  story?:Passage
  private label=(key:Word)=>tr(words[key],this.ui.lang)

  constructor(ui:Interface,params:URLSearchParams,returning:boolean){
    this.ui=ui
    const {root,rig:c,rail:r}=ui
    const {signal}=c
    this.autoFollow=!returning&&!['view','walk','ride','journey','freeze','clean','album','part','area','guide','settings','speed'].some(key=>params.has(key))
    root.classList.add('bellcourt')
    this.dock.id='bellDock'
    root.appendChild(this.dock)
    this.glass.id='starPane'
    this.glass.hidden=true
    this.glass.innerHTML=ticket
    this.slip=this.glass.querySelector('svg')!
    this.jewel=this.glass.querySelector('i')!
    document.body.appendChild(this.glass)
    this.dock.addEventListener('click',e=>{
      e.stopPropagation()
      const action=(e.target as HTMLElement).closest('button')?.dataset.bell
      this.act(action)
    })
    const takeOver=()=>{
      this.directing=this.autoFollow=this.walking=false
    }
    const canvas=c.stage.renderer.domElement
    canvas.addEventListener('pointerdown',takeOver,{signal})
    canvas.addEventListener('wheel',takeOver,{passive:true,signal})
    window.addEventListener('keydown',e=>{
      if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return
      if(/^(Key[ASWDFCVQEG]|BracketLeft|BracketRight|Digit\d|Arrow\w+|PageUp|PageDown|Minus|Equal|NumpadSubtract|NumpadAdd)$/.test(e.code))takeOver()
      if(e.code==='Escape')this.walking=false
    },{signal})
    root.addEventListener('click',e=>{
      const b=(e.target as HTMLElement).closest('button')
      if(!b||b.closest('#bellDock'))return
      this.walking=false
      if(b.matches('[data-train],[data-quick],[data-view],[data-side],[data-ride],[data-do=desk],[data-do=home],[data-do=leave],[data-do=board]'))takeOver()
      if(b.matches('[data-do=settings],[data-do=moon],[data-do=sun]'))this.clock=false
    },{capture:true,signal})
    signal.addEventListener('abort',()=>{
      this.glass.remove()
      const {story,directing,clock,arrival,punched}=this
      breaks.set(r,{story,directing,clock,arrival,punched})
    },{once:true})
    ui.journeyStarted=id=>this.start(id)
    const id=currentJourney(r)
    if(returning){
      Object.assign(this,breaks.get(r))
      breaks.delete(r)
    }else{
      if(id)this.start(id,!params.has('view')&&!params.has('side')&&!params.has('aisle'))
      const walk=params.get('walk') as LondonPath
      if(walk&&Object.hasOwn(londonView,walk))this.startWalk(walk)
      if(params.has('time')||params.has('flow')||params.has('settings'))this.clock=false
    }
    this.update(0)
  }
  private act(action?:string){
    const {ui}=this,{rig:c,rail:r}=ui
    this.autoFollow=false
    const open=this.walking
    this.walking=false
    switch(action){
      case 'walk':this.walking=!open;break
      case 'trips':c.cancelMotion();tripPicker(r,ui.lang,id=>ui.journey(id));break
      case 'star':case 'meet':case 'return':case 'timeball':ui.journey(action);break
      case 'street':case 'college':case 'square':this.startWalk(action);break
      case 'lift':{
        this.directing=false
        const state=exhibits(r)
        const lift=!state.lift
        if(!lift)c.preset('station',true)
        else if(lift&&c.view!=='roof')c.preset('roof',true)
        state.lift=lift
        break
      }
      case 'direct':
        this.directing=!this.directing;this.aimed=undefined;this.expected=''
        if(this.directing&&this.story)ui.select(this.story.train.route.id,false)
        break
    }
    this.paint()
  }
  private start(id:string,direct=true){
    const {rail:r,rig:c}=this.ui
    this.story?.end()
    this.story=undefined
    this.autoFollow=this.directing=this.arrival=this.punched=false
    this.aimed=undefined
    this.expected=''
    c.sceneMinute=undefined
    this.clock=true
    this.walking=false
    if(id==='meet'&&direct)this.autoFollow=true
    if(id==='baker'&&direct)this.startWalk('street')
    if((id==='star'||id==='timeball')&&r.active?.stock.id==='STAR'){
      this.story=new Passage(r.active)
      this.directing=direct
    }
    this.update(0)
    c.illuminate(true)
  }
  startWalk(kind:LondonPath){
    if(this.outing)return
    const {ui}=this
    this.directing=this.walking=false
    ui.open('')
    this.outing=new Excursion(kind,ui.rig,ui.lang,ui.sound,board=>{
      this.outing=undefined
      ui.root.classList.remove('off-train')
      if(board)ui.rig.ride('window',kind==='college'?-1:1)
      ui.rig.stage.renderer.domElement.focus({preventScroll:true})
    })
    ui.root.classList.add('off-train')
  }

  private compose(leg:Leg){
    const c=this.ui.rig
    const seat=(side:number,tilt:number)=>{
      c.ride('window',side)
      c.frameSeat({lateral:5.18,turn:0,tilt,zoom:1.03})
    }
    switch(leg){
      case 'departure':c.preset('station',true);break
      case 'farewell':c.preset('farewell',true);break
      case 'arches':c.preset('arches',true);break
      case 'wheel':seat(-1,.21);break
      case 'crossing':c.preset('thames',true);break
      case 'tower':seat(-1,.192);break
      case 'right':seat(1,.139);break
      case 'signal':if(this.aimed!=='right')seat(1,.139);break
      case 'constellation':seat(1,.042);break
      case 'arrival':c.preset('college',true);break
      case 'arrived':c.preset('cloister',true);break
    }
    this.expected=c.view
    this.aimed=leg
  }
  update(dt:number){
    const {ui}=this,{rail:r,rig:c}=ui
    const state=exhibits(r),p=this.story
    // During an untouched opening the train would otherwise run out
    // of frame and leave an empty platform for most of the first lap.
    if(this.autoFollow){
      const t=r.active
      const meet=currentJourney(r)==='meet'
      if(ui.panel||this.outing||!t?.auto||c.view!==(meet?'meeting':'station')||
        t.route.id!==(meet?'B':'A')||t.dir!==(meet?-1:1))this.autoFollow=false
      else if(meet?t.s<2100:t.s+lengthOf(t.stock)/2>1090){
        this.autoFollow=false
        c.ride('follow',1)
      }
    }
    if(ui.panel||this.outing||this.expected&&c.view!==this.expected)this.directing=false
    if(ui.panel==='settings')this.clock=false
    if(!this.clock)c.sceneMinute=undefined
    else if(!p&&(this.arrival||currentJourney(r)==='mail'))c.sceneMinute=c.studio.at('twilight')-10
    if(p){
      // Changing cabs must not cancel the other train's booked stop.
      if(r.active!==p.train)this.directing=false
      p.update(r.trains.get(p.train.route.id),r.paused?0:dt)
      if(p.finished){
        this.arrival=p.leg==='arrived'
        this.story=undefined
        this.directing=false
        c.sceneMinute=this.arrival&&this.clock?c.studio.at('twilight')-10:undefined
      }else{
        if(this.directing&&p.leg!==this.aimed)this.compose(p.leg)
        if(p.ring)this.ui.sound.chime()
        if(!this.punched&&p.seconds>=4.2){
          this.punched=true
          this.ui.sound.chime(true)
        }
        if(this.clock)c.sceneMinute=p.minute(c.studio.at('twilight'))
      }
    }
    // Retain a deliberate lift while orbiting that view. Running a train
    // through the station, even in a chase shot, never removes the roof.
    state.lift=c.view==='roof'||c.view===''&&state.lift
    state.event=this.story?.ball
    state.minute=c.displayMinute
    this.paint()
  }
  project(){
    const {rig:c,rail:r,panel}=this.ui,p=this.story
    const t=r.active,a=p?.seconds??-1
    if(panel||this.outing||!t||t!==p?.train||a<.84||a>6.98||c.mode!=='window'||c.side!==1||windowAt(t).car!==2){
      this.glass.hidden=true;return
    }
    const point=this.point,stage=c.stage
    const project=(y:number)=>point.set(...world(3130,y,1848)).project(stage.camera)
    project(146)
    if(Math.abs(point.x)>.84||Math.abs(point.y)>.83||point.z>=1||point.z<=0){
      this.glass.hidden=true;return
    }
    const x=(1+point.x)*.5*stage.width,y=(1-point.y)*.5*stage.height
    const glow=(1-project(98+48*smooth(2.25,4.2,a)).y)*.5*stage.height
    this.glass.hidden=false
    this.slip.style.left=this.jewel.style.left=x+'px'
    this.slip.style.top=y+'px'
    this.slip.style.opacity=String(smooth(1.19,2.52,a)*(1-smooth(5.73,6.93,a)))
    this.jewel.style.top=glow+'px'
    this.jewel.style.opacity=String(smooth(.84,1.94,a)*(1-smooth(5.33,6.42,a)))
    this.glass.style.setProperty('--flash',String(clamp(1-Math.abs(a-4.48)*1.39)))
    this.glass.classList.toggle('punched',a>=4.17)
  }
  private paint(){
    const {ui,dock,label:t,story}=this,r=ui.rail
    const id=currentJourney(r),lift=exhibits(r).lift
    const leg=story?.leg
    const value=[ui.lang,id,this.directing,this.walking,lift,leg,this.arrival].join('/')
    if(this.last===value)return
    this.last=value
    const b=(key:string,caption:Word,pic:Icon,cls='')=>{
      const name=t(caption)
      return `<button data-bell="${key}" class="${cls}" title="${name}" aria-label="${name}">${icon(pic,17)}<span>${name}</span></button>`
    }
    const walk=`<button data-bell="walk" aria-expanded="${this.walking}" title="${t('walk')}" aria-label="${t('walk')}">${icon('walk',17)}<span>${t('walk')}</span>${icon('fold',12)}</button>`
    const trip=b('trips','trips','map')
    const home=b('return','return','leave')
    const buttons=story?
      b('direct',this.directing?'free':'resume','camera')+(leg==='arrived'?b('college','college','walk','go'):'')+home:
      (id?this.arrival?b('college','college','walk','go'):b(id==='meet'?'meet':'star','again','run','go'):b('star','star','run','go'))+
      walk+(id?home:b('lift',lift?'close':'open','overhead'))+trip
    dock.innerHTML=`${leg?`<div class="bellCaption" role="status"><b>✦</b>${t(leg)}</div>`:''}
      <div class="bellRow">${buttons}</div>
      ${this.walking?`<div class="bellList">${b('square','square','rooms')}${b('street','street','walk')}${b('college','college','walk')}${b('timeball','replay','reset')}</div>`:''}`
  }
}
