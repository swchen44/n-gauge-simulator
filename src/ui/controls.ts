import { tr,optional } from '../i18n/index.ts'
import type { Lang } from '../core/bill.ts'
import type { Circuit } from '../core/types.ts'
import { clamp } from '../core/geometry.ts'
import { type Railway } from '../core/operation.ts'
import { icon,wheel } from './marks.ts'
import { messages,failures,type Key } from './text.ts'
import { plan,updateElevation } from './plan.ts'
import {chartLinks} from '../rooms/04/chart.ts'
import { templateButton } from './templates.ts'

export const dirKey=(dir:number,hill=false)=>hill?dir>0?'uphill':'downhill':dir>0?'forwards':'backwards'
export const badge=(c:Circuit)=>`<i class="badge" style="--route:${c.color}">${c.id}</i>`
export const dirIcon=(dir:number)=>icon(dir>0?'up':'down',16)
function write(el:Element|undefined|null,v:string){
  if(el&&el.textContent!==v)el.textContent=v
}

export class ControlDesk {
  rail:Railway
  lang:Lang=0
  controller:HTMLElement
  folded=false
  private get maximum(){return this.rail.active?.stock.limit??120}
  constructor(controller:HTMLElement,rail:Railway) {
    this.controller=controller;this.rail=rail
    let start:{y:number,v:number,x:number,id:number}|undefined
    const adjust=(e:PointerEvent)=>{
      if(!start||start.id!==e.pointerId)return
      this.turn(start.v+.67*this.maximum/120*(start.y-e.clientY+e.clientX-start.x))
    }
    controller.addEventListener('pointerdown',e=>{
      const wheel=(e.target as HTMLElement).closest<HTMLElement>('#dial')
      if(!wheel||!rail.active||rail.active.loading)return
      e.preventDefault()
      const y=e.clientY,x=e.clientX
      start={y,v:rail.active.requested,x,id:e.pointerId}
      wheel.focus({preventScroll:true})
      wheel.setPointerCapture(e.pointerId)
    })
    controller.addEventListener('pointermove',adjust)
    controller.addEventListener('pointerup',e=>{
      const dial=(e.target as HTMLElement).closest<HTMLElement>('#dial')
      if(!start||!dial)return
      if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<4){
        const rect=dial.getBoundingClientRect()
        const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
        if(Math.hypot(x,y)>rect.width*.14)this.turn(this.maximum*(.5+Math.atan2(x,-y)*180/Math.PI/264))
      }
      start=undefined
    })
    controller.addEventListener('pointercancel',()=>start=undefined)
    controller.addEventListener('wheel',e=>{
      if(!(e.target as HTMLElement).closest('#dial')||!rail.active)return
      e.preventDefault();this.turn(rail.active.requested-Math.sign(e.deltaY)*4)
    },{passive:false})
  }
  turn(v:number){
    this.rail.throttle(Math.round(clamp(v,0,this.maximum)))
    this.update()
  }
  t=(key:Key)=>tr(messages[key],this.lang)
  paint(l:Lang){
    this.lang=l
    const root=this.controller,t=this.t,r=this.rail,current=r.active
    root.removeAttribute('data-loading')
    root.classList.toggle('compact',this.folded)
    const tabs=r.layout.circuits.map(c=>{
      const label=tr(c.name,l)+' · '+(optional(r.trains.get(c.id)?.stock.title,l)??t('clear'))
      return `<button data-train="${c.id}" aria-pressed="${c.id===r.selected}" class="tab ${r.trains.has(c.id)?'':'vacant'}" style="--route:${c.color}" title="${label}" aria-label="${c.id} · ${label}">${c.id}</button>`
    }).join('')
    if(this.folded){
      const quick=(name:'horn'|'brake'|'board',glyph:'horn'|'brake'|'window',label:Key)=>
        `<button data-do="${name}" aria-label="${t(label)}" title="${t(label)}">${icon(glyph,20)}</button>`
      const dual=['05','06','07','08'].includes(r.layout.id)&&r.trains.size===2
      root.innerHTML=`${dual?`<div class="tabs">${tabs}</div>`:''}<button data-do="fold" class="reopen" title="${t('controller')}" aria-label="${t('controller')}">${dual?'':current?badge(current.route):icon('collection')} <b id="velocity"></b> km/h ${icon('expand',16)}</button>
        <div class="quickDrive"><button data-do="pause" id="pause"></button>
        ${current?quick('horn','horn','holdHorn')+quick('brake','brake','brake')+quick('board','window','window'):''}</div>`
    }else{
      root.innerHTML=`<header><div class="tabs">${tabs}</div>
        <button id="model" data-do="collection" title="${optional(current?.stock.title,l)??''} · ${t('collection')}">${optional(current?.stock.title,l)??t('collection')}</button>
        <button data-do="pause" id="pause"></button>
        <button data-do="fold" title="${t('fold')}" aria-label="${t('fold')}">${icon('fold',16)}</button></header>
      ${current?`<div class="equipment">
        <div class="gauges"><div class="speed"><strong id="velocity">0</strong><div><b>km/h</b><span id="desired"></span></div></div>
        <div id="state"><i></i><span></span><span></span></div>
        <div class="switches"><button data-do="auto" id="auto" title="${t('auto')} (T)">${icon('auto',17)}${t('auto')}</button>
          <button data-do="reverse" id="reverse" title="${t('reverse')} (R)">${icon('reverse',17)}${t('reverse')}</button>
          <button data-do="brake" class="brake" title="${t('brake')} (Space)">${icon('brake',13)}${t('brake')}</button>
        </div></div>
        <div id="dial" role="slider" tabindex="0" aria-label="${t('throttle')}" title="${t('throttle')}" aria-valuemin="0" aria-valuemax="${this.maximum}" aria-orientation="vertical">${wheel(this.maximum)}</div></div>
        <div class="accessories">
          <button data-do="horn" title="${t('holdHorn')} (J)">${icon('horn',17)}${t('horn')}</button>
          <button data-do="headlights" title="${t('lightsNote')} (L)">${icon('headlights',16)}${t('headlights')}</button>
          <button data-do="interior" title="${t('interior')} (I)">${icon('interior',16)}${t('interior')}</button>
          <button data-do="board" title="${t('window')} (V)">${icon('window',15)}${t('window')}</button>
        </div>`:
        `<button class="choose" data-do="collection">${icon('collection')}${tr(failures.noTrain,l)}</button>`}`
    }
    this.update()
  }
  update() {
    const r=this.rail,train=r.active,root=this.controller,t=this.t
    const at=(s:string)=>root.querySelector<HTMLElement>(s)
    const velocity=train?.v??0
    write(at('#velocity'),velocity>0&&velocity<.5?'<1':String(Math.round(velocity)))
    const pause=at('#pause')!,key=r.paused?'run':'pause'
    if(!pause)return
    if(pause.dataset.status!==key){
      pause.innerHTML=icon(key,15);pause.title=t(key)+' (P)';pause.setAttribute('aria-label',t(key));pause.dataset.status=key
    }
    const locked=!!train?.loading
    if(root.hasAttribute('data-loading')!==locked){
      root.toggleAttribute('data-loading',locked)
      at('#dial')?.setAttribute('aria-disabled',String(locked))
      for(const b of root.querySelectorAll<HTMLButtonElement>('.switches button,[data-do=brake]'))b.disabled=locked
    }
    if(this.folded||!train||!at('#state'))return
    for(const k of ['headlights','interior'] as const){
      const el=at('[data-do="'+k+'"]')!,v=String(train[k])
      if(el.getAttribute('aria-pressed')!==v)el.setAttribute('aria-pressed',v)
    }
    const target=Math.round(train.requested)
    write(at('#desired'),t('target')+' '+target)
    const d=at('#dial')!
    if(d.getAttribute('aria-valuenow')!==String(target)){
      d.style.setProperty('--turn',(264*target/this.maximum-132)+'deg')
      d.setAttribute('aria-valuenow',String(target))
    }
    const auto=at('#auto')!
    if(auto.getAttribute('aria-pressed')!==String(train.auto))auto.setAttribute('aria-pressed',String(train.auto))
    const key2=r.paused?'paused':locked?'lockedShort':train.hold>0?train.lastStop==='buffer'?'turnback':'waiting':!train.v?'stopped':train.braking?'slowing':train.auto?'auto':'driving'
    const indicator=at('#state i')!
    indicator.classList.toggle('amber',key2!=='auto'&&key2!=='driving')
    write(at('#state span'),t(key2)+(train.hold>0?' '+Math.ceil(train.hold)+'s':''))
    const hill=!!train.route.stations
    write(at('#state span:last-child'),(hill?train.dir>0?'↑ ':'↓ ':train.dir>0?'↺ ':'↻ ')+t(dirKey(train.dir,hill)))
  }
  routing(panel:HTMLElement){
    const t=this.t,l=this.lang,r=this.rail
    const profile=r.layout.circuits.some(c=>c.path.pieces[0].profile)
    const canvas=`<canvas id="diagram" aria-label="${t('map')}" role="img"></canvas>`
    panel.innerHTML=`${r.layout.id==='04'?chartLinks(r,l,canvas):canvas}
      ${profile?`<div id="elevation"><header><b></b>${t('railHeight')}<output aria-live="off"></output></header>
        <figure></figure><footer><span>${t('tunnelKey')}</span><span>${t('bridgeKey')}</span><span>${t('platformKey')}</span></footer></div>`:''}
      ${r.layout.id==='02'?templateButton(l):''}
      <div id="lines">${r.layout.circuits.map(c=>`<section class="route" data-path="${c.id}">
       <button data-train="${c.id}">${badge(c)}<b>${tr(c.name,l)}</b><small></small></button>
       <div class="lineInfo"><span>${[c.stop,...c.otherStops??[]].map(p=>tr(p.title,l)+' · '+p.length+' mm').join(' / ')}</span><span>R${c.path.minR}</span></div>
       ${c.siding?`<div class="points"><span>${tr(c.siding.title,l)} ${dirIcon(c.siding.sign)} ${t(dirKey(c.siding.sign))}</span><button data-point="${c.id}"></button></div>`:''}
      </section>`).join('')}</div>
      ${r.crossings.length?`<div class="gate">${t('relay')} <b></b></div>`:''}`
    this.traffic(panel)
  }
  traffic(panel:HTMLElement) {
    const r=this.rail,t=this.t
    plan(panel.querySelector('#diagram')!,r)
    const chart=panel.querySelector<HTMLElement>('#elevation')
    if(chart)updateElevation(chart,r)
    for(const c of r.layout.circuits){
      const line=panel.querySelector<HTMLElement>(`[data-path="${c.id}"]`)!
      const tr=r.trains.get(c.id)
      line.classList.toggle('active',tr===r.active&&!!tr)
      write(line.querySelector('small'),tr?tr.stock.id+' · '+Math.round(tr.v)+' km/h':t('clear'))
      const toggle=line.querySelector('button[data-point]')
      if(toggle) {
        const on=r.points.get(c.id),lock=r.locked(c.id)
        const key=(lock?'locked':'')+(on?'on':'off')
        if(toggle.getAttribute('data-status')!==key){
          toggle.setAttribute('data-status',key)
          toggle.setAttribute('aria-pressed',String(on))
          toggle.innerHTML=(lock?icon('lock',14)+' '+t('lockedShort'):t('pointSetting'))+' · '+t(on?'siding':'main')
        }
      }
    }
    const alarm=r.crossings.some(x=>x.alarm)
    write(panel.querySelector('.gate b'),t(alarm?'gatesDown':'gatesUp'))
  }
}
