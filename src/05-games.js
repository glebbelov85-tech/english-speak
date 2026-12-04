/* ===== 05 игры ===== */
const GAMES={
 pairs:{t:'Пары',s:'Память: найди слово и его картинку',unit:'ходов',low:true},
 catch:{t:'Поймай слово',s:'На слух: услышь и нажми картинку',unit:'из 12'},
 spell:{t:'Собери слово',s:'Буквы перепутались - верни порядок',unit:'из 6'},
 blitz:{t:'Блиц',s:'Скорость: верный перевод или нет?',unit:'очков'}
};
const GAME_ORDER=['pairs','catch','spell','blitz'];
let G=null;
function gamePool(day){const p=knownPool(day||curDay()).filter(x=>x.k==='w');return p.length>=8?p:DAYS[1].words}
function startGame(id,o){
 o=o||{};gClear();stopSpeak();const pool=gamePool(o.day);
 G={id,o,pool,score:0,over:false,timers:[]};
 goto('game');$('gTitle').textContent=GAMES[id].t;$('gScore').textContent='';
 $('gBody').innerHTML='<div class="lx-load cap">Готовлю игру...</div>';
 let go=false;const run=()=>{if(go||!G||G.id!==id)return;go=true;GRUN[id]()};
 loadDays(pool.map(x=>x.day)).then(run);setTimeout(run,5000);
}
function gClear(){if(!G)return;G.timers.forEach(t=>{clearTimeout(t);clearInterval(t)});G.timers=[]}
function quitGame(){gClear();stopSpeak();const back=G&&G.o.back;G=null;goto(back||(lastMain||'practice'))}
function gameEnd(score,text){
 if(!G||G.over)return;G.over=true;gClear();const id=G.id,meta=GAMES[id],prev=(S.games[id]||{}).best;
 const better=prev==null||(meta.low?score<prev:score>prev);
 S.games[id]={best:better?score:prev,plays:((S.games[id]||{}).plays||0)+1};
 if(G.o.onDone){G.o.onDone();G.o.onDone=null}else{const c=cal();c.steps++;c.min+=3;S.xp+=5;c.xp+=5}
 save();sfx.win();
 const b=$('gBody');b.className='g-body endbox';
 setTimeout(()=>confetti(better&&prev!=null?1.3:.8),150);
 b.innerHTML=`${avatar('P','happy','xl jump')}<h1>${better&&prev!=null?'Новый рекорд!':'Игра окончена'}</h1>
  <div class="big-num">${score} <small>${meta.unit}</small></div>
  <p>${esc(text||'')}</p><div class="cask">Лучший результат: ${S.games[id].best} ${meta.unit}</div>
  <button class="go" id="gAgain"><span>Сыграть ещё</span><i class="gl"></i>${ARROW}</button>
  <button class="ln" id="gDone" style="margin-top:14px">Готово</button>`;
 const o=G.o;$('gAgain').onclick=()=>startGame(id,{day:o.day,back:o.back});$('gDone').onclick=quitGame;
}
const GRUN={};
GRUN.pairs=()=>{
 const ws=sample(uniqBy(G.pool.filter(x=>x.em),x=>x.em),6);
 const cards=shuffle(ws.flatMap(it=>[{it,pic:true},{it,pic:false}]));
 const b=$('gBody');b.className='g-body';b.innerHTML='<div class="cask">Открывай по две карточки. Слово и его картинка - пара.</div>';
 const grid=el('div','mem');b.appendChild(grid);let open=[],moves=0,left=ws.length,busy=false;
 cards.forEach(c=>{const bt=el('button','mcard',`<span class="mb"></span><span class="mf">${c.pic?`<span class="emo">${c.it.em}</span><span class="lru">${esc(c.it.ru.split(/[,;(]/)[0].trim())}</span>`:`<span class="en">${esc(c.it.en)}</span>`}</span>`);
  bt.onclick=()=>{if(busy||bt.classList.contains('open')||!G||G.over)return;bt.classList.add('open');sfx.flip();if(!c.pic)sayItem(c.it);open.push({c,bt});
   if(open.length===2){moves++;$('gScore').textContent=moves+' '+plural(moves,'ход','хода','ходов');const [a,z]=open;open=[];
    if(a.c.it.id===z.c.it.id&&a.c.pic!==z.c.pic){a.bt.classList.add('got');z.bt.classList.add('got');sfx.ok();left--;if(!left)G.timers.push(setTimeout(()=>gameEnd(moves,moves<=9?'Отличная память!':'Все пары найдены.'),700))}
    else{busy=true;G.timers.push(setTimeout(()=>{a.bt.classList.remove('open');z.bt.classList.remove('open');busy=false},900))}}};
  grid.appendChild(bt)});
};
GRUN.catch=()=>{
 const src=uniqBy(G.pool.filter(x=>x.em),x=>x.em),rounds=sample(src,Math.min(12,src.length));let i=0;
 const b=$('gBody');b.className='g-body';
 const next=()=>{if(!G||G.over)return;gClear();if(i>=rounds.length){gameEnd(G.score,G.score>=10?'Отличный слух!':'Слух тренируется с каждой игрой.');return}
  const it=rounds[i++],opts=shuffle([it].concat(noClash(shuffle(src.filter(x=>x.id!==it.id&&!ruClash(x,it))),3)));
  b.innerHTML=`<div class="cask">Раунд ${i} из ${rounds.length}</div><div class="tbar"><i id="gT"></i></div>`;
  const sb=el('button','say xl',SAY);sb.onclick=()=>sayItem(it,{btn:sb});b.appendChild(sb);
  let locked=false;const fin=ok=>{if(locked)return;locked=true;gClear();if(ok){G.score++;sfx.ok()}else sfx.bad();$('gScore').textContent=G.score+' из '+i;G.timers.push(setTimeout(next,ok?500:1100))};
  options(b,opts,x=>x.id===it.id,ok=>fin(ok),{cls:'grid',html:x=>`<span class="emo">${x.em}</span><span class="lru">${esc(x.ru.split(/[,;(]/)[0].trim())}</span>`});
  sayItem(it,{btn:sb});const bar=$('gT');bar.style.transition='none';bar.style.transform='scaleX(1)';void bar.offsetWidth;bar.style.transition='transform 7s linear';bar.style.transform='scaleX(0)';
  G.timers.push(setTimeout(()=>{b.querySelectorAll('.opt').forEach((c,j)=>{if(opts[j].id===it.id)c.classList.add('right')});fin(false)},7000))};
 next();
};
GRUN.spell=()=>{
 const src=G.pool.filter(canLetters),rounds=sample(src,Math.min(6,src.length));let i=0;const t0=Date.now();
 const b=$('gBody');b.className='g-body';
 const next=()=>{if(!G||G.over)return;if(i>=rounds.length){const s=Math.round((Date.now()-t0)/1000);gameEnd(G.score,'Время: '+s+' сек.');return}
  const it=rounds[i++];b.innerHTML=`<div class="cask">Слово ${i} из ${rounds.length}</div><div class="spell-q">${it.em?`<span class="emo">${it.em}</span>`:''}<div class="ru-big">${esc(it.ru)}</div></div>`;
  const sb=el('button','ln','Подсказка: послушать');sb.onclick=()=>sayItem(it);b.appendChild(sb);
  const T=tiles(b,shuffle(it.en.split('')),v=>{if(v.length===it.en.length){const ok=v.join('').toLowerCase()===it.en.toLowerCase();T.lock();T.mark(ok);
    if(ok){G.score++;sfx.ok();sayItem(it)}else{sfx.bad();b.appendChild(el('div','fb-c',`<span class="cap">Правильно</span><div class="en">${esc(it.en)}</div>`))}
    $('gScore').textContent=G.score+' из '+i;G.timers.push(setTimeout(next,ok?900:1900))}});
  T.ans.classList.add('letters');T.bank.classList.add('letters')};
 next();
};
GRUN.blitz=()=>{
 const src=G.pool,b=$('gBody');b.className='g-body';let left=45,combo=0;
 b.innerHTML=`<div class="tbar"><i id="gT"></i></div><div class="blitz"><div class="cap" id="bzL"></div><div class="en big" id="bzE"></div><div class="cap">это</div><div class="ru-big" id="bzR"></div></div>
  <div class="yn"><button class="opt" id="bzN"><span class="ot">Нет</span><i class="ol"></i></button><button class="opt" id="bzY"><span class="ot">Да</span><i class="ol"></i></button></div>`;
 let cur=null;const card=()=>{const it=src[rnd(src.length)],truth=Math.random()<.5;let other=it;if(!truth){const d=distract(it,1)[0];other=d||it}
  cur={it,ok:other===it};$('bzE').textContent=it.en;$('bzR').textContent=other.ru;const q=b.querySelector('.blitz');q.classList.remove('bzpop');void q.offsetWidth;q.classList.add('bzpop')};
 const ans=y=>{if(!G||G.over||!cur)return;const ok=y===cur.ok;if(ok){combo++;G.score+=combo>=5?2:1;sfx.ok()}else{combo=0;sfx.bad()}
  $('gScore').textContent=G.score+' '+plural(G.score,'очко','очка','очков');$('bzL').textContent=combo>=5?'Серия '+combo+' - очки x2':'';card()};
 $('bzY').onclick=()=>ans(true);$('bzN').onclick=()=>ans(false);
 const bar=$('gT');bar.style.transform='scaleX(1)';void bar.offsetWidth;bar.style.transition='transform 45s linear';bar.style.transform='scaleX(0)';
 G.timers.push(setTimeout(()=>gameEnd(G.score,'45 секунд на скорость.'),45000));card();
};
