import type {Interface} from './app.ts'
import {icon} from './marks.ts'
import {Excursion} from './excursion.ts'
import {currentJourney} from '../core/launch.ts'
import {mod} from '../core/geometry.ts'
import {lengthOf,type Railway} from '../core/operation.ts'
import {tr} from '../i18n/index.ts'
import {mountain} from '../rooms/07/tracks.ts'
import {weather,snowfalls,type Weather} from '../rooms/07/weather.ts'
import {atKatterat,changeRake,departures} from '../rooms/07/experience.ts'
import {oreId,sizes} from '../rooms/07/stock.ts'

export const polarLabels={
  trips:['北境之旅','Arctic journeys'],ride:['追極光','Chase the lights'],
  walk:['下車散步','Walk at Katterat'],here:['已到站・前往營火','Arrived · Walk to the fire'],
  end:['結束旅程','End journey'],settings:['雪景與礦列','Snow and ore'],
  season:['季節','Season'],winter:['極夜','Polar night'],summer:['午夜太陽','Midnight sun'],
  sky:['極光','Aurora'],on:['開啟','On'],off:['關閉','Off'],
  snow:['降雪量','Snowfall'],clear:['晴朗','Clear sky'],light:['小雪','Flurries'],heavy:['大雪','Heavy snow'],storm:['暴風雪','Blizzard'],
  ore:['鐵礦車節數','Ore wagons'],length:['列車全長','Train length'],
  note:['切換到冬季可設定降雪與極光。','Choose winter for snow and aurora.'],
  spare:['請先將 IORE 放回 B 線。','Place IORE on line B first.'],
  hide:['關閉','Close'],look:['觀景台','Terrace'],time:['沿用房間時鐘','Use room clock']
} as const
type Key=keyof typeof polarLabels
type Scene={climate:Weather,minute?:number}
type Visit={minute?:number,base?:Scene}
const visits=new WeakMap<Railway,Visit>()
function configure(climate:Weather,id:string){
  climate.summer=id==='midnightsun'
  climate.aurora=true
  climate.snow=id==='snowcab'?'storm':id==='firelight'?'heavy':id==='oreport'?'clear':'light'
}
export class PolarGuide {
  private ui:Interface
  private dock=document.createElement('nav')
  private tray=false
  private last=''
  private visit:Visit
  private atStop=false
  outing?:Excursion
  constructor(ui:Interface,params:URLSearchParams,returning:boolean){
    this.ui=ui
    const {rail:r,root,rig:c}=ui,{signal}=c,id=currentJourney(r),climate=weather(r)
    const trial=this.visit=visits.get(r)??{}
    visits.set(r,trial)
    if(!returning){
      const explicit=['time','flow','night','settings'].some(k=>params.has(k))
      if(!explicit&&c.studio.flow)trial.minute=1127
      if(id){
        trial.base={climate:{...climate},minute:trial.minute}
        configure(climate,id)
        if(!explicit)trial.minute=departures[id]
      }
      const snow=snowfalls.find(q=>q===params.get('snow'))
      if(snow)climate.snow=snow
      if(params.has('aurora'))climate.aurora=!['0','off','false'].includes(params.get('aurora')!)
      if(params.has('season')){
        climate.summer=params.get('season')==='summer'
        if(!explicit)trial.minute=climate.summer?15:1150
      }
    }
    root.classList.add('ofoten')
    this.dock.id='polarDock'
    root.append(this.dock)
    ui.journeyStarted=name=>{
      if(name==='return'){
        if(trial.base){
          Object.assign(climate,trial.base.climate)
          trial.minute=trial.base.minute
        }
        trial.base=undefined
      }else{
        trial.base??={climate:{...climate},minute:trial.minute}
        configure(climate,name)
        trial.minute=departures[name]
      }
      this.tray=false
      this.refresh()
    }
    root.addEventListener('click',event=>{
      const b=(event.target as Element).closest('button')
      if(!b)return
      if(b.matches('[data-do=moon],[data-do=sun]')){
        trial.minute=c.sceneMinute=undefined
      }
      if(b.dataset.polar)this.act(b.dataset.polar)
    },{signal,capture:true})
    document.addEventListener('pointerdown',e=>{
      if(this.tray&&!this.dock.contains(e.target as Node)){this.tray=false;this.paint()}
    },{signal,capture:true})
    window.addEventListener('keydown',e=>{
      if(this.tray&&e.key==='Escape'){this.tray=false;this.paint();e.preventDefault()}
    },{signal})
    this.refresh()
    if(!returning&&params.get('walk')==='aurorawalk')this.walk()
  }
  private refresh(){
    const c=this.ui.rig
    this.update(0)
    c.illuminate(true);c.stage.backdropChanged();c.stage.pausedFrame.invalidate()
  }
  private act(key:string){
    const {ui}=this,{rail:r,rig:c}=ui,climate=weather(r)
    if(key==='ride'){ui.journey('aurora');return}
    if(key==='walk'){this.walk();return}
    if(key==='settings')this.tray=!this.tray
    if(key==='hide')this.tray=false
    if(key==='look'){this.tray=false;c.preset('aurorahill')}
    if(key==='summer'||key==='winter'){
      climate.summer=key==='summer'
      this.visit.minute=climate.summer?15:1150
    }
    if(key==='time')this.visit.minute=undefined
    const snow=snowfalls.find(q=>q===key)
    if(snow)climate.snow=snow
    if(key==='sky'){
      climate.aurora=!climate.aurora
      if(climate.aurora&&c.night<.5)this.visit.minute=1150
    }
    const n=sizes.find(q=>String(q)===key)
    if(n&&changeRake(r,n))ui.syncTrains()
    this.refresh()
    const choice=this.dock.querySelector<HTMLButtonElement>('[data-polar="'+(this.tray?key:'settings')+'"]')
    choice?.focus({preventScroll:true})
    if(this.tray&&n)this.dock.querySelector('[aria-live]')?.scrollIntoView({block:'nearest'})
  }
  private walk(){
    const {ui}=this,{rail:r,rig:c}=ui
    if(this.outing)return
    this.tray=false
    if(!atKatterat(r)){
      const minute=this.visit.minute,climate={...weather(r)},paused=r.paused
      ui.journey('firelight')
      this.visit.minute=minute;Object.assign(weather(r),climate);r.paused=paused
      const train=r.trains.get('A')!
      Object.assign(train,{s:mountain,v:0,hold:8,door:1,braking:false,departed:true,lastStop:'station'})
      ui.syncTrains()
      c.preset('katterat',true)
    }
    this.refresh()
    ui.root.classList.add('off-train')
    this.outing=new Excursion('aurorawalk',c,ui.lang,ui.sound,board=>{
      this.outing=undefined
      ui.root.classList.remove('off-train')
      if(board){
        ui.select('A',false)
        const t=r.active!
        t.hold=1.5;t.departed=true
        if(!t.auto)r.throttle(Math.max(28,t.requested),t)
        r.paused=false
        c.ride('window',1)
      }
      this.refresh()
    })
  }
  update(dt:number){
    const {ui,visit}=this,{rail:r,rig:c}=ui
    if(ui.panel==='settings'&&ui.settings.tab==='clock')visit.minute=undefined
    if(visit.minute!==undefined&&c.studio.flow&&!r.paused)
      visit.minute=mod(visit.minute+dt*c.studio.speed/60,1440)
    c.sceneMinute=visit.minute
    const arrived=atKatterat(r)
    if(arrived&&!this.atStop&&r.trains.get('A')!.hold>0)r.trains.get('A')!.hold=18
    this.atStop=arrived
    if(!ui.hidden)this.paint()
  }
  private paint(){
    const {ui,dock,atStop,tray}=this,{rail:r,lang}=ui,id=currentJourney(r)
    const {summer,snow,aurora}=weather(r)
    const train=r.trains.get('B')?.stock
    const ore=train?.vehicles?.[0]?.shell==='of-iore'?train:undefined
    const t=(k:Key)=>tr(polarLabels[k],lang)
    const tag=[lang,id,atStop,tray,summer,snow,aurora,ore?.id,this.visit.minute!==undefined].join('|')
    if(this.last===tag)return
    this.last=tag
    const scroll=dock.querySelector('.polarTray')?.scrollTop??0
    const button=(key:string,label:string,active=false,disabled=false)=>
      '<button data-polar="'+key+'" aria-pressed="'+active+'"'+(disabled?' disabled':'')+'>'+label+'</button>'
    const control=(key:Key,html:string)=>'<fieldset data-field="'+key+'"><legend>'+t(key)+'</legend><div>'+html+'</div></fieldset>'
    dock.setAttribute('aria-label',t('trips'))
    dock.innerHTML='<div class="polarRow">'+
      (!id&&!atStop?'<button data-polar="ride">'+icon('star',17)+t('ride')+'</button>':'')+
      '<button data-polar="walk" class="'+(atStop?'atStop':'')+'">'+icon('walk',17)+t(atStop?'here':'walk')+'</button>'+
      '<button data-do="journeys" aria-haspopup="dialog">'+icon('map',17)+t('trips')+'</button>'+
      '<button data-polar="settings" aria-expanded="'+tray+'">'+icon('settings',16)+t('settings')+'</button>'+
      (id?'<button data-do="return">'+icon('reset',16)+t('end')+'</button>':'')+'</div>'+
      (!tray?'':'<div class="polarTray"><header><strong>'+t('settings')+'</strong><button data-polar="hide" aria-label="'+t('hide')+'">'+icon('close',18)+'</button></header>'+
        control('season',button('winter',t('winter'),!summer)+button('summer',t('summer'),summer))+
        (summer?'<p class="seasonNote">'+t('note')+'</p>':control('snow',snowfalls.map(k=>button(k,t(k),k===snow)).join(''))+
          button('sky',icon('moon',16)+t('sky')+' · '+t(aurora?'on':'off'),aurora))+
        '<button data-polar="look">'+icon('eye',16)+t('look')+'</button>'+
        control('ore',sizes.map(n=>button(String(n),String(n),ore?.id===oreId(n),!ore)).join(''))+
        '<p aria-live="polite">'+(ore?t('length')+' <b>'+lengthOf(ore).toLocaleString('en-US',{maximumFractionDigits:1})+' mm</b>':t('spare'))+'</p>'+
        (this.visit.minute===undefined?'':'<button data-polar="time">'+icon('clock',16)+t('time')+'</button>')+'</div>')
    const panel=dock.querySelector<HTMLElement>('.polarTray')
    if(panel)panel.scrollTop=scroll
  }
}
