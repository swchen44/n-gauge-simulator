import {mod,type Path,type Piece} from './geometry.ts'
import type {Train} from './operation.ts'

// Select the last boundary at or before the wheel. On a loop the final
// physical stick of rail can extend through chainage zero.
function preceding<T extends {start:number}>(list:T[],s:number){
  let l=0,r=list.length
  while(l<r){
    const i=(l+r)>>1
    if(list[i].start>s)r=i
    else l=i+1
  }
  return list[l===0?list.length-1:l-1]
}
function section(path:Path,s:number) {
  if(path.loop)s=mod(s,path.length)
  const list=path.pieces
  let l=0,r=list.length
  while(l+1<r){
    const i=(l+r)>>1
    if(list[i].s>s)r=i
    else l=i
  }
  return list[l]
}
function piece(t:Train,s:number){
  const j=t.route.siding
  if(t.onSpur && j && (s-j.joint)*j.sign>=0)return section(j.path,(s-j.joint)*j.sign)
  return section(t.route.path,s)
}
export function railSection(t:Train,s:number){
  const list=t.route.railCuts
  if(!list?.length||t.onSpur)return piece(t,s).id
  const {path,folds}=t.route
  if(folds){
    const leg=t.leg??0
    if(s<folds[leg-1])return 'R'+leg+'-001'
    if(s>=folds[leg])return 'R'+(leg+1)+'-001'
  }
  return preceding(list,path.loop?mod(s,path.length):s).id
}

export function bridgeDeck(t:Train,s:number):Piece['deckType']{
  const track=piece(t,s)
  if(track.name==='truss'||track.name?.startsWith('girder'))return 'steel'
  if(!track.deck)return
  const chain=mod(s,t.route.path.length)-track.s
  if(chain>=track.deck[0]&&chain<track.deck[1])return track.deckType??'steel'
}

export function exhaustBeat(t:Train){
  const radius=t.stock.vehicles?.[0].drivers?.radius??(t.stock.voice==='steam'?5.83:3.49)
  return Math.floor(2*t.travelled*t.orientation/(Math.PI*radius))
}

// Tuned synth parameters, not measurements of the prototype. A steel
// girder rings, the trestle has a hollow knock, the stone damps the sound.
export const resonance={
  steel:{hz:148,q:6.6,gain:.97,clack:143,tail:.36},
  wood:{hz:224,q:3.1,gain:.658,clack:218,tail:.163},
  stone:{hz:111,q:1.91,gain:.304,clack:191,tail:.106}
} as const
