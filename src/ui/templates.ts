import {drawing} from './drawing.ts'
import {codeOf,tr,type Lang} from '../i18n/index.ts'
import {clamp} from '../core/geometry.ts'
import {circuits,width,depth} from '../rooms/02/tracks.ts'
import {a4,inCell,labels,rows,columns,smallMap,tileName,tileSize,type Tile,type Layer} from '../rooms/02/template.ts'
import {icon} from './marks.ts'
import {messages,type Key} from './text.ts'

export const templateButton=(l:Lang)=>
  `<button data-do="template" aria-haspopup="dialog">${icon('print',16)}${tr(labels.sheet,l)} <small>1∶1</small></button>`

export function templates(l:Lang,initial:Tile&Layer){
  if(document.getElementById('templates'))return
  const t=(key:keyof typeof labels)=>tr(labels[key],l),ui=(key:Key)=>tr(messages[key],l)
  const count=columns*rows
  const tile={col:initial.col,row:initial.row},layer={line:initial.line,base:initial.base}
  const controls=`      <div class="layerOptions"><button data-base="0">${t('plan')}</button><button data-base="1">${t('feet')}</button></div>
      <div class="lineOptions"><button data-line="">${t('all')}</button>${circuits.map(c=>`<button data-line="${c.id}" style="--rail:${c.color}" title="${tr(c.name,l)}">${c.id}</button>`).join('')}</div>
      <p class="pickTip">${t('pick')}</p>
      <button data-map-tile aria-label="${t('pick')}"><svg viewBox="0 0 ${width} ${depth}" aria-hidden="true"></svg></button>
      <nav><button data-step="-1" aria-label="${ui('prev')}">${icon('prev',18)}</button>
        <select aria-label="${t('pick')}">${Array.from({length:count},(_,i)=>{
          const q={col:i%columns,row:Math.floor(i/columns)}
          return `<option value="${q.row*columns+q.col}">${tileName(q)}</option>`
        }).join('')}</select>
        <button data-step="1" aria-label="${ui('next')}">${icon('next',18)}</button>
        <small aria-live="polite"></small>
      </nav>
    `
  const footer=`    <button data-print="1">${icon('print',16)} ${t('one')}</button>
    <button data-print="4">${t('joined')}</button>
    <button data-svg>${icon('export',16)} SVG</button>
  `
  const {get,dialog,field,show,print,save}=drawing(l,t('sheet'),controls,footer,t('fit'))
  const map=dialog.querySelector<SVGSVGElement>('[data-map-tile] svg')!
  const menu=get<HTMLSelectElement>('select')
  const render=()=>{
    for(const el of dialog.querySelectorAll<HTMLButtonElement>('[data-line]'))
      el.setAttribute('aria-pressed',String(el.dataset.line===layer.line))
    for(const el of dialog.querySelectorAll<HTMLButtonElement>('[data-base]'))
      el.setAttribute('aria-pressed',String(el.dataset.base===String(+layer.base)))
    map.innerHTML=smallMap(tile,layer)
    menu.value=String(tile.row*columns+tile.col)
    const x=tile.col*tileSize,z=tile.row*tileSize
    get('nav small').textContent=`X ${x}　Z ${z} mm`
    show(a4(tile,layer,l))
  }
  const move=(idx:number)=>{
    const i=(idx+count)%count
    tile.col=i%columns;tile.row=Math.floor(i/columns);render()
  }
  menu.onchange=()=>move(+menu.value)
  dialog.onkeydown=e=>{
    e.stopPropagation()
    if(e.target===menu||e.target===field||!e.key.startsWith('Arrow'))return
    e.preventDefault()
    tile.col=clamp(tile.col+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0),0,columns-1)
    tile.row=clamp(tile.row+(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0),0,rows-1)
    render()
  }
  dialog.onclick=e=>{
    const b=(e.target as Element).closest('button')
    if(!b)return
    const d=b.dataset
    if(d.line!==undefined){layer.line=d.line;render()}
    if(d.base!==undefined){layer.base=d.base==='1';render()}
    if(d.step)move(+menu.value+Number(d.step))
    if(d.mapTile!==undefined&&e.detail){
      const r=map.getBoundingClientRect()
      tile.col=clamp(Math.floor((e.clientX-r.left)/r.width*columns),0,columns-1)
      tile.row=clamp(Math.floor((e.clientY-r.top)/r.height*rows),0,rows-1)
      render()
    }
    if(d.svg!==undefined){
      const name=['Falkental',tileName(tile),layer.line||'ABCD',layer.base?'base':'rails',codeOf(l)].join('-')
      save(a4(tile,layer,l),name)
    }
    if(d.print)print(d.print==='4'?inCell(tile).map(q=>a4(q,layer,l)):[])
  }
  render()
  dialog.showModal()
}
