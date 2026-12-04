/* ===== 04 шаги дня: из чего собирается каждый урок ===== */
const canPic=it=>it.k==='w'&&!!it.em;
const canLetters=it=>it.k==='w'&&/^[A-Za-z]{2,9}$/.test(it.en);
const picPoolOk=it=>knownPool(it.day).filter(x=>x.em&&x.em!==it.em&&x.id!==it.id).length>=3;
const wordEx=(it,hear)=>canPic(it)&&picPoolOk(it)?{t:'pick_pic',it,hear}:{t:'pick_ru',it,hear};
const factEx=(d,i)=>d.facts[i]?{t:'fact',text:d.facts[i],day:d.n}:null;
const chunk=(a,n)=>{const r=[];for(let i=0;i<a.length;i+=n)r.push(a.slice(i,i+n));return r};
function qWords(d){
 const q=[],W=d.words;
 const groups=chunk(W,4);if(groups.length>1&&groups[groups.length-1].length<2){groups[groups.length-2].push(...groups.pop())}
 groups.forEach((g,gi)=>{
  g.forEach(it=>q.push({t:'intro',it}));
  shuffle(g).forEach(it=>q.push(wordEx(it,false)));
  shuffle(g).forEach(it=>q.push(wordEx(it,true)));
  if(gi===0){const f=factEx(d,0);if(f)q.push(f)}
 });
 q.push({t:'pairs',list:noClash(shuffle(W),5),day:d.n});
 sample(W,Math.min(4,W.length)).forEach(it=>q.push({t:'pick_en',it}));
 if(W.length>5)q.push({t:'pairs',list:noClash(shuffle(W),5),day:d.n});
 return q;
}
function qPhrases(d){
 const q=[],P=d.phr;
 chunk(P,3).forEach(g=>{g.forEach(it=>q.push({t:'intro',it}));shuffle(g).forEach(it=>q.push({t:'pick_ru',it,hear:Math.random()<.5}))});
 shuffle(P).forEach(it=>q.push({t:'build',it}));
 d.gaps.forEach(g=>q.push({t:'gap',g,day:d.n}));
 sample(d.sents,3).forEach(it=>q.push({t:'build',it,hear:true}));
 q.push({t:'pairs',list:noClash(shuffle(P),4),day:d.n});
 return q;
}
function qTalk(d){
 const q=[{t:'dialog',lines:d.dialog,day:d.n}];
 const f=factEx(d,1);if(f)q.push(f);
 sample(d.phr,Math.min(5,d.phr.length)).forEach(it=>q.push({t:'say',it}));
 sample(d.sents,3).forEach(it=>q.push({t:'pick_ru',it}));
 sample(d.sents,2).forEach(it=>q.push({t:'say',it}));
 sample(d.phr,2).forEach(it=>q.push({t:'pick_en',it}));
 return q;
}
function qWrite(d){
 const q=[{t:'tip',tip:d.tip,day:d.n}];
 const L4=sample(d.words.filter(canLetters),4);L4.forEach(it=>q.push({t:'letters',it}));
 d.gaps.slice(0,2).forEach(g=>q.push({t:'gap',g,day:d.n}));
 const f=factEx(d,2);if(f)q.push(f);
 sample(d.words.filter(canLetters),d.n<=3?2:3).forEach(it=>q.push({t:'type',it}));
 const short=d.items.concat(d.sents).filter(x=>x.k!=='w'&&x.en.length<=(d.n<=7?16:d.n<=14?24:40));
 sample(short,d.n<=3?1:d.n<=14?2:3).forEach(it=>q.push({t:'type',it,hear:d.n>7&&Math.random()<.4}));
 sample(d.sents,2).forEach(it=>q.push({t:'build',it}));
 q.push({t:'note',w:d.write,day:d.n});
 return q;
}
/* упражнение для повторения - зависит от того, насколько хорошо помнится */
function reviewEx(it){
 const st=S.items[it.id],s=st&&st.s||0,r=Math.random();
 if(it.k==='w'){if(s<3)return wordEx(it,r<.6);if(canLetters(it)&&r<.35)return{t:'letters',it};if(canLetters(it)&&s>8&&r<.6)return{t:'type',it};return r<.8?{t:'pick_en',it}:wordEx(it,true)}
 if(s<3)return r<.5?{t:'pick_ru',it,hear:true}:{t:'build',it};
 if(r<.3)return{t:'say',it};if(r<.6)return{t:'build',it,hear:r<.45};if(r<.8)return{t:'pick_en',it};return{t:'type',it,hear:true};
}
function qReview(d){
 const due=dueItems().filter(x=>x.day<=d.n).slice(0,12);
 const todays=d.items.filter(x=>!due.includes(x));
 const weak=todays.filter(x=>S.items[x.id]&&S.items[x.id].lapses);
 let list=uniqBy(due.concat(weak,sample(todays,Math.max(4,14-due.length))),x=>x.id).slice(0,16);
 const q=shuffle(list).map(reviewEx);
 sample(d.sents,3).forEach(it=>q.push({t:'build',it}));
 const older=ALL.filter(x=>x.day<d.n&&x.k==='s'&&S.prog[x.day]&&S.prog[x.day].done.length);
 sample(older,2).forEach(it=>q.push({t:'pick_ru',it,hear:true}));
 return q;
}
const unitDays=d=>COURSE[d.unit].days.filter(x=>!x.test);
function qRecap(d){
 const ds=unitDays(d),q=[];
 ds.forEach(x=>{sample(x.words,2).forEach(it=>q.push(reviewEx(it)));sample(x.phr,2).forEach(it=>q.push(reviewEx(it)));q.push({t:'gap',g:x.gaps[rnd(x.gaps.length)],day:x.n})});
 const r=shuffle(q);r.splice(8,0,{t:'pairs',list:noClash(shuffle(ds.flatMap(x=>x.words)),5),day:d.n});
 if(d.facts[0])r.splice(14,0,{t:'fact',text:d.facts[0],day:d.n});
 r.push({t:'dialog',lines:ds[rnd(ds.length)].dialog,day:ds[0].n});
 return r;
}
function qTest(d){
 const ds=unitDays(d),final=d.n===LAST,src=final?DAYS.filter(x=>x&&!x.test):ds,q=[];
 const W=shuffle(src.flatMap(x=>x.words)),P=shuffle(src.flatMap(x=>x.phr)),G=shuffle(src.flatMap(x=>x.gaps.map(g=>({g,day:x.n})))),Sx=shuffle(src.flatMap(x=>x.sents));
 const n=final?30:20,k=n/10;
 W.slice(0,2*k).forEach(it=>q.push(wordEx(it,true)));
 W.slice(2*k,3*k+1).forEach(it=>q.push({t:'pick_en',it}));
 W.filter(canLetters).slice(-k).forEach(it=>q.push({t:'type',it}));
 P.slice(0,2*k).forEach(it=>q.push({t:'pick_ru',it,hear:true}));
 P.slice(2*k,3*k).forEach(it=>q.push({t:'build',it}));
 G.slice(0,2*k).forEach(x=>q.push({t:'gap',g:x.g,day:x.day}));
 Sx.slice(0,k).forEach(it=>q.push({t:'build',it,hear:true}));
 return shuffle(q).slice(0,n);
}
function testEnd(d,r,b){
 const pct=Math.round(100*r.right/Math.max(1,r.total)),pass=pct>=70,p=prog(d.n);
 const prev=p.test;p.test=!prev||r.right/r.total>=prev.score/prev.total?{score:r.right,total:r.total,date:today()}:prev;
 if(pass)markStep(d.n,'test',30+r.right);else{cal().steps++;cal().min+=STEPS.test.m;save()}
 sfx.win();
 const bad=r.log.filter(x=>!x.ok);
 if(pass)setTimeout(()=>confetti(1.4),150);
 b.innerHTML=`${avatar('R',pass?'happy':'think','xl'+(pass?' jump':''))}<h1>${pct>=90?'Блестяще!':pass?'Тест сдан!':'Почти получилось'}</h1>
  <div class="big-num">${pct}<small>%</small></div>
  <p>Верных ответов: <b>${r.right}</b> из <b>${r.total}</b></p>
  <div class="cask">${pass?'Раздел пройден. Следующий раздел открыт.':'Чтобы открыть следующий раздел, нужно 70%. Пройди повторение раздела и попробуй снова - вопросы будут другие.'}</div>
  ${bad.length?`<div class="sec"><h2>Над чем поработать</h2></div><div class="rows">${bad.map(x=>{const c=x.o.correct||'';return `<div class="row"><div class="t"><div class="en">${esc(c)}</div><div class="ru">${esc(x.o.ru||'')}</div></div></div>`}).join('')}</div>`:''}`;
 nextBtn('Дальше',()=>{L=null;goto('today')});
}
function startStep(n,step){
 const d=DAYS[n];S.viewDay=n;
 const done=(r,xp)=>{markStep(n,step,xp)};
 const base={back:'today',days:[n],onDone:done};
 if(step==='words')return startLesson(Object.assign(base,{title:'Новые слова',queue:qWords(d)}));
 if(step==='phrases')return startLesson(Object.assign(base,{title:'Фразы',queue:qPhrases(d)}));
 if(step==='talk')return startLesson(Object.assign(base,{title:'Разговор',queue:qTalk(d)}));
 if(step==='write')return startLesson(Object.assign(base,{title:'Пишем',queue:qWrite(d)}));
 if(step==='review')return startLesson(Object.assign(base,{title:'Повторение',queue:qReview(d)}));
 if(step==='recap')return startLesson(Object.assign(base,{title:'Повторение раздела',queue:qRecap(d),days:unitDays(d).map(x=>x.n)}));
 if(step==='test')return startLesson({title:'Тест',test:true,queue:qTest(d),days:(d.n===LAST?DAYS.filter(Boolean):unitDays(d)).map(x=>x.n),onEnd:(r,b)=>testEnd(d,r,b)});
 if(step==='essay')return startLesson(Object.assign(base,{title:'Рассказ в тетради',queue:[d.facts[1]?{t:'fact',text:d.facts[1],day:n}:null,{t:'note',w:d.write,day:n}].filter(Boolean)}));
 if(step==='game'){const g=GAME_ORDER[(n-1)%GAME_ORDER.length];return startGame(g,{day:n,onDone:()=>markStep(n,'game',15)})}
 if(step==='toon'){S.toonFrom=n;save();return goto('toons')}
}
