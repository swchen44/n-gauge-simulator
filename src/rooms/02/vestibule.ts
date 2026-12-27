import {PI,type V3} from '../../core/geometry.ts'
import {Shop,M,tint} from '../../render/workshop.ts'
import {aluminium,seal,signs as sides,along,across,faceOn,rounded} from '../01/machine.ts'

const oak=0x85451f,stain=0x4e301f,sand=0xca9c5a,gilt=0xb7924b,charcoal=0x343332,iron=0x525659

// Woodwork, stamped steel end plate, hooks and hand brake shared by the
// open-balcony coaches. All are parts of the same scratch-built body.
function vestibule(g:Shop,x:number,z:number,c:number,code:string,tail:boolean){
  const dark=tint(c,.538),rim=tint(c,.836)
  g.box(x,14.637,0,.553,13.994,z*2,c,M.coach)
  g.box(x+.294,14.648,0,.297,13.468,6.493,stain,M.coachWood)
  g.box(x+.433,14.729,0,.128,13.126,5.894,oak,M.coachWood)
  g.box(x+.498,11.297,0,.104,4.863,5.133,stain,M.coachWood)
  for(let k=-3;k<=3;k++)
    g.box(x+.561,11.348,k*.696,.113,4.515,.653,tint(oak,1+.054*(k%3)),M.coachWood)
  for(const y of [9.122,13.607])g.box(x+.612,y,0,.154,.216,5.008,gilt,M.steel)
  for(const s of sides){
    g.cyl(x+.667,12.91,s*2.291,.152,1.492,gilt,M.steel)
    for(const y of [10.17,19.878])g.cyl(x+.526,y,3.149*s,.239,.629,gilt,M.steel)
    const u=z*.692*s
    g.box(x+.339,11.382,u,.123,5.833,4.542,dark,M.wood)
    g.box(x+.421,11.375,u,.124,5.537,4.193,rim,M.coach)
    for(let k=-2;k<=2;k++)g.box(x+.481,11.365,u+k*.74,.077,5.42,.681,c,M.wood)
    g.box(x+.469,13.943,u,.328,.193,4.393,iron,M.steel)
    g.box(x+.467,8.704,u,.351,.303,4.392,rim,M.coach)
    g.box(x+.388,14.775,s*(z-.273),.219,12.78,.517,rim,M.coach)
    for(let j=0;j<7;j++)g.cyl(x+.535,9.547+j*1.682,s*(z-.276),.125,.134,iron,M.steel,along)
    g.cyl(x+.562,20.735,u,.29,.293,aluminium,M.steel,along)
  }
  g.box(x+.718,13.69,-2.196,.177,.842,.389,gilt,M.steel)
  g.tube([x+.731,13.842,-2.214],[x+.983,13.842,-2.214],.174,gilt,M.steel)
  g.tube([x+.983,13.842,-2.214],[x+.983,13.842,-1.163],.134,gilt,M.steel)
  g.cyl(x+.96,13.127,-2.205,.24,.342,iron,M.steel,along)
  for(const s of [-1,0,1]){
    const y=17.082,u=s*z*.692,w=s?3.457:4.82
    const pane=(a:number,b:number,pad:number,col:number,mat:number)=>
      rounded(g,x+a,y,u,w+pad,5.742+pad,b,col,mat,faceOn)
    pane(.542,.461,.638,stain,M.coachWood)
    pane(.594,.377,.327,sand,M.coachWood)
    pane(.641,.312,.175,seal,M.satin)
    pane(.675,.247,0,0x273138,M.lampLens)
    g.box(x+.711,18.341,u,.179,.162,w+.084,oak,M.coachWood)
    g.box(x+.82,18.305,u,.067,.059,w+.144,gilt,M.steel)
    g.box(x+.758,14.209,u,.343,.195,w+.336,oak,M.coachWood)
  }
  g.sign(x+.741,16.437,0,3.754,.861,tail?'FALKENTAL':'RhB',
    {ink:'#d4cea9',bg:'#344345',font:'Georgia',size:46,border:'#b5a889'},faceOn)
  g.box(x+.672,20.719,0,.369,.941,3.568,charcoal,M.satin)
  g.sign(x+.874,20.714,0,3.34,.817,code,
    {ink:'#e7c992',border:'#bc9964',bg:'#342e2a',font:'Georgia',size:51},faceOn)
}

function brake(g:Shop,x:number,z:number){
  g.box(x,8.507,z,.862,.258,.866,charcoal,M.steel)
  g.cyl(x,11.757,z,.266,6.57,charcoal,M.steel)
  g.cyl(x,10.693,z,.49,3.384,iron,M.zinc)
  for(const y of [9.313,12.091,13.72,15.049])g.cyl(x,y,z,.497,.217,gilt,M.steel)
  g.box(x-.084,15.176,z+.515,.277,.207,1.313,charcoal,M.steel)
  g.cyl(x-.084,15.393,z+1.098,.21,.677,gilt,M.steel)
  g.cyl(x-.084,15.728,z+1.099,.348,.802,stain,M.coachWood)
  g.cyl(x-.084,16.116,z+1.097,.231,.122,gilt,M.steel)
}

function canopy(g:Shop,x:number,z:number){
  g.box(x-.491,21.318,0,1.039,.369,z*2+.463,iron,M.zinc)
  g.box(x-2.45,21.229,0,5.016,.246,z*2-.483,stain,M.coachWood)
  g.shape('turning',x-2.294,21.019,0,1.536,.422,1.536,charcoal,M.satin)
  g.oval(x-2.29,20.714,0,1.146,.648,1.146,0xffd692,M.glow)
  for(const s of sides){
    const u=s*(z-1.212)
    g.cyl(x-.164,14.723,u,.234,13.543,charcoal,M.steel)
    for(const y of [8.638,13.787,19.197,20.913])g.cyl(x-.164,y,u,.39,.308,gilt,M.steel)
    // Thin rolled brace in the corners below the rain gutter.
    for(let j=0;j<6;j++){
      const p=(j:number):V3=>[x-2.328+2.179*Math.cos(j*PI/12),18.92+2.184*Math.sin(j*PI/12),u]
      g.tube(p(j),p(j+1),.144,iron,M.steel)
    }
    g.tube([x-.163,19.474,u],[x-.16,21.192,u-s*1.733],.184,iron,M.steel)
    g.cyl(x-.164,20.81,u-.92*s,.133,.39,gilt,M.steel,along)
  }
}

function fence(g:Shop,x:number,z:number,tail:boolean){
  const k=x-.139
  g.box(k,8.821,0,.493,.472,z*2-1.382,charcoal,M.satin)
  g.box(k+.2,8.792,0,.161,.251,z*2-1.446,iron,M.steel)
  for(const s of sides){
    const u=(z-1.212)*s
    g.tube([k,13.884,u],[k,13.884,s*2.064],.263,gilt,M.steel)
    for(const y of [9.464,12.689])g.tube([k,y,u],[k,y,s*2.034],.207,charcoal,M.steel)
    for(let i=0;i<=4;i++){
      const q=s*(2.139+i*1.235)
      g.cyl(k,11.386,q,i?.149:.269,i?4.948:5.678,charcoal,M.zinc)
      if(!i){
        g.cyl(k,13.647,q,.385,.303,gilt,M.steel)
        g.oval(k,14.156,q,.438,.443,.438,gilt,M.steel)
      }
      g.cyl(k+.224,8.795,q,.139,.131,aluminium,M.steel,along)
    }
    // The step opening on each flank is bounded by two grabs.
    for(const a of [k-.264,k-4.176]){
      const t=(z-.051)*s
      g.cyl(a,11.232,t,.192,5.714,gilt,M.steel)
      g.tube([a,13.988,t],[a,14.464,u],.196,gilt,M.steel)
      g.tube([a,14.454,u],[a+(a>k-2?.253:-.221),14.467,u],.212,iron,M.steel)
      g.box(a,8.51,t-.212*s,.271,.173,.697,iron,M.steel)
    }
  }
  // Chain closing the vestibule. Each short link follows a sagging curve.
  for(let j=0;j<11;j++){
    const w=(k:number)=>2.183*(2*k/11-1),pt=(i:number):V3=>[k,12.838+.189*w(i)**2,w(i)]
    g.tube(pt(j+.057),pt(j+.962),.102,j%2?iron:gilt,M.steel)
  }
  if(tail){
    g.box(k+.077,10.658,0,.224,1.953,2.947,iron,M.zinc)
    g.sign(k+.203,10.658,0,2.709,1.732,'Zugschluss',{ink:'#fff2d3',bg:'#943b29',size:54,border:'#ead7ae',art(c,w,h){
      c.fillStyle='#efdfc2';c.fillRect(0,0,w,h)
      c.beginPath();c.moveTo(.039*w,.061*h);c.lineTo(.961*w,.939*h);c.lineTo(.039*w,.939*h);c.lineTo(.961*w,.061*h)
      c.closePath();c.fillStyle='#a2251d';c.fill()
    }},faceOn)
    for(const s of sides)g.cyl(k+.23,10.629,s*1.257,.111,.089,gilt,M.steel,along)
  }
}

export function platformEnd(g:Shop,l:number,z:number,c:number,code:string,tail:boolean,handBrake:boolean){
  vestibule(g,l-5.31,z,c,code,tail)
  g.box(l-2.304,7.927,0,5.297,.711,z*2-.57,iron,M.steel)
  for(let j=0;j<7;j++)g.box(l-4.508+j*.638,8.313,0,.61,.159,z*2-.478,tint(oak,1.044+.097*Math.sin(j*12)),M.coachWood)
  for(const s of sides)g.box(l-2.51,8.361,s*(z-.406),4.611,.156,.276,0x7c7461,M.steel)
  canopy(g,l,z)
  fence(g,l,z,tail)
  if(handBrake)brake(g,l-.913,-3.184)
}

export function footboard(g:Shop,x:number,z:number,s:number){
  for(const t of sides){
    g.beam([x+t*1.887,7.314,s*(z-1.323)],[x+t*1.887,4.331,s*(z+.192)],.223,charcoal,M.steel)
    g.cyl(x+t*1.887,6.772,s*(z-.426),.147,.331,gilt,M.zinc,across)
  }
  for(let j=0;j<3;j++){
    const y=4.667+j*1.33,u=s*(z+.133-.328*j)
    g.box(x,y,u,4.253,.287,1.112,iron,M.steel)
    g.box(x,y+.162,u+s*.516,4.251,.072,.16,sand,M.steel)
    for(const k of [-1,0,1])g.box(x,y+.162,u+s*k*.229,4.127,.054,.081,charcoal,M.steel)
  }
}
