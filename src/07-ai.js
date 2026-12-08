/* ===== 07 без интернета: объяснение ошибок, самопроверка тетради, сценки с героями ===== */

/* ---------- "Почему?": заранее написанные объяснения ---------- */
const GRAM=[
 [/^(am|i'm)$/i,'"am" идёт только с "I": I am = I\'m, дословно "я есть". По-русски это слово пропускают, а в английском без него нельзя.'],
 [/^is$/i,'"is" - когда говорим про одного: he, she, it, my cat, the lion. "My cat is small" - дословно "моя кошка есть маленькая".'],
 [/^are$/i,'"are" - для you, we, they и когда предметов много: "How are you?", "Penguins are funny".'],
 [/^a$/i,'"a" ставят перед одним предметом: a cat, a burger, a pen. В русском такого слова нет - просто запоминай фразу целиком, вместе с "a".'],
 [/^an$/i,'"an" - то же, что "a", но перед гласным звуком: an apple.'],
 [/^the$/i,'"the" - когда понятно, о каком именно предмете речь: the park, the lion (вот этот, в зоопарке).'],
 [/^(my|your)$/i,'my - "мой, моя, моё, мои", your - "твой, ваш". Эти слова не меняются и стоят перед предметом: my name, your cat.'],
 [/^(do|don't|does)$/i,'"do" помогает задать вопрос (Do you like...?) и сказать "не" (I don\'t like...). Само по себе оно ничего не значит.'],
 [/^(can|can't)$/i,'"can" - "могу, умею". После него слово не меняется: I can swim - без to и без -ing.'],
 [/^(like|love|likes|want)$/i,'like - "нравится", love - "очень люблю", want - "хочу". Про другого человека добавляют -s: "My friend likes pizza".'],
 [/^(in|on|at)$/i,'Маленькие слова места и времени: in Russia, on Monday, at seven. Их не переводят по одному, а запоминают вместе с фразой.'],
 [/^from$/i,'"from" - "из": I\'m from Russia - "я из России". Без from получится "я - Россия".'],
 [/^to$/i,'"to" - "в, к": go to school. И после want: I want to go - "я хочу пойти".'],
 [/^(have|has)$/i,'"have" - "у меня есть": I have a cat. По-русски "у меня", а по-английски дословно "я имею".'],
 [/^(what|what's|where|who|who's|how)$/i,'Вопросительные слова стоят в начале: what - что, where - где, who - кто, how - как. What\'s = what is.'],
 [/^(this|that|that's)$/i,'this - "это" (рядом), that - "то" (подальше). That\'s = that is.'],
 [/^(it|it's)$/i,'"it" - "оно, это" про вещь, животное, погоду. It\'s = it is, дословно "это есть".'],
 [/^(he|she|her|his)$/i,'he - он, she - она. his - его, her - её.'],
 [/^(i)$/i,'"I" - это "я". Всегда большая буква, даже в середине предложения.'],
 [/^(not|no)$/i,'"no" - "нет" в ответе. "not" - "не" внутри фразы: I\'m not sad.'],
 [/^(go|get|eat|watch|play|do)$/i,'Это слово-действие. В английском порядок строгий: кто - действие - что/где. I go to school.'],
 [/^(let's)$/i,'"Let\'s" - "давай": Let\'s go! - "Пошли!", Let\'s watch it - "Давай посмотрим".'],
 [/^(very|so|too)$/i,'very - "очень", so - "так, такой", too - "слишком" (а в конце фразы - "тоже"). Они стоят перед словом: so cute, too big.']
];
const gramFor=w=>{w=String(w||'').toLowerCase().replace(/[.,!?]/g,'');const g=GRAM.find(x=>x[0].test(w));return g?g[1]:''};
/* объяснение из подсказки дня, если правило там про это слово */
function tipFor(day,words){
 const d=DAYS[day];if(!d||!d.tip)return '';
 const tx=(d.tip.title+' '+d.tip.text+' '+d.tip.ex.map(e=>e[0]).join(' ')).toLowerCase();
 return words.some(w=>w&&w.length>1&&new RegExp('(^|[^a-z\'])'+w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z\']|$)').test(tx))?d.tip.title+'. '+d.tip.text:'';
}
const lowT=s=>toks(s).map(x=>x.toLowerCase());
/* буквы: что совпало, что нет (по самой длинной общей части) */
function charDiff(a,b){
 const A=a.split(''),B=b.split(''),m=A.length,n=B.length,T=[];for(let i=0;i<=m;i++){T[i]=new Array(n+1).fill(0)}
 for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)T[i][j]=A[i].toLowerCase()===B[j].toLowerCase()?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
 let i=0,j=0,h='';while(i<m&&j<n){if(A[i].toLowerCase()===B[j].toLowerCase()){h+=esc(B[j]);i++;j++}else if(T[i+1][j]>=T[i][j+1]){i++}else{h+=`<b class="dx">${esc(B[j])}</b>`;j++}}
 while(j<n){h+=`<b class="dx">${esc(B[j])}</b>`;j++}return h}
function explain(w){
 const P=[];const add=(t,cls)=>P.push(`<p${cls?` class="${cls}"`:''}>${t}</p>`);
 const it=w.it;
 if(w.k==='mean'&&w.x&&it){
  add(`<b>"${esc(w.x.en)}"</b> значит "${esc(w.x.ru)}".`);
  add(`А <b>"${esc(it.en)}"</b> - это "${esc(it.ru)}".`);
  const diff=lowT(it.en).filter(t=>!lowT(w.x.en).includes(t));
  const r=tipFor(it.day,diff)||diff.map(gramFor).find(Boolean);if(r)add(esc(r),'why-r');
  if(it.pr)add(`Звучит так: <i>${esc(it.pr)}</i>. Скажи это вслух 2 раза - так фраза запомнится быстрее.`);
 }else if(w.k==='build'&&it){
  const R=lowT(it.en),U=(w.user||[]).map(x=>String(x).toLowerCase());
  const miss=R.filter(t=>!U.includes(t)),extra=U.filter(t=>!R.includes(t));
  if(!miss.length&&!extra.length){add('Все слова верные, только порядок другой.');add('В английском порядок слов строгий: <b>кто - что делает - всё остальное</b>. В вопросе первым идёт вопросительное слово или "Do / Can / Are".','why-r')}
  else{if(miss.length)add(`Не хватает: <b>${miss.map(esc).join(', ')}</b>.`);if(extra.length)add(`Лишнее: <s>${extra.map(esc).join(', ')}</s>.`);
   const r=tipFor(it.day,miss.concat(extra))||miss.concat(extra).map(gramFor).find(Boolean);if(r)add(esc(r),'why-r')}
  add(`Правильно: <b>${esc(it.en)}</b> - ${esc(it.ru)}.`);
 }else if(w.k==='gap'){
  const g=w.g,mine=g.q.replace('___',w.user||'...').replace(/\s*\(.*?\)/g,'');
  add(`С "${esc(w.user||'')}" получается <s>${esc(mine)}</s> - так не говорят.`);
  add(`Правильно: <b>${esc(g.full)}</b> - ${esc(g.ru)}.`);
  const r=tipFor(w.day,[g.a])||gramFor(g.a)||gramFor(w.user);if(r)add(esc(r),'why-r');else add('Запомни эту фразу целиком, как одно слово - так её проще сказать в разговоре.','why-r');
 }else if(w.k==='type'&&it){
  const u=String(w.user||'').trim();
  add(`Ты написала: <span class="en">${esc(u)}</span>`);
  add(`Правильно: <span class="en">${charDiff(u,it.en)}</span>`);
  add('Буквы, которые надо исправить, выделены. Английские слова часто пишутся не так, как слышатся - поэтому их запоминают глазами: посмотри на слово, закрой и напиши ещё раз в тетради.','why-r');
  if(it.pr)add(`Звучит: <i>${esc(it.pr)}</i>`);
 }else{if(w.a)add(`Правильно: <b>${esc(w.a)}</b>`)}
 return P.join('');
}
function askWhy(w,box,btn){btn.disabled=true;box.hidden=false;box.innerHTML=`<div class="why"><span class="cap">${avatar('T','talk')}Тилли объясняет</span>${explain(w)}</div>`;
 requestAnimationFrame(()=>box.scrollIntoView({block:'nearest',behavior:'smooth'}))}

/* ---------- письменное задание: самопроверка ---------- */
let VOCAB=null;
function vocab(){if(VOCAB)return VOCAB;const s=new Set();const put=t=>lowT(t).forEach(x=>s.add(x.replace(/'s$/,'')).add(x));
 DAYS.forEach(d=>{if(!d)return;d.items.concat(d.sents).forEach(x=>put(x.en));d.dialog.forEach(x=>put(x.en));(d.story||[]).forEach(x=>put(x.en));if(d.tell)put(d.tell.en);if(d.write)put(d.write.sample);d.gaps.forEach(g=>put(g.full||''))});
 SCENES.forEach(sc=>sc.turns.forEach(t=>{put(t.en);t.opts.forEach(o=>{if(o.ok)put(o.en)})}));
 'a an the and or but is am are was were be he she it we they you me him her us them his its our their this that these those here there what who where when why how yes no not very too so of to in on at for with from by up out about my your am do does did have has had can will would i'.split(' ').forEach(x=>s.add(x));
 return VOCAB=s}
const APOS={im:"I'm",dont:"don't",cant:"can't",whats:"what's",thats:"that's",doesnt:"doesn't",isnt:"isn't",ive:"I've",youre:"you're",lets:"let's",its:"it's"};
function autoCheck(text){
 const out=[],V=vocab(),seen=new Set();const push=(k,m)=>{if(!seen.has(k)){seen.add(k);out.push(m)}};
 const t=text.trim();if(!t)return out;
 if(/[а-яё]/i.test(t))push('ru','Есть русские буквы. Пиши английскими буквами - даже имена: Nastya, Russia.');
 const sents=t.split(/(?<=[.!?])\s+/).filter(Boolean);
 const low=sents.filter(s=>{const c=s.replace(/^[^A-Za-zА-Яа-я]+/,'')[0];return c&&c!==c.toUpperCase()});
 if(low.length)push('cap','Каждое предложение начинается с большой буквы: '+low.map(s=>'"'+esc(s.split(/\s+/)[0])+'"').join(', ')+'.');
 if(!/[.!?)]$/.test(t))push('end','В конце поставь точку, ! или ?');
 if(/(^|[^A-Za-z'])i([^A-Za-z']|$)/.test(t))push('i','"I" (я) всегда пишется большой буквой.');
 const words=t.replace(/[’`]/g,"'").split(/[^A-Za-z']+/).filter(Boolean);
 words.forEach((w,i)=>{const lw=w.toLowerCase().replace(/^'+|'+$/g,'');if(!lw)return;
  if(APOS[lw]&&!(lw==='its'||lw==='lets'))return push('ap:'+lw,`"${esc(w)}" пишется с апострофом: <b>${esc(APOS[lw])}</b>`);
  if(V.has(lw)||V.has(lw.replace(/'s$/,''))||V.has(lw.replace(/s$/,''))||lw.length<3)return;
  if(i>0&&/^[A-Z]/.test(w))return;/* имя или название */
  let best=null,bd=9;V.forEach(v=>{if(Math.abs(v.length-lw.length)>2)return;const d=lev(lw,v);if(d<bd||d===bd&&best&&v.length===lw.length){bd=d;best=v}});
  if(best&&bd<=(lw.length>5?2:1))push('w:'+lw,`Проверь слово "<s>${esc(w)}</s>" - может быть, <b>${esc(best)}</b>?`)});
 return out}
function noteUI(b,w,day,onDone,inLesson){
 const box=el('div','note-box');b.appendChild(box);
 box.innerHTML=`<p class="note-task">${esc(w.task)}</p>
  <div class="seg" id="nSeg"><button data-nm="paper" class="on">В тетради</button><button data-nm="text">Напечатать</button></div>
  <div id="nPaper"><p class="cask">Напиши ответ в тетради, потом нажми "Проверить" - сравним с примером. Можно сфотографировать страницу, чтобы фото было рядом с примером.</p>
   <label class="filebtn"><input type="file" accept="image/*" capture="environment" id="nFile"><span class="ln">Сфотографировать страницу</span></label><div id="nPrev" class="n-prev"></div></div>
  <textarea id="nText" class="n-text" placeholder="Напиши ответ здесь" spellcheck="false" autocapitalize="sentences" lang="en" hidden></textarea>
  <div id="nOut" class="n-out"></div>`;
 let mode='paper',photo='';const out=box.querySelector('#nOut'),ta=box.querySelector('#nText');
 box.querySelectorAll('[data-nm]').forEach(x=>x.onclick=()=>{mode=x.dataset.nm;box.querySelectorAll('[data-nm]').forEach(y=>y.classList.toggle('on',y===x));box.querySelector('#nPaper').hidden=mode!=='paper';ta.hidden=mode!=='text';if(mode==='text')ta.focus();upd()});
 box.querySelector('#nFile').onchange=e=>{const f=e.target.files[0];if(!f)return;if(photo)URL.revokeObjectURL(photo);photo=URL.createObjectURL(f);box.querySelector('#nPrev').innerHTML=`<img src="${photo}" alt="Фото тетради">`};
 ta.oninput=()=>upd();
 let foot;const upd=()=>{const b1=foot&&foot.querySelector('#nCheck');if(b1)b1.disabled=mode==='text'&&ta.value.trim().length<3};
 const CHECK=['Каждое предложение начинается с большой буквы','В конце каждого - точка, ! или ?','"I" (я) - большая буква','Каждое слово написано как в примере - проверь по буквам'];
 const footDone=()=>{foot.innerHTML=`<div class="say-acts"><span></span><button class="go go-s lx-next"><span>Готово</span><i class="gl"></i>${ARROW}</button></div>`;foot.querySelector('.lx-next').onclick=onDone};
 const run=()=>{const txt=ta.value.trim(),typed=mode==='text'&&txt;
  const iss=typed?autoCheck(txt):[];
  let h='';
  if(typed)h+=`<div class="n-res ${iss.length?'':'clean'}"><div class="fb-t">${iss.length?'Проверила! Вот что поправить':'Ошибок не нашла!'}</div>
   <div class="fb-c"><span class="cap">Ты написала</span><div class="en n-was">${esc(txt)}</div></div>
   ${iss.length?`<div class="rows">${iss.map(m=>`<div class="row"><div class="t"><div class="ru">${m}</div></div></div>`).join('')}</div>`:''}</div>`;
  else if(photo)h+=`<div class="n-prev"><img src="${photo}" alt="Фото тетради"></div>`;
  h+=`<div class="fb-c"><span class="cap">Пример ответа</span><div class="en">${esc(w.sample)}</div></div>`;
  h+=`<p class="cask">${typed?'Твой ответ может отличаться от примера - это нормально. Главное, чтобы слова были написаны верно.':'Сравни со своей записью и отметь, что получилось:'}</p>`;
  if(!typed)h+=`<div class="n-check">${CHECK.map((c,i)=>`<label><input type="checkbox" data-ck="${i}"><span>${esc(c)}</span></label>`).join('')}</div>`;
  out.innerHTML=h;box.querySelector('#nSeg').hidden=true;box.querySelector('#nPaper').hidden=true;ta.hidden=true;
  S.notes=(S.notes||[]).concat([{date:today(),day,errs:typed?iss.length:null,text:(typed?txt:w.sample).slice(0,400)}]).slice(-40);save();
  footDone();out.scrollIntoView({block:'start',behavior:'smooth'})};
 foot=inLesson?$('lxFoot'):el('div','note-foot');if(!inLesson)b.appendChild(foot);foot.className=inLesson?'lx-foot':'note-foot';
 foot.innerHTML=`<div class="say-acts"><button class="ln" id="nSkip">${inLesson?'Пропустить':'Назад'}</button><button class="go go-s lx-next" id="nCheck"><span>Проверить</span><i class="gl"></i>${ARROW}</button></div>`;
 foot.querySelector('#nSkip').onclick=onDone;foot.querySelector('#nCheck').onclick=run;upd();
}

/* ---------- сценки с героями: готовые ответы, три уровня ---------- */
const SCENES=JSON.parse(document.getElementById('scenes').textContent);
const LVL=[null,{t:'С переводом',s:'варианты с переводом'},{t:'Без перевода',s:'варианты без перевода'},{t:'Сама',s:'говори или пиши сама, подсказка по кнопке'}];
let CHAT=null;
const sceneFor=n=>SCENES.find(s=>s.day===n);
function openChat(id,o){o=o||{};const sc=SCENES.find(x=>x.id===id);if(!sc)return;
 const st=(S.scenes||{})[id];
 CHAT={sc,lvl:o.lvl||(st?Math.min(3,st.lvl+1):1),ti:-1,msgs:[],errs:0,day:o.day||0,hints:0,busy:true,opts:null,showOpts:false};
 goto('chat');$('chTitle').textContent=sc.t+' · '+LVL[CHAT.lvl].t;$('chBox').innerHTML=`<div class="lx-load cap">Загружаю звук...</div>`;$('chHints').innerHTML='';
 const me=CHAT;loadDay(sc.day).then(()=>{if(CHAT===me)chatNext()});
}
function chatSay(v,en,done){speak(v,en,{done})}
function chatNext(){const c=CHAT;c.ti++;const t=c.sc.turns[c.ti];
 if(!t){chatEnd();return}
 c.msgs.push({en:t.en,ru:t.ru});c.opts=shuffle(t.opts);c.showOpts=c.lvl<3;c.busy=false;renderChat();
 chatSay(c.sc.v,t.en);
}
function renderChat(){
 const c=CHAT,sc=c.sc,box=$('chBox');box.innerHTML='';
 c.msgs.forEach((m,i)=>{
  if(m.fix){box.appendChild(el('div','fixnote',`<span class="cap">Тилли подсказывает</span><s>${esc(m.wrong)}</s><br>${esc(m.fix)}`));return}
  if(m.heard){box.appendChild(el('div','fixnote heardnote',`<span class="cap">Твой ответ</span>${esc(m.heard)}`));return}
  const d=el('div','msg'+(m.me?' me':''));if(!m.me)d.appendChild(el('div','lx-av sm',avatar(sc.v,'talk')));
  const hideRu=!m.me&&c.lvl>=2&&!m.open;
  const bb=el('button','bub',`<span class="en">${esc(m.en)}</span>${m.ru?`<span class="ru">${hideRu?'<i class="tap-ru">нажми - перевод</i>':esc(m.ru)}</span>`:''}`);
  bb.onclick=()=>{if(hideRu){m.open=1;renderChat()}speak(m.me?'N':sc.v,m.en,{btn:bb})};d.appendChild(bb);box.appendChild(d)});
 const h=$('chHints');h.innerHTML='';
 if(c.done){h.hidden=true;$('chForm').hidden=true}
 else{h.hidden=false;$('chForm').hidden=false;
  if(!c.busy&&c.opts){
   if(c.showOpts)c.opts.forEach((o,i)=>{const bt=el('button','opt'+(o.bad?' wrong':''),`<span class="ot">${esc(o.en)}${c.lvl===1?`<small>${esc(o.ru)}</small>`:''}</span><i class="ol"></i>`);bt.disabled=!!o.bad;bt.onclick=()=>chatPick(o);h.appendChild(bt)});
   else{const hb=el('button','ln',`<span class="emo-s">💡</span> Подсказка`);hb.onclick=()=>{c.showOpts=true;c.hints++;renderChat()};h.appendChild(hb)}}}
 $('chIn').disabled=c.busy||c.done;
 const last=box.lastElementChild;if(last)last.scrollIntoView({block:'end',behavior:'smooth'});
}
function chatPick(o,heard){const c=CHAT;if(!c||c.busy)return;stopSpeak();
 if(!o.ok){c.errs++;o.bad=true;sfx.bad();c.msgs.push({fix:o.why,wrong:o.en});renderChat();return}
 sfx.ok();c.busy=true;c.msgs.push({me:true,en:o.en,ru:c.lvl===1?o.ru:''});
 if(heard&&norm(heard)!==norm(o.en))c.msgs.push({heard});
 renderChat();
 const me=c;chatSay('N',o.en,()=>{if(CHAT!==me)return;
  if(o.re){c.msgs.push({en:o.re.en,ru:o.re.ru});renderChat();chatSay(c.sc.v,o.re.en,()=>{if(CHAT===me)setTimeout(chatNext,250)})}
  else setTimeout(chatNext,250)});
}
/* свой ответ голосом или текстом - ищем, какой вариант она имела в виду */
function chatSend(t){t=String(t||'').trim();const c=CHAT;if(!t||!c||c.busy||!c.opts)return;$('chIn').value='';
 let best=null,bs=0;c.opts.forEach(o=>{const s=Math.min(heardScore(o.en,t),heardScore(t,o.en)+.15);if(s>bs){bs=s;best=o}});
 if(best&&bs>=.6){chatPick(best,t);return}
 c.msgs.push({heard:t});c.msgs.push({fix:'Не совсем поняла. Скажи ещё раз чуть медленнее'+(c.showOpts?' или выбери вариант.':' или нажми "Подсказка".'),wrong:''});renderChat();
}
function chatEnd(){const c=CHAT,sc=c.sc;c.done=true;c.busy=false;
 S.scenes=S.scenes||{};const st=S.scenes[sc.id]||{lvl:0,n:0};const first=!st.n;
 st.n++;if(c.errs<=1&&!c.hints)st.lvl=Math.max(st.lvl,c.lvl);else st.lvl=Math.max(st.lvl,c.lvl-1);st.date=today();S.scenes[sc.id]=st;
 const xp=first?15:8;S.chats=(S.chats||0)+1;
 if(c.day)markStep(c.day,'scene',xp);else{const k=cal();k.steps++;k.min+=4;k.xp+=xp;S.xp+=xp}
 save();sfx.win();if(c.errs===0)setTimeout(()=>confetti(1),100);
 renderChat();
 const card=el('div','scene-end');
 const next=c.lvl<3?c.lvl+1:3;
 card.innerHTML=`${avatar(sc.v,'happy','xl jump')}<h2>${c.errs===0?'Без единой ошибки!':'Сценка пройдена!'}</h2>
  <p>${c.errs?'Ошибок: <b>'+c.errs+'</b>. ':''}+${xp} звёзд</p>
  <p class="cask">${c.lvl<3?'Сыграй ещё раз на уровне "'+LVL[next].t+'": '+LVL[next].s+'. Каждый раз немного сложнее - так фразы переходят в настоящую речь.':'Ты прошла самый сложный уровень! Повтори через пару дней, чтобы фразы не забылись.'}</p>
  <div class="say-acts"><button class="ln" id="scAgain">Ещё раз</button><button class="go go-s" id="scNext"><span>${c.lvl<3?'Сложнее':'Готово'}</span><i class="gl"></i>${ARROW}</button></div>`;
 $('chBox').appendChild(card);card.scrollIntoView({block:'end',behavior:'smooth'});
 card.querySelector('#scAgain').onclick=()=>openChat(sc.id,{lvl:c.lvl,day:c.day});
 card.querySelector('#scNext').onclick=()=>{if(c.lvl<3)openChat(sc.id,{lvl:next,day:c.day});else{CHAT=null;goto(c.day?'today':'practice')}};
}
function chatMic(){
 if(!CAP.dict){toast('Микрофон недоступен - напиши ответ');return}wireMic();const bt=$('chMic');
 if(micOn){CAP.dict.stop().catch(()=>{});return}
 let acc='';stopSpeak();
 micCb=(k,a)=>{if(k==='partial')$('chIn').value=(acc+' '+a).trim();else if(k==='final'){acc=(acc+' '+a).trim();$('chIn').value=acc}else if(k==='state'){bt.classList.toggle('on',a==='listening');if(a==='idle'){micCb=null;if(acc.trim())chatSend(acc)}}};
 CAP.dict.start().catch(()=>{micCb=null;toast('Микрофон недоступен - напиши ответ')});
}
