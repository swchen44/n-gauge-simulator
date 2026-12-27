import {tr,type Lang} from '../i18n/index.ts'
import type {Layout} from '../core/types.ts'
import type {Assembly} from '../render/stage.ts'
import {room as minase} from '../rooms/01/room.ts'
import {room as alpine} from '../rooms/02/room.ts'
import {crest,icon} from './marks.ts'
import type {Railway} from '../core/operation.ts'
import {fitTable,spaceLabels} from './space.ts'
import covers from './room-covers.generated.json' with {type:'json'}

export const switchLabel=(l:Lang)=>tr(['切換房間','Switch rooms'],l)
// Preserve display and language choices. A stock, site or journey belongs
// to the room in which it was selected. A host may disallow replaceState.
export function roomAddress(id:string){
  const url=new URL(location.href)
  for(const k of ['part','area','layer','sample','album','ride','journey','speed','car','view','side','aisle','settings','clean','space'])
    url.searchParams.delete(k)
  url.searchParams.set('room',id)
  return url
}
const gallery=[
  {place:minase,image:covers['01'],scene:['日本・溪谷車站與朱橋','Japan · Valley station and red bridge']},
  {place:alpine,image:covers['02'],scene:['瑞士・螺旋山線與鐘堡','Switzerland · Mountain spirals and castle']}
] as const

export function labelRoom(room:Layout,l:Lang){
  const title=tr(room.title,l)
  document.title=title+' ｜ N '+room.id
  document.getElementById('layout')!.setAttribute('aria-label',title+' 1:'+room.scale)
  return title
}

// Let input and paint run between assembly passes. A background browser can
// coalesce chained timers into minute-long waits, even for a zero delay.
function nextPass(){
  const {port1,port2}=new MessageChannel()
  return new Promise<void>(resolve=>{
    port1.onmessage=()=>{port1.close();port2.close();resolve()}
    port2.postMessage(0)
  })
}

// Keep the postcard up until a full frame has been submitted. The progress
// bar measures completed scenery and light passes, not elapsed time.
export function prepareRoom(room:Layout,l:Lang,build:(progress:Assembly)=>void){
  const view=gallery.find(x=>x.place===room)!
  const panel=document.createElement('div')
  panel.id='arrival'
  panel.setAttribute('role','status')
  const title=labelRoom(room,l)
  const label=tr(['佈置模型中','Setting up the layout'],l)
  panel.innerHTML=`<figure><img alt="" width="640" height="320" draggable="false" src="${view.image}">
    <figcaption>${crest}<div><small>N° ${room.id} · ${tr(view.scene,l)}</small>
    <strong>${title}</strong></div></figcaption>
    <footer><span>${label}</span>
      <i role="progressbar" aria-label="${label}" aria-valuenow="0"></i><span>1∶${room.scale}</span></footer></figure>`
  document.body.append(panel)
  const bar=panel.querySelector('i')!
  const progress:Assembly=done=>{
    bar.setAttribute('aria-valuenow',String(Math.round(100*done)))
    bar.style.setProperty('--complete',String(done))
    return nextPass()
  }
  // Prefer two paints with the cover visible. Embedded views can suspend
  // animation callbacks before reporting that the document is hidden.
  let started=false
  const start=()=>{
    if(started)return
    started=true
    clearTimeout(fallback)
    build(progress)
  }
  const fallback=setTimeout(start,180)
  const show=()=>{
    if(document.hidden)start()
    else if(!started)requestAnimationFrame(()=>requestAnimationFrame(start))
  }
  panel.querySelector('img')!.decode().then(show,show)
}

export const roomFit=(current:Layout,l:Lang,rail?:Railway)=>fitTable(gallery.map(t=>t.place),current,l,rail)
export function roomPicker(current:Layout,l:Lang,select:(id:string)=>void,rail?:Railway){
  const d=document.createElement('dialog')
  d.id='rooms'
  d.setAttribute('aria-labelledby','roomsTitle')
  const close=tr(['關閉','Close'],l)
  d.innerHTML=`<header>${icon('rooms',26)}<h2 id="roomsTitle">${switchLabel(l)}</h2>
    <button data-space aria-haspopup="dialog">${icon('locate',18)}${tr(spaceLabels.title,l)}</button>
    <button autofocus aria-label="${close}" data-dismiss>${icon('close',23)}</button></header>
    <section>${gallery.map(({place:p,image,scene})=>{
      const selected=p.id===current.id
      return `<button data-visit="${p.id}" aria-current="${selected}">
       <img width="560" height="280" src="${image}" alt="" draggable="false">
       <span class="roomNo">${p.id}</span>
       <strong>${tr(p.title,l)}</strong>
       <span class="roomPlace">${tr(scene,l)}</span>
       <span class="roomSize">${p.table[0]} × ${p.table[2]} mm &nbsp; · &nbsp; 1∶${p.scale}</span>
       <span class="visitLabel">${selected?tr(['目前房間','Current room'],l):tr(['進入房間','Enter room'],l)+icon('next',16)}</span>
      </button>`
    }).join('')}</section>`
  d.onclick=e=>{
    const b=(e.target as Element).closest('button')
    if(e.target===d||b?.hasAttribute('data-dismiss'))d.close()
    if(b?.hasAttribute('data-space')){roomFit(current,l,rail);return}
    const id=b?.dataset.visit
    if(!id)return
    d.close()
    if(id!==current.id)select(id)
  }
  d.onclose=()=>d.remove()
  document.body.append(d)
  d.showModal()
}
