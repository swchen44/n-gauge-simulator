import type {RoomSound} from '../core/sound.ts'
import {messages} from './text.ts'
import {clamp} from '../core/geometry.ts'
import {timeText} from '../core/studio.ts'
import {tr,type Lang} from '../i18n/index.ts'
import type {CameraRig} from '../render/camera.ts'
import {DeltaWalk,type DeltaTrip} from '../rooms/08/walk.ts'
import {ArcticWalk} from '../rooms/07/walk.ts'
import {LondonWalk,londonView,type LondonPath} from '../rooms/05/walk.ts'
import {Walkway,type Walk} from '../rooms/03/walk.ts'
import {icon,type Icon} from './marks.ts'

const captions={
  stallwalk:['穿過收傘市場','Through the market'],
  ferry:['塔欽河渡船','Tha Chin ferry'],
  transfer:['轉乘對岸列車','Board across the river'],
  crossAgain:['再次搭船','Cross again'],
  voyage:['渡船進度','Ferry progress'],
  aurorawalk:['卡特拉特・極光步道','Katterat · Aurora walk'],
  street:['麵包巷橋下','Under Baker’s Yard viaduct'],
  square:['鐘庭大階梯','Bellcourt grand staircase'],
  college:['學院柱廊','College cloister'],
  board:['坐進車廂','Take a window seat'],
  sunrise:['祝山觀日坪','Zhushan sunrise terrace'],
  grove:['巨木群棧道','Cypress boardwalk'],
  return:['回到列車','Back to the train'],
  descend:['搭車下山','Ride downhill'],
  climb:['繼續上山','Continue uphill'],
  skip:['走到觀日坪','Go to the terrace'],
  deck:['極光觀景台','Aurora terrace'],
  watch:['重看日出','Replay sunrise'],
  walk:['重新走一遍','Walk again'],
  centre:['重設視線','Reset view'],
  play:['繼續','Resume'],pause:['暫停','Pause'],
  progress:['步行進度','Walk progress'],
  preview:['日出預覽','Sunrise preview'],
  eyes:['拖曳環顧 · 雙指縮放','Drag to look around · Pinch to zoom'],
  hide:['隱藏介面','Hide controls']
} as const

type Point={x:number,y:number}
type Label=keyof typeof captions
const distance=(points:Map<number,Point>)=>{
  const [p,q]=Array.from(points.values())
  return q?Math.hypot(p.x-q.x,p.y-q.y):0
}

export class Excursion {
  path:Walkway|LondonWalk|ArcticWalk|DeltaWalk
  root=document.createElement('dialog')
  progress=0
  time=-33
  zoom=1
  yaw=0
  tilt=0
  playing=true
  private c:CameraRig
  private lang:Lang
  private slider:HTMLInputElement
  private restore:()=>void
  private paused:boolean
  private done:(travel:boolean)=>void
  private grip=new Map<number,Point>()
  private start?:Point
  private wake=true
  private step=0
  private strafe=0
  get moving(){return this.playing||this.step!==0}
  private label=(key:Label)=>tr(captions[key],this.lang)
  constructor(kind:Walk|LondonPath|'aurorawalk'|DeltaTrip,c:CameraRig,l:Lang,sound:RoomSound,done:(travel:boolean)=>void){
    this.c=c;this.lang=l;this.done=done
    const delta=kind==='stallwalk'||kind==='ferry',boat=kind==='ferry'
    const north=kind==='aurorawalk',london=!delta&&!north&&kind!=='grove'&&kind!=='sunrise'
    const {root}=this,sky=kind==='sunrise'
    const t=(key:Label)=>this.label(north&&key==='skip'?'deck':
      boat&&key==='board'?'transfer':boat&&key==='walk'?'crossAgain':boat&&key==='progress'?'voyage':key)
    this.restore=c.bookmark()
    this.paused=c.rail.paused
    c.cancelMotion()
    this.path=delta?new DeltaWalk(kind,c.rail):north?new ArcticWalk():london?new LondonWalk(kind):new Walkway(kind)
    if(!london)c.rail.paused=true
    c.preset(delta?boat?'thachin':'romhub':north?'aurorahill':london?londonView[kind]:sky?'sunrise':'giants',true)
    root.id='footpath'
    root.setAttribute('aria-label',t(kind))
    const btn=(key:Label,image:Icon,show=true)=>`<button data-foot="${key}" type="button" aria-label="${t(key)}" title="${t(key)}">${icon(image)}${show?'<span>'+t(key)+'</span>':''}</button>`
    root.innerHTML=`<div class="walk-glass"></div><header>
      <strong>${icon(boat?'ferry':sky?'dawn':'walk',24)}<span>${t(kind)} <small>${this.path instanceof DeltaWalk?boat?this.path.destination==='B'?'A → B':'B → A':'แม่กลอง':north?'373 m':london?'1905':sky?'2,451 m':'2,138 m'}</small></span></strong>
      ${sky?'<span class="walk-time">'+t('preview')+' <time></time></span>':''}<button type="button" data-foot="sound"></button>${btn('hide','hide',false)}
      ${btn('return','leave')}</header>
      <footer>
        <div class="walk-tip">${t('eyes')}</div>
        <div class="walk-buttons">${btn('pause','pause',false)}
        <input type="range" min="0" max="1000" value="0" aria-label="${t('progress')}">
        ${btn('centre','locate',false)}
        ${sky||north?btn('skip','dawn'):''}${btn('watch','reset')+btn('walk',boat?'ferry':'walk')}
        ${btn(london||north||delta?'board':sky?'descend':'climb',london||north||delta?'window':'cab')}</div>
      </footer>`
    root.querySelector<HTMLElement>('[data-foot=watch]')!.hidden=true
    root.querySelector<HTMLElement>('[data-foot=walk]')!.hidden=true
    if(this.path instanceof DeltaWalk&&!this.path.canBoard)root.querySelector<HTMLElement>('[data-foot=board]')!.hidden=true
    document.body.appendChild(root)
    this.slider=root.querySelector('input')!
    this.slider.addEventListener('input',()=>{
      this.seek(Number(this.slider.value)/1000)
      this.playing=false;this.labels()
    })
    const button=root.querySelector<HTMLButtonElement>('[data-foot=sound]')!
    const audioIcon=()=>{
      const mode=sound.enabled?'audio':'mute'
      button.innerHTML=icon(mode)
      button.setAttribute('aria-label',button.title=tr(messages[mode],l))
    }
    audioIcon()
    const toggleAudio=()=>sound.set(!sound.enabled).then(audioIcon).catch(()=>{
      button.setAttribute('aria-label',button.title=tr(messages.audioError,l))
    })
    root.addEventListener('click',e=>{
      const key=(e.target as Element).closest('button')?.dataset.foot
      switch(key){
        case 'return':this.end(false);return
        case 'board':case 'descend':case 'climb':this.end(true);return
        case 'centre':this.yaw=this.tilt=0;this.zoom=1;break
        case 'walk':this.seek(0);this.playing=true;break
        case 'skip':case 'watch':this.seek(1);this.playing=true;break
        case 'pause':this.toggle();break
        case 'sound':void toggleAudio();break
        case 'hide':root.classList.add('quiet');break
      }
      this.labels()
    })
    const glass=root.querySelector<HTMLElement>('.walk-glass')!
    glass.addEventListener('pointerdown',e=>{
      const p={x:e.clientX,y:e.clientY}
      this.start=this.grip.size?undefined:p
      glass.setPointerCapture(e.pointerId)
      this.grip.set(e.pointerId,p)
    })
    glass.addEventListener('pointermove',e=>{
      const p=this.grip.get(e.pointerId)
      if(!p)return
      const span=distance(this.grip),scale=this.zoom*.0059
      this.grip.set(e.pointerId,{x:e.clientX,y:e.clientY})
      if(this.grip.size>1){
        const ratio=span/Math.max(1,distance(this.grip))
        this.zoom=clamp(this.zoom*ratio,.32,1.54)
      }else{
        this.yaw-=(e.clientX-p.x)*scale
        this.tilt=clamp(this.tilt+(e.clientY-p.y)*scale,-1.369,1.32)
      }
      this.wake=true
    })
    glass.addEventListener('pointerup',e=>{
      this.grip.delete(e.pointerId)
      if(this.start&&Math.hypot(this.start.x-e.clientX,this.start.y-e.clientY)<6)root.classList.toggle('quiet')
      this.start=undefined
    })
    glass.addEventListener('lostpointercapture',e=>this.grip.delete(e.pointerId))
    glass.addEventListener('wheel',e=>{
      this.zoom=clamp(this.zoom*Math.exp(clamp(e.deltaY*.0014,-.5,.5)),.32,1.54)
      this.wake=true;e.preventDefault()
    },{passive:false})
    root.addEventListener('cancel',e=>{e.preventDefault();this.end(false)})
    root.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey)return
      if(e.target===this.slider&&e.code.startsWith('Arrow'))return
      switch(e.code){
        case 'KeyW':case 'ArrowUp':this.step=1;break
        case 'KeyS':case 'ArrowDown':this.step=-1;break
        case 'KeyA':case 'ArrowLeft':this.strafe=-1;break
        case 'KeyD':case 'ArrowRight':this.strafe=1;break
        case 'KeyM':if(!e.repeat)void toggleAudio();break
        case 'KeyH':root.classList.toggle('quiet');break
        case 'Digit0':this.yaw=this.tilt=0;this.zoom=1;break
        case 'Space':if((e.target as Element).closest('button:focus-visible'))return
          if(!e.repeat)this.toggle()
          break
        default:return
      }
      e.preventDefault();this.labels()
    })
    root.addEventListener('keyup',e=>{
      if(['KeyW','ArrowUp','KeyS','ArrowDown'].includes(e.code))this.step=0
      if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))this.strafe=0
    })
    c.signal.addEventListener('abort',this.remove,{once:true})
    root.showModal();root.focus({preventScroll:true});this.render(0)
  }
  private remove=()=>{
    if(this.path instanceof DeltaWalk){this.path.finish();this.c.rail.paused=this.paused}
    this.root.remove()
  }
  private end(travel:boolean){
    const c=this.c
    if(!this.root.open)return
    c.signal.removeEventListener('abort',this.remove)
    c.stage.uniform.uWalkTime.value=0
    if(this.path instanceof DeltaWalk)this.path.finish(travel)
    this.root.close();this.remove()
    c.rail.paused=this.paused
    this.restore()
    c.illuminate(true)
    c.stage.pausedFrame.invalidate()
    this.done(travel)
  }
  private toggle(){
    if(!this.playing&&this.progress===1&&(this.path.kind!=='sunrise'||this.time>=30))this.seek(this.path.kind!=='sunrise'?0:1)
    this.playing=!this.playing
  }
  private seek(p:number){
    this.progress=clamp(p)
    if(this.path.kind==='sunrise')this.time=-33+24*this.progress
    this.yaw=this.tilt=0;this.zoom=1;this.wake=true
  }
  private labels(){
    const root=this.root,atEnd=this.progress>=1,sky=this.path.kind==='sunrise'
    const toggle=root.querySelector<HTMLElement>('[data-foot=pause]')!
    toggle.innerHTML=icon(this.playing?'pause':'run')
    toggle.setAttribute('aria-label',toggle.title=this.label(this.playing?'pause':'play'))
    if(sky||this.path.kind==='aurorawalk')root.querySelector<HTMLElement>('[data-foot=skip]')!.hidden=atEnd
    root.querySelector<HTMLElement>('[data-foot=watch]')!.hidden=!sky||!atEnd
    root.querySelector<HTMLElement>('[data-foot=walk]')!.hidden=!atEnd
    this.wake=true
  }
  render(dt:number){
    const {c,path}=this,sky=path.kind==='sunrise'
    if(this.step){
      this.playing=false
      this.progress=clamp(this.progress+this.step*dt*21.6/path.length)
      if(sky)this.time=-33+24*this.progress
      this.labels()
    }
    if(this.strafe){this.yaw+=this.strafe*dt*1.38;this.wake=true}
    if(this.playing){
      const old=this.progress
      this.progress=clamp(old+dt/path.duration)
      if(sky)this.time=old<1?-33+24*this.progress:Math.min(30,this.time+dt*1.29)
      if(this.progress===1&&(!sky||this.time>=30))this.playing=false
      if(old<1&&this.progress===1||!this.playing)this.labels()
    }
    this.slider.value=String(Math.round(this.progress*1000))
    const {eye,target,fov,focus}=path.frame(this.progress,this.yaw,this.tilt),s=c.stage
    const arctic=path.kind==='aurorawalk'
    if(this.moving||arctic)s.uniform.uWalkTime.value+=dt
    s.aim.set(...target);s.camera.position.set(...eye)
    s.focus=focus;s.aperture=sky?.037:.076
    c.fov=clamp(fov*this.zoom,16,99)
    // The preview borrows the user's dawn time. Their own wall clock,
    // multiplier and light choices survive a walk and a return to the train.
    const minute=c.studio.minute
    if(sky){
      c.studio.minute=c.studio.dawn+this.time
      const clock=this.root.querySelector('time')!,value=timeText(c.studio.minute)
      if(clock.textContent!==value)clock.textContent=value
    }
    c.illuminate(!dt||this.wake,dt)
    c.studio.minute=minute
    c.project(true)
    if(this.wake||this.playing||arctic)s.pausedFrame.invalidate()
    this.wake=false
  }
}
