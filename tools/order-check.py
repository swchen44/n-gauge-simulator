"""Read the published XLSX structures, including formula cache and link targets."""
import json
import csv
import sys
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree
from openpyxl import load_workbook
from openpyxl.utils.cell import coordinate_to_tuple

root=Path(sys.argv[1] if len(sys.argv)>1 else '.work/order')
record=json.loads((root/'origin.json').read_text(encoding='utf-8'))
items=record['entries']
alpine=record.get('id')=='02'
with open('docs/falkental/placements.csv' if alpine else 'docs/placements.csv',encoding='utf-8-sig',newline='') as source:
    ledger={(r[0],r[17]):r for r in list(csv.reader(source))[1:]}
assert len(ledger)==len(record['sites'])==sum(x['places'] for x in items)
for lang in ['zh-TW','en']:
    file=root/('estimate-'+lang+'.xlsx')
    formulas=load_workbook(file,read_only=True)
    results=load_workbook(file,read_only=True,data_only=True)
    assert len(results.sheetnames)==6
    report={'language':lang,'products':len(items),'links':0,'external':0,'photos':0,'formulas':0,'sites':0}
    with ZipFile(file) as zipfile:
        assert zipfile.testzip() is None
        assert not any('vba' in n.lower() for n in zipfile.namelist())
        report['photos']=sum(1 for n in zipfile.namelist() if n.startswith('xl/media/'))
        assert report['photos']==len(items),report['photos']
        for i in range(1,7):
            doc=ElementTree.fromstring(zipfile.read('xl/worksheets/sheet%d.xml'%i))
            assert doc.find('{*}sheetProtection') is not None
            for link in doc.findall('.//{*}hyperlink'):
                report['links']+=1
                if 'location' not in link.attrib or '!' not in link.attrib['location']:
                    assert i==6
                    report['external']+=1
                    continue
                tab,address=link.attrib['location'].split('!')
                sheet=results[tab.strip("'")]
                r,c=coordinate_to_tuple(address)
                assert r<=sheet.max_row and c<=sheet.max_column,(tab,r,c)
        assert report['external']==sum(bool(p[k]) for k in ('source','outlet') for p in items)
    matrix={}
    for sheet in formulas.worksheets[:3]:
        matrix[sheet.title]=list(sheet.values)
        report['formulas']+=sum(1 for row in matrix[sheet.title] for d in row if isinstance(d,str) and d.startswith('='))
    assert report['formulas']==8+4*sum(p['pack']>0 for p in items)+sum(1+4*len(p['details']) for p in items if p['details']),report['formulas']
    order=list(results.worksheets[1].values)[6:]
    for p,line in zip(items,order,strict=True):
        assert p['packs']==(line[8] or 0)
        assert line[10] is None and not line[11] and line[12] is None
        assert (line[6] or 0)==0 and (line[7] or 0)==0
        assert abs((line[9] or 0)-p['spare'])<.000001
        if p['code']:assert line[1]==p['code']
    assert results.worksheets[0]['C6'].value==record.get('packs',562)
    assert results.worksheets[0]['E6'].value==sum(p['packs']>0 for p in items)
    assert results.worksheets[0]['A9'].value=='—'
    idx=int(lang=='en')
    codes={(p['code'] or p['title'][idx]):p['sku'] for p in items}
    assert len(codes)==len(items)
    seen=set()
    for row in results.worksheets[4].iter_rows(min_row=7,values_only=True):
        assert row[2] and row[4] and row[5] and row[7]>=0
        key=(row[2],codes[row[4]])
        assert key not in seen
        ref=ledger[key]
        seen.add(key)
        assert abs(float(ref[3])-row[7])<.000001
        for a,b in zip([row[9]-record.get('width',5000)/2,row[11],row[10]-record.get('depth',2500)/2],ref[6:9]):
            assert abs(a-float(b))<.001
        if alpine:assert (row[1] or '—')==(ref[19] or '—')
        report['sites']+=1
    assert seen==ledger.keys()
    report['ledgerMatches']=len(seen)
    formulas.close()
    results.close()
    (root/(lang+'.json')).write_text(json.dumps({'report':report,'sheets':matrix},ensure_ascii=False),encoding='utf-8')
    print(report)
