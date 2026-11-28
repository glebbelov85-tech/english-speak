/* ===== 02 звук: вшитая озвучка по дням, живой голос, звуки интерфейса ===== */
const AUD={},audLoad={};
let INLINE=null;try{const n=document.getElementById('aud');if(n)INLINE=JSON.parse(n.textContent)}catch(e){}
function loadDay(n){
 if(INLINE){Object.assign(AUD,INLINE);INLINE=null}
 if(audLoad[n])return audLoad[n];
 if(document.getElementById('aud'))return audLoad[n]=Promise.resolve();
 const get=()=>fetch('audio/d'+n+'.json').then(r=>{if(!r.ok)throw 0;return r.json()});
 audPending++;
 return audLoad[n]=get().catch(()=>new Promise(r=>setTimeout(r,1500)).then(get)).then(j=>{Object.assign(AUD,j);audPending--}).catch(()=>{audPending--;audLoad[n]=null;toast('Не получилось загрузить звук. Проверь интернет')});
}
let audPending=0;
const audWait=()=>Promise.all(Object.values(audLoad).filter(Boolean)).catch(()=>{});
const loadDays=ns=>Promise.all(uniqBy(ns,x=>x).map(loadDay));
/* возможности артефакта Claude: спросить ИИ, микрофон, живой голос */
const CAP={sample:null,dict:null,tts:null,ready:false};
const capWait=(async()=>{
 try{for(let i=0;i<30&&!(window.claude&&claude.use);i++)await new Promise(r=>setTimeout(r,100));
  if(window.claude&&claude.use){const [a,b,c]=await Promise.all([claude.use('sample'),claude.use('dictation'),claude.use('tts')]);CAP.sample=a;CAP.dict=b;CAP.tts=c}}catch(e){}
 if(!CAP.dict)CAP.dict=webDict();
 CAP.ready=true;document.body.classList.toggle('has-ai',!!CAP.sample);document.body.classList.toggle('has-mic',!!CAP.dict);document.body.classList.toggle('has-tts',!!CAP.tts);
})();
/* микрофон Chrome (на своём сайте), с тем же интерфейсом, что dictation */
function webDict(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
 if(location.protocol!=='https:'&&location.hostname!=='localhost')return null;
 const cb={p:null,f:null,s:null};let rec=null,stopRes=null;
 const D={
  onPartial:f=>{cb.p=f},onFinal:f=>{cb.f=f},onState:f=>{cb.s=f},
  start(){return new Promise((res,rej)=>{
   try{rec=new SR()}catch(e){rej({code:'unavailable'});return}
   rec.lang='en-US';rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
   let started=false;
   rec.onstart=()=>{started=true;cb.s&&cb.s({state:'listening'});res()};
   rec.onresult=e=>{let part='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)cb.f&&cb.f({text:r[0].transcript});else part+=r[0].transcript}if(part)cb.p&&cb.p({text:part})};
   rec.onerror=e=>{const code=e.error==='not-allowed'||e.error==='service-not-allowed'?'not_granted':e.error;if(!started)rej({code})};
   rec.onend=()=>{cb.s&&cb.s({state:'idle',reason:'stopped'});rec=null;if(stopRes){stopRes();stopRes=null}};
   try{rec.start()}catch(e){rej({code:'busy'})}})},
  stop(){return new Promise(r=>{if(!rec){r();return}stopRes=r;try{rec.stop()}catch(e){r()}})}
 };
 return D;
}
const LIVE={R:'buttery',P:'glassy',M:'rounded',T:'airy',N:'airy'};
let player=null,speakTok=0;
/* один общий плеер: iPhone разрешает ему играть и без нажатия, если его "разбудить" первым касанием */
const AEL=new Audio();AEL.preload='auto';let aelOk=false,failTold=0;
const SILENT='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//OEwAAAAAAAAAAAAEluZm8AAAAPAAAACQAABCAARUVFRUVFRUVFRUVdXV1dXV1dXV1dXXR0dHR0dHR0dHR0i4uLi4uLi4uLi4uioqKioqKioqKiorq6urq6urq6urq60dHR0dHR0dHR0dHo6Ojo6Ojo6Ojo6P//////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQD8AAAAAAAAAQgDeb0IwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
function unlockAudio(){if(aelOk)return;aelOk=true;if(!AEL.paused)return;try{AEL.src=SILENT;AEL.volume=1;const p=AEL.play();if(p)p.then(()=>{},e=>{if(e&&e.name==='NotAllowedError')aelOk=false})}catch(e){aelOk=false}
 try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}}
['pointerdown','touchend','click','keydown'].forEach(ev=>addEventListener(ev,unlockAudio,{capture:true,passive:true}));
function playFail(e){const now=Date.now();if(now-failTold<8000)return;failTold=now;
 toast(e&&e.name==='NotAllowedError'?'Нажми на значок динамика, чтобы услышать':'Звук не включился. Проверь громкость телефона')}
function stopSpeak(){speakTok++;if(player){player.onended=player.onerror=null;player.pause();player=null}
 try{speechSynthesis.cancel()}catch(e){} try{if(CAP.tts&&liveOn)CAP.tts.stop()}catch(e){} liveOn=false;
 document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))}
let liveOn=false;
/* speak(голос, текст, {slow, btn, done, force:'built'|'live'}) */
function speak(v,text,o){
 o=o||{};stopSpeak();const tok=speakTok,btn=o.btn;
 const fin=()=>{if(tok!==speakTok)return;btn&&btn.classList.remove('playing');if(o.done){const f=o.done;o.done=null;f()}};
 if(btn)btn.classList.add('playing');
 const rec=AUD[v+'|'+text]||AUD['R|'+text];
 if(!rec&&audPending>0&&!o._wait){toast('Звук ещё загружается...');audWait().then(()=>{if(tok===speakTok)speak(v,text,Object.assign({},o,{_wait:1}))});return}
 const wantLive=(o.force||S.voice)==='live'&&CAP.tts;
 const built=()=>{if(!rec)return false;player=AEL;AEL.onended=fin;AEL.onerror=()=>{playFail();fin()};AEL.src='data:audio/mpeg;base64,'+(o.slow?rec.s:rec.n);const pr=AEL.play();if(pr)pr.catch(e=>{if(e&&e.name==='AbortError')return;playFail(e);fin()});return true};
 const browser=()=>{try{const u=new SpeechSynthesisUtterance(text);u.onend=u.onerror=fin;u.lang='en-US';u.rate=o.slow?.6:.9;
   const vs=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang)),pick=n=>vs.find(x=>n.test(x.name));
   const vv=pick(/natural/i)||pick(/google us/i)||pick(/samantha|aria|jenny/i)||vs[0];if(vv)u.voice=vv;else toast('Звук ещё загружается, нажми на динамик через пару секунд');speechSynthesis.speak(u)}catch(e){fin()}};
 if(wantLive||(!rec&&CAP.tts)){liveOn=true;
  CAP.tts.speak(text,{voice:o.liveVoice||LIVE[v]||'buttery',rate:o.slow?.75:1,language:'en'}).then(fin,()=>{if(tok!==speakTok)return;liveOn=false;if(!built())browser()});return}
 if(!built())browser();
}
const sayItem=(it,o)=>speak(it.v,it.en,o);

/* короткие звуки: верно, ошибка, победа */
let actx=null;
function tone(seq){
 if(!S.sfx)return;
 try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
  let t=actx.currentTime;
  for(const [f,d,type] of seq){const o=actx.createOscillator(),g=actx.createGain();o.type=type||'sine';o.frequency.value=f;
   g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.16,t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
   o.connect(g).connect(actx.destination);o.start(t);o.stop(t+d+0.02);t+=d*0.72}}catch(e){}
}
const sfx={ok:()=>tone([[660,.11],[990,.2]]),bad:()=>tone([[220,.16,'triangle'],[165,.26,'triangle']]),win:()=>tone([[523,.12],[659,.12],[784,.12],[1047,.34]]),tap:()=>tone([[520,.05]]),flip:()=>tone([[400,.05,'triangle']])};
const SAY='<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const CHK='<svg viewBox="0 0 24 24"><path class="base" d="M3 20h18"/><path class="tick" d="M4 13l5 5L20 6"/></svg>';
const ARROW='<svg viewBox="0 0 40 24"><path d="M3 12h33M29 5.5L36 12l-7 6.5"/></svg>';
const MIC='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>';
