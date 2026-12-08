/* ===== 09 пять методов: из чего состоит ежедневный урок =====
 1. Разминка памяти - интервальное повторение (FSRS) + вспоминание + вперемешку + "угадай заранее"
 2. История дня - понятный ввод на слух: сначала без текста, потом вопросы, потом с текстом
 3. Новые фразы - фразы-блоки: слова учим внутри готовых фраз, сначала звук, потом буквы
 4. Эхо - shadowing: послушай, повтори, запиши себя и сравни; потом говори вместе с героем
 5. Мой рассказ - говорение по заданию: диалог, "твоя очередь", рассказ три раза всё быстрее */

/* ---------- запись своего голоса ---------- */
const REC={mr:null,stream:null,bad:false,told:false};
const canRec=()=>!REC.bad&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
async function recBegin(){
 const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
 REC.stream=stream;let mr;
 try{mr=new MediaRecorder(stream)}catch(e){stream.getTracks().forEach(t=>t.stop());REC.stream=null;throw e}
 const parts=[],t0=Date.now();
 const done=new Promise(res=>{mr.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(REC.stream===stream)REC.stream=null;
   const blob=new Blob(parts,{type:mr.mimeType||'audio/webm'});res({url:parts.length?URL.createObjectURL(blob):null,sec:(Date.now()-t0)/1000})}});
 mr.start();REC.mr=mr;
 return{stop(){try{if(mr.state!=='inactive')mr.stop()}catch(e){}return done},done};
}
function recStop(){try{if(REC.mr&&REC.mr.state!=='inactive')REC.mr.stop()}catch(e){}REC.mr=null}
function recRelease(){recStop();if(REC.stream){try{REC.stream.getTracks().forEach(t=>t.stop())}catch(e){}REC.stream=null}}
function recFail(e){const n=e&&e.name;REC.bad=true;
 if(!REC.told){REC.told=true;toast(n==='NotFoundError'?'Микрофон не найден. Повторяй вслух без записи':'Микрофон не разрешён. Повторяй вслух без записи')}}
/* проиграть свою запись */
function playMine(url,done){
 stopSpeak();const tok=speakTok,d=()=>{if(tok===speakTok&&done)done()};
 if(!url){d();return}
 const wa=()=>fetch(url).then(r=>r.arrayBuffer()).then(ab=>new Promise((res,rej)=>{const p=getCtx().decodeAudioData(ab,res,rej);if(p&&p.catch)p.catch(rej)}))
  .then(buf=>{if(tok!==speakTok)return;const c=getCtx(),s=c.createBufferSource();s.buffer=buf;s.connect(c.destination);s.onended=()=>{if(waSrc===s){waSrc=null;d()}};waSrc=s;s.start(0)})
  .catch(()=>{toast('Не получилось включить запись');d()});
 if(audMode==='wa'){wa();return}
 player=AEL;AEL.onplaying=AEL.ontimeupdate=null;AEL.onended=d;AEL.onerror=()=>{AEL.onerror=null;wa()};AEL.src=url;
 let p;try{p=AEL.play()}catch(e){wa();return}
 if(p)p.catch(e=>{if(e&&e.name==='AbortError')return;wa()});
}
const alive=ex=>L&&L.queue[L.i]===ex;
const nameOf=v=>(CH[v]||CH.R).ru;
/* найти карточку курса для строки диалога или истории: даёт подсказку произношения и повторение */
const findItem=en=>ALL.find(x=>norm(x.en)===norm(en));
const asItem=l=>{const f=findItem(l.en);return f?Object.assign({},f,{v:l.v||f.v}):{id:null,v:l.v||'R',en:l.en,ru:l.ru,pr:'',day:l.day}};

/* ---------- 1. Разминка памяти ---------- */
/* вперемешку: по очереди из разных дней, чтобы не шли подряд похожие */
function interleave(list){
 const by={};list.forEach(x=>(by[x.day]=by[x.day]||[]).push(x));
 const cols=Object.values(by).map(shuffle),out=[];
 while(cols.some(c=>c.length))cols.forEach(c=>{if(c.length)out.push(c.shift())});
 return out;
}
function qWarm(d){
 let list=dueItems().filter(x=>x.day<d.n).slice(0,14);
 if(list.length<6){
  const extra=learned().filter(x=>x.day<d.n&&!list.includes(x)).sort((a,b)=>(S.items[a.id].s||0)-(S.items[b.id].s||0)).slice(0,6-list.length);
  list=list.concat(extra);
 }
 const q=interleave(list).map(reviewEx);
 /* "угадай заранее": попытка до урока помогает запомнить новое лучше */
 const g=shuffle(d.words.filter(it=>canPic(it)&&picPoolOk(it)));
 g.slice(0,q.length?3:5).forEach(it=>q.push({t:'guess',it}));
 if(!q.length)d.words.slice(0,4).forEach(it=>q.push({t:'guess',it}));
 return q;
}
EX.guess=(ex,b)=>{const it=ex.it,pic=canPic(it)&&picPoolOk(it);
 head(b,'Угадай новое слово','Что это значит?');b.appendChild(el('p','cask small','Этого слова ещё не было - просто угадай. Ошибаться можно.'));
 const main=listenRow(b,it,true);
 setTimeout(()=>{if(alive(ex))sayItem(it,{btn:main})},300);
 const list=shuffle([it].concat(pic?distract(it,3,x=>x.em&&x.em!==it.em&&shortRu(x.ru)!==shortRu(it.ru)):distract(it,2)));
 const fin=ok=>answer(ok,{free:true,noRetry:true,title:ok?'Верно, угадано!':'Сегодня это слово выучим',correct:it.en+' - '+it.ru,ru:ok?it.en+' - '+it.ru:'',say:true});
 if(pic)options(b,list,x=>x.id===it.id,fin,{cls:'grid',html:x=>`<span class="emo">${x.em}</span><span class="lru">${esc(x.ru.split(/[,;(]/)[0].trim())}</span>`});
 else options(b,list,x=>x.id===it.id,fin,{text:x=>x.ru});
};

/* ---------- 2. История дня ---------- */
let storyTok=0;
function storyPlay(lines,o){
 o=o||{};const tok=++storyTok;
 const step=i=>{if(tok!==storyTok||(o.ex&&!alive(o.ex)))return;
  if(i>=lines.length){o.onLine&&o.onLine(-1);o.onEnd&&o.onEnd();return}
  o.onLine&&o.onLine(i);const l=lines[i];let moved=false;
  const nx=()=>{if(moved)return;moved=true;setTimeout(()=>step(i+1),o.slow?500:320)};
  speak(l.v,l.en,{slow:o.slow,done:nx});setTimeout(nx,Math.max(2400,l.en.length*(o.slow?150:95)));
 };
 step(o.from||0);
}
const storyStop=()=>{storyTok++;stopSpeak()};
EX.story=(ex,b)=>{const d=DAYS[ex.day],lines=d.story,blind=ex.pass===1;
 head(b,'История дня',blind?'Послушай историю':'Теперь с текстом');b.appendChild(el('p','cask small',blind?'Текста пока нет. Попробуй понять на слух - всё понимать не обязательно.':'Слушай и читай. Нажми на строчку, чтобы послушать её ещё раз.'));
 const box=el('div','chat story'+(blind?' blind':''));b.appendChild(box);
 const ms=lines.map((l,i)=>{const m=el('div','msg');m.appendChild(el('div','lx-av sm',avatar(l.who,'talk')));
  const bb=el('button','bub',`<span class="cap">${esc(CH[l.who].name)}</span>${blind?'<span class="dots"><i></i><i></i><i></i></span>':`<span class="en">${esc(l.en)}</span><span class="ru">${esc(l.ru)}</span>`}`);
  bb.onclick=()=>{if(blind)return;storyStop();mark(i);speak(l.v,l.en,{btn:bb,done:()=>mark(-1)})};
  m.appendChild(bb);box.appendChild(m);return m});
 const mark=i=>{ms.forEach((m,j)=>{m.classList.toggle('on',j===i);m.classList.toggle('past',i>=0&&j<i)});box.classList.toggle('playing',i>=0);
  if(i>=0&&!blind)ms[i].scrollIntoView({behavior:'smooth',block:'nearest'})};
 const ctl=el('div','story-ctl');
 const pb=el('button','say xl',SAY);pb.setAttribute('aria-label','Слушать историю');
 const sl=el('button','ln',blind?'<span class="emo-s">🐢</span> Медленно':'<span class="emo-s">🐢</span> Медленно, с текстом');
 ctl.appendChild(pb);ctl.appendChild(sl);b.insertBefore(ctl,box);
 let plays=0;
 const nb=nextBtn(blind?'Дальше: вопросы':'Дальше',()=>{storyStop();if(!blind){S.stories=S.stories||{};S.stories[ex.day]=today();save()}advance()});
 if(blind)nb.disabled=true;
 const play=slow=>{pb.classList.add('playing');storyPlay(lines,{ex,slow,onLine:mark,onEnd:()=>{pb.classList.remove('playing');plays++;nb.disabled=false;
  if(blind&&plays===1)toast('Можно послушать ещё раз или идти к вопросам')}})};
 pb.onclick=()=>{if(box.classList.contains('playing')){storyStop();pb.classList.remove('playing');mark(-1);return}play(false)};
 sl.onclick=()=>{storyStop();play(true)};
 setTimeout(()=>{if(alive(ex))play(false)},600);
};
EX.sq=(ex,b)=>{const q=ex.q,d=DAYS[ex.day];
 head(b,'Вопрос по истории',esc(q.q));
 const again=el('button','ln ln-ico',SAY+'Послушать историю ещё раз');
 again.onclick=()=>{if(again.classList.contains('playing')){storyStop();again.classList.remove('playing');return}again.classList.add('playing');storyPlay(d.story,{ex,onEnd:()=>again.classList.remove('playing')})};
 b.appendChild(again);
 options(b,shuffle([q.a].concat(q.x)),x=>x===q.a,ok=>{storyStop();answer(ok,{noRetry:true,correct:q.a})},{text:x=>x});
};
EX.line=(ex,b)=>{const l=ex.l,d=DAYS[ex.day];
 head(b,'Поймай фразу из истории','Что сказал герой?');
 const it={v:l.v,en:l.en,id:null};
 const w=el('div','lx-listen big');w.appendChild(el('div','lx-av',avatar(l.who,'talk')));
 const main=sayBtn(it,'xl');w.appendChild(main);const sl=el('button','ln','<span class="emo-s">🐢</span> Медленно');sl.onclick=()=>sayItem(it,{slow:true,btn:main});w.appendChild(sl);b.appendChild(w);
 setTimeout(()=>{if(alive(ex))sayItem(it,{btn:main})},300);
 const others=sample(d.story.filter(x=>x!==l&&x.ru!==l.ru),2);
 options(b,shuffle([l].concat(others)),x=>x===l,ok=>answer(ok,{noRetry:true,correct:l.ru,ru:l.en}),{text:x=>x.ru});
};
function qListen(d){
 const q=[{t:'story',day:d.n,pass:1}];
 (d.qs||[]).forEach(x=>q.push({t:'sq',q:x,day:d.n}));
 q.push({t:'story',day:d.n,pass:2});
 sample(d.story.filter(l=>l.en.split(' ').length>=3),2).forEach(l=>q.push({t:'line',l,day:d.n}));
 const f=factEx(d,0);if(f)q.push(f);
 return q;
}

/* ---------- 3. Новые фразы (фразы-блоки) ---------- */
function qChunks(d){
 const q=[],W=d.words,P=d.phr;
 const groups=chunk(W,4);if(groups.length>1&&groups[groups.length-1].length<2)groups[groups.length-2].push(...groups.pop());
 groups.forEach(g=>{g.forEach(it=>q.push({t:'intro',it}));shuffle(g).forEach(it=>q.push(wordEx(it,true)))});
 chunk(P,3).forEach(g=>{g.forEach(it=>q.push({t:'intro',it}));shuffle(g).forEach(it=>q.push({t:'pick_ru',it,hear:true}))});
 if(d.tip)q.push({t:'tip',tip:d.tip,day:d.n});
 shuffle(P).slice(0,4).forEach(it=>q.push({t:'build',it}));
 d.gaps.forEach(g=>q.push({t:'gap',g,day:d.n}));
 if(d.n>=2)sample(W.filter(canLetters),2).forEach(it=>q.push({t:'letters',it}));
 q.push({t:'pairs',list:noClash(shuffle(W),5),day:d.n});
 sample(P,2).forEach(it=>q.push({t:'pick_en',it}));
 const f=factEx(d,1);if(f)q.splice(Math.floor(q.length/2),0,f);
 return q;
}

/* ---------- 4. Эхо (shadowing) ---------- */
function bubbleFor(it,o){o=o||{};const bb=el('div','bub');
 bb.innerHTML=`<span class="en${o.hide?' hidden-t':''}">${esc(it.en)}</span>${S.hint&&it.pr&&!o.hide?`<span class="pr">${esc(it.pr)}</span>`:''}<span class="ru">${esc(it.ru||'')}</span>`;return bb}
EX.echo=(ex,b)=>{const it=ex.it;
 if(!canRec()){if(CAP.dict){EX.say(Object.assign({},ex,{t:'say'}),b);return}}
 head(b,'Эхо','Повтори как '+nameOf(it.v));b.appendChild(el('p','cask small','Послушай, повтори вслух с той же скоростью и интонацией, запиши себя и сравни.'));
 const r=el('div','lx-say');r.appendChild(el('div','lx-av',avatar(it.v,'talk')));r.appendChild(bubbleFor(it));const main=sayBtn(it);r.appendChild(main);b.appendChild(r);
 const box=el('div','say-box');b.appendChild(box);
 const sl=el('button','ln','<span class="emo-s">🐢</span> Медленно');sl.onclick=()=>sayItem(it,{slow:true,btn:main});
 setTimeout(()=>{if(alive(ex))sayItem(it,{btn:main})},350);
 const finish=g=>{S.echo=(S.echo||0)+1;save();answer(true,{grade:g,noRetry:true,title:g>=3?'Звучит похоже!':'Хорошо! Завтра повторим ещё',ru:it.en+' - '+it.ru})};
 if(!canRec()){ /* без микрофона: повторить вслух два раза */
  box.appendChild(sl);box.appendChild(el('p','cask','Скажи фразу вслух два раза: сначала медленно, потом как герой.'));
  const f=setFoot(`<div class="say-acts"><button class="ln" id="eA">Ещё раз послушать</button><button class="go go-s lx-next"><span>Готово</span><i class="gl"></i>${ARROW}</button></div>`);
  f.querySelector('#eA').onclick=()=>sayItem(it,{btn:main});f.querySelector('.lx-next').onclick=()=>finish(3);return}
 const words=it.en.split(/\s+/).length,lim=Math.min(12,2.2+words*.75);
 const mic=el('button','mic',MIC+'<span>Записать себя</span><i class="ol"></i>');
 const bar=el('div','tbar rec-bar','<i></i>');bar.hidden=true;
 const cmp=el('div','cmp');cmp.hidden=true;
 box.appendChild(mic);box.appendChild(bar);box.appendChild(cmp);box.appendChild(sl);
 let h=null,mine=null,tm=null;
 const stopRec=()=>{if(!h)return;clearTimeout(tm);const hh=h;h=null;mic.classList.remove('on');bar.hidden=true;
  hh.stop().then(res=>{if(!alive(ex))return;mine=res.url;mic.querySelector('span').textContent='Записать заново';showCmp(true)})};
 const showCmp=auto=>{cmp.hidden=false;
  cmp.innerHTML=`<button class="ln" data-c="m">${esc(nameOf(it.v))}</button><button class="ln" data-c="y">Я</button><button class="ln" data-c="b">По очереди</button>`;
  const both=()=>{const bt=cmp.querySelector('[data-c=b]');bt.classList.add('playing');sayItem(it,{btn:main,done:()=>setTimeout(()=>{if(alive(ex))playMine(mine,()=>bt.classList.remove('playing'))},350)})};
  cmp.querySelector('[data-c=m]').onclick=()=>sayItem(it,{btn:main});
  cmp.querySelector('[data-c=y]').onclick=()=>playMine(mine);
  cmp.querySelector('[data-c=b]').onclick=both;
  if(auto)both();
  const f=setFoot(`<div class="cap rate-q">Похоже на героя?</div><div class="say-acts"><button class="ln" id="eNo">Почти</button><button class="go go-s lx-next" id="eYes"><span>Похоже!</span><i class="gl"></i>${ARROW}</button></div>`);
  f.querySelector('#eNo').onclick=()=>finish(2);f.querySelector('#eYes').onclick=()=>finish(3)};
 mic.onclick=()=>{
  if(h){stopRec();return}
  stopSpeak();mic.classList.add('on');mic.querySelector('span').textContent='Говори... нажми, когда закончишь';
  recBegin().then(hh=>{if(!alive(ex)){hh.stop();return}h=hh;bar.hidden=false;const i=bar.firstChild;i.style.transition='none';i.style.transform='scaleX(1)';void i.offsetWidth;i.style.transition=`transform ${lim}s linear`;i.style.transform='scaleX(0)';tm=setTimeout(stopRec,lim*1000)})
   .catch(e=>{mic.classList.remove('on');recFail(e);box.innerHTML='';b.innerHTML='';EX.echo(ex,b)});
 };
 setFoot(`<div class="say-acts"><span></span><button class="ln" id="eSkip">Без записи</button></div>`).querySelector('#eSkip').onclick=()=>{recStop();finish(3)};
};
/* говорить одновременно с героем */
EX.chorus=(ex,b)=>{const it=ex.it,blind=ex.blind;
 head(b,'Эхо','Говори вместе с '+(it.v==='T'?'Тилли':it.v==='P'?'Пипом':it.v==='M'?'Максом':'Эмбер'));b.appendChild(el('p','cask small',(blind?'Без текста, только на слух. ':'')+'Говори одновременно с героем: сначала медленно, потом быстро.'));
 const r=el('div','lx-say');r.appendChild(el('div','lx-av',avatar(it.v,'talk')));const bb=bubbleFor(it,{hide:blind});r.appendChild(bb);b.appendChild(r);
 if(blind){const sh=el('button','ln','Показать текст');sh.onclick=()=>{bb.querySelector('.en').classList.remove('hidden-t');sh.remove()};b.appendChild(sh)}
 const box=el('div','say-box');const go=el('button','say xl',SAY);go.setAttribute('aria-label','Включить');box.appendChild(go);
 const st=el('div','heard','Нажми и говори вместе');box.appendChild(st);b.appendChild(box);
 let runs=0;
 const run=()=>{stopSpeak();go.classList.add('playing');st.textContent='Медленно...';
  sayItem(it,{slow:true,done:()=>setTimeout(()=>{if(!alive(ex))return;st.textContent='А теперь быстро!';
   sayItem(it,{done:()=>{go.classList.remove('playing');runs++;st.textContent='Ещё раз или дальше';nb.disabled=false}})},500)})};
 go.onclick=run;
 const nb=nextBtn('Получилось',()=>{S.echo=(S.echo||0)+1;save();answer(true,{noRetry:true,title:'Отличное эхо!',ru:it.en+' - '+it.ru})});nb.disabled=true;
 setTimeout(()=>{if(alive(ex))run()},500);
};
function qEcho(d){
 const lines=uniqBy(sample(d.phr,3).concat(sample(d.dialog.filter(l=>l.who!=='N'),3).map(l=>asItem(Object.assign({day:d.n},l)))),x=>norm(x.en)).slice(0,5);
 const q=lines.map(it=>({t:'echo',it}));
 shuffle(lines).slice(0,2).forEach((it,i)=>q.push({t:'chorus',it,blind:i===1}));
 return q;
}

/* ---------- 5. Мой рассказ (говорение по заданию) ---------- */
/* твоя очередь: тот же диалог, но реплики говоришь сама по русской подсказке */
EX.turn=(ex,b)=>{const lines=ex.lines;
 head(b,'Твоя очередь','Теперь говоришь ты');b.appendChild(el('p','cask small','Вариантов не будет. Смотри на перевод и отвечай вслух по-английски.'));
 const chat=el('div','chat');b.appendChild(chat);const pick=el('div','chat-pick turn-pick');b.appendChild(pick);
 let k=0,mine=0,same=0;
 const add=(l,me)=>{const m=el('div','msg'+(me?' me':''));if(!me)m.appendChild(el('div','lx-av sm',avatar(l.who,'talk')));
  const bb=el('button','bub',`${me?'':`<span class="cap">${esc(CH[l.who].name)}</span>`}<span class="en">${esc(l.en)}</span><span class="ru">${esc(l.ru)}</span>`);
  bb.onclick=()=>speak(l.v,l.en,{btn:bb});m.appendChild(bb);chat.appendChild(m);m.scrollIntoView({behavior:'smooth',block:'nearest'})};
 const step=()=>{if(!alive(ex))return;const l=lines[k];pick.innerHTML='';
  if(!l){answer(same===mine,{noRetry:true,free:true,title:same===mine?'Весь диалог - без подсказок!':'Диалог пройден',note:same<mine?'Реплики, которые получились иначе, ещё встретятся в повторении.':''});return}
  if(l.who!=='N'){add(l);k++;let moved=false;const nx=()=>{if(moved)return;moved=true;setTimeout(step,300)};speak(l.v,l.en,{done:nx});setTimeout(nx,Math.max(2600,l.en.length*95));return}
  mine++;
  pick.innerHTML=`<div class="cap">Скажи по-английски</div><div class="turn-ru">${esc(l.ru)}</div><div class="turn-hint" hidden></div>`;
  const f=setFoot(`<div class="say-acts"><button class="ln" id="tH">Подсказка</button><button class="go go-s lx-next" id="tS"><span>Готово</span><i class="gl"></i>${ARROW}</button></div>`);
  f.querySelector('#tH').onclick=()=>{const hn=pick.querySelector('.turn-hint');hn.hidden=false;hn.textContent=l.en.split(' ').slice(0,2).join(' ')+' ...'};
  f.querySelector('#tS').onclick=()=>{pick.innerHTML='';add(l,true);speak('N',l.en);
   const f2=setFoot(`<div class="cap rate-q">У тебя получилось так же?</div><div class="say-acts"><button class="ln" id="tN">Иначе</button><button class="go go-s lx-next" id="tY"><span>Так же</span><i class="gl"></i>${ARROW}</button></div>`);
   const go=ok=>{if(ok)same++;else{const it=findItem(l.en);if(it)touch(it,false)}setFoot('');k++;setTimeout(step,250)};
   f2.querySelector('#tN').onclick=()=>go(false);f2.querySelector('#tY').onclick=()=>go(true)};
  pick.scrollIntoView({behavior:'smooth',block:'end'})};
 setTimeout(step,400);
};
/* рассказ три раза: каждый раз меньше времени и меньше подсказок (метод 4/3/2) */
EX.tell=(ex,b)=>{const t=ex.tell,lines=t.lines.map(en=>({v:'N',en}));
 const words=t.en.split(/\s+/).length,base=Math.round(Math.max(15,words*1.4+8)),lims=[base,Math.round(base*.75),Math.round(base*.6)];
 const secs=[],urls=[];
 const intro=()=>{b.innerHTML='';
  head(b,'Мой рассказ',esc(t.task));
  const rows=el('div','rows tell-model');
  lines.forEach(l=>{const r=el('div','row');r.appendChild(el('div','t',`<div class="en">${esc(l.en)}</div>`));const bt=el('button','say',SAY);bt.onclick=()=>speak('N',l.en,{btn:bt});r.appendChild(bt);rows.appendChild(r)});
  const pa=el('button','ln','Послушать пример целиком');
  pa.onclick=()=>{pa.classList.add('playing');storyPlay(lines,{ex,onEnd:()=>pa.classList.remove('playing')})};
  b.appendChild(el('p','cask','Это пример. Расскажи то же самое про себя - можно менять слова. Будет три раунда: каждый раз времени меньше и подсказок меньше. Так речь становится быстрой и уверенной.'));
  b.appendChild(rows);b.appendChild(pa);
  nextBtn('Начать раунд 1',()=>{storyStop();round(0)});
 };
 const round=r=>{if(!alive(ex))return;b.innerHTML='';
  head(b,'Раунд '+(r+1)+' из 3 · '+lims[r]+' сек',r===0?'Рассказывай, глядя на текст':r===1?'Теперь только начала фраз':'Теперь совсем без подсказок');
  const hint=el('div','tell-hint');
  if(r===0)hint.innerHTML=lines.map(l=>`<div class="en">${esc(l.en)}</div>`).join('');
  else if(r===1)hint.innerHTML=lines.map(l=>`<div class="en">${esc(l.en.split(' ').slice(0,2).join(' '))} ...</div>`).join('');
  else hint.innerHTML=`<div class="turn-ru">${esc(t.task)}</div>`;
  b.appendChild(hint);
  const box=el('div','say-box');const mic=el('button','mic',MIC+`<span>${canRec()?'Старт: говорить и записывать':'Старт'}</span><i class="ol"></i>`);
  const bar=el('div','tbar rec-bar','<i></i>');bar.hidden=true;const st=el('div','heard');
  box.appendChild(mic);box.appendChild(bar);box.appendChild(st);b.appendChild(box);
  let h=null,t0=0,tm=null,running=false;
  const end=out=>{if(!running)return;running=false;clearTimeout(tm);mic.classList.remove('on');bar.hidden=true;
   const sec=Math.min(lims[r],Math.round((Date.now()-t0)/1000));secs[r]=sec;
   const after=url=>{urls[r]=url;if(!alive(ex))return;
    st.textContent=(out?'Время вышло - ничего страшного! ':'')+'Ты говорила '+sec+' сек.';
    mic.hidden=true;
    const f=setFoot(`<div class="say-acts">${url?'<button class="ln" id="rMe">Послушать себя</button>':'<span></span>'}<button class="go go-s lx-next" id="rNx"><span>${r<2?'Раунд '+(r+2):'Итог'}</span><i class="gl"></i>${ARROW}</button></div>`);
    const me=f.querySelector('#rMe');if(me)me.onclick=()=>{me.classList.add('playing');playMine(url,()=>me.classList.remove('playing'))};
    f.querySelector('#rNx').onclick=()=>{stopSpeak();r<2?round(r+1):summary()}};
   if(h){const hh=h;h=null;hh.stop().then(res=>after(res.url))}else after(null)};
  const begin=withRec=>{running=true;t0=Date.now();mic.classList.add('on');mic.querySelector('span').textContent='Говори... нажми, когда закончишь';
   bar.hidden=false;const i=bar.firstChild;i.style.transition='none';i.style.transform='scaleX(1)';void i.offsetWidth;i.style.transition=`transform ${lims[r]}s linear`;i.style.transform='scaleX(0)';
   tm=setTimeout(()=>end(true),lims[r]*1000)};
  mic.onclick=()=>{if(running){end(false);return}stopSpeak();
   if(canRec())recBegin().then(hh=>{if(!alive(ex)){hh.stop();return}h=hh;begin()}).catch(e=>{recFail(e);begin()});else begin()};
  setFoot('');
 };
 const summary=()=>{
  S.tells=(S.tells||[]).concat([{day:ex.day,date:today(),sec:secs.slice()}]).slice(-60);save();
  const faster=secs[2]!=null&&secs[0]!=null&&secs[2]<secs[0];
  answer(true,{noRetry:true,free:true,title:'Рассказ готов!',note:'Раунд 1 - '+(secs[0]||0)+' сек, раунд 2 - '+(secs[1]||0)+' сек, раунд 3 - '+(secs[2]||0)+' сек.'+(faster?' С каждым разом быстрее - это и есть беглость.':' Завтра получится ещё увереннее.')});
 };
 intro();
};
function qTalk(d){
 const q=[{t:'dialog',lines:d.dialog,day:d.n}];
 const f=factEx(d,2);if(f)q.push(f);
 q.push({t:'turn',lines:d.dialog,day:d.n});
 if(d.tell)q.push({t:'tell',tell:d.tell,day:d.n});
 if(d.write)q.push({t:'note',w:d.write,day:d.n});
 return q;
}

/* ---------- запуск шагов ---------- */
const startStepV2=startStep;
startStep=function(n,step){
 const d=DAYS[n];S.viewDay=n;
 const base={back:'today',days:[n],onDone:(r,xp)=>markStep(n,step,xp)};
 const prevDays=q=>uniqBy(q.map(e=>e.it?e.it.day:0).filter(Boolean).concat([n]),x=>x);
 if(step==='warm'){const q=qWarm(d);return startLesson(Object.assign(base,{title:STEPS.warm.t,queue:q,relearn:true,days:prevDays(q)}))}
 if(step==='listen')return startLesson(Object.assign(base,{title:STEPS.listen.t,queue:qListen(d)}));
 if(step==='chunks')return startLesson(Object.assign(base,{title:STEPS.chunks.t,queue:qChunks(d),audioFirst:true,relearn:true}));
 if(step==='echo')return startLesson(Object.assign(base,{title:STEPS.echo.t,queue:qEcho(d)}));
 if(step==='talk')return startLesson(Object.assign(base,{title:STEPS.talk.t,queue:qTalk(d)}));
 if(step==='scene'){const sc=sceneFor(n);if(sc)openChat(sc.id,{day:n});return}
 if(step==='daily')return startDaily();
 if(step==='recap')return startLesson(Object.assign(base,{title:STEPS.recap.t,queue:qRecap(d),relearn:true,days:unitDays(d).map(x=>x.n)}));
 return startStepV2(n,step);
};

/* ---------- после курса: тренировка дня (интервальное повторение не прерывается) ---------- */
function startDaily(){
 const learnedAll=learned(),due=dueItems().slice(0,14);
 const weak=learnedAll.filter(x=>!due.includes(x)&&S.items[x.id].lapses).sort((a,b)=>S.items[b.id].lapses-S.items[a.id].lapses);
 let list=uniqBy(due.concat(weak.slice(0,6),sample(learnedAll.length?learnedAll:ALL,14)),x=>x.id).slice(0,14);
 const q=interleave(list.map(reviewEx));
 const P=sample(ALL.filter(x=>x.k!=='w'),3);P.forEach(it=>q.push({t:canRec()?'echo':'say',it}));
 const ds=DAYS.filter(x=>x&&!x.test),dd=ds[rnd(ds.length)];
 q.push({t:'dialog',lines:dd.dialog,day:dd.n});
 const days=uniqBy(q.map(e=>e.it?e.it.day:e.day||0).filter(Boolean),x=>x);
 startLesson({title:STEPS.daily.t,queue:q,relearn:true,days,back:'today',onDone:(r,xp)=>{const k=cal();if(S.dailyDate!==today()){k.steps++;k.min+=STEPS.daily.m;k.xp+=xp;S.xp+=xp}S.dailyDate=today();save()}});
}
