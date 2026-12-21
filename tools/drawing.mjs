// A3 at actual size. One drawing unit is one millimetre on the model.
// The view always looks down from above, including the cable overlay.
import {room} from '../src/rooms/01/room.ts'
import {controllers,packZ,packY,switchOffset,tray,bents,hatches} from '../src/rooms/01/bench.ts'
import {harness} from '../src/rooms/01/wiring.ts'
import {lids,median,front,town,upper,elevation} from '../src/rooms/01/tracks.ts'
import {channel,riverWidth,waterLevel,crossings} from '../src/rooms/01/terrain.ts'
import {onPiece} from '../src/core/geometry.ts'

const [w,h,d]=room.table,[W,H,D]=room.room
const ink='#142f34',muted='#47676a',light='#cfdbd5',paper='#fffef9',amber='#9a5017',lake='#227271'
const n=v=>+v.toFixed(3)
const point=({x,z})=>n(x)+' '+n(z)
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function path(p){
  return 'M'+point(p.origin)+' '+(p.radius?'A'+p.radius+' '+p.radius+' 0 0 '+(p.sweep>0?1:0)+' ':'L')+point(onPiece(p,p.length))
}
function block(b,s){return b.join(s??'\n')}

export function drawing(service=false){
  const [A,B,C]=room.circuits
  const figs=[]
  const add=s=>figs.push(s)
  const rect=(x,z,w,d,c,extra='')=>add('<rect x="'+n(x)+'" y="'+n(z)+'" width="'+n(w)+'" height="'+n(d)+'" fill="'+c+'" '+extra+'/>')
  const box=(x,z,w,d,c,extra)=>rect(x-w/2,z-d/2,w,d,c,extra)
  const line=(p,c=ink,weight=5,style='')=>add('<path fill="none" d="'+p+'" stroke="'+c+'" stroke-width="'+weight+'" '+style+'/>')
  const draw=(x,z,a,b,c=ink,weight=5,style='')=>line('M'+n(x)+' '+n(z)+'L'+n(a)+' '+n(b),c,weight,style)
  const dot=(x,z,r,c=ink,stroke=paper,w=5)=>add('<circle cx="'+n(x)+'" cy="'+n(z)+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>')
  const label=(x,z,txt,size=63,align='middle',color=ink,weight=500,extra='')=>add('<text x="'+n(x)+'" y="'+n(z)+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'" text-anchor="'+align+'" '+extra+'>'+xml(txt)+'</text>')
  const cap=(x,z,txt,size=63,align='middle',c=ink)=>label(x,z,txt,size,align,c,650,'stroke="'+paper+'" stroke-width="16" stroke-linejoin="round" paint-order="stroke"')
  const badge=(x,z,s,c=ink,r=52)=>{dot(x,z,r,c,paper,9);label(x,z+.37*r,s,r*1.045,'middle',paper,750)}
  const dash='stroke-dasharray="23 16"'
  function dim(a,b,z,to,s,rot=false){
    if(rot)add('<g transform="rotate(-90)">')
    for(const x of [a,b]){
      draw(x,to,x,z+(z>to?27:-27),muted,3)
      draw(x-18,z+18,x+18,z-18,ink,7)
    }
    draw(a,z,b,z,muted,3)
    label((a+b)/2,z-18,s,70,'middle',ink,620)
    if(rot)add('</g>')
  }
  const title=service?'02   桌架與配線   /   Access & wiring':'01   軌道配置   /   Track plan'
  add('<?xml version="1.0" encoding="UTF-8"?>')
  add('<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="297mm" viewBox="0 0 8400 5940" role="img" aria-label="'+xml(title)+'"><title>'+xml(title)+'</title>')
  add('<defs><pattern id="stripe" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V30" stroke="#658084" stroke-width="5"/></pattern></defs>')
  add('<style>text{font-family:Arial,"Microsoft JhengHei","PingFang TC","Noto Sans CJK TC",sans-serif;font-variant-numeric:tabular-nums}</style>')
  rect(0,0,8400,5940,paper)
  rect(210,202,7972,18,ink)
  rect(210,202,730,18,A.color)
  label(220,419,'水瀨川    MINASEGAWA',112,'start',ink,740)
  label(220,560,'日本山城・溪谷驛前      /      Room 01     +     N   1∶150     /     9 mm',69,'start',muted)
  label(6585,447,title,112,'end',ink,700)
  label(8161,423,'A3     1∶20',109,'end',A.color,700)
  label(8161,556,'mm    •    100%    •    2026.12',65,'end',muted)
  draw(210,704,8182,704,ink,5)
  add('<g transform="translate(3680 2940)">')
  // Overall room and bench. A stopped dimension line means nominal clear width.
  rect(-W/2,-D/2,W,D,'#eeefe8','stroke="'+ink+'" stroke-width="18"')
  const start=room.door.x-room.door.width/2
  rect(start,D/2-18,room.door.width,40,paper)
  draw(start+10,D/2+11,start+room.door.width+160,D/2+11,lake,14)
  draw(start+room.door.width,D/2-46,start+room.door.width+130,D/2-46,lake,6)
  line('M'+(start+room.door.width+97)+' 1732l35 22 -35 22',lake,6)
  label(room.door.x,1619,'拉門  •  SLIDER',62)
  dim(start,start+room.door.width,1965,1839,room.door.width)
  dim(-W/2,W/2,-1975,-D/2-28,'6 100')
  dim(-D/2,D/2,-3330,-W/2-27,'3 600',true)
  dim(-w/2,w/2,-1471,-d/2-28,'5 000')
  dim(-d/2,d/2,-2693,-w/2-22,'2 500',true)
  dim(w/2,W/2,-1466,-d/2-22,'550')
  dim(-D/2,-d/2,2767,w/2+25,'550',true)
  label(0,-1634,'北側  /  REAR       −Z',61,'middle',muted,600)
  label(0,1623,'站前  /  PUBLIC AISLE       +Z',64,'middle',muted,600)
  label(2474,1941,'樓高 '+H+'  /  Rail Y = 0  •  '+h+' above floor',60,'end',muted)
  box(0,0,w,d,paper,'stroke="'+ink+'" stroke-width="13"')
  for(let x=-2000;x<=2000;x+=500)draw(x,-d/2+7,x,d/2-7,light,3,dash)
  for(let z=-1000;z<=1000;z+=500)draw(-w/2+7,z,w/2-7,z,light,3,dash)
  draw(-w/2+11,0,w/2-11,0,'#9eb2b1',4,dash)
  draw(0,-d/2+8,0,d/2-8,'#9eb2b1',4,dash)
  for(const {left,right,z0,z1} of lids){
    rect(left,z1,right-left,z0-z1,'#e3e9e5')
    rect(left,z1,right-left,z0-z1,'url(#stripe)','stroke="'+muted+'" stroke-width="5" '+dash)
  }
  if(!service){
    const river=[]
    for(const sign of [1,-1])for(let i=0;i<=100;i++){
      const x=-2493+(sign===1?i:100-i)*10.57
      river.push(n(x)+','+n(channel(x)+sign*riverWidth(x)))
    }
    add('<polygon points="'+block(river,' ')+'" fill="#a9d2d6"/>')
    const crossing=A.path.at(A.crossings[0])
    box(crossing.x,median,101,400,'#e0dfd6')
    for(const s of [-1,1])draw(crossing.x+38*s,median-200,crossing.x+38*s,median+200,paper,4)
    for(const [x,z,length,width] of [[0,median,1392,42],[0,town-26.25,1178,27.5],[350,upper-26.25,496,27.5]]){
      box(x,z,length,width,'#a4a49a')
    }
    box(0,town-74,124,69,'#574c3d')
    for(const {x,z,high,w} of crossings){
      box(x,z,w+9,248,high?'#ae3826':'#175e57')
      for(const u of high?[-124,124]:[-124,0,124])box(x,z+u,w+13,19,ink)
    }
  }
  const dotWeight=service?8:22
  for(const c of room.circuits){
    for(const link of [c.path,c.siding?.path].filter(Boolean)){
      const tone=service?'#bdcbc9':c.color
      for(const p of link.pieces) {
        add('<g><title>'+xml(p.id+' · '+p.sku+' · '+n(p.length)+' mm')+'</title>')
        line(path(p),tone,dotWeight)
        if(!service){
          if(p.sku==='20-202')line(path(p),'#3c3231',10)
          const a=p.origin
          draw(a.x-15*Math.sin(a.a),a.z+15*Math.cos(a.a),a.x+15*Math.sin(a.a),a.z-15*Math.cos(a.a),paper,4)
        }
        add('</g>')
      }
      if(!link.loop){
        const a=link.end
        box(a.x-16.5,a.z,33,31,tone)
        draw(a.x-33,a.z-24,a.x-33,a.z+24,tone,11)
      }
    }
    if(!service)for(const [s,t] of c.tunnel){
      const a=c.path.at(s),b=c.path.at(t)
      for(const p of [a,b])box(p.x,p.z,55,18,ink)
      draw(a.x,a.z,b.x,b.z,paper,9,'stroke-dasharray="20 12"')
    }
  }
  const note=(x,z,a,b,color=ink,size=63)=>{
    cap(x,z,a,size,'middle',color)
    cap(x,z+77,b,size-5,'middle',color)
  }
  if(!service){
    // Numbers on the centre lines identify installed physical features.
    badge(-1308,front,'A',A.color,46);badge(-1465,town,'B',B.color,46)
    badge(-1363,upper,'C',C.color,46)
    badge(0,0,'+',ink,49)
    label(76,22,'0, 0',56,'start',muted)
    for(const c of [A,B]){
      const side=c.siding.path
      const a=side.start,b=side.end
      dot(a.x,a.z,21,ink)
      const p=c.id==='A'?1:-1
      draw(a.x,a.z,a.x,a.z-p*208,ink,4)
      note(a.x,a.z-p*216-(p>0?66:8),c.path.named('turnout').id+'    #6 L','X +1240')
      draw(b.x,b.z,b.x,b.z-p*197,muted,3)
      note(b.x,b.z-p*267,'止衝   '+side.id,'X '+n(b.x).toFixed(1),muted,57)
    }
    cap(533,-620,'B  •  田間留置線    Spur     R718 + 992 + 62',58,'middle',B.color)
    cap(237,1195,'A  •  站前側線    Spur     R718 + 1488 + 62',59,'middle',A.color)
    cap(1435,-1114,'R381    /    R315',64)
    cap(-1135,-1114,' 2 × S186   ∠   30°   +   30°   +   30°',61)
    cap(-1435,-610,'R315   ∠   45°  +  S248  +  45°',58,'middle',C.color)
    draw(-1527,-663,-1771,-699,C.color,4)
    dim(-496,496,667,838,'水瀨川   992')
    dim(164,536,242,388,'372')
    cap(350,134,'杉峠  •  Sugitōge',61,'middle',C.color)
    cap(0,813,'Minasegawa',60)
    draw(-1054,871,-1054,727,muted,6)
    note(-1054,599,'平交道','20-026',muted,61)
    cap(-320,-332,'B    Y 0    /    66    /    A    Y 0',62,'middle',B.color)
    cap(-320,-213,'C    Y +76    •    20-430',62,'middle',C.color)
    draw(-914,-233,-1940,-138,C.color,5)
    dot(crossings[2].x,crossings[2].z,22,C.color)
    note(-1484,136,'248   朱色桁架','124 + 248 + 124',amber)
    draw(-1700,115,-1990,0,C.color,4)
    add('<g transform="translate(-2835 0) rotate(-90)">')
    label(0,0,'20-461     2 × 124    /    A + B',66,'middle',ink,700)
    add('</g>')
    add('<g transform="translate(2797 0) rotate(-90)">')
    label(0,0,'可拆山蓋      LIFT-OFF RIDGE',63,'middle',muted,650)
    add('</g>')
    const mA=A.path.at(A.tunnel[0][0]),mC=C.path.at(C.tunnel[0][0])
    draw(mA.x-26,mA.z-58,1745,251,muted)
    note(1473,242,'A + B   554','第一、二楓隧道',ink,59)
    draw(mC.x-24,mC.z-134,1730,-181,muted)
    note(1422,-189,'C   375','杉峠隧道',ink,61)
    note(-1530,-323,'溪面   Y '+waterLevel,'Minase River',lake)
    cap(-320,-431,'軌頂高度與軌心距  /  Rail level & spacing',55,'middle',muted)
  }else{
    // Benchwork is projected from above. Lines share the actual run shape.
    for(const x of bents)rect(x-33.5,-1096,67,2192,'#d6bda2')
    for(const z of [-1096,1096]){
      box(0,z,4769,54,'#bd9871')
      for(const x of bents)box(x,z,87,87,ink)
    }
    for(const l of hatches){
      box(l.x,l.z,l.w,l.d,'#edf3ec','stroke="'+lake+'" stroke-width="7" '+dash)
      for(const side of [-1,1])box(l.x+side*l.w/2,l.z,41,l.d+62,'#a3b9ab')
      badge(l.x,l.z-135,'H'+(hatches.indexOf(l)+1),lake,70)
      label(l.x,l.z+10,l.w+' × '+l.d,61,'middle',ink,650)
      label(l.x,l.z+88,'淨寬  '+(l.w-41),55,'middle',lake)
      label(l.x,l.z+179,'('+l.x+', '+l.z+')',53,'middle',muted)
    }
    box(tray.x,tray.z,tray.w,tray.d,'#ead7bc','stroke="'+ink+'" stroke-width="5"')
    for(const [i,x] of controllers.entries()){
      box(x,packZ,138,125,room.circuits[i].color)
      label(x,packZ+22,room.circuits[i].id,65,'middle',paper,650)
      if(i<2)box(x+switchOffset,packZ,23,116,ink)
    }
    const runs=harness(room)
    for(const {id,path,turnout} of runs){
      const c=room.circuits.find(c=>id[0]===c.id)
      const p=path.map(([x,,z])=>n(x)+','+n(z)).join(' ')
      const [x,,z]=path.at(-1)
      line('M'+p,c.color,turnout?11:8,turnout?'stroke-dasharray="25 15"':'')
      if(turnout)box(x,z,34,34,c.color)
      else dot(x,z,16,c.color,paper,3)
      // Callout leaders keep A and B, 66 mm apart, legible on paper.
      const j=id[0]+(turnout?'T':id.at(-1))
      const [tx,tz]=({A1:[1592,1155],B1:[1731,739],C1:[-401,634],
        A2:[-1277,-1151],B2:[-1214,-694],C2:[535,-625],AT:[1343,645],BT:[1364,-720]})[j]
      draw(x,z,tx,tz,c.color,4)
      badge(tx,tz,j,c.color,62)
    }
    for(const x of bents)cap(x,1402,'X '+x,57,'middle',muted)
    cap(-1947,526,'框架  •  Bents',62,'middle',amber)
    cap(-1855,657,'79 × 79   /   Y −563',56,'middle',amber)
    draw(-2133,568,-2345,581,amber)
    cap(0,-539,'檢修口  •  Access openings',60,'middle',lake)
    cap(-1985,-442,'溪谷   /   River',60,'middle',lake)
    cap(-1966,-344,'X < −1440',56,'middle',lake)
    draw(-1424,-676,-1424,700,lake,4,dash)
    note(567,632,'控制托盤   '+tray.w+' × '+tray.d,'SX • Y '+packY,ink,57)
    draw(566,757,566,991,ink,4)
    note(1441,-563,'山蓋 C   '+Math.round(lids[1].right-lids[1].left)+' × '+Math.round(lids[1].span),'X +'+Math.round(lids[1].left)+'…'+Math.round(lids[1].right),muted,54)
    line('M1770 -525L1972 -436',muted,4)
    note(2016,450,'山蓋 A + B    '+Math.round(lids[0].right-lids[0].left)+' × '+Math.round(lids[0].span),'X +'+Math.round(lids[0].left)+'…'+Math.round(lids[0].right),muted,54)
    line('M2182 372L2236 264',muted,4)
  }
  add('</g>')
  // Right-hand key.
  draw(6897,886,6897,4925,light,6)
  const edge=7040
  const key=(y,t,size=59,color=muted,bold=false)=>label(edge,y,t,size,'start',color,bold?680:500)
  const title2=(y,t)=>{draw(edge,y-112,8175,y-112,ink,4);key(y,t,72,ink,true)}
  if(!service){
    title2(1020,'行車  /  Circuits')
    for(const [i,c] of room.circuits.entries()){
      const y=1199+421*i
      draw(edge,y-17,edge+110,y-17,c.color,22)
      label(edge+153,y,c.id+'   '+c.name[0],66,'start',c.color,710)
      key(y+94,c.name[1])
      key(y+179,'R'+c.path.minR+'   •   '+(c.path.length/1000).toFixed(3)+' m',62,ink)
      key(y+263,c.path.pieces.length+' 段    /    Y '+(c.id==='C'?'+'+elevation:'0'))
    }
    title2(2602,'站場  /  Stops')
    key(2733,'A + B   992 × 42 mm',61,ink,true)
    key(2824,'島式平直段   /   Island')
    key(2946,'B    1 116 × 27.5 mm',61,ink,true)
    key(3035,'站房側   /   Side')
    key(3151,'C    372 × 27.5 mm',61,ink,true)
    key(3240,'坡道不計   /   No ramps')
    key(3375,'兩端各 6 mm 餘裕',61,amber)
    key(3465,'6 mm margin per end')
    title2(3710,'圖例  /  Key')
    for(const [i,c] of ['#a4a49a',muted,lake,'#ae3826',ink].entries()){
      const y=3881+i*178
      if(i===1)rect(edge,y-57,113,64,'url(#stripe)')
      else if(i===4)line('M7040 '+(y-21)+'h44l69 -29m-69 29h69',ink,16)
      else rect(edge,y-45,113,39,c)
      label(7220,y,['月台   Platform','隧道   Tunnel','鋼梁   Girder','桁架   Truss','#6   20-202'][i],63,'start')
    }
    key(4794,'白線  /  Rail joints',60,muted)
  }else{
    title2(1020,'配線  /  Runs')
    key(1154,'代碼      淨長      延長線')
    key(1242,'ID         mm         × 900')
    for(const [i,item] of harness(room).entries()){
      const c=room.circuits.find(c=>item.id[0]===c.id)
      const y=1397+i*150
      key(y,c.id+(item.turnout?'T':item.id.at(-1)),68,c.color,true)
      label(7682,y,Math.round(item.run),68,'end')
      label(8043,y,item.extensions,68,'end',c.color,680)
    }
    key(2632,'長度另加 10% 安裝餘裕',58,amber,true)
    key(2728,'Add 10% to each run')
    title2(2987,'圖例  /  Key')
    for(const [i,t] of ['牽引   Feeder','道岔   Turnout','桌架   Frame','桌腳   Leg','可拆   Lift-off'].entries()){
      const y=3152+141*i
      if(i<2)draw(edge,y-22,edge+120,y-22,lake,13,i?dash:'')
      else rect(edge,y-53,119,58,['','','#bd9871',ink,'url(#stripe)'][i])
      label(7221,y,t,62,'start')
    }
    title2(3992,'配置  /  Layout')
    key(4132,'24-825    × '+harness(room).filter(t=>!t.turnout).reduce((s,t)=>s+t.extensions,0),65,ink,true)
    key(4222,'扣除 900 mm 接頭線')
    key(4312,'Credit 900 mm leads')
    key(4460,'24-841    × '+harness(room).filter(t=>t.turnout).reduce((s,t)=>s+t.extensions,0),65,ink,true)
    key(4550,'轉轍機自帶線長待量')
    key(4640,'Check motor leads')
    key(4794,'上視  /  From above',60,muted)
  }
  draw(210,5037,8182,5037,ink,6)
  label(226,5236,service?'控制器與檢修  /  Under the table':'桌體與路線  /  Dimensions',82,'start',ink,700)
  label(232,5389,service?'三個檢修蓋均向上取出。山蓋可從右側走道接近。托盤完全收於桌腳之間。':'假設室內 21.96 m²，拉門開於站前側。桌面 12.50 m²。三圈均為平坡，溪谷降低形成高差。',67,'start')
  label(232,5514,service?'Lift the three hatches. Reach both tunnel caps from the east. Trial-fit covers and cable routes.':'Room and sliding door assumed. Level circuits. Track centres and dimensions in model mm.',64,'start',muted)
  label(232,5652,service?'僅為低壓線長估算  /  Cable estimate only. Verify access, loading and electrical compatibility.':'數位配置  /  Digital layout for trial assembly. Confirm clearances before cutting.',63,'start',amber)
  label(7539,5254,'校尺   /   Check 50 mm',61,'middle',ink,600)
  for(let j=0;j<4;j++)rect(7039+250*j,5389,250,65,j%2?paper:ink,'stroke="'+ink+'" stroke-width="4"')
  for(const i of [0,1,2])label(7039+500*i,5575,['0','500','1000'][i],62)
  return block(figs)+'\n</svg>\n'
}
