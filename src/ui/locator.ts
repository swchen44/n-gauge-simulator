import { tr } from '../i18n/index.ts'
import { Vector3 } from 'three'
import { type Lang,type Row } from '../core/bill.ts'
import {exposeFlats} from '../rooms/04/tide.ts'
import { belowDeck,bounds,groupPins,onWall,TableGrid,square,squares,type Pin,type GroupPin } from '../core/locations.ts'
import type { Item } from '../render/workshop.ts'
import type { Example } from '../rooms/01/finishes.ts'
import type { CameraRig } from '../render/camera.ts'
import type { PaperView } from './paper-view.ts'
import { shapeOf } from '../render/survey.ts'
import { cableLines } from './cables.ts'
import { icon } from './marks.ts'
import { messages,esc,counter,type Key } from './text.ts'

type Frame='overview'|'above'|'inspect'|'solo'|'range'|'here'
type Mark='all'|'one'|'off'
type Selection={item:(Item & Example)|undefined,index:number,current:Row|undefined,lang:Lang}
export class Locator {
  root:HTMLElement
  pins:HTMLElement
  rig:CameraRig|PaperView
  state:Selection
  mode:Frame='here'
  marks:Mark='all'
  group?:number[]
  groups:GroupPin[]=[]
  area=''
  dividing=false
  private cells:HTMLElement
  private lines=document.createElement('canvas')
  private wiring=''
  private layoutKey=''
  private prev=''
  private nextDraw=0
  private coarse=matchMedia('(pointer:coarse)').matches
  private sample=new Vector3()
  private centre=new Vector3()
  private rect={x:0,y:0,w:1,h:1}
  private grid=new Map<number,Vector3>()
  private title:HTMLElement
  private buttons:HTMLElement
  private busy=false
  private table:TableGrid
  constructor(rig:CameraRig|PaperView,layer:HTMLElement,state:Selection){
    this.rig=rig;this.root=layer;this.state=state;layer.hidden=true
    this.table=new TableGrid(rig.rail.layout.table)
    layer.innerHTML='<div class="atlasStatus"></div><div id="surveyRect"><div id="surveyGrid" hidden></div><div id="surveyPins"></div></div><div class="atlasActions"></div>'
    this.cells=layer.querySelector('#surveyGrid')!
    this.pins=layer.querySelector('#surveyPins')!
    this.lines.id='wireRoutes';this.lines.hidden=true
    this.pins.before(this.lines)
    this.title=layer.querySelector('.atlasStatus')!
    this.buttons=layer.querySelector('.atlasActions')!
    this.pins.parentElement!.addEventListener('pointerdown',()=>{this.busy=true})
    for(const type of ['pointerup','pointercancel'])window.addEventListener(type,()=>{this.busy=false},{signal:rig.signal})
  }
  t=(key:Key)=>tr(messages[key],this.state.lang)
  get visible(){return !this.root.hidden}
  private setArea(){
    const drawer=document.getElementById('drawer')!
    this.root.style.right=(innerWidth-drawer.getBoundingClientRect().left+8)+'px'
    const rect=this.pins.getBoundingClientRect()
    this.rect={x:rect.left,y:rect.top,w:Math.max(1,rect.width),h:Math.max(1,rect.height)}
  }
  resize(){
    if(!this.visible)return
    this.setArea()
    if('paper' in this.rig)this.rig.redraw()
    if(this.rig.gate){
      if(this.rig.view)this.frame(this.mode,true,this.dividing)
      else this.rig.survey(this.rect)
    }
    this.nextDraw=0
  }
  end(restore=true){
    this.rig.stage.highlight([])
    this.root.hidden=true
    this.root.parentElement!.removeAttribute('data-survey')
    this.root.parentElement!.removeAttribute('data-zoning')
    this.rig.endSurvey(restore)
    this.group=undefined
    this.area='';this.dividing=false;this.cells.hidden=true
    this.mode='here'
    this.prev='';this.groups=[]
    this.wiring='';this.lines.hidden=true
    this.lines.width=this.lines.height=1
    this.pins.replaceChildren()
    this.title.replaceChildren();this.buttons.replaceChildren()
  }
  highlight(){
    const {current,item}=this.state,solo=this.mode==='solo'
    const places=current?.locations??[]
    const set=!item||item.example||solo||this.marks==='off'?[]:this.marks==='one'?[item]:
      this.group?this.group.map(i=>places[i]).filter(Boolean):places
    const softTint=this.mode==='inspect'&&this.rig.rail.layout.id==='02'&&item?.sku!=='plinth'&&item?.sku!=='riser'&&item?.sku!=='rib'
    this.rig.stage.highlight(set,item,solo?item:undefined,softTint)
    this.nextDraw=0
  }
  setMarks(mark:Mark){
    this.marks=mark
    if(mark!=='all')this.dividing=false
    this.paint()
  }
  frame(mode:Frame,instant=false,dividing=false){
    const {current,item}=this.state,rig=this.rig
    if(!current||!item)return
    if(onWall(item)&&mode!=='here'&&mode!=='solo')mode='paper' in rig?'above':'inspect'
    if('paper' in rig&&(mode==='inspect'||mode==='solo'))mode='above'
    this.mode=mode
    if(mode==='overview'){this.group=undefined;this.area=''}
    this.dividing=dividing&&mode==='overview'
    if(this.dividing)this.marks='all'
    this.paint()
    if(mode==='here')return
    this.setArea()
    rig.survey(this.rect)
    const [w,,d]=rig.rail.layout.table
    const below=belowDeck(item)
    // In Sylt a single SKU may sit both on the dike and behind the
    // backdrop. Lift the lid for a mixed set, even with a front pin first.
    const covered=['04','05','07'].includes(rig.rail.layout.id)?
      (mode==='range'&&this.group?this.group.map(i=>current.locations[i]):current.locations).find(q=>q.underCover):
      this.table.step===381&&item.underCover&&!item.moving?item:undefined
    if(mode==='overview')rig.overhead({x:0,y:below?-292:10,z:0,w,d,below,item:covered},instant)
    if(mode==='range'&&this.group?.length){
      const list=this.group.map(i=>current.locations[i])
      rig.overhead({...bounds(list),below,item:covered},instant)
    }
    if(mode==='above'&&item.example){
      const [x,y,z]=item.pos
      const span=item.example.cutaway?750:305
      rig.overhead({x,y,z,w:span,d:span*.72},instant)
    }else if(mode==='above'){
      const {size,center}='paper' in rig?{size:item.sku==='24-818'?new Vector3(16,6,16):new Vector3(...item.size),center:new Vector3(...item.pos)}:shapeOf(rig.stage,item)
      const [x,y,z]=item.moving?item.pos:center.toArray()
      const side=Math.min(Math.max(size.x,size.z,size.y)*1.46+26,w)
      const ar=this.rect.w/this.rect.h
      rig.overhead({item,x,y,z,below,w:Math.max(96,side),
        d:Math.max(68,Math.min(d,Math.max(size.z*1.47+20,side/Math.max(1,ar),size.y*1.9,Math.abs(Math.sin(item.yaw))*side)))},instant)
    }
    if(!('paper' in rig)&&(mode==='inspect'||mode==='solo')){
      // A few single installations live behind tall piers or trees. Keep
      // the physical location and pin, but use a known clear line of sight.
      const shot=mode==='inspect'?item.inspection??(current.locations.length===1?
        rig.rail.layout.shots.find(s=>s.subject===item.sku):undefined):undefined
      if(shot){
        const aspect=this.rect.w/this.rect.h
        const fov=360/Math.PI*Math.atan(Math.tan(shot.fov*Math.PI/360)*Math.max(1,1.48/aspect))
        this.centre.set(...shot.target)
        rig.example({...shot,fov},instant)
      }else if(item.example){
        this.centre.set(...item.example.target)
        rig.example(item.example,instant)
      }else if(item.moving){
        const train=item.key.split('-')[0]
        if(rig.rail.trains.has(train)){
          rig.rail.selected=train
          rig.trace(item)
        }
      }else if(item.sku==='shell'&&mode!=='solo'){
        this.mode='overview'
        rig.overhead({x:0,y:0,z:0,w:w*1.3,d:d*1.55},instant)
      }else{
        this.centre.copy(shapeOf(rig.stage,item).center)
        rig.inspect(item,instant)
      }
    }
    this.highlight()
    // The paper guide has no render loop. Dialog buttons live outside the
    // normal UI event root, so project again after the new camera is set.
    if('paper' in rig)this.tick(performance.now())
  }
  paint(){
    const {item,current,index,lang}=this.state
    if(!item||!current){this.end();return}
    const t=this.t,mode=this.mode,solo=mode==='solo'
    this.root.hidden=false
    this.root.dataset.mode=mode
    const parent=this.root.parentElement!
    parent.toggleAttribute('data-zoning',this.dividing)
    if(mode!=='here')parent.dataset.survey=mode
    else parent.removeAttribute('data-survey')
    const sites=(n:number)=>n+' '+counter(lang,'positions',n)
    const lead=mode==='overview'&&item.example?t('examples')+' · '+sites(current.locations.length):
      mode==='overview'?(this.dividing?tr(current.product.title,lang):t('viewSheet'))+' · '+sites(current.locations.length):
      mode==='range'?(this.area||t('clusterList'))+' · '+sites(this.group?.length??0):
      this.table.square(item)+' · '+this.table.zone(item,lang)
    const layer=mode!=='here'&&belowDeck(item)?' · '+t('underBoard'):''
    const coast=this.rig.rail.layout.id==='04',scene=mode!=='here'&&!('paper' in this.rig)
    const hint=this.dividing?t(this.table.step===381?'alpineGrid':'gridHelp'):item.example?t('exampleHint'):mode==='overview'&&current.locations.length>1?t('clusterHelp'):
      scene&&coast&&exposeFlats(item.sku)?tr(['定位時暫時退潮','Low tide for inspection'],lang):
      scene&&item.underCover?(['05','07'].includes(this.rig.rail.layout.id)?tr(['已移開上層造景','Scenery lifted'],lang):coast?tr(['已掀開回程蓋','Return track uncovered'],lang):t('coverNote')):item.key
    this.cells.hidden=true
    this.layoutKey=''
    this.wiring=''
    this.title.innerHTML=`${mode!=='here'&&!('paper' in this.rig)?'<button class="pinPause" data-do="pause"></button>':''}<span>${icon(solo?'parts':'pin',17)}<b>${esc(lead+layer)}</b></span><small>${esc(hint)}</small>
      ${mode==='overview'&&current.locations.length>1?`<button data-do="partition" aria-pressed="${this.dividing}" title="${t(this.table.step===381?'alpineGrid':'gridHelp')}">${icon(this.dividing?'pin':'overhead',16)} ${t(this.dividing?'pinView':'zoneView')}</button>`:''}`
    const views=[['overview','overhead','overview'],['above','pinOne','above'],['inspect','locate','zoomHere'],['solo','parts','preview']] as const
    this.buttons.innerHTML=`<div class="viewModes" role="group" aria-label="${t('framing')}">${views.filter(([view])=>!item.example||view!=='solo').map(([view,symbol,key])=>
      `<button data-frame="${view}" aria-pressed="${mode===view}" title="${t(key)}" aria-label="${t(key)}">${icon(symbol,16)}<span>${t(key)}</span></button>`).join('')}</div>
      <button class="pinToggle" data-mark="${this.marks==='off'?'all':'off'}" aria-pressed="${this.marks!=='off'}" title="${t(this.marks==='off'?'showPins':'noPins')}" aria-label="${t(this.marks==='off'?'showPins':'noPins')}" ${solo?'disabled':''}>${icon(this.marks==='off'?'pin':'hide',17)}</button>
      <button class="stayHere" data-do="stay" aria-label="${t('roomPreview')}" title="${t('roomPreview')}" ${mode==='here'||solo?'hidden':''}>${icon('check',18)}</button>`
    this.pauseKey()
    this.prev=''
    this.nextDraw=0
    this.setArea()
    this.highlight()
  }
  private showGrid(row:Row){
    const {width,height,camera}=this.rig.stage
    const [w,,d]=this.rig.rail.layout.table
    const cells=this.cells,at=this.sample,rect=this.rect
    const y=belowDeck(row.locations[0])?-292:10
    at.set(-w/2,y,-d/2).project(camera)
    const left=(1+at.x)*width/2-rect.x,top=(1-at.y)*height/2-rect.y
    at.set(w/2,y,d/2).project(camera)
    const size=(1+at.x)*width/2-left-rect.x
    const h=(1-at.y)*height/2-top-rect.y
    const moving=row.locations.filter(p=>p.moving).map(p=>square(p,w,d))
    const key=[left,top,size,h,...moving].join('/')
    cells.hidden=false
    if(key===this.layoutKey)return
    this.layoutKey=key
    const {cols:columns,rows}=this.table
    const places=squares(row.locations,w,d)
    const tiny=size/columns<37
    Object.assign(cells.style,{left:left+'px',top:top+'px',width:size+'px',height:h+'px',
      gridTemplateColumns:`repeat(${columns},1fr)`,gridTemplateRows:`repeat(${rows},1fr)`})
    cells.classList.toggle('tiny',tiny)
    let html=''
    for(let j=1;j<=rows;j++)for(let i=0;i<columns;i++){
      const code=String.fromCharCode(65+i)+j
      const count=places.get(code)?.length
      const label=code+' · '+count+' '+counter(this.state.lang,'positions',count??0)
      html+=count?`<button data-grid-cell="${code}" aria-label="${label}" title="${label}">
        <small>${code}</small><b>${count}</b></button>`:`<span>${tiny?'':code}</span>`
    }
    if(cells.innerHTML!==html)cells.innerHTML=html
  }
  private pauseKey(){
    const pause=this.title.querySelector<HTMLButtonElement>('.pinPause')
    const key=this.rig.rail.paused?'run':'pause'
    if(pause&&pause.dataset.status!==key){
      pause.innerHTML=icon(key,16);pause.title=this.t(key)
      pause.setAttribute('aria-label',this.t(key));pause.dataset.status=key
    }
  }
  private showCables(row:Row,item:Item){
    const {camera,width,height}=this.rig.stage,box=this.rect
    const key=[...camera.projectionMatrix.elements,...camera.matrixWorld.elements,box.x,box.y,box.w,box.h,
      this.marks,item.key].join('/')
    if(this.wiring===key&&!this.lines.hidden)return
    this.wiring=key
    const canvas=this.lines,scale=Math.min(2,devicePixelRatio)
    canvas.hidden=false
    canvas.width=Math.ceil(box.w*scale);canvas.height=Math.ceil(box.h*scale)
    const g=canvas.getContext('2d')!
    g.scale(scale,scale)
    const others=this.marks==='one'?[]:this.group?this.group.map(i=>row.locations[i]):row.locations
    cableLines(g,this.rig.rail.layout,others,item,([x,y,z])=>{
      const v=this.sample.set(x,Math.min(-258.25,y),z).project(camera)
      return v.z>1||v.z< -1?null:[(v.x+1)*width/2-box.x,(1-v.y)*height/2-box.y]
    })
  }
  tick(now:number){
    if(this.busy||!this.visible||now<this.nextDraw)return
    this.pauseKey()
    this.nextDraw=now+(this.rig.transition?32:93)
    const {item,current,index,lang}=this.state
    const {camera:c,width,height}=this.rig.stage
    if(!item||!current)return
    if(this.dividing&&this.rig.view!=='parts-top'&&!this.rig.transition){
      this.dividing=false;this.paint()
    }
    const show=this.dividing&&!this.rig.transition
    if(show)this.showGrid(current)
    else this.cells.hidden=true
    if(show||this.marks==='off'||this.mode==='solo'||this.mode==='here'||this.rig.transition){
      this.lines.hidden=true
      if(this.pins.firstChild)this.pins.replaceChildren()
      this.prev='';this.groups=[]
      return
    }
    if(this.mode!=='inspect'&&(item.sku==='24-825'||item.sku==='24-841'||item.sku==='harness'||item.sku==='bc-lead'||item.sku==='bc-feed'||item.sku==='mk-feed'||item.sku==='of-feed'))this.showCables(current,item)
    else this.lines.hidden=true
    const v=this.sample,points:Pin[]=[],rect=this.rect
    const gap=this.coarse?42:32
    const collect=(i:number)=>{
      const it=current.locations[i] as Item & Example
      if(!it)return
      if(!it.moving&&!it.animated&&!it.example&&!this.grid.has(it.id)){
        const pos=new Vector3(...it.pos)
        // A run of cables keeps its surveyed midpoint. A merged roadway
        // can have its origin at the centre of the entire layout.
        if(!('paper' in this.rig)&&(it.sku==='road'||it.sku==='timber'||it.sku==='shell'))pos.copy(shapeOf(this.rig.stage,it).center)
        this.grid.set(it.id,pos)
      }
      if(it.moving||it.animated||it.example)v.set(...it.pos)
      else v.copy(this.grid.get(it.id)!)
      // A user can pan away from a framed model. The marker must remain
      // attached to its surveyed centre, even after the orbit target moves.
      if(this.mode==='inspect'&&i===index){
        if(it.animated)v.y+=it.size[1]/2
        else if(!it.moving)v.copy(this.centre)
        else if(this.rig.view==='follow')v.copy(this.rig.stage.aim)
      }
      v.project(c)
      const x=(v.x+1)*width/2-rect.x,y=(1-v.y)*height/2-rect.y
      if(v.z>1||v.z< -1||!Number.isFinite(x+y)||x<0||x>rect.w||y<0||y>rect.h)return
      points.push({x:Math.round(x),y:Math.round(y),index:i})
    }
    collect(index)
    if(this.marks==='all'){
      if(this.group)for(const i of this.group){if(i!==index)collect(i)}
      else for(let i=0;i<current.locations.length;i++)if(i!==index)collect(i)
    }
    const stamp=lang+':'+current.product.sku+':'+points.map(p=>p.index+'@'+p.x+','+p.y).join('/')+':'+index
    if(stamp===this.prev)return
    this.prev=stamp
    const groups=this.groups=groupPins(points,gap)
    // Keep the actual buttons alive while they move, preserving keyboard
    // focus and pointer capture when a train passes under a finger.
    for(const [j,g] of groups.entries()){
      let b=this.pins.children[j] as HTMLButtonElement|undefined
      if(!b){b=document.createElement('button');this.pins.append(b)}
      const part=current.locations[g.index],n=g.members.length
      const label=n>1?n+' '+counter(lang,'positions',n)+' · '+this.t('clusterList'):part.key+' · '+this.table.zone(part,lang)
      b.className='mapPin'+(g.index===index?' active':'')+(n>1?' cluster':'')
      b.dataset.pin=String(j)
      b.dataset.where=part.key
      b.dataset.count=String(n)
      b.title=label
      b.setAttribute('aria-label',label)
      b.style.left=g.x+'px';b.style.top=g.y+'px'
      b.textContent=n>1?String(n):''
    }
    while(this.pins.children.length>groups.length)this.pins.lastElementChild!.remove()
  }
}
