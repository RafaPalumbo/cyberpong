// Circuit: original display alphabet for short headings. Body copy stays selectable.
const circuitFace={
 A:'M0 10V2L2 0H8V10H5.7V6.9H2.3V10ZM2.3 5H5.7V2H3L2.3 2.7Z',
 B:'M0 0H6.6L8 1.4V4L7 5L8 6V8.6L6.6 10H0ZM2.3 2V4H5.7V2ZM2.3 6V8H5.7V6Z',
 C:'M8 0V2.1H3L2.4 2.7V7.9H8V10H1.8L0 8.2V2L2 0Z',
 D:'M0 0H6L8 2V8L6 10H0ZM2.4 2V8H5L5.6 7.4V2.6L5 2Z',
 E:'M0 0H8V2H2.3V4H7V6H2.3V8H8V10H0Z',
 F:'M0 0H8V2.1H2.4V4.4H7V6.4H2.4V10H0Z',
 G:'M2 0H8V2H3L2.4 2.6V8H5.8V6H4V4.1H8V10H1.8L0 8.2V2Z',
 H:'M0 0H2.4V4H5.6V0H8V10H5.6V6H2.4V10H0Z',
 I:'M0 0H2.4V10H0Z',J:'M5.6 0H8V8L6 10H0V8H5L5.6 7.4Z',
 K:'M0 0H2.4V4.2L5.7 0H8.5L4.6 4.8L8.5 10H5.6L2.4 5.6V10H0Z',
 L:'M0 0H2.4V7.9H7.3V10H0Z',
 M:'M0 10V0H2.5L5 4L7.5 0H10V10H7.7V3.8L5 8L2.3 3.8V10Z',
 N:'M0 10V0H2.4L5.8 5.9V0H8V10H5.7L2.2 4V10Z',
 O:'M0 2L2 0H6.6L8 1.4V8L6 10H1.4L0 8.6ZM2.4 2.7V8H5L5.6 7.3V2H3Z',
 P:'M0 10V0H6.5L8 1.5V5.4L6.4 7H2.4V10ZM2.4 2V5H5.6V2Z',
 Q:'M0 2L2 0H6.6L8 1.4V8L7.2 8.8L8.6 10.6H5.8L5.3 10H1.4L0 8.6ZM2.4 2.6V8H4.6L3.6 6.4H5.6V2H3Z',
 R:'M0 10V0H6.5L8 1.5V5.1L6.4 6.7L8.5 10H5.7L3.8 6.7H2.4V10ZM2.4 2V4.7H5.6V2Z',
 S:'M8 0V2H2.4V4H6.6L8 5.4V8.3L6.3 10H0V8H5.6V6H1.5L0 4.5V1.7L1.7 0Z',
 T:'M0 0H8V2.1H5.2V10H2.8V2.1H0Z',
 U:'M0 0H2.4V7.9H5L5.6 7.3V0H8V8L6 10H1.4L0 8.6Z',
 V:'M0 0H2.5L4.3 7.4L6.3 0H8.8L5.8 10H2.8Z',
 W:'M0 0H2.4V6.1L5 3.3L7.6 6.1V0H10V10H7.6L5 6.9L2.4 10H0Z',
 '-':'M0 4H5V6H0Z',
 X:'M0 0H2.8L4.2 3L6 0H8.6L5.8 5L8.6 10H5.9L4.2 6.8L2.6 10H0L2.9 5Z',
 Y:'M0 0H2.5L4.3 3.8L6.3 0H8.8L5.5 6.1V10H3.1V6.1Z',
 Z:'M0 0H8V2L3 8H8V10H0V8L5 2H0Z'
}
export function displayFace(label){
  let x=0,d=''
  for(const l of label.toUpperCase()){
    const [a,b]=l.normalize('NFD')
    if(a===' '){x+=3.3;continue}
    if(!circuitFace[a])return label
    const accent=({'́':'M3 -1L4.8 -3H7.8L5.2 -1Z','̃':'M.7 -1.1L2.4 -3H4L5.3 -2.3L6 -3H8L6.5 -1.1H5L3.4 -1.8L2.6 -1.1Z','̧':'M3.6 10H5.6L4.6 12.2H2.4Z','̂':'M.7 -1L3 -3H5L7.3 -1H5L4 -1.8L3 -1Z'})[b]||''
    d+=`<path transform="translate(${x} 0)" d="${circuitFace[a]}${accent}"/>`
    x+=({'-':5,W:10,I:2.4,M:10,L:7.3,V:8.8,X:8.6,Y:8.8,K:8.5,R:8.5})[a]||8
    x+=1.12
  }
  return `<svg class="face" role="img" aria-label="${label}" viewBox="0 0 ${x} 10" fill="currentColor" fill-rule="evenodd" style="width:${x/10}em">${d}</svg>`
}
// Each station has a recognisable glyph even in monochrome.
const glyphs={
 fight:'M5 5l14 14M4 4l5 1-4 4zM14 18l4-4M5 19l5-5M14 10l5-5M15 5l5-1-1 5M6 14l4 4',
 elite:'M3 4l9 5 9-5-2 8-7 5-7-5zM6 16l6 5 6-5M12 9V3',
 trial:'M6 3h12v5c0 10-12 10-12 0zM6 5H2v3l5 4m11-7h4v3l-5 4M12 15v5m-5 1h10',
 boss:'M3 4l5 4 4-6 4 6 5-4v10l-4 3-1 4H8l-1-4-4-3zM6 11l4 2m4 0 4-2m-6 7v3',
 shop:'M3 10l2-6h14l2 6-2 2-3-1-4 1-4-1-3 1zM5 12v8h14v-8M9 20v-5h4v5M9 5l-1 5m7-5 1 5',
 event:'M8 8a4 4 0 1 1 6 3.5L12 13v1m0 4v.3',
 vault:'M3 10l4-6h10l4 6-9 10zM3 10h18M9 10l3-6 3 6-3 10z',
 repair:'M4 8h4V4h8v4h4v8h-4v4H8v-4H4z',
 arena:'M12 3l8 9-8 9-8-9zM2 17l20-10',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 credit:'M8 3h8l5 5v8l-5 5H8l-5-5V8zM15 9H9v6h6',
 court:'M2.5 4.5h3v13h-3zM18.5 6.5h3v13h-3zM14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0z',
 bolt:'M14 2L4 14h7l-1 8 10-12h-7z',
 heart:'M12 21L3 12V7l3-3h4l2 3 2-3h4l3 3v5z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
 paint:'M4 18l2-5L18 2l4 4L10 18l-6 3zM6 13l5 4M3 6h6M6 3v6',
 history:'M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9zM12 7v6l4 1',
 settings:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zM13 14h4v6h-4z',
 help:'M3 4h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 6v14',
 seed:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 7h.2M16 7h.2',
 check:'M3 12l6 6L21 5',reset:'M4 3h16l1 1v16l-1 1H4l-1-1V4zM8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1',
 medal:'M5 2l5 8h4l5-8m-7 0v6m6 8a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
 save:'M4 3h12l5 5v13H3V3zM7 3v6h8V3M7 20v-7h10v7',
 swing:'M3 13a10 10 0 0 1 10-10M21 11a10 10 0 0 1-10 10M3 19L19 3M8 21L21 8',
 pause:'M8 5v14m8-14v14',full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m-5 0 5-5',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',
 link:'M9 8l4-4a5 5 0 0 1 7 7l-4 4M8 9l-4 4a5 5 0 0 0 7 7l4-4M8 16l8-8'
}
export const emblem=key=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${glyphs[key]}"/></svg>`
