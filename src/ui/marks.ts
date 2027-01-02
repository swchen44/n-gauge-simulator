const paths={
  rooms:'M2 22h20M4 22V4l10-2v20M14 6h6v16M10 12v2M16.5 9h1m-1 4h1',
  magnify:'M17.6 10.5a7.1 7.1 0 1 1-14.2 0 7.1 7.1 0 0 1 14.2 0M16 16l5 5M7.5 10.5h6m-3-3v6',
  import:'M4 15v5h16v-5M12 15V3M7 8l5-5 5 5',
  print:'M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1',
  settings:'M3 6h5m5 0h8M3 18h7m5 0h6M3 12h10m5 0h3M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M14 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2.5',
  aperture:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M13 2l5 9m-8-2l10-.2M6 4l-1 11m1 5 5-10m-1 6 11-1M15 21l-5-9',
  dawn:'M2 16h20M5 20h14M6 16a6 6 0 1 1 12 0M12 2v5M4 6l2 2M20 6l-2 2M2 12l1 .3m18-.3-1 .3',
  sunset:'M2 16h20M5 20h14M7 16a5 5 0 1 1 10 0M12 2v6m-3-3 3 3 3-3M3 8l3 3m15-3-3 3',
  twilight:'M3 19h18M5 22h14M6 12a7 7 0 0 0 12 0A8 8 0 0 1 9 3a7 7 0 0 0-3 9M16 5h5m-2.5-2.5v5',
  display:'M3 4h18v13H3zM8 21h8m-4-4v4M6 13l3-4 3 3 5-5',
  reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',
  ferry:'M4 14V8h16v6M8 8V4h8v4M2 14l10-3 10 3-4 5H6zM2 21q2 2 5 0t5 0q3 2 5 0t5 0',
  stall:'M4 11V21H20V11M2 8l3-5h14l3 5c0 4-5 4-5 0 0 4-5 4-5 0 0 4-5 4-5 0 0 4-5 4-5 0M9 21v-6h6v6',
  walk:'M16 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 12l2-3 5-2 4 5 3 1m-7-6-2 7 5 3 1 5m-6-8-1 4-4 3',
  leave:'M11 3H4v18h7m-1-9h11m-4-4 4 4-4 4',
  language:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-5 4-5 14 0 18 5-4 5-14 0-18Z',
  mountain:'M2 19 9 5l4 7 3-5 6 12H2z M6 11l3 1 2-2m2 2 2 4',
  overhead:'M3 5h18v14H3z M9 5v14m6-14v14M3 12h18',
  pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0zm-4 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  eye:'M2 12q10-15 20 0-10 15-20 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  shop:'M2 4h3l3 12h11l3-9H6M11 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0M19 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  minus:'M5 12h14',plus:'M5 12h14m-7-7v14',
  pinOne:'M2 12h5m10 0h5M12 2v5m0 10v5M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M18 10h.3',
  map:'M6 17V7h6c5 0 2 10 6 10V7 M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M21 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  collection:'M5 14V6q0-3 7-3t7 3v8q0 3-3 3H8q-3 0-3-3z M5 10h14M12 4v6M8 13.6h.4m7.2 0h.4M8 17l-3 4m11-4 3 4M6.7 20h10.6',
  parts:'M3 7l9-4 9 4-9 4z M3 7v10l9 4 9-4V7m-9 4v10M7.5 5l9 4v4',
  sun:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon:'M20.6 14.6A9 9 0 0 1 9.4 3.4a9 9 0 1 0 11.2 11.2Z',
  audio:'M3 9h4l5-4v14l-5-4H3z M15.6 8.8q3 3.2 0 6.4m2.7-9q5.2 5.8 0 11.6',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
  hide:'M4 4l16 16M3 12s2-4 5-5M9 6q7-2 12 6 0 0-2 3M3 12q5 8 13 5M10 10a3 3 0 0 0 4 4',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9.3 9a2.8 2.8 0 1 1 4.2 2.4q-1.5 1-1.5 2.4m0 3h.1',
  close:'M6 6l12 12m0-12L6 18',fold:'M5 9l7 7 7-7',expand:'M5 15l7-7 7 7',
  next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',flip:'M3 7h17l-4-4M21 17H4l4 4',
  run:'M6 4l14 8-14 8z',pause:'M7.5 5v14m9-14v14',
  export:'M4 15v5h16v-5M12 3v12M7 10l5 5 5-5',link:'M10 6H5v13h13v-5m2-10h-7m7 0v7M20 4 10 14',
  locate:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  follow:'M6 15v-4l2-3h8l2 3v4zM9 12h.1m5.9 0h.1M5 20l3-5m11 5-3-5M3 10V4h5m8 0h5v6',
  cab:'M3 15V8q0-3 3-3h12q3 0 3 3v7zM12 5v10M4 20l6-5m10 5-6-5M7 18h10',
  window:'M4 6q0-3 3-3h10q3 0 3 3v12q0 3-3 3H7q-3 0-3-3zM4 7h16M5 16l5-5 4 4 2-2 3 3',
  lock:'M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3m-4 4v2',check:'M4 13l5 5L20 6',
  up:'M4 12a8 8 0 1 1 8 8H6m0 0 4-4m-4 4 4 3',down:'M20 12a8 8 0 1 0-8 8h6m0 0-4-4m4 4-4 3',
  reverse:'M3 8h17l-4-4m5 12H4l4 4',auto:'M4 18a9 9 0 1 1 16 0zM12 14l4-7M5 10h1m12 0h1M12 5v1',
  brake:'M6 6h12v12H6z',search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0m-2 5 5 5',
  horn:'M3 10h6l9-5v14l-9-5H3zM5 10V8h2v2m1 4v4h4l-1-3M21 8v8',
  headlights:'M20 6c-1-2-6-2-10 0a15 15 0 0 0 0 12c4 2 9 2 10 0a13 13 0 0 0 0-12ZM6 7 2 9m4 3-4 2m4 3-4 2',
  interior:'M3 5h18M6 5v4l-2 5h16l-2-5V5m-5 13v3m-6-3-2 2m13-2 2 2',
  star:'m12 2 3.1 6.45 7.17.97-5.17 5.04 1.2 7.1-6.3-3.33-6.3 3.33 1.2-7.1-5.17-5.04 7.17-.97z',
  book:'M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2Zm0 0v15',
  drag:'M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1'
}
export type Icon=keyof typeof paths
export function icon(name:Icon, size=20) {
  return `<svg focusable="false" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name==='brake'||name==='run'?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='drag'||name==='pause'?3:1.8}" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`
}
export const crest=`<svg focusable="false" aria-hidden="true" width="42" height="42" viewBox="0 0 44 44" fill="none" stroke="currentColor">
<circle cx="22" cy="22" r="19.25" stroke-width="1.35"/>
<path stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" d="M6 24 16 12l9 11m-3-4 6-8 10 13M7 25h30M8 29h28M11 33h22M19 25l-4 12m10-12 4 12"/>
<circle fill="currentColor" cx="21" cy="10" r="2.1" stroke="none"/></svg>`
export const wheel=(limit=120)=>`<svg viewBox="-58 -58 116 116" aria-hidden="true" class="dialMarks">
 ${Array.from({length:25},(_,i)=>`<path d="M0 -48v${i%4?4:7}" stroke="${i>20?'#ed9360':'currentColor'}" stroke-width="${i%4?1:2}" transform="rotate(${i*11-132})"/>`).join('')}
 <g fill="currentColor" font-size="10" font-weight="600" text-anchor="middle"><text x="-27" y="46">0</text><text x="0" y="-50">${Math.round(limit/2)}</text><text x="27" y="46">${limit}</text></g>
</svg><i class="dialMetal"><i class="dialStem"></i></i>`
