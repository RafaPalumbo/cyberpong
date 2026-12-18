// Seven-row lettering, with accents on a separate two-pixel cap line.
const abc={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f',' ':'00000000000000',
 '0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202',
 '5':'1f101e0101011e','6':'0710101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01011e'
}
export function lettering(s){
  let d='',x=0
  for(const l of s.toUpperCase()){
    const [a,b]=l.normalize('NFD')
    const rows=(abc[a]||abc[' ']).match(/../g).map(x=>parseInt(x,16))
    if(b==='\u0301')d+=`M${x+2} 0h1v-1h1v-1h-1v1h-1Z`
    if(b==='\u0303')d+=`M${x} -1h1v-1h2v1h1v-1h1v1h-1v1h-2v-1h-1v1h-1Z`
    if(b==='\u0327')d+=`M${x+2} 7h1v2h-2v-1h1Z`
    rows.forEach((row,y)=>{for(let i=0;i<5;i++)if(row&(16>>i))d+=`M${x+i} ${y}h1.34v1.08h-1.34Z`})
    x+=a===' '?4:7
  }
  return `<svg role="img" aria-label="${s}" class="letters" viewBox="0 0 ${x-1.6} 7.1" style="width:${(x-1.6)/7.1}em"><path d="${d}" fill="currentColor"/></svg>`
}
const art={
 paint:'M12 1h3v3h-1v2h-2v2h-2v2H7v3H6v1H4v1H0v-2h1v-3h1V9h2V8h2V6h2V4h2V2h2ZM3 11v2h2v-2Z',
 play:'M4 1h2v1h2v2h2v1h2v2h2v2h-2v2h-2v1H8v2H6v1H4Z',
 chip:'M4 0h2v2h4V0h2v2h2v2h2v2h-2v4h2v2h-2v2h-2v2h-2v-2H6v2H4v-2H2v-2H0v-2h2V6H0V4h2V2h2ZM4 4v8h8V4ZM6 6h4v4H6Z',
 history:'M5 1h7v1h2v2h1v8h-1v2h-2v1H5v-1H3v-2H2v-2h2v2h2v1h5v-1h2V5h-1V4h-1V3H6v1H4v2h2v2H0V2h2v2h1V2h2ZM7 5h2v3h2v2H7Z',
 settings:'M6 0h4v2h2V1h2v2h1v2h-1v1h2v4h-2v1h1v2h-1v2h-2v-1h-2v2H6v-2H4v1H2v-2H1v-2h1v-1H0V6h2V5H1V3h1V1h2v1h2ZM6 5v1H5v4h1v1h4v-1h1V6h-1V5Z',
 help:'M4 1h8v1h2v2h1v8h-1v2h-2v1H4v-1H2v-2H1V4h1V2h2ZM6 4v1H5v2h2V6h2v1H8v1H7v2h2V9h1V8h1V5h-1V4ZM7 11v2h2v-2Z',
 sound:'M1 5h3V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H1ZM10 5h1v1h1v4h-1v1h-1ZM12 2h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1Z',
 mute:'M1 5h3V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H1ZM10 5h2v2h1V5h2v2h-1v2h1v2h-2V9h-1v2h-2V9h1V7h-1Z',
 full:'M1 1h5v2H3v3H1ZM10 1h5v5h-2V3h-3ZM1 10h2v3h3v2H1ZM13 10h2v5h-5v-2h3Z',
 back:'M6 2h2v2H6v2H4v1h11v2H4v1h2v2h2v2H6v-1H5v-1H4v-1H3v-1H2V9H1V7h1V6h1V5h1V4h1V3h1Z',
 pause:'M3 2h4v12H3ZM9 2h4v12H9Z',
 medal:'M3 0h10v2h3v6h-2v2h-3v1H9v2h3v2H4v-2h3v-2H5v-1H2V8H0V2h3ZM2 4v3h2V4Zm10 0v3h2V4Z',
 lock:'M5 1h6v1h1v5h2v8H2V7h2V2h1ZM6 3v4h4V3Zm1 6v4h2V9Z',
 shop:'M1 2h14v2h1v4h-2v7H2V8H0V4h1ZM4 9v4h5V9ZM3 4v2h2V4Zm4 0v2h2V4Zm4 0v2h2V4Z',
 repair:'M6 1h4v5h5v4h-5v5H6v-5H1V6h5Z',
 bolt:'M8 0h5L9 6h5L5 16l2-7H2Z',
 seed:'M4 2h8v2h2v10H4v-2H2V4h2ZM5 5v6h6V5ZM7 7h2v2H7Z'
}
export const icon=name=>`<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${art[name]||art.bolt}"/></svg>`
