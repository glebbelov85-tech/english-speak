/* Windows: в Electron распознавание речи Chrome не работает - прячем его, чтобы приложение перешло на самопроверку */
(function(){try{window.webkitSpeechRecognition=undefined;window.SpeechRecognition=undefined}catch(e){}window.ES_PLATFORM='windows'})();
