/* ===== 06 экраны ===== */
const VIEWS=[{id:'today',name:'Сегодня'},{id:'course',name:'Курс'},{id:'practice',name:'Практика'},{id:'toons',name:'Мультики'},{id:'progress',name:'Прогресс'}];
const SUBVIEWS=['lesson','game','chat','note','dict','voices','sound'];
let VD=curDay(),lastMain='today';
const goto=v=>{if(location.hash==='#'+v)show();else location.hash=v};
const HELLO=[
 ['Привет, {n}! Готова? Сегодня будет интересно.','Hi!'],
 ['{n}, я так рада тебя видеть! Начнём?','Hello!'],
 ['С возвращением, {n}! Твоя серия растёт.','Welcome back!'],
 ['{n}, сегодня ты узнаешь кое-что новое. Поехали!',"Let's go!"]
];
function drawOrbit(done,total){
 const p=Math.min(1,done/total),R=120,C=2*Math.PI*R,a=(-90+360*p)*Math.PI/180,sx=150+R*Math.cos(a),sy=150+R*Math.sin(a);
 let ticks='';for(let i=0;i<total;i++){const t=(-90+i*360/total)*Math.PI/180;ticks+=`<line x1="${(150+130*Math.cos(t)).toFixed(1)}" y1="${(150+130*Math.sin(t)).toFixed(1)}" x2="${(150+140*Math.cos(t)).toFixed(1)}" y2="${(150+140*Math.sin(t)).toFixed(1)}"/>`}
 return `<g stroke="var(--line2)" stroke-width="1">${ticks}</g>
 <circle cx="150" cy="150" r="${R}" fill="none" stroke="var(--line)" stroke-width="1"/>
 <circle cx="150" cy="150" r="${R}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 150 150)" opacity="${p?1:0}"/>
 <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="11" fill="var(--bg)" stroke="var(--acc)" stroke-width="1"/>
 <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="5" fill="var(--acc)"/>`;
}
function stepSub(d,s){
 if(s==='warm'){const n=dueItems().filter(x=>x.day<d.n).length;return n?n+' '+plural(n,'слово ждёт','слова ждут','слов ждут')+' повторения + угадай новые':(d.n===1?'Угадай новые слова на слух':'Вспоминаем прошлые дни + угадай новые')}
 if(s==='listen')return (d.story?d.story.length+' '+plural(d.story.length,'реплика','реплики','реплик')+' на слух, 3 вопроса, потом с текстом':STEPS[s].s);
 if(s==='chunks')return d.words.length+' '+plural(d.words.length,'слово','слова','слов')+' и '+d.phr.length+' '+plural(d.phr.length,'фраза','фразы','фраз')+': сначала звук, потом буквы';
 if(s==='talk')return d.tell?'Диалог, твоя очередь и рассказ: '+d.tell.task.toLowerCase():STEPS[s].s;
 if(s==='words')return d.words.length+' '+plural(d.words.length,'новое слово','новых слова','новых слов');
 if(s==='phrases')return d.phr.length+' '+plural(d.phr.length,'фраза','фразы','фраз')+' и сборка из слов';
 if(s==='review'){const n=dueItems().filter(x=>x.day<=d.n).length;return n?n+' '+plural(n,'слово ждёт','слова ждут','слов ждут')+' повторения':STEPS[s].s}
 if(s==='game'){return GAMES[GAME_ORDER[(d.n-1)%GAME_ORDER.length]].t+' - '+STEPS[s].s.toLowerCase()}
 if(s==='test'){const t=S.prog[d.n]&&S.prog[d.n].test;return (d.n===LAST?'30 вопросов':'20 вопросов')+' без подсказок'+(t?' · лучший результат '+Math.round(100*t.score/t.total)+'%':'')}
 return STEPS[s].s;
}
function renderToday(){
 if(!dayOpen(VD))VD=curDay();
 const d=DAYS[VD],u=COURSE[d.unit],steps=daySteps(d),need=needSteps(d),p=prog(VD),done=need.filter(s=>p.done.includes(s)).length,complete=dayDone(VD);
 $('tdCap').textContent='День '+VD+' из '+LAST+' · Раздел '+(d.unit+1)+': '+u.title;
 $('tdTitle').textContent=d.en;$('tdSub').textContent=d.ru;
 const h=HELLO[(new Date().getDate()+VD)%HELLO.length];
 $('tdHello').innerHTML=`<div class="lx-av big">${avatar('R',complete?'happy':'talk')}</div><div class="bub"><span class="en">${esc(complete?'Well done!':h[1])}</span><span class="ru">${esc(complete?'День пройден! Отличная работа, '+(S.name||'друг')+'.':h[0].replace('{n}',S.name||'друг'))}</span></div>`;
 $('orbit').innerHTML=drawOrbit(complete?need.length:done,need.length);
 $('minTxt').innerHTML=`${complete?need.length:done} <small>из ${need.length} шагов</small>`;
 const next=complete?null:need.find(s=>!p.done.includes(s));
 $('nextTxt').textContent=next?(done?'Продолжить: ':'Начать: ')+STEPS[next].t:(VD<LAST?'Открыть день '+(VD+1):'Курс пройден!');
 let ni=0;
 $('nextBtn').dataset.step=next||'';
 $('planMin').textContent='около '+dayMin(d)+' мин';
 $('tdSteps').innerHTML=steps.map(s=>{const st=STEPS[s],bonus=!!st.bonus;return `<button class="row step${p.done.includes(s)?' done':''}${s===next?' cur':''}${bonus?' bonus':''}" data-step="${s}">
  <span class="num">${bonus?'+':++ni}</span><span class="t"><span class="ttl">${esc(st.t)}</span><span class="sub"><i>${bonus?'по желанию':st.m+' мин'}</i> · ${esc(stepSub(d,s))}</span>${st.how?`<span class="meth">${esc(st.how)}</span>`:''}</span><span class="chk">${CHK}</span></button>`}).join('');
 const back=$('tdBack');back.hidden=VD===curDay();back.textContent='Вернуться к дню '+curDay();
}
const METHODS=[
 ['Интервальное повторение','Разминка памяти','Слово возвращается ровно тогда, когда начинает забываться. Каждый раз нужно вспомнить самой, а не просто посмотреть. Ошибка возвращается через пару заданий, пока не получится.'],
 ['Понятный ввод на слух','История дня','Мозг учит язык, когда слушает понятное. Сначала история без текста, потом вопросы, потом с текстом и переводом.'],
 ['Фразы-блоки','Новые фразы','Учим не отдельные слова, а готовые фразы, которые сразу можно сказать. Правила - только внутри фраз. Сначала звук, потом буквы.'],
 ['Shadowing','Эхо','Слушаешь героя, повторяешь, записываешь себя и сравниваешь. Потом говоришь одновременно с ним. Так ставится произношение.'],
 ['Говорение по заданию','Мой рассказ','Настоящая задача: ответить в диалоге и рассказать о себе. Рассказ звучит три раза, каждый раз быстрее - так появляется беглость.']
];
function renderCourse(){
 const cur=curDay();
 $('methodBox').innerHTML=METHODS.map((m,i)=>`<div class="row meth-row"><span class="num">${i+1}</span><span class="t"><span class="ttl">${esc(m[0])}</span><span class="sub"><i>${esc(m[1])}</i> · ${esc(m[2])}</span></span></div>`).join('');
 $('courseBox').innerHTML=COURSE.map((u,ui)=>{const dn=u.days.filter(d=>dayDone(d.n)).length;
  return `<div class="sec"><h2>${esc(u.title)}</h2><span class="cap">${dn} из ${u.days.length}</span></div><p class="lead" style="margin-top:0">${esc(u.sub)}</p>
  <div class="rows">${u.days.map(d=>{const ok=dayDone(d.n),open=dayOpen(d.n),p=S.prog[d.n],part=p&&p.done.length&&!ok;
   return `<button class="row dayrow${ok?' done':''}${open?'':' lock'}${d.n===cur?' cur':''}" data-day="${d.n}"><span class="num">${d.n}</span><span class="t"><span class="ttl">${esc(d.en)}</span><span class="sub">${esc(d.ru)}${part?' · '+needSteps(d).filter(s=>p.done.includes(s)).length+' из '+needSteps(d).length:''}${d.test&&p&&p.test?' · '+Math.round(100*p.test.score/p.test.total)+'%':''}</span></span>
   ${open?`<span class="chk">${CHK}</span>`:'<svg class="lk" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</button>`}).join('')}</div>`}).join('');
}
function renderPractice(){
 $('gameList').innerHTML=GAME_ORDER.map(id=>{const g=GAMES[id],b=S.games[id];return `<button class="row" data-game="${id}"><span class="t"><span class="ttl">${esc(g.t)}</span><span class="sub">${esc(g.s)}${b?' · рекорд: '+b.best+' '+g.unit:''}</span></span><span class="ln">Играть</span></button>`}).join('');
 const cd=curDay();
 $('sceneList').innerHTML=SCENES.map(s=>`<button class="row" data-scene="${s.id}"><span class="lx-av sm">${avatar(s.v,'talk')}</span><span class="t"><span class="ttl">${esc(s.t)}</span><span class="sub">${esc(s.s)}${cd<s.day?' · лучше после дня '+s.day:''}</span></span><span class="ln">Начать</span></button>`).join('');
}
const TOONS=JSON.parse(document.getElementById('toons').textContent);
function renderToons(){
 const from=S.toonFrom;
 $('toonNote').hidden=!from;if(from)$('toonNote').textContent='Задание дня '+from+': посмотри любой отрывок и нажми "Посмотрела".';
 $('toonList').innerHTML=TOONS.map(t=>{const seen=S.toons[t.id];
  return `<div class="toon${seen?' done':''}"><div class="cap">${esc(t.from)} · ${esc(t.len)} · ${esc(t.lvl)}</div><h2>${esc(t.title)}</h2><p class="sub">${esc(t.ru)}</p>
  <div class="tw">${t.words.map(w=>`<button class="tword" data-tsay="${esc(w[0])}"><b>${esc(w[0])}</b><span>${esc(w[1])}</span></button>`).join('')}</div>
  <div class="brow"><a class="ln" href="${esc(t.url)}" target="_blank" rel="noopener">Смотреть на YouTube</a><button class="know${seen?' on':''}" data-toon="${t.id}">${CHK}${seen?'Посмотрела':'Отметить: посмотрела'}</button></div></div>`}).join('');
}
const BADGES=[
 {name:'Первый шаг',hint:'Пройти первый урок',ok:s=>s.total>=1},
 {name:'Три дня подряд',hint:'Серия 3 дня',ok:s=>s.best>=3},
 {name:'Неделя на орбите',hint:'Серия 7 дней',ok:s=>s.best>=7},
 {name:'Первый раздел',hint:'Сдать тест 1',ok:s=>s.tests>=1},
 {name:'50 слов',hint:'50 слов и фраз в памяти',ok:s=>s.learning>=50},
 {name:'Полпути',hint:'Пройти 14 дней курса',ok:s=>s.daysDone>=14},
 {name:'Отличница',hint:'Тест на 90% и выше',ok:s=>s.testBest>=90},
 {name:'Игрок',hint:'Сыграть во все 4 игры',ok:s=>s.games>=4},
 {name:'Писатель',hint:'5 проверенных работ в тетради',ok:s=>s.notes>=5},
 {name:'Эхо',hint:'50 фраз повторить эхом',ok:s=>s.echo>=50},
 {name:'Рассказчица',hint:'10 рассказов вслух',ok:s=>s.tells>=10},
 {name:'Слушательница',hint:'10 историй дня',ok:s=>s.stories>=10},
 {name:'200 слов',hint:'200 слов и фраз в памяти',ok:s=>s.learning>=200},
 {name:'Месяц на орбите',hint:'Серия 28 дней',ok:s=>s.best>=28},
 {name:'Выпускница',hint:'Пройти весь курс',ok:s=>s.daysDone>=LAST}
];
function renderProgress(){
 const s=stats();
 $('stats').innerHTML=[[s.streak,'серия, '+plural(s.streak,'день','дня','дней')],[s.daysDone,plural(s.daysDone,'день','дня','дней')+' курса из '+LAST],[s.learning,plural(s.learning,'слово','слова','слов')+' и фраз в памяти'],[s.strong,'выучено надёжно'],[s.echo,plural(s.echo,'фраза','фразы','фраз')+' повторено эхом'],[s.tells,plural(s.tells,'рассказ','рассказа','рассказов')+' вслух'],[s.minutes,plural(s.minutes,'минута','минуты','минут')+' занятий'],[s.xp,plural(s.xp,'звезда','звезды','звёзд')]]
  .map(x=>`<div class="stat"><b>${esc(x[0])}</b><span class="cap">${esc(x[1])}</span></div>`).join('');
 const names=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];let w='';
 for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dkey(d),on=S.days[k]&&S.days[k].steps>0;w+=`<div><div class="dot${on?' on':''}${i===0?' today':''}"></div><span class="cap">${names[d.getDay()]}</span></div>`}
 $('week').innerHTML=w;
 const tests=COURSE.map((u,i)=>{const d=u.days[u.days.length-1],t=S.prog[d.n]&&S.prog[d.n].test;return `<div class="row"><div class="t"><div class="ttl">Раздел ${i+1}: ${esc(u.title)}</div><div class="sub">${t?'Тест: '+t.score+' из '+t.total:'Тест ещё впереди'}</div></div><span class="big-pct">${t?Math.round(100*t.score/t.total)+'%':'-'}</span></div>`}).join('');
 $('testRows').innerHTML=tests;
 $('badges').innerHTML=BADGES.map(b=>{const ok=b.ok(s);return `<div class="badge ${ok?'got':'off'}"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21"/><path d="M24 13l3.2 6.8 7.3.9-5.4 5 1.4 7.3L24 29.4 17.5 33l1.4-7.3-5.4-5 7.3-.9z"/></svg><div class="ttl">${esc(b.name)}</div><div class="cap" style="margin-top:6px">${ok?'Получено':esc(b.hint)}</div></div>`}).join('');
}
let dictU=0;
function renderDict(){
 $('dictTabs').innerHTML=COURSE.map((u,i)=>`<button class="tab${i===dictU?' on':''}" data-du="${i}">${esc(u.title)}</button>`).join('');
 $('dictList').innerHTML=COURSE[dictU].days.filter(d=>!d.test).map(d=>{const open=dayOpen(d.n);
  return `<div class="cap eb lcap">День ${d.n} · ${esc(d.ru)}</div><div class="rows" style="border-top:0">${open?d.items.map(it=>{const st=S.items[it.id];
   return `<div class="row ph"><div class="t"><div class="en">${it.em?it.em+' ':''}${esc(it.en)}</div>${S.hint?`<div class="pr">${esc(it.pr)}</div>`:''}<div class="ru">${esc(it.ru)}</div>${st&&st.s!=null?`<div class="cap stt">${st.s>=21?'выучено':'в повторении'}</div>`:''}</div><button class="say" data-dsay="${esc(it.id)}" aria-label="Послушать">${SAY}</button></div>`}).join(''):'<div class="row lock"><div class="t"><div class="sub">Откроется, когда дойдёшь до этого дня</div></div></div>'}</div>`}).join('');
}
const VSAMPLES=JSON.parse(document.getElementById('vsamples').textContent);
const VTEXT="Hi! I'm your English friend. Let's learn together. It's going to be fun!";
const LIVE_NAMES={buttery:'Тёплый',airy:'Лёгкий',glassy:'Звонкий',rounded:'Мягкий'};
function renderVoices(){
 const cur=S.voice==='live'?'live:'+(S.liveMain||'buttery'):'built:'+(S.voicePick||(VSAMPLES[0]||{}).id);
 const row=(key,title,sub)=>`<div class="row vrow${cur===key?' known':''}"><button class="say" data-vplay="${key}" aria-label="Послушать">${SAY}</button><div class="t"><div class="ttl">${esc(title)}</div><div class="sub">${esc(sub)}</div></div><button class="know${cur===key?' on':''}" data-vpick="${key}">${CHK}${cur===key?'Выбран':'Выбрать'}</button></div>`;
 $('vLive').innerHTML=CAP.tts?Object.keys(LIVE_NAMES).map((k,i)=>row('live:'+k,'Живой голос '+(i+1)+' - '+LIVE_NAMES[k],'Самый похожий на человека. Нужен интернет')).join(''):'<div class="row"><div class="t"><div class="sub">Живые голоса доступны, когда приложение открыто в Chrome на сайте Claude. Сейчас они недоступны.</div></div></div>';
 $('vBuilt').innerHTML=VSAMPLES.map((v,i)=>row('built:'+v.id,'Голос '+(i+1)+' - '+v.name,v.sub)).join('');
}
function playVoice(key,btn){
 const [kind,id]=key.split(':');
 if(kind==='live'){speak('R',VTEXT,{force:'live',liveVoice:id,btn});return}
 stopSpeak();const v=VSAMPLES.find(x=>x.id===id);if(!v)return;btn.classList.add('playing');
 playClip(v.a,()=>btn.classList.remove('playing'));
}
function pickVoice(key){
 const [kind,id]=key.split(':');
 if(kind==='live'){S.voice='live';S.liveMain=id;LIVE.R=id;toast('Живой голос включён')}
 else{S.voice='built';S.voicePick=id;toast(id===(VSAMPLES[0]||{}).id?'Выбран текущий голос':'Запомнила! Курс переозвучим этим голосом')}
 save();renderVoices();
}
function renderTop(){const s=stats();$('streakPill').textContent='Серия '+s.streak+' '+plural(s.streak,'день','дня','дней')}
function applyTheme(){
 document.documentElement.dataset.mode=S.theme;
 const seg=(id,attr,val)=>document.querySelectorAll('#'+id+' button').forEach(b=>b.classList.toggle('on',b.dataset[attr]===String(val)));
 seg('themeSeg','m',S.theme);seg('hintSeg','hint',S.hint?1:0);seg('sfxSeg','sfx',S.sfx?1:0);seg('openSeg','openall',S.openAll?1:0);
 const dark=S.theme==='dark'||(S.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
 document.querySelector('meta[name=theme-color]').content=dark?'#0F0F0E':'#ECEAE5';
}
function show(){
 let v=(location.hash||'#today').slice(1);
 if(!VIEWS.find(x=>x.id===v)&&!SUBVIEWS.includes(v))v='today';
 if(v==='lesson'&&!L||v==='game'&&!G||v==='chat'&&!CHAT){location.replace('#'+lastMain);return}
 if(v!=='lesson'&&L){stopSpeak();micStop();L=null}
 if(v!=='game'&&G){gClear();G=null}
 if(v!=='chat'&&CHAT){micStop();CHAT=null}
 stopSpeak();
 const main=VIEWS.find(x=>x.id===v);if(main)lastMain=v;
 document.body.classList.toggle('full',['lesson','game','chat'].includes(v));
 document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id==='s-'+v));
 const navOn=main?v:(['note','dict','voices','sound'].includes(v)?'practice':lastMain);
 document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('on',b.dataset.view===navOn));
 renderTop();
 if(v==='today')renderToday();if(v==='course')renderCourse();if(v==='practice')renderPractice();if(v==='toons')renderToons();if(v==='progress')renderProgress();
 if(v==='dict')renderDict();if(v==='sound')renderSound();if(v==='voices')renderVoices();
 if(v==='note'){const d=DAYS[curDay()];$('noteBody').innerHTML='';noteUI($('noteBody'),d.write,d.n,()=>goto('practice'),false)}
 window.scrollTo(0,0);
}

const SND_T="Hello! I'm Nastya.";
const SND=[['el','Способ 1','Обычный плеер'],['wa','Способ 2','Запасной способ'],['tts','Способ 3','Голос самого браузера (звучит хуже)']];
function renderSound(){
 loadDay(1);
 $('sndRows').innerHTML=SND.map(([k,t,s])=>`<div class="row"><button class="say" data-snd="${k}" aria-label="Послушать">${SAY}</button><div class="t"><div class="ttl">${t}</div><div class="sub">${s}</div></div>${`<button class="know${audMode===k?' on':''}" data-sndok="${k}">${CHK}${audMode===k?'Выбран':'Слышу'}</button>`}</div>`).join('');
 $('sndNote').textContent='Сейчас выбран: '+(audMode==='wa'?'способ 2':audMode==='tts'?'способ 3':'способ 1')+'. Если не слышно ни одного способа - проверь, не выключен ли звук у браузера в настройках телефона, или открой ссылку в Chrome.';
}
function testSound(k,btn){
 stopSpeak();btn.classList.add('playing');const off=()=>btn.classList.remove('playing');
 if(k==='tts'){try{const u=new SpeechSynthesisUtterance(SND_T);u.lang='en-US';u.onend=u.onerror=off;speechSynthesis.speak(u)}catch(e){off();toast('Этот браузер не умеет говорить сам')}return}
 const go=()=>{const r=AUD['R|'+SND_T]||AUD['N|'+SND_T]||Object.values(AUD)[0];if(!r){off();toast('Звук не загрузился. Проверь интернет');return}playClip(r.n,off,k)};
 if(Object.keys(AUD).length)go();else loadDay(1).then(go);
}
