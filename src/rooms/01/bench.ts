// Inside the 5000 × 2500 outer face. Positive Z is the station aisle.
// These clear openings are also the underside dimensions on the drawing.
export const hatches=[
  {x:-1031,z:22,w:500,d:554},{x:0,z:-17,w:550,d:580},{x:1388,z:-112,w:541,d:553}
]
export const bents=[-2350,-677,847,2350]
export const controllers=[273,447,621]
export const tray={x:453,y:-357,z:1120,w:589,h:24,d:243}
export const packY=tray.y+tray.h/2
export const packZ=1163
export const switchOffset=81
export const junction={y:-311,z:973}
export const westBypass=-1334
export const centreBypass=344
export const eastBypass=1043

// Each cradle is cut from the same 18 mm ply as the deck. The channel
// inside it stays clear of the left, centre and right access openings.
export const cradles=[
  ...[-1200,-937,-535,-322,-67,188,397,571,776,962,1196].map(x=>({x,z:897,along:true,w:68})),
  ...[westBypass,eastBypass,centreBypass].flatMap(x=>
    [-782,-541,-314,-85,143,373,605,797].map(z=>({x,z,along:false,w:18}))),
  ...[489,723].map(z=>({x:-398,z,along:false,w:18})),
  {x:-1176,z:-974,along:true,w:93}
]
export const cradleArea=cradles.reduce((sum,{w})=>sum+((146*2+w+36)*18),0)/1e6
