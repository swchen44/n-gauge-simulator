import { optional,tr } from '../i18n/index.ts'
import { Bill,type Lang } from '../core/bill.ts'
import { Railway } from '../core/operation.ts'
import { opening } from '../core/opening.ts'
import { room } from '../rooms/01/room.ts'
import layout from '../rooms/01/plan.generated.json'
import { PartsPanel } from './parts.ts'
import { PaperView } from './paper-view.ts'
import { messages,preference,setPreference,type Key } from './text.ts'
import { crest,icon } from './marks.ts'
import { languagePicker,bindLanguage } from './languages.ts'

export function paperGuide(root:HTMLElement,params:URLSearchParams,failed=false){
  // A canvas with a failed WebGL context cannot always be reused for 2D.
  const canvas=document.createElement('canvas')
  canvas.id='layout'
  document.getElementById('layout')!.replaceWith(canvas)
  let l=preference()
  const t=(key:Key)=>tr(messages[key],l)
  const bill=new Bill(room.products,opening(layout.items))
  const rig=new PaperView(canvas,new Railway(room),layout.photo,layout.bench)
  root.dataset.guide=''
  root.dataset.panel='parts'
  root.innerHTML=`<nav id="toolbar"></nav><div id="atlasLayer"></div>
    <aside id="drawer" data-view="parts"><header></header><div class="drawerBody"></div></aside>
    <dialog id="viewer"></dialog><div id="paperHint"></div>`
  const parts=new PartsPanel(bill,rig,root.querySelector('#atlasLayer')!)
  const viewer=root.querySelector<HTMLDialogElement>('#viewer')!
  const tip=document.getElementById('paperHint')!
  const display=()=>{
    parts.update(true,performance.now()+200)
    tip.hidden=!!parts.item
  }
  function render(){
    document.title=t('paper')+' · '+tr(room.title,l)
    setPreference(l)
    canvas.setAttribute('aria-label',t('initialTable'))
    root.querySelector('#toolbar')!.innerHTML=`<div class="brand">${crest}<strong>${t('initialTable')}</strong></div>
      <div class="navGroup"><button data-play>${icon('run',14)} ${t('back3D')}</button></div>
      ${languagePicker(l)}`
    root.querySelector('#drawer>header')!.innerHTML=`${icon('parts')}<h2>${t('paper')}</h2>`
    tip.textContent=t(failed?'noRenderer':'fixedGuide')
    parts.paint(root.querySelector('.drawerBody')!,l)
    rig.redraw()
    parts.locator.resize()
    display()
  }
  bindLanguage(root,lang=>{l=lang;render()})
  viewer.onclick=()=>viewer.close()
  root.onclick=e=>{
    const button=(e.target as Element).closest('button')
    if(!button)return
    const d=button.dataset
    if(d.lang!==undefined){l=Number(d.lang) as Lang;render();return}
    if(d.play!==undefined){
      const u=new URL(location.href)
      u.searchParams.delete('guide');u.searchParams.set('quality','eco')
      u.searchParams.delete('area');u.searchParams.delete('layer')
      if(parts.sku)u.searchParams.set('part',parts.sku)
      else u.searchParams.delete('part')
      if(parts.item?.example)u.searchParams.set('sample',String(parts.index+1))
      else u.searchParams.delete('sample')
      location.assign(u)
      return
    }
    if(d.partPhoto||d.frame==='solo'){
      viewer.innerHTML=`<img alt=""><button aria-label="${t('close')}">${icon('close',22)}</button>`
      const image=viewer.querySelector('img')!
      image.src=parts.image;image.alt=optional(parts.current?.product.title,l)??''
      viewer.showModal()
      return
    }
    parts.act(d);display()
  }
  const sync=()=>{if(!document.getElementById('rotate')?.hasAttribute('open')){
    rig.redraw();parts.locator.resize();display()
  }}
  window.addEventListener('resize',sync)
  // Reproject after native select and search events. Nothing ticks in an
  // idle guide, even with several thousand markers on the current sheet.
  for(const type of ['input','change','keyup','click'])root.addEventListener(type,()=>requestAnimationFrame(display))
  window.addEventListener('keydown',e=>{
    if(typeof __PLAYDROP__!=='undefined'&&__PLAYDROP__)return
    if(e.key==='Escape'&&parts.sku&&!viewer.open){parts.choose(parts.sku);display()}
  })
  render()
  if(params.get('part'))parts.openAt(params.get('part')!,params.get('sample'))
  else if(params.has('area'))parts.browse(params.get('area')!,params.get('layer')??'deck')
  display()
  Object.assign(window,{guide:{parts,bill,rig,failed}})
}
