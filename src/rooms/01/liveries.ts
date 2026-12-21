import type { Vehicle } from '../../core/types.ts'
import { M } from '../../render/workshop.ts'

type Line=[height:number,thickness:number,paint:number]
export type Finish={
  body:number,window:number,top:number,roof:number,seat:number,
  lower:number,shoulder:number,crown:number,mat:number,
  glass:number,door:number,rubber:number,trim:number,liner:number,
  width:number,doors:number,sill:number,head:number,radius:number,
  stripes:Line[], fluting?:number,vent?:number,nose:number,
  split?:boolean,double?:boolean,smooth?:boolean
}
const brass=0xbc904c,black=0x171c23,cream=0xffecc8,cloud=0xf1f0e8,
  navy=0x243958,steel=0xbabdbd,silver=0xc3c9cb,azure=0x345c96,orange=0xf06513,canary=0xf3c311,
  grey=0x707474,mint=0x7abdac,yellow=0xfed016,slate=0x546477
function base(body:number,window:number,roof:number,seat:number,extra:Partial<Finish>={}):Finish{
  return {body,window,top:window,roof,seat,lower:7.9,shoulder:22.42,crown:24.94,
    glass:0x27425a,door:window,rubber:0x222a2d,trim:0x999f9e,liner:0xe5d7bb,mat:M.coach,
    width:11.15,doors:2,sill:13.52,head:20.25,radius:.99,stripes:[],nose:0,...extra}
}
const hokkaido:Line[]=[[10.64,.51,0x3e69a1],[11.86,1.98,0x72c65e],[21.93,.53,0x3e69a1]]
const paint:Record<string,Finish>={
  blue:base(azure,azure,0xaab1b7,0x2c5356,{stripes:[[12.82,.48,0xf1eee0]],width:6.42,trim:0xcccec2,vent:10,split:true}),
  chu:base(0xea5828,cream,0xbabbbc,0x904f47,{door:0xe9612b,stripes:[[13.27,.54,0xf9efc4],[12.87,.25,0x8e3522]],width:17.5,trim:0xe2d6b2}),
  future:base(0xe87635,black,0x454447,0x80543d,{door:black,trim:brass,liner:0xae835f,stripes:[[13.28,1.21,black],[11.42,.26,black],[7.99,.69,black]],width:16.23,head:20.69,sill:12.83,radius:.65}),
  pp:base(0xe26020,0x57483c,0x9d9e9e,0x89697e,{door:0xeb6928,window:0x473f3d,top:0xe47732,stripes:[[12.55,.49,0xf9ddba],[11.18,.38,0x9f3c30],[8.41,1.53,0xabb1ac]],width:9.76,trim:0x554a45,head:20.68,sill:13.75}),
  kiso:base(0x235246,cream,0x878683,0x865936,{top:cream,lower:7.08,shoulder:19.5,crown:21.13,door:0x1b4737,trim:0xf7dc98,liner:0xd6b576,stripes:[[11.04,.31,brass],[7.97,.25,brass]],width:6.65,doors:0,head:17.92,sill:11.81,radius:.26}),
  chuo:base(steel,steel,grey,0xb16145,{doors:4,double:true,width:19.1,nose:5.46,stripes:[[11.61,2.51,orange],[21.94,1.04,orange]],mat:M.satin}),
  sobu:base(steel,steel,0x64686a,0x56736c,{doors:4,double:true,width:18.79,nose:4.42,stripes:[[11.91,2.01,canary],[22.12,.65,canary]],mat:M.satin,split:true}),
  metro:base(0xd31d28,0xd31d28,0xb8292d,0x934751,{doors:3,double:true,width:20,nose:5.36,door:0xc0232a,
    trim:0x4e2123,stripes:[[8.33,.22,0xf38165],[20.58,.38,cloud],[21.7,1.42,cloud]],smooth:true}),
  sassho:base(0xf3f0e8,cloud,0x858883,0x546879,{nose:4.23,door:steel,stripes:hokkaido,width:6.92,trim:0xc7c7bf}),
  kiha40:base(cloud,cloud,0x7a7d80,0x73998c,{nose:6.38,door:0x5cb952,stripes:hokkaido,width:8.32,trim:steel,vent:6,split:true}),
  taiwan:base(0xb4263e,0xf9efd9,0x947e7a,0x855053,{top:0xba2b3b,nose:9.31,doors:3,double:true,
    width:13.74,door:cream,trim:0x991b32,stripes:[[12.66,1.8,cream],[7.97,.75,0x862432]],head:20.32,sill:12.83}),
  mist:base(0xb8bd69,0xc7c97e,0x383b34,0x46644c,{door:0xb9be6c,trim:0xa2a16b,liner:0xd7c399,
    stripes:[[10.06,.27,brass],[8.68,.31,0x959453],[21.6,.28,0xebe0a2]],width:16.94,nose:6.63,radius:1.49,head:20.72,sill:11.21}),
  sea:base(mint,0xb1dcd1,0x797e78,0x207588,{top:0x8fccc7,door:0x8fc9bc,trim:0x5f958b,liner:0xc0d4c9,
    stripes:[[8.66,.37,0xf8f5d6],[21.6,.29,0xe3e3ca]],width:14.52,nose:6.63,radius:1.31,head:20.72,sill:11.21}),
  silver:base(silver,silver,0x888581,0x416e68,{doors:2,nose:6.01,trim:0xe4e1d8,width:7.62,mat:M.zinc,
    door:steel,fluting:9,split:true,sill:13.48,head:19.76,radius:.39}),
  daewoo:base(steel,silver,0x88857a,0x516ba0,{nose:6.58,width:11.06,doors:3,double:true,mat:M.satin,
    stripes:[[12.51,1.94,azure],[12.48,.32,cloud],[21.79,.6,azure]],fluting:6,trim:0x656663}),
  green:base(0xc1c6c5,0x242a2c,0x797d7b,0x819565,{top:silver,door:silver,mat:M.satin,doors:3,double:true,nose:16.1,
    stripes:[[12.87,1.64,0x90c845],[11.87,.33,0xc4e0a4]],trim:0x333939,width:13.99,head:20.52,sill:13.35}),
  british:base(0xc48127,0xffdc9e,0x65615a,0x9a533a,{width:12.81,door:0xd59138,nose:6.11,trim:0xae8953,
    stripes:[[12.37,.32,0xe9b565],[8.46,1.26,0x814827]],sill:13.22,vent:3}),
  hitachi:base(0xeeeef0,0xf2f1f2,0xd4d5d7,0x5b5263,{trim:0x373338,door:0xf0f0ee,nose:19.1,
    width:7.46,stripes:[[21.97,.52,0xb5202a],[8.11,.5,0xbfbdba]],lower:7.35,head:19.94,sill:13.7,radius:1.04}),
  sleeper:base(0xefdcb4,0x293d62,0xa7a6a0,0x385287,{door:navy,trim:0xd3b677,nose:13.41,top:0xf0deb5,
    width:14.64,stripes:[[12.92,2.36,navy],[8.37,.26,0xaa8553]],shoulder:23.95,crown:26.11,vent:7,head:21.07,sill:13.06}),
  yellow:base(yellow,yellow,0xf5c61d,slate,{door:yellow,trim:0x9b730e,nose:57.2,sill:13.53,head:18.81,radius:1.41,
    width:9.42,stripes:[[11.53,1.52,0x263f6d],[10.44,.35,0x24406e]],shoulder:19.78,crown:23.06,smooth:true}),
  falcon:base(0xe8e9e2,0x008983,0x008f8b,slate,{door:0x037f7f,nose:91.64,trim:0x115355,
    width:6.34,stripes:[[12.13,.89,0xda3c88],[11.41,.33,0xffc0d3]],sill:12.59,head:18.66,
    radius:1.51,shoulder:19.48,crown:23.22,smooth:true}),
  patrol:base(0xf8b81e,0xfac02c,0x8b7956,0x564633,{doors:2,nose:3.04,width:9.31,trim:0x574c36,sill:14.34,head:20.44,vent:1})
}
export const finish=(v:Vehicle):Finish=>paint[v.shell]
export const shinkansen=(s:string)=>s==='yellow'||s==='falcon'
