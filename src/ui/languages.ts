import { languages,languageOf,tr,type Lang } from '../i18n/index.ts'
import { icon } from './marks.ts'

export function languagePicker(l:Lang){
  const label=tr(['語言','Language'],l)
  const quick=languages.slice(0,2).map(([code,name,short],i)=>
    `<button lang="${code}" data-lang="${i}" aria-pressed="${l===i}" aria-label="${name}"><span>${name}</span><b>${short}</b></button>`).join('')
  const options=languages.map(([code,name],i)=>`<option lang="${code}" value="${code}" ${l===i?'selected':''}>${name}</option>`).join('')
  const [,name,short]=languages[l]
  return `<div class="navGroup languages">${quick}
    <label for="roomLanguage" title="${label} · ${name}" class="locale ${l>1?'current':''}">
    ${icon('language',17)}${l>1?`<span>${name}</span><b>${short}</b>`:''}${icon('expand',12)}
    <select id="roomLanguage" aria-label="${label}">${options}</select></label></div>`
}
export function bindLanguage(el:HTMLElement,select:(lang:Lang)=>void){
  el.addEventListener('change',e=>{
    if(e.target instanceof HTMLSelectElement&&e.target.id==='roomLanguage'){
      const l=languageOf(e.target.value)
      if(l!==undefined){
        select(l)
        if(e.isTrusted&&e.target.matches(':focus-visible'))el.querySelector<HTMLElement>('#roomLanguage')?.focus({preventScroll:true})
      }
    }
  })
}
