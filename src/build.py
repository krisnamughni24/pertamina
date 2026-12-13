# Builds ../index.html, one self-contained page, from the parts in this folder. Run from src/: python3 build.py
import json
import base64,re,subprocess
A=open('base/app.js').read()
def cut(a,b): i=A.index(a); return A[i:A.index(b,i)]
m=open('main.js').read()
ROOT="const root=document.documentElement,nf=n=>n.toLocaleString('id-ID');\n";assert m.count(ROOT)==1
m=m.replace(ROOT,ROOT+open('frame.js').read(),1)
charts=cut('/* Charts at true pixel size */','const ro=new ResizeObserver')
lib=cut('const T=THREE,cv=','/* Scenes */')
lib=lib.replace("SC.add(g)","SC.add(g)")
lib=lib.replace("left:-27,right:27,top:27,bottom:-27,near:1,far:130","left:-33,right:33,top:33,bottom:-33,near:1,far:150")
stage=open('stage.js').read().replace('@@LAB@@',open('lab.js').read()).replace('@@PHOTO@@',base64.b64encode(open('assets/queue.webp','rb').read()).decode())
for k,v in dict(STAGE=stage,CHARTS=charts,LIB=lib,ISLAND=open('island.js').read(),LOOP=open('life.js').read()+open('loop.js').read()+open('road.js').read()).items():
    assert m.count('@@'+k+'@@')==1,k; m=m.replace('@@'+k+'@@',v)
m=m.rstrip();assert m.endswith('}');m=m[:-1]+open('live.js').read().replace('@@LIVEKEY@@',json.dumps(json.load(open('live_key.json')),separators=(',',':')))+'\n}\n'
m=m.replace('const GRPX=0;\n','').replace("const bukti=i=>i===7;\n",'')
open('app.js','w').write(m)  # intermediate, git-ignored
subprocess.run(['python3','mk_sheet.py'],check=True)
h=open('head.html').read().replace('</head>','<style>\n'+open('stage.css').read()+'</style>\n</head>',1).replace('@@LOGO@@',base64.b64encode(open('assets/logo3.webp','rb').read()).decode()).replace('@@CONTOUR@@',base64.b64encode(open('assets/contour.svg','rb').read()).decode())
sh=open('sheet.html').read(); k='<button class="t" id="nb"'; assert sh.count(k)==1
import viewer; sh=viewer.apply(sh); m=m.replace('const SVT=0;',viewer.JS,1)
sh=sh.replace(k,'<button id="film" aria-pressed="false" aria-label="Putar sebagai film"><svg viewBox="0 0 24 24"><path class="a" d="M7 5l12 7-12 7z" fill="currentColor"/><path class="b" d="M8 5v14M16 5v14" stroke-width="3"/></svg></button>\n'+k)
import re as _re; sh=_re.sub(r'<button class="t" id="nb".*?</button>\n?','',sh,count=1,flags=_re.S).replace('<div id="note" hidden></div>\n','',1); assert 'id="nb"' not in sh and 'id="note"' not in sh
from fxcss import fx_css
import hashlib
out=fx_css(h+sh+'<style>\n'+open('gd.css').read()+'</style>\n'+'<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n<script>\n'+m+'</script>\n</body>\n</html>\n')
# build id: the page polls version.json and updates itself when a newer build is deployed
assert out.count('@@BUILD@@')==1;bid=hashlib.sha1(out.encode()).hexdigest()[:12];out=out.replace('@@BUILD@@',bid)
open('../index.html','w').write(out);open('../version.json','w').write(json.dumps({'v':bid})+'\n')
print(subprocess.run(['node','--check','app.js'],capture_output=True,text=True).stderr[:800] or 'ok')
