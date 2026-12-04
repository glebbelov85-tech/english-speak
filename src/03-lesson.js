/* ===== 03 урок: движок упражнений ===== */
const PROPER=/^(I|I'm|I'd|I'll|I've|Nastya|Ember|Pip|Max|Tilly|Russia|America|England|English|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Frozen|Madagascar|Olaf|Elsa|Anna|OK|T-shirt|Let)$/;
const CONTR=[[/\bi am\b/g,"i'm"],[/\bdo not\b/g,"don't"],[/\bcan ?not\b/g,"can't"],[/\bwhat is\b/g,"what's"],[/\bit is\b/g,"it's"],[/\bthat is\b/g,"that's"],[/\blet us\b/g,"let's"],[/\bi would\b/g,"i'd"],[/\bi will\b/g,"i'll"],[/\bwho is\b/g,"who's"],[/\bokay\b/g,'ok'],[/\bfavorite\b/g,'favourite'],[/\bcolor\b/g,'colour'],[/\bmum\b/g,'mom']];
function norm(s){s=String(s).toLowerCase().replace(/[’`ʼ]/g,"'").replace(/[.,!?;:"()…]/g,' ').replace(/\s-\s/g,' ').replace(/\s+/g,' ').trim();for(const [a,b] of CONTR)s=s.replace(a,b);return s}
function toks(en){const a=en.split(/\s+/).map(w=>w.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g,'')).filter(Boolean);
 if(a.length&&!PROPER.test(a[0])&&!/^Let's$/.test(a[0]))a[0]=a[0].toLowerCase();return a}
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=[];for(let j=0;j<=n;j++)p[j]=j;
 for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const PRAISE=['Верно!','Отлично!','Точно!','Супер!','Так держать!','Молодец!','Классно!','Да!'];
const SOFT=['Не совсем','Почти','Чуть-чуть не так','Бывает'];
let L=null;
const shortRu=s=>String(s).split(/[,;(]/)[0].trim();

function startLesson(cfg){
 L=Object.assign({i:0,combo:0,best:0,right:0,wrong:0,res:{},grade:{},t0:Date.now()},cfg);
 L.total=L.queue.length;
 const ds=uniqBy(L.queue.map(e=>e.it?e.it.day:(e.day||0)).concat(cfg.days||[]).filter(Boolean),x=>x);
 $('lxTitle').textContent=cfg.title||'';
 goto('lesson');
 $('lxBody').innerHTML='<div class="lx-load cap">Загружаю звук...</div>';$('lxFoot').innerHTML='';
 let shown=false;const run=()=>{if(shown)return;shown=true;renderEx()};
 loadDays(ds).then(run);setTimeout(()=>{const l=document.querySelector('#lxBody .lx-load');if(l)l.textContent='Загружаю звук... интернет медленный, ещё немного'},5000);setTimeout(run,25000);
}
function quitLesson(){stopSpeak();micStop();recRelease();L=null;history.length>1&&location.hash==='#lesson'?goto(lastMain||'today'):goto('today')}
function touch(it,ok){if(!it||!L)return;if(ok){if(L.res[it.id]==null)L.res[it.id]=true}else L.res[it.id]=false}
function setFoot(html){const f=$('lxFoot');f.className='lx-foot';f.innerHTML=html;return f}
function nextBtn(label,fn,cls){const f=setFoot(`<button class="go go-s lx-next ${cls||''}"><span>${label}</span><i class="gl"></i>${ARROW}</button>`);f.querySelector('button').onclick=()=>{sfx.tap();fn()};return f.querySelector('button')}
function checkBtn(fn){const f=setFoot(`<button class="go go-s lx-next" disabled><span>Проверить</span><i class="gl"></i>${ARROW}</button>`);const b=f.querySelector('button');b.onclick=()=>{if(!b.disabled)fn()};return b}
function advance(){if(!L)return;stopSpeak();micStop();recStop();L.i++;renderEx()}
function renderEx(){
 if(!L)return;const ex=L.queue[L.i];
 $('lxBar').style.transform=`scaleX(${Math.min(1,L.i/Math.max(1,L.queue.length))})`;
 {const c=$('lxCombo'),t=L.test?(Math.min(L.i+1,L.queue.length)+' / '+L.queue.length):(L.combo>=3?'🔥 '+L.combo:'');if(c.textContent!==t){c.textContent=t;c.classList.remove('pop2');void c.offsetWidth;if(t&&!L.test)c.classList.add('pop2')}}
 if(!ex){finishLesson();return}
 const b=$('lxBody');exGhost(b);b.innerHTML='';b.className='lx-body ex-'+ex.t;setFoot('');
 b.classList.remove('in');void b.offsetWidth;b.classList.add('in');
 EX[ex.t](ex,b);window.scrollTo({top:0,behavior:'instant'});keepVisible();
}
/* кнопка звука или микрофона не должна прятаться под нижней панелью (низкое окно) */
function keepVisible(){requestAnimationFrame(()=>{const f=$('lxFoot'),n=$('lxBody').querySelector('.say,.mic');if(!n||!f.offsetHeight)return;
 const ft=f.getBoundingClientRect().top,r=n.getBoundingClientRect();if(r.bottom>ft-10)window.scrollBy({top:r.bottom-ft+18,behavior:'smooth'})})}
/* итог одного упражнения */
function answer(ok,o){
 if(!L)return;o=o||{};const ex=L.queue[L.i];
 if(!o.free){touch(ex.it,ok);
 if(o.grade&&ex.it&&ex.it.id)L.grade[ex.it.id]=Math.min(L.grade[ex.it.id]||4,o.grade);
 if(ok){L.right++;L.combo++;L.best=Math.max(L.best,L.combo)}else{L.wrong++;L.combo=0;
  /* последовательное переучивание: ошибка возвращается через несколько заданий, пока не получится (до 2 раз) */
  const tries=ex.retry||0;
  if(!L.test&&!o.noRetry&&tries<(L.relearn?2:1)){const c=Object.assign({},ex,{retry:tries+1});L.queue.splice(Math.min(L.queue.length,L.i+3+rnd(2)),0,c)}}}
 if(L.test){(ok?sfx.ok:sfx.bad)();$('lxBody').classList.add(ok?'flash-ok':'flash-bad');L.log=L.log||[];L.log.push({ok,ex,o});setTimeout(advance,650);return}
 (ok?sfx.ok:sfx.bad)();
 if(ok){const b=$('lxBody');burst(b.querySelector('.opt.right,.t-ans.right,.type-in.right,.pair.gone:last-child')||null);
  if(!o.free&&(L.combo===3||L.combo===5||L.combo%10===0&&L.combo))comboPop('🔥 '+L.combo+' подряд!')}
 const f=$('lxFoot');f.className='lx-foot fb '+(ok?'ok':'bad');
 const title=o.title||(ok?(L.combo>0&&L.combo%5===0?L.combo+' верных подряд!':PRAISE[rnd(PRAISE.length)]):SOFT[rnd(SOFT.length)]);
 let h=`<div class="fb-h"><span class="fb-i">${ico(ok?'check':'cross')}</span><div class="fb-t">${esc(title)}</div><span class="fb-ava">${avatar('R',ok?'happy':'think')}</span></div><div class="fb-x">`;
 if(!ok&&o.correct)h+=`<div class="fb-c"><span class="cap">Правильно</span><div class="en">${esc(o.correct)}</div></div>`;
 if(o.note)h+=`<div class="fb-n">${esc(o.note)}</div>`;
 if(o.ru)h+=`<div class="fb-r">${esc(o.ru)}</div>`;
 h+=`</div><div class="fb-b">${!ok&&o.why?'<button class="ln ai-only" id="whyB">Почему?</button>':'<span></span>'}<button class="go go-s lx-next ${ok?'ok-go':'bad-go'}"><span>Дальше</span><i class="gl"></i>${ARROW}</button></div><div class="fb-why" id="whyBox" hidden></div>`;
 f.innerHTML=h;f.querySelector('.lx-next').onclick=advance;
 const wb=f.querySelector('#whyB');if(wb)wb.onclick=()=>askWhy(o.why,$('whyBox'),wb);
 if(o.say&&ex.it)setTimeout(()=>{if(L&&L.queue[L.i]===ex)sayItem(ex.it)},ok?250:500);
}
function finishLesson(){
 const cfg=L,mins=Math.max(1,Math.round((Date.now()-L.t0)/6e4));
 /* память: что получилось сразу - реже, где ошиблась - чаще */
 Object.keys(L.res).forEach(id=>{if(!ITEMS[id])return;const g=L.grade[id];rate(id,L.res[id]?(g&&g<3?g:3):(inSRS(id)?1:2))});
 recRelease();
 save();
 const r={right:L.right,wrong:L.wrong,best:L.best,mins,total:L.right+L.wrong,log:L.log||[]};
 const b=$('lxBody');b.className='lx-body endbox in';setFoot('');
 $('lxBar').style.transform='scaleX(1)';$('lxCombo').textContent='';
 if(cfg.onEnd){cfg.onEnd(r,b);return}
 const vd=S.viewDay,was=vd&&dayDone(vd);
 const xp=10+r.right;if(cfg.onDone)cfg.onDone(r,xp);
 const dayNow=vd&&!was&&dayDone(vd);
 sfx.win();
 const pct=r.total?Math.round(100*r.right/r.total):100;
 b.innerHTML=`${avatar('R','happy','xl jump')}${dayNow?`<div class="daydone">🔥 День ${vd} пройден!</div>`:''}<h1>${dayNow?'Ура, день готов!':pct>=90?'Блестяще!':pct>=70?'Готово!':'Шаг пройден!'}</h1>
  <div class="res"><div style="--c:var(--gold-d);--i:0"><span class="cap">Звёзды</span><b><span class="emo-s">⭐</span><span data-n="${xp}">${xp}</span></b></div>
  <div style="--c:var(--ok);--i:1"><span class="cap">Точность</span><b><span data-n="${pct}">${pct}</span>%</b></div>
  <div style="--c:var(--fire);--i:2"><span class="cap">Серия</span><b><span class="emo-s">🔥</span><span data-n="${r.best}">${r.best}</span></b></div></div>
  <div class="cask">${r.wrong?'Верных ответов: '+r.right+' из '+r.total+'. Слова с ошибками вернутся в повторении - так они запомнятся лучше.':'Ни одной ошибки. Это уровень!'}</div>`;
 b.querySelectorAll('[data-n]').forEach((x,i)=>setTimeout(()=>countUp(x,+x.dataset.n,800),350+i*120));
 setTimeout(()=>confetti(dayNow?1.6:1),150);
 nextBtn('Дальше',()=>{L=null;goto(cfg.back||'today')});
}

/* ---------- помощники для упражнений ---------- */
/* заголовок задания; в вопросах без звука вопрос задаёт герой в облачке */
const MASCOT={pick_pic:1,pick_en:1,build:1,gap:1,sq:1,type:1};
function head(b,cap,title){const ex=L&&L.queue[L.i],who=ex&&(ex.t==='sq'?'R':ex.it&&ex.it.v||ex.g&&ex.g.v)||'R';
 const m=title&&ex&&MASCOT[ex.t]&&!ex.hear&&CHAR_ART[who];
 const h=el('div','lx-head'+(m?' has-m':''),`<div class="cap">${esc(cap)}</div>${title?(m?`<div class="q-row"><span class="lx-av q-av">${avatar(who,'talk')}</span><div class="lx-q q-bub">${title}</div></div>`:`<div class="lx-q">${title}</div>`):''}`);b.appendChild(h);return h}
function sayBtn(it,cls,o){const bt=el('button','say '+(cls||''),SAY);bt.setAttribute('aria-label','Послушать');bt.onclick=()=>sayItem(it,Object.assign({btn:bt},o||{}));return bt}
function listenRow(b,it,big){
 const w=el('div','lx-listen'+(big?' big':''));
 if(!big)w.appendChild(el('div','lx-av',avatar(it.v,'talk')));
 const main=sayBtn(it,big?'xl':'');w.appendChild(main);
 const sl=el('button','ln','<span class="emo-s">🐢</span> Медленно');sl.onclick=()=>sayItem(it,{slow:true,btn:main});w.appendChild(sl);
 b.appendChild(w);return main;
}
/* значения слова по отдельности: "привет, здравствуйте" -> [привет, здравствуйте] */
const ruParts=s=>String(s).toLowerCase().replace(/\(.*?\)/g,'').split(/[,;]/).map(x=>x.replace(/[.!?"]/g,'').trim()).filter(Boolean);
const ruClash=(a,b)=>{const A=ruParts(a.ru),B=ruParts(b.ru);return A.some(x=>B.includes(x))};
/* неверные варианты: не должны совпадать по смыслу ни с ответом, ни друг с другом (hi и hello - оба "привет") */
function noClash(list,n){const r=[];for(const x of list){if(r.length>=n)break;if(!r.some(y=>ruClash(x,y)||norm(x.en)===norm(y.en)))r.push(x)}return r}
function distract(it,n,pred){
 const pool=knownPool(Math.max(it.day,1)).filter(x=>x.id!==it.id&&!ruClash(x,it)&&norm(x.en)!==norm(it.en)&&(!pred||pred(x)));
 const same=pool.filter(x=>x.k===it.k||(it.k!=='w'&&x.k!=='w')),near=same.filter(x=>Math.abs(x.day-it.day)<=3);
 let r=noClash(uniqBy(sample(near,n+2).concat(sample(same,n+2),sample(pool,n+2)),x=>x.id),n);
 if(r.length<n)r=noClash(uniqBy(r.concat(sample(ALL.filter(x=>x.id!==it.id&&x.k===it.k&&!ruClash(x,it)&&norm(x.en)!==norm(it.en)&&(!pred||pred(x))),n*3)),x=>x.id),n);
 return r;
}
/* список вариантов: строки с линией, ответ сразу по нажатию */
function options(b,list,isOk,done,o){
 o=o||{};const w=el('div','opts'+(o.cls?' '+o.cls:''));let locked=false;
 list.forEach((x,i)=>{const bt=el('button','opt',`<span class="okey">${i+1}</span><span class="ot">${o.html?o.html(x):esc(o.text(x))}</span><i class="ol"></i>`);bt.style.setProperty('--i',i);
  bt.onclick=()=>{if(locked)return;locked=true;const ok=isOk(x);bt.classList.add(ok?'right':'wrong');
   if(!ok)[...w.children].forEach((c,j)=>{if(isOk(list[j]))c.classList.add('right')});
   w.classList.add('locked');done(ok,x,bt)};w.appendChild(bt)});
 b.appendChild(w);return w;
}
/* плитки: собрать ответ */
function tiles(b,parts,onChange){
 const ans=el('div','t-ans'),bank=el('div','t-bank');let picked=[];
 const sync=()=>onChange(picked.map(p=>p.dataset.v));
 parts.forEach(v=>{const t=el('button','tile',esc(v));t.dataset.v=v;
  t.onclick=()=>{if(ans.classList.contains('locked'))return;sfx.tap();
   if(t.parentNode===bank){const ph=el('span','tile ghost',esc(v));t._ph=ph;bank.replaceChild(ph,t);ans.appendChild(t);picked.push(t)}
   else{t._ph.parentNode.replaceChild(t,t._ph);picked=picked.filter(x=>x!==t)}
   sync()};bank.appendChild(t)});
 b.appendChild(ans);b.appendChild(bank);
 return{ans,bank,lock:()=>ans.classList.add('locked'),mark:ok=>ans.classList.add(ok?'right':'wrong')};
}

const EX={};
EX.intro=(ex,b)=>{const it=ex.it;
 head(b,it.k==='w'?'Новое слово':'Новая фраза');
 const c=el('div','intro');
 if(it.em)c.appendChild(el('div','emo',it.em));
 c.appendChild(el('div','en big',esc(it.en)));
 if(S.hint)c.appendChild(el('div','pr',esc(it.pr)));
 c.appendChild(el('div','ru',esc(it.ru)));
 b.appendChild(c);const main=listenRow(b,it);
 /* сначала звук, потом текст: так слово запоминается по звучанию, а не по русским буквам */
 let shown=!L.audioFirst;const reveal=()=>{if(shown)return;shown=true;c.classList.remove('veiled')};
 if(!shown){c.classList.add('veiled');const hint=el('button','ln reveal','Показать слово');hint.onclick=reveal;c.appendChild(hint);setTimeout(reveal,2600)}
 setTimeout(()=>{if(L&&L.queue[L.i]===ex)sayItem(it,{btn:main,done:()=>setTimeout(reveal,250)})},350);
 touch(it,true);
 nextBtn('Дальше',advance);
};
EX.pick_pic=(ex,b)=>{const it=ex.it,hear=ex.hear;
 const ds=distract(it,3,x=>x.em&&x.em!==it.em&&shortRu(x.ru)!==shortRu(it.ru)),list=shuffle([it].concat(ds));
 head(b,hear?'Что ты слышишь?':'Выбери картинку',hear?'':`"${esc(it.ru)}"`);
 let main;if(hear){main=listenRow(b,it,true);setTimeout(()=>{if(L&&L.queue[L.i]===ex)sayItem(it,{btn:main})},300)}
 options(b,list,x=>x.id===it.id,(ok,x,bt)=>{if(!hear&&ok)sayItem(it);answer(ok,{correct:it.en+' - '+it.ru,ru:ok?it.en+' - '+it.ru:'',say:hear||!ok})},
  {cls:'grid',html:x=>`<span class="emo">${x.em}</span>${hear?`<span class="lru">${esc(x.ru.split(/[,;(]/)[0].trim())}</span>`:`<span class="lbl">${esc(x.en)}</span>`}`});
};
EX.pick_ru=(ex,b)=>{const it=ex.it,hear=ex.hear;
 const list=shuffle([it].concat(distract(it,2)));
 head(b,hear?'Что ты слышишь?':'Что это значит?');
 let main;
 if(hear){main=listenRow(b,it,true)}
 else{const r=el('div','lx-say');r.appendChild(el('div','lx-av',avatar(it.v,'talk')));const bb=el('div','bub');bb.appendChild(el('div','en',esc(it.en)));if(S.hint&&!L.test)bb.appendChild(el('div','pr',esc(it.pr)));r.appendChild(bb);main=sayBtn(it);r.appendChild(main);b.appendChild(r)}
 setTimeout(()=>{if(L&&L.queue[L.i]===ex)sayItem(it,{btn:main})},300);
 options(b,list,x=>x.id===it.id,ok=>answer(ok,{correct:it.ru,ru:hear?it.en+' - '+it.ru:'',note:hear&&!ok?'':'' ,why:{q:(hear?'(на слух) ':'')+it.en,a:it.ru}}),{text:x=>x.ru});
};
EX.pick_en=(ex,b)=>{const it=ex.it;
 const list=shuffle([it].concat(distract(it,2)));
 head(b,'Как это по-английски?',`"${esc(it.ru)}"`);
 options(b,list,x=>x.id===it.id,ok=>answer(ok,{correct:it.en,ru:S.hint?it.pr:'',say:true,why:{q:it.ru,a:it.en}}),{cls:'en-opts',text:x=>x.en});
};
function buildParts(it){
 const right=toks(it.en),have=new Set(right.map(x=>x.toLowerCase()));
 const extra=[];for(const x of shuffle(knownPool(it.day).filter(x=>x.id!==it.id))){for(const t of toks(x.en)){if(!have.has(t.toLowerCase())&&extra.length<(right.length<=2?2:3)){have.add(t.toLowerCase());extra.push(t)}}if(extra.length>=3)break}
 return shuffle(right.concat(extra));
}
EX.build=(ex,b)=>{const it=ex.it,hear=ex.hear;
 head(b,hear?'Что ты слышишь?':'Собери фразу',hear?'':`"${esc(it.ru)}"`);
 let main;if(hear){main=listenRow(b,it,true);setTimeout(()=>{if(L&&L.queue[L.i]===ex)sayItem(it,{btn:main})},300)}
 let cur=[];const T=tiles(b,buildParts(it),v=>{cur=v;btn.disabled=!v.length});
 const btn=checkBtn(()=>{const ok=norm(cur.join(' '))===norm(it.en);T.lock();T.mark(ok);
  answer(ok,{correct:it.en,ru:it.ru,say:true,why:{q:it.ru,a:it.en,user:cur.join(' ')}})});
};
EX.gap=(ex,b)=>{const g=ex.g,it={v:g.v,en:g.full,id:null};
 head(b,'Вставь слово',`"${esc(g.ru)}"`);
 const s=el('div','gap-s en big');const [l,r]=g.q.split('___');
 s.innerHTML=`${esc(l)}<span class="gap-b" id="gapB">&nbsp;</span>${esc(r||'')}`;b.appendChild(s);
 options(b,shuffle([g.a].concat(g.x)),x=>x===g.a,(ok,x)=>{$('gapB').textContent=g.a;$('gapB').classList.add('fill');
  speak(g.v,g.full);answer(ok,{correct:g.full,ru:g.ru,why:{q:g.q+' ('+g.ru+')',a:g.a,user:x}})},{cls:'row-opts',text:x=>x});
};
EX.pairs=(ex,b)=>{const list=ex.list;
 head(b,'Найди пары');
 const w=el('div','pairs'),A=el('div','pcol'),B=el('div','pcol');let selA=null,selB=null,left=list.length,errs=0;
 const mk=(it,side)=>{const bt=el('button','pair',`<span class="ot">${esc(side?it.ru:it.en)}</span><i class="ol"></i>`);bt._it=it;
  bt.onclick=()=>{if(bt.classList.contains('gone'))return;
   if(!side){sayItem(it);if(selA)selA.classList.remove('sel');selA=bt}else{sfx.tap();if(selB)selB.classList.remove('sel');selB=bt}
   bt.classList.add('sel');
   if(selA&&selB){const a=selA,c=selB;selA=selB=null;
    if(a._it.id===c._it.id){a.classList.add('gone');c.classList.add('gone');a.classList.remove('sel');c.classList.remove('sel');touch(a._it,true);sfx.ok();left--;
     if(!left)setTimeout(()=>{if(L&&L.queue[L.i]===ex){L.right+=0;answer(errs<2,{title:errs?'Пары собраны':'Все пары с первого раза!',noRetry:true})}},450)}
    else{errs++;touch(a._it,false);a.classList.add('no');c.classList.add('no');sfx.bad();setTimeout(()=>{a.classList.remove('no','sel');c.classList.remove('no','sel')},500)}}};
  return bt};
 shuffle(list).forEach(it=>A.appendChild(mk(it,0)));shuffle(list).forEach(it=>B.appendChild(mk(it,1)));
 w.appendChild(A);w.appendChild(B);b.appendChild(w);
};
EX.letters=(ex,b)=>{const it=ex.it,word=it.en;
 head(b,'Собери слово из букв',`${it.em?`<span class="emo-s">${it.em}</span> `:''}"${esc(it.ru)}"`);
 const main=listenRow(b,it,false);
 const extra=it.day>7?sample('aeiouhrstn'.split('').filter(c=>!word.toLowerCase().includes(c)),2):[];
 let cur=[];const T=tiles(b,shuffle(word.split('').concat(extra)),v=>{cur=v;btn.disabled=v.length<word.length});
 T.ans.classList.add('letters');T.bank.classList.add('letters');
 const btn=checkBtn(()=>{const ok=cur.join('').toLowerCase()===word.toLowerCase();T.lock();T.mark(ok);answer(ok,{correct:word,ru:it.ru,say:true})});
};
EX.type=(ex,b)=>{const it=ex.it,hear=ex.hear;
 head(b,hear?'Напиши, что слышишь':'Напиши по-английски',hear?'':`"${esc(it.ru)}"`);
 let main;if(hear){main=listenRow(b,it,true);setTimeout(()=>{if(L&&L.queue[L.i]===ex)sayItem(it,{btn:main})},300)}
 const inp=el('input','type-in');inp.type='text';inp.autocomplete='off';inp.autocapitalize='off';inp.spellcheck=false;inp.setAttribute('autocorrect','off');inp.placeholder='Пиши здесь';inp.lang='en';
 b.appendChild(inp);
 const btn=checkBtn(()=>{const u=norm(inp.value),t=norm(it.en);inp.disabled=true;
  const d=lev(u,t),ok=u===t,near=!ok&&(d<=1&&t.length>=5||d<=2&&t.length>=14);
  inp.classList.add(ok||near?'right':'wrong');
  answer(ok||near,{title:near?'Почти! Проверь буквы':'',correct:it.en,note:near?'Правильно пишется: '+it.en:'',ru:it.ru,say:true,why:{q:it.ru,a:it.en,user:inp.value}})});
 inp.oninput=()=>{btn.disabled=!inp.value.trim()};
 inp.onkeydown=e=>{if(e.key==='Enter'&&!btn.disabled&&!inp.disabled)btn.onclick()};
 if(!hear&&!('ontouchstart' in window))setTimeout(()=>inp.focus(),300);
};
/* --- скажи вслух --- */
let micCb=null,micOn=false,micWired=false;
function micStop(){micCb=null;if(micOn&&CAP.dict){try{CAP.dict.stop().catch(()=>{})}catch(e){}}micOn=false}
function wireMic(){if(micWired||!CAP.dict)return;micWired=true;
 CAP.dict.onPartial(({text})=>{micCb&&micCb('partial',text)});CAP.dict.onFinal(({text})=>{micCb&&micCb('final',text)});
 CAP.dict.onState(({state,reason})=>{micOn=state==='listening';micCb&&micCb('state',state,reason)})}
function heardScore(target,heard){const t=norm(target).split(' '),h=new Set(norm(heard).split(' '));if(!t.length)return 0;
 let m=0;for(const w of t){if(h.has(w))m++;else for(const x of h){if(x.length>2&&lev(x,w)<=1){m++;break}}}return m/t.length}
EX.say=(ex,b)=>{const it=ex.it;
 head(b,'Скажи вслух','Послушай и повтори');
 const r=el('div','lx-say');r.appendChild(el('div','lx-av',avatar(it.v,'talk')));const bb=el('div','bub');bb.appendChild(el('div','en',esc(it.en)));if(S.hint)bb.appendChild(el('div','pr',esc(it.pr)));bb.appendChild(el('div','ru',esc(it.ru)));r.appendChild(bb);
 const main=sayBtn(it);r.appendChild(main);b.appendChild(r);
 const sl=el('button','ln','<span class="emo-s">🐢</span> Медленно');sl.onclick=()=>sayItem(it,{slow:true,btn:main});
 const box=el('div','say-box');b.appendChild(box);
 let tries=0,acc='';
 const selfCheck=()=>{box.innerHTML='';box.appendChild(sl);
  const f=setFoot(`<div class="say-acts"><button class="ln" id="sAgain">Ещё раз послушать</button><button class="go go-s lx-next"><span>Готово, вслух</span><i class="gl"></i>${ARROW}</button></div>`);
  f.querySelector('#sAgain').onclick=()=>sayItem(it,{btn:main});
  f.querySelector('.lx-next').onclick=()=>answer(true,{title:'Отлично сказано!',ru:it.ru})};
 const done=(ok,heard)=>{micCb=null;answer(ok,{title:ok?'Тебя поняли!':'Попробуй ещё на повторении',note:heard?'Я услышала: '+heard:'',ru:it.ru,correct:it.en,noRetry:tries>1})};
 setTimeout(()=>{if(L&&L.queue[L.i]===ex)sayItem(it,{btn:main})},350);
 if(!CAP.dict){selfCheck();return}
 wireMic();
 const mic=el('button','mic',MIC+'<span>Нажми и говори</span><i class="ol"></i>');const heard=el('div','heard');
 box.appendChild(mic);box.appendChild(heard);box.appendChild(sl);
 const skip=el('button','ln','Без микрофона');skip.onclick=()=>{micStop();selfCheck()};box.appendChild(skip);
 mic.onclick=()=>{
  if(micOn){CAP.dict.stop().catch(()=>{});return}
  stopSpeak();acc='';heard.textContent='';tries++;
  micCb=(kind,a,reason)=>{
   if(kind==='partial'){heard.textContent=(acc+' '+a).trim()}
   else if(kind==='final'){acc=(acc+' '+a).trim();heard.textContent=acc;if(heardScore(it.en,acc)>=.99)CAP.dict.stop().catch(()=>{})}
   else if(kind==='state'){mic.classList.toggle('on',a==='listening');mic.querySelector('span').textContent=a==='listening'?'Слушаю... нажми, когда скажешь':'Нажми и говори';
    if(a==='idle'&&tries){const sc=heardScore(it.en,acc);
     if(!acc.trim()){heard.textContent='Ничего не услышала. Попробуй ещё раз.';return}
     if(/[а-яё]/i.test(acc)&&sc<.6){heard.textContent='Микрофон понял это по-русски: "'+acc+'". Оцени сама.';selfCheck();return}
     if(sc>=.6)done(true,acc);else if(tries>=2)done(false,acc);else heard.textContent='Услышала: "'+acc+'". Попробуй ещё раз, чуть медленнее.'}}};
  CAP.dict.start().catch(e=>{micCb=null;if(e&&e.code==='not_granted'){CAP.dict=null;document.body.classList.remove('has-mic')}selfCheck()});
 };
};
/* --- диалог --- */
EX.dialog=(ex,b)=>{const lines=ex.lines;
 head(b,'Диалог','Слушай и выбирай ответ');
 const chat=el('div','chat');b.appendChild(chat);const pick=el('div','chat-pick');b.appendChild(pick);
 let k=0,errs=0;
 const add=(l,mine)=>{const m=el('div','msg'+(mine?' me':''));
  if(!mine)m.appendChild(el('div','lx-av sm',avatar(l.who,'talk')));
  const bb=el('button','bub',`${mine?'':`<span class="cap">${esc(CH[l.who].name)}</span>`}<span class="en">${esc(l.en)}</span><span class="ru">${esc(l.ru)}</span>`);
  bb.onclick=()=>speak(l.v,l.en);m.appendChild(bb);chat.appendChild(m);m.scrollIntoView({behavior:'smooth',block:'nearest'});return m};
 const step=()=>{if(!L||L.queue[L.i]!==ex)return;const l=lines[k];pick.innerHTML='';
  if(!l){answer(errs===0,{title:errs?'Диалог пройден':'Диалог без единой ошибки!',note:errs?'Нажми на любую реплику, чтобы послушать её ещё раз.':'',noRetry:true});return}
  if(l.who!=='N'){add(l);k++;let moved=false;const nx=()=>{if(moved)return;moved=true;setTimeout(step,350)};speak(l.v,l.en,{done:nx});setTimeout(nx,Math.max(2600,l.en.length*95));return}
  pick.appendChild(el('div','cap','Ответь: '+esc(l.ru)));
  options(pick,shuffle([l.en].concat(l.wrong)),x=>x===l.en,(ok,x,bt)=>{
   if(ok){sfx.ok();pick.innerHTML='';add(l,true);k++;let moved=false;const nx=()=>{if(moved)return;moved=true;setTimeout(step,300)};speak(l.v,l.en,{done:nx});setTimeout(nx,Math.max(2400,l.en.length*90))}
   else{errs++;sfx.bad();L.wrong++;L.combo=0;setTimeout(step,900)}},{cls:'en-opts',text:x=>x});
  pick.scrollIntoView({behavior:'smooth',block:'end'})};
 setTimeout(step,400);
};
EX.tip=(ex,b)=>{const t=ex.tip;
 head(b,'Подсказка от Тилли');
 const c=el('div','tipc');c.appendChild(el('div','lx-av',avatar('T','talk')));
 const w=el('div','tip-w');w.appendChild(el('h2','',esc(t.title)));w.appendChild(el('p','',esc(t.text)));c.appendChild(w);b.appendChild(c);
 const rows=el('div','rows tip-ex');
 t.ex.forEach(e=>{const r=el('div','row');const tx=el('div','t',`<div class="en">${esc(e[0])}</div><div class="ru">${esc(e[1])}</div>`);r.appendChild(tx);
  if(e[2]){const bt=el('button','say',SAY);bt.onclick=()=>speak(e[2],e[0],{btn:bt});r.appendChild(bt)}rows.appendChild(r)});
 b.appendChild(rows);nextBtn('Понятно',advance);
};
EX.fact=(ex,b)=>{
 head(b,'А ты знала?');
 const c=el('div','factc');c.appendChild(el('div','lx-av big',avatar('R','wow')));c.appendChild(el('p','fact-t',esc(ex.text)));b.appendChild(c);
 nextBtn('Интересно! Дальше',advance);
};
EX.note=(ex,b)=>{head(b,'Тетрадь');noteUI(b,ex.w,ex.day,()=>advance(),true)};
