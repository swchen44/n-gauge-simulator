import { carName,tr,optional } from '../i18n/index.ts'
import type { CameraRig } from '../render/camera.ts'
import type { Lang } from '../core/bill.ts'
import { messages,type Key } from './text.ts'
import { icon } from './marks.ts'

const serif='"Yu Mincho","Noto Serif CJK TC","PMingLiU","Times New Roman",serif'
const bold='"Segoe UI","Microsoft JhengHei","Noto Sans TC",sans-serif'
const pad=(n:number)=>String(n).padStart(2,'0')
function stamp(g:CanvasRenderingContext2D,x:number,y:number,radius:number,station:string,date:string){
  g.save()
  g.translate(x,y)
  g.scale(radius/76,radius/76)
  g.rotate(-.124)
  g.lineJoin='round'
  g.fillStyle=g.strokeStyle='#9d321f'
  g.globalAlpha=.92
  for(const radius of [74,69]){
    g.beginPath()
    g.arc(0,0,radius,0,Math.PI*2)
    g.lineWidth=radius===74?3:1.4
    g.stroke()
  }
  g.lineWidth=2.4
  g.textAlign='center'
  g.font='bold 21px '+serif
  g.fillText(station,0,-35,83)
  g.beginPath()
  g.moveTo(-63,4)
  for(const [x,y] of [[-39,-18],[-27,-7],[-6,-31],[11,-15],[21,-23],[55,3]])g.lineTo(x,y)
  g.moveTo(-18,-17);g.lineTo(-11,-16);g.lineTo(-6,-20);g.lineTo(1,-17);g.lineTo(6,-19)
  g.moveTo(-66,13);g.lineTo(66,13)
  g.moveTo(-59,34);g.lineTo(59,34)
  g.stroke()
  g.beginPath();g.arc(36,-20,6,0,2*Math.PI);g.fill()
  for(const x of [-51,-16,19]){
    g.fillRect(x,-2,32,12)
    for(let i=0;i<5;i++){
      g.fillStyle='#f8f3df';g.fillRect(x+3+i*5.7,1,3.5,4);g.fillStyle='#9d321f'
    }
  }
  g.font='bold 16px Consolas,monospace'
  g.fillText(date,0,29,96)
  g.font='bold 13px '+bold
  g.fillText('N   G A U G E',0,51,75)
  g.restore()
}
// The room and the train at shutter time, irrespective of how far they
// travel while the player writes their message.
function card(frame:HTMLCanvasElement,rig:CameraRig,lang:Lang,canvas:HTMLCanvasElement){
  const {layout,active:t}=rig.rail
  const loc=(key:Key)=>tr(messages[key],lang)
  const train=optional(t?.stock.title,lang)
  const position=t&&rig.mode==='window'?carName(t.chosenCar+1,lang)+
    '  /  '+loc(rig.side>0?'rightWindow':'leftWindow'):undefined
  const subject=rig.mode==='orbit'?optional(rig.activeShot?.name,lang):loc(rig.mode)
  const title=rig.mode==='orbit'?tr(layout.title,lang):train??tr(layout.title,lang)
  const details=[rig.mode==='orbit'?train:tr(layout.title,lang),subject,position].filter(Boolean).join('    ·    ')
  const time=new Date()
  const date=[time.getFullYear(),pad(time.getMonth()+1),pad(time.getDate())].join('.')
  const name='N-'+layout.id+'-'+date+'-'+[time.getHours(),time.getMinutes(),time.getSeconds()].map(pad).join('')
  const w=frame.width,border=Math.round(w*.018),h=frame.height
  const upright=h>w*.96,span=upright?856:1400
  const unit=w/span
  canvas.width=w+2*border;canvas.height=h+border+Math.ceil(179*unit)
  const g=canvas.getContext('2d')!
  g.fillStyle='#f8f3df'
  g.fillRect(0,0,canvas.width,canvas.height)
  g.drawImage(frame,border,border)
  g.translate(border,border+h);g.scale(unit,unit)
  g.fillStyle='#bc592e';g.fillRect(9,36,7,94)
  g.save()
  g.strokeStyle='#b7ac91';g.lineWidth=1.7;g.setLineDash([4,6])
  g.beginPath();g.moveTo(span-217,23);g.lineTo(span-217,153);g.stroke()
  g.restore()
  g.fillStyle='#736748'
  g.font='600 22px '+bold
  if(!upright){
    g.fillText('N° '+layout.id+'    /    1∶'+layout.scale,42,126)
    g.fillStyle='#8e795a'
    g.fillRect(220,107,1.4,21)
  }else g.font='600 26px '+bold
  g.fillStyle='#4b6358'
  g.fillText(details,upright?42:245,126,upright?574:897)
  stamp(g,span-105,88,77,layout.postmark??tr(layout.title,lang),date)
  const draw=(caption:string)=>{
    g.fillStyle='#f8f3df';g.fillRect(31,2,span-261,98)
    g.fillStyle='#143f35'
    g.font='bold 51px '+serif
    g.fillText(caption.trim()||title,40,78,span-291)
  }
  draw('')
  return {name,title,draw}
}

export class Postcard {
  dialog=document.createElement('dialog')
  constructor(){
    this.dialog.id='souvenir'
    document.body.appendChild(this.dialog)
    this.dialog.addEventListener('click',e=>{
      if(e.target===this.dialog)this.dialog.close()
    })
    this.dialog.onclose=()=>this.dialog.replaceChildren()
  }
  open(rig:CameraRig,lang:Lang){
    const dlg=this.dialog
    if(dlg.open)return
    const t=(key:Key)=>tr(messages[key],lang)
    const frame=rig.stage.photograph(rig.rail.time)
    const print=document.createElement('canvas')
    const {name,title,draw}=card(frame,rig,lang,print)
    dlg.setAttribute('aria-label',t('keepsake'))
    dlg.innerHTML=`<section>
      <header><button data-kind="postcard" aria-pressed="true">${t('postcard')}</button>
      <button data-kind="photo" aria-pressed="false">${t('print')}</button>
      <button class="dismiss" title="${t('close')}" aria-label="${t('close')}">${icon('close')}</button></header>
      <figure></figure><footer><label>${t('lineOfText')}<input maxlength="40"></label><small></small>
      <button class="dark" data-save>${icon('export',17)}${t('savePNG')}</button></footer>
      <output hidden>${t('photoError')}</output></section>`
    const figure=dlg.querySelector('figure')!,input=dlg.querySelector('input')!
    const error=dlg.querySelector('output')!
    const choose=(original:boolean)=>{
      const active=original?frame:print
      for(const b of dlg.querySelectorAll<HTMLButtonElement>('[data-kind]'))
        b.setAttribute('aria-pressed',String((b.dataset.kind==='photo')===original))
      figure.replaceChildren(active)
      dlg.querySelector('label')!.hidden=original
      dlg.querySelector('small')!.textContent=active.width+' × '+active.height
      error.hidden=true
    }
    input.placeholder=title
    input.oninput=()=>draw(input.value)
    dlg.querySelector<HTMLButtonElement>('.dismiss')!.onclick=()=>dlg.close()
    for(const b of dlg.querySelectorAll<HTMLButtonElement>('[data-kind]'))b.onclick=()=>choose(b.dataset.kind==='photo')
    dlg.querySelector<HTMLButtonElement>('[data-save]')!.onclick=()=>{
      const active=figure.querySelector('canvas')!
      active.toBlob(blob=>{
        if(!blob){error.hidden=false;return}
        const file=URL.createObjectURL(blob)
        const link=document.createElement('a')
        link.download=name+(active===print?'-postcard':'')+'.png'
        link.href=file
        document.body.appendChild(link);link.click();link.remove()
        setTimeout(()=>URL.revokeObjectURL(file),10000)
      },'image/png')
    }
    choose(false)
    dlg.showModal()
  }
}
