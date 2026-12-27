import type {Component} from '../../core/types.ts'

// Letters and sprue numbers in the final arrangement, sheet 4 of the
// 272533 instructions. One b includes a table and *both* benches.
export const marketParts:Component[]=[
  {id:'G',title:['香腸餐車','Sausage trailer'],pack:1},
  {id:'K',title:['水果棚車','Fruit wagon'],pack:1},
  {id:'Q',title:['乳酪棚攤','Cheese stall'],pack:1},
  {id:'U',title:['蔬果長桌','Produce tables'],pack:2},
  {id:'V',title:['木箱架攤','Crate counter'],pack:1},
  {id:'W',title:['雙層架攤','Stepped counter'],pack:1},
  {id:'X',title:['綠色拖車','Green handcart'],pack:1},
  {id:'Y',title:['褐色拖車','Brown handcart'],pack:1},
  {id:'Z',title:['彩色陽傘','Open parasols'],pack:2},
  {id:'a',title:['矮攤桌','Low stands'],pack:2},
  {id:'b',title:['餐桌與兩張長凳','Table and two benches'],pack:1},
  {id:'c',title:['麻袋手推車','Sack barrows'],pack:3},
  {id:'3/2',title:['木條箱','Slatted crates'],pack:2},
  {id:'1/8',title:['收起的陽傘','Folded parasol'],pack:1}
]
export const marketGroups=[
  ['K','X','a1','c1'], ['Q','a2','Y','3-2'], ['U1','Z1','V'], ['U2','Z2','W','c2'],
  ['G','b','c3','1-8']
].map(group=>group.map(id=>'Markt-'+id))
