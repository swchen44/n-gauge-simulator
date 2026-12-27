// Test only. The calculation engine is not shipped with the workbooks.
import {createRequire} from 'node:module'
import {readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
const {HyperFormula}=createRequire(import.meta.url)('hyperformula')
const root=(process.argv[2]||'.work/order')+'/'
const read=async file=>JSON.parse(await readFile(root+file+'.json','utf8'))
const {examples,entries,packs=562,id}=await read('origin')
const reports=[]
for(const lang of ['zh-TW','en']){
  const {sheets,report}=await read(lang)
  const f=HyperFormula.buildFromSheets(sheets,{licenseKey:'gpl-v3'})
  const addr=(sheet,column,row)=>({sheet,col:column.charCodeAt(0)-65,row:row-1})
  const cell=(...args)=>f.getCellValue(addr(...args))
  const set=(sheet,col,row,value)=>f.setCellContents(addr(sheet,col,row),[[value]])
  const near=(value,result,tag)=>assert(typeof value==='number'&&Math.abs(value-result)<1e-5,tag+' '+JSON.stringify({value,result}))
  report.recalculation={engine:'HyperFormula '+HyperFormula.version,tests:[]}
  const records=report.recalculation.tests
  near(cell(0,'C',6),packs,'Packs, newly opened')
  for(const [variant,rows] of examples.entries()){
    f.batch(()=>{
      let k=7
      for(const [i,counts] of rows.entries()){
        const p=entries[i],r=i+7
        if(!p.pack)continue
        set(1,'G',r,counts.owned||null)
        if(p.components)for(const part of counts.fields)set(2,'G',k++,part.loose||null)
        else if(p.loose)set(1,'H',r,counts.loose||null)
        set(1,'K',r,null);set(1,'M',r,null)
      }
      assert.equal(k,7+entries.reduce((sum,p)=>sum+p.details.length,0))
      set(0,'G',6,null)
    })
    let k=7
    const positions=rows.filter(r=>r.buy>0).length
    const balance=rows.reduce((sum,r)=>sum+r.buy,0)
    near(cell(0,'A',6),positions,'Lines remaining')
    near(cell(0,'C',6),balance,'Packs')
    near(cell(0,'E',6),positions,'Missing quotes')
    assert.equal(cell(0,'A',9),'—')
    for(const [i,counts] of rows.entries()){
      const p=entries[i],r=i+7
      if(!p.pack)continue
      near(cell(1,'I',r),counts.buy,'Packs '+p.sku)
      near(cell(1,'J',r),counts.spare,'Spare '+p.sku)
      if(p.components){
        near(cell(1,'H',r),counts.loose,'Mixed loose '+p.sku)
        for(const part of counts.fields){
          near(cell(2,'H',k),part.buy,'Variant need')
          near(cell(2,'I',k),counts.buy,'Whole kit')
          near(cell(2,'J',k),part.spare,'Variant spare')
          k++
        }
      }
    }
    // Arbitrary inputs used only inside the evaluator, never written to a sheet.
    if(rows[0].buy){
      set(1,'K',7,2.5)
      assert.equal(cell(0,'A',9),'—')
      set(1,'M',7,'test')
      assert.equal(cell(0,'A',9),'—')
      set(0,'G',6,'TWD')
      near(cell(0,'A',9),rows[0].buy*2.5,'Single quote')
      near(cell(0,'E',6),positions-1,'One quote')
      set(1,'M',7,'  ')
      assert.equal(cell(0,'A',9),'—')
    }
    f.batch(()=>{
      set(0,'G',6,'TWD')
      for(const [i,p] of entries.entries())if(p.pack){
        set(1,'K',i+7,2.5)
        set(1,'M',i+7,'test')
      }
    })
    if(balance)near(cell(0,'A',9),balance*2.5,'Covered')
    else assert.equal(cell(0,'A',9),'—')
    near(cell(0,'E',6),0,'Missing after all quotes')
    const errors=Object.values(f.getAllSheetsValues()).flat(2).filter(v=>v&&typeof v==='object'&&v.type)
    assert.deepEqual(errors,[])
    const buy=sku=>rows[entries.findIndex(p=>p.sku===sku)].buy
    if(id==='02'&&variant===1){
      assert.equal(buy('2500'),1)
      assert.equal(buy('6006'),4)
    }
    records.push({variant,positions,balance,...(id==='02'?{flex:buy('2500'),lights:buy('6006'),livestock:buy('36722')}:
      {straight:rows[0].buy,longArmKit:rows[13].buy,rampKit:rows[25].buy})})
  }
  report.recalculation.errors=[]
  console.log(lang,'Passed',records.length,'independent recalculations',records.map(x=>x.balance))
  reports.push(report)
  f.destroy()
}
await writeFile(root+'checks.json',JSON.stringify(reports,null,2)+'\n')
