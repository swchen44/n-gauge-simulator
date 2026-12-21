// Built once for both local HTML readers. The player never needs to load
// this script, and file:// readers do not depend on fetch or shared storage.
import {allText,carName,codeOf,languages,tr,counted,lexicon} from '../src/i18n/index.ts'
export {allText}
import {units} from '../src/core/bill.ts'
import {preference,setPreference} from '../src/ui/text.ts'
import captions from '../src/i18n/gallery.json' with {type:'json'}

let lang=preference()
export const code=()=>codeOf(lang)
export const phrase=pair=>tr(pair,lang)
export const car=n=>carName(n,lang)
export const carCount=n=>n+([0,2,3].includes(lang)?'':' ')+counted(units.car,lang,n)
export function t(zh,en){
  if(!lang)return zh
  if(lang===1)return en
  if(Object.hasOwn(captions,en))return captions[en][lang-2]
  if(!Object.hasOwn(lexicon,en)&&en!==zh)console.warn('Missing caption',en)
  return tr([zh,en],lang)
}
const player=document.body.hasAttribute('data-travel')?'index.html':'../dist/index.html'
export const launch=(params='')=>player+'?lang='+code()+(params?'&'+params:'')
export function bind(refresh){
  const select=document.getElementById('language')
  for(const [tag,name] of languages){
    const option=new Option(name,tag)
    option.lang=tag
    select.add(option)
  }
  const content=[...document.querySelectorAll('.en')].map(node=>[node,node.previousElementSibling.textContent,node.textContent])
  const descriptions=[]
  for(const attr of ['aria-label','alt']){
    for(const node of document.querySelectorAll('['+attr+']')){
      const pair=node.getAttribute(attr).split(' / ')
      if(pair.length===2)descriptions.push([node,attr,pair])
    }
  }
  const links=[...document.querySelectorAll('a[href^="journey.html"],a[href^="index.html"]')].map(a=>[a,a.getAttribute('href')])
  function paint(){
    document.documentElement.lang=select.value=code()
    for(const [node,zh,en] of content)node.textContent=t(zh,en)
    for(const [node,attr,pair] of descriptions)node.setAttribute(attr,t(...pair))
    for(const [a,href] of links){
      const [file,hash]=href.split('#')
      a.href=file+'?lang='+code()+(hash?'#'+hash:'')
    }
    refresh()
  }
  select.onchange=()=>{
    lang=select.selectedIndex
    setPreference(lang)
    paint()
  }
  paint()
}
