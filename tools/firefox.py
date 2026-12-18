"""Run a real DOM and Canvas in headless Firefox. Use a throwaway local profile."""
import subprocess,sys,tempfile,re,os
from pathlib import Path
html=Path('dist/CyberPong-Reboot.html').read_text()
body=Path('tests/firefox.js').read_text()
html=html.replace('\nrequestAnimationFrame(loop)\n','\n'+body+'\n')
assert html.count(body)==1
html=html.replace('</head>','<style>*{animation:none!important;transition:none!important}</style></head>')
html=html.replace('</body>',''.join('<img hidden src="'+img+'">' for img in set(re.findall(r'data:image/webp;base64,[a-zA-Z0-9+/=]+',html)))+'</body>')
os.environ['GSETTINGS_BACKEND']='memory'
dest=Path(sys.argv[1]).resolve()
dest.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    page=Path(tmp)/'test.html'
    page.write_text(html)
    for mode in sys.argv[2:] or ['map','branch','mobile','inventory','brief','garage','fight','run']:
        size='800,540' if mode=='run' else '412,850' if mode=='mobile' else '2560,1440' if mode=='health' else '1600,900'
        print(mode,flush=True)
        subprocess.run(['firefox','--headless','--no-remote','--profile',tmp,'--window-size='+size,
                        '--screenshot',dest/(mode+'.png'),page.as_uri()+'#'+mode],timeout=115,check=True)

