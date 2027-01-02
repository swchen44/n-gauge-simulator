import maeklong from './maeklong.json' with {type:'json'}
import ofoten from './ofoten.json' with {type:'json'}
import mesa from './mesa.json' with {type:'json'}
import london from './bellcourt.json' with {type:'json'}
import tides from './tides.json' with {type:'json'}
import forest from './forest.json' with {type:'json'}
import alps from './alps.json' with {type:'json'}
import ui from './ui.json' with {type:'json'}
import station from './station.json' with {type:'json'}
import collection from './collection.json' with {type:'json'}
import products from './products.json' with {type:'json'}

// The first two slots are the existing bilingual source pairs. JSON entries
// are indexed by the English source and follow the remaining locale order.
// Everything is bundled with the player, including searches and printed data.
export const languages=[
  ['zh-TW','繁體中文','繁中'],['en','English','EN'],['ja','日本語','日'],
  ['zh-CN','简体中文','简中'],['es','Español','ES'],['pt','Português','PT'],
  ['fr','Français','FR'],['de','Deutsch','DE'],['it','Italiano','IT'],['ru','Русский','РУ']
] as const
export type Lang=0|1|2|3|4|5|6|7|8|9
export const codeOf=(l:Lang)=>languages[l][0]
export function languageOf(value:string|null):Lang|undefined{
  const tag=value?.toLowerCase().replaceAll('_','-').trim()
  if(!tag)return
  const base=tag.split('-')[0]
  if(base==='zh')return /(^|-)(hans|cn|sg)($|-)/.test(tag)?3:0
  if(base==='jp')return 2
  const index=languages.findIndex(([code])=>code===base)
  if(index>=0)return index as Lang
}
type Pair=readonly string[]
export const lexicon:Record<string,readonly string[]>={...ui,...station,...collection,...products,...alps,...forest,...tides,...london,...mesa,...ofoten,...maeklong}
export function carName(i:number,l:Lang){
  return ['第 '+i+' 車','Car '+i,i+'号車','第 '+i+' 车','Coche '+i,'Carro '+i,
    'Voiture '+i,'Wagen '+i,'Carrozza '+i,'Вагон '+i][l]
}
// The opening 2D snapshot contains composed car and passenger descriptions.
// Keep the same formatter for live trains and for the compact snapshot.
function carNote(en:string,l:Lang){
  const match=en.match(/^(.+?) · Car (\d+)(?: · |  (.*?)  )(.+)$/u)
  if(!match)return
  const [,model,n,code,note]=match
  return [word(model,l),carName(+n,l),code,word(note,l)].filter(Boolean).join(' · ')
}
// Keep the cut ID, stock number and signal ID identical to the drawing.
// Names can occur in both live location labels and the offline snapshot.
function railNote(en:string,l:Lang){
  const pair=en.match(/^Pair (\d+)( · .+)$/)
  if(pair){
    const n=pair[1]
    return [n+'組目','第 '+n+' 对','Par '+n,'Par '+n,'Paire '+n,'Paar '+n,'Coppia '+n,'Пара '+n][l-2]+pair[2]
  }
  const cut=en.match(/^((?:MK-)?[A-Z]\d?-\d+) · #(\d+) · ([\d.]+ mm)$/)
  if(cut)return [cut[1],word('Stock length no.',l)+' '+cut[2],cut[3]].join(' · ')
  const label=en.match(/^(.+) · ([A-Z]-?\d+)$/)
  if(label)return word(label[1],l)+' · '+label[2]
}
function word(en:string,l:Lang){
  return lexicon[en]?.[l-2]??en
}
// Several short English labels mean different things in different panels.
// Match the source pair so the running mode, light timer and rendering
// preset can be told apart even when using the same English button.
const context:Record<string,readonly string[]>={
  '巡航|Auto':['自動運転','巡航','Auto','Auto','Auto','Auto','Auto','Авто'],
  '自動|Auto':['自動','自动','Auto','Auto','Auto','Auto','Auto','Авто'],
  '應購包數|Buy':['購入数','应购包数','Paquetes','Pacotes','Lots','Packungen','Confezioni','Упаковки'],
  '套裝內含|Included':['セットに含む','套装内含','En el set','No conjunto','Dans le coffret','Im Set','Nel set','В наборе'],
  '列車|Trains':['列車','列车','Trenes','Trens','Trains','Züge','Treni','Поезда'],
  '選用列車|Trains':['選択車両','所选列车','Trenes','Trens','Trains','Züge','Treni','Поезда'],
  '選用列車|Rolling stock':['選択車両','所选列车','Trenes elegidos','Trens escolhidos','Trains sélectionnés','Gewählte Züge','Treni scelti','Выбранные поезда'],
  '山城街區|Town':['山間の街','山城街区','Pueblo de montaña','Vila serrana','Bourg de montagne','Bergort','Borgo montano','Горный городок'],
}
const simplifiedLabels:Record<string,string>={
  此處用量:'此处用量',桌面分布:'桌面分布',看標記:'看标记',桌上品項:'桌上部件',方格:'方格',待購:'待购',
  應購包數:'应购包数',還需購買包數:'还需购买包数',查核日期:'核查日期',用量:'用量',全桌用量:'全桌用量',包:'包',
  日出時間:'日出时间',日間:'日间',日落時間:'日落时间',夜間:'夜间',月台近景:'站台近景',放車:'放车',
  杉峠站一帶:'杉峠站一带',車站:'车站',品名:'品名',包裝內容:'包装内容',原廠或規格來源:'原厂或规格来源',
  查詢通路:'购买渠道',需估量或試裝:'需估量或试装'
}
export function tr(pair:Pair,l:Lang):string{
  if(l===0||l===1)return pair[l]
  const en=pair[1]
  if(!en)return en
  if(l===3&&Object.hasOwn(simplifiedLabels,pair[0]))return simplifiedLabels[pair[0]]
  const variant=context[pair[0]+'|'+en]
  if(variant)return variant[l-2]
  if(en===pair[0])return en
  if(en.startsWith('Boardwalk cypress '))return word('Boardwalk cypress',l)+en.slice('Boardwalk cypress'.length)
  if(en.includes(' · ')&&!lexicon[en])return carNote(en,l)??railNote(en,l)??en
  return word(en,l)
}
export const optional=(pair:Pair|undefined,l:Lang)=>pair&&tr(pair,l)
export const allText=(pair:Pair)=>[pair[0],pair[1],...(lexicon[pair[1]]??[])]

// Counted nouns that cannot be inflected by adding an English suffix.
const nouns:Record<string,string[]>={
  items:['item','artículo','artigo','article','Artikel','voce','позиция|позиции|позиций'],
  packs:['pack','paquete','pacote','lot','Packung','confezione','упаковка|упаковки|упаковок'],
  locations:['location','ubicación','local','emplacement','Stelle','posizione','место|места|мест'],
  cars:['car','coche','carro','voiture','Wagen','carrozza','вагон|вагона|вагонов'],
  pcs:['pc','ud.','un.','pièce','Stück','pz','шт.|шт.|шт.'],
  trees:['tree','árbol','árvore','arbre','Baum','albero','дерево|дерева|деревьев'],
  figures:['figure','figura','figura','figurine','Figur','figura','фигура|фигуры|фигур'],
  vehicles:['vehicle','vehículo','veículo','véhicule','Fahrzeug','veicolo','машина|машины|машин'],
  buildings:['building','edificio','edifício','bâtiment','Gebäude','edificio','здание|здания|зданий'],
  sets:['set','juego','conjunto','ensemble','Set','set','набор|набора|наборов']
}
const ru=new Intl.PluralRules('ru')
export function counted(pair:Pair,l:Lang,n:number){
  const variants=nouns[pair[1]]
  if(variants&&l===9){
    const form=ru.select(n)
    return variants[6].split('|')[form==='one'?0:form==='few'?1:2]
  }
  if(variants&&(n===1||l===6&&n===0)&&(l===1||l>=4))
    return variants[l===1?0:l-3]
  return tr(pair,l)
}
