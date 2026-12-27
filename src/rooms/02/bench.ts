import * as T from 'three'
import {PI,rng} from '../../core/geometry.ts'
import type {Stage} from '../../render/stage.ts'
import type {Layout} from '../../core/types.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {slices,front,back,top,incision,hx} from './outline.ts'
import {railPrint} from './posters.ts'
import {wallExhibit} from './exhibit.ts'
import mountainPrint from './landscape.generated.json' with {type:'json'}

const pair=[-1,1],gold=0xb79154,oak=0x845534,brown=0x39221a,pine=0x17433e
function shutters(g:Shop){
  const ivory=0xe6e1d5,lined=0xc8c3b8
  g.box(0,142,12,1652,1626,20,0xf1f2eb,M.softbox)
  for(const s of pair){
    g.box(0,142+844*s,54,1754,86,87,0xd9d5c8,M.shutter)
    g.box(0,142+891*s,86,1798,18,34,ivory,M.shutter)
    g.box(0,142+808*s,96,1692,14,11,lined,M.shutter)
    for(const i of [0,1]){
      const x=(414+414*i)*s
      g.box(x,142,63,53,1604,74,ivory,M.shutter)
      for(const d of pair)g.box(x+21*d,142,101,5,1603,7,lined,M.shutter)
      if(!i)g.box(x,142,99,2.7,1604,4,0x9c998f,M.shutter)
    }
    g.box(868*s,142,56,40,1692,83,ivory,M.shutter)
    g.box(892*s,142,72,14,1770,48,lined,M.shutter)
    for(const y of [-529,142,815]){
      const x=846*s
      g.box(x,y,100,30,48,5,0xcac5b7,M.zinc)
      g.cyl(x,y,105,10,57,0xc7bb9d,M.zinc)
      for(const t of pair)g.cyl(x+9*s,y+t*13,103,4.8,2.4,0x716653,M.steel,[PI/2,0,0])
    }
  }
  g.box(0,142,56,54,1604,84,0xe0dbce,M.shutter)
  g.box(0,142,98,4,1604,5,0x848076,M.shutter)
  for(const x of [-621,-207,207,621]){
    const lean=x<0?-.924:-1.006
    for(let j=-10;j<=10;j++){
      const y=142+j*76
      g.box(x,y,59,361,10.7,92,0xeee9dd,M.shutter,[lean,0,0])
      g.box(x,y+34,92,8.4,6.4,27,0xb5ad9a,M.shutter)
    }
    g.box(x,156,107,14,1545,14,ivory,M.shutter)
  }
  g.box(0,-749,64,1772,36,115,0xcec8bb,M.shutter)
  g.box(0,-716,80,1820,44,159,0xe2dfd3,M.shutter)
  g.box(0,-700,153,1824,14,25,0xf2eee1,M.shutter)
}
function panorama(g:Shop,stage:Stage,wall:number){
  const x=608,y=-86,w=2304,h=648
  const backing=g.catalog.add('alpenbild',[x,y-h/2-17,wall+18],[w+34,h+34,36],1,0,undefined,'Alpenbild')
  backing.inspection={id:'inspect',name:['雪峰遠景掛畫','Snow peaks panorama'],eye:[572,12,-797],target:[x,y,wall+25],fov:95.8,aperture:0}
  const image=new Image()
  image.src=mountainPrint
  g.use(backing,()=>g.at([x,y,12],0,()=>{
    g.box(0,0,0,w+34,h+34,17,brown,M.veneer)
    g.box(0,0,9.5,w+11,h+11,3,0xf4eddb,M.plaster)
    for(const s of pair){
      g.box(s*(w/2+11.5),0,13,12,h+34,19,brown,M.veneer)
      g.box(0,s*(h/2+11.5),13,w+10,12,19,brown,M.veneer)
      g.box(s*(w/2+5.17),0,16,2.25,h+10,6,gold,M.zinc)
      g.box(0,s*(h/2+5.17),16,w+10,2.25,6,gold,M.zinc)
    }
    g.sign(0,0,11.5,w,h,'Alpenbild',{bg:'#9dafb6',print:{image,height:h,redraw:()=>{
      stage.still.clear();stage.pausedFrame.invalidate()
    }}})
  }))
}
function poster(g:Shop,x:number,y:number,i:number){
  const w=430,h=546
  g.at([x,y,14],0,()=>{
    g.box(0,0,0,w,h,19,0x2c1d17,M.veneer)
    g.box(0,0,12,w-36,h-36,7,0xe6ddc9,M.plaster)
    for(const s of pair)for(const [d,t,z,col] of [[0,16,17,brown],[16,5,22,0x684526],[21,3,20,gold]]){
      g.box(s*(w/2-d-t/2),0,z,t,h-d*2,18,col,M.veneer)
      g.box(0,s*(h/2-d-t/2),z,w-d*2-2*t,t,18,col,M.veneer)
    }
    g.sign(0,0,16.62,336,448,'Falkental / '+i,{bg:'#efdfc0',size:334,art:(ctx,w,h)=>railPrint(ctx,w,h,i)})
    g.box(0,0,21.31,w-51,h-51,.43,0xb9c9c7,M.glass)
  })
}
export function interior(stage:Stage,g:Shop,layout:Layout){
  const r=rng(227),[rw,rh,rd]=layout.room,H=layout.table[1]
  const room=g.catalog.add('shell',[0,-H,0],[rw,rh,rd],rw*rd/1e6)
  g.use(room,()=>{
    g.box(0,-H-32,0,rw+12,60,rd+12,0x39281b,M.parquet)
    const d=rd/23
    for(let i=0;i<23;i++){
      let x=-rw/2
      while(x<rw/2){
        const len=Math.min(rw/2-x,x===-rw/2?174+439*(i%3):r(1083,1665))
        g.box(x+len/2,-H-2.61,d*(i-11),Math.max(1,len-1.21),5.22,d-1.29,tint(0x7c563b,r(.911,1.123)),M.parquet)
        x+=len
      }
    }
  })
  for(let i=0;i<4;i++){
    const group=new T.Group(),s=new Shop(g.catalog,g.materials,group,0,room)
    const len=i%2?rd:rw,span=(i%2?rw:rd)/2,rot=i*PI/2
    group.rotation.y=-rot
    group.position.set(Math.sin(rot)*span,0,-Math.cos(rot)*span)
    stage.wall(group,new T.Plane(new T.Vector3(Math.sin(rot),0,-Math.cos(rot)),158-span))
    s.box(0,rh/2-H,-25,len+36,rh,50,0xe2dace,M.lining)
    s.box(0,-H+56,9,len,112,18,0xccc4b4,M.shutter)
    s.box(0,-H+11,19,len,22,21,0xd6cdbd,M.shutter)
    s.box(0,-H+108,16,len,16,19,0xe9e0d0,M.shutter)
    s.box(0,-H+121,12,len,11,14,0xe0dacd,M.shutter)
    s.box(0,rh-H-55,15,len,110,40,0xe9e1d2,M.shutter)
    for(const k of pair)s.box(k*(len/2-7),rh/2-H,7,16,rh,16,0xc7beaa,M.veneer)
    if(i===1)shutters(s)
    if(i===0){
      panorama(s,stage,-span)
      wallExhibit(s,-span)
      for(const [j,x] of [-1230,-480,270,1440].entries())poster(s,x,768,j)
    }
    if(i===3){
      for(const [j,x] of [-805,0,805].entries())poster(s,x,779,3-j)
    }
    if(i===2){
      const x=-layout.door.x,w=layout.door.width
      s.box(x,125,14,w,2062,29,0x754b2d,M.veneer)
      for(const t of pair){
        s.box(x+t*(w/2+31),139,25,65,2090,54,0x543c24,M.veneer)
        s.box(x,122+t*504,36,w-163,742,23,0x674529,M.veneer)
      }
      s.box(x,1212,28,w+143,67,58,0x573923,M.veneer)
      // Mortise lock, brass rosette and lever. The door is close to the
      // observer when looking down the length of the railway.
      const u=x-344
      s.box(u,59,31,41,159,6,0x704725,M.zinc)
      s.box(u,59,35,37,153,4,0x9e7c49,M.steel)
      for(const f of [-10,127])screw(s,u,f,38,7,f)
      for(const y of [24,96]){
        s.cyl(u,y,38,43,5,0x745638,M.zinc,[PI/2,0,0])
        s.cyl(u,y,42,35,5,0xbb975f,M.steel,[PI/2,0,0])
      }
      s.cyl(u,27,45,9,1.6,0x251c17,M.zinc,[PI/2,0,0])
      s.box(u,19,45,5,13,2,0x251c17,M.zinc)
      s.cyl(u,96,70,21,52,0x916d37,M.steel,[PI/2,0,0])
      s.cyl(u,96,85,24,9,0xcfa567,M.steel,[PI/2,0,0])
      s.tube([u,96,96],[u+119,93,96],19,gold,M.steel)
      s.shape('oval',u,96,96,21,21,21,gold,M.steel)
      s.shape('oval',u+118,93,96,31,22,23,0xc7a974,M.steel)
      poster(s,-1007,682,0)
    }
    s.finish()
  }
  // The ceiling enters the same cutaway as the four walls. Its two
  // opal panels correspond to the reflected strips on the train roofs.
  const roof=new T.Group(),c=new Shop(g.catalog,g.materials,roof,0,room)
  const y=rh-H
  stage.wall(roof,new T.Plane(new T.Vector3(0,1,0),104-y))
  c.box(0,y+18,0,rw+18,36,rd+18,0xdedacf,M.gallery)
  for(const [x,z,w,d] of [[-465,-331,2730,487],[375,1161,2590,305]]){
    c.box(x,y-14,z,w+29,32,d+31,0x908c83,M.zinc)
    c.box(x,y-32,z,w+22,14,d+22,0xece3cf,M.satin)
    c.box(x,y-41,z,w,9,d,0xfff8e7,M.diffuser)
    for(const s of pair)c.box(x+s*w/6,y-46,z,9,6,d,0xb1afa1,M.satin)
  }
  c.finish()
}

// Solid lipping on the drawer fronts protects the edge of the plywood.
// Each fitting belongs to the handmade bench, not a separate retail kit.
function screw(g:Shop,x:number,y:number,z:number,d:number,angle:number){
  g.cyl(x,y,z,d,1.65,0x8f7749,M.zinc,[PI/2,0,0])
  g.box(x,y,z+.84,d*.72,.128*d,.15,0x483822,M.steel,[0,0,angle])
}
function plinth(g:Shop,x:number,z:number,h:number,right:boolean){
  const w=508,d=798,mat=right?0x25423a:oak,finish=M.casework
  g.at([x,-h,z],0,()=>{
    g.shadow(0,.5,0,1022,1455,.93)
    g.box(0,36,0,w-54,72,d-79,0x231e18,finish)
    g.box(0,351,0,w,582,d-8,mat,finish)
    for(const s of pair){
      g.box(s*(w/2-7),350,d/2-2,14,584,24,tint(mat,.9),finish)
      g.box(s*(w/2-9),350,d/2+11,10,579,5,tint(mat,1.09),finish)
    }
    g.box(0,351,d/2-3,w-27,577,3,0x1c1712,finish)
    g.box(0,631,0,w+24,34,d+32,brown,finish)
    g.box(0,64,2,w+5,12,d+21,tint(mat,.81),finish)
    for(let i=0;i<3;i++){
      const y=167+182*i,stain=tint(mat,.977+.035*i),lip=tint(stain,1.106)
      g.box(0,y,d/2+7,w-34,175,16,stain,finish)
      for(const t of pair){
        g.box(0,y+t*82.5,d/2+17,w-35,9,6,lip,finish)
        g.box(t*232,y,d/2+17,9,156,6,lip,finish)
        g.box(0,y+t*77,d/2+15.2,w-52,2.3,1.7,tint(mat,.77),finish)
        g.cyl(65*t,y+44,d/2+16,22,3,0x473421,M.zinc,[PI/2,0,0])
        g.cyl(65*t,y+44,d/2+18,18,4,0x866544,M.steel,[PI/2,0,0])
        g.cyl(65*t,y+44,d/2+33,11,35,0xb48e65,M.steel,[PI/2,0,0])
        g.cyl(71*t,y+44,d/2+49,15,5,gold,M.zinc,[0,0,PI/2])
      }
      g.tube([-82,y+44,d/2+49],[82,y+44,d/2+49],12.2,gold,M.steel)
      // Folded card holder with separate lips and removable paper.
      g.box(0,y-22,d/2+16,122,39,4,0x59422e,M.zinc)
      g.box(0,y-22,d/2+18,118,37,3,0xad8655,M.steel)
      for(const t of pair){
        g.box(0,y-22+t*16,d/2+21,94,4,4,0xa58c61,M.steel)
        g.box(t*46,y-22,d/2+21,3,30,4,gold,M.steel)
        screw(g,t*53,y-22,d/2+20.35,6,-i+t*.61)
      }
      g.sign(0,y-22,d/2+19.8,90,29,(right?['Werkzeug','Farbe','Kabel']:['Schienen','Wagen','Lokomotiven'])[i],
        {bg:'#e5d3af',ink:'#413228',font:'Georgia,serif',size:47})
    }
  })
}
export function bench(stage:Stage,g:Shop,layout:Layout){
  interior(stage,g,layout)
  const H=layout.table[1]
  g.kit('timber',[0,0,0],[3048,H,1524],()=>{
    const xx=slices(6)
    // The painted fascia, nameplate and drawer front come off for
    // maintenance. Keep the base and its edging in place under the feet.
    const trim=new Shop(stage.catalog,stage.materials,stage.sceneryLids,490,g.source)
    function face(x:number,z:number,u:number,v:number){
      const m=top-incision(x,z),n=top-incision(u,v)
      const bands=(a:number,b:number,c:number,d:number,col:number,mode:number)=>
        (a>=-239?trim:g).face([[x,a,z],[u,b,v],[u,d,v],[x,c,z]],col,mode)
      bands(-258,-258,-249,-249,0x162723,M.veneer)
      bands(-249,-249,-239,-239,0x264c41,M.satin)
      bands(-239,-239,m-14,n-14,pine,M.fascia)
      bands(m-14,n-14,m-11,n-11,0x9d874e,M.zinc)
      bands(m-11,n-11,m,n,0x423f2e,M.veneer)
    }
    for(let j=1;j<xx.length;j++){
      const x=xx[j-1],u=xx[j],a=front(x),b=front(u),c=back(x),d=back(u)
      face(x,a,u,b);face(u,d,x,c)
      g.face([[x,-258,c],[u,-258,d],[u,-258,b],[x,-258,a]],0x593d30,M.veneer)
      g.face([[x,-240,a],[u,-240,b],[u,-240,d],[x,-240,c]],0x9e7956,M.veneer)
    }
    for(const s of pair){
      const x=s*hx
      if(s===1)face(x,front(x),x,back(x))
      else face(x,back(x),x,front(x))
      plinth(g,1018*s,-64,H,s===1)
      g.box(0,-671,213*s,1530,85,50,0x432f22,M.casework)
      g.box(0,-283,286*s,1530,58,44,brown,M.casework)
    }
    g.box(0,-610,0,1530,38,558,0x805439,M.casework)
    furniture(trim)
    trim.finish()
  },0,10.71)
}
function furniture(g:Shop){
    const z=front(830)
    // The valley and return sections lift out separately. Leave a small
    // reveal where the bent facing meets each flat name-board.
    for(const side of pair){
      for(const u of [648,1128]){
        const x=side*u,slope=(front(x+1)-front(x-1))*.5
        g.at([x,0,front(x)],-Math.atan(slope),()=>{
          g.box(0,-130,.47,3.16,216,1.28,0x0e2927,M.satin)
          g.box(2.19,-130,.63,1.36,216,1.29,0x386055,M.satin)
          for(const y of [-45,-213])for(const i of pair)screw(g,i*11,y,.94,6.87,side*(u+y+i))
        })
      }
    }
    g.box(-897,-127,z,398,85,5,0x232821,M.veneer)
    g.box(-897,-127,z+3,390,79,4,0xbe9556,M.steel)
    g.sign(-897,-127,z+5.47,379,69,'F A L K E N T A L',{font:'Georgia,serif',weight:700,size:96,bg:'#153330',
      ink:'#f6daa4',border:'#c18e51',secondary:'BERGBAHN   •   1 : 150    /    N° 02'})
    for(const s of pair)for(const t of pair)screw(g,-897+s*178,-127+t*24,z+6.27,6.4,.94*s+.24*t)
    g.box(881,-151,z+2,379,148,7,0x0a1714,M.satin)
    g.box(881,-151,z+8,369,138,11,0x1a463b,M.casework)
    for(const s of pair){
      g.box(881+s*179,-151,z+15,7,131,6,0x285647,M.satin)
      g.box(881,-151+s*64,z+15,354,7,6,0x285647,M.satin)
      g.box(881+s*119,-221,z+16,52,14,3,0x584735,M.zinc)
      g.cyl(881+s*119,-223,z+20,8,55,0xa68c56,M.steel,[0,0,PI/2])
      for(const t of pair)screw(g,881+s*119+t*17,-217,z+18.4,4.8,t)
    }
    g.cyl(881,-164,z+15,23,5,0x5e4e30,M.zinc,[PI/2,0,0])
    g.cyl(881,-164,z+19,16,4,0xb99556,M.steel,[PI/2,0,0])
    g.box(881,-165,z+21.11,2.5,9,.43,0x1a201a,M.zinc)
    g.box(881,-107,z+16,93,27,8,0x132a25)
    for(const t of pair)g.box(881+t*38,-108,z+28,9,17,27,0x867550,M.zinc)
    g.tube([833,-108,z+39],[929,-108,z+39],8,0xaba395,M.steel)
}
