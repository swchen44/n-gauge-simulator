// The game exports quoted fields with RFC 4180 double-quote escaping.
export function parseQuoted(text){
  const rows=[]
  for(const line of text.replace(/^\ufeff/,'').trimEnd().split(/\r?\n/)){
    const cells=[]
    let j=0
    while(j<line.length){
      if(line[j]!=='"')throw Error('Expected opening quote at '+j)
      j++
      let s=''
      while(j<line.length){
        if(line[j]==='"'){
          if(line[j+1]==='"'){j++;s+='"'}
          else {j++;break}
        }else s+=line[j]
        j++
      }
      cells.push(s)
      if(j!==line.length&&line[j]!==',')throw Error('Expected comma at '+j)
      j++
    }
    rows.push(cells)
  }
  return rows
}
