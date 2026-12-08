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
 const p=Math.min(1,done/Math.max(1,total)),R=50,C=2*Math.PI*R;
 return `<circle cx="60" cy="60" r="${R}" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="12"/>
 <circle class="rg" cx="60" cy="60" r="${R}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)" opacity="${p?1:0}"/>`;
}
function stepSub(d,s){
 if(s==='warm'){const n=dueItems().filter(x=>x.day<d.n).length;return n?n+' '+plural(n,'слово ждёт','слова ждут','слов ждут')+' повторения + угадай новые':(d.n===1?'Угадай новые слова на слух':'Вспоминаем прошлые дни + угадай новые')}
 if(s==='listen')return (d.story?d.story.length+' '+plural(d.story.length,'реплика','реплики','реплик')+' на слух, 3 вопроса, потом с текстом':STEPS[s].s);
 if(s==='chunks')return d.words.length+' '+plural(d.words.length,'слово','слова','слов')+' и '+d.phr.length+' '+plural(d.phr.length,'фраза','фразы','фраз')+': сначала звук, потом буквы';
 if(s==='talk')return d.tell?'Диалог, твоя очередь и рассказ: '+d.tell.task.toLowerCase():STEPS[s].s;
 if(s==='words')return d.words.length+' '+plural(d.words.length,'новое слово','новых слова','новых слов');
 if(s==='phrases')return d.phr.length+' '+plural(d.phr.length,'фраза','фразы','фраз')+' и сборка из слов';
 if(s==='review'){const n=dueItems().filter(x=>x.day<=d.n).length;return n?n+' '+plural(n,'слово ждёт','слова ждут','слов ждут')+' повторения':STEPS[s].s}
 if(s==='daily'){const n=dueItems().length;return (n?n+' '+plural(n,'фраза ждёт','фразы ждут','фраз ждут')+' повторения':'Повторяем самое трудное')+', эхо и диалог'}
 if(s==='scene'){const sc=sceneFor(d.n),st=S.scenes&&S.scenes[sc.id];return sc.t+': '+sc.s+(st?' · уровень '+st.lvl+' из 3':'')}
 if(s==='game'){return GAMES[GAME_ORDER[(d.n-1)%GAME_ORDER.length]].t+' - '+STEPS[s].s.toLowerCase()}
 if(s==='test'){const t=S.prog[d.n]&&S.prog[d.n].test;return (d.n===LAST?'30 вопросов':'20 вопросов')+' без подсказок'+(t?' · лучший результат '+Math.round(100*t.score/t.total)+'%':'')}
 return STEPS[s].s;
}
function renderToday(){
 if(!dayOpen(VD))VD=curDay();
 const d=DAYS[VD],u=COURSE[d.unit],post=dayDone(LAST)&&VD===LAST,dailyDone=S.dailyDate===today(),steps=(post?['daily']:[]).concat(daySteps(d)),need=needSteps(d),p=prog(VD),done=need.filter(s=>p.done.includes(s)).length,complete=dayDone(VD);
 $('tdCap').textContent='День '+VD+' из '+LAST+' · '+u.title;
 $('tdTitle').textContent=d.en;$('tdSub').textContent=d.ru;
 const h=HELLO[(new Date().getDate()+VD)%HELLO.length];
 $('tdHello').innerHTML=`<div class="lx-av big">${avatar('R',complete?'happy':'talk')}</div><div class="bub"><span class="en">${esc(complete?'Well done!':h[1])}</span><span class="ru">${esc(complete?'День пройден! Отличная работа, '+(S.name||'друг')+'.':h[0].replace('{n}',S.name||'друг'))}</span></div>`;
 const shown=complete?need.length:done;
 $('orbit').innerHTML=drawOrbit(0,need.length);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{$('orbit').innerHTML=drawOrbit(shown,need.length)}));
 $('minTxt').innerHTML=`${shown}<small>/${need.length}</small>`;
 $('heroTxt').innerHTML=post?(dailyDone?`<b>На сегодня всё!</b>Тренировка сделана. Можно сыграть сценку или игру.`:`<b>Курс пройден!</b>Теперь каждый день - тренировка на 10 минут, чтобы ничего не забылось.`):complete?`<b>День пройден!</b>Можно повторить любой шаг или открыть следующий день.`:done?`<b>Так держать!</b>Осталось ${need.length-done} ${plural(need.length-done,'шаг','шага','шагов')}, около ${need.filter(s=>!p.done.includes(s)).reduce((a,s)=>a+STEPS[s].m,0)} мин.`:`<b>Пять шагов</b>около ${dayMin(d)} минут, и игра в награду.`;
 const next=post?(dailyDone?null:'daily'):complete?null:need.find(s=>!p.done.includes(s));
 $('nextTxt').textContent=next?(done&&next!=='daily'?'Продолжить: ':'Начать: ')+STEPS[next].t:(VD<LAST?'Открыть день '+(VD+1):post?'Тренировка на сегодня сделана':'Курс пройден!');
 $('nextBtn').classList.toggle('pulse',!!next);
 let ni=0;
 $('nextBtn').dataset.step=next||'';
 $('planMin').textContent='⏱ '+dayMin(d)+' мин';
 $('tdSteps').innerHTML=steps.map((s,i)=>{const st=STEPS[s],bonus=!!st.bonus,dn=s==='daily'?dailyDone:p.done.includes(s);ni+=bonus?0:1;return `<button class="row step${dn?' done':''}${s===next?' cur':''}${bonus?' bonus':''}" data-step="${s}" style="${cvar(STEP_C[s]||'violet')};--i:${i}">
  <span class="num">${dn?ico('check'):ico(s)}</span><span class="t"><span class="ttl">${esc(st.t)}</span><span class="sub"><i>${bonus?'по желанию':st.m+' мин'}</i> · ${esc(stepSub(d,s))}</span>${st.how?`<span class="meth">${esc(st.how)}</span>`:''}</span><span class="chk">${CHK}</span></button>`}).join('');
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
 const cur=curDay(),MK=['warm','listen','chunks','echo','talk'];
 $('methodBox').classList.add('methods');
 $('methodBox').innerHTML=METHODS.map((m,i)=>`<div class="row meth-row" style="${cvar(STEP_C[MK[i]])}"><span class="num">${ico(MK[i])}</span><span class="t"><span class="ttl">${esc(m[0])}</span><span class="sub"><i>${esc(m[1])}</i> · ${esc(m[2])}</span></span></div>`).join('');
 $('courseBox').innerHTML=COURSE.map((u,ui)=>{const dn=u.days.filter(d=>dayDone(d.n)).length,uc=UNIT_C[ui%UNIT_C.length];
  return `<div class="unit" style="--uc:var(--${uc});--ucd:var(--${uc}-d)"><div class="unit-head"><div class="cap">Раздел ${ui+1} · ${dn} из ${u.days.length}</div><h2>${esc(u.title)}</h2><p>${esc(u.sub)}</p><div class="ubar"><i style="width:${Math.round(100*dn/u.days.length)}%"></i></div></div>
  <div class="rows">${u.days.map(d=>{const ok=dayDone(d.n),open=dayOpen(d.n),p=S.prog[d.n],part=p&&p.done.length&&!ok;
   return `<button class="row dayrow${ok?' done':''}${open?'':' lock'}${d.n===cur?' cur':''}${d.test?' test':''}" data-day="${d.n}"><span class="num">${ok?ico('check'):d.test?'<span class="emo-s">🏆</span>':d.n}</span><span class="t"><span class="ttl">${esc(d.en)}</span><span class="sub">${esc(d.ru)}${part?' · '+needSteps(d).filter(s=>p.done.includes(s)).length+' из '+needSteps(d).length:''}${d.test&&p&&p.test?' · '+Math.round(100*p.test.score/p.test.total)+'%':''}</span></span>
   ${open?`<span class="chk">${CHK}</span>`:'<svg class="lk" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</button>`}).join('')}</div></div>`}).join('');
}
const GAME_LOOK={pairs:['🃏','violet'],catch:['👂','sky'],spell:['🔤','teal'],blitz:['⚡','fire']};
function renderPractice(){
 $('gameList').innerHTML=GAME_ORDER.map((id,i)=>{const g=GAMES[id],b=S.games[id],lk=GAME_LOOK[id]||['🎮','violet'];return `<button class="game" data-game="${id}" style="${cvar(lk[1])};--i:${i}"><span class="emo-s">${lk[0]}</span><span class="ttl">${esc(g.t)}</span><span class="sub">${esc(g.s)}</span>${b?`<span class="rec">🏅 ${b.best} ${g.unit}</span>`:''}</button>`}).join('');
 const cd=curDay();
 $('sceneList').innerHTML=SCENES.map(s=>{const st=S.scenes&&S.scenes[s.id];return `<button class="row" data-scene="${s.id}"><span class="lx-av sm">${avatar(s.v,'talk')}</span><span class="t"><span class="ttl">${esc(s.t)}${st?` <span class="lvl">${'★'.repeat(st.lvl)}${'☆'.repeat(3-st.lvl)}</span>`:''}</span><span class="sub">${esc(s.s)}${cd<s.day&&!S.openAll?' · лучше после дня '+s.day:''}</span></span><span class="chev"></span></button>`}).join('');
}
const TOONS=JSON.parse(document.getElementById('toons').textContent);
function renderToons(){
 const from=S.toonFrom;
 $('toonNote').hidden=!from;if(from)$('toonNote').textContent='Задание дня '+from+': посмотри любой отрывок и нажми "Посмотрела".';
 $('toonList').innerHTML=TOONS.map(t=>{const seen=S.toons[t.id];
  return `<div class="toon${seen?' done':''}"><div class="tbadge"><span class="emo-s">🎬</span><span class="cap">${esc(t.from)} · ${esc(t.len)} · ${esc(t.lvl)}</span></div><h2>${esc(t.title)}</h2><p class="sub">${esc(t.ru)}</p>
  <div class="tw">${t.words.map(w=>`<button class="tword" data-tsay="${esc(w[0])}"><b>${esc(w[0])}</b><span>${esc(w[1])}</span></button>`).join('')}</div>
  <div class="brow"><a class="ln" href="${esc(t.url)}" target="_blank" rel="noopener">▶ Смотреть на YouTube</a><button class="know${seen?' on':''}" data-toon="${t.id}">${CHK}${seen?'Посмотрела':'Отметить: посмотрела'}</button></div></div>`}).join('');
}
const BADGES=[
 {e:'👣',c:'fire',name:'Первый шаг',hint:'Пройти первый урок',ok:s=>s.total>=1},
 {e:'🔥',c:'fire',name:'Три дня подряд',hint:'Серия 3 дня',ok:s=>s.best>=3},
 {e:'🚀',c:'violet',name:'Неделя в пути',hint:'Серия 7 дней',ok:s=>s.best>=7},
 {e:'🏁',c:'teal',name:'Первый раздел',hint:'Сдать тест 1',ok:s=>s.tests>=1},
 {e:'🧠',c:'pink',name:'50 слов',hint:'50 слов и фраз в памяти',ok:s=>s.learning>=50},
 {e:'⛰️',c:'sky',name:'Полпути',hint:'Пройти 14 дней курса',ok:s=>s.daysDone>=14},
 {e:'🏆',c:'gold',name:'Отличница',hint:'Тест на 90% и выше',ok:s=>s.testBest>=90},
 {e:'🎮',c:'violet',name:'Игрок',hint:'Сыграть во все 4 игры',ok:s=>s.games>=4},
 {e:'✍️',c:'teal',name:'Писатель',hint:'5 проверенных работ в тетради',ok:s=>s.notes>=5},
 {e:'🗣️',c:'pink',name:'Эхо',hint:'50 фраз повторить эхом',ok:s=>s.echo>=50},
 {e:'🎤',c:'fire',name:'Рассказчица',hint:'10 рассказов вслух',ok:s=>s.tells>=10},
 {e:'🎧',c:'sky',name:'Слушательница',hint:'10 историй дня',ok:s=>s.stories>=10},
 {e:'💎',c:'violet',name:'200 слов',hint:'200 слов и фраз в памяти',ok:s=>s.learning>=200},
 {e:'🌙',c:'gold',name:'Месяц в пути',hint:'Серия 28 дней',ok:s=>s.best>=28},
 {e:'🎓',c:'fire',name:'Выпускница',hint:'Пройти весь курс',ok:s=>s.daysDone>=LAST}
];
function renderProgress(){
 const s=stats();
 $('streakHero').innerHTML=`<span class="emo-s">🔥</span><div><b id="shN">${s.streak}</b><span>${plural(s.streak,'день','дня','дней')} подряд</span><small>${s.streak?'Не прерывай серию - занимайся каждый день':'Пройди один шаг сегодня, и серия начнётся'}${s.best>s.streak?' · рекорд '+s.best:''}</small></div>`;
 countUp($('shN'),s.streak);
 $('stats').innerHTML=[['📅',s.daysDone,plural(s.daysDone,'день','дня','дней')+' курса из '+LAST,'fire'],['⭐',s.xp,plural(s.xp,'звезда','звезды','звёзд'),'gold-d'],['🧠',s.learning,plural(s.learning,'слово','слова','слов')+' и фраз в памяти','violet'],['💪',s.strong,'выучено надёжно','teal'],['🎤',s.echo,plural(s.echo,'фраза','фразы','фраз')+' эхом','pink'],['🗣️',s.tells,plural(s.tells,'рассказ','рассказа','рассказов')+' вслух','sky'],['⏱',s.minutes,plural(s.minutes,'минута','минуты','минут')+' занятий','fire'],['🏅',s.best,'лучшая серия','violet']]
  .map((x,i)=>`<div class="stat" style="--c:var(--${x[3]});--i:${i}"><span class="emo-s">${x[0]}</span><b data-n="${x[1]}">${esc(x[1])}</b><span class="cap">${esc(x[2])}</span></div>`).join('');
 $('stats').querySelectorAll('b[data-n]').forEach(b=>countUp(b,+b.dataset.n));
 const names=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];let w='';
 for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dkey(d),on=S.days[k]&&S.days[k].steps>0;w+=`<div><div class="dot${on?' on':''}${i===0?' today':''}">${on?'🔥':''}</div><span class="cap">${names[d.getDay()]}</span></div>`}
 $('week').innerHTML=w;
 const tests=COURSE.map((u,i)=>{const d=u.days[u.days.length-1],t=S.prog[d.n]&&S.prog[d.n].test,uc=UNIT_C[i%UNIT_C.length];return `<div class="row" style="${cvar(uc)}"><span class="num">${t?ico('check'):'<span class="emo-s">🏆</span>'}</span><div class="t"><div class="ttl">Раздел ${i+1}: ${esc(u.title)}</div><div class="sub">${t?'Тест: '+t.score+' из '+t.total:'Тест ещё впереди'}</div></div><span class="big-pct">${t?Math.round(100*t.score/t.total)+'%':''}</span></div>`}).join('');
 $('testRows').innerHTML=tests;
 $('badges').innerHTML=BADGES.map((b,i)=>{const ok=b.ok(s);return `<div class="badge ${ok?'got':'off'}" style="${cvar(b.c)};--i:${i}"><div class="medal">${b.e}</div><div class="ttl">${esc(b.name)}</div><div class="cap">${ok?'Получено!':esc(b.hint)}</div></div>`}).join('');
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
 else{S.voice='built';S.voicePick=id;toast(id===(VSAMPLES[0]||{}).id?'Выбран текущий голос':'Запомнили! Курс переозвучим этим голосом')}
 save();renderVoices();
}
function renderTop(){const s=stats();const sp=$('streakPill');sp.innerHTML=`<span class="emo-s">🔥</span>${s.streak}`;sp.classList.toggle('hot',s.streak>0);sp.title='Серия: '+s.streak+' '+plural(s.streak,'день','дня','дней');sp.setAttribute('aria-label',sp.title);
 const st=$('starPill'),old=st.dataset.xp;st.dataset.xp=s.xp;if(old!==undefined&&+old<s.xp){st.classList.remove('bump');void st.offsetWidth;st.classList.add('bump')}st.innerHTML=`<span class="emo-s">⭐</span>${s.xp}`;st.setAttribute('aria-label','Звёзды: '+s.xp)}
function applyTheme(){
 document.documentElement.dataset.mode=S.theme;
 const seg=(id,attr,val)=>document.querySelectorAll('#'+id+' button').forEach(b=>b.classList.toggle('on',b.dataset[attr]===String(val)));
 seg('themeSeg','m',S.theme);seg('hintSeg','hint',S.hint?1:0);seg('sfxSeg','sfx',S.sfx?1:0);seg('openSeg','openall',S.openAll?1:0);
 const dark=S.theme==='dark'||(S.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
 document.querySelector('meta[name=theme-color]').content=dark?'#121130':'#FFF7F1';
}
function show(){
 let v=(location.hash||'#today').slice(1);
 if(!VIEWS.find(x=>x.id===v)&&!SUBVIEWS.includes(v))v='today';
 if(v==='lesson'&&!L||v==='game'&&!G||v==='chat'&&!CHAT){location.replace('#'+lastMain);return}
 if(v!=='lesson'&&L){stopSpeak();micStop();L=null}
 if(v!=='game'&&G){gClear();G=null}
 if(v!=='chat'&&CHAT){micStop();CHAT=null}
 stopSpeak();
 const main=VIEWS.find(x=>x.id===v);
 {const vi=x=>VIEWS.findIndex(y=>y.id===x),was=document.body.dataset.screen,a=vi(was),c=vi(v);
  document.body.dataset.dir=!was||was===v?'':(a>=0&&c>=0?(c>a?'fwd':'back'):(c>=0?'back':'fwd'))}
 if(main)lastMain=v;
 document.body.dataset.screen=v;
 document.body.classList.toggle('full',['lesson','game','chat'].includes(v));
 document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id==='s-'+v));
 const navOn=main?v:(['note','dict','voices','sound'].includes(v)?'practice':lastMain);
 document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('on',b.dataset.view===navOn));
 renderTop();
 if(v==='today')renderToday();if(v==='course')renderCourse();if(v==='practice')renderPractice();if(v==='toons')renderToons();if(v==='progress')renderProgress();
 if(v==='dict')renderDict();if(v==='sound')renderSound();if(v==='voices')renderVoices();
 if(v==='note'){const d=DAYS[curDay()];$('noteBody').innerHTML='';noteUI($('noteBody'),d.write,d.n,()=>goto('practice'),false)}
 window.scrollTo({top:0,behavior:'instant'});
 reveal(document.getElementById('s-'+v));requestAnimationFrame(navInd);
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
