import {execFileSync} from 'node:child_process'
import {readFile,stat} from 'node:fs/promises'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
import {save} from '../browser.mjs'
import {programme} from './programmes.mjs'
const id=process.argv[2],info=programme(id),chapters=info.chapters
const dir=process.argv[3]||'.work/room'+id+'/film'
const {config,webgl,frames,seconds,cuts,peak,rms,errors,encoded,bytes}=JSON.parse(await readFile(join(dir,'film.json')))
const video=join(dir,'picture.h264'),audio=join(dir,'railway.f32')
const master=join(dir,info.name+'-1080p.mp4')
const edition='dist/'+info.name+'-'+id+'.mp4'
assert.equal(bytes[0],(await stat(video)).size)
assert.equal(bytes[1],(await stat(audio)).size)
assert.equal(frames,encoded)
assert.equal(webgl,0)
assert.equal(frames,seconds*config.framerate)
assert(peak>0&&rms>0)
assert.deepEqual(errors,[])
assert.deepEqual(cuts.map(k=>k.query),chapters.filter(([s])=>s<seconds).map(q=>q[1]))
assert.equal(seconds,info.duration)
const gain=Math.min(.87/peak,.083/rms)
const base=['-nostdin','-loglevel','error','-y']
const pcm=['-f','f32le','-ar','48000','-ac','2','-i',audio]
// A raw Annex B stream has no container timestamps. Force one equally
// spaced packet per simulation frame, even when the GPU reports a VUI rate.
const v=['-r',String(config.framerate),'-f','h264','-i',video]
const title=info.title+' / '+info.name+' · N Gauge Simulator '+id
const finish=['-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','192k',
  '-af',`volume=${gain.toFixed(5)},afade=t=in:st=0:d=0.15,afade=t=out:st=${seconds-1.3}:d=1.25`,
  '-movflags','+faststart','-metadata','title='+title]
const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries',
  'stream=codec_name,width,height,avg_frame_rate,start_time,duration,sample_rate,channels,nb_frames','-of','json',file])).streams
function convert(file,codec){
  execFileSync('ffmpeg',[...base,...v,...pcm,...codec,...finish,file])
  const data=probe(file),picture=data.find(s=>s.codec_name==='h264'),sound=data.find(s=>s.codec_name==='aac')
  assert.equal(Number(picture.nb_frames),frames)
  assert.equal(sound.channels,2)
  assert.equal(sound.sample_rate,'48000')
  assert.equal(picture.avg_frame_rate,'30/1')
  assert.equal(Number(picture.start_time),0)
  assert.equal(Number(sound.start_time),0)
  assert(Math.abs(picture.duration-seconds)<.07)
  assert(Math.abs(picture.duration-sound.duration)<.09)
  return data
}
const original=convert(master,['-c:v','copy'])
const compact=convert(edition,['-vf','scale=1600:-2:flags=lanczos,format=yuv420p','-c:v','libx264','-preset','medium',
  '-crf','19','-maxrate','4500k','-bufsize','9700k','-force_key_frames',cuts.map(k=>k.t).join(',')])
const compactSize=(await stat(edition)).size
const output={original,compact,masterBytes:(await stat(master)).size,compactBytes:compactSize,gain}
await save(join(dir,'encoding.json'),output)
console.log(output)
assert.equal(compact[0].width,1600)
assert.equal(compact[0].height,900)
assert.equal(original[0].width,1920)
assert.equal(original[0].height,1080)
const scan=execFileSync('ffmpeg',[...base,'-i',edition,'-vf','fps=1,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-',
  '-an','-f','null','-'],{encoding:'utf8'}).toString()
const values=Array.from(scan.matchAll(/YAVG=([\d.]+)/g),m=>Number(m[1]))
assert.equal(values.length,seconds)
assert(Math.min(...values)>17,'Black frame')
console.log('Mean luma range',Math.min(...values),Math.max(...values))
