import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {room} from '../src/rooms/02/room.ts'
import {room as japan} from '../src/rooms/01/room.ts'
import {validSpace,placed,centered,roomSpace,spaceCheck} from '../src/core/space.ts'
import {languages,tr,lexicon} from '../src/i18n/index.ts'
import {spaceLabels} from '../src/ui/space.ts'

test('Measured rooms reserve a blank large enough for the scenery and right window ledge',()=>{
  const p=roomSpace(room)
  assert.equal(p.reserve,165.5)
  const check=spaceCheck(room,p)
  assert.deepEqual(check.gaps,{left:491,right:325.5,back:778,front:778})
  assert.deepEqual(check.needed,[3213.5,1524])
  for(const [x,z] of room.outline){
    assert(Math.abs(x)<=check.width/2&&Math.abs(z)<=check.depth/2)
  }
  assert.equal(spaceCheck(japan,p).least,-650.5)
  assert.deepEqual(spaceCheck(japan,roomSpace(japan)).gaps,{left:550,right:550,back:550,front:550})
})
test('Aisle target, rotation, manual offsets and exact zero account for the full reserved strip',()=>{
  for(let turn=0;turn<4;turn++){
    const p={...roomSpace(room),turn,aisle:500}
    const c=centered(p),q=spaceCheck(room,c)
    assert.equal(q.gaps.left,q.gaps.right)
    assert.equal(q.gaps.back,q.gaps.front)
    assert(q.short&&!q.overlap)
    assert.deepEqual(q.needed,turn%2?[2689.5,4048]:[4213.5,2524])
    const [width,depth]=q.needed
    const fit=spaceCheck(room,placed({...p,width,depth},room,500,500))
    assert.equal(fit.least,500)
    assert.equal(fit.short,false)
    const moved=spaceCheck(room,placed(p,room,-200,0))
    assert(moved.overlap)
    assert.equal(moved.gaps.left,-200)
    assert.equal(moved.gaps.back,0)
  }
})
test('An unusable right strip and invalid dimensions are rejected',()=>{
  const p=roomSpace(japan)
  assert(validSpace(p))
  for(const delta of [{width:0},{reserve:p.width},{turn:4},{depth:-200},{reserve:-5},{x:NaN},{z:Infinity},{aisle:-5}])
    assert(!validSpace({...p,...delta}))
})
test('Room comparison and planning messages have ten translations',()=>{
  for(const pair of Object.values(spaceLabels)){
    assert.equal(lexicon[pair[1]].length,languages.length-2)
    for(let i=0;i<languages.length;i++)assert(tr(pair,i).trim().length>1)
  }
})
