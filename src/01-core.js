/* ===== 01 core: данные, состояние, даты, интервальное повторение ===== */
const COURSE=JSON.parse(document.getElementById('course').textContent);
const DAYS=[],ITEMS={},ALL=[];
COURSE.forEach((u,ui)=>u.days.forEach(d=>{d.unit=ui;DAYS[d.n]=d;
 d.items.concat(d.sents).forEach(it=>{it.day=d.n;ITEMS[it.id]=it;ALL.push(it)});
 d.words=d.items.filter(x=>x.k==='w');d.phr=d.items.filter(x=>x.k==='p')}));
const LAST=DAYS.length-1;
const CH={R:{name:'Ember',ru:'Эмбер'},P:{name:'Pip',ru:'Пип'},M:{name:'Max',ru:'Макс'},T:{name:'Tilly',ru:'Тилли'},N:{name:'You',ru:'Ты'}};
const KEY='englishSpeak.v2';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const sample=(a,n)=>shuffle(a).slice(0,n);
const uniqBy=(a,f)=>{const s=new Set();return a.filter(x=>{const k=f(x);if(s.has(k))return false;s.add(k);return true})};
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>dkey(new Date());
const addDays=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return dkey(d)};
const diffDays=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
function plural(n,a,b,c){const m=n%10,h=n%100;return m===1&&h!==11?a:(m>=2&&m<=4&&(h<12||h>14)?b:c)}
const fresh=()=>({v:2,name:'Настя',theme:'auto',hint:true,voice:'built',openAll:false,sfx:true,days:{},prog:{},items:{},xp:0,games:{},toons:{},notes:[],echo:0,tells:[],stories:{},scenes:{},created:today()});
let S=fresh();
try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(fresh(),JSON.parse(raw));
 else{const old=JSON.parse(localStorage.getItem('englishSpeak.v1')||'null');if(old){if(old.name)S.name=old.name;if(old.theme)S.theme=old.theme}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const cal=()=>S.days[today()]||(S.days[today()]={steps:0,min:0,xp:0});
const prog=n=>S.prog[n]||(S.prog[n]={done:[]});
let toastT;
const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)};

/* шаги дня. Каждый обычный день построен на пяти методах с доказанной пользой */
const STEPS={
 warm:{t:'Разминка памяти',s:'Вспоминаем то, что пора повторить',m:4,how:'Интервальное повторение'},
 listen:{t:'История дня',s:'Сначала слушаем, потом читаем',m:4,how:'Понятный ввод на слух'},
 chunks:{t:'Новые фразы',s:'Слова внутри готовых фраз',m:7,how:'Фразы-блоки'},
 echo:{t:'Эхо',s:'Слушай, повтори, сравни свой голос',m:4,how:'Shadowing'},
 talk:{t:'Мой рассказ',s:'Диалог и рассказ три раза подряд',m:6,how:'Говорение по заданию'},
 scene:{t:'Сценка',s:'Разговор с героем',m:4,bonus:true,how:'Ролевая игра'},
 game:{t:'Игра',s:'Отдых с пользой',m:4,bonus:true},
 daily:{t:'Тренировка дня',s:'Повторение всего курса',m:10,how:'Интервальное повторение'},
 recap:{t:'Повторение раздела',s:'Все слова и фразы раздела вперемешку',m:7,how:'Интервальное повторение'},
 test:{t:'Тест',s:'20 вопросов без подсказок',m:8},
 toon:{t:'Мультик',s:'Отрывок на английском',m:5,how:'Понятный ввод на слух'},
 essay:{t:'Рассказ в тетради',s:'Письменное задание с проверкой',m:6},
 /* шаги прежней версии - чтобы старый прогресс не потерялся */
 words:{t:'Новые слова',m:5},phrases:{t:'Фразы',m:5},write:{t:'Пишем',m:5},review:{t:'Повторение',m:5}
};
const OLD_STEPS=['words','phrases','talk','game','write','review'];
const daySteps=d=>d.test?['recap','test','toon','essay','game']:['warm','listen','chunks','echo','talk'].concat(sceneDays.has(d.n)?['scene']:[],['game']);
const sceneDays=new Set(JSON.parse(document.getElementById('scenes').textContent).map(s=>s.day));
const needSteps=d=>daySteps(d).filter(s=>!STEPS[s].bonus);
const dayMin=d=>needSteps(d).reduce((a,s)=>a+STEPS[s].m,0);
const dayDone=n=>{const d=DAYS[n],p=S.prog[n];if(!p)return false;if(d.test)return p.done.includes('test');
 return needSteps(d).every(s=>p.done.includes(s))||OLD_STEPS.filter(s=>p.done.includes(s)).length>=5};
const dayOpen=n=>n===1||S.openAll||dayDone(n-1);
const curDay=()=>{for(let n=1;n<=LAST;n++)if(!dayDone(n))return n;return LAST};
function markStep(n,step,xp){
 const p=prog(n),first=!p.done.includes(step);
 if(first)p.done.push(step);
 const c=cal();c.steps++;c.min+=STEPS[step].m;c.xp+=xp||0;S.xp+=xp||0;save();return first;
}

/* ---------- Интервальное повторение (FSRS-5, шаг - 1 день) ---------- */
const W=[0.40255,1.18385,3.173,15.69105,7.1949,0.5345,1.4604,0.0046,1.54575,0.1192,1.01925,1.9395,0.11,0.29605,2.2698,0.2315,2.9898,0.51655,0.6621];
const DECAY=-0.5,FACTOR=19/81,RETAIN=0.9,MAXI=365;
const clampD=d=>Math.min(10,Math.max(1,d));
const d0=g=>clampD(W[4]-Math.exp(W[5]*(g-1))+1);
const retr=(t,s)=>Math.pow(1+FACTOR*t/s,DECAY);
const ivl=s=>Math.min(MAXI,Math.max(1,Math.round(s/FACTOR*(Math.pow(RETAIN,1/DECAY)-1))));
function nextState(c,g,now){
 if(c.s==null)return{s:W[g-1],d:d0(g),first:true};
 const t=Math.max(0,diffDays(c.last||now,now)),R=retr(t,c.s);
 let d=c.d+(-W[6]*(g-3))*(10-c.d)/9;d=clampD(W[7]*d0(4)+(1-W[7])*d);
 let s;
 if(g===1)s=Math.min(c.s,W[11]*Math.pow(c.d,-W[12])*(Math.pow(c.s+1,W[13])-1)*Math.exp(W[14]*(1-R)));
 else s=c.s*(1+Math.exp(W[8])*(11-c.d)*Math.pow(c.s,-W[9])*(Math.exp(W[10]*(1-R))-1)*(g===2?W[15]:1)*(g===4?W[16]:1));
 return{s:Math.max(.1,s),d};
}
/* g: 1 - ошиблась, 2 - с трудом, 3 - верно */
function rate(id,g){
 const c=S.items[id]||(S.items[id]={}),now=today();
 if(c.rd===now&&c.s!=null){if(g===1)c.due=now>c.due?now:c.due;return}   /* второй раз за день память не меняем */
 const n=nextState(c,g,now);
 if(g===1&&c.s!=null)c.lapses=(c.lapses||0)+1;
 let i=g===1?1:ivl(n.s);if(n.first)i=1;
 c.s=+n.s.toFixed(3);c.d=+n.d.toFixed(3);c.last=now;c.rd=now;c.reps=(c.reps||0)+1;c.due=addDays(now,i);
}
const inSRS=id=>S.items[id]&&S.items[id].s!=null;
const dueItems=()=>{const n=today();return ALL.filter(it=>inSRS(it.id)&&S.items[it.id].due<=n).sort((a,b)=>S.items[a.id].due<S.items[b.id].due?-1:1)};
const learned=()=>ALL.filter(it=>inSRS(it.id));
const strong=()=>ALL.filter(it=>inSRS(it.id)&&S.items[it.id].s>=21);
/* слова, которые уже встречались (для игр и неверных вариантов) */
const knownPool=upTo=>{const r=ALL.filter(it=>it.day<=upTo&&(inSRS(it.id)||it.day===upTo||S.openAll||(S.prog[it.day]&&S.prog[it.day].done.length)));return r.length>=8?r:ALL.filter(it=>it.day<=Math.max(upTo,1))};

function stats(){
 const active=Object.keys(S.days).filter(k=>S.days[k].steps>0).sort();
 const set=new Set(active);let streak=0;const d=new Date();
 if(!set.has(dkey(d)))d.setDate(d.getDate()-1);
 while(set.has(dkey(d))){streak++;d.setDate(d.getDate()-1)}
 let best=0,run=0,prev=null;
 for(const k of active){const cur=new Date(k+'T12:00');run=(prev&&(cur-prev)/864e5<1.5)?run+1:1;best=Math.max(best,run);prev=cur}
 const minutes=active.reduce((a,k)=>a+(S.days[k].min||0),0);
 let daysDone=0;for(let n=1;n<=LAST;n++)if(dayDone(n))daysDone++;
 const tests=Object.keys(S.prog).filter(n=>S.prog[n].test).map(n=>S.prog[n].test);
 return{streak,best,total:active.length,minutes,xp:S.xp,daysDone,learning:learned().length,strong:strong().length,due:dueItems().length,
  words:learned().filter(x=>x.k==='w').length,tests:tests.length,testBest:tests.reduce((a,t)=>Math.max(a,Math.round(100*t.score/t.total)),0),
  games:Object.keys(S.games).length,notes:(S.notes||[]).length,echo:S.echo||0,tells:(S.tells||[]).length,stories:Object.keys(S.stories||{}).length};
}
