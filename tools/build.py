import json,os,sys,base64,subprocess,urllib.parse,re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,ROOT+'/tools')
import parse
VOICES=json.load(open(ROOT+'/tools/voices.json'))
import hashlib
def mp3(v,t,tag):
    return ROOT+'/cache/mp3/'+hashlib.sha1(f"{VOICES[v]['voice']}|{tag}|{t}".encode()).hexdigest()[:20]+'.mp3'
U=parse.parse();A=parse.audio_list(U)
src=lambda n:open(ROOT+'/src/'+n,encoding='utf-8').read()
css=src('app.css')
js='\n'.join(src(n) for n in ['01-core.js','02-audio.js','fx.js','chars.js','03-lesson.js','04-steps.js','05-games.js','09-methods.js','07-ai.js','06-screens.js','08-main.js'])
toons=json.load(open(ROOT+'/content/toons.json'))
for t in toons:t['url']='https://www.youtube.com/results?search_query='+urllib.parse.quote_plus(t.pop('q'))
vs=json.load(open(ROOT+'/cache/vsamples.json')) if os.path.exists(ROOT+'/cache/vsamples.json') else []
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
# audio per day
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
per={};miss=0
def need(day,v,t):
    global miss
    k=v+'|'+t
    if k in per.setdefault(day,{}):return
    pn,ps=mp3(v,t,'n'),mp3(v,t,'s')
    if not(os.path.exists(pn) and os.path.exists(ps)):miss+=1;return
    per[day][k]={'n':b64(pn),'s':b64(ps)}
for u in U:
    for d in u['days']:
        n=d['n'];per.setdefault(n,{})
        for it in d['items']+d['sents']:need(n,it['v'],it['en'])
        for l in d['dialog']:need(n,l['v'],l['en'])
        for l in d.get('story',[]):need(n,l['v'],l['en'])
        if d.get('tell'):
            for x in d['tell']['lines']:need(n,'N',x)
        for g in d['gaps']:need(n,g['v'],g['full'])
        if d['tip']:
            for e in d['tip']['ex']:
                if len(e)>2:need(n,e[2],e[0])
for sc in parse.SCENES:
    for t in sc['turns']:
        need(sc['day'],sc['v'],t['en'])
        for o in t['opts']:
            if o['ok']:need(sc['day'],'N',o['en'])
            if o.get('re'):need(sc['day'],sc['v'],o['re']['en'])
tw={}
for t in toons:
    for w in t['words']:
        p=mp3('R',w[0],'n')
        if os.path.exists(p):tw['R|'+w[0]]={'n':b64(p),'s':b64(mp3('R',w[0],'s'))}
per[1].update(tw)
html=src('index.tpl.html').replace('/*CSS*/',css).replace('/*COURSE*/',J(U)).replace('/*TOONS*/',J(toons)).replace('/*VSAMPLES*/',J(vs)).replace('/*SCENES*/',J(parse.SCENES))
out=ROOT+'/dist';os.makedirs(out+'/audio',exist_ok=True)
single='--single' in sys.argv
if single:
    allaud={}
    for d in per.values():allaud.update(d)
    h=html.replace('/*AUDINLINE*/','<script type="application/json" id="aud">'+J(allaud)+'</script>').replace('/*JS*/',js)
    open(out+'/single.html','w',encoding='utf-8').write(h)
h=html.replace('/*AUDINLINE*/','').replace('/*JS*/',js)
open(out+'/index.html','w',encoding='utf-8').write(h.replace('<!--PWA-->',''))
# версия для GitHub Pages: ярлык на экран и работа без интернета
import shutil
pg=ROOT+'/docs';os.makedirs(pg+'/audio',exist_ok=True)
pw='<link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="icon-192.png">'
reg="<script>if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>"
open(pg+'/index.html','w',encoding='utf-8').write(h.replace('<!--PWA-->',pw).replace('</body>',reg+'\n</body>'))
for f in ['sw.js','manifest.json','icon-192.png','icon-512.png']:shutil.copy(ROOT+'/src/'+f,pg+'/'+f)
open(pg+'/.nojekyll','w').write('')
tot=0
for n,d in per.items():
    s=J(d);tot+=len(s);open(f'{out}/audio/d{n}.json','w').write(s);open(f'{ROOT}/docs/audio/d{n}.json','w').write(s)
print('index',len(h.encode())//1024,'KB; audio',tot//1024,'KB; missing clips',miss)
