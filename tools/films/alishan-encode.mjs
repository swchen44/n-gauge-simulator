import {execFileSync} from 'node:child_process'
import {writeFileSync,readFileSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
import plan from './alishan-chapters.json' with {type:'json'}
const dir=process.argv[2]||'.work/alishan/reel'
const report=JSON.parse(readFileSync(dir+'/film.json','utf8'))
assert.equal(report.frames,3600)
assert.equal(report.config.framerate,30)
const title='阿里山森林鐵路 · N Gauge Simulator 03'
const markers=plan.filter(c=>c[6])
const info=[';FFMETADATA1','title='+title,'artist=N Gauge Simulator',
  'comment=桌上模型實機畫面 · 嘉義至祝山｜1∶150 · 9 mm',
  ...markers.flatMap(([t,,,,,,name],i)=>['[CHAPTER]','TIMEBASE=1/1000','START='+t*1000,'END='+(markers[i+1]?.[0]??120)*1000,'title='+name])]
writeFileSync(dir+'/route.txt',info.join('\n')+'\n')
const args=['-hide_banner','-nostdin','-loglevel','error','-y','-r','30','-f','h264','-i',dir+'/picture.h264',
  '-f','f32le','-ar','48000','-ac','2','-i',dir+'/railway.f32','-f','ffmetadata','-i',dir+'/route.txt','-map','0:v:0','-map','1:a:0',
  '-map_metadata','2','-map_chapters','2','-c:a','aac','-b:a','192k',
  '-af','volume='+Math.min(.86/report.peak,.064/report.rms)+',afade=t=in:st=0:d=0.2,afade=t=out:st=118.35:d=1.55',
  '-vf','ass='+dir+'/stations.ass,fade=t=in:st=0:d=0.36,fade=t=out:st=118.7:d=1.25,format=yuv420p',
  '-c:v','libx264','-threads','10','-preset','medium','-crf','19','-maxrate','8300k','-bufsize','16600k',
  '-force_key_frames',plan.map(c=>c[0]).join(','),'-movflags','+faststart','dist/Alishan-03.mp4']
execFileSync('ffmpeg',args,{stdio:'inherit'})
const data=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,avg_frame_rate,start_time,sample_rate,width,height,channels,nb_frames,duration:chapter=start_time,end_time:chapter_tags=title:format_tags=title','-of','json',args.at(-1)],{encoding:'utf8'}))
const [v,a]=data.streams
assert.equal(v.width,1920)
assert.equal(v.height,1080)
assert.equal(+v.nb_frames,report.frames)
assert.equal(+a.duration,120)
assert.equal(a.channels,2)
assert.equal(data.chapters.length,markers.length)
assert.equal(data.format.tags.title,title)
assert.equal(data.chapters[0].tags.title,markers[0][6])
console.log(data.streams,markers.length,'chapters',Math.round(statSync(args.at(-1)).size/1024**2*100)/100+' MiB')
writeFileSync(dir+'/final.json',JSON.stringify(data,null,2)+'\n')
