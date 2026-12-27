import { heading } from '../core/passenger.ts'
import { mod,PI } from '../core/geometry.ts'
import type { CameraRig } from '../render/camera.ts'
import { icon,type Icon } from './marks.ts'
import type { Key } from './text.ts'

type ButtonName='up'|'left'|'right'|'down'
const axes={up:[1,0],left:[0,-1],right:[0,1],down:[-1,0]}
const hints:Record<ButtonName,Key>={up:'walkAhead',left:'walkLeft',right:'walkRight',down:'walkBack'}

// The movement pad lives in the seat bar. Hold to walk and use another
// finger on the layout to turn. A keyboard or a quick tap takes one step.
export class WalkPad {
  private bar:HTMLElement
  private rig:CameraRig
  private held?:{id:number,start:number,key:ButtonName}
  expanded=false
  constructor(bar:HTMLElement,rig:CameraRig){
    this.bar=bar;this.rig=rig
    bar.addEventListener('pointerdown',e=>{
      const b=(e.target as Element).closest<HTMLElement>('[data-step]')
      const key=b?.dataset.step as ButtonName
      if(!key||e.button||this.held)return
      const [forward,right]=axes[key]
      this.held={id:e.pointerId,key,start:performance.now()}
      b!.setPointerCapture(e.pointerId)
      this.rig.walkInput={forward,right}
    })
    bar.addEventListener('pointerup',e=>{
      if(this.held?.id!==e.pointerId)return
      if(performance.now()-this.held.start<70)this.nudge(this.held.key)
      this.release()
    })
    for(const name of ['pointercancel','lostpointercapture'] as const){
      bar.addEventListener(name,e=>{if(e.pointerId===this.held?.id)this.release()})
    }
    window.addEventListener('blur',()=>this.release(),{signal:rig.signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.release()},{signal:rig.signal})
    bar.addEventListener('click',e=>{
      const data=(e.target as Element).closest('button')?.dataset
      if(!data)return
      if(data.step&&e.detail===0)this.nudge(data.step as ButtonName)
      if(data.walk==='toggle')this.toggle()
      if(data.walk==='centre')this.rig.centreAisle()
      if(data.walk==='seat')this.rig.ride('window',this.rig.side)
      if(data.walk==='in')this.rig.zoom(.8)
      if(data.walk==='out')this.rig.zoom(1.25)
    })
  }
  private nudge(key:ButtonName){
    const [f,r]=axes[key],d=this.rig.rider?.room.crew?.54:1.36
    this.rig.step(d*f,d*r)
  }
  toggle(){
    if(this.bar.hidden)return
    this.expanded=!this.expanded
    this.bar.querySelector<HTMLElement>('#walkControls')!.hidden=!this.expanded
    this.bar.querySelector('[data-walk=toggle]')!.setAttribute('aria-expanded',String(this.expanded))
    if(!this.expanded)this.release()
    this.update()
  }
  release(){
    this.held=undefined
    this.rig.walkInput={forward:0,right:0}
  }
  button(t:(k:Key)=>string){
    return `<button data-walk="toggle" aria-expanded="${this.expanded}" aria-controls="walkControls"
      title="${t('walkMode')} (G)" aria-label="${t('walkMode')}">${icon('walk',19)}<b>360°</b></button>`
  }
  controls(t:(k:Key)=>string){
    const move=(key:ButtonName)=>`<button data-step="${key}" title="${t(hints[key])}" aria-label="${t(hints[key])}">${icon('next',21)}</button>`
    const action=(id:string,title:Key,glyph:Icon,text=false)=>`<button data-walk="${id}" title="${t(title)}" aria-label="${t(title)}">${icon(glyph,17)}${text?t(title):''}</button>`
    return `<div id="walkControls" ${this.expanded?'':'hidden'} role="group" aria-label="${t('walkMode')}">
      <div class="motionPad">${action('out','zoomOut','minus')}${move('up')}${action('in','zoomIn','plus')}
        ${move('left')}<output class="heading" title="${t('toward')}"></output>${move('right')}
        ${move('down')}</div>
      <div class="walkViews"><strong>${t('walkMode')}</strong>
        ${action('centre',this.rig.rider?.room.crew?'cabCentre':'aisle','walk',true)}
        ${action('seat','returnSeat','reset',true)}</div></div>`
  }
  update(){
    if(!this.expanded||this.bar.hidden)return
    const out=this.bar.querySelector('.heading')
    const text=mod(Math.round(heading(this.rig.side,this.rig.look)*180/PI),360)+'°'
    if(out&&out.textContent!==text)out.textContent=text
  }
}
