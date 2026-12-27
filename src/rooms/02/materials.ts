import type {Product} from '../../core/types.ts'
import type {Bilingual} from '../../core/geometry.ts'

// Catalogue specifications may be shared. Fabrication notes and coverage
// factors describe this bench only. Keep Room 01's product records immutable.
const local:Record<string,Partial<Product>>={
  shell:{size:'4030 × 3080 × 2630 mm',
    note:['假設現有室內約 12.41 m²、門寬 820 mm。窗、牆面和地板不列入採購。','An existing 12.41 m² room with an 820 mm door. Window, wall and floor finishes are excluded from purchases.']},
  timber:{note:['按曲面桌板、圍板、底櫃和軌道支撐估算。板材拼接、承重和檢修孔須另行設計。','Area estimate for the shaped bench, fascia, cabinets and track supports. Plan sheet joints, structural loads and access hatches separately.']},
  ground:{note:['依實際三角網格表面積加 11% 接縫餘量。沿等高線塑形。','Measured over the terrain mesh with 11% for seams. Shape it to the contours.']},
  T1345:{note:['扣除陡峭岩壁後，以 0.173 mm 等效厚度估算草粉體積。','Use an equivalent depth of 0.173 mm on the terrain surface excluding cliff faces.']},
  foam:{note:['中空山體預估用料為地面以上實心體積的 32%。桌下支架和板材另計。','Allow 32% of the solid volume above the base for the hollow mountains. Supports and sheets are separate.']},
  rock:{note:['陡坡按 1.71 kg/m² 估算，另加石塊、橋台、洞門與水池。','Allow 1.71 kg/m² on cliffs, plus boulders, abutments, portals and the fountain.']},
  water:{note:['水平河段和水輪池按 1.5 mm 厚估算，噴泉另加 0.91 mL。用底漆表現水深。','Allow 1.5 mm for level reaches and the wheel pit, plus 0.91 mL for the fountain. Paint the bed for depth.']},
  gravel:{note:['依溪床與步道路面積分別估算 0.47 和 0.38 mm 厚，另計軌肩零星碎石。','Allow 0.47 mm on stream beds and 0.38 mm on paths, plus loose stone along the track.']},
  foliage:{note:['依灌叢外廓體積的 29% 至 37% 估算，另計菜園地被。','Use 29–37% of each shrub’s bounding volume, plus ground cover for the vegetable beds.']},
  '24-410':{note:['按軌旁草叢大小分配用量，碎石帶每處另留 0.007 g。','Allow for the size of each clump, plus 0.007 g per patch of trackside gravel.']},
  flowers:{note:['花槽每處 0.065 mL，工具屋旁另加 0.055 mL。','Allow 0.065 mL per planter and 0.055 mL beside the tool shed.']},
  road:{note:['街道路面面積加 9% 裁切餘量，鋪石人行道另計。','Street area plus 9% for trimming. Paved footpaths are counted separately.']},
  masonry:{note:['依隧道內襯與橋台展開面積估算，含站台、鋪面與建築石牆。','Estimate by the unfolded areas of tunnel linings and abutments, plus platforms, paving and stone walls.']},
  shed:{note:['依自製屋牆、屋頂、橋梁與站台構件估算用量，與改造車輛共用。','Area estimate for scratch-built walls, roofs, bridges and platform fittings. Also used for converted vehicles.']},
  greenhouse:{title:['透明板・建築與車窗','Clear sheet for buildings and vehicles'],
    note:['依自製山屋、旅館、城堡和教堂的窗面估算。改造車輛另計。','Estimated glazing for chalets, hotels, the castle and church. Converted vehicles add to the total.']},
  wire:{note:['接觸線、承力索、吊弦和洞內壁線加 15% 餘量，護欄另計。架線只作裝飾。','Allow 15% extra for the contact wire, messenger, droppers and tunnel conduits. Add railings separately. Scenic wire only.']},
  '24-204':{note:['在車站、咖啡座和早市布置站姿人偶。依場景重新上色。','Repaint standing figures for the stations, cafés and morning market.']},
  '24-207':{note:['在月台、廣場和人行道放置步行或改裝人偶。','Use walking or modified figures on platforms, in the square and along pavements.']},
  '23-500':{note:['日本 Crown 轎車換上格勞賓登州車牌，車色與車牌須另製。','Japanese Crown saloons with custom paint and Graubünden plates.']},
  '23-655A':{note:['以套件中的一台車改色，保留車頂燈，另印格勞賓登州車牌。','Repaint one taxi, retain its roof sign and add Graubünden plates.']}
}
const use:Record<string,Bilingual>={
  '22-082':['每套桌下控制器搭配一具電源供應器。','One adapter for each controller below the layout.'],
  '24-204':['站姿人偶分布在月台、店門與廣場。','Standing passengers gather on platforms, at shops and in the square.'],
  water:['溪水從石拱橋下流向前緣木棧橋，另一條支流經過水磨坊。','Water runs from the stone arches to the front trestles. A second brook passes the mill.'],
  road:['環繞教堂、廣場和車站的柏油路面。','Asphalt streets surrounding the church, square and station.'],
  greenhouse:['為自製建築裁切窗玻璃，也可製作車窗。','Cut glazing for scratch-built buildings and carriage windows.'],
  '16078':['42 路郵政巴士在鷹谷站前接駁旅客。','The yellow bus on route 42 collects passengers outside Falkental station.'],
  LC3103:['皮箱還綁在車頂。1919 年，格勞賓登州首條郵車線開通，從萊興瑙到弗利姆斯，連搬行李在內只要 70 分鐘，馬車得走 170 分鐘。眼前是後來的 O 3500。','The cases are still tied to the roof. In 1919 the first postbus in Graubünden took 70 minutes from Reichenau to Flims, baggage included. The horse coach needed 170. This O 3500 is a later model.'],
  wire:['接觸線沿高低起伏的路線延伸至隧道口。','The contact wire follows the rising line to each tunnel mouth.'],
  '390':['H 型金屬柱支撐架線，部分雙線區間共用一柱。','An H-section post carries the overhead wires. Some posts serve two tracks.'],
  '391':['橫向懸臂由支柱伸到軌道上方，承托承力索。','The bracket projects over the track to carry the messenger wire.'],
  '392':['下方的定位臂讓接觸線沿著彎道移動。','The lower arm holds the contact wire in position on curves.'],
  '393':['懸臂的上下兩處各有一顆棕色礙子。','Two ribbed brown insulators sit on each bracket assembly.'],
  '2500':['可撓軌順著山腰彎曲。選一段可查看安裝位置和預切長度。','The flexible rails follow the hillside. Select a length to see its position and cutting allowance.']
}
export function onThisTable(product:Product):Product{
  const {sku}=product
  return local[sku]||use[sku]?{...product,...local[sku],intro:use[sku]}:product
}
