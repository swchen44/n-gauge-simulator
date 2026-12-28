// Small kits are photographed separately. Use a scene photograph when
// a thin rail, a ground treatment or a tunnel liner needs scale context.
export function partFrame(sku,{picture,pictures,home,red,shay,blue,timber}){
  if(sku.startsWith('stop-'))return pictures.stops[sku.slice(5)]
  const pose=(index=0,angle=.46,tilt=.37)=>({index,angle,tilt})
  if(sku.startsWith('afr-wood'))return picture(pose(0,sku.endsWith('cab')?.85:-.53,.27),'chiayi',timber)
  if(sku.startsWith('afr-blue'))return picture(pose(0,sku.endsWith('cab')?.84:-.51,.26),'chiayi',blue)
  if(sku==='afr-teak')return picture(pose(0,.61,.38),'chiayi',shay)
  if(sku==='afr-shay')return pictures.album[305]
  if(sku==='afr-dl')return pictures.album[302]
  if(sku==='lookout')return pictures.journeys.sunrise
  if(sku==='lunch')return pictures.journeys.fenqihu
  if(sku==='afr-bore')return picture('cab',3432)
  if(sku==='relic')return picture(home([1191,565,-431],[1254,542,-521],26,.134),'shenmu')
  if(sku==='steps')return picture(home([1484,680,-843],[1516,691,-871],52,.083),'zhushan',red,343)
  if(sku==='giant')return picture(home([1611,568,-544],[1618,639,-579],67,.098),'shenmu')
  if(sku==='T1345')return picture(home([-713,67,954],[-626,6,838],22,.173))
  if(sku==='water')return picture(home([172,10,964],[133,-44,850],27,.22))
  if(sku==='rock')return picture(home([879,466,56],[879,355,-182],27,.32))
  if(sku==='2539')return picture(home([-1167,25,838],[-1152.7,9,815],24,.051))
  if(sku==='2535')return picture(pose(0,.53,.49))
  if(sku==='2500')return picture(home([-1274,39,862],[-1397,9,815],23,.18))
  if(sku==='250-01-25')return picture(home([822,-389,844],[856,-301,766],30,.122))
  if(sku==='low-fence')return picture(home([-1404,18,895],[-1448,6,849],25,.07))
  if(sku==='road')return picture('gate',976)
  if(sku==='fields')return picture(home([-803,86,1074],[-665,7,920],31,.36))
  if(sku==='foliage')return picture(home([-1769,16,856],[-1779,6,841],31,.04))
  if(sku==='timber')return picture(home([-2362,-262,1448],[-1665,-298,836],48,.82))
  if(sku==='chiayi-hall')return picture(pose(0,-.21,.17))
  const poses={shell:'all',ground:'town',foam:'service',tea:'tea',boardwalk:'giants',
    '24-207':pose(5,-.38,.28),'afr-canyon':pose(0,-.12,.41),'afr-ridge':pose(0,.36,.31),
    'afr-red-cab':pose(0,.86,.32),'afr-red':pose(0,.59,.36),'afr-mouth':pose(0,-1.29,.24),
    'tree-sugi':pose(8,.13,.26),'tree-red':pose(32,-.17,.16),'tree-bamboo':pose(6,.34,.19),
    'tree-palm':pose(4,.34,.19),sawmill:pose(0,.42,.29),utility:pose(0,-.27,.21)}
  return picture(poses[sku]??{},'chiayi')
}
