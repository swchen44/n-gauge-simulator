import {tr,type Lang} from '../i18n/index.ts'
import {currentJourney} from '../core/launch.ts'
import type {Railway} from '../core/operation.ts'
import {icon} from './marks.ts'
import photographs from '../rooms/02/journeys.generated.json' with {type:'json'}

import thai from '../rooms/08/journeys.generated.json' with {type:'json'}
import ofoten from '../rooms/07/journeys.generated.json' with {type:'json'}
import mesa from '../rooms/06/journeys.generated.json' with {type:'json'}
import london from '../rooms/05/journeys.generated.json' with {type:'json'}
import sylt from '../rooms/04/journeys.generated.json' with {type:'json'}
import forest from '../rooms/03/journeys.generated.json' with {type:'json'}
const prints:Record<string,string>={...photographs,...forest,...sylt,...london,...mesa,...ofoten,...thai}
export const journeyLabels={
  title:['山線之旅','Alpine journeys'],
  resume:['回到我的列車','Return to my trains'],
  help:['選一個場景開始駕駛。保留此分頁，隨時從這裡回到原來的列車。','Choose a scene to drive. You can return here to resume your original trains in this tab.']
} as const

const title=(r:Railway,l:Lang)=>tr(r.layout.id==='08'?['美功之旅','Mae Klong journeys']:r.layout.id==='07'?['北境之旅','Arctic journeys']:r.layout.id==='06'?['西部之旅','Western journeys']:r.layout.id==='05'?['鐘庭之旅','Bellcourt journeys']:r.layout.id==='04'?['北海之旅','North Sea journeys']:journeyLabels.title,l)
export function tripButton(r:Railway,l:Lang){
  if(!r.layout.journeys?.length)return ''
  const id=currentJourney(r)
  const name=title(r,l)
  return `<div class="tripTools">
    <button class="keepsake trips" data-do="journeys" aria-haspopup="dialog">
      ${icon('map',17)}${name} <small>${r.layout.journeys.length}</small>${icon('next',13)}
    </button>
    ${id?`<button class="keepsake tripHome" data-do="return">${icon('reset',17)}${tr(journeyLabels.resume,l)}</button>`:''}
  </div>`
}

export function tripPicker(r:Railway,l:Lang,select:(id:string)=>void){
  if(!r.layout.journeys?.length)return
  const d=document.createElement('dialog'),id=currentJourney(r)
  d.id='excursions'
  d.setAttribute('aria-labelledby','tripHeading')
  d.setAttribute('aria-describedby','tripHelp')
  d.innerHTML=`<header>${icon('map',25)}<h2 id="tripHeading">${title(r,l)}</h2>
    ${id?`<button class="tripHome" data-trip="return">${icon('reset',16)}${tr(journeyLabels.resume,l)}</button>`:''}
    <button data-dismiss autofocus aria-label="${tr(['關閉','Close'],l)}">${icon('close',24)}</button></header>
    <p id="tripHelp">${tr(journeyLabels.help,l)}</p>
    <section>${r.layout.journeys.map(q=>{
      const target=q.starts?.find(t=>t.circuit===q.line)??r.layout.traffic.find(t=>t.circuit===q.line)!
      const m=r.model(target.stock)
      return `<button data-trip="${q.id}" aria-current="${id===q.id}" style="--signal:${m.livery}">
       <img height="187" width="344" alt="" src="${prints[q.id]}" draggable="false">
       <span>${q.line}</span>
       <strong>${tr(q.title,l)}</strong>
       <small>${tr(m.title,l)}</small>
      </button>`
    }).join('')}</section>`
  // Only the overlay owns this pause. Restore it before saving the train
  // state, even if the player came here with the controller already paused.
  const wasPaused=r.paused
  r.paused=true
  let target:string|undefined
  d.onclick=e=>{
    const button=(e.target as Element).closest('button')
    if(button?.dataset.trip)target=button.dataset.trip
    if(button||e.target===d)d.close()
  }
  d.onclose=()=>{
    d.remove()
    r.paused=wasPaused
    if(target)select(target)
  }
  document.body.append(d)
  d.showModal()
}
