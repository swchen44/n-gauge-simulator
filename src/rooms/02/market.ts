import {PI,TAU,type V3} from '../../core/geometry.ts'
import {M,Shop,tint} from '../../render/workshop.ts'
import {marketParts} from './market-plan.ts'
import {person} from './travellers.ts'
import {brass,dark,iron,linen,sides,typeface,walnut} from './craft.ts'
import {balance,basket,casework,cheese,leaf,pine,type Crop} from './market-food.ts'

const red=0xb12d24,teal=0x156455,flour=0xd7b67c,ivory=0xe2dccf,steel=0x888579

function wheel(g:Shop,x:number,y:number,z:number,diam:number,hue:number){
  g.at([x,y,z],[PI/2,0,0],()=>{
    g.cyl(0,0,0,diam,.212*diam,0x302c26,M.dark)
    g.cyl(0,0,0,diam*.719,.245*diam,hue,M.paint)
    g.cyl(0,0,0,diam*.395,.283*diam,tint(hue,.724),M.paint)
    g.cyl(0,0,0,diam*.156,.326*diam,brass,M.zinc)
  })
}

function awning(g:Shop,w:number,colour:number,n:number,crown=16.91,rise=2.59,front=7.85,back=6.91){
  for(const s of sides){
    const reach=s<0?back:front
    for(const t of sides){
      const x=t*(w/2-.75)
      g.beam([x,crown-.36,0],[x,crown-.36-rise,s*reach],.529,walnut,M.wood,.392)
    }
    g.box(0,crown-rise-.18,s*(reach-.214),w-.631,.421,.38,dark,M.wood)
    const dx=w/n
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*dx,c=j%2?linen:colour
      const a=Math.atan2(rise,reach)
      g.box(x,crown-rise/2,reach*s/2,dx-.01,.275,Math.hypot(reach,rise)+.087,c,M.paper,[s*a,0,0])
      if(s===1){
        const y=crown-rise-.98
        g.box(x,y+.503,reach,dx-.016,1.11,.169,c,M.paper)
        g.cyl(x,y,reach,dx-.013,.165,c,M.paper,[PI/2,0,0])
      }
    }
  }
  g.box(0,crown-.37,0,w-.514,.71,.659,walnut,M.wood)
}

function fruitWagon(g:Shop){
  g.box(.19,4.178,0,22,.581,8.219,walnut,M.wood)
  for(const s of sides){
    g.box(0,5.11,s*4.013,21.948,1.419,.341,0x845533,M.wood)
    g.box(0,5.784,s*4.027,22.13,.243,.461,pine,M.wood)
    g.box(11.76,s*.058+3.85,s*2.217,8.84,.584,.598,dark,M.wood)
    g.box(-9.524,2.02,s*2.695,.652,3.99,.683,0x704531,M.wood)
    g.box(-9.524,.186,s*2.695,1.132,.379,.874,iron,M.zinc)
    g.box(10.687*s,5.158,0,.497,1.53,8.217,walnut,M.wood)
    g.box(11.213*s,10.077,0,.792,12.301,.775,walnut,M.wood)
    g.beam([s*11.12,12.41,0],[s*8.482,16.241,0],.477,pine,M.wood)
    wheel(g,3.36,2.716,5.103*s,5.432,teal)
    for(const x of [-9,9])g.box(x,5.147,s*4.248,.44,1.714,.15,iron,M.zinc)
  }
  g.tube([3.36,2.74,-5.149],[3.36,2.74,5.149],.487,iron,M.zinc)
  g.box(3.36,3.497,0,2.354,1.123,8.477,dark,M.wood)
  g.sign(-4.548,5.185,4.211,7.781,1.266,'OBSTHOF',{size:25,ink:'#f8e4ac',bg:'#16483c'})
  const fruit:Crop[]=['Äpfel','Birnen','Zwetschgen','Äpfel']
  for(const [i,f] of fruit.entries())basket(g,(i-1.5)*5.153,4.448,.831,f,i,i===0||i===2)
  person(g,[-2.782,.071,-5.937],-.181,'vendor',0x738880)
  awning(g,24.766,teal,27)
}
function cheeseStand(g:Shop){
  for(const s of sides){
    g.box(s*9.338,8.218,0,.593,16.371,.589,leaf,M.paint)
    g.box(s*9.338,.222,0,.788,.444,4.083,leaf,M.paint)
    for(const t of sides){
      g.box(s*8.053,2.747,t*3.639,1.029,5.416,.988,walnut,M.wood,[t*-.047,0,s*.039])
      g.beam([s*8.09,3.25,t*3.69],[s*5.911,5.16,t*3.56],.375,dark,M.wood)
      g.beam([s*9.338,12.213,0],[s*9.338,15.229,t*3.736],.39,leaf,M.paint)
    }
    g.box(0,4.736,s*3.625,16.671,1.231,.535,walnut,M.wood)
  }
  g.box(0,5.647,0,17.979,.58,9.103,pine,M.wood)
  g.box(0,5.969,0,17.677,.104,8.631,0xe8d7b0,M.paper)
  g.sign(0,4.726,3.912,12.576,1.071,'SENNEREI   •   FALKENTAL',{size:23,ink:'#fae6af',bg:'#7a2c20'})
  g.at([0,6.022,0],0,()=>cheese(g))
  person(g,[1.874,.061,-6.541],.245,'vendor',0xe1c693)
  awning(g,21.386,red,23,16.827,2.841,7.617)
}

function trestle(g:Shop,index:number){
  for(const s of sides){
    for(const t of sides)g.beam([s*9.428,0,t*3.62],[s*9.428,5.658,0],.53,leaf,M.paint,.722)
    g.box(s*9.428,2.654,0,.437,.479,4.305,leaf,M.paint)
    g.box(s*9.428,5.179,0,.863,.509,8.679,leaf,M.paint)
    g.box(0,4.956,s*1.441,18.821,.49,.441,leaf,M.paint)
  }
  for(let i=-2;i<=2;i++)g.box(0,5.64,1.743*i,27.718,.481,1.268,tint(pine,i%2?1:1.106),M.wood)
  const stock:Crop[]=index?['Brot','Äpfel','Brot','Birnen']:['Tomaten','Salat','Rüebli','Tomaten']
  for(const [j,kind] of stock.entries())basket(g,-10.89+j*5.344,5.881,.611,kind,index*10+j+4,j===0||j===2)
  balance(g,10.774,5.881,1.016)
  person(g,[index?6.124:-3.714,.064,-5.716],index?.239:-.161,'vendor',index?linen:0x8d3d2b)
}
function load(g:Shop,x:number,y:number,z:number){
  g.at([x,y,z],[-.079,.135,.054],()=>{
    g.oval(0,1.694,0,3.045,3.627,2.859,flour,M.paper)
    for(const side of sides)g.shape('bead',side*.634,.569,0,1.811,1.27,3.093,tint(flour,.966),M.paper)
    g.shape('cone',0,3.372,0,1.566,.829,1.476,flour,M.paper,[PI,0,.304])
    g.cyl(.008,3.112,0,1.316,.229,0x73553d,M.wood)
    g.sign(.042,1.634,1.431,1.689,.674,'MEHL',{bg:'#c39b63',ink:'#783e26',size:23})
  })
}

function trolley(g:Shop,tone:number){
  g.box(-2,2.976,0,10.829,.676,6.231,tone,M.wood)
  for(const s of sides){
    g.box(-2,3.972,s*3.023,10.864,1.726,.443,tone,M.wood)
    g.box(-2+5.274*s,3.837,0,.371,1.612,6.294,tone,M.wood)
    g.box(-2,3.438,s*3.264,10.839,.153,.125,tint(tone,.669),M.wood)
    g.box(-2,2.534,s*2.326,2.801,1.03,.66,iron,M.steel)
    wheel(g,-2,1.966,s*3.961,3.932,tone)
    g.box(-2,4.26,s*3.911,4.675,.311,1.434,tone,M.paint)
    for(const t of sides)g.beam([-2+2.334*t,4.26,3.912*s],[-2+2.936*t,3.238,3.912*s],.359,tone,M.paint,1.379)
  }
  g.tube([-2,1.972,-3.883],[-2,1.972,3.883],.433,dark,M.steel)
  g.beam([1.749,2.713,0],[9.063,.343,0],.471,tone,M.paint)
  g.box(9.122,.289,0,.513,.543,2.866,tone,M.paint)
  load(g,.661,3.296,1.143)
  if(tone===leaf)load(g,-2.826,3.296,.735)
  else casework(g,-4.443,3.296,-.028,4.029,3.671,5.276)
}
function barrow(g:Shop){
  g.box(0,.281,.654,3.776,.43,3.884,leaf,M.paint)
  for(const s of sides){
    wheel(g,s*2.302,1.137,-.129,2.274,leaf)
    g.beam([s*1.394,0,-.583],[s*1.394,7.521,-1.619],.377,leaf,M.paint)
    g.tube([s*1.395,7.399,-1.597],[s*1.395,7.889,-2.439],.427,leaf,M.paint)
  }
  for(const h of [1,4,6.5])g.box(0,h,-.563-.136*h,3.113,.359,.337,leaf,M.paint)
  g.tube([-2.203,1.138,-.139],[2.203,1.138,-.139],.291,iron,M.steel)
  load(g,0,.486,1.01)
}

function plate(g:Shop,x:number,y:number,z:number){
  g.shape('turning',x,y+.092,z,2.692,.231,2.692,linen,M.satin)
  g.cyl(x,y+.207,z,2.277,.036,0xe1d6bf,M.satin)
  g.oval(x+.481,y+.541,z,.985,.661,1.714,0xc28341,M.satin,-.134)
  g.oval(x-.463,y+.418,z,.478,.454,2.239,0x8d3921,M.satin,-.159)
}
function picnic(g:Shop){
  for(const side of sides){
    g.box(0,3.162,side*4.139,11.928,.531,2.216,leaf,M.wood)
    for(const t of sides){
      g.box(side*4.51,1.544,t*4.139,.642,3.012,1.742,leaf,M.wood)
      g.box(side*5.091,2.48,t*1.643,.461,4.971,.416,leaf,M.wood)
    }
  }
  g.box(0,5.126,0,11.994,.553,4.563,leaf,M.wood)
  plate(g,-2.02,5.412,-.573)
  plate(g,3.112,5.412,.493)
  g.box(0,5.875,0,.46,.965,.704,pine,M.wood)
  g.box(0,6.117,.19,.397,1.196,.466,linen,M.paper)
}

function trailer(g:Shop){
  const stainless=0xbab3a6
  g.box(0,2.476,-.483,23.97,1.31,18.33,walnut,M.wood)
  for(const s of sides){
    for(const t of sides)g.cyl(s*10.324,.951,t*6.612,.886,1.938,iron,M.steel)
    g.box(s*11.864,10.073,-4.879,.677,14.081,10.671,ivory,M.satin)
    g.box(s*11.922,5.145,4.399,.553,4.204,8.014,ivory,M.paint)
    g.box(s*11.641,12.144,8.34,.62,10.121,.587,walnut,M.wood)
    g.box(s*11.641,12.145,3.657,.576,10.353,.588,walnut,M.wood)
    g.box(s*11.646,16.416,4.106,.624,.557,9.471,walnut,M.wood,[.158,0,0])
    g.at([0,0,0],PI/2,()=>wheel(g,0,1.816,11.248*s,3.632,ivory))
    g.box(s*12.231,10.052,-5.527,.341,9.467,6.046,steel,M.zinc)
    for(let j=-5;j<=5;j++)g.box(s*12.489,10.095+.743*j,-5.527,.265,.366,5.633,0xaaa697,M.zinc,[0,0,-s*.29])
    g.box(s*11.78,9.643,-9.636,.58,15.196,.531,steel,M.zinc)
    g.cyl(s*13.571,2.408,8.123,2.867,4.843,leaf,M.zinc)
    g.cyl(s*13.571,4.863,8.123,3.108,.374,0x41684e,M.zinc)
    g.cyl(s*13.571,5.039,8.123,2.689,.101,iron,M.dark)
  }
  g.box(0,10.07,-9.879,23.94,14.244,.683,ivory,M.satin)
  g.box(0,17.18,-4.666,24.559,.655,11.312,ivory,M.satin)
  g.box(0,5.01,8.119,24.367,4.672,.554,ivory,M.paint)
  g.box(0,7.26,7.277,24.832,.764,3.173,walnut,M.wood)
  g.box(0,5.071,8.436,23.871,.473,.084,red,M.paint)
  g.box(0,2.567,8.474,24.412,.56,.121,steel,M.zinc)
  g.box(0,15.199,9.601,17.826,2.833,.369,0x993625,M.paint)
  g.sign(0,15.204,9.798,17.446,2.462,'Wurststand',{font:typeface,size:45,bg:'#efc85b',ink:'#6b2819'})
  g.box(-4.133,9.972,-8.838,11.614,5.511,.456,walnut,M.wood)
  for(let i=0;i<2;i++)g.sign(-4.132,11.247-2.546*i,-8.59,11.299,2.555,i?'Brot  •  Most':'Bratwurst',
    {size:36,font:typeface,ink:'#ffe8b8',bg:'#22352f'})
  for(let i=-4;i<=4;i++){
    g.box(i*2.719,16.597,4.659,2.713,.408,9.471,i%2?linen:red,M.paper,[.169,0,0])
    g.box(i*2.719,15.688,9.272,2.713,.581,.221,i%2?linen:red,M.paper)
  }
  for(let i=0;i<7;i++){
    const x=2.079+i*1.345,z=-7.734,y=13.79+.347*Math.cos(i*2.1)
    g.tube([x,15.248,z],[x,y,z],.098,iron,M.zinc)
    g.oval(x,y-.98,z,.715,2.771,.701,i%2?0xa8502f:0x904324,M.satin,[.21,0,i*.073-.211])
  }
  g.box(0,15.255,-7.762,22.875,.246,.351,iron,M.steel)
  g.box(6.718,5.297,3.029,6.82,4.449,4.648,steel,M.zinc)
  for(let i=-4;i<=4;i++){
    g.box(6.718+i*.711,7.624,3.043,.164,.223,4.564,iron,M.zinc)
    if(i%2===0)g.oval(6.738+i*.714,7.982,3.162,.612,.612,2.53,0xae6235,M.satin,.169*Math.cos(i*1.271))
  }
  g.box(-7.42,5.326,3.371,7.776,4.661,3.867,stainless,M.zinc)
  for(let i=-1;i<=1;i++)g.oval(i*1.568-7.64,8.228,3.943,1.58,1.171,2.137,0xc68539,M.satin,i*.173)
  for(const s of sides){
    plate(g,s*7.433,7.644,7.273)
    g.cyl(s*.521+2.097,8.387,7.146,.728,1.536,s>0?red:0xe6b149,M.satin)
    g.shape('cone',s*.521+2.097,9.329,7.146,.723,.461,.713,linen,M.satin)
  }
  g.box(-1.199,7.705,7.342,3.697,.132,2.201,linen,M.paper)
  person(g,[-.993,3.137,2.154],.257,'vendor',0xf1e3cb)
}

function shade(g:Shop,closed=false){
  g.cyl(0,.303,0,4.15,.604,steel,M.zinc)
  g.cyl(0,.721,0,1.213,.966,iron,M.zinc)
  g.cyl(0,8.038,0,.323,15.221,ivory,M.paint)
  if(closed){
    g.shape('reed',0,10.288,0,4.142,10.411,4.042,linen,M.paper)
    g.cyl(0,7.464,0,2.246,.518,red,M.paper)
  }else{
    const striped=[0x285384,red,0xdfad2a,ivory]
    const rim=(t:number,r=8.105,h=13.714):V3=>[r*Math.sin(t*TAU/8),h,r*Math.cos(t*TAU/8)]
    for(let i=0;i<8;i++){
      const col=striped[i%4]
      g.tube([0,15.755,0],rim(i),.123,iron,M.zinc)
      g.face([rim(i),rim(i+1),[0,15.89,0]],col,M.paper)
      g.tube([0,11.816,0],rim(i,3.125,14.948),.071,steel,M.zinc)
      const point=(d:number,y:number):V3=>{
        const [x,,z]=rim(i),[xx,,zz]=rim(i+1)
        return [x+(xx-x)*d,y,z+(zz-z)*d]
      }
      for(let j=0;j<9;j++){
        const a=j/9,b=(j+1)/9
        g.face([point(a,13.751),point(b,13.751),point(b,12.779),point(a,12.779)],j%2?linen:col,M.paper)
      }
    }
  }
  g.cyl(0,15.91,0,.714,.585,brass,M.steel)
}

function counter(g:Shop,tall:boolean){
  for(const side of sides){
    casework(g,side*8.664,0,0,4.724,4.162,5.286)
    g.box(0,4.409,side*1.14,22.23,.481,1.932,pine,M.wood)
  }
  if(tall){
    casework(g,2.307,4.656,-.241,4.846,3.246,4.217)
    casework(g,8.531,4.656,-.241,4.846,3.246,4.217)
    g.box(4.585,8.049,-.232,13.683,.446,3.818,pine,M.wood)
    basket(g,5.386,8.277,-.171,'Äpfel',63,true)
  }else basket(g,3.518,4.656,.048,'Zwetschgen',51,true)
  basket(g,-6.315,4.656,.048,tall?'Tomaten':'Birnen',42)
}
function lowTable(g:Shop,small:boolean){
  const w=small?6.218:10.922
  for(const s of sides)for(const t of sides)g.box((w*.5-.59)*s,1.538,2.776*t,.528,3.059,.618,walnut,M.wood)
  g.box(0,3.256,0,w,.555,6.576,pine,M.wood)
  basket(g,small?0:-2.514,3.565,0,small?'Brot':'Äpfel',12,!small)
  if(!small)basket(g,2.678,3.565,0,'Birnen',15)
}

// Local axes stay tied to each individual assembly. The arrow keys on
// the locator can inspect the tiny sack barrow beside a covered stall.
export function market(g:Shop,y:number){
  function place(key:string,x:number,z:number,a:number,size:V3,draw:()=>void,
      az=.481,el=.343,variant=key){
    const type=marketParts.find(t=>t.id===variant)!
    const [w,h,d]=size
    const item=g.kit('272533',[x,y,z],size,()=>{
      g.shadow(0,.14,0,w*1.397,d*1.674,.776)
      draw()
    },a,1,undefined,'Markt-'+key)
    item.variant=variant
    const range=Math.max(w*1.48,h*2.093,d*1.666),bearing=a+az
    item.inspection={id:'inspect',name:type.title,eye:[x-Math.sin(bearing)*range,y+h*.461+el*range,z+Math.cos(bearing)*range],
      target:[x,y+h*.46,z],fov:33.1,aperture:range*.00168}
  }
  place('K',-1033,87,-.079,[29,17.21,15.41],()=>fruitWagon(g),.539,.25)
  place('X',-1053,86,-.953,[17.5,7.614,9.39],()=>trolley(g,leaf),1.125,.49)
  place('a1',-1018.1,98.446,-.284,[11,7.891,6.598],()=>lowTable(g,false),.316,.452,'a')
  place('c1',-1058,95.11,.053,[5.431,8.17,5.417],()=>barrow(g),.41,.334,'c')
  place('Q',-902,92,.06,[21.581,17.25,15.413],()=>cheeseStand(g),.517,.197)
  place('a2',-916,98.323,.511,[6.25,6.036,6.76],()=>lowTable(g,true),.36,.585,'a')
  place('Y',-916,81,-1.813,[17.5,7.614,9.39],()=>trolley(g,walnut),.098,.623)
  place('3-2',-922.526,87,.243,[4.851,3.579,4.813],()=>casework(g,0,0,0,4.84,3.579,4.789),.336,.538,'3/2')
  place('U1',-996,88,.13,[27.823,10.489,8.841],()=>trestle(g,0),.283,.226,'U')
  place('Z1',-1004.4,80.44,0,[16.437,16.3,16.437],()=>shade(g),.466,.477,'Z')
  place('V',-1006.4,142,.11,[22.369,8.892,5.412],()=>counter(g,false),.272,.373)
  place('U2',-871.58,94,.174,[27.823,10.489,8.841],()=>trestle(g,1),.108,.271,'U')
  place('Z2',-878.46,85.12,-.173,[16.437,16.3,16.437],()=>shade(g),.864,.553,'Z')
  place('W',-879.76,127.036,.041,[22.369,12.532,5.412],()=>counter(g,true),.36,.281)
  place('c2',-898,128,.311,[5.431,8.17,5.417],()=>barrow(g),.366,.287,'c')
  place('G',-1047.89,159.3,-PI/2,[30.483,17.863,20.796],()=>trailer(g),-.569,.136)
  place('c3',-1058.114,137,1.351,[5.431,8.17,5.417],()=>barrow(g),.484,.514,'c')
  place('1-8',-1040,142,.004,[4.2,16.3,4.2],()=>shade(g,true),-1.774,.234,'1/8')
  place('b',-1009,160,.133,[12,7.01,10.574],()=>picnic(g),.518,.44)
}
