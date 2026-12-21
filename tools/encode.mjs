import {execFileSync} from 'node:child_process'
import {readFile,copyFile,stat} from 'node:fs/promises'
import {join} from 'node:path'
import {save} from './browser.mjs'
import assert from 'node:assert/strict'

const dir=process.argv[2]||'.work/journey'
const src=join(dir,'ride.mp4'),out='docs/minasegawa.mp4'
const data=JSON.parse(await readFile(join(dir,'journey.json'),'utf8'))
const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries',
  'stream=codec_name,width,height,avg_frame_rate,start_time,duration,sample_rate,channels,nb_frames','-of','json',file],{encoding:'utf8'})).streams
assert.equal(data.webgl,0)
assert.equal(data.cuts.length,16)
assert.equal(data.written,(await stat(src)).size)
const input=probe(src),length=Number(input.find(s=>s.codec_name==='h264').duration)
assert.ok(length>95&&length<100)
const encoder='libx264'
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',src,
  '-map','0:v:0','-map','0:a:0','-vf','fps=30,format=yuv420p',
  '-c:v',encoder,'-preset','fast','-crf','18',
  '-af','volume=6dB,afade=t=in:st=0:d=0.13,afade=t=out:st='+(length-1.28).toFixed(3)+':d=1.25',
  '-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=水瀨川的一圈 / A lap of Minasegawa','-shortest',out])
const result=probe(out),video=result.find(t=>t.codec_name==='h264'),audio=result.find(t=>t.codec_name==='aac')
assert.equal(video.width,1920);assert.equal(video.height,1080);assert.equal(audio.channels,2)
assert.ok(Math.abs(video.duration-audio.duration)<.11)
assert.ok(Math.abs(video.duration-length)<.2)
const final={input,encoder,output:result,bytes:(await stat(out)).size}
await save('docs/evidence/film.json',final)
await copyFile(join(dir,'journey.json'),'docs/evidence/journey.json')
console.log(JSON.stringify(final))
