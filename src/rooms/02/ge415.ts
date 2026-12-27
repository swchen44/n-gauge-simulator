import {PI,TAU,type V3} from '../../core/geometry.ts'
import {Shop,M} from '../../render/workshop.ts'
import {signs as sides,black,brass,sideOn,faceOn,across,along,seal,
  wiper,lens,knuckle,type Bulb} from '../01/machine.ts'
import {loft,type Ring} from '../01/vehicles.ts'
import {crown,nickel,frame} from './saloon.ts'
import {wheel} from './heidi.ts'
import {shafts,tyre,phase,throwRadius,cabEnd,cabFloor,hoodStart,sillTop,apronTop} from './jacks.ts'

const chestnut=0x86532e,red=0x63381f,edge=0x9d6a3d,iron=0x242423,pipe=0x744231,
  bright=0xc6c1af,paint=0x4a4945,bronze=0xa67244,yellow=0xfcc144,roof=0x939796
const enamel=M.coach,zinc=M.zinc,metal=M.steel,lacquer=M.lacquer

// Power bogies are built in three parts. Wheels and jackshaft carry the
// quartered cranks. A pair of rod assemblies then follows the pin centres.
export function axle(g:Shop,d:number,j:number){
  const jack=j===3
  if(!jack)wheel(g,tyre,false)
  else g.cyl(0,0,0,1.7,12.45,iron,metal,across)
  for(const s of sides){
    g.at([0,0,0],[0,0,phase(d,s)],()=>{
      const x=throwRadius
      g.cyl(0,0,s*6.175,jack?3.78:2.86,.482,0x343334,M.satin,across)
      g.cyl(0,0,s*6.397,jack?3.25:2.38,.238,iron,zinc,across)
      g.cyl(0,0,s*6.534,.804,.193,paint,metal,across)
      g.box(x*.539,0,s*6.48,1.39,.732,.115,0x77746c,zinc)
      for(let k=0;k<8;k++){
        const r=jack?1.569:1.487,a=PI-.817+k*.207,b=a+.21
        const p=(t:number,w:number):V3=>[w*Math.cos(t),w*Math.sin(t),s*6.547]
        g.face([p(a,.648),p(b,.648),p(b,r),p(a,r)],jack?paint:0x89867c,metal)
      }
      g.cyl(x,0,s*6.66,.728,jack||j===0?1.66:.832,paint,metal,across)
    })
  }
}
export function coupling(g:Shop,s:number){
  const bar=(from:number,to:number,w:number,z:number)=>{
    const [a,b]=shafts[from],[x,y]=shafts[to],l=Math.hypot(y-b,x-a)
    g.at([(a+x)/2,(b+y)/2,0],[0,0,Math.atan2(y-b,x-a)],()=>{
      g.box(0,0,z*s,l,w,.321,bright,metal)
      g.box(0,0,(z+.17)*s,l-1.33,w*.427,.054,0x635c54,zinc)
      for(const t of sides){
        g.box(t*(l/2-.541),0,z*s,.892,w*1.298,.379,nickel,metal)
        g.box(t*(l/2-1.03),0,(z+.064)*s,.144,w*1.254,.329,brass,metal)
      }
    })
  }
  bar(0,1,.572,6.828)
  bar(1,2,.545,6.828)
  bar(0,3,.54,7.335)
  for(const [i,[x,y]] of shafts.entries()){
    const z=i===0||i===3?7.476:7.011
    g.cyl(x,y,(z-.162)*s,1.362,.521,0xb3ac9b,metal,across)
    g.cyl(x,y,z*s,.949,.391,iron,zinc,across)
    g.cyl(x,y,(z+.205)*s,.623,.244,bright,metal,across)
    g.box(x,y,(z+.331)*s,.36,.105,.031,iron,M.satin,[0,0,.67])
  }
}

function sidesill(g:Shop,s:number){
  g.box(.064,6.931,s*5.8,25.841,.594,.742,black,zinc)
  for(const x of [-9.42,0,9.42]){
    g.box(x,6.16,s*5.71,3.824,1.583,.682,0x343435,M.satin)
    for(let k=0;k<4;k++)g.box(x,5.799+k*.302,s*6.14,3.213-.24*k,.165,.261,paint,M.satin)
    for(const t of sides){
      g.cyl(x+1.45*t,6.21,s*6.114,.204,1.208,iron,zinc)
      g.box(x+3.45*t,3.77,s*5.623,.354,1.594,.827,seal,zinc,[0,0,.114*t])
    }
  }
  // Perforated step and two serrated treads outside the swept crank pins.
  g.box(-5.17,4.383,s*8.014,2.937,3.484,.132,iron,M.dark)
  for(const t of sides)g.box(-5.17+t*1.714,5.043,s*8.169,.192,4.652,.383,paint,metal)
  for(let j=0;j<9;j++)g.box(-6.578+j*.353,4.327,s*8.145,.086,3.357,.159,0x696863,zinc)
  for(let j=0;j<9;j++)g.box(-5.17,2.96+j*.327,s*8.152,3.081,.091,.184,paint,zinc)
  for(const y of [2.68,5.47,7.371]){
    g.box(-5.14,y,s*8.238,3.847,.26,1.016,0x535352,zinc)
    g.box(-5.14,y+.054,s*8.686,3.834,.091,.107,nickel,metal)
    for(const z of [8.17,8.41,8.64])g.box(-5.14,y+.166,z*s,3.348,.082,.086,iron,zinc)
  }
}

// Individual slats leave a visible recess under the top lip.
function grille(g:Shop,x:number,y:number,z:number,w:number,h:number,n:number,s:number){
  g.box(x,y,z*s,w+.447,h+.438,.149,0x65331b,lacquer)
  g.box(x,y,(z+.076)*s,w+.26,h+.271,.104,edge,enamel)
  g.box(x,y,(z+.136)*s,w,h,.098,0x4b2619,M.satin)
  for(let i=0;i<n;i++)g.box(x,y-h*.5+h*(i+.47)/n,(z+.214)*s,w-.089,h*.654/n,.183,0x996037,enamel,[.47*s,0,0])
}
function hinge(g:Shop,x:number,y:number,s:number,z=6.149){
  g.cyl(x,y,z*s,.157,1.083,edge,metal)
  for(const d of sides)g.box(x+.129,y+d*.283,s*(z-.014),.438,.229,.109,chestnut,metal)
}
function panels(g:Shop,s:number){
  for(const [a,b] of [[.658,6.384],[6.509,10.885],[11.001,16.411]]){
    const x=(a+b)/2
    g.box(x,11.552,s*6.108,b-a,6.792,.201,red,enamel)
    g.box(x,11.542,s*6.161,b-a-.139,6.593,.174,chestnut,enamel)
    if(a<11)grille(g,x,13.634,6.242,b-a-.799,1.747,4,s)
    if(a<6||a>11){
      if(a<6)grille(g,x,10.39,6.238,b-a-2.407,2.691,7,s)
      else g.box(x,11.497,s*6.248,b-a-.04,6.361,.106,chestnut,enamel)
      for(const v of [9.38,11.72])hinge(g,a+.208,v,s,6.311)
    }
    if(a<11)g.box(x,12.368,s*6.343,b-a-.053,.127,.218,edge,enamel)
  }
  // Raised circular bearing covers. The flange screws belong to the lid.
  for(const [z,d,w,c] of [[6.323,4.214,.419,red],[6.541,3.886,.384,0xaf6a38],
    [6.882,3.493,.572,chestnut],[7.19,1.623,.492,0xa55f33],[7.463,.944,.269,bronze]]){
    g.shape('turning',8.516,10.248,s*z,d,w,d,c,enamel,across)
  }
  for(let k=0;k<10;k++)g.cyl(8.516+1.71*Math.cos(k*TAU/10),10.248+1.71*Math.sin(k*TAU/10),6.843*s,.213,.27,edge,metal,across)
  g.tube([8.594,10.112,s*7.43],[10.226,8.734,s*7.334],.219,bronze,metal)
  g.tube([10.226,8.734,s*7.334],[10.39,8.172,s*7.213],.216,iron,zinc)
  g.tube([6.418,8.32,s*7.19],[7.58,9.323,s*7.092],.163,pipe,zinc)
  for(const x of [2.31,5.115,12.117,15.474])g.cyl(x,12.363,s*6.435,.184,.196,edge,enamel,across)
  g.tube([.656,14.987,s*6.242],[16.114,14.987,s*6.242],.17,0x40261d,metal)
}

function snowplough(g:Shop,s:number){
  const p=(t:number,k:number):V3=>[17.568+t*1.132-k*.69+.637*Math.sin(t*PI),6.113-4.304*t+k*.03,s*(8.318+.23*t)*k]
  for(let j=0;j<8;j++){
    const v=j/8,w=v+.125
    g.face([p(v,0),p(v,1),p(w,1),p(w,0)],j===7?0x494741:0x25282a,zinc)
    const a=p(v,1),b=p(w,1)
    g.face([a,[a[0]-.42,a[1],a[2]], [b[0]-.42,b[1],b[2]],b],0x333634,zinc)
  }
  g.beam(p(1,0),p(1,1),.181,0x8c887d,metal)
  g.box(16.76,4.86,s*6.31,1.46,2.86,.277,iron,zinc)
  g.box(17.37,7.031,s*6.33,2.007,1.971,3.84,black,zinc)
  for(let k=0;k<5;k++)g.cyl(18.556,7.628,s*(2.64+1.283*k),.219,.224,paint,metal,along)
}
export function snout(g:Shop,lights:Bulb[]){
  g.box(1.841,sillTop-.3975,0,33.511,.795,15.644,0x202225,zinc)
  // Dark slider under the cab inside the exposed apron. Its upper
  // bearing surface deliberately meets the sprung floor.
  g.cyl(-4.824,8.108,0,6.311,.772,iron,zinc)
  g.box(-.13,7.25,0,24.62,1.773,9.063,iron,M.dark)
  g.box(8.731,apronTop-.143,0,19.974,.286,16.981,0x302d29,metal)
  g.box(17.861,6.713,0,1.256,2.033,16.205,black,M.satin)
  const ring=(y:number,length=16.823,d=12.184,r=.656):Ring=>[y,hoodStart+8.4115,length,d,r]
  loft(g,ring(7.996),ring(15.285),chestnut,enamel)
  loft(g,ring(15.285),ring(15.762,16.75,12.042,.713),chestnut,enamel)
  loft(g,ring(15.762,16.75,12.042,.713),ring(16.29,16.474,11.12,.825),chestnut,enamel)
  loft(g,ring(16.29,16.474,11.12,.825),ring(16.521,16.182,10.013,.831),0x8c582d,enamel,true)
  g.box(17.012,10.716,0,.168,4.833,7.126,red,enamel)
  g.box(17.117,10.716,0,.184,4.687,6.988,edge,enamel)
  for(const s of sides){
    g.box(17.201,10.716,s*1.728,.141,4.473,3.354,chestnut,enamel)
    for(const y of [9.036,12.35]){
      g.cyl(17.292,y,s*3.316,.231,.79,bronze,metal)
      g.box(17.346,y,s*3.065,.121,.253,.471,edge,metal)
    }
    g.box(17.316,10.376,s*.28,.258,.541,.278,bronze,metal)
    g.cyl(17.233,14.094,4.457*s,.246,.351,edge,metal,along)
    panels(g,s)
    sidesill(g,s)
    snowplough(g,s)
    g.cyl(17.478,9.61,7.036*s,2.256,1.763,iron,metal,along)
    g.box(17.318,8.481,7.036*s,1.536,.957,1.231,black,zinc)
    g.cyl(18.264,9.61,7.036*s,2.369,.372,black,lacquer,along)
    lens(g,lights,18.453,9.61,7.036*s,1.891)
    lens(g,lights,18.567,6.753,6.273*s,.727,.727,'tail')
    g.box(17.472,7.942,7.035*s,2.486,.237,2.881,iron,zinc)
    for(const x of [3.16,10.88,15.719]){
      if(s>0)g.box(x,16.56,0,.186,.138,10.081,edge,enamel)
      const path=[[16.56,5.04],[16.339,5.621],[15.788,6.091],[15.124,6.24],[14.761,6.294]]
      for(let k=1;k<path.length;k++)
        g.beam([x,path[k-1][0],path[k-1][1]*s],[x,path[k][0],path[k][1]*s],.155,edge,enamel)
    }
    for(const x of [4.3,12.711]){
      g.box(x,16.66,s*3.111,1.184,.12,.174,bronze,zinc)
      for(const k of sides)g.cyl(x+k*.546,16.576,s*3.111,.181,.211,edge,metal)
    }
  }
  g.box(17.298,11.971,0,.138,1.79,3.738,0x502a15,metal)
  g.sign(17.394,11.971,0,3.556,1.681,'415',{ink:'#fbeab8',bg:'#201c18',border:'#846c48',size:52},faceOn)
  // The bent jumper loops down the left face into the pilot.
  const jumper:V3[]=[[16.95,12.347,4.933],[17.637,12.295,4.933],[19.292,9.242,5.371],
    [20.171,6.838,5.338],[19.862,5.512,5.301],[18.282,5.012,5.122]]
  for(let i=1;i<jumper.length;i++)g.tube(jumper[i-1],jumper[i],i===1?.91:.324,0x282321,lacquer)
  g.tube([17.688,12.211,4.945],[18.141,11.425,5.044],.536,iron,metal)
  g.tube([17.537,15.849,0],[17.091,15.849,4.911],.195,iron,zinc)
  g.cyl(16.724,15.881,0,2.083,1.569,black,lacquer,along)
  lens(g,lights,17.49,15.881,0,1.692)
  knuckle(g,18.86,0x79746a)
}

// End cabs with open window reveals, the overhanging rain visor and a
// pair of small regulator desks. The central compartment stays opaque.
function cab(g:Shop,end:number){
  g.at([0,0,0],end===1?0:PI,()=>{
    g.box(cabEnd-5.5735,(16.168+cabFloor)/2,0,11.147,16.168-cabFloor,15.973,chestnut,enamel)
    g.box(21.069,16.649,0,1.527,1.156,15.959,chestnut,enamel)
    g.box(17.901,16.272,0,5.862,.215,14.269,0x473f32,M.interior)
    g.box(16.262,22.019,0,11.146,.888,15.945,chestnut,enamel)
    g.box(21.482,19.223,0,.738,4.873,.781,chestnut,enamel)
    g.box(12.854,17.989,0,4.867,9.045,14.481,0x363431,M.interior)
    g.box(18.977,22.421,0,5.541,.438,14.889,0xb3aa99,M.seat)
    g.box(21.801,16.831,0,.36,.336,15.786,0xc47d46,enamel)
    g.box(22.701,22.553,0,3.586,.313,16.412,0x82837d,zinc)
    g.box(24.425,22.487,0,.311,.278,16.296,nickel,metal)
    for(const s of sides){
      g.box(21.462,19.429,7.431*s,.875,4.826,1.116,chestnut,enamel)
      g.box(20.266,19.337,7.621*s,2.997,4.89,.813,chestnut,enamel)
      // Shadow behind the rubber seal, narrow nickel rain gutters.
      for(const v of sides){
        g.box(21.862,19.314,(3.654+3.127*v)*s,.164,4.441,.198,seal,lacquer)
        g.box(21.917,19.314+2.101*v,3.668*s,.188,.161,6.176,seal,lacquer)
        g.box(21.894,19.314+2.269*v,3.668*s,.136,.117,6.557,edge,enamel)
      }
      g.face([[21.821,17.146,.452*s],[21.821,17.146,6.894*s],[21.821,21.486,6.894*s],[21.821,21.486,.452*s]],
        0x32454c,M.windshield)
      wiper(g,22.053,17.33,2.773*s,s,3.758,.04)
      g.box(20.166,17.642,s*4.13,2.114,1.032,4.251,0x403327,M.interior,[0,0,.22])
      g.cyl(20.24,18.284,s*3.974,.889,.368,iron,metal,along)
      g.box(16.298,18.507,s*4.532,.717,3.504,3.817,0x503427,M.seat,[0,0,.129])
      g.box(17.246,16.66,s*4.532,2.774,.743,3.817,0x52372a,M.seat)
      const door=17.156
      g.box(door,12.12,8.038*s,4.81,7.71,.173,red,M.satin)
      g.box(door,12.186,8.129*s,4.441,7.492,.111,chestnut,enamel)
      g.box(door,16.08,7.759*s,3.886,.273,.758,0x49312d,M.interior)
      for(const t of sides){
        g.box(door+2.124*t,18.646,7.99*s,.424,7.283,.471,red,enamel)
        g.box(door+2.127*t,18.599,8.173*s,.295,7.067,.196,edge,enamel)
        g.box(door+1.815*t,18.792,8.117*s,.31,5.789,.228,iron,M.dark)
        g.box(door,18.744+2.758*t,8.117*s,3.412,.238,.19,0x462e21,lacquer)
        g.box(door,18.74+3.031*t,8.157*s,4.051,.31,.117,chestnut,enamel)
      }
      g.box(door,18.714,8.002*s,3.521,5.364,.126,0x495856,M.windshield)
      for(const y of [8.846,15.52,20.217])hinge(g,door-2.207,y,s,8.164)
      g.box(door+1.099,14.857,s*8.399,1.198,.16,.38,bright,metal)
      g.cyl(door+1.541,14.857,s*8.256,.402,.344,brass,metal,across)
      g.box(door,8.357,s*8.159,4.739,.12,.358,bright,metal)
      for(const t of sides){
        const x=door+2.613*t,c=t>0?yellow:0x9d5d31,m=t>0?M.satin:metal
        const a:V3=[x,8.787,s*8.571],b:V3=[x,16.708,s*8.571]
        g.tube(a,b,.256,c,m)
        g.tube([x-.261*t,8.41,s*8.034],a,.257,c,m)
        g.tube(b,[x-.146*t,16.787,s*7.973],.241,c,m)
      }
      for(const x of [20.125,20.98])for(const y of [10.21,12.43,14.66,16.341])
        g.cyl(x,y,s*8.031,.182,.213,edge,enamel,across)
      g.box(20.714,15.839,8.046*s,2.119,.127,.176,0xc37944,enamel)
    }
  })
}

// 415 has quite different sides. Two broad vertical grilles face the
// valley on the wall model. The reverse has a central equipment window.
function coachSide(g:Shop,s:number){
  const front=s>0
  const panel=(x:number,y:number,w:number,h:number,c:number,depth=.116,z=8.06)=>
    g.box(x,y,z*s,w,h,depth,c,enamel)
  const badge=(x:number,y:number,w:number,h:number,text:string,small=false)=>{
    g.box(x,y,8.168*s,w+.167,h+.139,.187,0x734723,metal)
    g.sign(x,y,8.274*s,w,h,text,{bg:small?'#302923':'#201912',border:'#a58b5c',ink:'#f4dba5',
      size:49,font:small?'Arial':'Georgia',weight:650,secondary:small?'WINTERTHUR':undefined},sideOn(s))
  }
  panel(0,21.729,28.916,.125,edge,.191,8.067)
  panel(0,15.343,28.957,.137,edge,.184,8.083)
  panel(0,8.533,29.033,.131,edge,.217,8.108)
  panel(0,8.393,29.026,.257,iron,.349,7.986)
  for(const d of sides){
    panel(d*12.241,18.551,4.932,6.291,chestnut,.362,7.876)
    const u=d*(front?7.036:5.822)
    panel(u,18.595,.178,6.354,edge,.147,8.121)
    for(let k=0;k<4;k++){
      g.cyl(u,16.041+k*1.663,s*8.229,.174,.166,bronze,zinc,across)
      g.cyl(d*(2.113+k*2.616),21.287,s*8.063,.167,.193,edge,zinc,across)
    }
    if(front){
      // Woven bronze screens under bolted access hatches.
      const x=d*3.558
      panel(x,12.869,7.043,8.387,red,.188)
      panel(x,12.864,6.817,8.193,edge,.148,8.164)
      g.sign(x,12.835,s*8.261,6.511,7.873,'engine-mesh',{
        size:127,bg:'#71422a',art:(c,w,h)=>{
          c.scale(w/124,h/151);c.lineWidth=1.15
          for(const k of sides)for(let j=-26;j<48;j++){
            c.strokeStyle=k>0?'#ac784a':'#be8757'
            c.beginPath();c.moveTo(j*6,0);c.lineTo(j*6+k*151,151);c.stroke()
          }
        }
      },sideOn(s))
      for(const y of [11.372,14.17])panel(x,y,6.649,.166,edge,.211,8.293)
      for(const t of sides){
        panel(x+3.302*t,18.634,.177,3.121,edge,.155,8.172)
        for(const v of [17.559,19.967])g.cyl(x+2.901*t,v,s*8.219,.241,.219,bronze,metal,across)
      }
      const z=d*10.983
      panel(z,18.189,3.248,5.144,red,.209,8.101)
      panel(z,18.192,3.023,4.875,0xd8d6c8,.143,8.263)
      g.box(z,18.192,8.381*s,2.973,4.831,.077,0x44565e,M.glass)
    }else{
      const x=d*9.717
      panel(x,11.969,5.871,5.431,red,.139,8.078)
      panel(x,11.973,5.731,5.235,chestnut,.114,8.176)
      for(const v of [9.839,13.998])for(const t of sides)g.cyl(x+2.713*t,v,s*8.244,.156,.155,bronze,zinc,across)
      panel(d*2.633,18.79,.26,4.991,red,.237)
      panel(0,18.796+d*2.444,5.417,.229,edge,.221)
    }
  }
  if(!front){
    panel(0,18.796,4.996,4.62,iron,.234,8.014)
    g.box(0,18.706,s*8.153,4.676,4.313,.107,0x38403f,M.polished)
    panel(0,20.031,4.61,.161,nickel,.191,8.237)
    panel(0,19.876,4.641,.088,iron,.139,8.248)
  }
  const spacing=front?10.918:2.779
  badge(-s*spacing,11.946,3.296,1.656,'Rh.B.')
  badge(s*spacing,11.946,3.194,1.673,'415')
  badge(-s*17.173,11.237,3.814,1.993,'SLM · BBC',true)
  g.sign(s*10.394,9.059,8.301*s,6.121,.547,'Ge 6/6    1929   ·   66 t    55 km/h',
    {transfer:true,ink:'#eeddb9',size:42},sideOn(s))
}
function bonnetRoof(g:Shop,x:number,up:boolean){
  const hinge=up?7.84:8.738,knee=up?29.354:26.434,sole=up?33.57:27.241
  g.box(x,25.63,0,13.24,.344,5.856,paint,zinc)
  g.box(x,25.809,0,11.921,.191,4.348,0x77756e,M.satin)
  for(const a of sides){
    for(const q of sides){
      const z=q*2.344
      g.cyl(x+a*5.24,24.84,z,.808,1.648,nickel,metal)
      for(let j=0;j<3;j++)g.cyl(x+a*5.24,24.452+j*.343,z,1.287,.156,0xd0c8b0,M.satin)
      g.tube([x+a*3.012,25.851,z],[x+a*hinge,knee,z],.334,0x757877,metal)
      g.tube([x+a*hinge,knee,z],[x+a*.519,sole,q*1.976],.298,nickel,metal)
      g.tube([x+a*(hinge-.69),knee-.088,z],[x+a*.295,sole-.163,q*1.947],.143,bright,metal)
      g.tube([x+a*1.48,26.063,z],[x-a*2.671,26.539,z],.131,nickel,metal)
      for(let j=-3;j<=3;j++)g.cyl(x+a*(.87+j*.297),26.271-j*.025,z,.433,.129,0x706d62,zinc,along)
      g.tube([x+a*.48,sole+.178,4.067*q],[x+a*.48,sole-.747,5.149*q],.231,nickel,metal)
    }
    g.tube([x+a*hinge,knee,-2.459],[x+a*hinge,knee,2.459],.537,paint,zinc)
    g.tube([x+a*.49,sole+.178,-4.164],[x+a*.49,sole+.178,4.164],.28,bright,metal)
    g.tube([x+a*(hinge-.15),knee+.041,-2.233],[x+a*.54,sole-.171,2.024],.164,nickel,metal)
  }
  g.box(x,sole-.171,0,1.359,.362,4.344,0x595855,zinc)
}

export function centreBody(g:Shop){
  g.box(0,15.503,0,21.517,14.16,15.991,chestnut,enamel)
  g.box(0,cabFloor+.274,0,43.453,.548,15.518,iron,zinc)
  g.box(0,6.367,0,13.422,4.132,8.761,0x302f2a,zinc)
  g.box(0,22.473,0,44.761,.632,16.734,chestnut,enamel)
  g.box(0,22.965,0,48.121,.481,17.123,nickel,metal)
  crown(g,-24.262,24.262,8.557,23.159,1.288,roof)
  g.box(0,24.897,0,11.77,1.103,4.393,0x7c776d,zinc)
  for(let k=0;k<6;k++)g.box(0,25.424,k*.513-1.31,7.038,.263,.216,paint,zinc)
  for(const t of sides){
    cab(g,t)
    coachSide(g,t)
    for(const x of [-4.379,2.187,5.602]){
      g.cyl(x,25.94,t*1.768,.535,2.831,bright,metal)
      for(let i=0;i<4;i++)g.cyl(x,25.475+i*.382,t*1.768,1.23,.192,0x85472b,lacquer)
      g.cyl(x,26.975,t*1.768,.78,.202,brass,metal)
    }
    const z=1.768*t
    g.tube([-8.913,26.176,z],[-4.379,27.193,z],.162,pipe,metal)
    g.tube([-4.379,27.193,z],[5.675,27.193,z],.165,pipe,metal)
    g.tube([5.612,27.161,z],[9.411,26.128,z],.169,pipe,metal)
    g.box(0,24.255,t*5.834,41.891,.28,1.819,0x7b7971,zinc)
    for(let k=0;k<3;k++)g.box(0,24.431,t*(5.278+k*.551),41.388,.207,.476,nickel,M.satin)
    for(const x of [-5.311,-1.413,5.412]){
      g.cyl(x,5.243,t*4.623,2.321,3.856,0x292724,zinc,across)
      g.cyl(x,5.243,t*6.541,1.86,.615,paint,metal,across)
      g.cyl(x,5.243,t*6.88,1.29,.251,0x33322c,metal,across)
    }
    for(const x of [-10,0,10])g.box(x,22.348,8.317*t,.252,.796,.439,edge,enamel)
    bonnetRoof(g,t*14.97,t<0)
  }
}
