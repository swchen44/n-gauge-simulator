import type {CallingPoint} from '../../core/types.ts'
// Prototype heights are interpretive labels. The model uses its own smooth
// vertical profile. A zero dwell is a landmark, not a published train stop.
// See docs/ALISHAN.md for station references and modelling assumptions.
export function stationsFor(at:(name:string,t:number)=>number,folds:number[]):CallingPoint[]{
  const list:CallingPoint[]=[]
  function add(id:string,zh:string,en:string,km:number,altitude:number,s:number,dwell:number,a:string,b:string){
    const platformSide=['jiaoliping','shuisheliao','fenqihu','duolin','second','alishan'].includes(id)?1:-1
    list.push({id,platformSide,title:[zh,en],km,altitude,s,dwell,story:[a,b],fold:folds.includes(s),length:dwell?392:132})
  }
  add('chiayi','嘉義','Chiayi',0,30,275,6,
    '在一月台北端找那條窄窄的軌道。上山的第一扇前窗屬於控制客車，柴油機車從後面推。',
    'Find the narrow rails at the north end of platform one. The first view uphill belongs to the driving coach. A diesel pushes from the rear.')
  add('beimen','北門','Beimen',1.6,31,758,4,
    '製材廠和車庫守在林鐵老起點旁。木材曾從這裡流進嘉義的鋸木廠與商街。',
    'The line once began here. Logs from the high forest brought sawmills and timber traders to Chiayi.')
  add('luman','鹿麻產','Lumachan',10.84,82,1245,0,
    '木站房前是大片農田。舊地名鹿滿，讓人想起列車還在嘉南平原上。',
    'The little wooden depot looks across the fields. Its other name is Luman, a village on the Chiayi plain.')
  add('zhuqi','竹崎','Zhuqi',14.2,127,1693,4,
    '薄荷綠的木站房是平地段最後一站。過溪之後，窗外的田埂開始低於輪軸。',
    'The mint green station marks the end of the plain. Beyond the river, the fields start dropping away below the wheels.')
  add('mulu','木履寮','Mululiao',18.9,324,2485,0,
    '山腳小木屋的名字藏著早年做木屐的手藝。這趟車只從門前經過。',
    'The name of this little hut recalls a local trade in wooden clogs. Watch for it as the train goes by.')
  add('zhangnaoliao','樟腦寮','Zhangnaoliao',23.3,543,2990,4,
    '樟腦油曾沿鐵路運出。記住站房的位置，等車繞高了，再往山下找一次。',
    'Camphor oil once left here by rail. Remember the station roof and look back for it from the next turn.')
  add('dulishan','獨立山','Dulishan',27.3,743,at('spiral3',.935),4,
    '鐵路繞山換取高度。八段短隧道之後，從原木候車亭旁能回望低處的軌道。',
    'The train gains height by winding round the mountain. Eight tunnels lead to a log shelter above the lower tracks.')
  add('liyuan','梨園寮','Liyuanliao',31.4,904,at('spiral4',.808),0,
    '地名有梨，現在更容易遇見麻竹。彎下來的竹梢在車窗上方交錯。',
    'Pears gave the place its name. Look up for the arching tips of bamboo, a familiar crop here today.')
  add('jiaoliping','交力坪','Jiaoliping',34.9,997,at('town',.067),0,
    '舊時行人翻山，在這裡交接貨擔。今天在小站相遇的是上山與下山的列車。',
    'Porters used to hand loads to one another in these hills. Now uphill and downhill trains meet here.')
  add('shuisheliao','水社寮','Shuisheliao',40.5,1186,at('town',.278),0,
    '站在山坳裡，車窗幾乎碰到兩側的樹蔭。再往前才看得見熱鬧的山城。','Trees close over the tracks in a quiet fold of the hills. The busy mountain town is still out of sight.')
  add('fenqihu','奮起湖','Fenqihu',45.52,1403,at('town',.585),10,
    '畚箕形的山坳裡沒有湖。蒸汽車補水加煤時，旅客也在月台上等一盒熱便當。',
    'No lake hides in this scoop of hills. While steam engines took coal and water, passengers bought hot lunch boxes on the platform.')
  add('duolin','多林','Duolin',50.68,1516,at('town',.88),0,
    '哆囉嘕是車站的舊名。離開奮起湖的街屋，軌道又沒入筆直的柳杉。','After the last shops of Fenqihu, the railway slips into stands of tall, straight Japanese cedar.')
  add('shizilu','十字路','Shizilu',55,1534,at('horseshoe',.5),4,
    '通往來吉與達邦的古道在此交會。柳杉之間露出坡地上的茶園。',
    'Old trails to Laiji and Dabang met here. Rows of mountain tea appear between the cedars.')
  add('pingzhena','屏遮那','Pingzhena',60.18,1711,at('ridge1',.199),0,
    '沿著稜線通過小站。從這裡往上，沒有足夠的空間再畫一個大圓。','The line follows the ridge. Above this halt there is too little room to turn another full circle.')
  add('first','第一分道','Switchback I',62.7,1827,folds[0],3,
    '第一次火車碰壁。全列車駛過道岔，停穩換端，從剛才來的方向登上另一道坡。',
    'The whole train clears the points and comes to rest. The opposite end now leads onto a higher track.')
  add('second','第二分道','Switchback II',64.5,1887,folds[1],3,
    '車尾又變成車頭。找一找剛才駛過的那條線，它已經在窗下了。','The back becomes the front again. Look below the window for the track you just climbed.')
  add('erwanping','二萬平','Erwanping',67.16,2000,at('ridge3',.294),5,
    '兩千公尺的空地曾是鐵路通車初期的終點。塔山的岩稜隔著山谷相望。',
    'This clearing at two thousand metres was the original mountain terminus. The cliffs of Tashan stand across the valley.')
  add('shenmu','神木','Shenmu',69.94,2138,folds[2],9,
    '第三分道旁的老神木已放倒。沿木棧道穿過溪岸，周圍仍有一整群活著的紅檜。',
    'The old sacred tree lies beside the third switchback. Beyond it, a boardwalk winds among living giant red cypresses.')
  add('alishan','阿里山','Alishan',71.6,2216,folds[3],8,
    '第四分道是登山本線終點。實際觀日須轉搭祝山線，模型讓同一編組換端接著開。',
    'The main line ends at the fourth switchback. Real passengers change for the sunrise train. Our model continues with the same cars.')
  add('zhaoping','沼平','Zhaoping',72.90,2274,at('ridge5',.105),0,
    '沼平曾是山上的總站。櫻花從老鐵道兩側伸過來，像一片淡粉色的月台雨棚。','Once the high terminus, Zhaoping has spring cherry branches that reach over the platform like a pink canopy.')
  add('duigaoyue','對高岳','Duigaoyue',76.5,2405,at('ridge5',.624),0,
    '雲層在山腰下流動，月台旁已有眺望山稜的視野。下一站就是祝山。',
    'Clouds drift below the ridge. This open platform offers a first glimpse across the peaks, one stop before Zhushan.')
  add('zhushan','祝山','Zhushan',77.85,2451,at('zhushan',.66),10,
    '沿弧形月台走出雲浪屋頂，從觀日坪等第一線陽光越過玉山山脈。',
    'Follow the curved platform under the wave roof to the terrace. Wait for sunlight to break over the Yushan range.')
  return list
}
