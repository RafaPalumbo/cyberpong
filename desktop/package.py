"""Build x86-64 ELF, direct-run Type 2 AppImage and web distributions."""
from hashlib import sha256
from pathlib import Path
from struct import pack, unpack_from
from subprocess import run, check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED
import sys, json

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT/'dist'
APP = OUT/'CyberPong-Reboot-x86_64.AppImage'
NAME = 'cyber-pong-reboot'
DESKTOP = ROOT/'desktop'
LIBS = ('webkit2gtk-4.1.so.0 gtk-3.so.0 glib-2.0.so.0 gobject-2.0.so.0 '
        'javascriptcoregtk-4.1.so.0 gdk_pixbuf-2.0.so.0 json-glib-1.0.so.0 '
        'cairo.so.2 gdk-3.so.0').split()


def compile_host(out, *flags):
    run(['gcc', '-O2', '-Wall', '-Wextra', '-Werror', '-fPIE', '-pie', '-s',
         '-Wl,-z,relro,-z,now', *flags, '-o', out, 'desktop/linux.c',
         *['-l:lib'+lib for lib in LIBS]], cwd=ROOT, check=True)


def metadata(block):
    if not 0 < len(block) <= 8192:
        raise ValueError('Expected a single metadata block')
    return pack('<H', 0x8000 | len(block)) + block


def squashfs(files):
    """Write a flat SquashFS v4, all regular files, no fragments or compression.
    First extent must be the checked web page for the no-FUSE runtime.
    Inodes and directory each occupy one metadata block in this fixed layout.
    """
    assert next(iter(files)) == 'index.html'
    block, no_table = 131072, (1 << 64)-1
    body = bytearray(96)
    offsets = {}
    for name, data in files.items():
        offsets[name] = len(body)
        body.extend(data)
    children = bytearray()
    directory = bytearray(pack('<III', len(files)-1, 0, 2))
    for num, name in enumerate(sorted(files), 2):
        data = files[name]
        tag = name.encode('ascii')
        directory += pack('<HhHH', 32+len(children), num-2, 2, len(tag)-1)+tag
        mode = 0o755 if name == 'AppRun' else 0o644
        children += pack('<4H6I', 2, mode, 0, 0, 0, num, offsets[name], 0xffffffff, 0, len(data))
        for i in range(0, len(data), block):
            children += pack('<I', (1 << 24) | min(block, len(data)-i))
    root = pack('<4H4I2HI', 1, 0o755, 0, 0, 0, 1, 0, 2, len(directory)+3, 0, 1)
    inodes_at = len(body)
    body += metadata(root+children)
    dir_at = len(body)
    body += metadata(directory)
    uid_at = len(body)
    body += metadata(pack('<I', 0))
    index_at = len(body)
    body += pack('<Q', uid_at)
    body[:96] = pack('<5I6H8Q', 0x73717368, len(files)+1, 0, block, 0,
                     1, 17, 0xA1B, 1, 4, 0, 0, len(body), index_at, no_table,
                     inodes_at, dir_at, uid_at, no_table)
    body += bytes(-len(body) % 4096)
    return body


def linux(html):
    compile_host(OUT/'CyberPong')
    compile_host(OUT/'AppRun', '-DCP_IMAGE', '-DPAGE_SIZE_BYTES='+str(len(html)),
                 '-DPAGE_DIGEST="'+sha256(html).hexdigest()+'"')
    elf = (OUT/'AppRun').read_bytes()
    assert elf[:6] == b'\x7fELF\x02\x01' and unpack_from('<H', elf, 18)[0] == 62
    size, count = unpack_from('<HH', elf, 58)
    assert unpack_from('<Q', elf, 40)[0] + size*count == len(elf)
    icon = (DESKTOP/(NAME+'.png')).read_bytes()
    files = {'index.html': html, 'AppRun': elf, NAME+'.png': icon,
             NAME+'.desktop': (DESKTOP/(NAME+'.desktop')).read_bytes(), '.DirIcon': icon}
    APP.write_bytes(elf[:8]+b'AI\x02'+elf[11:]+squashfs(files))
    APP.chmod(0o755)
    assert int(check_output([APP,'--appimage-offset'])) == len(elf)
    with TemporaryDirectory() as tmp:
        run([APP,'--appimage-extract'], cwd=tmp, check=True)
        dest = Path(tmp)/'squashfs-root'
        for name, data in files.items():
            assert (dest/name).read_bytes() == data
        for binary in [dest/'AppRun', OUT/'CyberPong', APP]:
            run([binary,'--self-test'], cwd=tmp, check=True)
    with ZipFile(OUT/'CyberPong-Linux-x64.zip','w',ZIP_DEFLATED) as z:
        z.write(OUT/'CyberPong', 'CyberPong')
        z.write(DESKTOP/'README.md', 'LEIA-ME.md')
        z.write(DESKTOP/(NAME+'.png'), NAME+'.png')


def netlify():
    # Use the same static resources as the service worker. No native code.
    sw = (ROOT/'sw.js').read_text()
    resources = json.loads(sw.split('resources=',1)[1].splitlines()[0])
    with ZipFile(OUT/'CyberPong-Netlify.zip','w',ZIP_DEFLATED) as z:
        for name in ['sw.js',*resources]:
            z.write(ROOT/name, name)


if __name__ == '__main__':
    run([sys.executable, ROOT/'build.py'], check=True)
    netlify()
    if '--web-only' not in sys.argv:
        linux((OUT/'CyberPong-Reboot.html').read_bytes())

