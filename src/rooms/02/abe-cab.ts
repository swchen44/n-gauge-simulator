import type {Group} from 'three'
import {PI,type V3} from '../../core/geometry.ts'
import type {Train} from '../../core/operation.ts'
import {Shop,M,type Label} from '../../render/workshop.ts'
import './bezel.ts'
import {aluminium,black,seal,across,signs as sides} from '../01/machine.ts'
import type {MakeGroup,Rider} from '../01/rolling.ts'
import {person} from './travellers.ts'
import {cabScreen} from './abe-plan.ts'

// Model-scale interpretation of the middle driving position. The speed
// pointer follows the simulator. Other dial faces and LCDs are transfers.
const leather=0x2d3033,plinth=0x414548,cast=0x535b60,ink=0x222931,ivory=0xc1bfb6
const tilt=.391,meterX=49.013,meterY=14.393
const mounted=(g:Shop,draw:()=>void)=>g.at([meterX,meterY,0],[0,0,-tilt],()=>g.at([0,0,0],PI/2,draw))
const angle=(v:number)=>(v/120-.5)*PI*1.441
const depth=.189

const dial:Label={size:144,bg:'#1e2325',art(c,w,h){
  c.translate(w*.5,h*.5);c.scale(w/200,h/200)
  c.strokeStyle='#98a39e';c.lineWidth=2.1;c.beginPath();c.arc(0,0,93,0,2*PI);c.stroke()
  c.fillStyle='#f4f4df';c.textBaseline='middle';c.textAlign='center'
  c.font='bold 19px Arial'
  for(let j=0;j<=120;j+=5){
    const a=angle(j),x=Math.sin(a),y=-Math.cos(a),r=j%10?81:74
    c.strokeStyle=j>90?'#f45e49':'#f2ecda';c.lineWidth=j%10?2.2:4
    c.beginPath();c.moveTo(x*r,y*r);c.lineTo(x*89,y*89);c.stroke()
    if(j%20===0)c.fillText(String(j),x*54,y*54)
  }
  c.fillStyle='#b7c6be';c.font='bold 15px Arial';c.fillText('km/h',0,61)
}}

const screen:Label={size:130,bg:'#1a3144',art(c,w,h){
  c.scale(w/236,h/152);c.font='bold 17px Arial'
  c.fillStyle='#286197';c.fillRect(0,0,236,25)
  c.fillStyle='#fff5db';c.fillText('RhB    ABe 8/12',9,18);c.fillText('3506',183,18)
  for(let i=0;i<3;i++){
    const x=13+i*73
    c.fillStyle='#b9c4c1';c.fillRect(x,51,63,25)
    c.fillStyle='#263443';c.fillRect(x+6,56,17,13);c.fillRect(x+39,56,17,13)
    for(const k of [13,49]){c.beginPath();c.arc(x+k,76,5,0,2*PI);c.fill()}
    c.fillStyle='#5abb87';c.fillRect(x,86,63,8)
    for(let j=0;j<2;j++){c.fillStyle='#5c7b8b';c.fillRect(x,102+11*j,58-17*j,5)}
  }
  c.fillStyle='#c4dad9';c.fillRect(102,35,30,3);c.fillRect(117,38,3,14)
  for(let j=0;j<6;j++){
    c.fillStyle=j===1?'#d5a342':'#638ea6';c.fillRect(8+37*j,129,32,16)
  }
}}

function panel(g:Shop){
  mounted(g,()=>{
    g.box(0,0,-.466,5.79,2.321,1.074,plinth,M.satin)
    g.box(0,.117,.094,2.129,2.024,.115,ink,M.satin)
    g.cyl(0,0,.096,1.913,.131,seal,M.lacquer,across)
    g.sign(0,0,.167,1.778,1.778,'Vitesse 3506',dial,0,1)
    g.cyl(0,0,.224,.19,.099,black,M.satin,across)
    for(const s of sides){
      for(let row=0;row<2;row++){
        const y=.595-row*.904
        g.box(1.921*s,y,.099,1.716,.863,.093,black,M.satin)
        for(let j=0;j<2;j++){
          const x=(1.49+j*.834)*s
          g.shape('bezel',x,y,.139,.79,.131,.79,cast,M.steel,across)
          g.shape('bezel',x,y,.192,.665,.064,.665,black,M.satin,across)
          for(let k=-3;k<=3;k++){
            const a=k*.711
            g.box(x+.274*Math.sin(a),y+.274*Math.cos(a),.233,.031,.065,.018,0xe0dfd0,M.glow,[0,0,-a])
          }
          g.box(x,y,.244,.049,.413,.023,0xe5b354,M.lamp,[0,0,.58*s-j*.209+row*.311])
          g.cyl(x,y,.255,.115,.037,aluminium,M.steel,across)
        }
      }
    }
    g.box(0,1.194,.139,5.941,.185,.921,ink,M.satin)
    for(const k of sides)g.box(k*2.897,0,.19,.139,2.281,.334,ink,M.satin)
  })
  for(const s of sides){
    g.at([48.352,14.271,4.387*s],.431*s,()=>g.at([0,0,0],[0,0,-.519],()=>g.at([0,0,0],PI/2,()=>{
      g.box(0,.06,-.362,3.422,2.298,.823,plinth,M.satin)
      g.box(0,.116,.081,3.177,1.994,.122,0x394146,M.zinc)
      g.box(0,.148,.155,2.397,1.602,.064,black,M.satin)
      g.sign(0,.15,.197,2.203,1.39,'RhB 3506 LCD',screen,0,2)
      for(const t of sides)for(let k=0;k<5;k++){
        const l=t===-1&&k===1
        g.box(t*1.377,.816-k*.334,.175,.219,.191,.106,l?0xf7c053:0x878d8a,l?M.glow:M.satin)
      }
      for(let i=0;i<7;i++)g.box(i*.328-.983,-.773,.164,.272,.162,.122,i===1?0x479877:aluminium,M.zinc)
      g.box(0,1.266,.093,3.569,.244,.822,ink,M.satin)
    })))
    // Two grips between the knees and the main panel.
    const z=1.592*s
    g.box(47.381,12.133,z,1.652,3.122,.991,plinth,M.seat)
    g.box(47.472,13.701,z,1.213,.096,.717,aluminium,M.steel)
    g.box(47.472,13.764,z,.956,.074,.217,ink,M.satin)
    g.tube([47.502,13.722,z],[47.337,14.643,z],.177,seal,M.steel)
    g.cyl(47.35,14.586,z,.34,.737,black,M.lacquer,across)
    g.cyl(47.35,14.586,z+.374*s,.246,.048,s<0?0xc64435:0xf0bc35,M.glow,across)
    g.box(46.967,12.836,s*5.756,2.09,.654,3.82,cast,M.satin)
    for(let j=0;j<3;j++)for(let k=0;k<5;k++){
      const lit=j===1&&k===3
      g.box(46.52+j*.357,13.188,s*(4.168+.34*k),.261,.137,.257,lit?0x7bd27e:0x828988,lit?M.glow:M.satin)
    }
    g.cyl(46.897,13.224,s*6.544,.825,.174,0xf0b037,M.zinc)
    g.cyl(46.897,13.446,s*6.544,.654,.407,0xbb3627,M.lacquer)
  }
}

export function cabMeter(group:MakeGroup,body:Group,d:number){
  const needle=group(g=>{
    g.box(0,.277,0,.031,.826,.052,0xff844e,M.lamp)
    g.oval(0,.695,0,.028,.055,.056,0xffba73,M.lamp)
  },body)
  needle.name='Tachometer 3506'
  needle.position.set(d*(meterX-depth*Math.cos(tilt)),meterY+depth*Math.sin(tilt),0)
  needle.rotation.set(0,d<0?PI:0,-tilt,'YZX')
  return (t:Train)=>{needle.rotation.x=angle(t.v)}
}

function chair(g:Shop,riders:Rider[],i:number){
  const x=45.146
  g.box(x,10.239,0,3.423,.477,2.924,plinth,M.steel)
  g.cyl(x,11.552,0,1.262,2.982,seal,M.steel)
  for(let k=0;k<4;k++)g.cyl(x,11.096+k*.437,0,1.699,.23,leather,M.satin)
  g.box(x-.121,12.672,0,3.053,.397,2.988,plinth,M.steel)
  g.shape('seatPad',x,13.115,0,3.519,.668,3.279,leather,M.seat)
  g.shape('recline',x-1.092,14.836,0,.849,3.936,3.11,leather,M.seat,[0,0,.103])
  g.shape('seatPad',x-1.438,17.591,0,1.553,.797,2.459,leather,M.seat,[0,0,1.529])
  for(const s of sides){
    const z=s*1.478
    g.cyl(x-1.417,16.86,.746*s,.157,1.239,aluminium,M.steel)
    g.box(x-.28,13.975,z,2.414,.379,.443,leather,M.satin)
    g.box(x-1.143,13.317,z,.353,1.678,.362,plinth,M.zinc)
    const wire:V3[]=[[x-1.477,16.605,s*.746],[x-2.191,17.181,s*.746],[x-2.194,17.012,s*1.994],
      [x-2.194,17.242,s*2.114],[x-2.201,17.878,s*.99],[x-2.201,18.07,0]]
    for(let j=1;j<wire.length;j++)g.tube(wire[j-1],wire[j],.067,seal,M.steel)
  }
  const part=person(g,[x,9.796,0],-PI/2,'operator',0xb7392a,
    ['坐在中央駕駛位的阿萊格拉司機','Allegra driver in the centre seat'])
  part.key=g.source.key+'-driver-'+i;part.moving=true
  riders.push({part,car:i,at:part.pos,yaw:part.yaw})
}

export function allegraDesk(g:Shop,riders:Rider[],i:number){
  const length=52.436-cabScreen
  g.box(cabScreen+length/2,9.173,0,length,1.277,11.761,0x585e5d,M.seat)
  g.box(44.695,9.378,0,11.081,.842,16.004,0x585e5d,M.seat)
  g.box(44.006,21.578,0,9.696,.538,15.898,ivory,M.interior)
  g.box(49.118,21.017,0,1.652,.852,12.592,0xb5b4aa,M.interior,[0,0,-.395])
  g.box(49.627,20.542,0,.666,.298,12.913,seal,M.satin)
  g.box(49.512,20.328,0,.872,.145,12.926,ink,M.satin)
  g.box(50.149,11.613,0,3.797,3.896,10.962,plinth,M.seat)
  g.box(50.686,13.517,0,2.791,.471,10.892,cast,M.satin)
  for(const s of sides){
    const w=s*8.071
    g.box(41.005,15.544,w,3.713,11.909,.554,ivory,M.interior)
    g.box(40.947,16.7,w-.34*s,2.352,6.266,.102,ink,M.lampLens)
    g.box(41.044,13.038,7.214*s,2.76,.262,.533,ivory,M.plaster)
    g.cyl(40.029,14.501,7.289*s,.152,2.067,aluminium,M.steel)
    g.box(46.185,11.243,7.97*s,6.623,3.131,.589,ivory,M.interior)
    g.box(46.253,12.94,7.924*s,7.102,.291,.821,seal,M.satin)
    g.box(45.807,20.992,7.308*s,6.69,.76,1.622,ivory,M.interior,[.443*s,0,0])
    g.box(45.989,20.501,7.668*s,6.684,.504,.463,ink,M.satin,-.179*s)
    g.cyl(44.938,21.292,4.547*s,1.89,.197,0xaaa79e,M.steel)
    for(let k=-3;k<=3;k++)g.box(44.938+.191*k,21.192,4.547*s,.087,.062,1.534-k*k*.085,plinth,M.satin)
    g.box(41.721,21.306,3.512*s,1.827,.143,1.026,0xfff2ce,M.glow)
  }
  chair(g,riders,i)
  panel(g)
}
