import {centered,placed,roomSpace,spaceCheck,validSpace,type Space} from '../core/space.ts'
import type {Layout} from '../core/types.ts'
import type {Railway} from '../core/operation.ts'
import {tr,type Lang} from '../i18n/index.ts'
import photo01 from '../rooms/01/plan.generated.json' with {type:'json'}
import photo08 from '../rooms/08/plan.generated.json' with {type:'json'}
import photo07 from '../rooms/07/plan.generated.json' with {type:'json'}
import photo06 from '../rooms/06/plan.generated.json' with {type:'json'}
import photo05 from '../rooms/05/plan.generated.json' with {type:'json'}
import photo04 from '../rooms/04/plan.generated.json' with {type:'json'}
import photo03 from '../rooms/03/plan.generated.json' with {type:'json'}
import photo02 from '../rooms/02/plan.generated.json' with {type:'json'}
import {drawFloor,floorView,measure,type View} from './floor.ts'
import {icon} from './marks.ts'

export const spaceLabels={
  title:['家中試擺','Try the table at home'],
  table:['模型桌','Model table'],
  width:['室內寬','Room width'],depth:['室內深','Room depth'],
  reserve:['右牆預留','Right wall strip'],aisle:['希望的走道寬','Desired aisle'],
  left:['距左牆','From left wall'],back:['距後牆','From rear wall'],
  turn:['轉向 90°','Turn 90°'],centre:['置中','Centre table'],reset:['還原展間','Reset to showroom'],
  drag:['拖曳模型桌，或用方向鍵微調。','Drag the table or use the arrow keys.'],
  closest:['最小餘隙','Smallest gap'],clash:['超出可用空間','Outside usable space'],
  short:['走道未達設定值','Aisle below target'],
  need:['所需空間','Space needed'],
  invalid:['請檢查尺寸。右牆預留須小於室內寬。','Check the dimensions. The right strip must be narrower than the room.'],
  how:['依矩形外框量四側。斜線區沿整面右牆預留，淺綠區為希望的走道寬。請另查門扇、抽屜與檢修空間。','Gaps use the rectangular frame. Hatching reserves the full right side. Pale green shows your aisle. Check doors, drawers and service access separately.'],
  sill:['鷹谷右牆的窗台凸出 165.5 mm。','The Falkental window sill projects 165.5 mm.']
} as const
type Field='width'|'depth'|'reserve'|'aisle'|'left'|'back'
const fields:Field[]=['width','depth','reserve','aisle','left','back']
const recent=new Map<string,Space>()

export function fitTable(rooms:Layout[],current:Layout,l:Lang,rail?:Railway){
  const t=(key:keyof typeof spaceLabels)=>tr(spaceLabels[key],l)
  const before=rail?.paused
  if(rail)rail.paused=true
  let room=current,p=recent.get(current.id)??roomSpace(current)
  const d=document.createElement('dialog')
  d.id='space'
  d.setAttribute('aria-labelledby','spaceTitle')
  d.innerHTML=`<header>
    <h2 id="spaceTitle">${icon('rooms',20)}${t('title')}</h2>
    <select aria-label="${t('table')}">${rooms.map(r=>`<option value="${r.id}">${r.id} · ${tr(r.title,l)}</option>`).join('')}</select>
    <button data-dismiss autofocus aria-label="${tr(['關閉','Close'],l)}">${icon('close',23)}</button>
  </header>
  <main>
    <section>
      <div class="spaceDrawing"><canvas tabindex="0" aria-label="${t('drag')}"></canvas></div>
      <div class="spaceTools">
        <button data-turn>${icon('reset',18)}${t('turn')}</button>
        <button data-centre>${icon('locate',18)}${t('centre')}</button>
        <button data-export>${icon('export',17)}${tr(['下載 PNG','Save PNG'],l)}</button>
      </div>
    </section>
    <aside>
      <div class="spaceReadout" role="status"></div>
      <div class="spaceForm">${fields.map(k=>`<label>${t(k)}<input type="number" inputmode="decimal" step="any" data-space-key="${k}" required></label>`).join('')}</div>
      <p>${t('drag')} ${t('how')} <span>${t('sill')}</span></p>
      <button data-restore>${t('reset')}</button>
    </aside>
  </main>`
  const canvas=d.querySelector('canvas')!,select=d.querySelector('select')!,g=canvas.getContext('2d')!
  const save=d.querySelector<HTMLButtonElement>('[data-export]')!
  const readout=d.querySelector<HTMLElement>('.spaceReadout')!
  const inputs=fields.map(k=>d.querySelector<HTMLInputElement>(`[data-space-key="${k}"]`)!)
  const photo=new Image()
  let view:View,drag:{id:number,x:number,y:number,start:Space}|undefined
  function paint(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(w<1||h<1)return
    const density=Math.min(window.devicePixelRatio||1,2)
    const cw=Math.round(w*density),ch=Math.round(h*density)
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    g.setTransform(cw/w,0,0,ch/h,0,0)
    if(!view||!drag)view=floorView(room,p,w,h)
    drawFloor(g,w,h,room,p,photo,view)
  }
  function display(skip?:HTMLInputElement){
    const state=spaceCheck(room,p)
    const {gaps,least,needed,short,overlap,width,depth}=state
    const message=overlap?t('clash'):short?t('short'):t('closest')
    const value={...p,...gaps}
    for(const [i,k] of fields.entries()){
      if(inputs[i]!==skip)inputs[i].value=measure(value[k])
    }
    readout.dataset.warn=overlap?'error':short?'short':'no'
    readout.innerHTML=`<strong>${message} <b>${measure(least)} mm</b></strong>
      <small>${t('table')} <b>${width} × ${depth} mm · ${p.turn*90}°</b></small>
      <small>${t('need')} <b>${needed.map(measure).join(' × ')} mm</b></small>`
    save.disabled=false
    canvas.setAttribute('aria-description',Object.values(gaps).map(measure).join(' / ')+' mm')
    paint()
  }
  function load(){
    select.value=room.id
    d.querySelector<HTMLElement>('aside p span')!.hidden=room.id!=='02'
    photo.src=room.id==='08'?photo08.photo:room.id==='07'?photo07.photo:room.id==='06'?photo06.photo:room.id==='05'?photo05.photo:room.id==='04'?photo04.photo:room.id==='03'?photo03.photo:room.id==='02'?photo02.photo:photo01.photo
    display()
  }
  photo.onload=paint
  select.onchange=()=>{
    // Compare both layouts in the same measured room. Do not swap the live
    // trains or the 3D scene while comparing tables.
    room=rooms.find(r=>r.id===select.value)!
    load()
  }
  for(const input of inputs){
    input.oninput=()=>{
      const [width,depth,reserve,aisle,left,back]=inputs.map(el=>el.valueAsNumber)
      const next={...p,width,depth,reserve,aisle}
      const values=[width,depth,reserve,aisle,left,back]
      if(!validSpace(next)||!values.every(q=>Number.isSafeInteger(Math.round(100*q)))){
        readout.dataset.warn='error'
        readout.textContent=t('invalid')
        save.disabled=true
        return
      }
      p=width!==p.width||depth!==p.depth||reserve!==p.reserve?
        centered(next):placed(next,room,left,back)
      display(input)
    }
    input.onchange=()=>{if(!save.disabled)display()}
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||!view)return
    const {width,depth}=spaceCheck(room,p)
    if(Math.abs((e.offsetX-view.x)/view.u-p.x)>width/2||Math.abs((e.offsetY-view.y)/view.u-p.z)>depth/2)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:p}
  }
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    p={...p,x:drag.start.x+Math.round((e.clientX-drag.x)/view.u),z:drag.start.z+Math.round((e.clientY-drag.y)/view.u)}
    display()
  }
  canvas.onlostpointercapture=()=>{drag=undefined;paint()}
  canvas.onkeydown=e=>{
    const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
    const dz=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
    if(!dx&&!dz)return
    e.preventDefault()
    const step=e.shiftKey?1:10
    p={...p,x:p.x+dx*step,z:p.z+dz*step}
    display()
  }
  d.onclick=e=>{
    const b=(e.target as Element).closest('button')
    if(e.target===d||b?.hasAttribute('data-dismiss'))d.close()
    else if(b?.hasAttribute('data-turn')){p={...p,turn:(p.turn+1)%4};display()}
    else if(b?.hasAttribute('data-centre')){p=centered(p);display()}
    else if(b?.hasAttribute('data-restore')){p=roomSpace(room);display()}
  }
  const observer=new ResizeObserver(()=>{drag=undefined;paint()})
  observer.observe(canvas)
  d.onclose=()=>{
    recent.set(current.id,p)
    observer.disconnect();photo.onload=null;d.remove()
    if(rail&&before!==undefined)rail.paused=before
  }
  save.onclick=async()=>{
    if(!photo.naturalWidth)await photo.decode()
    const image=document.createElement('canvas')
    image.width=2000;image.height=1496
    const ctx=image.getContext('2d')!
    ctx.scale(2,2)
    ctx.fillStyle='#143a32';ctx.fillRect(0,0,1000,748)
    ctx.fillStyle='#fffcf0';ctx.font='600 20px system-ui, sans-serif'
    ctx.fillText(tr(room.title,l)+'   /   '+t('title'),25,36,722)
    ctx.textAlign='right';ctx.fillText(`${p.width} × ${p.depth}  mm`,976,36,200)
    ctx.save();ctx.translate(0,54);drawFloor(ctx,1000,584,room,p,photo);ctx.restore()
    const {width,depth,needed}=spaceCheck(room,p)
    ctx.textAlign='left';ctx.font='16px system-ui, sans-serif'
    ctx.fillText(t('table')+`   ${width} × ${depth} mm     ${p.turn*90}°    /    `+t('need')+'   '+needed.map(measure).join(' × ')+' mm',24,666,948)
    ctx.fillText(t('reserve')+'   '+p.reserve+' mm    /    '+t('aisle')+'   '+p.aisle+' mm',24,696,948)
    ctx.font='14px system-ui, sans-serif';ctx.fillStyle='#ebd6ac';ctx.fillText(t('how'),24,727,948)
    const a=document.createElement('a')
    a.download=`N-${room.id}-${p.width}x${p.depth}-${p.turn*90}.png`
    a.href=image.toDataURL('image/png')
    a.click()
  }
  document.body.append(d)
  d.showModal()
  load()
}
