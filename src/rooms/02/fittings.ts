import type {Installation} from '../../core/types.ts'

// First-pass cutting allowances before paint. Units follow the catalogue.
// Dimensions refer to flat stock, NOT the volume of the visible mesh.
// The model assumes individual offcuts can share a sheet.
const styrene=(area:number)=>({sku:'shed',qty:area*1.12e-6})
const glazing=(area:number)=>({sku:'greenhouse',qty:area*1.12e-6})
const slats=(mm:number)=>({sku:'122',qty:mm*.0011})
const brass=(mm:number)=>({sku:'81203',qty:mm*.00115})
const lampTube=(post:number)=>({sku:'MBT08',qty:(post+5+1)/1000}) // recess and saw
const casing=(w:number,h:number,d:number)=>2*(w*h+w*d+h*d)

export function slattedSeat(){
  // Seat and back, two side frames and the stretcher.
  return [slats(5*14),brass(2*(2*2.5+3.8+3.83)+10.38)]
}

export function luggageCart(){
  return [slats(7*14.32),brass(2*Math.hypot(2.28,5)+5.22)]
}

export function lampParts(post:number,arm=false){
  // Allow separate posts and brackets. Lamps and electrical fittings
  // are separate purchases. The thin brass is only for the external form.
  return [lampTube(post),...(arm?[brass(Math.hypot(7.6,4)+Math.hypot(4.7,6.63,2.47))]:[])]
}
export const scraps={
  sign:(w:number,h=5.51)=>[styrene(w*h)],
  clock:()=>[styrene(2*6.83**2),brass(9.28+Math.hypot(4.84,4.66))],
  poster:()=>[styrene(31.36*15.72),glazing(30.74*15.12)],
  roof:(w:number,d:number)=>[styrene((w+1)*(d+.98))],
  barrel:()=>[styrene(Math.PI*3.51*4.31+2*4.01**2)],
  cabinet:()=>[styrene(casing(6.61,6.44,3.97))],
  lockers:()=>[styrene(casing(23.33,14.41,4.67)+12*3.64*5.39)],
  tickets:()=>[styrene(casing(6.16,12.73,4.27)),glazing(4.42*2.43)],
  cafe:()=>[styrene(8.36**2+2*(3.98*3.11+3.84*4.46)),brass(12.1)]
}

// Only raw material for the four scratch-built body types. A complete
// drivetrain, chassis, wheels, electronics and decals are not implied.
export function coachParts(sku:string,l:number,w:number):Installation['materials']{
  if(sku==='heidi-11'){
    // Cab sides, roof and two tanks, plus roll stock for the boiler.
    return [styrene(2*(w+16)*15+16*w+2*(24*9+24*3)+Math.PI*10.86*27),
      glazing(2*(11*7+9*6)),brass(2*32+4*8)]
  }
  if(!['bb-coach','bb-motor','rhb-coach'].includes(sku))return
  const box=l-(sku==='rhb-coach'?16:6)
  return [styrene(2*(box+w)*14+box*w*2),glazing(2*box*7.5+2*w*6.5),
    brass(sku==='bb-motor'?8*11:8*11+4*14)]
}
