import {writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import plan from './alishan-chapters.json' with {type:'json'}
const output=process.argv[2]||'.work/alishan/reel'
const line=(name,font,px,c,b=0,space=0)=>[name,font,px,c,'&H00FFFFFF','&H7809130C','&H970C180F',b,0,0,0,100,100,space,0,1,0,1,7,0,0,0,1].join(',')
const header=`[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: ${line('Station','Noto Serif TC',63,'&H00F0FAFE',-1,3)}
Style: ${line('Small','Georgia',26,'&H00C1E5F2',0,2.05)}
Style: ${line('Heading','Noto Serif TC',74,'&H00F0FAFE',-1,3)}
Style: ${line('Ground','Arial',18,'&H00243613')}
Style: ${line('Rule','Arial',18,'&H0079BEF0')}

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`
const pad=n=>String(n).padStart(2,'0')
function time(t){
 const v=Math.round(t*100)
 return '0:'+pad(Math.floor(v/6000))+':'+pad(Math.floor(v/100)%60)+'.'+pad(v%100)
}
const entries=[]
plan.forEach(([from,view,s,v,minute,q,zh,en],i)=>{
 if(!zh)return
 const open=i===0,last=i===plan.length-1
 const start=from+.17,stop=Math.min(from+(open||last?5.45:3.84),(plan[i+1]?.[0]??120)-.16)
 const width=Math.max(381,zh.length*60+58,Math.ceil(en.length*15.1+70))+(open?18:0)
 const add=(layer,style,x,y,extra,body)=>entries.push(`Dialogue: ${layer},${time(start)},${time(stop)},${style},,0,0,0,,{\\pos(${x},${y})\\an7\\fad(330,390)${extra}}${body}`)
 const h=open?148:134,bottom=1002,y=bottom-h
 const rect=(w,h)=>`m 0 0 l ${w} 0 ${w} ${h} 0 ${h}${String.raw`{\p0}`}`
 add(0,'Ground',80,y,'\\p1\\shad0\\1a&H22&\\1c&H28361A&',rect(width,h))
 add(1,'Rule',80,y,'\\p1\\shad0',rect(6,h))
 add(2,open?'Heading':'Station',114,y+11,'',zh)
 add(2,'Small',115,bottom-45,'',en)
})
await writeFile(join(output,'stations.ass'),'\uFEFF'+header+entries.join('\n')+'\n','utf8')
