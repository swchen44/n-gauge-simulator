import { tr } from '../i18n/index.ts'
import { availability, categories, fmt, idOf, regions, units, type Lang,type Row } from '../core/bill.ts'
import { matchesProduct,type Cupboard } from '../core/purchase.ts'
import type { Layout } from '../core/types.ts'
import { messages,esc,counter,type Key } from './text.ts'
import { icon } from './marks.ts'

// This selection belongs to this visit. Opening the order sheet or checking
// a box never changes the quantities in the room or the user's cupboard.
export class ShoppingList {
  private skipped=new Set<string>()
  private query=''
  private category=''
  private estimates=false
  refresh?:(stock:Cupboard)=>void
  open(layout:Layout,rows:Row[],cupboard:Cupboard,photos:Record<string,string>,l:Lang,
    download:(selected:Row[])=>void,locate:(sku:string)=>void){
    const t=(k:Key)=>tr(messages[k],l)
    let possible=rows.filter(r=>cupboard.remaining(r)>0)
    if(!possible.length)return
    const categoriesInUse=Object.entries(categories).filter(([k])=>rows.some(r=>r.product.cat===k))
    if(!categoriesInUse.some(([k])=>k===this.category))this.category=''
    const sheet=document.createElement('dialog')
    const paper=document.createElement('section')
    paper.id='paperOrder'
    sheet.id='orderSheet'
    sheet.setAttribute('aria-labelledby','orderTitle')
    sheet.innerHTML=`<header>${icon('shop',23)}<h2 id="orderTitle">${t('cart')}</h2>
        <small>${esc(tr(layout.title,l))}　·　1 : ${layout.scale}</small>
        <button data-order-close aria-label="${t('close')}" autofocus>${icon('close',21)}</button></header>
      <div class="orderFilters" role="search" aria-label="${t('orderSearch')}">
        <label>${icon('search',17)}<input id="orderFind" type="search" placeholder="${t('cartFilter')}" aria-label="${t('cartFilter')}" value="${esc(this.query)}"></label>
        <select id="orderCategory" aria-label="${t('all')}"><option value="">${t('all')}</option>
        ${categoriesInUse.map(([k,v])=>`<option value="${k}" ${k===this.category?'selected':''}>${tr(v,l)}</option>`).join('')}</select>
        <button data-estimates aria-pressed="${this.estimates}">${t('estimateFilter')}</button>
        <button data-order-reset title="${t('clearSearch')}" aria-label="${t('clearSearch')}">${icon('reset',16)}</button></div>
      <div class="orderLegend"><label><input type="checkbox" id="markResults"><span></span></label>
        <p>${t('checkScope')}</p></div>
      <div id="orderLines"></div>
      <footer><b aria-live="polite"></b><button data-order-csv>${icon('export',16)} ${t('export')}</button>
        <button class="dark" data-order-print>${icon('print',17)} ${t('printList')}</button></footer>`
    const find=sheet.querySelector<HTMLInputElement>('#orderFind')!
    const category=sheet.querySelector<HTMLSelectElement>('#orderCategory')!
    const marks=sheet.querySelector<HTMLInputElement>('#markResults')!
    const items=sheet.querySelector<HTMLElement>('#orderLines')!
    const estimates=sheet.querySelector<HTMLButtonElement>('[data-estimates]')!
    const print=sheet.querySelector<HTMLButtonElement>('[data-order-print]')!
    const csv=sheet.querySelector<HTMLButtonElement>('[data-order-csv]')!
    const footer=sheet.querySelector<HTMLElement>('footer b')!
    const link=(href:string,label:string)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`
    const packs=(n:number)=>n+' '+counter(l,'packages',n)
    const summary=(set:Row[])=>`${set.length} ${counter(l,'cartUnits',set.length)} · ${packs(cupboard.total(set))}`
    const selected=(r:Row)=>!this.skipped.has(r.product.sku)
    let visible:Row[]=[],scope:Row[]=[]
    const update=()=>{
      scope=visible.filter(selected)
      marks.checked=!!visible.length&&scope.length===visible.length
      marks.indeterminate=!!scope.length&&!marks.checked
      marks.disabled=!visible.length
      marks.nextElementSibling!.textContent=t('pickVisible')+' · '+visible.length
      footer.textContent=t('selectedRows')+' '+summary(scope)
      print.disabled=csv.disabled=!scope.length
    }
    const draw=()=>{
      visible=possible.filter(({product:p})=>(!this.category||this.category===p.cat)&&
        (!this.estimates||p.estimated)&&(!this.query||matchesProduct(p,this.query)))
      items.innerHTML=visible.map(row=>{
        const p=row.product,code=esc(idOf(p)),name=esc(tr(p.title,l)),desc=esc(p.maker)+' '+code
        const {buy,owned,loose}=cupboard.plan(row)
        const extra=loose?' + '+fmt(loose)+' '+tr(units[p.unit],l):''
        const stock=owned||loose?` · ${t('inventory')} ${packs(owned)}${extra}`:''
        return `<article>
          <label><input type="checkbox" aria-label="${t('printScope')} ${desc}" data-include="${p.sku}" ${selected(row)?'checked':''}></label>
          <button data-order-at="${p.sku}" title="${t('stepBack')}">
            <img src="${photos[p.sku]}" alt="" loading="lazy" decoding="async">
            <span><small>${desc}</small><b>${name}</b>
            <small>${esc(tr(p.contents,l))}${stock}</small></span>${icon('pin',17)}</button>
          <div class="orderSource">
            <small>${tr(regions[p.region],l)} · ${p.checked}</small>
            <span>${tr(availability[p.availability],l)}</span>
            <div>${link(p.source,t('source'))} ${link(p.outlet,t('retail'))}</div></div>
          <div class="orderQty"><b>${packs(buy)}</b>${p.estimated?`<small>${t('estimated')}</small>`:''}</div>
        </article>`
      }).join('')||`<p>${t('noneFound')}</p>`
      items.scrollTop=0
      update()
    }
    const renderPrint=()=>{
      paper.innerHTML=`<header>${esc(tr(layout.title,l))}　·　N ${layout.id}　·　1 : ${layout.scale}</header>
        <h1>${t('cart')}　${summary(scope)}</h1>
        <p>${t('balance')}　·　${t('supplyCheck')}</p>
        <table><thead><tr>${(['paperCheck','orderCode','per','need','supply'] as Key[]).map(k=>`<th>${t(k)}</th>`).join('')}</tr></thead>
        <tbody>${scope.map(r=>{
          const p=r.product
          const {buy,owned,loose}=cupboard.plan(r)
          const extra=loose?' + '+fmt(loose)+' '+tr(units[p.unit],l):''
          return `<tr><td><i></i></td>
            <td>${link(p.source,esc(p.maker+' '+idOf(p)))}<br><b>${esc(tr(p.title,l))}</b><br>${esc(p.ja)}</td>
            <td>${esc(tr(p.contents,l))}${owned||loose?`<br>${t('inventory')} ${packs(owned)}${extra}`:''}</td>
            <td><strong>${buy}</strong> ${counter(l,'packages',buy)}</td>
            <td>${tr(regions[p.region],l)} · ${p.checked}<br>${link(p.outlet,tr(availability[p.availability],l))}
            ${p.estimated?`<br><b>${t('estimated')}</b>`:''}</td></tr>`
        }).join('')}</tbody></table>`
    }
    find.oninput=()=>{this.query=find.value;draw()}
    category.onchange=()=>{this.category=category.value;draw()}
    estimates.onclick=()=>{
      this.estimates=!this.estimates
      estimates.setAttribute('aria-pressed',String(this.estimates));draw()
    }
    sheet.querySelector<HTMLButtonElement>('[data-order-reset]')!.onclick=()=>{
      this.query=find.value='';this.category=category.value=''
      this.estimates=false;estimates.setAttribute('aria-pressed','false');draw()
    }
    const mark=(sku:string,on:boolean)=>on?this.skipped.delete(sku):this.skipped.add(sku)
    marks.onchange=()=>{
      for(const box of items.querySelectorAll<HTMLInputElement>('input[data-include]')){
        mark(box.dataset.include!,marks.checked)
        box.checked=marks.checked
      }
      update()
    }
    items.onchange=e=>{
      const box=e.target as HTMLInputElement
      if(box.dataset.include){mark(box.dataset.include,box.checked);update()}
    }
    sheet.onclick=e=>{
      const target=e.target as Element,button=target.closest('button')
      if(button?.dataset.orderAt){sheet.close();locate(button.dataset.orderAt)}
      if(button?.hasAttribute('data-order-close'))sheet.close()
    }
    csv.onclick=()=>download(scope)
    print.onclick=()=>{renderPrint();window.print()}
    sheet.onkeydown=e=>e.stopPropagation()
    const cleanUp=()=>{
      this.refresh=undefined
      window.removeEventListener('beforeprint',renderPrint)
      paper.remove();sheet.remove()
    }
    sheet.addEventListener('close',cleanUp,{once:true})
    this.refresh=stock=>{
      cupboard=stock
      possible=rows.filter(r=>cupboard.remaining(r)>0)
      const top=items.scrollTop
      draw()
      items.scrollTop=top
      if(!possible.length)items.innerHTML=`<p>${t('noBuy')}</p>`
    }
    window.addEventListener('beforeprint',renderPrint)
    draw()
    document.body.append(sheet,paper)
    sheet.showModal()
  }
}
