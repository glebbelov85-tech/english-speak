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
 window.ES_PLATFORM='android';
})();
