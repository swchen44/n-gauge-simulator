import type {Journey} from '../../core/types.ts'
import {at,circuits} from './tracks.ts'

// Opening positions, never an animation or a mid-session relocation. The
// regular four controllers, station stops, signals and pantographs take it
// from here. Positions come from landmarks so a revised curve still works.
const run=(circuit:string,stock:string,center:number,speed:number,hold=0)=>({circuit,stock,center,speed,hold})
const a=(center:number,speed=42)=>run('A','GEX',center,speed)
const b=(center:number,speed=27)=>run('B','BB30',center,speed)
const c=(center:number,speed=34,hold=0)=>run('C','HEIDI',center,speed,hold)
const d=(center:number,speed=44)=>run('D','ALLEGRA',center,speed)
const pass=at(0,'iron'),west=at(0,'lowerWest',0)
const valley=circuits[2].stop.s

export const journeys:Journey[]=[
  {id:'ascent',title:['跟車爬上西嶺','Climb the western slope'],view:'follow',line:'A',side:-1,starts:[a(west-76,32)]},
  {id:'trestle',title:['駛過木棧橋','Across the trestle'],view:'timber',line:'A',starts:[a(at(0,'timber',.42),35)]},
  {id:'waterfall',title:['窗邊看瀑布','A window by the falls'],view:'window',line:'A',side:-1,starts:[a(pass+26,26),b(at(1,'stone',.67))],
    seat:{lateral:1.15,turn:.167,tilt:-.113,zoom:1.15}},
  {id:'viaduct',title:['雙層橋交會','Two trains, two levels'],view:'arch',line:'B',starts:[a(pass-145,41),b(at(1,'stone',.27),25)]},
  {id:'portal',title:['雙洞口會車','At the twin portals'],view:'portal',line:'D',starts:[c(at(2,'tubing',0)-389),d(at(3,'tubing',0)+75,34)]},
  {id:'tunnel',title:['車頭看隧道','Into the tunnel'],view:'cab',line:'A',starts:[a(at(0,'east1',0)-539,45)]},
  {id:'driver',title:['陪 644 號司機過橋','Beside the driver of No. 644'],view:'cab',line:'A',desk:true,starts:[a(pass-394,32)]},
  {id:'allegra',title:['駕駛 3506 回鷹谷','Drive No. 3506 to Falkental'],view:'cab',line:'D',desk:true,
    starts:[d(at(3,'trestle',1)+141,51),c(valley,0,4.5)]},
  {id:'gallery',title:['山腹月台進站','A station inside the mountain'],view:'gallery',line:'A',starts:[a(circuits[0].stop.s-314,36)]},
  {id:'arcade',title:['岩廊窗前的快車','An express behind the arches'],view:'arcade',line:'A',starts:[a(circuits[0].stop.s+38,26)]},
  {id:'snowline',title:['坐看五窗雪峰','Snow peaks from your seat'],view:'window',line:'A',side:1,
    starts:[a(circuits[0].stop.s+85.82,8)],cruise:8,seat:{lateral:4.11,turn:-.075,tilt:.038,zoom:1.46}},
  {id:'summit',title:['黃電車上山','Yellow train to the summit'],view:'belvedere',line:'B',starts:[b(circuits[1].stop.s-221)]},
  {id:'bernina',title:['與 30 號一起穿越鐘堡山','Through the mountain on No. 30'],view:'cab',line:'B',desk:true,
    starts:[b(at(1,'belvedere',0)-116,27)]},
  {id:'meeting',title:['鷹谷站會車','A meeting at Falkental'],view:'station',line:'D',starts:[c(valley,0,8.7),d(valley+401,38)]},
  {id:'ravine',title:['溪谷雙橋','Over the ravine'],view:'ravine',line:'C',starts:[c(at(2,'trestle',.09)),d(at(3,'trestle',.96),40)]},
  {id:'crocodile',title:['鱷魚號過水磨坊','Crocodile by the mill'],view:'mill',line:'C',starts:[run('C','CROC',at(2,'warren',.13),37)]},
  {id:'heidi',title:['海蒂號出發','Heidi pulls away'],view:'steam',line:'C',starts:[c(valley,0,3.8),d(at(3,'pines'),46)]}
]
