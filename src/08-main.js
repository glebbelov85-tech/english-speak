/* ===== 08 запуск и нажатия ===== */
$('nav').innerHTML=`<div class="nav-brand"><span class="logo">${LOGO}</span>English Speak</div>`+VIEWS.map(v=>`<button data-view="${v.id}" aria-label="${esc(v.name)}"><span class="ni">${ico(v.id)}</span><span>${esc(v.name)}</span></button>`).join('');
$('logo1').innerHTML=LOGO;
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-view],[data-go],[data-step],[data-day],[data-game],[data-scene],[data-toon],[data-tsay],[data-dsay],[data-du],[data-vplay],[data-vpick],[data-m],[data-hint],[data-sfx],[data-openall],[data-snd],[data-sndok]');if(!t)return;
 const d=t.dataset;
 if(d.view||d.go){close();goto(d.view||d.go);return}
 if(d.step!==undefined&&t.id!=='nextBtn'){startStep(VD,d.step);return}
 if(d.day){const n=+d.day;if(!dayOpen(n)){toast('Сначала пройди день '+(n-1));return}VD=n;goto('today');return}
 if(d.game){startGame(d.game,{back:'practice'});return}
 if(d.scene){if(!CAP.sample){toast('Разговор с ИИ доступен в Claude');return}openChat(d.scene);return}
 if(d.toon){const was=S.toons[d.toon];if(was)delete S.toons[d.toon];else{S.toons[d.toon]=today();if(S.toonFrom){markStep(S.toonFrom,'toon',15);toast('Задание дня выполнено: +15 звёзд');S.toonFrom=0}}save();renderToons();return}
 if(d.tsay){speak('R',d.tsay,{btn:t});return}
 if(d.dsay){const it=ITEMS[d.dsay];t.classList.add('playing');loadDay(it.day).then(()=>sayItem(it,{btn:t}));return}
 if(d.snd){testSound(d.snd,t);return}
 if(d.sndok){setMode(d.sndok);renderSound();toast('Запомнила этот способ');return}
 if(d.du){dictU=+d.du;renderDict();return}
 if(d.vplay){playVoice(d.vplay,t);return}
 if(d.vpick){pickVoice(d.vpick);return}
 if(d.m){themeFade();S.theme=d.m;save();applyTheme();return}
 if(d.hint){S.hint=d.hint==='1';save();applyTheme();return}
 if(d.sfx){S.sfx=d.sfx==='1';save();applyTheme();return}
 if(d.openall){S.openAll=d.openall==='1';save();applyTheme();return}
});
$('lxQuit').onclick=()=>{if(!L)return;const f=$('lxFoot');
 if(L.i===0||L.i>=L.queue.length){quitLesson();return}
 f.className='lx-foot fb';f.innerHTML=`<div class="fb-h"><span class="lx-av sm">${avatar('R','think')}</span><div class="fb-t">Выйти из урока?</div></div><div class="fb-x"><div class="fb-n">Этот шаг придётся начать заново.</div></div><div class="fb-b"><button class="ln" id="qY">Выйти</button><button class="go go-s lx-next" id="qN"><span>Остаться</span><i class="gl"></i>${ARROW}</button></div>`;
 $('qY').onclick=quitLesson;$('qN').onclick=renderEx};
$('gQuit').onclick=quitGame;
$('chQuit').onclick=()=>{CHAT=null;goto('practice')};
$('chForm').onsubmit=e=>{e.preventDefault();chatSend($('chIn').value)};
$('chMic').innerHTML=MIC;$('chMic').onclick=chatMic;
$('nextBtn').onclick=()=>{const s=$('nextBtn').dataset.step;if(s)startStep(VD,s);else if(VD<LAST&&dayOpen(VD+1)){VD++;renderToday();window.scrollTo(0,0)}};
$('tdBack').onclick=()=>{VD=curDay();renderToday()};
const menu=$('menu'),ob=$('openSet'),root=document.body;
const isOpen=()=>root.classList.contains('mopen');
function open(){$('nameIn').value=S.name;$('backup').value=JSON.stringify(S);resetUI();menu.inert=false;menu.scrollTop=0;root.classList.add('mopen');ob.setAttribute('aria-expanded','true')}
function close(){if(!isOpen())return;root.classList.remove('mopen');menu.inert=true;ob.setAttribute('aria-expanded','false');setTimeout(()=>{if(!document.body.classList.contains('full'))show()},450)}
ob.onclick=()=>isOpen()?close():open();$('veil').onclick=close;
addEventListener('keydown',e=>{if(e.key==='Escape')close();
 /* клавиатура на ПК: 1-4 - вариант ответа, Enter - дальше */
 if(!L||e.target.closest('input,textarea'))return;
 if(/^[1-6]$/.test(e.key)){const o=document.querySelectorAll('#lxBody .opts:not(.locked) .opt')[+e.key-1];if(o){e.preventDefault();o.click()}}
 else if(e.key==='Enter'){const n=document.querySelector('#lxFoot .lx-next:not([disabled])');if(n){e.preventDefault();n.click()}}});
$('nameIn').oninput=e=>{S.name=e.target.value.trim();save()};
$('copyB').onclick=()=>{const t=$('backup');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>toast('Код скопирован'),()=>{try{document.execCommand('copy');toast('Код скопирован')}catch(e){toast('Скопируй вручную')}})};
$('loadB').onclick=()=>{try{const o=JSON.parse($('backup').value);if(!o||o.v!==2||typeof o.days!=='object')throw 0;S=Object.assign(fresh(),o);save();applyTheme();$('nameIn').value=S.name;VD=curDay();toast('Прогресс загружен')}catch(e){toast('Код не подошёл')}};
function resetUI(){$('resetRow').innerHTML='<button class="btn bad" id="resetB">Сбросить прогресс</button>';$('resetB').onclick=()=>{$('resetRow').innerHTML='<div class="muted" style="width:100%;font-size:14px">Точно? Всё обнулится.</div><button class="btn bad" id="resetY">Да, сбросить</button><button class="btn" id="resetN">Отмена</button>';$('resetY').onclick=()=>{const keep={name:S.name,theme:S.theme,hint:S.hint,sfx:S.sfx,voice:S.voice,liveMain:S.liveMain,voicePick:S.voicePick};S=Object.assign(fresh(),keep);save();VD=1;$('backup').value=JSON.stringify(S);resetUI();toast('Прогресс сброшен')};$('resetN').onclick=resetUI}}
addEventListener('hashchange',show);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
try{speechSynthesis.getVoices()}catch(e){}
if(S.liveMain)LIVE.R=S.liveMain;
capWait.then(()=>{if(S.voice==='live'&&!CAP.tts){/* живой голос недоступен - играет вшитый */}if((location.hash||'')==='#voices')renderVoices()});
loadDay(curDay());
applyTheme();show();
/* первое знакомство: коротко о том, как устроен курс, и имя */
function welcome(){
 if(S.intro||Object.values(S.prog).some(p=>p&&p.done&&p.done.length)||S.xp){if(!S.intro){S.intro=1;save()}return}
 const w=el('div','welcome');w.setAttribute('role','dialog');w.setAttribute('aria-label','Знакомство');
 w.innerHTML=`<div class="wl-card">${avatar('R','happy')}<h1>Привет! Я Эмбер</h1><p class="lead">За 28 дней научу тебя говорить по-английски простыми фразами.</p>
  <div class="wl-list"><div style="--i:0"><span class="emo-s">⏱️</span>Один урок в день, 15-25 минут</div><div style="--i:1"><span class="emo-s">🎧</span>Сначала слушаем, потом повторяем вслух</div><div style="--i:2"><span class="emo-s">🔊</span>Включи звук - все фразы озвучены</div></div>
  <label class="cap" for="wlName">Как тебя зовут?</label><input type="text" id="wlName" maxlength="20" autocomplete="off" placeholder="Имя (можно пропустить)">
  <button class="go" id="wlGo"><span>Поехали!</span><i class="gl"></i>${ARROW}</button></div>`;
 document.body.appendChild(w);const inp=w.querySelector('#wlName');inp.value=S.name||'';
 const done=()=>{S.name=inp.value.trim();S.intro=1;save();$('nameIn').value=S.name;sfx.tap();w.classList.add('bye');setTimeout(()=>w.remove(),380);if((location.hash||'#today')==='#today')renderToday()};
 w.querySelector('#wlGo').onclick=done;inp.onkeydown=e=>{if(e.key==='Enter')done()};
}
welcome();
window.__es={get L(){return L},get G(){return G},get S(){return S},ITEMS,DAYS,startStep,startGame,goto,save,advance,answer:(ok,o)=>answer(ok,o)};
