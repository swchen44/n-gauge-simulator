import {tr,type Lang} from '../i18n/index.ts'
import {icon} from './marks.ts'
import {messages,type Key} from './text.ts'

// Single shared A4 print surface. Keep artwork alive until afterprint
// (window.print may return before the system dialog opens on Safari).
export function drawing(l:Lang,title:string,controls:string,footer:string,guide:string){
  const dialog=document.createElement('dialog'),paper=document.createElement('div')
  const ui=(key:Key)=>tr(messages[key],l)
  dialog.id='templates'
  dialog.setAttribute('aria-labelledby','templateTitle')
  dialog.setAttribute('aria-describedby','printGuide')
  dialog.innerHTML=`<header>${icon('print',22)}<h2 id="templateTitle">${title}</h2>
    <small>FALKENTAL　/　02</small>
    <button data-dismiss autofocus aria-label="${ui('close')}">${icon('close',21)}</button>
  </header>
  <section>
    <div class="templatePicker">${controls}<p id="printGuide">${guide}</p></div>
    <div class="tileSample"><div tabindex="0"></div>
      <button data-zoom aria-label="${ui('zoomIn')}">${icon('plus',18)}</button></div>
  </section>
  <footer>${footer}</footer>`
  const get=<T extends Element=HTMLElement>(q:string)=>dialog.querySelector<T>(q)!
  const field=get('.tileSample>div'),zoom=get('button[data-zoom]')
  paper.id='tilePrint'
  paper.setAttribute('aria-hidden','true')
  let preview=''
  const show=(svg:string)=>{
    preview=svg
    // The preview and its print copy may both exist, with different
    // clipping path identifiers, at the instant the print engine paints.
    field.innerHTML=svg.replaceAll('clipPath id="','clipPath id="demo-').replaceAll('clip-path="url(#','clip-path="url(#demo-')
    paper.replaceChildren()
  }
  const print=(pages:string[])=>{
    paper.innerHTML=(pages.length?pages:[preview]).map(s=>`<div>${s}</div>`).join('')
    window.print()
  }
  const save=(svg:string,name:string)=>{
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}))
    const a=document.createElement('a')
    a.href=url;a.download=name+'.svg'
    dialog.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),10000)
  }
  const before=()=>{if(!paper.childElementCount)paper.innerHTML=`<div>${preview}</div>`}
  const after=()=>paper.replaceChildren()
  window.addEventListener('beforeprint',before)
  window.addEventListener('afterprint',after)
  zoom.onclick=()=>{
    const large=field.classList.toggle('enlarged')
    zoom.innerHTML=icon(large?'minus':'plus',18)
    zoom.setAttribute('aria-label',ui(large?'zoomOut':'zoomIn'))
  }
  get('[data-dismiss]').onclick=()=>dialog.close()
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
  dialog.onclose=()=>{
    window.removeEventListener('beforeprint',before)
    window.removeEventListener('afterprint',after)
    paper.remove();dialog.remove()
  }
  document.body.append(dialog,paper)
  return {get,field,dialog,show,print,save}
}
