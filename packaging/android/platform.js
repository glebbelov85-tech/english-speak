/* Android: распознавание речи через системный SpeechRecognizer (в WebView нет Web Speech API) */
(function(){
 if(!window.AndroidBridge)return;
 var cur=null;
 window.__sr={emit:function(type,data){var r=cur;if(!r)return;
  if(type==='start'){r.onstart&&r.onstart({})}
  else if(type==='partial'||type==='final'){var res=[{transcript:data.text,confidence:1}];res.isFinal=type==='final';var list=[res];
   r.onresult&&r.onresult({resultIndex:0,results:list})}
  else if(type==='error'){r.onerror&&r.onerror({error:data.error})}
  else if(type==='end'){cur=null;r.onend&&r.onend({})}}};
 function SR(){this.lang='en-US';this.interimResults=false;this.continuous=false;this.maxAlternatives=1}
 SR.prototype.start=function(){if(cur)throw new Error('busy');cur=this;AndroidBridge.srStart(this.lang||'en-US',!!this.interimResults)};
 SR.prototype.stop=function(){AndroidBridge.srStop()};
 SR.prototype.abort=function(){AndroidBridge.srStop()};
 window.SpeechRecognition=SR;window.webkitSpeechRecognition=SR;
 /* Запись своего голоса ("Эхо") - системным диктофоном Android: в WebView запись через браузер работает не на всех телефонах */
 var recCb={};
 window.__rec={emit:function(type,data){var f=recCb[type];if(type!=='ready'&&type!=='denied')recCb[type]=null;if(type==='ready'||type==='denied'){recCb.ready=recCb.denied=null}f&&f(data)}};
 function FakeStream(){this._t=[{kind:'audio',stop:function(){},enabled:true}]}
 FakeStream.prototype.getTracks=function(){return this._t};FakeStream.prototype.getAudioTracks=function(){return this._t};
 var md=navigator.mediaDevices||{};
 md.getUserMedia=function(c){return new Promise(function(res,rej){
  if(!c||!c.audio){rej(Object.assign(new Error('only audio'),{name:'NotSupportedError'}));return}
  recCb.ready=function(){res(new FakeStream())};recCb.denied=function(){rej(Object.assign(new Error('denied'),{name:'NotAllowedError'}))};
  AndroidBridge.recPrepare()})};
 try{if(!navigator.mediaDevices)Object.defineProperty(navigator,'mediaDevices',{value:md})}catch(e){}
 function NativeRecorder(stream){this.stream=stream;this.state='inactive';this.mimeType='audio/mp4';this.ondataavailable=null;this.onstop=null;this.onstart=null;this.onerror=null}
 NativeRecorder.prototype.start=function(){var me=this;me.state='recording';recCb.started=function(ok){if(!ok){me.state='inactive';me.onerror&&me.onerror({error:'start'})}else me.onstart&&me.onstart({})};AndroidBridge.recStart()};
 NativeRecorder.prototype.stop=function(){var me=this;if(me.state==='inactive')return;me.state='inactive';
  recCb.data=function(d){var b64=d&&d.b64;if(b64){var bin=atob(b64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
   me.ondataavailable&&me.ondataavailable({data:new Blob([u],{type:'audio/mp4'})})}me.onstop&&me.onstop({})};AndroidBridge.recStop()};
 NativeRecorder.isTypeSupported=function(t){return /mp4|aac/.test(t)};
 window.MediaRecorder=NativeRecorder;
 window.ES_PLATFORM='android';
})();
