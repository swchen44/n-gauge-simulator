import { tr,optional } from '../i18n/index.ts'
import { clamp } from '../core/geometry.ts'
import type { Bill,Lang } from '../core/bill.ts'
import { lengthOf,canBoard,chooseCoach,type Result,type Railway,type Train } from '../core/operation.ts'
import type { PerformancePlan } from '../core/quality.ts'
import { timeText } from '../core/studio.ts'
import { SettingsPanel } from './settings.ts'
import type { RoomSound } from '../core/sound.ts'
import type { CameraRig,MovingView } from '../render/camera.ts'
import type { Item } from '../render/workshop.ts'
import { Postcard } from './postcard.ts'
import { WalkPad } from './walking.ts'
import { languagePicker,bindLanguage } from './languages.ts'
import { labelRoom,roomPicker,switchLabel } from './rooms.ts'
import { tripPicker,tripButton } from './journeys.ts'
import { startJourney,returnFromJourney } from '../core/launch.ts'
import { PartsPanel } from './parts.ts'
import { templates } from './templates.ts'
import { tileAt } from '../rooms/02/template.ts'
import { ControlDesk,dirKey } from './controls.ts'
import { icon,crest } from './marks.ts'
import { messages,failures,preference,setPreference,type Key } from './text.ts'
import { DragView } from './plan.ts'
import { Album,coachName,trainLength,type Photographs } from './album.ts'

type Drawer='camera'|'map'|'collection'|'parts'|'help'|'settings'|''
type Session={id:number,x:number,y:number,entry:number,element:HTMLElement,view?:DragView}
const moving:MovingView[]=['follow','cab','window']
export class Interface {
  root:HTMLElement
  drawer:HTMLElement
  toolbar:HTMLElement
  rail:Railway
  rig:CameraRig
  sound:RoomSound
  parts:PartsPanel
  settings:SettingsPanel
  postcard=new Postcard()
  desk:ControlDesk
  album:Album
  seatBar:HTMLElement
  private walk:WalkPad
  private hillViews?:HTMLElement
  private restoreDesk=false
  private originalView?:()=>void
  viewer:HTMLDialogElement
  private hornPointer?:number
  panel:Drawer=''
  changeRoom?:(id:string)=>void
  journeyStarted?:(id:string)=>void
  syncTrains(){this.sync();this.draw()}
  lang=preference()
  hidden=false
  private toast:HTMLElement
  private message?:()=>string
  private until=0
  private ticker=0
  private dragging?:Session
  private suppress=false
  private active?:Train
  private previous=''
  private sync:()=>void
  constructor(container:HTMLElement,camera:CameraRig,sound:RoomSound,bill:Bill,photographs:Photographs,sync:()=>void,clean:boolean,plan:PerformancePlan,configure:()=>void) {
    this.root=container;this.rig=camera;this.rail=camera.rail;this.sound=sound;this.sync=sync
    const add=(id:string,tag='div')=>{
      const el=document.createElement(tag);el.id=id;container.appendChild(el);return el
    }
    this.toolbar=add('toolbar','nav')
    bindLanguage(this.toolbar,l=>this.language(l))
    this.parts=new PartsPanel(bill,camera,add('atlasLayer'))
    this.settings=new SettingsPanel(camera,plan,sound,configure,add('focusMark'))
    this.desk=new ControlDesk(add('controller','section'),this.rail)
    if(['03','04','05','06','07','08'].includes(this.rail.layout.id)){
      this.hillViews=add('hillViews','nav')
      this.hillViews.className='navGroup'
    }
    this.album=new Album(this.rail,photographs)
    this.seatBar=add('seatBar','section')
    this.walk=new WalkPad(this.seatBar,camera)
    this.viewer=add('viewer','dialog') as HTMLDialogElement
    this.viewer.addEventListener('click',()=>this.viewer.close())
    this.seatBar.addEventListener('change',e=>{
      if(e.target instanceof HTMLSelectElement)this.switchSeat(Number(e.target.value))
    })
    this.desk.folded=innerHeight<=550
    this.drawer=add('drawer','aside')
    this.toast=add('message','output')
    this.toast.hidden=true;this.toast.setAttribute('aria-live','polite')
    add('phantom','canvas').hidden=true
    add('dropNote').hidden=true
    container.addEventListener('click',e=>this.click(e))
    container.addEventListener('pointerdown',e=>this.down(e))
    container.addEventListener('pointermove',e=>this.drag(e))
    container.addEventListener('pointerup',e=>{
      if(this.hornPointer===e.pointerId)this.endHorn()
      this.drop(e)
    })
    container.addEventListener('pointercancel',()=>{this.endHorn();this.cancel()})
    const {signal}=camera
    signal.addEventListener('abort',()=>this.postcard.dialog.remove(),{once:true})
    window.addEventListener('keyup',e=>{if(e.code==='KeyJ')this.endHorn()},{signal})
    window.addEventListener('keydown',e=>this.keydown(e),{signal})
    let compact=innerHeight<=550
    window.addEventListener('resize',()=>{
      if(this.sound.blocked){this.cancel();this.endHorn();this.walk.release();this.rig.cancelMotion();return}
      const next=innerHeight<=550
      if(next&&!compact&&!this.desk.folded){this.desk.folded=true;this.desk.paint(this.lang)}
      compact=next
      this.parts.locator.resize();this.parts.update(true);this.ticker=0
    },{signal})
    window.addEventListener('blur',()=>{this.endHorn();this.cancel()},{signal})
    camera.change=()=>{
      this.seats()
      this.mountainViews()
      this.previous=''
      if(this.panel==='camera')this.renderPanel()
    }
    camera.click=part=>{
      if(this.hidden){this.hide(false);return}
      if(!part){this.open('');return}
      if(part.exhibit!==undefined){this.open('collection',part.exhibit);return}
      this.identify(part)
    }
    this.language(this.lang)
    this.hide(clean)
  }
  t=(key:Key)=>{
    if(this.rail.layout.id!=='01'){
      const forest=this.rail.layout.id==='03',coast=this.rail.layout.id==='04'
      if(this.rail.layout.id==='08'){
        if(key==='album')return tr(messages.thaiAlbum,this.lang)
        if(key==='guideMapText')return tr(messages.thaiMap,this.lang)
        if(key==='guideMap')return tr(messages.thaiRoute,this.lang)
        if(key==='guideSigns')return tr(messages.mesaSigns,this.lang)
      }
      if(this.rail.layout.id==='07'){
        if(key==='album')return tr(messages.ofotenAlbum,this.lang)
        if(key==='guideMapText')return tr(messages.ofotenMap,this.lang)
        if(key==='guideMap')return tr(messages.ofotenRoute,this.lang)
        if(key==='guideSigns')return tr(messages.mesaSigns,this.lang)
      }
      if(this.rail.layout.id==='06'){
        if(key==='album')return tr(messages.mesaAlbum,this.lang)
        if(key==='guideMapText')return tr(messages.mesaMap,this.lang)
        if(key==='guideMap')return tr(messages.mesaRoute,this.lang)
        if(key==='guideSigns')return tr(messages.mesaSigns,this.lang)
      }
      if(this.rail.layout.id==='05'){
        if(key==='album')return tr(messages.londonAlbum,this.lang)
        if(key==='guideMapText')return tr(messages.londonMap,this.lang)
        if(key==='guideMap')return tr(messages.londonRoute,this.lang)
        if(key==='guideSigns')return tr(messages.londonSigns,this.lang)
      }
      if(coast&&key==='guideMapText')key='syltMap'
      if(coast&&key==='guideSigns')key='alpineSigns'
      if(key==='album')key=coast?'syltAlbum':forest?'forestAlbum':'alpineAlbum'
      if(forest&&key==='guideMapText')key='forestMap'
      if(forest&&key==='guideSigns')key='forestSigns'
      if(key==='guideMap')key=coast?'coastRoute':'mountainMap'
      if(key==='guideCameraText'){
        const {shortcuts,shots}=this.rail.layout
        return tr(coast||this.rail.layout.id==='05'||this.rail.layout.id==='06'||['07','08'].includes(this.rail.layout.id)?messages.syltCamera:forest?messages.forestCamera:messages.mountainCamera,this.lang)+' '+shortcuts.map((id,i)=>
          (i+1)+' · '+tr(shots.find(s=>s.id===id)!.name,this.lang)).join('  /  ')
      }
    }
    const value=tr(messages[key],this.lang)
    return this.rail.layout.id==='02'&&key==='guidePartsText'?value.replace('A-024','A-02'):value
  }
  startInAisle(){
    if(this.rig.mode!=='window')return
    this.rig.centreAisle()
    if(!this.hidden&&!this.walk.expanded)this.walk.toggle()
  }
  private say(message:(()=>string)|Key,duration=3100){
    this.message=typeof message==='function'?message:()=>this.t(message)
    this.toast.textContent=this.message();this.toast.hidden=false
    this.until=performance.now()+duration
  }
  private handle(err:Result,places=false){
    if(err)this.say(()=>tr(failures[err],this.lang)+(places?' '+this.options():''),4600)
    this.desk.update()
    return !!err
  }
  private options(){
    const r=this.rail,m=this.album.stock
    const routes=r.layout.circuits.filter(c=>!r.check(c.id,m,false,true))
    return routes.length?this.t('choose')+' · '+routes.map(c=>c.id+' '+tr(c.name,this.lang)+(lengthOf(r.model(m))+12>c.stop.length?' ('+this.t('through')+')':'')).join(' / '):this.t('none')
  }
  language(l:Lang){
    this.lang=l;setPreference(l)
    labelRoom(this.rail.layout,l)
    if(this.message)this.toast.textContent=this.message()
    this.draw()
  }
  private draw(){
    this.active=this.rail.active
    this.renderNav()
    this.desk.paint(this.lang)
    this.seats()
    this.mountainViews()
    this.renderPanel()
  }
  hide(hidden=!this.hidden){
    this.hidden=hidden
    this.root.hidden=hidden
    if(hidden){
      this.walk.release()
      this.cancel();this.endHorn();this.viewer.close();this.settings.close()
      this.rig.stage.highlight([])
      this.rig.stage.renderer.domElement.focus({preventScroll:true})
    }else {
      this.toast.hidden=true
      this.draw()
      this.parts.locator.resize()
    }
  }
  private mountainViews(){
    const nav=this.hillViews
    if(!nav)return
    const {rig:c,desk,root}=this
    const wide=c.view==='all'||c.view==='top'
    // Make room for Chiayi in the lower left. Keep the small controls
    // while exploring from overhead, and respect a manual expansion.
    if(wide||c.view){
      const was=root.classList.contains('hill-wide')
      if(wide!==was){
        root.classList.toggle('hill-wide',wide)
        if(wide)this.restoreDesk=!desk.folded
        if(this.restoreDesk){
          desk.folded=wide||innerHeight<=550
          desk.paint(this.lang)
        }
      }
    }
    nav.hidden=c.mode==='window'||c.mode==='cab'
    nav.setAttribute('aria-label',this.t('camera'))
    nav.innerHTML=(['follow','all','top'] as const).map(id=>{
      const {shots,shortcuts}=this.rail.layout
      const label=id==='follow'?this.t('follow'):tr(shots.find(s=>s.id===id)!.name,this.lang)
      const key=id==='follow'?'F':shortcuts.indexOf(id)+1
      return `<button data-quick="${id}" aria-pressed="${c.view===id}" aria-label="${label}" aria-keyshortcuts="${key}" title="${label} (${key})">
        ${icon(id==='follow'?'follow':id==='all'?'mountain':'overhead',18)}<span>${label}</span><kbd>${key}</kbd></button>`
    }).join('')
  }
  private renderNav(){
    const l=this.lang,t=this.t,r=this.rail
    const mode=this.rig.night>=.5?'sun':'moon'
    const audio=this.sound.enabled?'audio':'mute'
    this.previous=mode+audio
    this.toolbar.innerHTML=`<div class="brand roomBrand"><button data-do="home" aria-label="${tr(r.layout.shots[0].name,l)}" title="${tr(r.layout.shots[0].name,l)}">
      ${crest}<span><b>${tr(r.layout.title,l)}</b><small>N &nbsp;1:${r.layout.scale} &nbsp; / &nbsp; ${r.layout.gauge} mm</small></span></button>
      <button data-do="rooms" aria-haspopup="dialog" aria-label="${switchLabel(l)}" title="${switchLabel(l)}">
      ${icon('rooms',22)}<i>${r.layout.id}</i>${icon('fold',13)}</button></div>
      <div class="navGroup sections">${(['camera','map','collection','parts'] as const).map(k=>
        `<button data-do="${k}" aria-pressed="${k===this.panel}" aria-label="${t(k)}" title="${t(k)}">${icon(k)} <span>${t(k)}</span></button>`).join('')}</div>
      <div class="navGroup tools"><button data-do="settings" aria-pressed="${this.panel==='settings'}" aria-label="${t('settings')}" title="${t('settings')}">
        ${icon('settings',19)}<time id="roomClock" class="${this.rig.studio.flow?'running':''}">${timeText(this.rig.displayMinute)}</time></button>${([mode,audio,'help','hide'] as const).map(k=>
        `<button data-do="${k}" ${k==='help'?'aria-pressed="'+(this.panel==='help')+'"':''} aria-label="${t(k)}" title="${t(k)}${k==='hide'?' (H)':''}">${icon(k,18)}</button>`).join('')}</div>
      ${languagePicker(l)}`
  }
  open(which:Drawer,entry?:number){
    if(which)this.walk.release()
    this.toast.hidden=true
    if(which==='collection'&&(this.panel!==which||entry!==undefined)){
      this.album.open(this.rail.active)
      if(entry!==undefined)this.album.choose(entry,true)
    }
    this.panel=which
    this.renderNav()
    this.renderPanel()
  }
  private renderPanel(){
    const drawer=this.drawer,k=this.panel,l=this.lang,t=this.t
    this.root.dataset.panel=k
    drawer.hidden=!k
    if(k!=='parts'&&this.parts.locator.visible)this.parts.locator.end()
    if(k!=='settings')this.settings.close()
    if(!k){drawer.dataset.view='';drawer.replaceChildren();return}
    const scroll=this.body?.scrollTop??0
    const original=drawer.dataset.view===k
    const offsets=original&&k==='collection'?['.records','.page','.memoir','.dispatch'].map(s=>{
      const pane=drawer.querySelector(s)
      return {s,y:pane?.scrollTop??0,x:pane?.scrollLeft??0}
    }):[]
    drawer.dataset.view=k
    drawer.setAttribute('aria-label',t(k))
    drawer.innerHTML=`<header>${icon(k)}<h2>${t(k==='collection'?'album':k)}</h2>${k==='collection'?`<button class="sortShortcut" data-album="sort" aria-pressed="${this.album.byYear}">${t('byYear')}</button><button class="jump" data-album="jump">${t('lineShortcut')} ↓</button>`:''}<button data-do="close" title="${t('close')} (Esc)" aria-label="${t('close')}">${icon('close')}</button></header><div class="drawerBody"></div>`
    const body=this.body
    if(k==='parts')this.parts.paint(body,l)
    if(k==='settings')this.settings.paint(body,l)
    if(k==='collection'){
      this.album.paint(body,l)
      for(const {s,x,y} of offsets)body.querySelector(s)?.scrollTo(x,y)
    }
    if(k==='map')this.desk.routing(body)
    if(k==='camera'){
      const {shots,shortcuts,id}=this.rail.layout
      const wideRoom=['03','04','05','06','07','08'].includes(id)
      const wide=(s:typeof shots[number])=>wideRoom&&(s.id==='all'||s.id==='top')
      const view=(s:typeof shots[number],i:number)=>{
        const key=shortcuts.indexOf(s.id)+1
        const mark=wideRoom?(key?`<kbd>${key}</kbd>`:''):`<small>${String(i+1).padStart(2,'0')}</small>`
        return `<button data-view="${s.id}" aria-pressed="${s.id===this.rig.view}">${mark}${tr(s.name,l)}</button>`
      }
      body.innerHTML=`<div class="rides">${moving.map(k=>`<button data-ride="${k}" aria-pressed="${this.rig.mode===k&&!this.rig.atDesk}">${icon(k,21)}${t(k)}</button>`).join('')}
      </div>
      ${wideRoom?`<div class="views hill-wide-views">${shots.filter(wide).map(view).join('')}</div>`:''}
      ${this.rig.desk?`<button class="keepsake deskSeat" data-do="desk" aria-pressed="${this.rig.atDesk}">
        ${icon('cab',17)}${tr(['司機員旁座','Cab observer seat'],l)}<kbd>⇧ C</kbd></button>`:''}
      <div class="cameraTools"><button class="keepsake" data-do="photo">${icon('camera',17)}${t('keepsake')}<kbd>K</kbd></button>
      <button class="keepsake" data-do="depth">${icon('aperture',17)}${t('depth')}</button></div>
      ${tripButton(this.rail,l)}
      <button class="keepsake roomSwitch" data-do="rooms" aria-haspopup="dialog">${icon('rooms',17)}${switchLabel(l)} · ${tr(this.rail.layout.title,l)}</button>
      <h3>${t('viewLabel')}</h3>
      <div class="views">${shots.filter(s=>!wide(s)).map(view).join('')}</div>`
    }
    if(k==='help'){
      body.innerHTML=`<section class="guide">${(['guideCamera','guideControls','guideMap','guideStock','guideTable'] as const).map((title,i)=>
        `<h3>${t(title)}</h3><p>${t((title==='guideMap'&&this.rail.layout.outline?'helixGuide':title==='guideTable'?'guidePartsText':title+'Text') as Key)}</p>${i===0?'<p>'+t('guideRideText')+'</p><p>'+t('guideWhistleText')+'</p><p>'+t('postGuide')+'</p>':''}`).join('')}
        ${this.rail.layout.id!=='01'?`<p>${t('alpinePins')}</p><p>${t(this.rail.layout.id==='08'?'thaiSize':this.rail.layout.id==='07'?'ofotenSize':this.rail.layout.id==='06'?'mesaSize':this.rail.layout.id==='05'?'londonSize':this.rail.layout.id==='03'?'forestSize':this.rail.layout.id==='04'?'syltSize':'alpineSize')}</p>`:`<p>${t('howPins')}</p><p>${t('areaGuide')}</p>`}<p>${t('howBuy')}</p>
        <h3>${t('walkMode')}</h3><p>${t('walkGuide')}</p>
        <h3>${t('touchControls')}</h3><p>${t('touchNote')}</p>
        <h3>${t('settings')}</h3><p>${t('roomGuide')}</p>
        <h3>${t(this.rail.layout.id==='02'?'alpineSigns':'guideSigns')}</h3>${this.rail.layout.signs.map(([name,zh,en])=>`<div><b lang="${this.rail.layout.id==='03'?'zh-Hant':this.rail.layout.id==='01'?'ja':this.rail.layout.id==='08'?'th':this.rail.layout.id==='07'?'no':['05','06'].includes(this.rail.layout.id)?'en':'de'}">${name}</b> <span>${tr([zh,en],l)}</span></div>`).join('')}</section>`
    }
    if(original)body.scrollTop=scroll
  }
  get body(){return this.drawer.querySelector<HTMLElement>('.drawerBody')!}
  identify(part:Item){
    const framed=this.panel==='parts'&&this.rig.gate
    const inspect=this.parts.locator.mode==='inspect'
    if(part.moving){
      const line=[...this.rail.trains.keys()].find(k=>part.key.startsWith(k+'-'))
      if(line){
        this.select(line,false)
        const car=Number(part.key.split('-').at(-1))
        const current=this.rail.active!
        const entry=this.rail.layout.catalogue.find(q=>q.stock===current.stock.id&&q.car===car)
        chooseCoach(current,car,entry?.id);this.seats()
      }
    }
    this.parts.select(part.sku,part)
    this.open('parts')
    if(framed)this.parts.locator.frame(inspect?'inspect':'above')
  }
  select(id:string,expand=true){
    const r=this.rail
    if(r.trains.has(id)){
      this.active=r.trains.get(id)
      r.selected=id
      if(expand)this.desk.folded=false
      this.desk.paint(this.lang)
      this.seats()
      if(this.panel==='collection')this.album.destinations(this.body,true)
    }else if(expand)this.open('collection')
  }
  private replace(id:string,viaDrop=false,s?:number){
    const r=this.rail,{stock,dir}=this.album,train=r.trains.get(id)
    if(!viaDrop&&train?.v){
      this.select(id);this.rail.throttle(0);this.desk.update()
      this.say(r.paused?'resumeToStop':'brakeForSwap')
      return
    }
    const swap=!viaDrop&&!!train
    const through=lengthOf(r.model(stock))+12>r.route(id).stop.length
    const error=r.place(id,stock,dir,swap,through,s)
    if(this.handle(error,true))return
    chooseCoach(r.active!,this.album.seat,this.album.current.id)
    this.sync()
    this.desk.folded=innerHeight<=550
    this.panel=''
    this.drawer.dataset.view=''
    this.draw()
    if(!viaDrop&&this.rig.mode==='orbit'&&!this.rig.inFrame(id))this.ride('follow')
    this.say(()=>this.t(swap?'swapped':'added')+(through?' '+this.t('throughNote'):''),4000)
  }
  private ride(mode:MovingView,side?:number,desk=false){
    if(!this.rig.ride(mode,side,desk))this.handle('noTrain')
    else this.open('')
  }
  private seats(){
    const bar=this.seatBar,r=this.rail,train=r.active,l=this.lang,t=this.t
    bar.hidden=!train||this.rig.mode!=='window'
    this.root.classList.toggle('seated',!bar.hidden)
    if(!bar.hidden&&innerHeight<=550&&!this.desk.folded){
      this.desk.folded=true;this.desk.paint(l)
    }
    this.walk.release()
    if(bar.hidden||!train){this.walk.expanded=false;bar.replaceChildren();return}
    const m=train.stock
    const options=m.lengths.map((_,i)=>canBoard(m,i)?`<option value="${i}" ${i===train.chosenCar?'selected':''}>${coachName(m,i,l)}</option>`:'').join('')
    const button=(i:number)=>`<button data-side="${i}" aria-pressed="${this.rig.side===i}" title="${t(i===-1?'leftWindow':'rightWindow')} (${i<0?'Q':'E'})">${i<0?icon('prev',14):''}${t(i<0?'leftWindow':'rightWindow')}${i>0?icon('next',14):''}</button>`
    bar.innerHTML=`${this.walk.controls(t)}<div class="seatLine">${this.walk.button(t)}${button(-1)}
      <label>${icon('window',15)}<select id="carSelect" title="${t('changeSeat')}" aria-label="${t('changeSeat')}">${options}</select></label>
      ${button(1)}
      <button data-do="leave" title="${t('deskView')}" aria-label="${t('deskView')}">${icon('leave',17)}<span>${t('deskView')}</span></button></div>`
    this.walk.update()
  }
  private switchSeat(i:number){
    const train=this.rail.active
    if(!train||!canBoard(train.stock,i))return
    const e=this.rail.layout.catalogue.find(q=>q.stock===train.stock.id&&q.car===i)
    chooseCoach(train,i,e?.id)
    this.ride('window',this.rig.side)
    this.rig.stage.renderer.domElement.focus({preventScroll:true})
  }
  private nextSeat(step:number){
    const train=this.rail.active
    if(!train)return
    const total=train.stock.lengths.length
    for(let n=1;n<=total;n++){
      const i=(train.chosenCar+step*n+total)%total
      if(canBoard(train.stock,i)){this.switchSeat(i);break}
    }
  }
  private light(key:'headlights'|'interior'){
    const train=this.rail.active
    if(!train){this.handle('noTrain');return}
    train[key]=!train[key]
    this.desk.update()
  }
  private horn(hold=false,preview=false){
    const train=preview?undefined:this.rail.active
    if(!preview&&!train){this.handle('noTrain');return}
    const m=train?.stock??this.rail.model(this.album.stock)
    if(hold)this.desk.controller.querySelector('[data-do=horn]')?.classList.add('pressed')
    this.sound.horn(m,hold,train).then(()=>this.renderNav()).catch(()=>this.say('audioError'))
  }
  private endHorn(){
    this.hornPointer=undefined
    this.sound.release()
    this.desk.controller.querySelector('[data-do=horn]')?.classList.remove('pressed')
  }
  private keysound() {
    this.sound.set(!this.sound.enabled).then(()=>this.renderNav()).catch(()=>this.say('audioError'))
  }
  journey(id:string){
    const r=this.rail,c=this.rig
    this.open('')
    this.endHorn();this.sound.leave();c.cancelMotion()
    if(id==='return'){
      if(!returnFromJourney(r))return
      this.sync()
      if(this.originalView)this.originalView()
      else c.preset(r.layout.shots[0].id,true)
      this.originalView=undefined
    }else{
      this.originalView??=c.bookmark()
      const frame=startJourney(r,id)
      if(!frame)return
      this.sync()
      c.side=frame.side??-1;c.followAngle=.68;c.followHeight=.43
      if(frame.view==='window'||frame.view==='cab'||frame.view==='follow'){
        c.ride(frame.view,c.side,frame.desk)
        if(frame.seatView)c.frameSeat(frame.seatView)
      }else c.preset(frame.view,true)
    }
    c.stage.pausedFrame.invalidate()
    this.draw()
    c.stage.renderer.domElement.focus({preventScroll:true})
    this.journeyStarted?.(id)
  }
  private click(e:MouseEvent){
    const button=(e.target as HTMLElement).closest('button')
    if(!button||this.suppress)return
    const d=button.dataset,a=d.do,r=this.rail
    if(a==='rooms'){
      this.rig.cancelMotion()
      roomPicker(r.layout,this.lang,id=>this.changeRoom?.(id),r)
      return
    }
    if(d.quick){
      if(d.quick==='follow')this.ride('follow')
      else this.rig.preset(d.quick)
      return
    }
    if(a==='desk'){this.ride('cab',undefined,true);return}
    if(a==='journeys'){
      this.rig.cancelMotion()
      tripPicker(r,this.lang,id=>this.journey(id))
      return
    }
    if(a==='return'){this.journey('return');return}
    if(a==='template'&&this.panel==='map'){
      const line=r.selected,route=r.layout.circuits.find(c=>c.id===line)!
      const p=route.path.at(r.active?.s??route.stop.s)
      templates(this.lang,{...tileAt(p.x,p.z),line,base:false})
      return
    }
    if(this.panel==='settings'){
      if(d.room==='sound')this.keysound()
      else this.settings.act(d)
    }
    if(d.lang!==undefined)this.language(Number(d.lang) as Lang)
    if(d.view){
      this.open('')
      if(d.view==='sunrise'&&this.rail.layout.id==='03')this.journeyStarted?.('sunrise')
      else this.rig.preset(d.view)
    }
    if(d.ride)this.ride(d.ride as MovingView)
    if(this.panel==='parts'&&!button.closest('#toolbar')){
      this.parts.act(d)
      if(d.partPhoto){
        this.viewer.innerHTML='<img alt=""><button aria-label="'+this.t('close')+'">'+icon('close',22)+'</button>'
        const img=this.viewer.querySelector('img')!
        img.src=this.parts.image;img.alt=optional(this.parts.current?.product.title,this.lang)??''
        this.viewer.showModal()
      }
    }
    if(d.train)this.select(d.train,!button.closest('#controller.compact'))
    if(d.point){this.handle(r.toggle(d.point));this.desk.traffic(this.body)}
    if(d.entry||d.album||d.dir||d.reserve)this.album.act(this.body,d)
    if(d.photo){
      const e=this.album.current
      this.viewer.innerHTML=`<img alt="${tr(e.title,this.lang)}" draggable="false"><button aria-label="${this.t('close')}">${icon('close',22)}</button>`
      this.viewer.querySelector('img')!.src=this.album.images[e.id]
      this.viewer.showModal()
    }
    if(d.board&&r.trains.has(d.board)){
      this.select(d.board)
      chooseCoach(r.active!,this.album.seat,this.album.current.id)
      this.ride('window',this.rig.side)
    }
    if(d.side)this.ride('window',Number(d.side))
    if(d.place)this.replace(d.place)
    if(d.store&&!this.handle(r.remove(d.store))){this.sync();this.draw();this.say('stored')}
    switch(a){
      case 'home':this.open('');this.rig.preset(r.layout.shots[0].id);break
      case 'help':case 'parts':case 'camera':case 'map':case 'settings':case 'collection':this.open(this.panel===a?'':a);break
      case 'depth':this.settings.tab='depth';this.open('settings');break
      case 'close':this.open('');break
      case 'mute':case 'audio':this.keysound();break
      case 'hide':this.hide();break
      case 'photo':this.postcard.open(this.rig,this.lang);break
      case 'moon':case 'sun':this.settings.shortcut(a==='sun');this.renderNav();break
      case 'horn':if(e.detail===0)this.horn();break
      case 'listen':this.horn(false,true);break
      case 'headlights':case 'interior':this.light(a);break
      case 'board':this.ride('window');break
      case 'leave':this.ride('follow');break
      case 'pause':r.paused=!r.paused;break
      case 'fold':this.restoreDesk=false;this.desk.folded=!this.desk.folded;this.desk.paint(this.lang);break
      case 'reverse':this.handle(r.reverse());break
      case 'auto':r.cruise();break
      case 'brake':r.throttle(0);break
      case 'stay':this.parts.locator.end(false);this.open('');break
    }
    this.desk.update()
  }
  private down(e:PointerEvent){
    const horn=(e.target as HTMLElement).closest<HTMLElement>('[data-do=horn]')
    if(horn&&e.button===0){
      this.hornPointer=e.pointerId;horn.setPointerCapture(e.pointerId);this.horn(true);return
    }
    const el=(e.target as HTMLElement).closest<HTMLElement>('[data-entry],[data-photo]')
    if(!el||this.dragging||e.button!==0)return
    this.dragging={element:el,id:e.pointerId,x:e.clientX,y:e.clientY,entry:Number(el.dataset.entry??el.dataset.photo)}
    el.setPointerCapture(e.pointerId)
  }
  private drag(e:PointerEvent){
    const d=this.dragging
    if(!d||d.id!==e.pointerId)return
    const x=e.clientX,y=e.clientY
    if(!d.view&&Math.hypot(d.x-x,d.y-y)<8)return
    this.album.choose(d.entry)
    const m=this.rail.model(this.album.stock)
    if(!d.view){
      const el=this.root.querySelector<HTMLCanvasElement>('#phantom')!
      el.hidden=false
      d.view=new DragView(el,this.rig,m,this.album.dir)
      this.root.classList.add('dragging')
    }
    d.view.update(x,y)
    const box=this.root.querySelector<HTMLElement>('#dropNote')!
    const p=d.view.preview,t=this.t
    box.hidden=false
    const height=p?.route.path.pieces[0].profile?' · '+p.route.path.at(p.s).y.toFixed(1)+' mm':''
    const info=p?(p.route.id+' · '+tr(p.route.name,this.lang)+height+' / '+(p.error?tr(failures[p.error],this.lang):p.through?t('through'):t('drop'))):t('dragTo')
    box.textContent=tr(m.title,this.lang)+' · '+trainLength(m)+' · '+t(dirKey(d.view.dir,this.rail.layout.id==='03'))+'\n'+info
    box.classList.toggle('rejected',!!p?.error)
    box.style.left=clamp(x+19,9,innerWidth-box.offsetWidth-9)+'px'
    box.style.top=clamp(y-box.offsetHeight-18,9,innerHeight-box.offsetHeight-9)+'px'
  }
  private drop(e:PointerEvent){
    const d=this.dragging
    if(!d||d.id!==e.pointerId)return
    this.cancel()
    if(!d.view)return
    this.suppress=true;setTimeout(()=>this.suppress=false,10)
    const to=d.view.preview
    this.renderPanel()
    if(!to){this.say(()=>this.t('dragTo')+' · '+this.options());return}
    this.replace(to.route.id,true,to.s)
  }
  private cancel(){
    this.dragging=undefined
    this.root.classList.remove('dragging')
    this.root.querySelector<HTMLElement>('#phantom')!.hidden=true
    this.root.querySelector<HTMLElement>('#dropNote')!.hidden=true
  }
  private keydown(e:KeyboardEvent){
    if(e.defaultPrevented||this.sound.blocked||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||this.viewer.open||this.postcard.dialog.open||document.querySelector('#rooms[open],#space[open],#excursions[open],#templates[open],#stations[open],#footpath[open]'))return
    if(e.code==='Escape'){
      if(typeof __PLAYDROP__!=='undefined'&&__PLAYDROP__)return
      if(this.dragging)this.cancel()
      else if(this.hidden)this.hide(false)
      else this.open('')
      return
    }
    if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return
    if(e.repeat&&!e.code.startsWith('Arrow'))return
    const r=this.rail,t=r.active
    const shortcut=r.layout.shortcuts[Number(e.key)-1]
    if(shortcut){this.open('');this.rig.preset(shortcut);return}
    switch(e.code){
      case 'KeyH':this.hide();break
      case 'KeyK':this.postcard.open(this.rig,this.lang);break
      case 'KeyM':this.keysound();break
      case 'KeyT':r.cruise();break
      case 'KeyP':r.paused=!r.paused;break
      case 'KeyR':this.handle(r.reverse());break
      case 'KeyF':this.ride('follow');break
      case 'KeyC':this.ride('cab',undefined,e.shiftKey);break
      case 'KeyV':this.ride('window');break
      case 'KeyG':if(!this.hidden&&this.rig.mode==='window'){this.open('');this.walk.toggle()}else return;break
      case 'Digit0':case 'Numpad0':if(this.rig.mode==='window')this.rig.ride('window',this.rig.side);else return;break
      case 'KeyQ':this.ride('window',-1);break
      case 'KeyE':this.ride('window',1);break
      case 'BracketLeft':this.nextSeat(-1);break
      case 'BracketRight':this.nextSeat(1);break
      case 'KeyL':this.light('headlights');break
      case 'KeyI':this.light('interior');break
      case 'KeyJ':this.horn(true);break
      case 'ArrowUp':case 'ArrowRight':this.desk.turn((t?.requested??0)+4);break
      case 'ArrowDown':case 'ArrowLeft':this.desk.turn((t?.requested??0)-4);break
      case 'Home':this.desk.turn(0);break
      case 'End':this.desk.turn(120);break
      case 'Space':
        if(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return
        r.throttle(0);break
      default:return
    }
    e.preventDefault();this.desk.update()
  }
  update(now:number,stockChanged:boolean){
    if(this.hidden)return
    if(this.active!==this.rail.active||stockChanged){this.draw();return}
    if(this.ticker>now)return
    this.ticker=now+62
    this.walk.update()
    if(!this.toast.hidden&&now>this.until)this.toast.hidden=true
    if(this.previous!==(this.rig.night>=.5?'sun':'moon')+(this.sound.enabled?'audio':'mute'))this.renderNav()
    const clock=this.toolbar.querySelector('time')!,value=timeText(this.rig.displayMinute)
    if(clock.textContent!==value)clock.textContent=value
    clock.classList.toggle('running',this.rig.studio.flow&&!this.rail.paused)
    if(this.panel==='settings')this.settings.update()
    this.desk.update()
    if(this.panel==='parts')this.parts.update(false,now)
    if(this.panel==='map')this.desk.traffic(this.body)
    if(this.panel==='collection'&&!this.dragging)this.album.destinations(this.body)
  }
}
