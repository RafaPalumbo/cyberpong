"""Compile the original pixel motifs to small, nearest-neighbour sprite atlases."""
from pathlib import Path
from struct import pack
import zlib
from math import sin, cos, pi
out=Path('assets/sprites')
out.mkdir(parents=True,exist_ok=True)
def sheet(w,h):
    global W,H,data
    W,H=w,h
    data=[bytearray(w*4) for _ in range(h)]
def rgb(col,f=1):
    return bytes([min(255,int(x*f)) for x in bytes.fromhex(col)]+[255])
def rect(x,y,w,h,col,f=1):
    x+=X;y+=Y
    assert x>=0 and y>=0 and x+w<=W and y+h<=H,(x,y,w,h)
    px=rgb(col,f)*w
    for j in range(y,y+h):data[j][x*4:(x+w)*4]=px
def save(name):
    def chunk(tag,b):
        return pack('>I',len(b))+tag+b+pack('>I',zlib.crc32(tag+b))
    raw=b''.join(b'\0'+row for row in data)
    out.joinpath(name+'.png').write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',pack('>IIBBBBB',W,H,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b''))
dark='090d27'
lit='edffff'
teal='40fced'
hues=['ff577b','45cfff','ffdc51','62ffac','ff9748','bb83ff','ff64d5','3deee5']
# Icon rows, one byte per scanline. Add channel-specific contacts and trace marks.
motifs=[
'0c1e3cf8f81e3c78','183c5affff5a3c18','083c3e7e7eff7e3c','995a3cff3c5a9900','03070f1e3c7814a2','003c42a5a5423c00','01071f7ffc303000','00183c7eff183c18','db667e3c3c7e66db','000c1efefe1e0c00',
'00c3663c7e665a42','0066666666666600','7effffdbdb7e3c18','7e42425a5a427e00','0066ffff7e3c1800','183c3c3c3c3c3c18','18187effff7e1818','3c4299a5a599423c','183c7edbff7e2418','7eff99bda57e3c18',
'3c4299bda581423c','183c24243c3c3c00','060c183e7c183060','4218245aff245a00','1818185a3c181800','3366ccff3366cc00','2418ff18187e3c18','815a3c7e7e3c5a81','663cdb7e7edb3c66','5aa53cffff3ca55a',
'00183c7edb181818','183c7edb7e3c1800','00666c1830666600','00030b1b5bdbdb00','3c427e66667e3c18','003c6699bda57e3c','3c7e5a3c18183c7e','7effc3dbdbc37eff','083e7f3e7cfe7c10','183c7effdb7e3c00',
'003c66dbdb663c00','18183c7eff3c1818','81423c7e7e3c4281','1830781c38700c18','3c66c3dbffdb7e00','7e81bd99817e1818','183c7e7e3c7e3c18','814224ff3c244281','183c66dbdb663c18','7e42422418183c18',
'003c7ec3db7e3c00','003c66460c183060','00183c6666ffff00','00000cfefe0c0000','7e423c18183c427e','0066331818336600','003c429981423c00','081c3e08107c3810','003c7effdbffffa5','3c4ac1ff22993c18',
'003366cccc663300','0066243c18181800','386cc6db63361c00','7e667e7e665a7e00','0000183c3c180000','7e427e425a7e3c18','00669966ff669966','00366cdbdb366c00','00183c6666dbff00','18247edbff7e2418',
'81423c5a5a3c4281','7e42425a4242427e','0063331b1b336300','003c7edbdb187e00','006060787e786000','0000187eff181800','7e425a665a7e3c18','001b366ccc6c361b','81423cdbdb3c4281','3c66dbff7e5a5a00']
sheet(240,192)
for i,m in enumerate(motifs):
    X,Y=i%10*24,i//10*24
    a=hues[i//10]
    for j in [5,10,15]:
        rect(j,0,3,24,a,.65);rect(0,j,24,3,a,.65)
    rect(2,4,20,16,a);rect(4,2,16,20,a)
    rect(3,4,18,16,dark);rect(4,3,16,18,dark)
    rect(5,5,14,14,a,.29);rect(6,6,12,12,dark)
    rect(5,3,7,1,lit);rect(17,19,2,1,lit)
    for j in range(4):
        if (i%10+1)&(1<<j):rect(4+j*4,21,2,1,lit)
    for y,row in enumerate(bytes.fromhex(m)):
        for x in range(8):
            if row&(128>>x):
                rect(8+x,9+y,1,1,a,.55);rect(8+x,8+y,1,1,lit if y<3 else a)
save('chips')
# Robot portraits built from unique helmet profiles, fins, eyes, masks and crests.
sheet(32*4,32*21)
for i in range(21):
    for frame in range(4):
        X,Y=frame*32,i*32
        a=['2dffba','b583ff','ff9c44','45cfff','99ff79','ab96ff','ff6368','fbee74','ff9e51','26edb6','ff5196','8ed8ff','a485ff','81ff9d','aefaff','ff255c','ff783c','c667ff','ffe369','ff43c4','48ffea'][i]
        def pair(x,y,w,h,c,f=1):
            rect(x,y,w,h,c,f);rect(32-x-w,y,w,h,c,f)
        def bar(y,w,h,c,f=1):rect(16-w,y,w*2,h,c,f)
        boss=i>=15
        metal='495179' if not boss else '683471'
        for y in range(5,28):
            w=min(11,6+y-5,5+(28-y)//2)+(i%3-1)
            if i%4==2:w=min(13,w+2)
            bar(y,w,1,dark);bar(y,w-1,1,metal,.7 if y<16 else .42)
            if y<13:bar(y,w-2,1,a,.45 if y>7 else .75)
        for j in range(8):
            x=[3+j//2,8-j//2,2,9-j,6+j//2][i%5]
            pair(x,3+j+(i%3)*2,2+j//4,1,metal)
            pair(x,3+j+(i%3)*2,1,1,a)
        if boss:
            for j in range(7):
                pair(1+j,1+j*2,2+j//2,2,a,.92)
                bar(j,1+j//2,1,a)
        pair(2,13,4,8,dark);pair(3,13,2,6,a,.6)
        pair(3,14+frame,2,2,lit)
        bar(12,10,7,dark);bar(13,11,3,dark)
        bar(8,2+i%3,3,dark);bar(8,1+i%3,2,a);bar(8,1,1,lit)
        if i%4==0:
            bar(13,4,5,a);bar(14,2,3,lit);bar(14,1,3,dark)
        else:
            for j in range(6):
                y=14+([0,j//2,0,2-j//2][i%4])
                pair(j+7,y,1,1 if frame==3 else 2,a)
                if frame!=3:pair(j+7,y,1,1,lit)
        bar(20,5+i%3,4,dark)
        for j in range(3):pair(10+j*2,20,1,1+(j+i)%3,a,.85)
        bar(25,3,1,a,.75)
        if boss:pair(4,22,2,6,a);pair(2,26,2,3,lit)
save('rivals')
sheet(16*4,48*5)
for i in range(5):
    for frame in range(4):
        X,Y=16*frame,48*i
        a=[teal,'74a4ff','ffcf47','ff5ed8','ff6355'][i]
        for y in range(1,47):
            k=min(y,47-y)
            x=[5 if k>9 else 3+k//3,2 if k>4 else 6-k,10-k%9 if k<18 else 8,4 if 3<k<15 else 8,11-k//2][i]
            x=max(1,x)
            rect(x,y,15-x,1,dark)
            rect(x+1,y,13-x,1,a,.45 if k<5 else .65)
            if x<9:rect(x+2,y,9-x,1,'252248')
            rect(12,y,2,1,a)
            if k>3:rect(14,y,1,1,lit)
            if k%10==frame*2:rect(x,y,14-x,1,lit)
        rect(6,20,6,8,dark);rect(7,21,4,6,a);rect(8,22,2,4,lit)
save('paddles')
sheet(32*8,32)
for frame in range(8):
    X,Y=32*frame,0
    for j in range(16):
        theta=j*pi/8
        r=(frame+1)*(1.8 if j%2 else 1.25)
        size=3 if frame<3 else 2 if frame<5 else 1
        rect(int(16+cos(theta)*r),int(16+sin(theta)*r),size,size,lit if frame<3 else teal if j%2 else 'ff589e')
save('spark')
