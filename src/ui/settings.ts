import { codeOf,optional,tr } from '../i18n/index.ts'
import type { CameraRig } from '../render/camera.ts'
import type { RoomSound } from '../core/sound.ts'
import type { Lang } from '../core/bill.ts'
import type { PerformancePlan } from '../core/quality.ts'
import { rates,defaultRate,phases,qualities,minutes,timeText,type Studio,type Cap,type Phase,type Quality,type Speed,type Lamp } from '../core/studio.ts'
import { icon,type Icon } from './marks.ts'
import { messages,esc,type Key } from './text.ts'

const tabs=[['clock','clock'],['display','display'],['depth','aperture']] as const
const clockInputs={sunrise:'dawn',daytime:'noon',sunset:'set',twilight:'dusk',midnight:'nightAt'} as const
const phaseIcons:Record<Phase,Icon>={sunrise:'dawn',daytime:'sun',sunset:'sunset',twilight:'twilight',midnight:'moon'}
const lensSteps=[['focusOff',0],['focusSoft',50],['focusNormal',100],['focusStrong',180]] as const
const moving=['follow','cab','window'] as const
const hours=(value:number)=>timeText(value)
const distanceMark=(mm:number)=>Math.round(Math.log10(mm)*250)
const fmtDistance=(mm:number)=>(mm<100?mm.toFixed(1):Math.round(mm))+' mm'

export class SettingsPanel {
  tab:'clock'|'display'|'depth'='clock'
  rig:CameraRig
  plan:PerformancePlan
  sound:RoomSound
  lang:Lang=0
  metering=false
  scope:'allViews'|'focusHere'='focusHere'
  private configure:()=>void
  private el?:HTMLElement
  private focusMark:HTMLElement
  private next=0
  private timer=0
  private lastLens=''
  constructor(rig:CameraRig,plan:PerformancePlan,sound:RoomSound,configure:()=>void,mark:HTMLElement){
    this.rig=rig;this.plan=plan;this.sound=sound;this.configure=configure
    this.focusMark=mark
    mark.hidden=true
    rig.meter=(x,y)=>{
      if(!this.metering||!this.el?.isConnected||this.el.closest('[hidden]'))return false
      const distance=rig.stage.depthAt(x,y)
      const good=distance>=1&&distance<10000
      if(good){
        const strength=this.state.depth(rig.lensName).strength||100
        this.state.scenes[rig.lensName]={strength,focus:distance}
        this.metering=false;this.commit();this.refresh()
      }
      mark.hidden=false
      mark.style.left=x+'px';mark.style.top=y+'px'
      const note=document.createElement('span')
      note.textContent=good?this.t('meterHint')+fmtDistance(distance):this.t('noFocus')
      mark.replaceChildren(note)
      const edge=this.el.getBoundingClientRect().left
      const half=note.offsetWidth*.5+9
      note.style.left=Math.max(half,Math.min(edge-half,x))-x+'px'
      note.style.top=(y>innerHeight-note.offsetHeight-48?-note.offsetHeight-24:23)+'px'
      window.clearTimeout(this.timer)
      this.timer=window.setTimeout(()=>mark.hidden=true,1700)
      return true
    }
  }
  close(){
    this.metering=false
    this.focusMark.hidden=true
  }
  get state():Studio{return this.rig.studio}
  t=(key:Key)=>tr(messages[key],this.lang)
  private lensLabel(id:string){
    if(id==='parts-top')return this.t('placeView')
    if(id==='inspect')return this.t('zoomHere')
    return optional(this.rig.rail.layout.shots.find(s=>s.id===id)?.name,this.lang)??
      (moving.some(m=>m===id)?this.t(id as Key):this.t('orbit'))
  }
  private canVisit(key:string){
    return !!this.rig.rail.layout.shots.find(s=>s.id===key)||
      moving.some(k=>k===key)&&!!this.rig.rail.active
  }
  private switchView(key:string){
    this.close()
    if(moving.some(x=>x===key)){
      if(this.rig.rail.active&&this.rig.mode!==key)this.rig.ride(key as typeof moving[number])
    }else if(this.canVisit(key))this.rig.preset(key)
    this.refresh(true)
  }
  private savedViews(){
    const el=this.el?.querySelector<HTMLElement>('[data-saved-lenses]')
    if(!el)return
    const here=this.rig.lensName,s=this.state,t=this.t
    const names=Object.keys(s.scenes).filter(k=>this.canVisit(k)||['parts-top','inspect','orbit','window','cab','follow'].includes(k))
    const options=this.el!.querySelectorAll<HTMLOptionElement>('#lensView option[value]')
    for(const option of options){
      const label=this.lensLabel(option.value)+(s.scenes[option.value]?' •':'')
      if(label!==option.textContent)option.textContent=label
    }
    const note=this.el!.querySelector<HTMLElement>('[data-local-note]')
    if(note)note.hidden=this.scope==='focusHere'||!s.scenes[here]
    el.hidden=!names.length
    const html=`<b>${t('lensList')} · ${names.length}</b>`+names.map(k=>{
      const name=esc(this.lensLabel(k)),d=s.scenes[k]
      const value=d.strength+'%  ·  '+(d.focus===undefined?t('focusAssist'):fmtDistance(d.focus))
      const reset=t('restoreDepth')+' · '+name
      return `<div><button data-lens="${k}" aria-pressed="${k===here}" ${this.canVisit(k)?'':'disabled'}>
        <span>${name}</span><small>${value}</small></button>
        <button data-reset-lens="${k}" title="${reset}" aria-label="${reset}">${icon('reset',16)}</button></div>`
    }).join('')
    if(el.dataset.content!==html){el.innerHTML=html;el.dataset.content=html}
  }
  private commit(instant=false){
    this.sound.volume=this.state.volume/100
    this.rig.illuminate(instant)
    this.state.save()
    this.update(true)
  }
  shortcut(day:boolean){
    this.state.minute=this.state.at(day?'daytime':'midnight')
    this.commit()
    if(this.el?.isConnected)this.update(true)
  }
  private slider(name:string,title:Key,min:number,max:number,value:number,suffix:string,step=1){
    const label=this.t(title)
    return `<div class="tune"><label for="control-${name}">${label}</label>
      <output for="control-${name}" data-value="${name}">${value}${suffix}</output>
      <input type="range" id="control-${name}" data-tune="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></div>`
  }
  private clock(){
    const t=this.t,s=this.state
    return `<section class="skyStrip">
      <div class="timeRow"><span>${icon('clock',17)} ${t('roomClock')}</span>
        <input id="roomTime" aria-label="${t('roomClock')}" data-tune="time" lang="en-GB" type="time" step="60" value="${hours(s.minute)}"></div>
      <div class="sunDial">
        <div class="dayline"><i></i></div>
        <input aria-label="${t('roomClock')}" id="timeSlider" data-tune="minute" type="range" min="0" max="1439" step="1" value="${Math.floor(s.minute)}">
        <div><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
      </div></section>
      <div class="dayPhases">${phases.map(k=>`<button data-phase="${k}">${icon(phaseIcons[k],19)}<span>${t(k)}</span><small>${hours(s.at(k))}</small></button>`).join('')}</div>
      <div class="settingStrip runMode">
      <button data-flow="0">${icon('pinOne',16)} ${t('fixedTime')}</button>
      <button data-flow="1">${icon('run',15)} ${t('flowTime')}</button></div>
      <div class="settingStrip rates" role="group" aria-label="${t('flowRate')}">${rates.map(v=>`<button data-speed="${v}">${v}×</button>`).join('')}</div>
      <p class="assist" data-rate-note></p>
      <div class="settingBlock">
        ${this.slider('brightness','roomFill',0,150,s.brightness,'%')}
        ${this.slider('ceiling','ceilingLamp',0,100,s.ceiling,'%')}
        ${this.slider('warmth','tone',-100,100,s.warmth,'')}
        <b>${t('miniature')}</b>
        <div class="settingStrip bulbs">${(['autoLamp','onLamp','offLamp'] as const).map(m=>`<button data-lamp="${m}">${t(m)}</button>`).join('')}</div>
      </div>
      <details class="schedule"><summary>${t('schedule')}</summary>
        <div>${phases.map(k=>`<label>${t(k)}
          <input type="time" step="60" data-tune="${clockInputs[k]}" min="${hours(s.limits(k)[0])}" max="${hours(s.limits(k)[1])}" value="${hours(s.at(k))}"></label>`).join('')}</div>
        <p class="assist">${t('scheduleNote')}</p>
      </details>
      <div class="volume">${this.slider('volume','generalSound',0,100,s.volume,'%')}
      <button data-room="sound"></button></div>
      <button class="resetTune" data-room="day">${icon('reset',16)} ${t('restoreLight')}</button>`
  }
  private display(){
    const t=this.t
    return `<section class="liveStats">
      <div>${t('currentProfile')}<b data-live="profile"></b></div><div>${t('pictureSize')}<b data-live="size"></b></div>
      <div>${t('realFps')}<b data-live="fps"></b></div></section>
      <div class="qualities">${qualities.map(q=>`<button data-quality="${q}">
        <i></i><span><b>${t(q)}</b><small>${t((q+'Info') as Key)}</small></span></button>`).join('')}</div>
      <div class="settingBlock"><b>${t('fpsCap')}</b>
      <div class="settingStrip caps">${[0,24,30,60].map(v=>`<button data-cap="${v}">${v?v+' fps':t('presetCap')}</button>`).join('')}</div>
      <p class="assist">${t('frameHint')}</p></div>
      <div class="settingBlock"><a class="flatGuide" target="_blank" rel="noopener" href="?guide&amp;room=${this.rig.rail.layout.id}&amp;lang=${codeOf(this.lang)}">${icon('parts',16)} ${t('paper')} ${icon('link',14)}</a>
      <p class="assist">${t('fixedGuide')}</p></div>`
  }
  private depth(){
    const t=this.t,r=this.rig,s=this.state,here=this.scope==='focusHere'
    const depth=s.depth(r.lensName),manual=depth.focus!==undefined
    const focus=depth.focus??r.stage.focus
    const name=this.lensLabel(r.lensName)
    const views=r.rail.layout.shots.map(q=>q.id).concat(moving)
    const options=views.map(key=>`<option value="${key}" ${r.lensName===key?'selected':''} ${this.canVisit(key)?'':'disabled'}>${esc(this.lensLabel(key))}${s.scenes[key]?' •':''}</option>`)
    if(!views.includes(r.lensName))options.unshift(`<option selected disabled>${esc(name)}</option>`)
    return `<label class="lensView">${icon('camera',18)}<span>${t('currentLens')}</span>
      <select id="lensView" data-tune="view" aria-label="${t('switchLens')}">${options.join('')}</select></label>
      <div class="settingStrip scope"><button data-scope="focusHere" aria-pressed="${here}">${t('focusHere')}</button>
      <button data-scope="allViews" aria-pressed="${!here}">${t('allViews')}</button></div>
      <div class="settingBlock optics">${this.slider('strength','focusStrength',0,240,here?depth.strength:s.blur,'%',5)}
      <div class="settingStrip lensLevels">${lensSteps.map(([key,n])=>`<button data-strength="${n}">${t(key)}</button>`).join('')}</div>
      <p class="assist">${t(here?'localHint':'defaultHint')}</p>
      <p class="assist status" data-local-note hidden>${t('localPriority')}</p></div>
      ${here?`<div class="settingBlock focal">
        ${this.slider('focus','focusDistance',0,1000,distanceMark(focus),'')}
        <div class="settingStrip"><button data-room="autoFocus" aria-pressed="${!manual&&!this.metering}">${t('focusAssist')}</button>
        <button data-room="meter" aria-pressed="${this.metering}">${icon('locate',16)} ${t(this.metering?'focusCancel':'focusTap')}</button></div>
        <p class="assist status" data-depth-state></p></div>`:''}
        <button class="resetTune" data-room="resetLens">${icon('reset',16)}${t(here?'restoreDepth':'focusNormal')}</button>
        <div class="settingBlock savedLenses" data-saved-lenses hidden></div>`
  }
  paint(el:HTMLElement,l:Lang){
    this.el=el;this.lang=l;this.lastLens=this.rig.lensName
    el.innerHTML=`<div class="settingsTabs">${tabs.map(([k,glyph])=>
      `<button data-room-tab="${k}" aria-pressed="${this.tab===k}">${icon(glyph,17)}${this.t(k)}</button>`).join('')}</div>
      <div class="settingsBody">${this[this.tab]()}<p class="storageNote" hidden>${this.t('saveFail')}</p></div>`
    el.oninput=e=>this.input(e.target as HTMLInputElement)
    el.onchange=e=>this.input(e.target as HTMLInputElement,true)
    this.update(true)
  }
  private refresh(reset=false){
    if(!this.el?.isConnected)return
    const pos=reset?0:this.el.querySelector('.settingsBody')?.scrollTop??0
    this.paint(this.el,this.lang)
    this.el.querySelector('.settingsBody')!.scrollTop=pos
  }
  private input(el:HTMLInputElement,change=false){
    const s=this.state,v=el.valueAsNumber,id=el.dataset.tune
    if(!id)return
    if(id==='view'){
      if(!change)return
      this.switchView(el.value)
      return
    }
    const phase=phases.find(k=>clockInputs[k]===id)
    if(id==='time'||phase){
      if(!change&&(phase||el.value===''))return
      const m=minutes(el.value)
      if(m!==undefined){
        if(phase)s.schedule(phase,m)
        else s.minute=m
      }
      if(change)el.value=hours(phase?s.at(phase):s.minute)
    }
    else if(!Number.isFinite(v))return
    if(id==='brightness'||id==='ceiling'||id==='warmth'||id==='minute'||id==='volume')s[id]=v
    if(id==='strength')this.strength(v)
    if(id==='focus'){
      const key=this.rig.lensName
      s.scenes[key]={strength:s.depth(key).strength||100,focus:10**(v/250)}
      this.metering=false
    }
    this.commit(id==='minute'||id==='time'||id==='brightness'||id==='ceiling'||id==='warmth')
  }
  private strength(v:number){
    const s=this.state,key=this.rig.lensName
    if(this.scope==='allViews')s.blur=v
    else s.scenes[key]={...s.depth(key),strength:v}
  }
  act(d:DOMStringMap){
    const s=this.state,key=this.rig.lensName
    let refresh=false
    if(d.roomTab){
      this.close();this.tab=d.roomTab as SettingsPanel['tab']
      this.refresh(true);return
    }
    if(d.lens){
      this.scope='focusHere'
      this.switchView(d.lens)
      return
    }
    if(d.resetLens){
      if(key===d.resetLens)this.close()
      delete s.scenes[d.resetLens];refresh=true
    }
    else if(d.phase)s.minute=s.at(d.phase as Phase)
    else if(d.speed){s.speed=Number(d.speed) as Speed;s.flow=true}
    else if(d.flow!==undefined)s.flow=d.flow==='1'
    else if(d.lamp)s.lights=d.lamp as Lamp
    else if(d.quality){
      s.quality=d.quality as Quality
      this.plan.select(s.quality);this.configure()
    }
    else if(d.cap!==undefined){
      this.plan.cap=s.cap=Number(d.cap) as Cap
      this.plan.reset()
    }
    else if(d.scope){this.close();this.scope=d.scope as SettingsPanel['scope'];this.refresh();return}
    else if(d.strength!==undefined)this.strength(Number(d.strength))
    else if(d.room){
      switch(d.room){
        case 'day':
          Object.assign(s,{minute:720,dawn:330,noon:720,set:1080,duskDelay:45,nightAt:1260,flow:true,speed:defaultRate,brightness:100,ceiling:0,warmth:0,lights:'autoLamp'})
          refresh=true;break
        case 'autoFocus':
          this.close();s.scenes[key]={strength:s.depth(key).strength};refresh=true;break
        case 'meter':
          this.metering=!this.metering;this.refresh();return
        case 'resetLens':
          this.close()
          if(this.scope==='focusHere')delete s.scenes[key]
          else s.blur=100
          refresh=true;break
        default:return
      }
    }else return
    this.commit()
    if(refresh)this.refresh()
  }
  update(force=false){
    const el=this.el
    if(!el?.isConnected)return
    if(!force&&performance.now()<this.next)return
    this.next=performance.now()+145
    const s=this.state,r=this.rig,t=this.t
    const text=(selector:string,value:string)=>{
      const e=el.querySelector(selector)
      if(e&&e.textContent!==value)e.textContent=value
    }
    const press=(name:string,value:string|number)=>{
      for(const b of el.querySelectorAll<HTMLElement>('[data-'+name+']')){
        const on=String(b.getAttribute('data-'+name)===String(value))
        if(on!==b.getAttribute('aria-pressed'))b.setAttribute('aria-pressed',on)
      }
    }
    const input=(name:string,value:number,display:string)=>{
      const e=el.querySelector<HTMLInputElement>('[data-tune="'+name+'"]')
      if(!e)return
      if(e.value!==String(value))e.value=String(value)
      e.style.setProperty('--fill',100*(Number(e.value)-Number(e.min))/(Number(e.max)-Number(e.min))+'%')
      if(e.getAttribute('aria-valuetext')!==display)e.setAttribute('aria-valuetext',display)
      text('[data-value="'+name+'"]',display)
    }
    const note=el.querySelector<HTMLElement>('.storageNote')!
    note.hidden=s.saved
    if(this.tab==='clock'){
      const minute=Math.floor(s.minute+1e-7)%1440
      const time=el.querySelector<HTMLInputElement>('#roomTime')!
      if(time!==document.activeElement&&time.value!==hours(minute))time.value=hours(minute)
      const dial=el.querySelector<HTMLElement>('.sunDial')!
      dial.style.setProperty('--dawn',s.dawn/14.4+'%')
      dial.style.setProperty('--sunset',s.set/14.4+'%')
      input('minute',minute,hours(minute))
      const active=phases.find(k=>s.at(k)===minute)
      press('phase',active??'');press('lamp',s.lights);press('flow',Number(s.flow));press('speed',s.flow?s.speed:'')
      for(const k of phases){
        const at=hours(s.at(k))
        text('[data-phase="'+k+'"] small',at)
        const field=el.querySelector<HTMLInputElement>('[data-tune="'+clockInputs[k]+'"]')!
        const [lo,hi]=s.limits(k).map(hours)
        if(field.min!==lo)field.min=lo
        if(field.max!==hi)field.max=hi
        if(field!==document.activeElement&&field.value!==at)field.value=at
      }
      text('[data-rate-note]',!s.flow?t('trainFixed'):r.rail.paused?t('clockPaused'):
        s.speed===1?t('oneReal'):t('tickBefore')+s.speed+t('tickAfter'))
      input('brightness',s.brightness,s.brightness+'%')
      input('ceiling',s.ceiling,s.ceiling+'%')
      input('volume',s.volume,s.volume+'%')
      input('warmth',s.warmth,!s.warmth?t('natural'):t(s.warmth<0?'blueLight':'goldLight')+' '+Math.abs(s.warmth))
      const sound=el.querySelector<HTMLElement>('[data-room="sound"]')!
      const on=this.sound.enabled
      if(sound.getAttribute('aria-pressed')!==String(on)){
        sound.innerHTML=icon(on?'audio':'mute',18)
        sound.setAttribute('aria-pressed',String(on));sound.setAttribute('aria-label',t(on?'audio':'mute'))
      }
    }else if(this.tab==='display'){
      const {renderTarget:rt}=r.stage
      press('quality',s.quality);press('cap',s.cap)
      text('[data-live=profile]',t(this.plan.profile))
      text('[data-live=size]',rt.width+' × '+rt.height)
      const rate=this.plan.fps
      text('[data-live=fps]',r.stage.pausedFrame.held?t('frameHeld'):rate?rate.toFixed(1)+' fps':t('sampleWaiting'))
    }else{
      if(r.lensName!==this.lastLens){this.close();this.refresh();return}
      if(force)this.savedViews()
      const local=this.scope==='focusHere',d=s.depth(r.lensName),strength=local?d.strength:s.blur
      const mm=d.focus??r.stage.focus
      input('strength',strength,strength+'%')
      input('focus',distanceMark(mm),fmtDistance(mm))
      press('strength',strength)
      el.querySelector('[data-room=autoFocus]')?.setAttribute('aria-pressed',String(d.focus===undefined&&!this.metering))
      text('[data-depth-state]',this.metering?t('focusTip'):
        this.lensLabel(r.lensName)+' · '+t(s.scenes[r.lensName]?'usingLocal':'usingDefault'))
    }
  }
}
