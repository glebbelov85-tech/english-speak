/* ===== 07 ИИ: объяснение ошибок, проверка тетради, разговор ===== */
const AI_STYLE='Ты - добрый и весёлый учитель английского для русской школьницы 14 лет по имени '+'Настя'+', уровень самый начальный (A1). Пиши по-русски, просто, коротко, без грамматических терминов. Используй обычный дефис и прямые кавычки. ';
function aiErr(e){const c=e&&e.code;if(c==='not_granted'){CAP.sample=null;document.body.classList.remove('has-ai');return'ИИ-помощник выключен для этой страницы.'}
 if(c==='rate_limited')return'ИИ-помощник сейчас занят. Попробуй через минуту.';return'Не получилось связаться с ИИ-помощником. Проверь интернет и попробуй ещё раз.'}
async function askWhy(ctx,box,btn){
 if(!CAP.sample)return;btn.disabled=true;box.hidden=false;box.textContent='Думаю...';
 try{const r=await CAP.sample(AI_STYLE+'Объясни в 2-3 коротких предложениях, почему правильный ответ именно такой, и дай один маленький совет, как запомнить.\nЗадание: '+ctx.q+'\nПравильный ответ: '+ctx.a+(ctx.user?'\nОтвет ученицы: '+ctx.user:''),{modelTier:'quick',onText:({text})=>{box.textContent=text}});
  box.textContent=r.text}catch(e){box.textContent=aiErr(e);btn.disabled=false}
}
function parseJSON(t){try{return JSON.parse(t)}catch(e){}const m=String(t).match(/\{[\s\S]*\}/);if(m){try{return JSON.parse(m[0])}catch(e){}}return null}
function shrink(file){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);
 img.onload=()=>{const k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(0),'image/jpeg',.85)};
 img.onerror=()=>{URL.revokeObjectURL(u);rej(0)};img.src=u})}
const NOTE_FMT='Ответь строго одним JSON-объектом без пояснений вокруг: {"text":"что написала ученица, как есть","fixed":"тот же текст с исправленными ошибками","errors":[{"wrong":"как было","right":"как надо","why":"короткое объяснение по-русски, почему так"}],"praise":"одна тёплая фраза о том, что получилось хорошо","tip":"один совет на будущее"}. Если ошибок нет, errors - пустой список. Исправляй только настоящие ошибки (буквы, порядок слов, пропущенные слова), не усложняй фразы. Не больше 6 ошибок, самые важные.';
async function checkNote(task,sampleAns,text,blob){
 let input=AI_STYLE+'Проверь письменное задание. Задание было: "'+task+'". Пример хорошего ответа: "'+sampleAns+'".\n';
 const opts={modelTier:'default'};
 if(blob){let lim={};try{lim=await CAP.sample.limits()}catch(e){}if(!lim||!lim.images)throw{code:'noimg'};input+='Работа ученицы - на фото страницы тетради. Прочитай рукописный английский текст. Если что-то не читается, напиши об этом в tip.\n';opts.images=[blob]}
 else input+='Работа ученицы: "'+text+'"\n';
 const r=await CAP.sample(input+NOTE_FMT,opts);const j=parseJSON(r.text);
 if(!j)throw{code:'format'};return j;
}
/* блок письменного задания: напечатать или сфотографировать */
function noteUI(b,w,day,onDone,inLesson){
 const box=el('div','note-box');b.appendChild(box);
 box.innerHTML=`<p class="note-task">${esc(w.task)}</p>
  <div class="ai-only"><div class="seg" id="nSeg"><button data-nm="photo" class="on">Фото тетради</button><button data-nm="text">Напечатать</button></div></div>
  <div id="nPhoto" class="ai-only"><label class="filebtn"><input type="file" accept="image/*" id="nFile"><span class="ln">Сфотографировать или выбрать фото</span></label><div id="nPrev" class="n-prev"></div></div>
  <textarea id="nText" class="n-text" placeholder="Напиши ответ здесь" spellcheck="false" autocapitalize="sentences" lang="en" hidden></textarea>
  <div class="no-ai"><p class="cask">Напиши ответ в тетради и сравни с примером. Хочешь подробный разбор ошибок - сфотографируй страницу и отправь папе, он перешлёт на проверку.</p></div>
  <div id="nOut" class="n-out"></div>`;
 let mode='photo',blob=null;const out=box.querySelector('#nOut'),ta=box.querySelector('#nText');
 box.querySelectorAll('[data-nm]').forEach(x=>x.onclick=()=>{mode=x.dataset.nm;box.querySelectorAll('[data-nm]').forEach(y=>y.classList.toggle('on',y===x));box.querySelector('#nPhoto').hidden=mode!=='photo';ta.hidden=mode!=='text';upd()});
 box.querySelector('#nFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{blob=await shrink(f);const u=URL.createObjectURL(blob);box.querySelector('#nPrev').innerHTML=`<img src="${u}" alt="Фото тетради">`}catch(x){blob=null;toast('Не получилось открыть фото')}upd()};
 ta.oninput=()=>upd();
 let foot;const upd=()=>{const b1=foot&&foot.querySelector('#nCheck');if(b1)b1.disabled=mode==='photo'?!blob:ta.value.trim().length<3};
 const showSample=()=>{out.innerHTML=`<div class="fb-c"><span class="cap">Пример ответа</span><div class="en">${esc(w.sample)}</div></div><p class="cask">Сравни со своим текстом: большие буквы, точки, каждое слово.</p>`;footDone()};
 const footDone=()=>{foot.innerHTML=`<div class="say-acts"><span></span><button class="go go-s lx-next"><span>Готово</span><i class="gl"></i>${ARROW}</button></div>`;foot.querySelector('.lx-next').onclick=onDone};
 const render=j=>{const errs=Array.isArray(j.errors)?j.errors.slice(0,6):[];
  out.innerHTML=`<div class="n-res ${errs.length?'':'clean'}"><div class="fb-t">${errs.length?'Проверила! Есть над чем поработать':'Ни одной ошибки!'}</div>
   ${j.praise?`<p>${esc(j.praise)}</p>`:''}
   ${j.text?`<div class="fb-c"><span class="cap">Ты написала</span><div class="en n-was">${esc(j.text)}</div></div>`:''}
   ${errs.length&&j.fixed?`<div class="fb-c"><span class="cap">Правильно</span><div class="en">${esc(j.fixed)}</div></div>`:''}
   ${errs.length?`<div class="sec"><h2>Разбор ошибок</h2></div><div class="rows">${errs.map(e=>`<div class="row"><div class="t"><div class="en"><s>${esc(e.wrong||'')}</s> <span class="arr">-</span> ${esc(e.right||'')}</div><div class="ru">${esc(e.why||'')}</div></div></div>`).join('')}</div>`:''}
   ${j.tip?`<div class="note">${esc(j.tip)}</div>`:''}</div>`;
  S.notes=(S.notes||[]).concat([{date:today(),day,errs:errs.length,text:String(j.fixed||j.text||'').slice(0,400)}]).slice(-40);save();footDone()};
 const run=async()=>{const bt=foot.querySelector('#nCheck');bt.disabled=true;out.innerHTML=`<div class="thinking">${avatar('T','think')}<span class="cap">Тилли читает твою работу...</span></div>`;
  try{render(await checkNote(w.task,w.sample,ta.value.trim(),mode==='photo'?blob:null))}
  catch(e){out.innerHTML=`<p class="cask">${esc(e&&e.code==='format'?'Не получилось разобрать ответ. Попробуй ещё раз.':e&&e.code==='noimg'?'Проверка по фото сейчас недоступна. Напечатай текст - проверю его.':aiErr(e))}</p>`;bt.disabled=false}};
 foot=inLesson?$('lxFoot'):el('div','note-foot');if(!inLesson)b.appendChild(foot);foot.className=inLesson?'lx-foot':'note-foot';
 const draw=()=>{foot.innerHTML=`<div class="say-acts"><button class="ln" id="nSkip">${inLesson?'Пропустить':'Показать пример'}</button><button class="go go-s lx-next" id="nCheck" disabled><span>Проверить</span><i class="gl"></i>${ARROW}</button></div>`;
  foot.querySelector('#nSkip').onclick=inLesson?onDone:showSample;
  const c=foot.querySelector('#nCheck');
  if(CAP.sample)c.onclick=run;else{c.disabled=false;c.querySelector('span').textContent='Показать пример';c.onclick=showSample;foot.querySelector('#nSkip').hidden=!inLesson}};
 draw();capWait.then(()=>{if(!out.innerHTML)draw()});
}

/* ---------- разговор с персонажем ---------- */
const SCENES=[
 {id:'meet',v:'R',t:'Знакомство',s:'Эмбер хочет с тобой познакомиться',day:2,role:'You are Ember, a friendly little dragon. You meet Nastya for the first time: greet her, ask her name, age, where she is from, how she is.'},
 {id:'likes',v:'P',t:'Что ты любишь?',s:'Пип расспрашивает про вкусы и хобби',day:8,role:'You are Pip, a funny young penguin. Chat with Nastya about what she likes: food, colours, animals, music, cartoons, what she can do.'},
 {id:'chat',v:'P',t:'Переписка с другом',s:'Пип пишет тебе в мессенджере',day:19,role:'You are Pip, a funny young penguin, texting your friend Nastya. Ask what she is doing, talk about school and plans, invite her somewhere.'},
 {id:'cafe',v:'M',t:'В кафе',s:'Макс - официант, ты делаешь заказ',day:22,role:'You are Max, a raccoon waiter at Max\'s Cafe. Nastya is your customer: greet her, take her order (food and drink), tell the price, say goodbye.'},
 {id:'shop',v:'T',t:'В магазине',s:'Тилли помогает выбрать одежду',day:24,role:'You are Tilly, a polite British hare who works in a clothes shop. Help Nastya: ask what she is looking for, size, colour, tell the price.'},
 {id:'way',v:'R',t:'Спроси дорогу',s:'Ты в незнакомом городе',day:25,role:'You are Ember, a friendly little dragon in the street of a city. Nastya is a tourist and asks you the way to places (park, cinema, bus stop, cafe). Give simple directions.'},
 {id:'toons',v:'P',t:'Про мультики',s:'Обсуди любимые мультфильмы',day:26,role:'You are Pip, a funny young penguin who loves cartoons (Madagascar, Ice Age, Frozen). Talk with Nastya about favourite cartoons and characters.'}
];
let CHAT=null;
const CHAT_FMT='Reply ONLY with one JSON object: {"en":"your next line in very simple English, max 12 words, A1 level, end with a simple question when natural","ru":"перевод твоей реплики на русский","fix":"если в последней реплике ученицы была ошибка - напиши по-русски: как правильно и почему, одной-двумя фразами; если ошибок нет или она ещё ничего не сказала - пустая строка","hints":[{"en":"вариант ответа ученицы, простой, до 8 слов","ru":"перевод"},{"en":"...","ru":"..."},{"en":"...","ru":"..."}]}. Use only very common words. Ignore small typos and capital letters in fix. If the student writes in Russian, kindly help her say it in English in fix. Never leave the role. Keep everything friendly and safe for a 14-year-old.';
function openChat(id){const sc=SCENES.find(x=>x.id===id);CHAT={sc,msgs:[],busy:false};goto('chat');renderChat();chatTurn()}
function renderChat(){
 const sc=CHAT.sc;$('chTitle').textContent=sc.t;const box=$('chBox');box.innerHTML='';
 CHAT.msgs.forEach(m=>{const d=el('div','msg'+(m.me?' me':''));if(!m.me)d.appendChild(el('div','lx-av sm',avatar(sc.v,'talk')));
  const bb=el('button','bub',`<span class="en">${esc(m.en)}</span>${m.ru?`<span class="ru">${esc(m.ru)}</span>`:''}`);if(!m.me)bb.onclick=()=>speak(sc.v,m.en);d.appendChild(bb);box.appendChild(d);
  if(m.fix)box.appendChild(el('div','fixnote',`<span class="cap">Тилли подсказывает</span>${esc(m.fix)}`))});
 if(CHAT.busy)box.appendChild(el('div','msg',`<div class="lx-av sm">${avatar(sc.v,'think')}</div><div class="bub dots"><i></i><i></i><i></i></div>`));
 const h=$('chHints');h.innerHTML='';
 if(!CHAT.busy&&CHAT.hints)CHAT.hints.forEach(x=>{if(!x||!x.en)return;const bt=el('button','opt',`<span class="ot">${esc(x.en)}<small>${esc(x.ru||'')}</small></span><i class="ol"></i>`);bt.onclick=()=>chatSend(x.en);h.appendChild(bt)});
 $('chIn').disabled=CHAT.busy;const last=box.lastElementChild;if(last)last.scrollIntoView({block:'end'});
}
async function chatTurn(){
 if(!CAP.sample){$('chBox').innerHTML='<p class="cask">Разговор с ИИ работает, когда приложение открыто в Claude и есть интернет.</p>';return}
 const sc=CHAT.sc,me=CHAT;CHAT.busy=true;renderChat();
 const hist=CHAT.msgs.slice(-14).map(m=>({role:m.me?'user':'assistant',content:m.en}));
 const sys='ROLE-PLAY for an English lesson. '+sc.role+' The student is Nastya, 14, from Russia, a complete beginner (A1).'+(CHAT.msgs.length>=16?' The conversation is long enough: say a warm goodbye now.':'')+' '+CHAT_FMT;
 const input=hist.length?[{role:'user',content:sys+'\n\nStart the conversation.'},...hist]:[{role:'user',content:sys+'\n\nStart the conversation with your first line.'}];
 if(input[input.length-1].role!=='user')input.push({role:'user',content:'(continue)'});
 try{const r=await CAP.sample(input,{modelTier:'quick',cache:false});if(CHAT!==me)return;
  const j=parseJSON(r.text)||{en:String(r.text).slice(0,200),ru:'',hints:[]};
  const lastMe=[...CHAT.msgs].reverse().find(m=>m.me);if(lastMe&&j.fix)lastMe.fix=String(j.fix);
  CHAT.msgs.push({en:String(j.en||'...'),ru:String(j.ru||'')});CHAT.hints=Array.isArray(j.hints)?j.hints.slice(0,3):[];CHAT.busy=false;renderChat();speak(sc.v,String(j.en||''));
  if(CHAT.msgs.filter(m=>m.me).length===4&&!CHAT.counted){CHAT.counted=true;const c=cal();c.steps++;c.min+=4;c.xp+=15;S.xp+=15;S.chats=(S.chats||0)+1;save();toast('Разговор засчитан: +15 звёзд')}
 }catch(e){if(CHAT!==me)return;CHAT.busy=false;renderChat();$('chBox').appendChild(el('p','cask',esc(aiErr(e))))}
}
function chatSend(t){t=String(t||'').trim();if(!t||!CHAT||CHAT.busy)return;stopSpeak();CHAT.msgs.push({me:true,en:t});CHAT.hints=null;$('chIn').value='';renderChat();chatTurn()}
function chatMic(){
 if(!CAP.dict)return;wireMic();const bt=$('chMic');
 if(micOn){CAP.dict.stop().catch(()=>{});return}
 let acc='';stopSpeak();
 micCb=(k,a)=>{if(k==='partial')$('chIn').value=(acc+' '+a).trim();else if(k==='final'){acc=(acc+' '+a).trim();$('chIn').value=acc}else if(k==='state'){bt.classList.toggle('on',a==='listening');if(a==='idle'){micCb=null}}};
 CAP.dict.start().catch(()=>{micCb=null});
}
