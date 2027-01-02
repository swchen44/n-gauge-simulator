import {codeOf,languages,tr,type Lang} from '../i18n/index.ts'
import {setPreference} from './text.ts'
import {bindLanguage} from './languages.ts'
import type {Layout} from '../core/types.ts'
import type {Assembly} from '../render/stage.ts'
import {room as minase} from '../rooms/01/room.ts'
import {room as alpine} from '../rooms/02/room.ts'
import {crest,icon} from './marks.ts'
import type {Railway} from '../core/operation.ts'
import {fitTable,spaceLabels} from './space.ts'
import {room as forest} from '../rooms/03/room.ts'
import {room as maeklong} from '../rooms/08/room.ts'
import thaiPhoto from '../rooms/08/cover.generated.json' with {type:'json'}
import {room as ofoten} from '../rooms/07/room.ts'
import {room as mesa} from '../rooms/06/room.ts'
import ofotenPhoto from '../rooms/07/cover.generated.json' with {type:'json'}
import mesaPhoto from '../rooms/06/cover.generated.json' with {type:'json'}
import {room as bellcourt} from '../rooms/05/room.ts'
import londonPhoto from '../rooms/05/cover.generated.json' with {type:'json'}
import {room as sylt} from '../rooms/04/room.ts'
import syltPhoto from '../rooms/04/cover.generated.json' with {type:'json'}
import alishan from '../rooms/03/cover.generated.json' with {type:'json'}
import covers from './room-covers.generated.json' with {type:'json'}

export const switchLabel=(l:Lang)=>tr(['切換房間','Switch rooms'],l)
// Preserve display and language choices. A stock, site or journey belongs
// to the room in which it was selected. A host may disallow replaceState.
export function roomAddress(id:string){
  const url=new URL(location.href)
  for(const k of ['part','area','layer','sample','album','ride','journey','speed','car','view','side','aisle','settings','clean','space','stop','walk','direction','pace','tide','ore','season','snow','aurora','awnings'])
    url.searchParams.delete(k)
  url.searchParams.set('room',id)
  return url
}
const gallery=[
  {place:minase,image:covers['01'],photo:covers.entrance['01'],name:['水瀨川','Minasegawa'],scene:['日本・溪谷車站與朱橋','Japan · Valley station and red bridge']},
  {place:alpine,image:covers['02'],photo:covers.entrance['02'],name:['鷹谷','Falkental'],scene:['瑞士・螺旋山線與鐘堡','Switzerland · Mountain spirals and castle']},
  {place:forest,image:alishan.card,photo:alishan.entry,name:['阿里山','Alishan'],scene:['台灣・森林鐵路與日出','Taiwan · Forest railway and sunrise']},
  {place:sylt,image:syltPhoto.card,photo:syltPhoto.entry,name:['敘爾特','Sylt'],scene:['德國・北海潮汐與運車列車','Germany · Tides and car trains']},
  {place:bellcourt,image:londonPhoto.card,photo:londonPhoto.entry,name:['倫敦・鐘庭','London Bellcourt'],scene:['英國・蒸汽特快與魔法學院','Britain · Steam express and magic college']},
  {place:mesa,image:mesaPhoto.card,photo:mesaPhoto.entry,name:['美國西部・紅岩','Red Mesa'],scene:['新墨西哥州・超級酋長號與 66 號公路','New Mexico · Super Chief and Route 66']},
  {place:ofoten,image:ofotenPhoto.card,photo:ofotenPhoto.entry,name:['極光雪國鐵道','Ofoten'],scene:['挪威・峽灣與極光列車','Norway · Fjord and Northern Lights train']},
  {place:maeklong,image:thaiPhoto.card,photo:thaiPhoto.entry,name:['美功鐵道市場','Mae Klong'],scene:['泰國・收傘市場與渡船','Thailand · Folding market and ferry']}
] as const

// The entrance is independent of the renderer. Only the chosen room gets a
// WebGL context. Its photographs and the plan dialog also work without one.
export function roomEntrance(lang:Lang,choose:(id:string)=>void){
  const main=document.createElement('main')
  main.id='entrance'
  main.setAttribute('aria-labelledby','entranceTitle')
  const options=languages.map(([code,name])=>`<option lang="${code}" value="${code}">${name}</option>`).join('')
  main.innerHTML=`<div class="booking">
    <header>
      <div class="maker">${crest}<span>N Gauge Simulator</span></div>
      <label class="entryLanguage">${icon('language',18)}<span></span>${icon('expand',14)}
        <select id="roomLanguage">${options}</select></label>
    </header>
    <h1 id="entranceTitle"></h1>
    <section class="destinations">${gallery.map(({place:p,photo})=>`
      <button type="button" data-visit="${p.id}">
        <span class="roomPrint">
          <img width="1246" height="784" src="${photo}" alt="" draggable="false">
          <span class="numberPlate">${p.id}</span>
        </span>
        <span class="roomCaption">
          <span class="roomCountry"><i aria-hidden="true"></i><span></span></span>
          <strong></strong>
          <span class="roomSpec">${p.table[0]} × ${p.table[2]} mm <i></i> 1∶${p.scale}</span>
          <span class="depart" aria-hidden="true">
            <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
          </span>
        </span>
      </button>`).join('')}</section>
    <footer><button type="button" data-space aria-haspopup="dialog">${icon('locate',19)}<span></span></button></footer>
  </div>`
  const select=main.querySelector('select')!
  const rooms=main.querySelectorAll<HTMLButtonElement>('[data-visit]')
  const fit=main.querySelector<HTMLButtonElement>('[data-space]')!
  function render(l:Lang){
    lang=l
    select.value=codeOf(l)
    select.setAttribute('aria-label',tr(['語言','Language'],l))
    main.querySelector('.entryLanguage span')!.textContent=languages[l][1]
    document.documentElement.lang=codeOf(l)
    const title=tr(['選擇模型室','Choose a room'],l)
    document.title=title+' ｜ N Gauge Simulator'
    main.querySelector('h1')!.textContent=title
    fit.title=tr(spaceLabels.title,l)
    fit.setAttribute('aria-label',fit.title)
    fit.querySelector('span')!.textContent=fit.title
    rooms.forEach((b,i)=>{
      const {place,name,scene}=gallery[i]
      b.querySelector('strong')!.textContent=tr(name,l)
      b.querySelector('.roomCountry span')!.textContent=tr(scene,l)
      b.setAttribute('aria-label',tr(['進入房間','Enter room'],l)+' '+place.id+' · '+tr(name,l)+' · '+tr(scene,l)+' · '+b.querySelector('.roomSpec')!.textContent)
    })
  }
  render(lang)
  bindLanguage(main,l=>{setPreference(l);render(l)})
  fit.onclick=()=>roomFit(minase,lang)
  function enter(i:number){
    if(!main.isConnected||document.querySelector('dialog[open]'))return
    document.removeEventListener('keydown',key)
    main.remove()
    choose(gallery[i].place.id)
  }
  rooms.forEach((b,i)=>{b.onclick=()=>enter(i)})
  function key(e:KeyboardEvent){
    if(e.target===select||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||document.querySelector('dialog[open]'))return
    if(/^[1-9]$/.test(e.key)&&Number(e.key)<=rooms.length){
      e.preventDefault()
      enter(Number(e.key)-1)
      return
    }
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault()
      const i=Array.from(rooms).findIndex(b=>b===document.activeElement)
      const tracks=getComputedStyle(main.querySelector('.destinations')!).gridTemplateColumns.split(' ').length
      const columns=tracks
      const row=i<0?0:i+(e.key==='ArrowUp'?-columns:columns)
      rooms[(row+rooms.length)%rooms.length].focus()
      return
    }
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      const i=Array.from(rooms).findIndex(b=>b===document.activeElement)
      const next=i<0?(e.key==='ArrowLeft'?0:rooms.length-1):i+(e.key==='ArrowLeft'?-1:1)
      rooms[(next+rooms.length)%rooms.length].focus()
    }
  }
  document.addEventListener('keydown',key)
  document.body.append(main)
}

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
