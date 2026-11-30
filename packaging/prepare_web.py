"""Готовит офлайн-копию приложения для APK и .exe из готового сайта docs/.
Что делает: убирает PWA и service worker, встраивает шрифты в файл,
убирает личное имя по умолчанию и добавляет платформенный скрипт.
Запуск: python3 packaging/prepare_web.py android|windows"""
import os, re, sys, json, base64, shutil, urllib.request, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
target = sys.argv[1]
OUT = os.path.join(ROOT, 'packaging', 'build', 'web-' + target)
CACHE = os.path.join(ROOT, 'cache', 'fonts'); os.makedirs(CACHE, exist_ok=True)
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'
FONTS = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Unbounded:wght@500;600;700&display=swap'

def get(url):
    p = os.path.join(CACHE, hashlib.sha1(url.encode()).hexdigest())
    if not os.path.exists(p):
        req = urllib.request.Request(url, headers={'User-Agent': UA})
        open(p, 'wb').write(urllib.request.urlopen(req, timeout=60).read())
    return open(p, 'rb').read()

def fonts_css():
    css = get(FONTS).decode()
    blocks = re.findall(r'/\* ([a-z-]+) \*/\s*(@font-face\s*\{[^}]*\})', css)
    out = []
    for sub, b in blocks:
        if sub not in ('latin', 'cyrillic'): continue
        url = re.search(r'url\((https://[^)]+)\)', b).group(1)
        data = base64.b64encode(get(url)).decode()
        out.append(b.replace(url, 'data:font/woff2;base64,' + data))
    return '<style>' + '\n'.join(out) + '</style>'

html = open(os.path.join(ROOT, 'docs', 'index.html'), encoding='utf-8').read()
html = html.replace('<link rel="manifest" href="manifest.json">', '').replace('<link rel="apple-touch-icon" href="icon-192.png">', '')
html = html.replace('<link rel="preconnect" href="https://fonts.googleapis.com">', '')
html = re.sub(r'<link href="https://fonts.googleapis.com/[^"]*" rel="stylesheet">', lambda m: fonts_css(), html)
html = re.sub(r"<script>if\('serviceWorker' in navigator[^<]*</script>", '', html)
assert "name:'Настя'" in html
html = html.replace("name:'Настя'", "name:''")
# ИИ-разговоры есть только внутри Claude: в APK и .exe убираем упоминания о них
FIX = {
    '<div class="sec"><h2>Разговор с героями</h2></div>': '<div class="sec ai-only"><h2>Разговор с героями</h2></div>',
    '<p class="lead no-ai" style="margin-top:0">Живой разговор с героями работает в версии приложения внутри Claude. Здесь можно потренировать те же темы в диалогах уроков.</p>': '',
    'Живые голоса доступны, когда приложение открыто в Chrome на сайте Claude. Сейчас они недоступны.': 'В приложении звучат встроенные голоса - они работают без интернета.',
    "toast('Разговор с ИИ доступен в Claude')": "toast('Этот разговор недоступен в приложении')",
    'Разговор с ИИ работает, когда приложение открыто в Claude и есть интернет.': 'Этот разговор недоступен в приложении.',
}
for a, b in FIX.items():
    assert a in html, a
    html = html.replace(a, b)
plat = open(os.path.join(ROOT, 'packaging', target, 'platform.js'), encoding='utf-8').read()
html = html.replace('<head>', '<head>\n<script>' + plat + '</script>', 1)
if os.path.exists(OUT): shutil.rmtree(OUT)
os.makedirs(OUT + '/audio')
open(OUT + '/index.html', 'w', encoding='utf-8').write(html)
for f in os.listdir(os.path.join(ROOT, 'docs', 'audio')):
    shutil.copy(os.path.join(ROOT, 'docs', 'audio', f), OUT + '/audio/' + f)
print('web ->', OUT, len(html.encode()) // 1024, 'KB')
