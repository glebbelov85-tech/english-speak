package ru.naumov.englishspeak;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.media.MediaRecorder;
import android.net.Uri;
import android.util.Base64;
import java.io.File;
import java.io.FileInputStream;
import java.io.ByteArrayOutputStream;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import org.json.JSONObject;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

/** Оболочка English Speak: страница из assets/web по адресу https://appassets.androidplatform.net/ */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String START = "https://" + HOST + "/index.html";
    static final int REQ_MIC_WEB = 1, REQ_MIC_SR = 2, REQ_MIC_REC = 3;

    WebView web;
    PermissionRequest pendingWeb;
    SpeechRecognizer sr;
    String pendLang; boolean pendPartial;
    MediaRecorder rec; File recFile; long recStart;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF121130);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                String p = u.getPath();
                if (p == null || p.equals("/")) p = "/index.html";
                try {
                    InputStream in = getAssets().open("web" + p, AssetManager.ACCESS_STREAMING);
                    Map<String, String> h = new HashMap<String, String>();
                    h.put("Cache-Control", "no-cache");
                    h.put("Access-Control-Allow-Origin", "*");
                    return new WebResourceResponse(mime(p), mime(p).startsWith("text") || p.endsWith(".json") ? "utf-8" : null, 200, "OK", h, in);
                } catch (Exception e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), null);
                }
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                Uri u = Uri.parse(url);
                if (HOST.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest req) {
                runOnUiThread(new Runnable() { public void run() {
                    boolean audio = false;
                    for (String r : req.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) audio = true;
                    if (!audio) { req.deny(); return; }
                    if (hasMic()) req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    else { pendingWeb = req; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC_WEB); }
                }});
            }
        });
        if (b != null) web.restoreState(b); else web.loadUrl(START);
    }

    static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        return "application/octet-stream";
    }

    boolean hasMic() { return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED; }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        boolean ok = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
        if (code == REQ_MIC_WEB && pendingWeb != null) {
            if (ok) pendingWeb.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else pendingWeb.deny();
            pendingWeb = null;
        } else if (code == REQ_MIC_REC) {
            js(ok ? "window.__rec&&__rec.emit('ready',{})" : "window.__rec&&__rec.emit('denied',{})");
        } else if (code == REQ_MIC_SR) {
            if (ok) startSr(pendLang, pendPartial);
            else { emit("error", "error", "not-allowed"); emit("end", null, null); }
        }
    }

    void emit(String type, String key, String val) {
        String data = "{}";
        try { JSONObject o = new JSONObject(); if (key != null) o.put(key, val); data = o.toString(); } catch (Exception e) { }
        final String js = "window.__sr&&__sr.emit('" + type + "'," + data + ")";
        runOnUiThread(new Runnable() { public void run() { web.evaluateJavascript(js, null); } });
    }

    void js(final String code) {
        runOnUiThread(new Runnable() { public void run() { web.evaluateJavascript(code, null); } });
    }

    void recStartNow() {
        recRelease();
        try {
            recFile = new File(getCacheDir(), "echo.m4a");
            rec = new MediaRecorder();
            rec.setAudioSource(MediaRecorder.AudioSource.MIC);
            rec.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
            rec.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
            rec.setAudioChannels(1);
            rec.setAudioSamplingRate(44100);
            rec.setAudioEncodingBitRate(96000);
            rec.setOutputFile(recFile.getAbsolutePath());
            rec.prepare();
            rec.start();
            recStart = System.currentTimeMillis();
            js("window.__rec&&__rec.emit('started',true)");
        } catch (Exception e) {
            recRelease();
            js("window.__rec&&__rec.emit('started',false)");
        }
    }

    void recStopNow() {
        String b64 = null;
        if (rec != null) {
            try {
                if (System.currentTimeMillis() - recStart < 400) Thread.sleep(400);
                rec.stop();
                FileInputStream in = new FileInputStream(recFile);
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[16384]; int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                in.close();
                b64 = Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) { b64 = null; }
        }
        recRelease();
        js("window.__rec&&__rec.emit('data'," + (b64 == null ? "{}" : "{b64:'" + b64 + "'}") + ")");
    }

    void recRelease() {
        if (rec != null) { try { rec.release(); } catch (Exception e) { } rec = null; }
    }

    void startSr(String lang, boolean partial) {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { emit("error", "error", "service-not-allowed"); emit("end", null, null); return; }
        if (sr != null) { sr.destroy(); sr = null; }
        sr = SpeechRecognizer.createSpeechRecognizer(this);
        sr.setRecognitionListener(new RecognitionListener() {
            boolean ended = false;
            void end() { if (!ended) { ended = true; emit("end", null, null); } }
            public void onReadyForSpeech(Bundle p) { emit("start", null, null); }
            public void onBeginningOfSpeech() { }
            public void onRmsChanged(float v) { }
            public void onBufferReceived(byte[] x) { }
            public void onEndOfSpeech() { }
            public void onError(int e) {
                String code = e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "not-allowed"
                        : e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT ? "no-speech"
                        : e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT ? "network" : "aborted";
                emit("error", "error", code); end();
            }
            public void onResults(Bundle r) {
                ArrayList<String> l = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (l != null && !l.isEmpty()) emit("final", "text", l.get(0));
                end();
            }
            public void onPartialResults(Bundle r) {
                ArrayList<String> l = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (l != null && !l.isEmpty() && l.get(0).length() > 0) emit("partial", "text", l.get(0));
            }
            public void onEvent(int t, Bundle p) { }
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, partial);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
        sr.startListening(i);
    }

    class Bridge {
        @JavascriptInterface
        public void srStart(final String lang, final boolean partial) {
            runOnUiThread(new Runnable() { public void run() {
                if (hasMic()) startSr(lang, partial);
                else { pendLang = lang; pendPartial = partial; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC_SR); }
            }});
        }
        @JavascriptInterface
        public void recPrepare() {
            runOnUiThread(new Runnable() { public void run() {
                if (hasMic()) js("window.__rec&&__rec.emit('ready',{})");
                else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC_REC);
            }});
        }
        @JavascriptInterface
        public void recStart() { runOnUiThread(new Runnable() { public void run() { recStartNow(); } }); }
        @JavascriptInterface
        public void recStop() { runOnUiThread(new Runnable() { public void run() { recStopNow(); } }); }
        @JavascriptInterface
        public void srStop() {
            runOnUiThread(new Runnable() { public void run() { if (sr != null) sr.stopListening(); } });
        }
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }

    @Override
    protected void onPause() { super.onPause(); if (sr != null) sr.cancel(); if (rec != null) recStopNow(); web.evaluateJavascript("try{stopSpeak()}catch(e){}", null); }

    @Override
    protected void onDestroy() { if (sr != null) sr.destroy(); recRelease(); web.destroy(); super.onDestroy(); }
}
