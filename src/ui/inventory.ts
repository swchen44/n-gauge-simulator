import { tr } from '../i18n/index.ts'
import { fmt,idOf,units,type Lang } from '../core/bill.ts'
import { differences,fileLimit,readInventory,stocked } from '../core/inventory.ts'
import { stockFields,type Cupboard } from '../core/purchase.ts'
import type { Layout,Product } from '../core/types.ts'
import { icon } from './marks.ts'
import { counter,esc,messages,type Key } from './text.ts'

export function inventoryImport(file:File,layout:Layout,l:Lang,get:()=>Cupboard,
  accept:(from:Cupboard,selected:Product[])=>void){
  const t=(key:Key)=>tr(messages[key],l)
  const dialog=document.createElement('dialog')
  dialog.id='stockSheet'
  dialog.setAttribute('aria-labelledby','stockTitle')
  dialog.innerHTML=`<header>${icon('parts',21)}<h2 id="stockTitle">${t('loadCount')}</h2>
    <button aria-label="${t('close')}" autofocus>${icon('close',21)}</button></header>
    <p role="status"></p><div class="changeList"></div><footer hidden>
    <button data-select-changes></button><button class="dark" data-apply-changes></button></footer>`
  dialog.querySelector('header button')!.addEventListener('click',()=>dialog.close())
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.onclose=()=>dialog.remove()
  const status=dialog.querySelector('p')!,lines=dialog.querySelector<HTMLElement>('.changeList')!
  const all=dialog.querySelector<HTMLButtonElement>('[data-select-changes]')!
  const apply=dialog.querySelector<HTMLButtonElement>('[data-apply-changes]')!
  const count=(p:Product,stock:Cupboard)=>{
    const n=stock.get(p.sku),items=n?[n+' '+counter(l,'packages',n)]:[]
    for(const f of stockFields(p)){
      const loose=stock.loose(p,f.id)
      if(loose)items.push((f.id?tr(f.title,l)+' ':'')+fmt(loose)+' '+tr(units[p.unit],l))
    }
    return esc(items.join(' + ')||'0')
  }
  const draw=(from:Cupboard,changed=false)=>{
    const current=get(),original=current.serialize()
    const different=differences(layout,current,from)
    const existing=new Set(stocked(layout,current))
    dialog.querySelector('footer')!.hidden=!different.length
    status.textContent=!different.length?t('sameStock'):(changed?t('stockChanged')+' ':'')+t('loadCountHint')
    lines.innerHTML=different.map(p=>`<label>
      <input type="checkbox" data-stock-item="${esc(p.sku)}" ${existing.has(p)?'':'checked'}>
      <span><small>${esc(p.maker+' '+idOf(p))}</small><b>${esc(tr(p.title,l))}</b></span>
      <span><small>${t('localStock')}</small>${count(p,current)}</span>${icon('next',15)}
      <span><small>${t('fileStock')}</small>${count(p,from)}</span></label>`).join('')
    const checkboxes=[...lines.querySelectorAll('input')]
    const selected=()=>different.filter((_,i)=>checkboxes[i].checked)
    function update(){
      const n=selected().length
      all.textContent=t(n===different.length?'deselect':'pickVisible')
      apply.textContent=t('applyCount')+' · '+n
      apply.disabled=!n
    }
    lines.onchange=update
    all.onclick=()=>{
      const checked=checkboxes.some(q=>!q.checked)
      for(const q of checkboxes)q.checked=checked
      update()
    }
    apply.onclick=()=>{
      if(get().serialize()!==original){draw(from,true);return}
      accept(from,selected())
      dialog.close()
    }
    update()
  }
  document.body.append(dialog)
  dialog.showModal()
  if(!file.size||file.size>fileLimit){status.textContent=t('wrongStock');return}
  file.text().then(s=>{
    if(dialog.open)draw(readInventory(layout,s))
  }).catch(()=>{status.textContent=t('wrongStock')})
}
