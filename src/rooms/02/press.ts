import {PI} from '../../core/geometry.ts'
import {Shop,M} from '../../render/workshop.ts'
import {railPrint} from './posters.ts'

// Printed miniatures. The two times on the platform signs also appear
// on the yellow station timetable, part of the fictitious exhibition.
type Art=(c:CanvasRenderingContext2D,w:number,h:number)=>void
const paper='#f4e8ce',black='#1e2830',red='#a12826'
export const departures:Art=(c,w,h)=>{
  c.scale(w/304,h/460)
  c.fillStyle='#ead7a1';c.fillRect(0,0,304,460)
  c.fillStyle=black;c.font='bold 36px Arial';c.fillText('Abfahrt',12,43)
  c.font='bold 14px Arial';c.fillText('Départ',174,26)
  c.fillText('Partenza',174,42)
  c.fillStyle=red;c.fillRect(251,8,44,41)
  c.fillStyle=paper;c.fillRect(269,13,8,30);c.fillRect(258,24,30,8)
  c.fillStyle=black;c.fillRect(0,55,304,30)
  c.fillStyle=paper;c.font='bold 19px Arial';c.fillText('Falkental',13,77)
  c.font='14px Arial';c.fillText('Sommer',222,76)
  const list=[
    ['07.18','R','Felsgalerie','2'],['08.05','R','Dorfmühle','1'],
    ['08.37','RE','Belvedere','1'],['09.18','R','Felsgalerie','2'],
    ['09.42','D','Burgkapelle','1'],['10.16','RE','Belvedere','1'],
    ['10.19','R','Felsgalerie','2'],['10.54','R','Dorfmühle','1'],
    ['11.16','RE','Belvedere','1'],['11.19','R','Felsgalerie','2']
  ]
  c.fillStyle=black;c.font='12px Arial'
  c.fillText('Zeit',17,101);c.fillText('Richtung',103,101);c.fillText('Gleis',257,101)
  for(const [i,[time,kind,destination,track]] of list.entries()){
    const y=129+i*30
    c.fillStyle='#726347';c.fillRect(13,y-22,279,1.4)
    c.fillStyle=kind==='RE'?red:black;c.font='bold 20px Arial'
    c.fillText(time,14,y);c.fillText(destination,103,y,149)
    c.font='bold 14px Arial';c.fillText(kind,73,y);c.fillText(track,268,y)
  }
  c.fillStyle=black;c.fillRect(13,411,279,2)
  c.font='bold 13px Arial';c.fillText('FALKENTALER BERGBAHN',15,435)
  c.fillText('C · D',254,435)
}

// Moulded fingers turn the outer corners. A physical hinge joins both
// leaves so print on the far side of the fold stays in the right place.
function news(page:number):Art{
  return (c,w,h)=>{
    c.scale(w/200,h/284)
    c.fillStyle=paper;c.fillRect(0,0,200,284)
    c.fillStyle=black;c.font='bold 23px Georgia';c.textAlign='center'
    c.fillText(page===0?'Talpost':page===1?'Falkental heute':page===2?'Berg & Bahn':'Kultur',100,28,181)
    c.fillStyle=red;c.fillRect(11,34,178,3)
    c.fillStyle=black;c.font='bold 12px Arial'
    c.fillText(['Heidi unter Dampf','Sommertag im Tal','Über die Viadukte','An der Mühle'][page],100,54,170)
    for(let j=0;j<3;j++)for(let i=0;i<25;i++){
      c.fillStyle=i%6===0?'#534b3a':'#676258'
      c.fillRect(12+60*j,64+i*8.24,i%6===5?37:54,3)
    }
    c.save()
    c.translate(page%2?11:69,65)
    c.beginPath();c.rect(0,0,118,138);c.clip()
    railPrint(c,118,138,[0,2,1,3][page])
    c.restore()
  }
}
export function newspaper(g:Shop){
  const leaf=1.139,angle=.224
  g.at([0,2.084,1.973],[.222,0,0],()=>{
    for(const s of [-1,1]){
      g.at([leaf*.5*Math.cos(angle)*s,0,-leaf*.5*Math.sin(angle)],[0,s*angle,0],()=>{
        g.box(0,0,0,leaf,1.663,.053,0xaa9f86,M.plaster)
        for(const side of [-1,1]){
          const page=(s>0?1:0)+(side>0?0:2)
          g.sign(0,0,side*.031,leaf,1.653,'Talpost-'+page,
            {art:news(page),size:137,bg:paper},side===1?0:PI)
        }
      })
    }
  })
}
