import { codeOf,tr } from '../i18n/index.ts'
import type { RoomSound } from '../core/sound.ts'
import { preference } from './text.ts'
import { crest } from './marks.ts'

export const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
export const mobile=/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)||touch&&/Mac/.test(navigator.platform)
export const device={
  touch,mobile,cores:navigator.hardwareConcurrency||0,
  memory:(navigator as Navigator&{deviceMemory?:number}).deviceMemory??0,
  width:innerWidth,height:innerHeight
}

export function portrait(){
  return (touch||mobile||innerWidth<=640)&&innerWidth<innerHeight
}

export class Landscape {
  private gate=document.createElement('dialog')
  private sound:RoomSound
  station:string
  constructor(sound:RoomSound,station:string){
    this.station=station
    this.sound=sound
    this.gate.id='rotate'
    this.gate.setAttribute('aria-labelledby','rotateTitle')
    this.gate.addEventListener('cancel',e=>e.preventDefault())
    document.body.appendChild(this.gate)
    document.documentElement.classList.toggle('touch',touch||mobile)
    this.sync()
  }
  sync(){
    const blocked=portrait()
    if(blocked===this.gate.open)return
    this.sound.blocked=blocked
    if(!blocked){this.gate.close();return}
    this.sound.release()
    const ctx=this.sound.ctx
    if(ctx)for(const node of [this.sound.master,this.sound.trumpet]){
      node?.gain.cancelScheduledValues(ctx.currentTime)
      node?.gain.setValueAtTime(0,ctx.currentTime)
    }
    const l=preference()
    document.documentElement.lang=codeOf(l)
    const name=tr(['請橫放裝置','Rotate to landscape'],l)
    const help=tr(['將手機或平板轉成橫向。使用分割畫面時，請先加寬視窗。','Turn your phone or tablet sideways. If you’re using Split View, widen this window.'],l)
    this.gate.innerHTML=`<div>${crest}<small>${this.station}</small>
      <svg class="rotateGlyph" width="162" height="141" viewBox="0 0 162 141" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <g opacity=".4" stroke-dasharray="4 7"><rect x="49" y="12" width="58" height="112" rx="10"/></g>
        <rect x="20" y="62" width="122" height="63" rx="11" fill="#123932"/>
        <path d="M29 88v11m12 17h86m-81-11 19-22 10 13 14-21 26 30M120 18q23 10 26 31m-12-7 12 7 7-13"/>
        <circle cx="109" cy="81" r="6" fill="currentColor" stroke="none"/>
      </svg>
      <h1 id="rotateTitle">${name}</h1><p>${help}</p><b>${tr(['僅限橫向','Landscape only'],l)}</b></div>`
    this.gate.showModal()
  }
  get blocked(){return this.gate.open}
}
