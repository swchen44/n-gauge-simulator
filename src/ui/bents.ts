import {codeOf,tr,type Lang} from '../i18n/index.ts'
import {mod} from '../core/geometry.ts'
import {bentByKey,timberBridges,timberBySite,type Bent,type BridgeWood} from '../rooms/02/carpentry.ts'
import {bentA4,bentProfile,lumber} from '../rooms/02/bent-drawing.ts'
import {labels} from '../rooms/02/template.ts'
import {key} from '../rooms/02/patterns.ts'
import {messages,type Key} from './text.ts'
import {icon} from './marks.ts'
import {drawing} from './drawing.ts'

const middle=(b:BridgeWood)=>b.bents[Math.floor(b.bents.length/2)]
export function bents(l:Lang,site:string,visit:(site:string)=>void){
  const first=timberBySite.get(site)
  if(document.getElementById('templates')||!first)return
  let bridge=first,active=bentByKey.get(site)??middle(bridge)
  const t=(k:string)=>tr(lumber[k],l),ui=(k:Key)=>tr(messages[k],l)
  const controls=`<div class="lineOptions">${timberBridges.map(b=>
    `<button data-span="${b.id}" title="${b.plan.span.id}">${b.id} · ${b.plan.span.route.id}</button>`).join('')}</div>
    <nav>
      <button data-step="-1" aria-label="${ui('prev')}">${icon('prev',18)}</button>
      <select aria-label="${t('drawing')}"></select>
      <button data-step="1" aria-label="${ui('next')}">${icon('next',18)}</button>
      <small aria-live="polite"></small>
    </nav>
    <div class="stockPick"><svg aria-hidden="true" viewBox="0 0 106 22"></svg></div>
    <button data-position>${icon('overhead',16)} ${tr(key.here,l)}</button>
    <p class="patternSize"></p>`
  const footer=`<button data-print="span">${icon('print',16)} ${t('series')}</button>
    <button data-print="1">${tr(labels.one,l)}</button>
    <button data-svg>${icon('export',16)} SVG</button>`
  const guide=t('printAt')+' '+tr(labels.scale,l)+' '+t('note')
  const {get,dialog,field,show,print,save}=drawing(l,t('drawing'),controls,footer,guide)
  const map=get<SVGSVGElement>('.stockPick svg'),menu=get<HTMLSelectElement>('select')
  const select=(q:Bent)=>{
    active=q
    bridge=timberBySite.get(q.site)!
    for(const b of dialog.querySelectorAll<HTMLButtonElement>('[data-span]'))
      b.setAttribute('aria-pressed',String(b.dataset.span===bridge.id))
    menu.innerHTML=bridge.bents.map(p=>`<option>${p.site}</option>`).join('')
    menu.value=q.site
    map.innerHTML=bentProfile(bridge,q,true)
    get('nav small').textContent=q.index+' / '+bridge.bents.length
    get('.patternSize').innerHTML=`<b>${bridge.plan.span.id}</b>　·　${t('sill')} ↓ ${q.depth.toFixed(2)} mm<br>
      ${t('strip')} × ${q.members.length}　·　${t('net')} ${q.members.reduce((s,m)=>s+m.length,0).toFixed(2)} mm`
    show(bentA4(q,l))
    field.scrollTo(0,0)
  }
  const move=(step:number)=>select(bridge.bents[mod(active.index-1+step,bridge.bents.length)])
  menu.onchange=()=>select(bentByKey.get(menu.value)!)
  dialog.onkeydown=e=>{
    e.stopPropagation()
    if(e.target===menu||e.target===field||!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    move(e.key==='ArrowRight'?1:-1)
  }
  dialog.onclick=e=>{
    const target=e.target as Element
    const id=target.closest<SVGGElement>('[data-stand]')?.dataset.stand
    if(id){select(bentByKey.get(id)!);return}
    const d=target.closest('button')?.dataset
    if(!d)return
    if(d.step)move(+d.step)
    if(d.span&&d.span!==bridge.id)select(middle(timberBridges.find(b=>b.id===d.span)!))
    if(d.position!==undefined){dialog.close();visit(active.site)}
    if(d.svg!==undefined)save(bentA4(active,l),'Falkental-'+active.site+'-'+codeOf(l))
    if(d.print)print(d.print==='span'?bridge.bents.map(q=>bentA4(q,l)):[])
  }
  select(active)
  dialog.showModal()
}
