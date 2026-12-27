import {codeOf,tr,type Lang} from '../i18n/index.ts'
import {mod} from '../core/geometry.ts'
import {beds,byBed} from '../rooms/02/beds.ts'
import {panelStock} from '../rooms/02/risers.ts'
import {key,occupied,panelMap,pageCount,stockSize,stockSVG,stripA4} from '../rooms/02/patterns.ts'
import {headings} from '../rooms/02/schedule.ts'
import {labels} from '../rooms/02/template.ts'
import {messages,type Key} from './text.ts'
import {icon} from './marks.ts'
import {drawing} from './drawing.ts'

export function patterns(l:Lang,id:string,visit:(id:string)=>void){
  const first=byBed.get(id)
  if(document.getElementById('templates')||!first)return
  let active=first,page=0
  const t=(k:string)=>tr(key[k]??headings[k],l),ui=(k:Key)=>tr(messages[k],l)
  const controls=`<nav>
    <button data-step="-1" aria-label="${ui('prev')}">${icon('prev',18)}</button>
    <select aria-label="${t('pick')}">${beds.map(q=>`<option value="${q.id}">${q.id}</option>`).join('')}</select>
    <button data-step="1" aria-label="${ui('next')}">${icon('next',18)}</button>
    <small aria-live="polite"></small>
    </nav>
    <div class="lineOptions paperPages"></div>
    <button data-position>${icon('overhead',16)} ${t('here')}</button>
    <p class="patternSize"></p>
    <p class="pickTip">${t('pick')}　·　${stockSize}</p>
    <div class="stockPick"><svg aria-hidden="true" viewBox="0 0 ${panelStock.width} ${occupied+10}"></svg></div>
    <p class="pickTip stockPos"></p>`
  const footer=`<button data-print="all">${icon('print',16)} ${t('print')}</button>
    <button data-print="1">${tr(labels.one,l)}</button>
    <button data-svg>${icon('export',16)} ${t('sheetSize')} SVG</button>`
  const {get,dialog,field,show,print,save}=drawing(l,t('sheets'),controls,footer,tr(labels.fit,l)+' '+t('test'))
  const map=get<SVGSVGElement>('.stockPick svg'),menu=get<HTMLSelectElement>('select')
  const select=(name:string,i=0)=>{
    active=byBed.get(name)!
    page=mod(i,pageCount(active))
    menu.value=active.id
    map.innerHTML=panelMap(active)
    get('nav small').textContent=active.a+' → '+active.b
    get('.patternSize').innerHTML=`${t('blankSize')}　<b>${active.width} × ${active.height} mm</b><br>${t('centre')}　<b>${active.length.toFixed(2)} mm</b>`
    get('.stockPos').textContent='X '+active.x+'　Z '+active.z+' mm　/　'+panelStock.sku
    get('[data-print="1"]').hidden=pageCount(active)===1
    get('.paperPages').innerHTML=Array.from({length:pageCount(active)},(_,j)=>
      `<button data-page="${j}" aria-pressed="${j===page}">A4　${j+1} / ${pageCount(active)}</button>`).join('')
    show(stripA4(active,page,l))
    field.scrollTo(0,0)
  }
  const move=(step:number)=>select(beds[mod(beds.indexOf(active)+step,beds.length)].id)
  menu.onchange=()=>select(menu.value)
  dialog.onkeydown=e=>{
    e.stopPropagation()
    if(e.target===menu||e.target===field||!e.key.startsWith('Arrow'))return
    e.preventDefault()
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')select(active.id,page+(e.key==='ArrowRight'?1:-1))
    else move(e.key==='ArrowDown'?1:-1)
  }
  dialog.onclick=e=>{
    const t=e.target as Element
    const id=t.closest<SVGGElement>('[data-blank]')?.dataset.blank
    if(id){select(id);return}
    const d=t.closest('button')?.dataset
    if(!d)return
    if(d.step)move(+d.step)
    if(d.page!==undefined)select(active.id,+d.page)
    if(d.position!==undefined){dialog.close();visit(active.id)}
    if(d.svg!==undefined)save(stockSVG(l),'Falkental-'+panelStock.sku+'-'+codeOf(l))
    if(d.print)print(d.print==='all'?Array.from({length:pageCount(active)},(_,i)=>stripA4(active,i,l)):[])
  }
  select(first.id)
  dialog.showModal()
}
