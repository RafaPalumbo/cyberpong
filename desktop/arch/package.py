"""Cross-package the local PKGBUILD without requiring pacman on the build host.
On Arch, the same PKGBUILD can instead be run directly with makepkg.
"""
import gzip,hashlib,os,platform,subprocess,tarfile,tempfile,time
from pathlib import Path

here=Path(__file__).resolve().parent
dist=here.parents[1]/'dist'
dist.mkdir(exist_ok=True)
assert platform.machine()=='x86_64'
timestamp=int(os.environ.get('SOURCE_DATE_EPOCH',time.time()))
def digest(path,algorithm='sha256'):
    return hashlib.new(algorithm,path.read_bytes()).hexdigest()
def run(args,**kwargs):
    return subprocess.run(args,check=True,**kwargs)
with tempfile.TemporaryDirectory() as directory:
    root=Path(directory)
    pkg=root/'pkg'
    src=root/'src'
    pkg.mkdir()
    src.mkdir()
    env=dict(os.environ,startdir=str(here),srcdir=str(src),pkgdir=str(pkg))
    bash=['bash','-ec']
    fields=run(bash+['source "$startdir/PKGBUILD"; printf "%s\\n" "$pkgname" "$pkgver-$pkgrel" "$pkgdesc" "$url" "${arch[0]}" "${depends[@]}"'],env=env,capture_output=True,text=True).stdout.splitlines()
    name,version,desc,url,arch,*deps=fields
    run(bash+['source "$startdir/PKGBUILD"; (build); (check); (package)'],env=env,cwd=here)
    files=sorted(pkg.rglob('*'))
    size=sum(p.stat().st_size for p in files if p.is_file())
    common=f"pkgname = {name}\npkgbase = {name}\npkgver = {version}\n"
    author=f"packager = Cyber Pong Reboot local build\nbuilddate = {timestamp}\n"
    info=common+f"pkgdesc = {desc}\nurl = {url}\n"+author+f"size = {size}\narch = {arch}\nxdata = pkgtype=pkg\n"
    (pkg/'.PKGINFO').write_text(info+''.join(f"depend = {lib}\n" for lib in deps))
    build='format = 2\n'+common+f"pkgarch = {arch}\npkgbuild_sha256sum = {digest(here/'PKGBUILD')}\n"+author
    (pkg/'.BUILDINFO').write_text(build+'builddir = /build\nstartdir = /build/desktop/arch\nbuildtool = cyberpong-package\nbuildtoolver = 1.0-1\n')
    manifest=['#mtree']
    files=[pkg/'.PKGINFO',pkg/'.BUILDINFO']+files
    for p in files:
        d=p.is_dir()
        mode='755' if d or p.parent==pkg/'usr/bin' else '644'
        line=f"./{p.relative_to(pkg)} type={'dir' if d else 'file'} uid=0 gid=0 mode={mode} time={timestamp}"
        if not d:line+=f" size={p.stat().st_size} md5digest={digest(p,'md5')} sha256digest={digest(p)}"
        manifest.append(line)
    (pkg/'.MTREE').write_bytes(gzip.compress(('\n'.join(manifest)+'\n').encode(),mtime=0))
    files.insert(2,pkg/'.MTREE')
    def normalize(item):
        item.uid=item.gid=0
        item.uname=item.gname='root'
        item.mtime=timestamp
        item.mode=0o755 if item.isdir() or item.name.startswith('usr/bin/') else 0o644
        return item
    raw=root/'payload.tar'
    with tarfile.open(raw,'w',format=tarfile.USTAR_FORMAT) as t:
        for p in files:t.add(p,arcname=str(p.relative_to(pkg)),recursive=False,filter=normalize)
    out=dist/f'{name}-{version}-{arch}.pkg.tar.zst'
    run(['zstd','-qf','-13',raw,'-o',out])
    unpack=root/'verify'
    unpack.mkdir()
    run(['tar','--zstd','-xf',out,'-C',unpack])
    for p in files:
        if p.is_file():assert digest(p)==digest(unpack/p.relative_to(pkg))
    run(['desktop-file-validate',unpack/f'usr/share/applications/{name}.desktop'])
    run([unpack/'usr/bin'/name,'--self-test'],cwd=unpack)
    print(out,digest(out))

