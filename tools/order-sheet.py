"""Build two macro-free copies of the opening purchase workbook."""
import base64
from collections import defaultdict
from io import BytesIO
import json
import sys
from pathlib import Path
from datetime import datetime
import xlsxwriter
from xlsxwriter.utility import xl_col_to_name as col
from PIL import Image

out = Path(sys.argv[1] if len(sys.argv)>1 else '.work/order')
data = json.loads((out / 'origin.json').read_text(encoding='utf-8'))
entries, sites = data['entries'], data['sites']
room=data.get('id','01')
alpine=room=='02'
width,depth=data.get('width',5000),data.get('depth',2500)
packs=sum(p['packs'] for p in entries)
to_buy=sum(p['packs']>0 for p in entries)
photos = json.loads((Path('src/rooms') / room / 'parts.generated.json').read_text(encoding='utf-8'))
first = 7
last = first + len(entries) - 1
ranks = {layer: i for i,layer in enumerate(['deck','bench','shared','rolling'])}
def site_order(s):
    loc = s['grid']
    return (ranks[s['layer']],loc[::-1],s['product'],s['key'])
sites.sort(key=site_order)
groups = defaultdict(list)
for n,s in enumerate(sites,first):
    groups[(s['layer'],s['grid'])].append((n,s['product']))
starts,seq={},[]
for i,p in enumerate(entries):
    if p['details']:
        starts[i]=first+len(seq)
        seq.extend((i,j) for j in range(len(p['details'])))
assert len(seq)==sum(len(p.get('components', [])) for p in entries)
for p in entries:
    if p['details']:
        assert p['pack']==sum(c['pack'] for c in p['components']), p['sku']

ink='#153D35'
forest='#1F574E'
paper='#FFFDF7'
sand='#F1EFE2'
gold='#EFC580'
rust='#98441B'
blue='#0B5278'
sky='#DDF1FE'
shade='#E3EDE1'
muted='#44645B'
def make(l):
    def tr(zh,en):return (zh,en)[l]
    name='estimate-'+tr('zh-TW','en')+'.xlsx'
    book=xlsxwriter.Workbook(str(out/name),{'strings_to_urls':False,'strings_to_formulas':False})
    railway=tr('鷹谷・鐘堡山線','Falkental') if alpine else tr('水瀨川站','Minasegawa')
    book.set_properties({'title':railway+tr(' · 備料與詢價',' · Shop planner'),
                         'author':'N '+room,'created':datetime(2026,12,24 if alpine else 21)})
    book.set_calc_mode('auto')
    names=tr(['使用說明','備料','散件','地圖','位置','來源'],['Guide','Order','Loose','Map','Sites','Sources'])
    guide,order,loose,grid,places,refs=[book.add_worksheet(n) for n in names]
    start,shopping,pieces,atlas,where,sources=(f"'{name}'" for name in names)
    def fmt(bg=paper,fg=ink,size=10,bold=False,align='left',wrap=True,**props):
        return book.add_format({'font_name':tr('Microsoft JhengHei','Calibri'),'font_size':size,
            'bg_color':bg,'font_color':fg,'bold':bold,'align':align,'valign':'vcenter','text_wrap':wrap,**props})
    title=fmt(ink,paper,17,True,indent=1)
    band=fmt(forest,paper,10,True,'center')
    strip=fmt(sand,muted,10,indent=1)
    caption=fmt(ink,gold,10,True,'center')
    jump=fmt('#EAF2EF','#09554F',10,True,'center',underline=1,border=1,border_color='#B6CABC')
    tab=fmt(gold,ink,11,True,'center',underline=1,border=1,border_color=paper)
    link=fmt(paper,'#0B5B72',10,True,'center',underline=1)
    inputfmt=fmt(sky,blue,11,True,'center',False,locked=False,num_format='0')
    decimal=fmt(sky,blue,10,True,'center',False,locked=False,num_format='0.000')
    money=fmt(sky,blue,10,True,'right',False,locked=False,num_format='#,##0.00',indent=1)
    inputtext=fmt(sky,blue,10,False,'left',True,locked=False,indent=1,num_format='@')
    currency=fmt(sky,blue,13,True,'center',False,locked=False,num_format='@')
    due=fmt(shade,ink,12,True,'center',False,num_format='0')
    subtotal=fmt(shade,ink,10,True,'right',False,num_format='#,##0.00',indent=1)
    plain=fmt('#F5F6EF',muted,10,False,'center')
    alert=fmt('#FFF2D9',rust,10,True,'center')
    strong=fmt(shade,ink,12,True,'center')
    small=fmt(sand,ink,10,True,'center')
    dot=fmt('#D4DDCF',muted,10,False,'center',border=1,border_color=paper)
    rowfmt=[]
    for bg in (paper,'#F1F4EA'):
        rowfmt.append(dict(text=fmt(bg),c=fmt(bg,ink,10,False,'center'),b=fmt(bg,ink,10,True),
          n=fmt(bg,ink,10,False,'right',False,num_format='0.000000',indent=1),
          count=fmt(bg,ink,10,False,'center',False,num_format='0'),
          coord=fmt(bg,ink,10,False,'right',False,num_format='0.0',indent=1),
          link=fmt(bg,'#09554F',10,True,'center',underline=1),
          long=fmt(bg,ink,10,False,'left',True,indent=1)))
    def common(ws,widths,heading,description,columns=None,freeze=0,wide=False):
        ws.hide_gridlines(2)
        ws.set_tab_color(ink if ws in (guide,order,grid) else '#AB7438')
        ws.set_landscape()
        ws.set_paper(8 if wide else 9)
        ws.set_margins(.31,.31,.41,.44)
        ws.set_footer('&LN  '+room+'     /     '+railway.upper()+'&C&A&R&P  /  &N')
        ws.fit_to_pages(1,0)
        ws.center_horizontally()
        ws.set_zoom(90)
        for i,width in enumerate(widths):ws.set_column(i,i,width)
        end=len(widths)-1
        ws.set_row(0,38)
        ws.merge_range(0,0,0,end,'N    '+room+'     /     '+heading,title)
        ws.set_row(1,31)
        ws.merge_range(1,0,1,end,description,strip)
        if columns:
            ws.set_row(5,33)
            for j,c in enumerate(columns):
                ws.write(5,j,c,caption)
            ws.freeze_panes(6,freeze)
            ws.repeat_rows(0,5)
    def internal(ws,cell,target,label,style=jump):
        ws.write_url(cell,'internal:'+target,style,label)
    def navigation(ws):
        ws.set_row(2,25)
        for i,n in enumerate(names):
            if ws.name==n:ws.write(2,i,n,band)
            else:internal(ws,col(i)+'3',f"'{n}'!A1",n)
    def bar(ws,ref,label,style=strip,height=27):
        ws.set_row(int(ref[1:ref.index(':')])-1,height)
        ws.merge_range(ref,label,style)
    def value(ws,rng,num,formula,result):
        fmtv=fmt(paper,ink,21,True,'center',False,num_format=num)
        ws.merge_range(rng,'',fmtv)
        ws.write_formula(rng.split(':')[0],formula,fmtv,result)
    def guard(ws):
        ws.protect('',{'autofilter':True,'select_locked_cells':True,'select_unlocked_cells':True})
    def whole(ws,rng):
        ws.data_validation(rng,{'validate':'integer','criteria':'between','minimum':0,'maximum':99999,
            'error_title':tr('請核對庫存','Check stock'),'error_message':tr('完整數量為 0 到 99999。','Enter 0 to 99999 whole units.')})
    def amount(ws,cell):
        ws.data_validation(cell,{'validate':'decimal','criteria':'between','minimum':0,'maximum':99999})
    def product(p):return p['code'] or p['title'][l]
    def write_choice(ws,r,i,letter='A'):
        internal(ws,letter+str(r),f'{shopping}!B{first+i}',product(entries[i]),rowfmt[r%2]['link'])

    # Each visible result has a cached answer for offline viewers without calculation.
    common(guide,[16,16,16,16,16,16,16,16],
        tr('備料與詢價     '+railway,railway.upper()+'     /     Shop planner'),
        tr('鷹谷開場配置　　3 048 × 1 524 mm　　N 規 1∶150　　冰河快車、黃電車、海蒂號、Allegra',
           'Room 02    •    3 048 × 1 524 mm    •    1∶150    •    Glacier Express, BB 30, Heidi and Allegra') if alpine else
        tr('第 01 間模型室　　開場配置　　5 × 2.5 公尺　　N 規 1∶150　　383 系信濃號與 313 系',
           'Room 01    •    Opening layout    •    5 × 2.5 m    •    N scale 1∶150    •    383 Shinano and 313 local'))
    navigation(guide)
    guide.merge_range('G3:H3',tr('淺藍底可填寫','Edit blue cells'),fmt(sky,blue,10,True,'center'))
    guide.set_row(3,7)
    for rng,label in [('A5:B5',tr('待購品項','Products to buy')),('C5:D5',tr('待購包數','Packs to buy')),
                      ('E5:F5',tr('待補報價資料','Quotes missing')),('G5:H5',tr('單一幣別 · 自填','One currency · enter code'))]:
        guide.merge_range(rng,label,band)
    guide.set_row(4,26)
    guide.set_row(5,38)
    orders=f'{shopping}!I{first}:I{last}'
    charges=f'{shopping}!L{first}:L{last}'
    value(guide,'A6:B6','0',f'=COUNTIF({orders},">0")',to_buy)
    value(guide,'C6:D6','0',f'=SUM({orders})',packs)
    value(guide,'E6:F6','0',f'=A6-COUNT({charges})',to_buy)
    guide.merge_range('G6:H6','',currency)
    guide.data_validation('G6',{'validate':'length','criteria':'between','minimum':3,'maximum':3,
       'input_message':tr('請輸入三碼幣別，如 TWD、JPY。','Use a three-letter code such as TWD or JPY.')})
    guide.set_row(7,25)
    guide.merge_range('A8:D8',tr('已填報價小計　·　不含運費與稅金','Quoted subtotal   •   before delivery and tax'),band)
    guide.merge_range('E8:H8',tr('清單狀態','Quote coverage'),band)
    guide.set_row(8,38)
    value(guide,'A9:D9','#,##0.00',f'=IF(COUNT({charges})=0,"—",ROUND(SUM({charges}),2))','—')
    guide.merge_range('E9:H9','',strong)
    ok=tr('資料齊備，仍需核對供貨','Complete · check supply')
    part=tr('尚有品項待填，僅顯示已報價小計','Partial · quoted lines only')
    done=tr('庫存足夠','Covered by stock')
    guide.write_formula('E9',f'=IF(A6=0,"{done}",IF(E6>0,"{part}","{ok}"))',strong,part)
    bar(guide,'A11:H11',tr('先填庫存，再向店家詢價','Count your stock, then request a quote'),caption)
    tips=[
      (shopping+'!G7',tr('01    整包','01    Full packs'),tr('在「備料」G 欄輸入未拆封包數。H 欄只填已拆封且可用的散件，不要重複登記。灰色欄位免填。',
        'Enter unopened packs in column G of Order. Use H only for usable loose pieces outside those packs. Leave grey cells alone.')),
      (pieces+'!G7',tr('02    組合包','02    Mixed packs'),tr('H 欄若有底線，點進「散件」按款填入。例如月台坡道分左端與右端，包數由缺最多的那款決定。',
        'A link in H opens Loose. Enter counts by component. Left and right ramps are separate. The largest component requirement sets the order.')),
      (shopping+'!K7',tr('03    詢價','03    Quotes'),tr('先在本頁 G6 填三碼幣別。備料 K 欄填每包報價，M 欄填店名和日期。只加總幣別、單價及來源都填好的待購項目。',
        'Enter a currency code in G6 here. On Order, enter price per pack in K, shop and date in M. The subtotal covers lines with all three entries.')),
      (atlas+'!A1',tr('04    找位置','04    Locations'),tr('點地圖格子，按位置編號回 App 查模型。長件依參考點歸區。用量 0 表示該處已併入其他位置計算。',
        'Click a grid square. Search a location ID in the app to inspect it. Long parts use their anchor. Zero use means the charge is assigned elsewhere.')),
      (sources+'!A1',tr('05    查規格','05    Sources'),tr('點品號開啟規格與通路。價格由你填寫，供貨依查核日記錄。購買前請向通路確認數量和交期。',
        'Use the code links to check packs and sellers. Add your own quotes. Supply was checked on the date shown. Confirm quantity and lead time.'))]
    if alpine:
        tips[1]=(pieces+'!G7',tr('02    組合包','02    Mixed packs'),tr(
            'H 欄有底線時，到「散件」分款填寫。牛群分成牛、小牛，針葉樹按顏色和大小計算，採購包數以缺最多的款式為準。',
            'Follow the link in H to enter calves and cows separately. Split conifers by colour and size. Buy enough packs for the largest shortfall.'))
        tips[4]=(sources+'!A1',tr('05    查規格','05    Sources'),tr(
            '點品號開啟規格和通路。列品與現貨有別，請先確認數量和交期。自製件免填單價，材料另列。換車請從 App 重新匯出清單。',
            'Codes open sources. Confirm availability and lead time. Handmade items use separate material lines. Export again in the app after a swap.'))
    for i,(target,label,helptext) in enumerate(tips,12):
        guide.set_row(i-1,38)
        guide.merge_range(f'A{i}:B{i}','',jump)
        internal(guide,f'A{i}',target,label)
        guide.merge_range(f'C{i}:H{i}',helptext,rowfmt[i%2]['long'])
    bar(guide,'A18:H18',tr('Atlas 2500　　淨長 26.933 m，另留彎軌外側與鋸縫，預切共 27.238 m。第 37 支共切兩段。只填未裁的 749.3 mm 原軌。',
        'Atlas 2500   /   26.933 m net, 27.238 m with curves and saw loss. Stick 37 supplies two cuts. Enter whole 749.3 mm lengths only.') if alpine else
        tr('核對範例　　KATO 20-000 需 94 段，每包 4 段。若有 1 整包和 2 段散件，還要買 22 包，無餘料。',
        'Check   /   KATO 20-000 needs 94 straights. With one four-pack and two loose straights, buy 22 packs with none left.'),small,31)
    bar(guide,'A19:H19',tr('全冊使用同一幣別，不換算匯率。用量可能含估算，實物仍需核對尺寸、配線和相容性。請勿將此表當作整桌施工認證。',
        'Keep one currency per copy. No exchange calculation. Quantities include estimates. Verify sizes, wiring and fit before building.'),alert,32)
    bar(guide,'A20:H20',tr('這是開場配置的獨立工作表，與 App 庫存分開。換車後請改用 App 匯出的新清單。列印時只印需要的工作表。',
        'Independent opening workbook. It does not sync with the app. After changing trains export a fresh list in the app. Print selected sheets only.'),strip,33)
    guide.print_area('A1:H20')
    guide.fit_to_pages(1,1)
    guard(guide)
    guide.activate()

    common(order,[14,17,24,16,8,14,10,12,10,22,18,23,24,15],tr('開場配置  /  備料與報價','ORDER     /     Opening layout'),
        tr('淺藍底可填。品號連到來源，H 欄的底線數字連到散件表。每包報價和店家日期請一併填寫。',
           'Edit blue cells. Product codes open Sources. Linked numbers in H open Loose. Add the price per pack and the shop with its date.'),
        tr(['圖例','品號或條碼','品名','用量','單位','每包','家中整包','散件','待購包數','購齊後餘量','每包報價','報價小計','店家與報價日','狀態'],
           ['Image','Code or JAN','Product','Use','Unit','In pack','Stock packs','Loose','To buy','Spare','Price / pack','Subtotal','Shop and date','Status']),3,True)
    navigation(order)
    bar(order,'G3:N3',tr('只計開場列車，供貨與實物規格請見來源。','Opening trains only. See Sources for supply and specifications.'),strip,25)
    bar(order,'A4:C4',tr('待購數量  /  全表合計','Whole order   /   packs to buy'),band)
    order.write_formula('D4',f'={start}!C6',strong,packs)
    bar(order,'E4:H4',tr('幣別　·　點使用說明至 G6 填寫','Currency   /   enter in Guide G6'),small)
    order.write_formula('I4',f'=IF({start}!G6="","—",{start}!G6)',strong,'—')
    bar(order,'J4:K4',tr('已報價小計','Quotes only'),band)
    order.write_formula('L4',f'={start}!A9',subtotal,'—')
    bar(order,'M4:N4',tr('不含運費、稅金','Before delivery and tax'),small)
    order.set_row(4,5)
    order.autofilter(5,0,last-1,13)
    blank=fmt('#E5E4DB',muted,10,False,'center')
    mix=fmt('#F5E8BD','#714117',11,True,'center',False,underline=1,num_format='0')
    statusPaid=tr('已報價','Quoted')
    missing=tr('未報價','Missing')
    enough=tr('已備妥','Covered')
    quoteBad=tr('缺資料','Incomplete')
    for i,p in enumerate(entries):
        r=first+i
        f=rowfmt[r%2]
        order.set_row(r-1,47)
        order.write_blank(f'A{r}',None,f['c'])
        # Embed the app's own thumbnails. Excel image parts use PNG or JPEG.
        datauri=photos[p['sku']].split(',')[1]
        with Image.open(BytesIO(base64.b64decode(datauri))) as picture:
            image=BytesIO()
            picture.convert('RGB').save(image,format='JPEG',quality=90,subsampling=0)
            image.seek(0)
            scale=min(87/picture.width,54/picture.height)
        order.insert_image(f'A{r}',p['sku']+'.jpg',{'image_data':image,'x_scale':scale,'y_scale':scale,
            'x_offset':5,'y_offset':4,'object_position':4,'description':p['title'][l]})
        internal(order,'B'+str(r),f'{sources}!B{r}',p['code'] or tr('查來源','Source'),f['link'])
        order.write(f'C{r}',p['title'][l],f['b'])
        order.write_number(f'D{r}',p['used'],f['count' if p['used']%1==0 else 'n'])
        order.write(f'E{r}',p['measure'][l],f['c'])
        if not p['pack']:
            for k in 'FGHIJKLM':order.write_blank(k+str(r),None,blank)
            order.write(f'N{r}',tr('自製','Handmade') if p.get('availability')=='handmade' else tr('自備房間','Existing'),plain)
            continue
        order.write_number(f'F{r}',p['pack'],f['count' if p['pack']%1==0 else 'n'])
        order.write_blank(f'G{r}',None,inputfmt)
        whole(order,f'G{r}')
        demand=f'D{r}'
        if p.get('allowance'):
            extra=p['allowance']
            demand=f'(D{r}+{extra:.12f})'
            order.write_comment(f'D{r}',tr(
                f'淨長另加 {extra:.6f} m 彎軌外側與裁切餘量，再計算應購支數和餘料。詳見裁切表。',
                f'Count an extra {extra:.6f} m for curves and cutting in both pack and spare calculations. See the cutting list.'))
        if i in starts:
            a=starts[i]
            b=a+len(p['details'])-1
            # A retained internal hyperlink with a separate numeric formula.
            internal(order,'H'+str(r),f'{pieces}!G{a}',tr('分款','Types'),mix)
            order.write_formula(f'H{r}',f'=SUM({pieces}!G{a}:G{b})',mix,0)
            calc=f'=MAX({pieces}!H{a}:H{b})'
        else:
            if p.get('loose'):
                dec=p['unit'] in ('g','ml')
                order.write_blank(f'H{r}',None,decimal if dec else inputfmt)
                (amount if dec else whole)(order,f'H{r}')
            else:order.write_blank(f'H{r}',None,blank)
            calc=f'=MAX(0,ROUNDUP(({demand}-G{r}*F{r}-H{r})/F{r}-0.0000000001,0))'
        order.write_formula(f'I{r}',calc,due,p['packs'])
        order.write_formula(f'J{r}',f'=MAX(0,ROUND((I{r}+G{r})*F{r}+H{r}-{demand},8))',f['count' if p['unit'] not in ('g','ml','m','m²','m³') else 'n'],p['spare'])
        order.write_blank(f'K{r}',None,money)
        order.data_validation(f'K{r}',{'validate':'decimal','criteria':'>=','value':0})
        order.write_blank(f'M{r}',None,inputtext)
        order.data_validation(f'M{r}',{'validate':'length','criteria':'<=','value':44})
        price=f'=IF(AND(I{r}>0,ISNUMBER(K{r}),K{r}>=0,LEN(TRIM(M{r}))>0,LEN(TRIM({start}!$G$6))=3),ROUND(I{r}*K{r},2),"")'
        order.write_formula(f'L{r}',price,subtotal,'')
        state=f'=IF(I{r}=0,"{enough}",IF(ISNUMBER(L{r}),"{statusPaid}",IF(ISNUMBER(K{r}),"{quoteBad}","{missing}")))'
        order.write_formula(f'N{r}',state,plain,missing)
    order.conditional_format(f'N{first}:N{last}',{'type':'text','criteria':'containing','value':quoteBad,
        'format':book.add_format({'bg_color':'#FFE2C4','font_color':rust})})
    order.print_area(f'A1:N{last}')
    guard(order)

    common(loose,[19,24,18,13,14,13,15,14,14,15],tr('組合包的散件','LOOSE    /    Mixed packs'),
        tr('只填 G 欄的散件。先抵整包，再按款式扣除散件。採購取各款所需包數的最大值，每一款的餘料都依同一包數計算。',
           'Enter loose pieces in G only. The pack count covers the largest shortfall. Every component uses that count to calculate spares.'),
        tr(['品號','品名','款式','用量','每包該款','家中整包','可用散件','該款缺幾包','整組待購包數','備齊後餘料'],
           ['Code','Product','Type','Use','In pack','Stock packs','Loose pieces','Packs short','Packs to buy','Spare']),3)
    navigation(loose)
    bar(loose,'A4:J4',tr('請先確認底座、貼紙及共用小件也齊全。整包已在備料表登記，請勿拆算兩次。',
       'Check shared bases, decals and fittings. Do not count items already included in unopened packs on Order.'),strip)
    loose.set_row(4,5)
    loose.autofilter(5,0,first+len(seq)-2,9)
    for ix,(i,j) in enumerate(seq,first):
        p=entries[i]
        r=first+i
        d=p['details'][j]
        component=p['components'][j]
        f=rowfmt[i%2]
        loose.set_row(ix-1,38)
        write_choice(loose,ix,i)
        loose.write(f'B{ix}',p['title'][l],f['text'])
        loose.write(f'C{ix}',d['name'][l],f['b'])
        loose.write_number(f'D{ix}',d['used'],f['count'])
        loose.write_number(f'E{ix}',component['pack'],f['count'])
        loose.write_formula(f'F{ix}',f'={shopping}!G{r}+0',f['count'],0)
        loose.write_blank(f'G{ix}',None,inputfmt)
        whole(loose,'G'+str(ix))
        raw=max(0,-(-d['used']//component['pack']))
        loose.write_formula(f'H{ix}',f'=MAX(0,ROUNDUP((D{ix}-F{ix}*E{ix}-G{ix})/E{ix}-0.0000000001,0))',f['count'],raw)
        loose.write_formula(f'I{ix}',f'={shopping}!I{r}',due,p['packs'])
        loose.write_formula(f'J{ix}',f'=MAX(0,(I{ix}+F{ix})*E{ix}+G{ix}-D{ix})',f['count'],d['spare'])
    loose.print_area(f'A1:J{first+len(seq)-1}')
    guard(loose)

    layer_names=tr({'deck':'桌面','bench':'桌下','shared':'整區計量','rolling':'隨車'},
        {'deck':'Tabletop','bench':'Under table','shared':'Layout-wide','rolling':'On board'})
    cols,rows=(8,4) if alpine else (10,5)
    highlight=('A2','E1','F1','E4') if alpine else ('F4','A3','F5')
    common(grid,[16 if alpine else 13]*cols,
        tr('模型桌分區　/　每格 381 mm','MAP    /    381 mm squares') if alpine else tr('模型桌分區　/　50 公分一格','MAP    /    50 cm squares'),
        tr('面向車站，從左後角數起。格內數字是不同品項數，點格號跳至該格第一筆。灰底空格沒有安裝參考點。',
           'Count from the far left corner, facing the station. Counts show distinct products. Click a cell for the first item. Grey cells have no anchors.'))
    navigation(grid)
    for layer,base in [('deck',5),('bench',12)]:
        bar(grid,f'A{base}:{col(cols-1)}{base}',layer_names[layer],band,21)
        for y in range(rows):
            r=base+1+y
            grid.set_row(r-1,30)
            for x in range(cols):
                key=col(x)+str(y+1)
                subset=groups[(layer,key)]
                n=len(set(i for _,i in subset))
                cell=col(x)+str(r)
                if subset:
                    internal(grid,cell,f'{where}!A{subset[0][0]}',key+'    '+str(n),tab if key in highlight else jump)
                else:grid.write(cell,key+'    ·',dot)
    for rng,key in [(f'A19:{col(cols//2-1)}19','shared'),(f'{col(cols//2)}19:{col(cols-1)}19','rolling')]:
        grid.merge_range(rng,'',jump)
        items=groups[key,'']
        internal(grid,rng.split(':')[0],f'{where}!A{items[0][0]}',layer_names[key]+'    /    '+str(len(set(i for _,i in items))))
    grid.set_row(18,28)
    bar(grid,'A20:'+col(cols-1)+'20',tr('橙色範例　　A2 木料棚　　E1 岩廊窗　　F1 眺望台站　　E4 塔爾溪木棧橋',
          'Try the gold squares    /    A2 lumber yard    •    E1 arches    •    F1 Belvedere    •    E4 trestles') if alpine else
          tr('橙色範例　　A3 朱橋　　F4 站前街屋　　F5 車站與桌下調速器',
          'Try the gold squares     /     A3 truss     •     F4 shops     •     F5 station and controls'),strip,25)
    bar(grid,'A21:'+col(cols-1)+'21',tr('同一品號可能跨區，請依備料表決定購買包數。若已篩選位置表，請先清除篩選再跳轉。',
          'Products can span squares. Use Order for pack totals. Clear filters in Sites before following a link.'),alert,26)
    grid.fit_to_pages(1,1)
    grid.print_area('A1:'+col(cols-1)+'21')
    guard(grid)

    common(places,[16,10,23,22,19,25,17,17,9,15,15,13,11],tr(f'位置清冊　/　{len(sites):,} 筆用料',f'SITES    /    {len(sites):,} allocations'),
        tr('可依圖層、格號、品號或位置編號篩選。起點為左後角。位置是安裝參考點，車上位置是開場瞬間值。',
           'Filter by layer, grid, code or location ID. Anchors are measured from the far left. Rolling positions show the opening instant.'),
        tr(['圖層','格號','位置編號','區域','品號或條碼','名稱','款式','本處用量','單位','距左緣 mm','距後緣 mm','標高 mm','角度 °'],
           ['Layer','Grid','Location ID','Area','Code or JAN','Product','Type','Local use','Unit','From left mm','From back mm','Y mm','Angle °']),3,True)
    navigation(places)
    bar(places,'A4:M4',tr('同一位置可使用多種材料。點品號回備料表。用量 0 的位置已計入其他處，切割、開孔前須依實物複量。',
        'A location may use several products. Codes link to Order. A zero is charged elsewhere. Measure the actual model before cutting or drilling.'),strip)
    places.set_row(4,5)
    places.autofilter(5,0,first+len(sites)-2,12)
    for r,s in enumerate(sites,first):
        p=entries[s['product']]
        f=rowfmt[r%2]
        x,y,z=s['pos']
        places.set_row(r-1,30)
        places.write(f'A{r}',layer_names[s['layer']],f['c'])
        places.write(f'B{r}',s['grid'] or '—',f['c'])
        places.write(f'C{r}',s['key'],f['text'])
        places.write(f'D{r}',s['place'][l],f['text'])
        write_choice(places,r,s['product'],'E')
        places.write(f'F{r}',p['title'][l],f['text'])
        places.write(f'G{r}',s.get('variant',['',''])[l],f['text'])
        places.write_number(f'H{r}',s['qty'],f['count' if s['qty']%1==0 else 'n'])
        places.write(f'I{r}',p['measure'][l],f['c'])
        for j,v in enumerate([x+width/2,z+depth/2,y,s['yaw']],9):
            places.write_number(col(j)+str(r),v,f['coord'])
    places.print_area(f'A1:M{first+len(sites)-1}')
    guard(places)

    common(refs,[16,18,23,20,29,31,32,12,15,22,16,15,45],tr('商品與查核來源','SOURCES    /    Product notes'),
        tr('點品號回備料表，規格與通路連結需連網。示意圖來自本模型室。估算或需改造的項目請先試做。',
           'Codes link to Order. Specification and shop links require internet. Pictures show this model room. Test estimates and conversions first.'),
        tr(['分類','品號或條碼','品名','品牌','原廠原名','規格','每包內容','地區','查核日','供貨','規格來源','通路','施工與估量備註'],
           ['Category','Code or JAN','Product','Maker','Original name','Specification','Pack contents','Region','Checked','Availability','Specification','Shop','Fitting and estimate notes']),3,True)
    navigation(refs)
    bar(refs,'A4:M4',tr('有列品紀錄不代表現貨，請向店家核對。基座與房間沒有虛構的商品編碼。',
        'A listing does not guarantee stock. Confirm with the seller. The base and room have no commercial code.'),strip)
    refs.set_row(4,5)
    refs.autofilter(5,0,last-1,12)
    for i,p in enumerate(entries):
        f=rowfmt[i%2]
        r=first+i
        refs.set_row(r-1,116)
        for k,v in zip('ACDEFGHIJ',[p['category'][l],p['title'][l],p['maker'],p['ja'],p['size'],p['contents'][l],p['market'][l],p['checked'],p['supply'][l]]):
            refs.write(k+str(r),v,f['text'])
        write_choice(refs,r,i,'B')
        if p['source']:refs.write_url(f'K{r}',p['source'],link,tr('查規格','Specs'))
        if p['outlet']:refs.write_url(f'L{r}',p['outlet'],link,tr('查通路','Seller'))
        flag=tr('估量或待驗　','Estimate or pending fit. ') if p.get('estimated') else ''
        refs.write(f'M{r}',flag+p['note'][l],f['long'])
    refs.print_area(f'A1:M{last}')
    guard(refs)
    book.close()
    print(name, (out/name).stat().st_size, 'bytes')

for lang in [0,1]:make(lang)
