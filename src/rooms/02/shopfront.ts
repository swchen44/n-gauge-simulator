import {PI,TAU,rng,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {sides,linen,iron,dark,brass,walnut,clockFace,typeface,swissFlag} from './craft.ts'

// Small displays are part of their respective building kits. The contents
// have individual silhouettes. One front sheet of clear styrene closes the bay.
const cream=0xf3deb0,azure=0x40697c,crust=0xb46828,cocoa=0x532d1f
const names=['Brot','Zopf','Gipfeli','Torte','Schoggi','Linzertorte','Käse','Hartkäse','Alpkäse']
function cost(g:Shop,x:number,y:number,j:number){
  g.box(x,y+.43,4.405,2.51,.978,.14,walnut,M.wood)
  g.sign(x,y+.43,4.489,2.381,.89,names[j],{size:32,ink:'#62301b',bg:'#f5dfac'})
}
function bread(g:Shop,x:number,y:number,j:number){
  const side=j%3,panel=j>2
  g.at([x,y,2.76],0,()=>{
    g.box(0,.208,0,7.241,.399,2.7,0xab723e,M.wood)
    for(let k=-5;k<=5;k++)g.box(k*.61,.241,1.39,.213,.41,.153,0x864d26,M.wood)
    if(side===1){
      for(const t of [-1,1]){
        for(let a=-4;a<=4;a++){
          const dx=.556*a,sw=1-.022*a*a
          const dy=1.03+sw*.245*Math.cos(a*1.93+t*PI/2)
          g.oval(dx,dy,t*.398,1.434*sw,.839*sw,1.729*sw,a%2?0xd4923e:0xe9ad53,M.satin,[0,.62*t,.02*a])
        }
      }
    }else if(side===2){
      for(const a of [-1,0,1])g.at([2.223*a,.676,0],.071*a,()=>{
        for(let k=0;k<6;k++)g.oval(.865*Math.cos(k*.59),.188,.832*Math.sin(k*.59)-.26,.874,.731,1.041,
          k%2?0xcc8332:0xe6ab52,M.satin,[0,-k*.59,0])
      })
    }else for(const t of [-1,1]){
      g.oval(t*1.732,1.041,0,3.196,1.694,2.39,panel?0xd39346:crust,M.satin)
      for(const k of [-1,0,1])g.oval(t*1.732+.613*k,1.802-k*k*.08,.171,.289,.211,1.036,0xeacc8b,M.satin,[0,.33,0])
    }
  })
  cost(g,x+2.94,y,j%3)
}

function pastry(g:Shop,x:number,y:number,j:number,cheese=false){
  const tinting=[0xcb6c4a,cocoa,0xa8472c][j%3]
  for(const s of sides){
    const p=x+1.924*s,c=cheese?(j%2?0xd69d36:0xe1b94f):tinting
    const n=(j+(s+1)/2)%3
    g.cyl(p,y+.088,2.745,3.451,.19,linen,M.satin)
    if(cheese){
      for(let k=0;k<=n;k++){
        g.cyl(p,y+.554+k*.847,2.745,3.117-k*.134,.771,c,M.satin)
        g.cyl(p,y+.927+k*.847,2.745,3.063-k*.134,.104,0xf7d377,M.satin)
      }
    }else{
      g.cyl(p,y+.77,2.745,2.925,1.19,n===2?cream:c,M.satin)
      g.cyl(p,y+.89,2.745,2.989,.269,0xf6c784,M.satin)
      g.cyl(p,y+1.47,2.745,3.091,.313,n===1?0xe1ad7a:c,M.satin)
      for(let k=0;k<7;k++){
        const a=TAU*k/7
        g.oval(p+.969*Math.cos(a),y+1.712,2.745+.969*Math.sin(a),.499,.539,.52,n===1?0x5b2e1a:k%2?0x94231b:cream,M.satin)
      }
    }
  }
  cost(g,x,y,(cheese?6:3)+j%3)
}

function watch(g:Shop,x:number,y:number,j:number){
  const width=3.24+(j%3)*.43,tone=[0x573421,0x7b482b,0x573424][j%3]
  g.box(x,y+.17,2.37,width+1.37,.363,2.711,dark,M.wood)
  g.box(x,y+.557,2.37,width+.79,.411,2.522,tone,M.wood)
  if(j>2){
    g.box(x,y+2.3,2.36,width,3.713,1.931,tone,M.wood)
    g.box(x,y+3.879,2.36,width+1.044,.355,2.31,0xad7953,M.wood)
    g.box(x,y+4.18,2.36,width+.48,.31,2.22,dark,M.wood)
    for(const s of sides)g.cyl(x+s*width*.431,y+2.21,3.43,.241,3.1,brass,M.zinc)
    clockFace(g,x,y+2.229,3.323,2.87,brass)
  }else{
    g.cyl(x,y+2.258,2.364,3.969,1.781,tone,M.wood,[PI/2,0,0])
    clockFace(g,x,y+2.251,3.202,3.391,brass)
  }
  for(const t of sides){
    g.box(x+t*3.432,y+.438,3.091,1.621,.884,1.377,0x774932,M.wood)
    g.cyl(x+t*3.432,y+1.296,3.37,1.302,.46,brass,M.steel,[PI/2,0,0])
    g.cyl(x+t*3.432,y+1.296,3.63,.968,.103,cream,M.satin,[PI/2,0,0])
    g.oval(x+t*3.432,y+1.993,3.31,.482,.299,.231,brass,M.zinc)
  }
}

const bindings=[0x943824,0x496265,0xb77d40,0x443725,0x4d6a40,0xe4c790,0x57415b]
function bookshop(g:Shop,x:number,y:number,j:number){
  const rand=rng(315+j)
  for(let k=0;k<6;k++){
    const dx=x+(k>2?.746:-3.414)+k*.422,h=rand(1.783,2.819),c=bindings[(j+k)%bindings.length]
    g.box(dx,y+h/2,3.228,.398,h,1.623,c,M.paper)
    g.box(dx,y+h*.747,4.046,.361,.128,.051,0xe7c990,M.paper)
    g.box(dx,y+.216,4.046,.361,.089,.048,0xe7c990,M.paper)
  }
  for(let k=0;k<3;k++){
    const c=bindings[(5+j+k)%7]
    g.box(x,y+.181+k*.352,2.84,2.859,.359,1.639,c,M.paper)
    g.box(x,y+.173+k*.352,3.66,2.751,.172,.091,linen,M.paper)
  }
  const title=['BERGE','Via Mala','ALPEN','CHUR','Bernina','EIS'][j]
  g.at([x,y+2.324,3.226],[-.108,-.134,0],()=>{
    g.box(0,0,0,1.964,2.593,.381,linen,M.paper)
    g.sign(0,0,.208,2,2.63,title,{size:42,bg:['#783622','#375356','#9e702c'][j%3],ink:'#ffedbd',border:'#d1b66f',font:typeface,secondary:'ALPINA'})
  })
}

function apothecary(g:Shop,x:number,y:number,j:number,wine=false){
  for(let k=-2;k<=2;k++){
    const p=x+k*1.449,h=1.43+.43*((j+4+k)%3),c=wine?(k%2?0x2e4a32:0x531e14):[0x8d521b,0x355743,0x253859][(j+k+2)%3]
    g.cyl(p,y+h/2,3.24,1.044,h,c,M.polished)
    g.cyl(p,y+h*.48,3.24,1.074,h*.43,k%2?cream:0xdec8a7,M.paper)
    g.cyl(p,y+h*.52,3.24,1.109,.088,k%2?0x872f21:0x344350,M.paper)
    g.oval(p,y+h,3.24,1.044,.661,1.044,c,M.polished)
    g.cyl(p,y+h+.45,3.24,.496,.862,c,M.polished)
    g.cyl(p,y+h+.896,3.24,.63,.309,brass,M.zinc)
  }
}
function parcel(g:Shop,x:number,y:number,j:number){
  const r=rng(679+j)
  for(let k=0;k<2;k++){
    const w=r(2.811,3.682),h=r(1.18,2.34),p=x+(k-.5)*3.999
    g.box(p,y+h/2,2.78,w,h,2.371,k%2?0xcd9957:0xcea86d,M.paper)
    g.box(p,y+h/2,3.994,.153,h,.079,linen,M.paper)
    g.box(p,y+h*.39,4.006,w,.133,.091,linen,M.paper)
    g.box(p-.86,y+h*.71,3.981,.995,.507,.067,0xf2ebc9,M.paper)
    g.box(p+.91,y+h*.747,4,.476,.379,.081,k?0x634733:0x994127,M.paper)
    if(k===j%2){
      for(let m=0;m<6;m++)g.box(p+.3*Math.sin(m),y+h+.095+m*.177,2.766,2.061,.161,1.432,m===3?azure:linen,M.paper)
    }
  }
}

export function display(g:Shop,seed:number,left:number,w:number,wood:number,trim:number){
  const mid=left+w/2,pane=w/3
  g.box(mid,9,.77,w,13.6,.76,seed%2?0x88643e:0xad8b57,M.curtain)
  g.box(mid,14.819,3.621,w-1.06,.203,.432,0xffd88c,M.streetLight)
  g.box(mid,15.119,2.99,w,.391,4.246,wood,M.wood)
  for(const d of sides){
    g.box(mid+(w/2-.127)*d,9,2.776,.245,12.112,4.806,wood,M.wood)
  }
  for(let row=0;row<2;row++){
    const y=row*4.671+4
    g.box(mid,y-.27,2.97,w,.539,3.974,wood,M.wood)
    g.box(mid,y-.327,4.974,w,.123,.123,brass,M.zinc)
    for(let k=0;k<3;k++){
      const j=row*3+k,x=left+pane*(k+.5)
      switch(seed){
        case 4:bread(g,x,y,j);break
        case 6:pastry(g,x,y,j);break
        case 7:bookshop(g,x,y,j);break
        case 17:pastry(g,x,y,j,true);break
        case 22:watch(g,x,y,j);break
        case 23:parcel(g,x,y,j);break
        case 24:apothecary(g,x,y,j);break
        case 5:case 8:
          if(j===1||j===5)pastry(g,x,y,j,true)
          else apothecary(g,x,y,j,true)
      }
    }
  }
  g.box(mid,2.85,2.792,w,1.47,4.58,trim,M.wood)
  const right=left+w
  g.face([[left,3.56,5.153],[right,3.56,5.153],[right,15.09,5.153],[left,15.09,5.153]],0x4e6978,M.glass)
  for(let k=0;k<=3;k++){
    g.box(left+k*pane,9,5.22,.766,14.06,.81,trim,M.wood)
    g.box(left+k*pane,9,5.63,.221,13.74,.07,tint(trim,1.31),M.wood)
  }
  for(const v of [2.282,15.337])g.box(mid,v,5.174,w+1.55,.956,1.241,trim,M.wood)
  g.box(mid,2.925,5.221,w+1.418,.231,1.06,brass,M.zinc)
  for(const t of sides)g.box(mid+t*w*.248,13.892,5.344,w*.497,.272,.32,trim,M.wood)
}

// Painted projecting guild signs on curled iron brackets. Every design
// is drawn into the same letterpress sheet as the other signs.
function guild(c:CanvasRenderingContext2D,w:number,h:number,seed:number){
  c.scale(w/144,h/104)
  const gold='#f3cf81',light='#fff0c6'
  c.fillStyle=light;c.strokeStyle=gold;c.lineWidth=3.2
  c.strokeRect(4,4,136,96)
  c.strokeRect(9,9,126,86)
  const line=(x:number,y:number,X:number,Y:number)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
  const dot=(x:number,y:number,r:number)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
  for(const x of [13,131])for(const y of [13,91])dot(x,y,5)
  c.lineCap='round';c.lineJoin='round';c.lineWidth=6.4
  switch(seed){
    case 4:
      c.lineWidth=10
      c.beginPath();c.moveTo(38,66)
      c.bezierCurveTo(68,107,144,14,94,25)
      c.bezierCurveTo(64,31,89,77,47,75)
      c.bezierCurveTo(15,70,35,13,57,29)
      c.bezierCurveTo(78,43,65,103,108,58)
      c.stroke()
      break
    case 6:
      c.beginPath();c.moveTo(38,44);c.lineTo(99,44)
      c.bezierCurveTo(94,88,43,88,38,44);c.fill()
      c.beginPath();c.arc(103,54,11,0,TAU);c.stroke()
      line(36,80,102,80)
      for(const x of [57,79]){c.beginPath();c.moveTo(x,35);c.bezierCurveTo(x-9,25,x+7,26,x,18);c.stroke()}
      break
    case 7:
      for(const s of sides){
        c.beginPath();c.moveTo(72,36);c.lineTo(72,77)
        c.lineTo(72+39*s,66);c.lineTo(72+39*s,25);c.closePath();c.fill()
        line(72,85,72+s*47,73)
      }
      break
    case 23:
      c.strokeRect(30,26,84,52)
      line(30,26,72,57);line(114,26,72,57)
      line(32,76,61,51);line(112,76,83,51)
      break
    case 24:
      c.fillRect(61,19,22,66);c.fillRect(39,41,66,22)
      break
    case 22:
      c.beginPath();c.arc(72,52,33,0,TAU);c.stroke()
      line(72,52,57,45);line(72,52,85,33);dot(72,52,4)
      break
    default:
      c.font='bold 61px '+typeface;c.textAlign='center';c.fillText(seed===5?'A':seed===8?'S':'O',72,74)
      for(const s of sides)for(let i=0;i<4;i++)dot(72+s*(43-1.3*i),70-11*i,2.75+i*.45)
  }
}

export function bracket(g:Shop,x:number,bg:string,seed:number){
  g.at([x,20.651,1.431],0,()=>{
    g.box(0,2.039,5.776,.433,.443,11.433,iron,M.steel)
    g.box(0,-.31,1.12,.53,5.993,.511,dark,M.steel)
    g.beam([0,-2.21,1.31],[0,2.04,4.86],.266,iron,M.steel)
    for(let i=0;i<14;i++){
      const p=(k:number):V3=>[0,.529+1.38*Math.cos(k*TAU/14),2.671+1.38*Math.sin(k*TAU/14)]
      g.tube(p(i),p(i+1),.165,brass,M.zinc)
    }
    for(const t of sides)g.cyl(0,1.18,7.831+t*2.371,.179,1.941,iron,M.steel)
    g.oval(0,2.021,11.37,.922,.932,1.11,brass,M.zinc)
    g.box(0,-2.371,7.831,.642,5.353,7.314,0x9a7c41,M.wood)
    for(const t of sides)g.sign(t*.351,-2.372,7.831,7.23,5.212,'trade'+seed,
      {bg,size:113,art:(c,w,h)=>guild(c,w,h,seed)},-t*PI/2,1)
  })
}

function chalkboard(g:Shop,p:V3,yaw:number,seed:number){
  const menu=seed===6?['Linnea','Kaffee      3.60','Apfelkuchen    5.–','Schoggi       4.90','Gipfeli       1.80']:
    seed===4?['Backstube','Brot      4.50','Zopf      6.20','Gipfeli      1.80','Täglich frisch']:
    seed===5?['Adler','Mittagsmenü','Suppe','Rösti','19.50']:['Steinbock','Heute','Capuns','Salat','24.–']
  g.at(p,yaw,()=>{
    g.shadow(0,.117,0,6.16,4.611,.69)
    for(const s of sides)g.at([0,3.697,0],s<0?PI:0,()=>g.at([0,0,.798],[-.206,0,0],()=>{
      for(const t of sides)g.box(2.368*t,0,0,.361,7.64,.421,0x976035,M.wood)
      for(const y of [-2.388,2.861])g.box(0,y,0,4.711,.357,.448,0x976035,M.wood)
      g.sign(0,.23,.127,4.392,5.26,'menu'+seed,{bg:'#232e28',size:121,art:(c,w,h)=>{
        c.scale(w/127,h/152);c.textAlign='center'
        c.font='italic bold 24px Georgia';c.fillStyle='#f4dfb5';c.fillText(menu[0],63.5,28,114)
        c.fillRect(12,37,103,1.61)
        for(let j=1;j<menu.length;j++){
          c.fillStyle=j===4?'#dfc482':'#efeede';c.font='italic 17px Georgia'
          c.fillText(menu[j],63.5,39+25*j,113)
        }
      }})
      for(const t of sides)g.cyl(2.47*t,3.48,0,.32,.39,brass,M.steel,[0,0,PI/2])
    }))
    for(const t of sides)g.tube([2.51*t,2.47,-1.068],[2.51*t,2.47,1.068],.14,iron,M.steel)
  })
}

// A folded square flag. Its white cross is formed by the cloth panels,
// including their backs, rather than a second rectangle floating above.
function flag(g:Shop,x:number){
  g.at([x,26.29,5.342],-.26,()=>{
    const q=(u:number,v:number):V3=>[
      1.46*Math.sin(v*5.08+u*1.91)*v,8.949*u-7.61*v-.92*v*Math.sin(v*PI)+.566*v*Math.sin(8*u),
      2.589+7.454*u+8.82*v-.359*v*Math.cos(8*u)]
    g.box(0,0,0,1.633,3.18,.772,iron,M.steel)
    g.tube([0,-1.13,1.647],[0,11.463,12.134],.377,0xbc965c,M.wood)
    g.beam([0,-1.221,0],[0,-1.13,1.647],.453,brass,M.zinc)
    g.beam([0,.743,.357],[0,.83,3.329],.311,brass,M.zinc)
    g.oval(0,11.49,12.211,.921,.98,.957,brass,M.zinc)
    swissFlag(g,q)
  })
}

export function pavement(g:Shop,w:number,seed:number){
  if(seed===5)flag(g,w*.441)
  if([4,5,6,8].includes(seed))chalkboard(g,[w*.417,1.512,13.82],-.417,seed)
  if(seed===23){
    g.at([-w*.391,8.18,1.328],0,()=>{
      g.box(0,0,0,5.31,5.621,1.862,0xd89226,M.coach)
      g.box(0,2.096,.964,5.64,1.633,.633,0xedb42a,M.coach)
      g.box(0,1.845,1.312,4.173,.37,.116,0x382918,M.dark)
      g.sign(0,.39,.954,4.686,1.136,'POST',{bg:'#edb42a',ink:'#362918',size:41})
      g.sign(0,-1.271,.953,3.559,1.56,'17.00',{bg:'#e5e6df',ink:'#132630',size:41})
      g.box(0,2.942,.353,5.88,.306,3.321,0xc38426,M.coach)
    })
  }
}
