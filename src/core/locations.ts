import { carName,tr } from '../i18n/index.ts'
import type { Lang } from './bill.ts'
import type { Installation,Shot } from './types.ts'

export type Pin={x:number,y:number,index:number}
export type GroupPin=Pin & {members:number[]}

export const onWall=(p:Installation)=>p.sku==='case-415'||p.sku==='alpenbild'||p.sku==='horizon'

// The switchboard and the horizontal runs are below the lowest girder.
// A terminal joiner remains located at the rails on the upper side.
export function belowDeck(p:Installation){
  return p.pos[1]<-258&&p.sku!=='shell'&&!onWall(p)
}

/** Cluster in display pixels, never in track millimetres. The marker stays on
 * a real object, and the selected object gets first choice of a touch target. */
export function groupPins(points:Pin[],spacing:number):GroupPin[]{
  const groups:GroupPin[]=[]
  const buckets=new Map<number,GroupPin>()
  for(const pin of points){
    const {x,y,index}=pin
    const column=Math.floor(x/spacing),row=Math.floor(y/spacing)
    let nearest:GroupPin|undefined,best=Infinity
    for(let i=column-1;i<=column+1;i++)for(let j=row-1;j<=row+1;j++){
      const other=buckets.get(i+j*65536)
      if(!other)continue
      const dx=Math.abs(other.x-x),dy=Math.abs(other.y-y)
      const d=dx*dx+dy*dy
      if(dx<spacing&&dy<spacing&&d<best){best=d;nearest=other}
    }
    if(nearest)nearest.members.push(index)
    else{
      const group={...pin,members:[index]}
      buckets.set(column+row*65536,group)
      groups.push(group)
    }
  }
  return groups
}

export function bounds(list:Installation[]){
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,y0=Infinity,y1=-Infinity
  for(const p of list){
    const [x,y,z]=p.pos
    x0=Math.min(x0,x);x1=Math.max(x1,x)
    z0=Math.min(z0,z);z1=Math.max(z1,z)
    y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  return {x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,
    w:Math.max(155,x1-x0+80),d:Math.max(98,z1-z0+76)}
}

// Keep whole cells at both edges. The 10 × 5 ft alpine bench divides
// evenly into 15-inch squares. The Japanese room uses half metres.
export const gridStep=(width:number)=>width===3048?381:500
export class TableGrid {
  w:number;d:number;step:number;cols:number;rows:number
  constructor([w,,d]:[number,number,number]){
    this.w=w;this.d=d;this.step=gridStep(w)
    this.cols=Math.ceil(w/this.step);this.rows=Math.ceil(d/this.step)
  }
  square(p:Installation){return square(p,this.w,this.d)}
  squares(list:Installation[]){return squares(list,this.w,this.d)}
  zone(p:Installation,l:Lang){return zone(p,l,this.w,this.d)}
}
export function square(p:Installation,width=5000,depth=2500){
  if(onWall(p))return '—'
  const step=gridStep(width)
  const address=(v:number,length:number)=>Math.max(0,Math.min(Math.ceil(length/step)-1,Math.floor((v+length/2)/step)))
  return String.fromCharCode(65+address(p.pos[0],width))+String(1+address(p.pos[2],depth))
}
export function squares(places:Installation[],width=5000,depth=2500){
  const cells=new Map<string,number[]>()
  for(const [i,item] of places.entries()){
    const name=square(item,width,depth)
    if(!cells.has(name))cells.set(name,[])
    cells.get(name)!.push(i)
  }
  return cells
}
export function zone(p:Installation & {example?:Shot},l:Lang,width=5000,depth=2500){
  if(p.example)return tr(p.example.name,l)
  if(p.moving){
    const car=Number(p.key.split('-').at(-1))+1
    return p.key.split('-')[0]+(l===0?' 線 · ':l===3?' 线 · ':' · ')+carName(car,l)
  }
  const [x,y,z]=p.pos
  if(depth===1880){
    if(['shell','timber','mk-land'].includes(p.sku))return tr(['全桌範圍','Whole layout'],l)
    if(belowDeck(p))return tr(['桌下','Under table'],l)
    if(p.sku==='mk-cross')return tr(['市場平交道','Market crossing'],l)
    if(p.sku==='mk-stall'||p.sku==='mk-crate'||x>=-1130&&x< -449&&Math.abs(z-548)<117)return tr(['收傘市場','Folding umbrella market'],l)
    if(x< -300&&z< -238)return tr(['鹽田與風車','Salt pans'],l)
    if(x< -1300&&z<281)return tr(['金塔與廟埕','The temple courtyard'],l)
    if(x< -1140)return tr(['美功車站','Mae Klong station'],l)
    if(p.sku==='mk-trawler'||x>632&&x<956&&Math.abs(z)>275)return tr(['漁船歸港','Fishing harbour'],l)
    if(p.sku==='mk-launch'||p.sku==='mk-pier'||x>630&&x<914)return tr(['塔欽河渡口','Tha Chin ferry'],l)
    if(x<307)return tr(['椰林水巷','Canal through the palms'],l)
    if(x<631)return tr(['班廉・西岸碼頭','Ban Laem pier'],l)
    if(x<1166)return tr(['馬哈猜魚市','Maha Chai fish market'],l)
    if(z<354)return tr(['曼谷街區','Bangkok block'],l)
    return tr(['翁威揚街角','Wongwian Yai corner'],l)
  }
  if(depth===2480){
    if(['shell','timber','of-terrain','SN140'].includes(p.sku))return tr(['全桌範圍','Whole layout'],l)
    if(belowDeck(p))return tr(['桌下','Under table'],l)
    if(p.sku==='of-deck'||z< -1020&&x>260&&x<565)return tr(['極光觀景台','Aurora terrace'],l)
    if(p.sku==='of-fire')return tr(['營火與木站房','Firelight at the station'],l)
    if(z< -690&&x>250&&x<1280)return tr(['卡特拉特山中站','Katterat station'],l)
    if(z< -385&&x< -815&&x> -1530)return tr(['花崗岩隧道','Granite tunnel'],l)
    if(['of-ship','of-port','of-jetty'].includes(p.sku)||x< -870&&z>864)return tr(['納爾維克港','Narvik harbour'],l)
    if(p.sku==='of-gallery'||x>=-860&&x< -670&&z>530&&z<670)return tr(['防雪廊','Snow shed'],l)
    if(x< -855&&x> -2020&&z>410)return tr(['納爾維克站','Narvik station'],l)
    if(x< -790&&x> -2100&&z>0)return tr(['港邊街屋','Houses by the harbour'],l)
    if(z>30&&x<1050||['water','of-boat','of-truss','of-pier'].includes(p.sku))return tr(['龍巴克峽灣','Rombak fjord'],l)
    if(x>1100&&x<1700&&z>20&&z<520)return tr(['林緣的馴鹿','Reindeer at the treeline'],l)
    return tr(['高地雪原','Snowy uplands'],l)
  }
  if(depth===2200){
    if(['shell','timber','bc-base','bc-cobbles'].includes(p.sku))return tr(['全桌範圍','Whole layout'],l)
    if(belowDeck(p))return tr(['桌下','Under table'],l)
    if(z< -798||Math.abs(x)>2150)return tr(['回程線','Return line'],l)
    if(p.sku==='bc-time'||x>568&&x<900&&z>680)return tr(['紅球報時所','Meridian Lock'],l)
    if(p.sku==='bc-wheel')return tr(['伯爵宮大摩天輪','The Great Wheel'],l)
    if(p.sku==='bc-palace'||x>-300&&x<26&&z< -39)return tr(['西敏宮','Westminster'],l)
    if(x>4&&x<675)return tr(['泰晤士河','Thames'],l)
    if(x>670&&x<1027&&z>287)return tr(['星拱隧道','The star tunnel'],l)
    if(x>1027&&z>615)return tr(['學院湖','College lake'],l)
    if(x>996&&z>366)return tr(['星潮學院站','Tidemere College'],l)
    if(x>=675)return tr(['星潮魔法學院','Tidemere College'],l)
    if(x< -834&&z>795)return tr(['鐘庭站前廣場','Bellcourt Square'],l)
    if(x< -834&&z>274)return tr(['鐘庭總站','London Bellcourt'],l)
    return tr(['麵包巷','Baker’s Yard'],l)
  }
  if(depth===2060){
    if(['shell','nm-base','timber'].includes(p.sku))return tr(['全桌範圍','Whole layout'],l)
    if(y< -180)return tr(['桌下','Under table'],l)
    if(x>248&&x<992)return tr(['乾河谷','Arroyo'],l)
    if(x>990||z<0&&x>-245)return tr(['紅岩峽谷','Red rock canyon'],l)
    if(z< -265)return tr(['蓋洛普','Gallup'],l)
    if(x< -1984)return tr(['牧場','Ranch'],l)
    if(z>340)return tr(['阿布奎基','Albuquerque'],l)
    return tr(['66 號公路','Route 66'],l)
  }
  if(depth===1500){
    if(['shell','ground','timber'].includes(p.sku))return tr(['全桌範圍','Whole layout'],l)
    if(y< -140)return tr(['桌下','Under table'],l)
    if(p.sku==='fr-sky'||z< -528&&Math.abs(x)<1849)return tr(['回程線','Return line'],l)
    if(p.sku==='fr-light'||z< -171&&x>444&&x<933)return tr(['燈塔沙丘','Lighthouse dunes'],l)
    if(x>784&&x<1489&&z>350)return tr(['海灘','Beach'],l)
    if(x>1240&&z< -132)return tr(['凱圖姆','Keitum'],l)
    if(x>869)return tr(['韋斯特蘭','Westerland'],l)
    if(x< -885&&z< -151)return tr(['防潮堤牧場','Dike pastures'],l)
    if(x< -1100)return tr(['尼比爾','Niebüll'],l)
    if(x< -885)return tr(['克蘭克斯比爾','Klanxbüll'],l)
    return tr(Math.abs(z-137.5)<111?['海堤','Causeway']:['潮間帶','Tidal flats'],l)
  }
  if(width===4000&&onWall(p))return tr(['山景背板','Mountain backdrop'],l)
  if(p.sku==='shell'||p.size[0]>=width*.8&&p.sku!=='vault')return tr(['全桌範圍','Whole layout'],l)
  if(p.sku==='riser')return tr(['路基支架','Roadbed risers'],l)
  if(p.sku==='plinth')return tr(['橋墩承座','Bridge foundations'],l)
  if(p.sku==='rib')return tr(['木製路基','Plywood roadbed'],l)
  if(p.underCover)return tr(['隧道內','Tunnel'],l)
  if(width===4000){
    if(belowDeck(p))return tr(['桌下','Under table'],l)
    if(p.sku==='giant'||p.sku==='boardwalk'||p.sku==='relic'||x>948&&z< -434&&z> -675)return tr(['神木','Shenmu'],l)
    if(y>640&&x>838||z< -722&&x>827)return tr(['祝山','Zhushan'],l)
    if(z< -847)return tr(x< -211?['沼平','Zhaoping']:['對高岳','Duigaoyue'],l)
    if(z< -646)return tr(['阿里山','Alishan'],l)
    if(z< -481)return tr(['二萬平','Erwanping'],l)
    if(z< -287)return tr(['第二分道','Switchback II'],l)
    if(z< -99)return tr(x< -483?['屏遮那','Pingzhena']:['第一分道','Switchback I'],l)
    if(x< -1398&&z<325)return tr(['十字路','Shizilu'],l)
    if(x>1231&&z<50)return tr(['梨園寮','Liyuanliao'],l)
    if(x>501&&z<714)return tr(['獨立山','Dulishan'],l)
    if(z<543||y>231){
      if(x< -1004)return tr(['多林','Duolin'],l)
      if(x< -281)return tr(['奮起湖','Fenqihu'],l)
      return tr(x<113?['水社寮','Shuisheliao']:['交力坪','Jiaoliping'],l)
    }
    if(x< -1350)return tr(['嘉義','Chiayi'],l)
    if(x< -824)return tr(['北門','Beimen'],l)
    if(x< -406)return tr(['鹿麻產','Lumachan'],l)
    if(x<401)return tr(['竹崎','Zhuqi'],l)
    return tr(x<789?['木履寮','Mululiao']:['樟腦寮','Zhangnaoliao'],l)
  }
  if(width===3048){
    if(onWall(p))return tr(['壁掛收藏','Wall display'],l)
    if(p.sku==='fenster')return tr(['岩廊站','Felsgalerie'],l)
    if(belowDeck(p))return tr(['桌下','Under table'],l)
    if(y>=380)return tr(['鐘堡山巔','Castle summit'],l)
    if(y>=240)return tr(z< -560?['眺望台站','Belvedere station']:['鐘堡高線','Castle line'],l)
    if(y>=52){
      if(z< -552&&x>80&&x<780)return tr(['岩廊站','Felsgalerie'],l)
      if(x<200&&z<57&&y>150)return tr(['高山牧場','Alpine pastures'],l)
      return tr(['螺旋登山線','Helix line'],l)
    }
    if(z>454&&x< -521&&x> -1150)return tr(['鷹谷站','Falkental station'],l)
    if(x< -1204&&z>125)return tr(['水磨坊','Water mill'],l)
    if(x< -560&&z> -331)return tr(z>274?['車站老街','Bahnhofplatz']:['老城早市','Market square'],l)
    if(Math.abs(x)<221&&z>269)return tr(['溪谷雙橋','Talbach twin bridges'],l)
    if(x>1200&&z<199)return tr(['雙洞口','Twin portals'],l)
    return tr(['溪谷','Valley'],l)
  }
  if(p.sku==='timber'||p.sku==='ground')return tr(['全桌範圍','Whole layout'],l)
  if(y< -140)return tr(['桌下','Under table'],l)
  if(/^[AB]s-/.test(p.key))return p.key[0]+tr([' 線側線',' siding'],l)
  if(x< -1740&&Math.abs(z)<480)return tr(['溪谷','Valley'],l)
  if(x>1740&&Math.abs(z)<580)return tr(['山洞一帶','Mountain'],l)
  if(x< -1490)return tr(['溪谷側','Valley side'],l)
  if(x>1490)return tr(['山洞側','Mountain side'],l)
  if(z>810&&Math.abs(x)<760)return tr(['水瀨川站','Minasegawa'],l)
  if(z>820&&x< -760)return tr(['平交道側','Crossing side'],l)
  if(z>840)return tr(['站前道岔側','Turnout side'],l)
  if(z>535)return tr(['山城街區','Town'],l)
  if(z>360&&x>0&&x<830)return tr(['杉峠站一帶','Sugitōge'],l)
  if(z>0)return tr(['山線沿線','Upper line'],l)
  if(z< -865)return tr(['田野側','Field side'],l)
  return tr(['梯田一帶','Terraces'],l)
}
