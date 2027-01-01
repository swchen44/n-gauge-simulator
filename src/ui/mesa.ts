import {currentJourney} from '../core/launch.ts'
import {lengthOf,type Railway} from '../core/operation.ts'
import {clamp} from '../core/geometry.ts'
import {tr} from '../i18n/index.ts'
import {west,depotX,gallup} from '../rooms/06/tracks.ts'
import {journeyLabels} from './journeys.ts'
import {icon} from './marks.ts'
import type {Interface} from './app.ts'

const pause=new WeakMap<Railway,boolean>()
export const mesaLabels={
  trips:['西部之旅','Western journeys'],sunset:['紅岩落日','Red rock sunset'],
  end:['結束旅程','End journey'],passed:['已通過蓋洛普','Past Gallup'],
  ticket:['第 17 次・阿布奎基 17:15 發車，蓋洛普 19:42 通過','No. 17 leaves Albuquerque at 17:15 and passes Gallup at 19:42']
} as const
// A trip can borrow the room light for a short story. Only the ordinary
// studio advances and persists the user's chosen time and clock rate.
export function storyMinute(id:string|undefined,seconds:number){
  if(id==='sundown')return (17*60+15+seconds)%1440
  if(id==='roomette')return 21*60+20
  if(id==='turquoise')return 17*60+39
  if(id==='domeride')return 16*60+37
  if(id==='northern')return 7*60+12
}
export class WesternGuide {
  private ui:Interface
  private dock=document.createElement('nav')
  private automatic=false
  private clock=false
  private label=''
  constructor(ui:Interface,params:URLSearchParams,returning:boolean){
    this.ui=ui
    const {root,rig:c,rail:r}=ui,{signal}=c
    this.dock.id='mesaDock'
    root.classList.add('mesa')
    root.append(this.dock)
    const id=currentJourney(r)
    this.clock=returning?!!pause.get(r):!!id&&!['time','night','flow','settings'].some(k=>params.has(k))
    pause.delete(r)
    this.automatic=!returning&&!['view','ride','freeze','clean','album','part','guide','area','settings','speed','space','aisle'].some(k=>params.has(k))&&(!id||id==='steelmeet')
    const handsOn=()=>{this.automatic=false}
    const canvas=c.stage.renderer.domElement
    canvas.addEventListener('pointerdown',handsOn,{signal})
    canvas.addEventListener('wheel',handsOn,{signal,passive:true})
    window.addEventListener('keydown',e=>{
      if(!e.ctrlKey&&!e.metaKey&&!e.altKey)handsOn()
    },{signal})
    root.addEventListener('click',e=>{
      const b=(e.target as HTMLElement).closest('button')
      if(!b)return
      this.automatic=false
      if(b.dataset.mesa==='sunset'){ui.journey('sundown');return}
      if(b.matches('[data-do=moon],[data-do=sun]')||b.dataset.view&&r.layout.shots.some(x=>x.night&&x.id===b.dataset.view)){
        this.clock=false
        c.sceneMinute=undefined
      }
    },{signal,capture:true})
    signal.addEventListener('abort',()=>pause.set(r,this.clock),{once:true})
    ui.journeyStarted=name=>{
      this.automatic=name==='steelmeet'
      this.clock=name!=='return'
      this.update()
      c.illuminate(true)
    }
    this.update()
    c.illuminate(true)
  }
  update(){
    const {ui}=this,{rig:c,rail:r}=ui,id=currentJourney(r)
    if(ui.panel==='settings'&&ui.settings.tab==='clock')this.clock=false
    c.sceneMinute=this.clock?storyMinute(id,r.time):undefined
    if(this.automatic){
      const t=r.active,meet=id==='steelmeet'
      if(!t?.auto||t.route.id!=='A'||t.dir!==1||ui.panel||c.view!==(meet?'arroyo':'depot'))this.automatic=false
      else if(meet?r.time>=7.5:t.s+lengthOf(t.stock)*.5>west(-118)){
        this.automatic=false
        c.ride('follow',-1)
      }
    }
    if(ui.hidden)return
    const l=ui.lang,tag=(id??'')+l
    const {dock}=this
    if(tag!==this.label){
      this.label=tag
      const text=(k:keyof typeof mesaLabels)=>tr(mesaLabels[k],l)
      dock.setAttribute('aria-label',text('trips'))
      dock.innerHTML='<div class="mesaRow">'+
        (id?'':'<button data-mesa="sunset">'+icon('window',17)+'<b>17:15</b><span>'+text('sunset')+'</span></button>')+
        '<button data-do="journeys" aria-haspopup="dialog">'+icon('map',17)+text('trips')+'</button>'+
        (id?'<button data-do="return" title="'+tr(journeyLabels.resume,l)+'">'+icon('reset',16)+text('end')+'</button>':'')+
        '</div>'+(id==='sundown'?'<div class="mesaTicket" role="img" aria-label="'+text('ticket')+'" title="'+text('ticket')+'"><b>17:15</b> ABQ <span><i></i></span> GUP <b>19:42</b></div>':'')
    }
    if(id==='sundown'){
      // Track actual distance, so pausing or changing the throttle never
      // announces a passing point just because the clock has reached 19:42.
      const train=r.trains.get('A')
      const distance=gallup-west(depotX)
      const progress=train?clamp(train.travelled/distance):0
      const done=progress===1
      const slip=dock.querySelector<HTMLElement>('.mesaTicket')!
      slip.hidden=train?.stock.id!=='CHIEF'
      const title=tr(done?mesaLabels.passed:mesaLabels.ticket,l)
      if(slip.title!==title){
        slip.title=title;slip.setAttribute('aria-label',title)
        slip.classList.toggle('arrived',done)
      }
      slip.style.setProperty('--progress',(100*progress).toFixed(2)+'%')
    }
  }
}
