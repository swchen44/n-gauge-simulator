import type {Interface} from './app.ts'
import type {Railway} from '../core/operation.ts'
import {lengthOf} from '../core/operation.ts'
import {currentJourney} from '../core/launch.ts'
import {mod,lerp,smooth} from '../core/geometry.ts'
import {tr} from '../i18n/index.ts'
import {icon} from './marks.ts'
import {Excursion} from './excursion.ts'
import {market,departures,syncMarket} from '../rooms/08/experience.ts'
import {front,marketCount,marketEnd,west} from '../rooms/08/tracks.ts'
import {DeltaWalk,type DeltaTrip} from '../rooms/08/walk.ts'

export const marketLabels={
  ride:['重播收傘','Replay the market'],walk:['逛市場','Market walk'],boat:['搭渡船','Ferry'],
  trips:['美功之旅','Mae Klong journeys'],end:['結束旅程','End journey'],
  manual:['保持收棚','Keep awnings folded'],auto:['恢復自動','Automatic folding'],
  status:['已收棚','Folded pairs'],limit:['市場慢行','Market speed limit'],
  board:['轉乘對岸列車','Board across the river'],
  clock:['沿用房間時鐘','Use room clock'],bank:['兩岸轉乘','River transfer']
} as const
type Key=keyof typeof marketLabels
type Settings={minute?:number,locked:boolean,trip:number}
type Visit={minute?:number,base?:Settings}
const visits=new WeakMap<Railway,Visit>()

export class MarketGuide{
  private ui:Interface
  private dock=document.createElement('nav')
  private last=''
  private visit:Visit
  private roll=false
  private lamps:HTMLElement[]=[]
  outing?:Excursion
  constructor(ui:Interface,params:URLSearchParams,returning:boolean){
    this.ui=ui
    const {rail:r,root,rig:c}=ui,{signal}=c,id=currentJourney(r),state=market(r)
    const trial=this.visit=visits.get(r)??{}
    visits.set(r,trial)
    if(!returning){
      if(id){
        trial.base={locked:state.locked,trip:state.trip}
        if(!['time','flow','night','settings'].some(k=>params.has(k)))trial.minute=departures[id]
      }
      if(params.get('awnings')==='folded')state.locked=true
      syncMarket(r,0)
    }
    this.roll=c.view==='romhub'&&!params.has('view')
    root.classList.add('maeklong')
    this.dock.id='marketDock'
    root.append(this.dock)
    ui.journeyStarted=name=>{
      if(name==='return'){
        trial.minute=trial.base?.minute
        state.locked=trial.base?.locked??false
        state.trip=trial.base?.trip??0
        trial.base=undefined
      }else{
        trial.base??={minute:trial.minute,trip:state.trip,locked:state.locked}
        trial.minute=departures[name]
        state.trip=0;state.locked=false
      }
      this.roll=c.view==='romhub'
      syncMarket(r,0)
      this.refresh()
    }
    root.addEventListener('click',e=>{
      const b=(e.target as Element).closest('button')
      if(!b)return
      if(b.matches('[data-do=moon],[data-do=sun]'))trial.minute=c.sceneMinute=undefined
      const cmd=b.dataset.market
      if(!cmd)return
      if(cmd==='ride')ui.journey('umbrella')
      if(cmd==='walk')this.walk('stallwalk')
      if(cmd==='boat')this.walk('ferry')
      if(cmd==='clock'){trial.minute=c.sceneMinute=undefined;this.refresh()}
      if(cmd==='lock'){
        state.locked=!state.locked
        if(r.paused)syncMarket(r,0)
        this.refresh()
        this.dock.querySelector<HTMLButtonElement>('[data-market=lock]')?.focus({preventScroll:true})
      }
    },{signal,capture:true})
    this.refresh()
    const walk=params.get('walk')
    if(!returning&&(walk==='ferry'||walk==='stallwalk'))this.walk(walk)
  }
  private refresh(){
    const {rig:c}=this.ui
    this.update(0)
    c.illuminate(true);c.stage.backdropChanged();c.stage.pausedFrame.invalidate()
  }
  private walk(kind:DeltaTrip){
    if(this.outing)return
    const {ui}=this,{rig:c,rail:r}=ui
    ui.open('')
    ui.root.classList.add('off-train')
    this.outing=new Excursion(kind,c,ui.lang,ui.sound,board=>{
      const path=this.outing?.path
      this.outing=undefined
      ui.root.classList.remove('off-train')
      ui.syncTrains()
      if(board&&path instanceof DeltaWalk&&path.canBoard){
        this.roll=false
        ui.select(path.destination,false)
        r.paused=false
        c.ride('window',path.destination==='A'?1:-1)
        c.frameSeat({turn:-.42,tilt:-.178,zoom:1.07,lateral:5.83})
      }
      this.refresh()
    })
    ui.syncTrains()
  }
  // A short tracking shot stays ahead of the nose, below the canvas.
  // Any camera gesture releases it immediately, including a wheel tick.
  private marketCamera(){
    const {rig:c,rail:r}=this.ui,t=r.trains.get('A')
    if(!this.roll||this.outing)return
    if(c.view!=='romhub'||c.mode!=='orbit'||c.transition||!t||t.dir!==1){
      this.roll=false
      return
    }
    const nose=west+t.s+lengthOf(t.stock)/2
    if(nose< -1136||nose>marketEnd+51){
      this.roll=false
      if(nose>=marketEnd&&nose<marketEnd+65)c.preset('folds')
      return
    }
    const s=c.stage,slide=smooth(-1127,-1052,nose),rise=smooth(marketEnd-51,marketEnd+49,nose)
    const x=lerp(-1037,nose+69,slide)+rise*28
    s.camera.position.set(x,10.46+rise*69,front+12.2*(1-slide)+rise*20)
    s.aim.set(lerp(-1154,nose,slide)-rise*95,12.18+rise*5.7,front)
    s.focus=Math.hypot(x-nose,s.camera.position.y-12,s.camera.position.z-front)
    c.fov=37+slide*5
  }
  update(dt:number){
    const {ui,visit}=this,{rail:r,rig:c}=ui
    if(ui.panel==='settings'&&ui.settings.tab==='clock')visit.minute=undefined
    if(visit.minute!==undefined&&c.studio.flow&&!r.paused)visit.minute=mod(visit.minute+dt*c.studio.speed/60,1440)
    c.sceneMinute=visit.minute
    this.marketCamera()
    if(!ui.hidden&&!this.outing)this.paint()
  }
  private paint(){
    const {ui,dock}=this,{rail:r,lang}=ui,state=market(r)
    const id=currentJourney(r),lines=r.selected==='B'?'B → A':'A → B'
    const t=(k:Key)=>tr(marketLabels[k],lang)
    const tag=[id,lang,lines,state.locked,this.visit.minute!==undefined].join('|')
    if(tag!==this.last){
      this.last=tag
      dock.setAttribute('aria-label',t('trips'))
      dock.innerHTML=`<div class="marketRow">
        <button data-market="ride">${icon('reset',16)}${t('ride')}</button>
        <button data-market="walk">${icon('walk',16)}${t('walk')}</button>
        <button data-market="boat" title="${t('board')} · ${lines}">${icon('ferry',17)}${t('boat')}<small>${lines}</small></button>
        <button data-do="journeys" aria-haspopup="dialog">${icon('map',16)}${t('trips')}</button>
        ${id?'<button data-do="return">'+icon('leave',16)+t('end')+'</button>':''}
      </div><div class="marketStatus">
        <button data-market="lock" aria-pressed="${state.locked}" aria-label="${t(state.locked?'auto':'manual')}" title="${t(state.locked?'auto':'manual')}">
          ${icon(state.locked?'lock':'stall',17)}
          <span>${t(state.locked?'auto':'manual')}</span>
          <i aria-hidden="true">${'<b></b>'.repeat(marketCount)}</i>
          <output aria-label="${t('status')}"></output>
        </button>
        <span class="streetLimit" title="${t('limit')}">A · 16 km/h</span>
        ${this.visit.minute===undefined?'':'<button data-market="clock" title="'+t('clock')+'" aria-label="'+t('clock')+'">'+icon('clock',16)+'</button>'}
      </div>`
      this.lamps=[...dock.querySelectorAll<HTMLElement>('i b')]
    }
    const output=dock.querySelector('output')!,text=state.clear+' / '+marketCount
    if(output.textContent!==text)output.textContent=text
    for(const [j,bulb] of this.lamps.entries()){
      const level=state.folded[j]>.98?'closed':state.folded[j]>.016?'moving':''
      if(bulb.className!==level)bulb.className=level
    }
    const speed=dock.querySelector<HTMLElement>('.streetLimit')!
    const train=r.trains.get('A')
    speed.hidden=!train||!train.route.slowSections?.some(({from,to})=>{
      const half=lengthOf(train.stock)/2
      return train.s+half>=from&&train.s-half<=to
    })
  }
}
