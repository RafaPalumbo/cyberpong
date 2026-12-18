"""Source for 21 right-facing opponents. The contact rail is always on the left.
The viewBox is 144 x 448. Power cells, louvers and reactors use the same metal ramp."""
from pathlib import Path
from math import cos,sin,pi
out=Path('assets/frames')
out.mkdir(parents=True,exist_ok=True)
names='porteiro vibora tank phantom sentinela orbita mute cronos morsa helice parasita atlas proxy hydra geada zero cerbero oraculo colosso matriarca arconte'.split()
colors='27fac6 b58cff ffad39 51dfff b1f554 bc8fff ff577b ffc941 ff895b 39ffd9 ff426e 62bcff bf9bff 31ffc2 a4efff ff316c ff6842 ae78ff ffa53d ff45ce 49fffa'.split()
dark='#090c22'
steel='url(#plate)'
light='#f1fbff'
def poly(d,c=None,s=dark,w=3):
    layers.append(f'<path d="M{d}Z" fill="{c or steel}" stroke="{s}" stroke-width="{w}" stroke-linejoin="bevel"/>')
def box(x,y,w,h,c,r=0):
    layers.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}"/>')
def line(d,c,w=3):
    layers.append(f'<path d="M{d}" stroke="{c}" stroke-width="{w}" fill="none"/>')
def circle(x,y,r,c,s=dark,w=3):
    layers.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{s}" stroke-width="{w}"/>')
def symmetric(fn):
    fn()
    layers.append('<g transform="translate(0 448) scale(1 -1)">')
    fn()
    layers.append('</g>')
def disc(x,y,r,shape=0):
    circle(x,y,r,steel)
    circle(x,y,r*.79,dark,a,3)
    if shape==0:
        circle(x,y,r*.59,'url(#power)',a,2)
        circle(x,y,r*.31,light,light,0)
    elif shape==1:
        poly(f'{x} {y-r*.69}l{r*.51} {r*.69} -{r*.51} {r*.69} -{r*.51} -{r*.69}',light,a,3)
    else:
        for j in range(6):
            k=j*pi/3
            line(f'{x+r*.28*cos(k)} {y+r*.28*sin(k)} L{x+r*.61*cos(k)} {y+r*.61*sin(k)}',a,5)
        circle(x,y,r*.17,light,light,0)
def armor(x,y,w,h,kind=0):
    q=min(10,h//4,w//4)
    poly(f'{x} {y+q} l{q} -{q} h{w-q*2} l{q} {q} v{h-q*2} l-{q} {q} h-{w-q*2} l-{q} -{q}')
    line(f'{x+4} {y+h-11}V{y+q}l{q-4} -{q-4}h{w-q*2}', '#bed5eb',2)
    if kind==0:
        box(x+10,y+11,w-19,h-22,dark,3);box(x+14,y+15,max(3,w-27),h-30,a,2)
        box(x+15,y+16,3,h-32,light)
    if kind==1:
        for k in range(y+13,y+h-9,11):
            line(f'{x+12} {k}l{w-25} -4',dark,6)
        box(x+w-10,y+9,4,h-18,a)
    if kind==2:
        for j in [x+9,x+w-10]:
            for k in [y+9,y+h-9]:circle(j,k,3,'#9bafc7',dark,2)
        box(x+13,y+h//2-5,w-26,9,dark)
        box(x+16,y+h//2-3,w-32,4,a)
def build(i):
    if i==0: # locking bulkhead
        armor(27,67,48,314,1)
        def half():
            armor(16,5,77,83,2);armor(74,61,40,116)
            poly('17 88H66L47 198H17');box(23,105,7,72,a)
        symmetric(half);armor(18,185,94,78,1);disc(56,224,33,1)
    elif i==1: # swept split vanes
        for j in range(6):
            y=5+j*72;w=[67,85,106,118,97,70][j]
            poly(f'14 {y+3}L{w} {y+93}L49 {y+78}L14 {y+54}')
            poly(f'24 {y+25}L{w-12} {y+82}L40 {y+58}',a,a,1)
            line(f'20 {y+4}l29 31',light)
    elif i==2: # siege treads and paired shock pads
        box(19,18,95,412,dark,14)
        for j in range(12):armor(84,18+j*34,40,32,1)
        for j in range(4):
            armor(14,4+111*j,82,107,2)
            for k in range(3):poly(f'{26+19*k} {77+j*111}h11l-7 12h-11',a,dark,1)
            box(27,21+j*111,46,8,'#ffe5aa')
        armor(18,193,98,62,1)
    elif i==3: # opal phase shards
        layers.append('<g opacity=".78">')
        for y,w,h in [(3,79,86),(86,104,53),(152,56,52),(202,90,88),(287,60,61),(360,101,83)]:
            poly(f'16 {y}l{w-20} 29 -{w//3} {h-39}L16 {y+h}', 'url(#glass)',a,2)
            box(w-21,y+33,46,3,a);box(13,y+21,27,4,light)
        layers.append('</g>')
    elif i==4: # kite shield
        poly('16 6L67 42L119 177V266L67 406L16 442')
        poly('27 53L54 78L98 186V261L54 369L27 393',dark,a,5)
        poly('37 99L74 224L37 347',a,dark,1);disc(64,224,40,1)
    elif i==5: # orbital loops
        armor(15,17,37,414)
        for y,r in [(75,33),(224,56),(373,33)]:
            circle(66,y,r,'none',steel,14);circle(66,y,r-3,'none',a,3);disc(66,y,r*.48)
        box(88,113,4,40,a);box(88,295,4,40,a)
    elif i==6: # acoustic waveform
        for j,w in enumerate([41,62,46,84,119,58,89,42,63,39]):
            armor(14,5+44*j,w,39,1)
            box(w+4,12+44*j,6,24,a)
        line('32 25V424',light,4)
    elif i==7: # double hourglass
        def half():
            armor(17,7,97,39,1);poly('18 45H107L39 210H18')
            poly('31 61H85L31 178',dark,a,4)
            poly('39 92H64L39 148',a,a,1)
        symmetric(half);disc(39,224,28)
    elif i==8: # clamp
        armor(16,62,42,324,1)
        def half():
            poly('14 4H113L128 18V131L93 165L84 65L14 54')
            box(26,14,68,10,a);armor(87,57,38,83,1)
            poly('16 138H74L56 210H16');box(22,152,9,48,a)
        symmetric(half)
    elif i==9: # spiral coil
        armor(15,8,35,432)
        for j in range(5):
            y=12+j*85
            poly(f'16 {y}C117 {y+3} 120 {y+89} 16 {y+80}L16 {y+62}Q112 {y+58} 16 {y+23}')
            line(f'24 {y+6}Q117 {y+32} 70 {y+70}',a,6)
    elif i==10: # siphon hooks
        for j in range(3):
            y=8+j*145
            poly(f'15 {y}Q153 {y+14} 69 {y+120}Q88 {y+56} 15 {y+63}')
            line(f'21 {y+10}Q115 {y+22} 83 {y+86}',a,6)
            disc(39,y+54,26)
    elif i==11: # telescoping cargo bays
        armor(21,12,43,424,1);armor(17,164,109,120,1)
        for y in [4,353]:armor(14,y,77,91)
        for y in [92,288]:armor(31,y,52,66,2)
        box(38,187,16,77,a);box(67,187,16,77,light)
    elif i==12: # folding stepped lattice
        for j in range(7):
            y=7+j*63
            x=19 if j%2 else 61
            armor(x,y,50,52,0)
            line(f'17 {y+52}H{x+21}v10',a,4)
        box(37,18,3,411,a)
    elif i==13: # triple fork
        for j in range(3):
            y=4+149*j
            poly(f'15 {y+4}L120 {y+32}L78 {y+52}V{y+85}L120 {y+111}L15 {y+140}')
            disc(51,y+71,35,2)
            line(f'24 {y+14}L98 {y+33}M24 {y+127}L98 {y+109}',a,5)
    elif i==14: # ice crystal
        for j,h in enumerate([29,66,88,43,102,54,80,33]):
            y=j*54+6
            poly(f'15 {y}l{h} -4 -{h//3} 31 -{h-h//3} 25','url(#glass)',a,3)
            line(f'16 {y+36}l{h-12} -34',light,4)
    elif i==15: # central red trinity
        poly('16 4L67 41L91 133L130 159V289L91 315L67 407L16 444')
        def half():
            poly('25 34L85 93L128 25L111 147L65 189L24 154',dark,a,4)
            line('28 51L68 88L48 103',a,7);disc(65,117,37,1)
        symmetric(half);disc(68,224,60,2);disc(68,224,29)
        box(117,189,9,69,a)
    elif i==16: # furnace claws
        for j in range(3):
            y=1+147*j
            poly(f'18 {y}L132 {y+131}L72 {y+113}L65 {y+144}L17 {y+115}')
            poly(f'23 {y+19}L101 {y+110}L24 {y+68}',a)
            line(f'30 {y+38}l25 32',light,6);disc(43,y+96,25,1)
    elif i==17: # observatory
        poly('20 5L76 116L27 213L70 334L20 443',steel,a,4)
        circle(71,224,57,'none',steel,18);circle(71,224,57,'none',a,4)
        disc(71,224,34,1)
        for y in [64,384]:disc(47,y,29)
        for y in [122,318]:box(68,y,45,6,a)
    elif i==18: # piston fortress
        box(16,24,95,394,dark)
        for y in [6,313]:
            armor(17,y,114,129,2);armor(76,y+7,48,115,1)
            box(24,y+26,11,77,a)
        armor(26,137,78,174,1);armor(12,193,127,62)
    elif i==19: # geometric blades
        for j in range(5):
            y=14+j*84
            poly(f'15 {y}L128 {y-8}L89 {y+12}L84 {y+48}L15 {y+82}')
            poly(f'25 {y+7}h68l-65 48','url(#power)',a,3)
            disc(74,y+29,19)
    else: # three independent gates
        for j in range(3):
            y=5+147*j
            poly(f'19 {y+51}l46 -50 58 22 -42 33 42 60 -58 23 -46 -55')
            line(f'24 {y+53}l41 -42 36 14M24 {y+78}l41 43 36 -10',a,6);disc(56,y+66,27,1)
    # Facing strip, dark outer keyline, bevels and energy conductor.
    box(0,0,17,448,dark,4);box(2,1,10,446,a,3);box(3,4,4,440,light)
    for y in [11,422]:box(7,y,16,14,dark);box(10,y+3,11,6,light)
for i,name in enumerate(names):
    a='#'+colors[i]
    layers=[f'''<svg xmlns="http://www.w3.org/2000/svg" width="144" height="448" viewBox="0 0 144 448">
    <defs><linearGradient id="plate"><stop stop-color="#dbecff"/><stop offset=".13" stop-color="#8295b3"/><stop offset=".38" stop-color="#415175"/><stop offset=".54" stop-color="#20233a"/><stop offset=".87" stop-color="#464668"/><stop offset="1" stop-color="#8896b6"/></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="{a}"/><stop offset=".56" stop-color="#4653a1" stop-opacity=".62"/><stop offset="1" stop-color="{a}" stop-opacity=".26"/></linearGradient>
    <radialGradient id="power"><stop stop-color="#fff"/><stop offset=".69" stop-color="{a}"/><stop offset="1" stop-color="#471e5c"/></radialGradient></defs>''']
    build(i)
    out.joinpath(name+'.svg').write_text(''.join(layers)+'</svg>')
Path('src/foes.js').write_text('export const chassis=[\n'+''.join("  ['assets/frames/"+name+".svg','#"+c+"'],\n" for name,c in zip(names,colors))+']\n')
