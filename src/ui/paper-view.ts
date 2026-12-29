import { OrthographicCamera,Vector3 } from 'three'
import type { Railway } from '../core/operation.ts'
import { onWall } from '../core/locations.ts'
import type { Installation } from '../core/types.ts'

type Area={x:number,y:number,z:number,w:number,d:number,item?:Installation,below?:boolean}

export class PaperView {
  readonly paper=true
  readonly signal=new AbortController().signal
  private photo=new Image()
  private bench=new Image()
  private service=new Image()
  private shelf=new Image()
  private serviceSrc?:string
  private shelfSrc?:Record<string,string>
  private benchSrc:string
  private canvas:HTMLCanvasElement
  private ctx:CanvasRenderingContext2D
  private area?:Area
  view='parts-top'
  transition=undefined
  rail:Railway
  gate?:{x:number,y:number,w:number,h:number}
  stage={
    width:0,height:0,aim:new Vector3(),camera:new OrthographicCamera(-1,1,1,-1,1,10000),
    // All marks in the paper guide are the accessible HTML map buttons.
    highlight(){}
  }
  constructor(canvas:HTMLCanvasElement,rail:Railway,src:string,bench:string,service?:string,shelf?:Record<string,string>){
    this.rail=rail
    this.canvas=canvas
    this.ctx=canvas.getContext('2d',{alpha:false})!
    for(const sheet of [this.photo,this.bench,this.service,this.shelf])sheet.onload=()=>this.redraw()
    this.benchSrc=bench
    this.serviceSrc=service
    this.shelfSrc=shelf
    this.photo.src=src
    this.redraw()
  }
  survey(rect:NonNullable<PaperView['gate']>){this.gate=rect}
  endSurvey(){this.area=this.gate=undefined;this.redraw()}
  overhead(area:Area){this.area=area;this.redraw()}
  redraw(){
    const {camera,aim}=this.stage
    const g=this.ctx,c=this.canvas
    const width=this.stage.width=innerWidth,height=this.stage.height=innerHeight
    const ratio=Math.min(1.6,devicePixelRatio,Math.sqrt(2400000/(width*height)))
    if(c.width!==Math.round(width*ratio)||c.height!==Math.round(height*ratio)){
      c.width=Math.round(width*ratio);c.height=Math.round(height*ratio)
    }
    const [w,,d]=this.rail.layout.table
    const drawer=document.getElementById('drawer')
    const gate=this.gate??{x:12,y:58,w:Math.max(20,(drawer?.getBoundingClientRect().left||width)-24),h:Math.max(20,height-70)}
    const area=this.area??{x:0,z:0,w,d}
    const midX=gate.x+gate.w*.5,midY=gate.y+gate.h*.5
    const u=Math.min(gate.w/Math.max(160,area.w),gate.h/Math.max(90,area.d))/1.18
    aim.set(area.x,0,area.z)
    camera.position.set(area.x,5000,area.z)
    camera.up.set(0,0,-1);camera.lookAt(aim)
    camera.left=-midX/u;camera.right=(width-midX)/u
    camera.top=midY/u;camera.bottom=-(height-midY)/u
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    g.setTransform(c.width/width,0,0,c.height/height,0,0)
    g.fillStyle='#1d413a';g.fillRect(0,0,width,height)
    const wall=this.area?.item
    const print=wall&&onWall(wall)?this.shelfSrc?.[wall.sku]:undefined
    if(print){
      if(this.shelf.getAttribute('src')!==print)this.shelf.src=print
      const scale=Math.min(gate.w/384,gate.h/240)*.94
      if(this.shelf.naturalWidth)g.drawImage(this.shelf,midX-scale*192,midY-scale*120,scale*384,scale*240)
      return
    }
    const x=midX-(area.x+w/2)*u,y=midY-(area.z+d/2)*u
    g.fillStyle='#c49a63';g.fillRect(x-3,y-3,w*u+6,d*u+6)
    const photo=this.area?.below?this.bench:this.area?.item?.underCover&&this.serviceSrc?this.service:this.photo
    if(photo===this.bench&&!photo.getAttribute('src'))photo.src=this.benchSrc
    if(photo===this.service&&!photo.getAttribute('src'))photo.src=this.serviceSrc!
    if(photo.naturalWidth)g.drawImage(photo,x,y,w*u,d*u)
  }
}
