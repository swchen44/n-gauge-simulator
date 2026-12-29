import {stops,letter,leave,plan as P} from './layout.js'
import {makeModel,end,signal,hold,position} from './scene.js'
import {anchors,technicalPages,materialCSV,design} from './reference.js'

const $=sel=>document.querySelector(sel)
const all=sel=>Array.from(document.querySelectorAll(sel))
const on=(sel,fn)=>all(sel).forEach(button=>button.addEventListener('click',fn))
const ids=['album','model','study']
const angles=['exterior','hall','street','left','gate','academy']
const views={table:'模型桌全景',free:'自由視角',exterior:'鐘庭站前廣場',hall:'拱棚下的月台',roof:'月台俯視',
  street:'麵包巷散步',viaduct:'九孔高架橋',wheel:'伯爵宮大摩天輪',left:'星潮號 · 左窗',right:'星潮號 · 右窗',
  river:'泰晤士河橋',gate:'紅球報時所',academy:'星潮魔法學院站',steps:'通往天文台的階梯',journey:'星潮號 · 試乘'}
const photos=JSON.parse($('#plates').textContent)
const urls=stops.map(({id})=>{
  const data=atob(photos[id])
  const bytes=new Uint8Array(data.length)
  for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
  return URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
})
const box=$('#lightbox'),seek=$('#seek')
const picture=$('#photo'),large=$('#lightbox img')
let page='',selected=1,model,ready=false,attempted=false,angle='table',lastIndex=-1
function caption(s,i){
  return `<div class="serial"><span>沿線　${letter(i+1)} / 06</span><span class="time">${s.time}</span></div>
    <h2>${s.label}</h2><div class="subtitle" lang="en">${s.en}</div>
    <p>${s.story}</p><p class="observe">${s.detail}</p>`
}
function printBook(){
  const pages=stops.map((s,i)=>`<div class="leaf">
    <div class="running"><b>鐘庭車站與星潮號</b><span>BELLCOURT RAILWAY　·　LONDON 1905</span></div>
    <div class="pair"><img src="${urls[i]}" alt="${s.label}"><article>${caption(s,i)}</article></div>
    <div class="credit"><strong>${anchors[i][0]}</strong> <span>${anchors[i][1]}</span></div>
  </div>`)
  for(const [title,note,content] of technicalPages())pages.push(`<div class="leaf technical">
    <div class="running"><b>${title}</b><span>${note}</span></div><div>${content}</div></div>`)
  $('#paper').innerHTML=pages.map((p,i)=>`<div class="sheet">${p}<div class="folio"><span>ROOM 05　·　${i<6?'AI 概念圖　/　原創虛構鐵道':'設計審查　/　初步尺寸與選件'}</span><b>${letter(i+1)}　/　${letter(pages.length)}</b></div></div>`).join('')
}
function stamp(i){
  if(i===lastIndex)return
  lastIndex=i
  for(const el of all('[data-stop]'))el.setAttribute('aria-pressed',String(+el.dataset.stop===i))
}
function choose(i){
  selected=(i+stops.length)%stops.length
  const s=stops[selected]
  picture.src=large.src=urls[selected]
  picture.alt=large.alt=s.label+' · 1905 英國 N 規概念圖'
  $('#story').innerHTML=caption(s,selected)
  $('#look').textContent=s.view+'　↗'
  $('#lightbox span').textContent=letter(selected+1)+'　'+s.label+'　·　概念圖'
  stamp(selected)
}
function showModel(){
  if(!attempted){
    attempted=true
    try {
      model=makeModel($('#viewport canvas'),$('#reflection'),{state})
      ready=true
    }catch(error){
      console.error(error)
      $('#nowebgl').hidden=false
      all('#controls button,#controls input').forEach(el=>el.disabled=true)
    }
  }
  if(ready)model.show(true)
}
function change(id,reset=true){
  if(!ids.includes(id))id='album'
  if(page!==id){
    page=id
    if(id!=='model')model?.show(false)
    for(const name of ids)$('#'+name).hidden=name!==page
    for(const b of all('[data-page]')){
      if(b.dataset.page===page)b.setAttribute('aria-current','page')
      else b.removeAttribute('aria-current')
    }
    if(id==='album')choose(selected)
    if(id==='model')showModel()
    window.scrollTo(0,0)
  }
  if(reset&&location.hash!=='#'+id)history.replaceState(null,'','#'+id)
}
function visit(i){
  choose(i)
  change('model')
  model?.preset(angles[i],i)
}
function state({mode,progress,walk,advancing,roof,focus}){
  if(angle!==mode){
    $('#hint').textContent=mode==='street'?'拖曳轉身　·　滾輪縮放　·　W / S 前後走　·　雙擊回正':
      mode==='left'||mode==='right'?'拖曳看窗外　·　滾輪縮放　·　雙擊回正':
      mode==='journey'?'試乘自動取景　·　按暫停或拖動進度條檢視途中細節':
      '單指或左鍵旋轉　·　雙指或右鍵平移　·　捏合或滾輪縮放　·　空白鍵播放'
  }
  angle=mode
  const strolling=mode==='street'
  let p=strolling?walk:(progress-leave)/(end-leave)
  seek.setAttribute('aria-label',strolling?'散步進度':'試乘進度')
  if(Number(seek.value)!==Math.round(p*1000))seek.value=String(Math.round(p*1000))
  $('#position').textContent=Math.round(p*100)+'%'
  const play=$('#play')
  play.textContent=advancing?'暫停':p>=.999?'重播':strolling?'散步':p>0?'續行':'行車'
  play.setAttribute('aria-pressed',String(advancing))
  $('[data-mode="roof"]').textContent=roof?'掀開拱棚':'蓋回拱棚'
  for(const btn of all('[data-mode]')){
    const pressed=btn.dataset.mode==='roof'?!roof:btn.dataset.mode===mode
    btn.setAttribute('aria-pressed',String(pressed))
  }
  $('#camera').textContent=views[mode]
  if(mode==='journey'){
    selected=focus
    stamp(focus)
  }
  const s=position(progress),t=progress-signal
  const at=mode==='journey'?stops[focus].label:''
  const event=t<0?'':t<49?'13:00　紅球落下':t<76?'等一拍…':t<137?'倒影上升':t<hold?'星孔對準了！':''
  const moment=strolling?'步行 '+(walk*730*P.scale/1000).toFixed(0)+' m':
    mode==='free'?'按「全桌」復位':mode==='right'||mode==='journey'?event||at:
    mode==='left'?s<1600?'倫敦鐘庭':s<2200?'伯爵宮大摩天輪':s<2900?'西敏宮鐘塔':s<3173?'星拱':'學院站':''
  $('#moment').textContent=moment
}

$('#study').innerHTML=design()
for(const strip of all('.stops')){
  strip.innerHTML=stops.map((s,i)=>`<button data-stop="${i}" aria-label="${s.label}">
    <img src="${urls[i]}" alt=""><span><small>${letter(i+1)}</small>${s.name}</span>
  </button>`).join('')
}
printBook()
choose(selected)
change(location.hash.slice(1),false)
on('[data-page]',e=>change(e.currentTarget.dataset.page))
on('[data-stop]',e=>{
  const i=+e.currentTarget.dataset.stop
  if(page==='model')visit(i)
  else choose(i)
})
on('#study [data-visit]',e=>visit(+e.currentTarget.dataset.visit))
on('#plate',()=>box.showModal())
on('#close',()=>box.close())
on('.prev',()=>choose(selected-1))
on('.next',()=>choose(selected+1))
on('#look',()=>visit(selected))
on('#start',()=>model?.preset('journey'))
on('#play',()=>model?.play())
on('[data-mode]',e=>{
  const name=e.currentTarget.dataset.mode
  if(name==='roof'){selected=1;stamp(1);return model?.toggleRoof()}
  const stop={street:2,viaduct:2,wheel:2,steps:5,river:3,replay:4}[name]
  if(stop!==undefined){selected=stop;stamp(stop)}
  model?.preset(name,stop)
})
seek.addEventListener('input',()=>model?.seek(+seek.value/1000))
on('#print',()=>window.print())
on('#download',()=>{
  const el=document.createElement('a')
  el.href=URL.createObjectURL(new Blob(['\uFEFF',materialCSV()],{type:'text/csv;charset=utf-8'}))
  el.download='Bellcourt-05-parts.csv'
  el.click()
  setTimeout(()=>URL.revokeObjectURL(el.href),1000)
})
window.addEventListener('hashchange',()=>change(location.hash.slice(1),false))
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target===seek)return
  if((e.key==='Enter'||e.key===' ')&&e.target.hasAttribute('data-visit')){
    e.preventDefault()
    visit(Number(e.target.dataset.visit))
  }else if(page==='album'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
    e.preventDefault()
    choose(selected+(e.key==='ArrowRight'?1:-1))
  }else if(page==='model'){
    if(e.key===' '&&!e.target.closest('button')){
      e.preventDefault()
      model?.play()
    }
    if(e.key==='Escape')model?.preset('table')
    if(angle==='street'&&['ArrowUp','ArrowDown','w','s','W','S'].includes(e.key)){
      e.preventDefault()
      model?.seek((+seek.value+(['w','W','ArrowUp'].includes(e.key)?22:-22))/1000)
    }
  }
})
document.addEventListener('visibilitychange',()=>{
  if(page==='model')model?.show(!document.hidden)
})
