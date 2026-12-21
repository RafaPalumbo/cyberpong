"""Run a real DOM and Canvas in headless Firefox. Use a throwaway local profile."""
import subprocess,sys,tempfile,re,os
from pathlib import Path
html=Path('dist/CyberPong-Reboot.html').read_text()
body=Path('tests/firefox.js').read_text()
html=html.replace('\nrequestAnimationFrame(loop)\n','\n'+body+'\n')
assert html.count(body)==1
cursor=os.getenv('CP_MOTION','')
if not cursor:html=html.replace('</head>','<style>*{animation:none!important;transition:none!important}</style></head>')
html=html.replace('</body>',''.join('<img hidden src="'+img+'">' for img in set(re.findall(r'data:image/(?:webp|png|svg\+xml);base64,[a-zA-Z0-9+/=]+',html)))+'</body>')
os.environ['GSETTINGS_BACKEND']='memory'
dest=Path(sys.argv[1]).resolve()
dest.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    (Path(tmp)/'user.js').write_text('user_pref("datareporting.healthreport.uploadEnabled", false);\nuser_pref("toolkit.telemetry.enabled", false);')
    page=Path(tmp)/'test.html'
    page.write_text(html)
    for mode in sys.argv[2:] or 'home saved setup diff map branch sector brief boss fight health empty high ready armed discharge multi maxchips volt still refused inventory pause bag prefs manual wardrobe returned shop trade bought loot vault replace event repair settings codex garage history badges help victory loss run'.split():
        size=os.getenv('CP_VIEWPORT','800,540' if mode.startswith('run') else '1920,1080')
        print(mode,flush=True)
        subprocess.run(['firefox','--headless','--no-remote','--profile',tmp,'--window-size='+size,
                        '--screenshot',dest/(mode+'.png'),page.as_uri()+'?'+cursor+'#'+mode],timeout=240,check=True)

        mark=subprocess.check_output(['magick',dest/(mode+'.png'),'-format','%[hex:p{0,0}]','info:'])
        if mark.startswith(b'E000CF'):raise RuntimeError('Inspect '+mode+'.png')
