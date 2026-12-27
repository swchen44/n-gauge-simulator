import {rng} from '../../core/geometry.ts'

// Original rail posters. Printed directly into the lettering atlas, including
// when the user switches quality. Design units are the same for every press.
export function railPrint(c:CanvasRenderingContext2D,w:number,h:number,plate:number){
  c.scale(w/330,h/440)
  const r=rng(223+plate),paper='#f8e7bf',dark='#112330',black='#111a23',sun='#ffc351'
  const rect=(ink:string,x:number,y:number,a:number,b:number)=>{
    c.fillStyle=ink;c.fillRect(x,y,a,b)
  }
  const path=(ink:string,d:string)=>{c.fillStyle=ink;c.fill(new Path2D(d))}
  const disc=(ink:string,x:number,y:number,radius:number)=>{
    c.fillStyle=ink;c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fill()
  }
  function legend(ink:string,text:string,y:number,wide:number,high:number,face='Arial, sans-serif'){
    c.save();c.fillStyle=ink;c.font='900 100px '+face
    c.textAlign='center';c.textBaseline='alphabetic'
    c.translate(165,y);c.scale(wide/c.measureText(text).width,high/70)
    c.fillText(text,0,0);c.restore()
  }
  function fir(ink:string,x:number,y:number,height:number){
    c.save();c.translate(x,y);c.scale(height*.009,height*.01)
    path(ink,'M-2 0V-18L-23 -10L-12 -32L-19 -28L-10 -46L-16 -43L-6 -63L-10 -60L0 -100L10 -60L6 -63L16 -43L10 -46L19 -28L12 -32L23 -10L2 -18V0Z')
    c.restore()
  }
  function forest(ink:string,y:number,slope:number,count:number,height:number){
    for(let j=0;j<count;j++){
      const x=r(-6,336)
      fir(ink,x,y+x*slope,r(.43,1.18)*height)
    }
  }
  function snowfield(sky:string,bright:string,shade:string,foothill:string){
    rect(sky,0,0,330,440)
    path(shade,'M-2 146L25 114L47 140L83 87L123 129L172 64L191 104L199 100L241 152L274 99L297 129L335 85V310H0Z')
    path(bright,'M0 146L25 114L18 136L32 130L47 140L83 87L71 122L88 105L81 139L95 126L117 137L147 102L161 86L172 64L154 126L185 112L138 175L154 172L138 214L97 190L50 186L70 160L48 172L29 164L0 187Z M199 100L173 158L199 133ZM220 182L274 99L263 132L270 129L248 182L282 147L335 85L317 119L335 110L309 148L310 188Z')
    path(foothill,'M0 162L129 240L208 191L229 194L248 174L278 170L335 136V308H0Z')
  }
  if(plate===0){
    rect('#cf421b',0,0,330,440)
    disc(sun,221,128,100)
    path('#9d3022','M0 235L244 105L310 169L330 149V355H0Z')
    path('#632428','M0 195L184 248L330 166V369H0Z')
    // Plume and cylinders of the steam engine in low-angle silhouette.
    path(paper,'M83 206Q96 181 62 161Q25 146 31 131Q12 145 -27 137V83Q24 67 41 99Q83 109 67 134Q103 148 91 172Q118 183 96 211Z')
    disc(paper,80,142,17);disc(paper,30,113,23);disc(paper,47,154,12)
    path('#e49751','M0 93Q37 91 45 128Q32 111 0 132Z M66 136Q89 136 85 161Z')
    forest('#431e24',351,-.36,44,55)
    path(black,'M-2 289L332 250V440H-2Z')
    path('#c0401d','M163 203L332 223V252L166 278Z')
    for(let i=0;i<15;i++){
      const k=i/15,x=174+163*Math.sqrt(k)
      rect(black,x,208+k*14,14-10*k,36-19*k)
      rect(sun,x+1,210+k*14,9-7*k,19-12*k)
    }
    path(dark,'M155 195L332 219V225L151 203Z M106 177L194 184V192L106 187Z')
    path(black,'M113 183H185V265H113Z M75 217V177L69 173V163H103V173L97 177V217Z M30 260H192V277H28Z')
    rect(paper,144,192,25,32);rect('#ab3619',138,226,42,19)
    disc('#272c31',89,233,47);disc('#73251b',83,232,44);disc(black,82,232,40)
    disc('#49352b',82,232,33);disc(black,83,234,31)
    for(const x of [44,119]){
      disc('#7d381e',x,250,11);disc(paper,x,250,8)
    }
    disc(black,84,191,13);disc(sun,84,191,9);disc(paper,84,191,6)
    rect('#bc3616',29,264,111,12)
    rect(black,69,267,22,8)
    for(const x of [46,113,151,181]){
      disc('#442525',x,282,18);disc(black,x,282,15)
    }
    path(sun,'M0 310L330 258L0 320Z M0 340L330 264L0 350Z')
    legend(paper,'FALKENTAL',388,301,38)
    legend(sun,'D I E    B E R G B A H N',422,235,13)
    legend(paper,'S C H W E I Z',43,211,19,'Georgia, serif')
  }else if(plate===1){
    snowfield('#135682','#fff5de','#659fbd','#2f607b')
    path('#264052','M0 245L188 182L334 131V367H0Z')
    forest('#264052',253,-.32,70,47)
    path(paper,'M0 290L330 230V440H0Z')
    path('#65a1bc','M0 330L243 345L302 370L0 347ZM10 304L318 310L330 368Z')
    // Glazed coach sides recede toward the pass.
    path(dark,'M-4 272L205 201L302 202L316 337L207 329L-4 298Z')
    path('#bd1c19','M0 275L209 207L310 209L320 321L207 319L0 295Z')
    path(dark,'M0 280L211 227V276L0 290Z M221 225H296L302 266H221Z')
    for(let i=0;i<16;i++){
      const f=(i/16)**1.9
      rect('#b2241c',211*f,277-54*f,1+f*5,15+f*38)
    }
    path(paper,'M0 292L211 287L315 289V300L211 299Z')
    rect('#ba2819',259,222,5,47)
    path('#619bb4','M224 228H256L228 254Z M270 228H291L281 243Z')
    for(const x of [228,299])disc(paper,x,308,5.5)
    path(dark,'M234 202L254 180L223 166H284L239 170L263 179L244 203Z M-1 205L332 147V149L-1 207Z')
    legend(paper,'ALPEN',52,272,40)
    legend('#a51816','GLACIER EXPRESS',403,303,28)
    legend(dark,'Z E R M A T T     —     S T.   M O R I T Z',427,243,10)
  }else if(plate===2){
    snowfield('#65c2c5',paper,'#379ba5','#19676c')
    disc(paper,43,96,31)
    rect('#49aaa9',0,212,330,159)
    for(let i=0;i<52;i++)rect(i%4?'#1c8b91':paper,r(-32,320),r(215,288),r(11,55),r(1,3))
    path('#10484a','M0 334L330 227V440H0Z')
    for(const x of [14,53,276,311])fir(x>200?'#a43e13':'#cc6d16',x,338-x*.21,r(102,206))
    path('#082d37','M0 353L330 262V440H0Z')
    path(paper,'M20 440L330 267V270L57 440Z M75 440L330 272V275L119 440Z')
    c.save();c.translate(65,210);c.rotate(-.073)
    path(dark,'M0 0L80 -5L205 65V111L77 137H-5Z')
    path('#e78c0c','M77 7L206 70V102L77 123Z')
    path(sun,'M-2 7L77 7V123H-2Z')
    for(let i=0;i<3;i++){
      rect(dark,3+i*24,23,20,45)
      path('#23757d',`M${6+i*24} 25h14l-14 26Z`)
    }
    for(let i=0;i<12;i++){
      const x=i*10.18
      path(dark,`M${82+x} ${23+.4*x}l7 3v${43-.249*x}l-7 -1Z`)
    }
    rect('#9b3515',-2,75,79,4);rect('#9b3515',-2,111,79,4)
    rect(dark,18,83,38,18)
    c.font='bold 14px Georgia';c.fillStyle=paper;c.textAlign='center';c.fillText('30',37,96)
    for(const x of [9,65]){
      disc(dark,x,96,8);disc(paper,x,96,5)
    }
    path(dark,'M45 0L11 -46L62 -68L101 -32L60 6H52L93 -32L61 -63L19 -45L51 0Z M-90 -85L278 -44V-42L-90 -83Z')
    c.restore()
    rect('#092d35',0,371,330,69)
    legend(dark,'B E R N I N A',57,310,45)
    legend(sun,'ST. MORITZ – TIRANO',407,301,20)
    legend(paper,'M I T    D E R    B E R N I N A B A H N',430,232,9)
  }else{
    rect('#0a1932',0,0,330,440)
    for(let i=0;i<69;i++)disc(paper,r(5,322),r(9,163),r(.3,1.75))
    disc('#ffce74',236,138,61)
    path('#344574','M0 126L65 178L78 169L148 238L201 195L213 197L257 139L269 144L313 96L330 102V440H0Z')
    path('#7883ac','M147 240L192 202L213 197L257 139L232 189L247 182L220 219Z M257 139L269 144L313 96L282 146L289 141L245 175Z')
    path('#142747','M0 214L167 303L330 204V440H0Z')
    forest('#142747',349,-.39,83,70)
    c.save();c.translate(-3,180);c.rotate(.17)
    // The parapet and masonry arches are cut from one block of ink.
    rect('#8783a0',0,41,355,4)
    for(let i=0;i<6;i++){
      const x=i*57
      path('#706789',`M${x} 45h57v151h-11v-112q0 -48 -46 -30Z`)
      path('#101b34',`M${x} 46h57v151h-8v-112q0 -55 -49 -24Z`)
    }
    rect('#892833',0,5,251,32)
    rect(dark,0,2,254,4)
    rect(sun,0,30,251,2)
    for(let i=0;i<19;i++)rect(i%3===0?paper:sun,i*13,11,10,13)
    for(const x of [37,102,167,232])rect(dark,x,5,3,35)
    rect(dark,236,7,22,33)
    disc('#f0893e',256,26,6);disc(paper,256,26,3.6)
    path(paper,'M259 25L333 19V36L259 27Z')
    c.restore()
    path(black,'M0 273L135 374L330 287V440H0Z')
    for(const x of [9,39,70,276,298,331])fir(black,x,380,r(85,207))
    legend(paper,'RHÄTIEN',67,300,41,'Georgia, serif')
    legend(sun,'NACHTZUG',400,265,34)
    legend(paper,'C H U R    •    E N G A D I N',427,243,12)
  }
  // A little misregistration and mottling softens the unmodulated flat tint.
  c.globalAlpha=.098
  for(let j=0;j<7100;j++)rect(j&1?dark:paper,r(0,330),r(0,440),r(.52,1.7),r(.52,2.01))
  c.globalAlpha=1
  c.strokeStyle=paper;c.lineWidth=2;c.strokeRect(4,4,322,432)
}
