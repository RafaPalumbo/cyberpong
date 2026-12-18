"""Compile 21 original four-frame pixel rackets in the 16 × 48 player grid."""
from pathlib import Path
import re, zlib
from struct import pack

# Outer hull profile in half-height bands, custom joints, reactor positions.
# y=0 at top, x=0 at contact. Never mirror the rail.
hulls=[
 ('79bbbb99aa88', [9,38], [24]),       # Porteiro / interlock
 ('468bda678bd9', [10,20,27,37], []),  # Víbora / swept teeth
 ('8cddeedddcca', [5,16,31,42], [24]), # Tank / three heavy plates
 ('49a8996679ab', [13,34], [24]),      # Phantom / broken wake
 ('579abcdecc98', [8,39], [16,31]),
 ('5556789bcdef', [14,33], [24]),
 ('bbaa8677779a', [9,18,29,38], []),
 ('decba9765557', [6,41], [10,37]),
 ('ffdc76666688', [6,12,35,41], [24]),
 ('6789bc97689b', [11,23,36], []),
 ('dc9776789bde', [4,18,29,43], [24]),
 ('9bdeedca8977', [10,15,32,37], [10,37]),
 ('5aabbb6656bb', [13,16,31,34], [24]),
 ('689dba889cde', [14,33], [9,24,38]),
 ('579bd9579bdc', [8,19,28,39], []),
 ('aeddcbabdeff', [6,17,30,41], [11,24,36]),
 ('6adea89edbbb', [8,15,32,39], [6,24,41]),
 ('6789b989bdff', [12,35], [24]),
 ('afffeeeffeed', [8,12,21,26,35,39], [16,31]),
 ('5aeb889cdeff', [8,18,29,39], [14,33]),
 ('dba899aabdef', [5,16,31,42], [24])
]
assets=re.findall(r"frames/(\w+).png','#(\w+)'",Path('src/foes.js').read_text())
assert len(assets)==len(hulls)==21
dark='090d27'
lit='edffff'
def color(hexcode,light=1):
    return bytes([min(255,round(c*light)) for c in bytes.fromhex(hexcode)]+[255])
def png(w,h,pixels):
    def chunk(k,b):
        return pack('>I',len(b))+k+b+pack('>I',zlib.crc32(k+b))
    raw=b''.join(b'\0'+row for row in pixels)
    return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',pack('>IIBBBBB',w,h,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
def rect(x,y,w,h,col,light=1):
    x+=frame*16
    assert 0<=x%16<=16-w and 0<=y<=48-h
    for row in pixels[y:y+h]:row[x*4:(x+w)*4]=color(col,light)*w
for i,(name,tint) in enumerate(assets):
    profile,joints,cores=hulls[i]
    pixels=[bytearray(64*4) for _ in range(48)]
    for frame in range(4):
        for y in range(48):
            k=min(y,47-y)
            w=int(profile[k//2],16)
            if i==9:w=[8,10,12,13,12,10,8,7][(y//2)%8]
            if i==3 and (y-frame*3)%13==2:w=5
            if y in joints:w=max(5,w-2)
            rect(0,y,w,1,dark)
            if k:
                rect(2,y,w-3,1,tint,.45 if k<5 else .65)
                if w>7:rect(5,y,w-7,1,'252248')
                if w>=10 and y not in joints:rect(w-2,y,1,1,tint,.87)
                if y in joints:rect(3,y,w-3,1,dark)
                if y-1 in joints:rect(3,y,w-4,1,tint)
                if k%10==frame*2:rect(2,y,w-3,1,lit)
                if i in (1,9,14,16,20) and w>=9:rect(w-4,y,1,1,tint)
                if i in (2,8,11,18) and w>9 and k%4==2:rect(6,y,w-8,1,tint,.74)
        for cy in cores:
            cx=7 if i not in (15,17,18) else 8
            rect(cx-3,cy-4,6,8,dark)
            rect(cx-2,cy-3,4,6,tint)
            rect(cx-1,cy-2,2,4,lit,1 if frame!=2 else .82)
        if not cores:
            for y in (6,16,24,31,41):
                rect(4,y-1,3,3,dark);rect(4,y,3,1,lit if frame==1 else tint)
        rect(0,0,3,48,tint)
        rect(0,1,1,46,lit)
    assert len({b''.join(r[64*j:64*j+64] for r in pixels) for j in range(4)})==4
    Path('assets/frames/'+name+'.png').write_bytes(png(64,48,pixels))

