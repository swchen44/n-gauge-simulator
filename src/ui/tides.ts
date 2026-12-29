import {PI,TAU} from '../core/geometry.ts'
import {type Lang,tr} from '../i18n/index.ts'
import {currentJourney} from '../core/launch.ts'
import type {Interface} from './app.ts'
import {icon} from './marks.ts'
import {tidalState,type Tide} from '../rooms/04/tide.ts'
import {Crossing,rideOf,pilotOffset,type Step} from '../rooms/04/voyage.ts'
import {front,niebuell,westerland} from '../rooms/04/tracks.ts'
import {parkingX} from '../rooms/04/stock.ts'

const words={
  tide:['北海潮汐','North Sea tide'],low:['低潮','Low tide'],high:['滿潮','High tide'],ebb:['退潮','Ebb'],rising:['漲潮','Flood'],
  auto:['隨時間','Auto'],manual:['固定潮位','Fixed tide'],water:['潮位','Water level'],
  hint:['每 12 小時 25 分循環一次。依房間時鐘模擬。','A 12 h 25 min cycle follows the room clock.'],
  view:['看潮溝','Tidal creeks'],car:['開車上火車','Drive aboard'],window:['坐進黃車','Yellow car'],outside:['車外','Outside'],
  load:['駛上運車列車','Boarding'],ready:['準備發車','Departing'],cross:['穿越北海','Crossing the sea'],
  unload:['開下列車','Driving off'],landed:['抵達敘爾特','Welcome to Sylt'],return:['回到我的列車','Return to my trains'],
  end:['結束旅程','End trip'],
  replay:['再搭一次','Ride again'],opening:['海堤通車日','Opening day'],history:['1927 年 6 月 1 日','1 June 1927'],
  start:['從尼比爾出發','From Niebüll'],forward:['看前方','Look ahead'],side:['看海','Look out to sea'],
  early:['開通日的花環與人群取材自歷史照片。蒸汽機車是年代想像。','Garlands and crowds recall an opening-day photograph. The steam locomotive is an interpretation.']
} as const
const svg=(d:string)=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`
const waves=svg('M2 6q2.5 3 5 0t5 0t5 0t5 0M2 12q2.5 3 5 0t5 0t5 0t5 0M2 18q2.5 3 5 0t5 0t5 0t5 0')
const drive=svg('M4 10l2-5h12l2 5 2 2v6H2v-6l2-2h16M6 14h1m10 0h1M4 19v1m16-1v1')
const label=(l:Lang,key:keyof typeof words)=>tr(words[key],l)
const curve=Array.from({length:81},(_,i)=>`${i===0?'M':'L'}${i*3} ${(20+13*Math.cos(TAU*i/80)).toFixed(2)}`).join(' ')
const clock=(m:number)=>Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min'

export class SeaGuide{
  private ui:Interface
  readonly dock=document.createElement('aside')
  private tide:Tide
  private previous=''
  private open=false
  private director=false
  private opening?:'station'|'klanx'
  private step?:Step
  private next=0
  private here?:Crossing
  constructor(ui:Interface,params:URLSearchParams,returning:boolean){
    this.ui=ui
    const {root,rail:r,rig:c}=ui
    this.tide=tidalState(r)
    root.classList.add('sylt')
    const dock=this.dock
    dock.id='tideDock'
    root.append(dock)
    dock.addEventListener('click',event=>{
      event.stopPropagation()
      const action=(event.target as HTMLElement).closest('button')?.dataset.sea
      if(action)this.action(action)
    })
    dock.addEventListener('input',event=>{
      const slider=event.target
      if(slider instanceof HTMLInputElement){
        this.tide.setLevel(+slider.value/100)
        this.redraw(true)
      }
    })
    const freedom=()=>{this.director=false;this.opening=undefined}
    for(const e of ['wheel','pointerdown']){
      c.stage.renderer.domElement.addEventListener(e,freedom,{signal:c.signal})
    }
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&this.open){this.open=false;this.redraw()}
      if(e.code.startsWith('Digit')||['KeyF','KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','Minus','Equal'].includes(e.code))freedom()
    },{signal:c.signal})
    ui.journeyStarted=id=>this.start(id,true)
    const journey=currentJourney(r)
    if(journey==='shuttle'&&!returning)this.start(journey,!params.has('view'))
    else this.here=rideOf(r.trains.get('A'))
    if(returning&&this.here)this.outside()
    if(!returning&&!['view','freeze','clean','ride','album','part','area'].some(k=>params.has(k))){
      if(journey==='opening')this.opening='klanx'
      else if(!journey)this.opening='station'
    }
    this.redraw()
  }
  private start(id:string,direct:boolean){
    const {rail:r}=this.ui,t=r.trains.get('A')
    this.opening=id==='opening'&&direct?'klanx':undefined
    this.director=false;this.here=undefined;this.step=undefined;this.open=false
    if(id==='shuttle'&&t?.stock.id==='SYLT'){
      this.here=rideOf(t)??new Crossing(r,t)
      this.director=direct
    }
    this.redraw()
  }
  private action(a:string){
    const {rig:c,rail:r}=this.ui
    if(a==='toggle')this.open=!this.open
    if(a==='low'||a==='high'||a==='auto')this.tide.seek(a)
    if(a==='view'){this.open=false;this.director=false;c.preset('watt')}
    if(a==='shuttle'||a==='opening'||a==='return'){
      this.ui.journey(a)
      return
    }
    if(a==='window'||a==='forward'||a==='side'){
      this.director=false
      this.inside(a==='forward')
    }
    if(a==='outside'){
      this.director=true
      this.outside()
    }
    this.redraw()
  }
  private inside(front:boolean){
    const {rig:c,rail:r}=this.ui
    r.selected='A'
    c.ride('window',1)
    c.frameSeat({lateral:2.14,turn:front?PI/2-.075:.063,tilt:front?-.014:-.046,zoom:front?1.08:1})
  }
  private outside(){
    const {rig:c,rail:r}=this.ui
    const q=this.here
    if(!q)return
    r.selected='A'
    if(q.phase==='cross'){c.ride('follow',-1);return}
    const load=q.phase==='load'||q.phase==='ready',p=q.pose
    const x=(load?niebuell:westerland)+pilotOffset+p.x-parkingX,z=front+p.z
    c.example({id:'apron',name:[...words[load?'load':'unload']],eye:[x+(load?119:-121),p.y+52,z+113],target:[x,p.y+3,z-3],fov:29,focus:169,aperture:.24},true)
  }
  // Run between the railway tick and the fleet refresh. The seat, loaded
  // car, apron, markers and status strip all refer to this frame's progress.
  update(now:number){
    const {rail:r,rig:c,panel}=this.ui,trip=this.here
    // A static lens would otherwise be left looking at an empty platform
    // for most of a circuit. Give way to any deliberate camera action.
    if(this.opening){
      const t=r.active
      if(panel||c.view!==this.opening||!t||t.route.id!=='A'||!t.auto||t.dir!==1)this.opening=undefined
      else if(!r.paused&&t.v>0&&t.s>(this.opening==='station'?2260:795)){
        this.opening=undefined
        c.ride('follow',-1)
      }
    }
    if(trip){
      trip.tick(r)
      if(!rideOf(trip.train)){this.here=undefined;this.director=false}
      if(panel||r.active!==trip.train||!['apron','load','window','follow'].includes(c.view))this.director=false
      if(this.director){
        if(trip.phase==='load'||trip.phase==='unload'||trip.phase==='landed'&&this.step!=='landed')this.outside()
        if(trip.phase==='cross'&&trip.phase!==this.step)this.inside(false)
      }
      this.step=trip.phase
    }
    if(now<this.next&&now>this.next-144)return
    this.next=now+112
    this.paint()
  }
  private redraw(waterOnly=false){
    if(!waterOnly)this.previous=''
    this.ui.rig.stage.pausedFrame.invalidate()
    this.paint()
  }
  private paint(){
    const {rig:c,lang:l,rail:r}=this.ui,t=(k:keyof typeof words)=>label(l,k)
    const {dock,here:q,tide:a,open}=this
    const historic=r.trains.size===1&&r.active?.stock.id==='DEICH27'
    const journey=currentJourney(r),phase=q?.phase
    const yellow=r.trains.get('A')?.stock.id==='SYLT'
    const inside=c.mode==='window'&&yellow&&r.selected==='A'
    const forward=inside&&Math.cos(c.look)<.63
    const key=[l,open,inside,forward,yellow,phase,journey,historic,this.director].join('-')
    if(this.previous!==key){
      this.previous=key
      dock.classList.toggle('expanded',open)
      dock.classList.toggle('aboard',!!q)
      const button=(k:string,name:string,symbol='',cls='')=>`<button type="button" data-sea="${k}" class="${cls}" title="${name}" aria-label="${name}">${symbol}<span>${name}</span></button>`
      const info=`<section class="tideSheet" ${open?'':'hidden'} aria-label="${t('tide')}">
        <div><strong>${t('tide')}</strong>${button('view',t('view'),icon('map',15))}</div>
        <svg class="tideGraph" viewBox="0 0 240 40" aria-hidden="true">
          <path d="${curve} L240 40 L0 40 Z" fill="#51a6ae2e"/>
          <path d="${curve}" fill="none" stroke="#287481" stroke-width="1.6"/>
          <path d="M120 3v34M1 20h238" stroke="#20656b57" stroke-dasharray="3 3"/>
          <circle cx="1" cy="1" r="3.7" fill="#c95338" stroke="#fff" stroke-width="1.2"/>
        </svg>
        <small class="tideClock"></small>
        <input type="range" min="0" max="100" value="${Math.round(a.level*100)}" aria-label="${t('water')}">
        <div class="tideTabs">${button('low',t('low'))}${button('auto',t('auto'))}${button('high',t('high'))}</div>
        <small>${t('hint')}</small>
      </section>`
      const home=`<button type="button" class="seaBack" data-sea="return" title="${t('return')}" aria-label="${t('return')}">${icon('reset',16)}<span>${t('end')}</span></button>`
      const direction=inside&&!forward?button('forward',t('forward'),drive):button('side',t('side'),waves)
      dock.innerHTML=info+`<div class="seaRow">
        <button type="button" data-sea="toggle" aria-expanded="${open}" aria-label="${t('tide')}">
          ${waves}<span class="tideReading"></span>${icon(open?'fold':'expand',15)}
        </button>
        ${journey?home:button('opening','1927',icon('book',16))}
      </div>`+(q&&phase?
        `<div class="crossName"><b>${t(phase)}</b><output></output></div>
        <div class="crossPath"><i></i></div>
        <div class="seaRow crossRow">${phase==='landed'?button('shuttle',t('replay'),icon('reset',16),'seaGo'):
          inside?button('outside',t('outside'),icon('camera',17),'seaGo'):button('window',t('window'),icon('window',16),'seaGo')}
          ${direction}
        </div>`:
        historic?`<div class="era"><b>${t('history')} · ${t('opening')}</b><p>${t('early')}</p></div>`:
        `<div class="seaRow seaFoot">${button('shuttle',t('car'),drive,'seaGo')}${journey?'':(yellow?(inside?direction:button('side',t('window'),icon('window',17))):'')}</div>`)
    }
    const percent=Math.round(a.level*100)
    const state=a.auto?(a.flood?'rising':'ebb'):percent===0?'low':percent===100?'high':'manual'
    const text=(selector:string,value:string)=>{
      const node=dock.querySelector(selector)!
      if(node.textContent!==value)node.textContent=value
    }
    text('.tideReading',t(state)+' · '+percent+'%')
    if(open){
      const slider=dock.querySelector('input')!
      if(slider.value!==String(percent))slider.value=String(percent)
      const dot=dock.querySelector('circle')!
      dot.setAttribute('cx',String(Math.min(236,Math.max(4,240*a.phase))))
      dot.setAttribute('cy',String(33-26*a.level))
      text('.tideClock',a.auto?'→ '+t(a.flood?'high':'low')+'   '+clock(a.until):t('manual')+'  ·  '+percent+'%')
      for(const key of ['low','auto','high']){
        const on=key==='auto'?a.auto:key===state
        dock.querySelector(`[data-sea=${key}]`)!.setAttribute('aria-pressed',String(on))
      }
    }
    if(q){
      text('output',phase==='load'||phase==='ready'?'Niebüll':phase==='landed'||phase==='unload'?'Westerland':Math.round(q.progress*100)+'%')
      dock.style.setProperty('--journey',q.progress*100+'%')
    }
  }
}
