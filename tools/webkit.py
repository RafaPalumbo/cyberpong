"""Exercise the portable code on Linux in a temporary WebKitGTK host.
Run from project root in a graphical session. Does not modify the release binary.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import os
import re
import select
import subprocess as sp
import sys

sys.path.insert(0, 'desktop')
from package import LIBS

def prepare(folder):
    html = Path("dist/CyberPong-Reboot.html").read_text()
    tests = Path("tests/firefox.js").read_text().replace("location.hash.slice(1)", "window.mode")
    tests = tests.replace("const scene=testMode.split", "if(testMode==='audio')return;const scene=testMode.split")
    tests += "\n" + Path("tests/offline-audio.js").read_text()
    tests += """
    window.addEventListener('load',async()=>{
      const send=row=>host.postMessage('QA '+JSON.stringify(row))
      if(window.mode==='audio'){
        try{send({music:await verifyMix()})}catch(e){send({error:String(e)})}
        return
      }
      const failure=document.querySelector('body>pre')
      send({screen:ui.screen,error:failure?.textContent,cues:JSON.parse(document.body.dataset.cues||'null')})
    })
    """
    html = html.replace("\nrequestAnimationFrame(loop)\n", "\n"+tests+"\n")
    assert html.count(tests) == 1
    images = set(re.findall(r'data:image/(?:webp|png|svg\+xml);base64,[a-zA-Z0-9+/=]+',html))
    html = html.replace("</body>", "".join('<img hidden src="'+s+'">' for s in images)+"</body>")
    (folder/"tests.html").write_text(html)
    # Replace the profile bridge with one-shot reporting in this host only.
    source = Path("desktop/linux.c").read_text().replace('dist/CyberPong-Reboot.html',str(folder/"tests.html"))
    source = source.replace('if(!strcmp(s,"fullscreen"))',
                            'if(!strncmp(s,"QA ",3)){puts(s);fflush(stdout);}else if(!strcmp(s,"fullscreen"))')
    source = source.replace('    char *init=bootstrap();\n    const char *src=',
                            '    char *init=g_strdup_printf("window.mode=\\x27%s\\x27;",argv[2]);\n    const char *src=')
    (folder/"linux.c").write_text(source)
    sp.run(["gcc","-O2","-Idesktop","-o",folder/"tests",folder/"linux.c",*["-l:lib"+lib for lib in LIBS]],check=True)

def check(folder, name):
    assert re.fullmatch('[a-z0-9-]+',name)
    env = {**os.environ, **{"XDG_"+key+"_HOME":str(folder/name/key) for key in ("DATA","CACHE","CONFIG")}}
    with sp.Popen([folder/"tests","--software",name],env=env,stdout=sp.PIPE) as proc:
        try:
            if not select.select([proc.stdout],[],[],300 if name.startswith("run") else 100)[0]:
                raise TimeoutError(name)
            line = proc.stdout.readline().decode().strip()
            assert line.startswith("QA "), (name,line)
            result = json.loads(line[3:])
            assert not result.get("error"), (name,result)
            print(name,json.dumps(result,ensure_ascii=False),flush=True)
            return result
        finally:
            proc.terminate()

if __name__ == "__main__":
    with TemporaryDirectory() as tmp:
        folder=Path(tmp)
        prepare(folder)
        scenes=sys.argv[1:] or ["hydra-14","hydra-86","hydra-14-replay","audio","run-audio","run-history"]
        results={name:check(folder,name) for name in scenes}
        if 'hydra-14-replay' in results and 'hydra-14' in results:
            assert results['hydra-14-replay']==results['hydra-14']
        if 'hydra-86' in results and 'hydra-14' in results:
            assert results['hydra-86']['cues']['expected']!=results['hydra-14']['cues']['expected']
