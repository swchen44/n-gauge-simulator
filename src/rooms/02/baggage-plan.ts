import type {Bilingual} from '../../core/geometry.ts'

// N3088 is sold as an assortment. The manufacturer gives a total count
// and scale, not a cutting drawing. Dimensions and loads are estimates.
// A case footprint is centred on its lower face, before the handle.
export const cases={
  trunk:[5.42,3.63,3.48],
  chest:[5.22,3.28,3.79],
  box:[4.21,2.52,3.31],
  valise:[3.89,1.53,2.66],
  folio:[3.22,.992,2.36]
} as const
export type Kind=keyof typeof cases
type Load=[kind:Kind,x:number,z:number,yaw:number,tone:number,on?:number]
export type Cart={
  id:string,x:number,z:number,yaw:number,paint:number,station:string,
  porter?:number,load:Load[]
}
const cocoa=0x633723,brandy=0xa36234,sepia=0x804528,marsh=0x345445,blue=0x263948,honey=0xbd832e
const teak=0xa5814e,ash=0xb39b74,linen=0xb59755
export const carts:Cart[]=[
  {id:'F1',x:112,z:537,yaw:-.11,paint:0x465343,station:'Falkental',load:[
    ['box',-4.24,-.67,.052,teak],['trunk',1.104,.31,-.038,blue],
    ['folio',-4.15,-.73,-.052,cocoa,0],['folio',5.379,-.51,1.571,marsh]
  ]},
  {id:'F2',x:-33,z:533,yaw:.062,paint:0x4f6763,station:'Falkental',load:[
    ['chest',-2.921,-.482,-.036,ash],['folio',1.933,.717,.084,honey]
  ]},
  {id:'F3',x:-9,z:589,yaw:.015,paint:0x354b41,station:'Falkental',porter:0xa3352a,load:[
    ['trunk',-3.876,-.112,.029,sepia],['box',1.436,.172,-.036,linen],
    ['valise',1.446,.128,.051,marsh,1],['folio',1.542,.109,-.021,cocoa,2],
    ['folio',5.273,-.83,1.51,blue]
  ]},
  {id:'G1',x:81,z:-2,yaw:.026,paint:0x465755,station:'Felsgalerie',porter:0x524b36,load:[
    ['valise',-4.312,.514,.022,honey],['trunk',.763,-.18,-.055,cocoa],
    ['folio',5.164,.788,1.572,blue]
  ]},
  {id:'B1',x:136,z:-2,yaw:.026,paint:0x5f4433,station:'Belvedere',porter:0x485d72,load:[
    ['chest',-3.034,.153,.027,teak],['valise',-3.156,.135,.091,brandy,0],
    ['folio',2.47,-1.64,.114,marsh],['folio',3.532,1.43,-.063,sepia]
  ]}
]
export const deckTop=3.1,handleX=-9.14,handleY=7.21,handleHalf=2.61
export const reach=2.235
export const numberOf=(cart:Cart)=>'Cart-'+cart.id
export const manAt=(cart:Cart)=>'Staff-'+cart.id
export const positions=(cart:Cart)=>{
  const tops:number[]=[]
  return cart.load.map(([kind,x,z,yaw,tone,on],i)=>{
    const [w,h,d]=cases[kind],base=on===undefined?deckTop:tops[on]
    tops.push(base+h)
    return {id:'Bag-'+cart.id+'-'+(i+1),kind,w,h,d,x,z,yaw,tone,base,on}
  })
}
export const porterStory:Bilingual=['雙手扶著推車的行李員，由站姿人偶改造。','Porter at the handles, converted from a standing figure.']
export const caseNames:Record<Kind,Bilingual>={
  trunk:['拱蓋旅行箱','Round-top travelling trunk'],chest:['大木箱','Large wooden chest'],
  box:['小木箱','Small wooden chest'],valise:['束帶皮箱','Strapped suitcase'],folio:['扁皮箱','Slim leather case']
}
