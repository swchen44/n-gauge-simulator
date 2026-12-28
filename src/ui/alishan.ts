import {clamp,type Bilingual} from '../core/geometry.ts'
import type {CallingPoint} from '../core/types.ts'
import type {Train} from '../core/operation.ts'
import {boardingSide,callsAround,relocate} from '../core/mountain.ts'
import {tr} from '../i18n/index.ts'
import {stations,interpolated,site} from '../rooms/03/tracks.ts'
import type {Walk} from '../rooms/03/walk.ts'
import snapshots from '../rooms/03/stops.generated.json' with {type:'json'}
import {icon} from './marks.ts'
import {Excursion} from './excursion.ts'
import type {Interface} from './app.ts'

const tickets={
  route:['沿線選站','Station guide'],all:['全線 20 站 · 4 次折返','20 stations · 4 reversals'],
  hill:['嘉義到祝山','Chiayi to Zhushan'],stop:['停靠','At'],pass:['途經','Passing'],next:['下一站','Next'],
  speed:['列車行程速度','Train simulation speed'],up:['上山','Uphill'],down:['下山','Downhill'],
  dawn:['下車看日出','Walk to sunrise'],walk:['巨木步道','Giant tree trail'],
  reach:['到此站','Go to station'],leave:['由此出發','Start here'],
  cab:['駕駛室','Driver’s cab'],seat:['坐車窗邊','Sit by a window'],follow:['跟拍','Follow'],
  close:['關閉','Close'],info:['行程說明','About the journey'],
  connection:['實際於阿里山站轉搭祝山線。模型讓同一列車接續上山。','Real passengers change at Alishan. In the model the same train continues up the Zhushan branch.'],
  valley:['平地 · 稻田與果園','Plain · rice and orchards'],
  lower:['山麓 · 麻竹與樟樹','Foothills · bamboo and camphor'],
  middle:['中海拔 · 闊葉林與茶園','Hills · broadleaf forest and tea'],
  fir:['山腰 · 柳杉林','Hillside · Japanese cedars'],
  mist:['雲霧林 · 紅檜','Cloud forest · red cypress'],
  summit:['高山 · 針葉林','High mountains · conifers'],
  change:['換端折返','Changing ends'],branch:['祝山線','Zhushan branch'],
  main:['阿里山本線','Alishan main line'],
  marker:['分道','Switchback'],journey:['連續行駛','Through journey'],
  board:['重新放入列車','Put a train on the track'],
  rise:['祝山日出','Sunrise'],grove:['巨木群','Cypresses'],
  ride:['搭車下山','Ride downhill'],auto:['自動停靠','Scheduled stop'],by:['通過站','Pass-through']
} as const

const zone=(h:number)=>h<200?'valley':h<800?'lower':h<1350?'middle':h<1850?'fir':h<2310?'mist':'summit'
// Keep the name of a short halt visible as both ends of the train pass.
// The guide always opens on the station shown on the service card.
function serviceCard(q:Train){
  const {here,next,stopped}=callsAround(q)
  const passing=[here,next].find(p=>p&&!p.dwell&&Math.abs(p.s-q.s)<=132)
  const arrived=stopped&&!next&&q.dir>0
  const label=stopped?here.fold&&q.hold>0?'change':'stop':passing?'pass':'next'
  return {station:stopped?here:passing??next??here,label,arrived} as const
}
const levels=[1,3,6]
const stops=snapshots as Record<string,string>
const tree=`<svg width="19" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 6 8h-3l6 8H3l6-8H6zM12 18v4"/></svg>`
const measure=(s:number)=>(s-stations[0].s)/(stations.at(-1)!.s-stations[0].s)
const project=(q:CallingPoint)=>[7+354*q.km/77.85,58-q.altitude*.0206]
const line=stations.map(q=>project(q).join(',')).join(' ')
const profile=(q:CallingPoint)=>`<svg aria-hidden="true" class="slope-profile" viewBox="0 0 368 65">
  <path d="M7 58L${line}V59H7Z" fill="#d7e1cf"/><polyline points="${line}" fill="none" stroke="#4b7461" stroke-width="2.2"/>
  ${stations.map(p=>`<circle cx="${project(p)[0]}" cy="${project(p)[1]}" r="${q===p?5:p.fold?3:1.77}" fill="${q===p?'#b3482e':p.fold?'#a36328':'#31564a'}" stroke="#fffdf3" stroke-width=".9"/>`).join('')}
  </svg>`

export class MountainGuide{
  ui:Interface
  speed=1
  outing?:Excursion
  private dock=document.createElement('div')
  private guide=document.createElement('dialog')
  private waiting=false
  private direction=1
  private prior=''
  private selected=stations[0]
  private autoCamera=false
  private updateAt=0
  private t=(key:keyof typeof tickets)=>tr(tickets[key],this.ui.lang)
  constructor(ui:Interface,params:URLSearchParams,returning=false){
    this.ui=ui
    const {rig:c,rail:r}=ui,{dock,guide}=this
    dock.id='hillDock'
    ui.root.append(dock)
    guide.id='stations'
    guide.setAttribute('aria-labelledby','stopsTitle')
    document.body.appendChild(guide)
    this.speed=levels.find(n=>n===Number(params.get('pace')))??1
    const first=!params.has('view')&&!params.has('part')&&!params.has('guide')&&!params.has('area')&&!params.has('settings')&&!params.has('ride')&&!params.has('journey')
    this.autoCamera=first&&!params.has('freeze')&&!params.has('clean')
    if(returning&&r.active&&r.active.s>485)c.ride('follow',-r.active.dir)
    c.signal.addEventListener('abort',()=>{
      if(guide.open)r.paused=this.waiting
      guide.remove()
    },{once:true})
    c.stage.renderer.domElement.addEventListener('pointerdown',()=>this.autoCamera=false,{signal:c.signal})
    c.stage.renderer.domElement.addEventListener('wheel',()=>this.autoCamera=false,{signal:c.signal})
    dock.addEventListener('click',e=>{
      e.stopPropagation()
      const action=(e.target as Element).closest('button')?.dataset.hill
      if(action==='choose')this.open()
      if(action==='pace'){
        this.speed=levels[(levels.indexOf(this.speed)+1)%levels.length]
        this.updateAt=0;this.update(0)
      }
      if(action==='sunrise'||action==='grove')this.startWalk(action)
      if(action==='down')this.board(site('zhushan'),'follow',-1)
    })
    guide.addEventListener('click',e=>{
      const button=(e.target as Element).closest('button')?.dataset
      if(!button){
        if(e.target===guide)this.close()
        return
      }
      if(button.stop){this.selected=site(button.stop);this.detail();return}
      if(button.leg){this.direction=Number(button.leg);this.detail();return}
      if(button.walk){this.close();this.startWalk(button.walk as Walk);return}
      if(button.ride){
        const dir=this.selected===stations[0]?1:this.selected===stations.at(-1)?-1:this.direction
        this.close()
        this.board(this.selected,button.ride as 'follow'|'window'|'cab',dir)
        return
      }
      if(button.hill==='close')this.close()
    })
    guide.addEventListener('cancel',e=>{e.preventDefault();this.close()})
    ui.journeyStarted=id=>{
      this.autoCamera=false
      if(id==='sunrise')this.startWalk('sunrise')
    }
    if(!ui.hidden){
      if(params.get('walk')==='grove')this.startWalk('grove')
      else if(params.get('walk')==='sunrise'||params.get('journey')==='sunrise'&&!params.has('view'))this.startWalk('sunrise')
    }
  }
  private position(q:CallingPoint,dir:number,park=false){
    const {rail:r}=this.ui
    if(!r.active)r.place('A',r.layout.stock[0].id)
    const t=r.active!
    relocate(t,q,dir,park);r.updateCrossings(0,t)
    this.autoCamera=false
    this.ui.rig.stage.pausedFrame.invalidate()
    this.ui.syncTrains()
  }
  private board(q:CallingPoint,view:'follow'|'cab'|'window',dir:number){
    const {rig:c,rail:r}=this.ui
    this.ui.open('')
    this.position(q,dir)
    r.paused=false
    c.followAngle=.757;c.followHeight=.416
    const side=boardingSide(q,dir,view==='window')
    c.ride(view,side,view==='cab')
    c.stage.renderer.domElement.focus({preventScroll:true})
    this.updateAt=0
  }
  startWalk(kind:Walk){
    if(this.outing)return
    const {ui}=this,{rig:c,rail:r}=ui
    const sky=kind==='sunrise',q=site(sky?'zhushan':'shenmu')
    const dir=sky?1:r.active?.dir??1
    ui.open('')
    this.position(q,dir,true)
    c.preset(q.id,true)
    this.outing=new Excursion(kind,c,ui.lang,ui.sound,travel=>{
      this.outing=undefined
      ui.root.classList.remove('off-train')
      if(travel)this.board(q,'follow',sky?-1:1)
      else{
        if(!sky)this.position(q,dir)
        c.preset(q.id,true)
      }
      this.updateAt=0
    })
    ui.root.classList.add('off-train')
  }
  private open(){
    const {rail:r,lang,rig:c}=this.ui,{guide,t}=this
    this.autoCamera=false
    const trn=r.active
    this.selected=trn?serviceCard(trn).station:stations[0]
    this.direction=trn?.dir??1
    this.waiting=r.paused
    r.paused=true;c.cancelMotion()
    guide.innerHTML=`<header><div><h2 id="stopsTitle">${t('route')}</h2><small>${t('all')}</small></div>
        <button data-hill="close" aria-label="${t('close')}">${icon('close',24)}</button></header>
      <section><div class="call-list">${stations.map((q,i)=>`<button data-stop="${q.id}" class="${q.fold?'fold ':''}${q.dwell?'call':'request'}">
        <i></i><span>${tr(q.title,lang)}</span><small>${q.altitude} m</small></button>`).join('')}</div>
      <article></article></section>`
    this.detail()
    guide.showModal()
    guide.querySelector<HTMLElement>('[aria-current=true]')!.scrollIntoView({block:'center'})
  }
  private close(){
    if(!this.guide.open)return
    this.guide.close()
    this.ui.rail.paused=this.waiting
  }
  private detail(){
    const {guide,t,selected:q,direction:dir}=this,l=this.ui.lang
    for(const b of guide.querySelectorAll<HTMLElement>('[data-stop]'))b.setAttribute('aria-current',String(b.dataset.stop===q.id))
    const terminus=q===stations.at(-1),end=terminus||q===stations[0],up=terminus?-1:end?1:dir
    const branch=q.km>71.6
    const extra=terminus?`<button data-walk="sunrise">${icon('dawn')}${t('dawn')}</button>`:
      q.id==='shenmu'?`<button data-walk="grove">${tree}${t('walk')}</button>`:''
    const button=(leg:number)=>`<button data-leg="${leg}" aria-pressed="${leg===up}">${t(leg===1?'up':'down')}</button>`
    const photo=stops[q.id]
    guide.querySelector('article')!.innerHTML=`
      <div class="stop-photo">${photo?`<img alt="" src="${photo}">`:''}<div>
        <small>${t(branch?'branch':'main')} · ${q.km.toFixed(2)} km</small>
        <h3>${tr(q.title,l)} <em>${q.altitude} m</em></h3></div>${extra}</div>
      <div class="station-page">
        <div class="elevation">${profile(q)}
        <span>${t(zone(q.altitude))}</span><b>${t(q.fold?'marker':q.dwell?'auto':'by')}</b></div>
        <p>${tr(q.story,l)}</p><small>${t('connection')}</small>
      </div>
      <div class="board-route">
      <div class="train-leg"><b>${terminus?t('ride'):t('leave')}</b>${end?'':button(1)+button(-1)}</div>
      <div class="visit-at"><button data-ride="follow">${icon('follow')}${t('follow')}</button><button data-ride="cab">${icon('cab')}${t('cab')}</button><button data-ride="window">${icon('window')}${t('seat')}</button></div></div>`
  }
  update(now:number){
    const {ui,dock,t}=this,{rail:r,rig:c,lang}=ui,q=r.active
    if(this.outing)return
    if(ui.panel||ui.hidden){
      dock.hidden=true
      if(ui.panel)this.autoCamera=false
      return
    }
    if(!q){
      dock.hidden=false
      const stamp='empty'+lang
      if(this.prior!==stamp){
        this.prior=stamp
        dock.classList.remove('terminus')
        dock.innerHTML=`<div class="hill-top"><button data-hill="choose" aria-haspopup="dialog"><span>${icon('map',17)} ${t('route')}</span><strong>${t('board')}</strong></button></div>`
      }
      return
    }
    if(this.prior.startsWith('empty'))this.updateAt=0
    if(this.autoCamera&&c.view!=='station')this.autoCamera=false
    if(this.autoCamera&&q.s>382&&q.v>0){
      this.autoCamera=false
      c.ride('follow',-q.dir)
    }
    if(this.updateAt>now&&!dock.hidden&&lang===Number(dock.dataset.locale))return
    this.updateAt=now+92
    dock.hidden=false
    dock.dataset.locale=String(lang)
    const {station,label,arrived}=serviceCard(q)
    const h=Math.round(interpolated(q.s).altitude),band=zone(h)
    const stamp=[lang,this.speed,station.id,label,arrived,q.dir,band].join('/')
    if(this.prior!==stamp){
      this.prior=stamp
      dock.classList.toggle('terminus',arrived)
      dock.innerHTML=`<div class="hill-top"><button data-hill="choose" aria-haspopup="dialog" title="${t('route')}">
        <span>${icon('map',17)} ${t('route')}</span><strong><small>${t(label)}</small> ${tr(station.title,lang)}</strong><em></em>
        </button><button data-hill="pace" title="${t('speed')}" aria-label="${t('speed')} ×${this.speed}">${this.speed}×</button></div>
        <div class="hill-forest">${tree}<span>${t(band)}</span></div>
        <div class="rail-strip"><i></i></div>
        <div class="hill-links">${arrived?`<button data-hill="down" title="${t('ride')}">${icon('cab',19)}${t('ride')}</button>`:`<button data-hill="grove" title="${t('walk')}">${tree}${t('walk')}</button>`}
        <button data-hill="sunrise" title="${t(arrived?'dawn':'rise')}">${icon('dawn',19)}${t(arrived?'dawn':'rise')}</button></div>`
    }
    const meter=dock.querySelector('em')!
    if(meter.textContent!==h+' m')meter.textContent=h+' m'
    dock.style.setProperty('--journey',(clamp(measure(q.s))*100).toFixed(3)+'%')
  }
}
