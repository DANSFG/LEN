package io.github.dansfg.hocanhvan;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.view.View;
import android.view.WindowInsets;
import android.window.OnBackInvokedDispatcher;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.util.Locale;
import java.util.Set;

/**
 * Nghé Moo: mở trang web của app (lưu sẵn trong APK, chạy không cần mạng) trong khung web,
 * và cho trang dùng giọng đọc tiếng Anh của máy qua window.NativeTTS (xem js/core.js).
 */
public class MainActivity extends Activity implements TextToSpeech.OnInitListener {
    private static final String HOME = "file:///android_asset/www/index.html";
    private static final int YELLOW = Color.rgb(0xff, 0xcb, 0x3d);

    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ready = false, broken = false;
    private String[] pending; // câu bé bấm nghe trước khi giọng đọc sẵn sàng

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        setVolumeControlStream(AudioManager.STREAM_MUSIC); // phím âm lượng chỉnh đúng tiếng của app
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(YELLOW);
        web = new WebView(this);
        web.setBackgroundColor(YELLOW);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);

        // Android 15 cho app vẽ tràn dưới thanh trạng thái: chừa chỗ để nút trên cùng không bị che.
        if (Build.VERSION.SDK_INT >= 30) {
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                Insets b = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            });
        }

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);              // lưu sao, tiến độ học (localStorage)
        s.setMediaPlaybackRequiresUserGesture(false); // tiếng "ting" khi trả lời đúng
        s.setTextZoom(100);                        // giữ bố cục khi máy đặt chữ to
        web.addJavascriptInterface(new Bridge(), "NativeTTS");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if ("file".equals(u.getScheme())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true; // liên kết ra ngoài thì mở bằng trình duyệt
            }
        });
        if (saved != null) web.restoreState(saved); else web.loadUrl(HOME);

        tts = new TextToSpeech(this, this);

        // Android 13 trở lên (bắt buộc từ Android 16): nhận nút Quay lại qua OnBackInvokedCallback.
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
    }

    @Override
    public void onInit(int status) {
        if (status != TextToSpeech.SUCCESS) { missing(); return; }
        int r = tts.setLanguage(Locale.US);
        if (r < 0) r = tts.setLanguage(Locale.UK);
        if (r < 0) r = tts.setLanguage(Locale.ENGLISH);
        if (r < 0) { missing(); return; }
        pickVoice();
        tts.setPitch(1f); // cao độ tự nhiên, nghe rõ âm nhất
        tts.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { ended(id); }
            @Override public void onError(String id) { ended(id); }
            @Override public void onStop(String id, boolean interrupted) { }
        });
        ready = true;
        tellState();
        String[] p = pending; pending = null;
        if (p != null) speakNow(p[0], Float.parseFloat(p[1]), p[2]);
    }

    /** Máy không có giọng tiếng Anh: báo cho trang web hiện chữ thay tiếng và nhắc ba mẹ cài giọng đọc. */
    private void missing() {
        broken = true;
        String[] p = pending; pending = null;
        tellState();
        if (p != null) ended(p[2]);
    }

    private void tellState() {
        web.post(() -> web.evaluateJavascript("window.__ttsState&&window.__ttsState()", null));
    }

    /** Chọn giọng tiếng Anh tốt nhất đã cài trong máy (không cần mạng), ưu tiên giọng Mỹ. */
    private void pickVoice() {
        try {
            Set<Voice> all = tts.getVoices();
            if (all == null) return;
            Voice best = null; int bestScore = -1;
            for (Voice v : all) {
                if (!"en".equals(v.getLocale().getLanguage())) continue;
                Set<String> f = v.getFeatures();
                if (v.isNetworkConnectionRequired() || (f != null && f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))) continue;
                int score = v.getQuality() + ("US".equals(v.getLocale().getCountry()) ? 1000 : 0);
                if (score > bestScore) { best = v; bestScore = score; }
            }
            if (best != null) tts.setVoice(best);
        } catch (Exception ignored) { }
    }

    private void speakNow(String text, float rate, String id) {
        tts.setSpeechRate(rate);
        Bundle b = new Bundle();
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, b, id);
    }

    private void ended(String id) {
        String js = "window.__ttsEnd&&window.__ttsEnd(" + org.json.JSONObject.quote(id) + ")";
        web.post(() -> web.evaluateJavascript(js, null));
    }

    /** Trang web gọi: NativeTTS.speak(câu, tốc độ, mã) và NativeTTS.stop(). */
    private class Bridge {
        @JavascriptInterface
        public void speak(String text, double rate, String id) {
            if (broken) { // máy không có giọng tiếng Anh: báo đọc xong sau một lúc để trò chơi chạy tiếp
                web.postDelayed(() -> ended(id), 500 + (long) (text.length() * 60 / Math.max(rate, 0.3)));
                return;
            }
            if (!ready) { pending = new String[]{text, String.valueOf((float) rate), id}; return; }
            speakNow(text, (float) rate, id);
        }

        /** 0: đang nạp, 1: đọc được, 2: máy chưa có giọng tiếng Anh. */
        @JavascriptInterface
        public int status() {
            return broken ? 2 : ready ? 1 : 0;
        }

        /** Mở cài đặt giọng đọc của máy (nút này chỉ có trong Góc ba mẹ). */
        @JavascriptInterface
        public void settings() {
            runOnUiThread(() -> {
                try { startActivity(new Intent("com.android.settings.TTS_SETTINGS")); }
                catch (Exception e) {
                    try { startActivity(new Intent(android.provider.Settings.ACTION_SETTINGS)); } catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface
        public void stop() {
            pending = null;
            if (ready) tts.stop();
        }
    }

    /** Nút/cử chỉ Quay lại: lùi về màn hình trước trong app, hết lịch sử thì đóng app. */
    private void goBack() {
        if (web.canGoBack()) web.goBack(); else finish();
    }

    @Override
    public void onBackPressed() { // Android 12 trở xuống
        goBack();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (ready) tts.stop();
        web.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        if (broken) { // ba mẹ vừa cài giọng đọc xong: thử lại
            broken = false;
            if (tts != null) tts.shutdown();
            tts = new TextToSpeech(this, this);
        }
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        web.destroy();
        super.onDestroy();
    }
}
