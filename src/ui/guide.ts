import { optional,tr } from '../i18n/index.ts'
import { Bill,type Lang } from '../core/bill.ts'
import { Railway } from '../core/operation.ts'
import { hasSite,opening } from '../core/opening.ts'
import type { Layout } from '../core/types.ts'
import { room as minase } from '../rooms/01/room.ts'
import { room as alpine } from '../rooms/02/room.ts'
import {room as thai} from '../rooms/08/room.ts'
import thaiPlan from '../rooms/08/plan.generated.json' with {type:'json'}
import thaiPhotos from '../rooms/08/parts.generated.json' with {type:'json'}
import {room as ofoten} from '../rooms/07/room.ts'
import {room as mesa} from '../rooms/06/room.ts'
import ofotenPlan from '../rooms/07/plan.generated.json' with {type:'json'}
import mesaPlan from '../rooms/06/plan.generated.json' with {type:'json'}
import ofotenPhotos from '../rooms/07/parts.generated.json' with {type:'json'}
import mesaPhotos from '../rooms/06/parts.generated.json' with {type:'json'}
import {room as bellcourt} from '../rooms/05/room.ts'
import londonPlan from '../rooms/05/plan.generated.json' with {type:'json'}
import londonPhotos from '../rooms/05/parts.generated.json' with {type:'json'}
import {room as sylt} from '../rooms/04/room.ts'
import {room as forest} from '../rooms/03/room.ts'
import syltPlan from '../rooms/04/plan.generated.json' with {type:'json'}
import forestPlan from '../rooms/03/plan.generated.json' with {type:'json'}
import syltPhotos from '../rooms/04/parts.generated.json' with {type:'json'}
import forestPhotos from '../rooms/03/parts.generated.json' with {type:'json'}
import minasePlan from '../rooms/01/plan.generated.json' with {type:'json'}
import alpinePlan from '../rooms/02/plan.generated.json' with {type:'json'}
import alpinePhotos from '../rooms/02/parts.generated.json'
import { roomAddress,roomPicker,switchLabel,roomFit } from './rooms.ts'
import { PartsPanel } from './parts.ts'
import { PaperView } from './paper-view.ts'
import { messages,preference,setPreference,type Key } from './text.ts'
import { crest,icon } from './marks.ts'
import { languagePicker,bindLanguage } from './languages.ts'

export function ownsSite(room:Layout,key:string){
  return hasSite(room===thai?thaiPlan.items:room===ofoten?ofotenPlan.items:room===mesa?mesaPlan.items:room===bellcourt?londonPlan.items:room===sylt?syltPlan.items:room===forest?forestPlan.items:room===alpine?alpinePlan.items:minasePlan.items,key)
}

export function paperGuide(root:HTMLElement,params:URLSearchParams,failed=false){
  const room=Number(params.get('room'))===8?thai:Number(params.get('room'))===7?ofoten:Number(params.get('room'))===6?mesa:Number(params.get('room'))===5?bellcourt:Number(params.get('room'))===4?sylt:Number(params.get('room'))===3?forest:Number(params.get('room'))===2?alpine:minase
  const layout=room===thai?thaiPlan:room===ofoten?ofotenPlan:room===mesa?mesaPlan:room===bellcourt?londonPlan:room===sylt?syltPlan:room===forest?forestPlan:room===alpine?alpinePlan:minasePlan
  // A canvas with a failed WebGL context cannot always be reused for 2D.
  const canvas=document.createElement('canvas')
  canvas.id='layout'
  document.getElementById('layout')!.replaceWith(canvas)
  let l=preference()
  const t=(key:Key)=>tr(messages[key],l)
  const bill=new Bill(room.products,opening(layout.items))
  const rig=new PaperView(canvas,new Railway(room),layout.photo,layout.bench,
    room===thai?thaiPlan.service:room===ofoten?ofotenPlan.service:room===mesa?mesaPlan.service:room===bellcourt?londonPlan.service:room===sylt?syltPlan.service:room===forest?forestPlan.service:room===alpine?alpinePlan.service:undefined,room===thai?thaiPhotos:room===ofoten?ofotenPhotos:room===mesa?mesaPhotos:room===bellcourt?londonPhotos:room===sylt?syltPhotos:room===forest?forestPhotos:room===alpine?alpinePhotos:undefined)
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
    canvas.setAttribute('aria-label',tr(room.title,l)+' · '+t('initialTable'))
    root.querySelector('#toolbar')!.innerHTML=`<button class="brand" data-rooms aria-haspopup="dialog" aria-label="${switchLabel(l)}">${crest}<strong>${t('initialTable')} · ${room.id}</strong>${icon('fold',14)}</button>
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
    if(d.rooms!==undefined){
      roomPicker(room,l,id=>{
        const u=roomAddress(id)
        u.searchParams.set('guide','1')
        location.assign(u)
      })
      return
    }
    if(d.play!==undefined){
      const u=new URL(location.href)
      u.searchParams.set('room',room.id)
      u.searchParams.delete('guide');u.searchParams.set('quality','eco')
      u.searchParams.delete('space')
      u.searchParams.delete('area');u.searchParams.delete('layer')
      const item=parts.item
      const atSite=parts.locator.mode==='above'&&item?.sku===parts.sku&&!item.example&&!item.moving
      if(parts.sku)u.searchParams.set('part',atSite?item.key:parts.sku)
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
    if(e.key==='Escape'&&parts.sku&&!document.querySelector('dialog[open]')){parts.choose(parts.sku);display()}
  })
  render()
  if(params.get('part'))parts.openAt(params.get('part')!,params.get('sample'))
  else if(params.has('area'))parts.browse(params.get('area')!,params.get('layer')??'deck')
  display()
  if(params.has('space'))roomFit(room,l)
  Object.assign(window,{guide:{parts,bill,rig,failed}})
}
