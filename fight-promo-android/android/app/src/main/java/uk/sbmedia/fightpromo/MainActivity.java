package uk.sbmedia.fightpromo;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Shows the studio, which is bundled in the app, and saves what it makes to the phone. */
public class MainActivity extends Activity {
    static final String HOST = "studio.sbmedia.invalid", HOME = "https://" + HOST + "/index.html";
    WebView web;
    ValueCallback<Uri[]> picking;

    static final Map<String, String> TYPES = new HashMap<>();
    static {
        String[] t = {"html", "text/html", "css", "text/css", "js", "text/javascript", "mjs", "text/javascript", "wasm", "application/wasm", "png", "image/png", "webp", "image/webp", "ttf", "font/ttf", "woff2", "font/woff2"};
        for (int i = 0; i < t.length; i += 2) TYPES.put(t[i], t[i + 1]);
    }

    static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
    }

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); // a video save stops if the phone sleeps
        web = new WebView(this);
        web.setBackgroundColor(0xFF120C0D);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Saver(), "PhoneApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!"https".equals(u.getScheme())) return "blob".equals(u.getScheme()) || "data".equals(u.getScheme()) ? null : missing();
                if (!HOST.equals(u.getHost()) || u.getPath() == null) return missing();
                String path = u.getPath().substring(1), ext = path.substring(path.lastIndexOf('.') + 1), type = TYPES.get(ext);
                try {
                    boolean text = type != null && type.startsWith("text/");
                    WebResourceResponse out = new WebResourceResponse(type == null ? "application/octet-stream" : type, text ? "utf-8" : null, getAssets().open("www/" + path));
                    Map<String, String> h = new HashMap<>();
                    h.put("Cache-Control", "no-cache");
                    out.setResponseHeaders(h);
                    return out;
                } catch (IOException e) { return missing(); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picking != null) picking.onReceiveValue(null);
                picking = cb;
                boolean audio = false;
                for (String a : p.getAcceptTypes()) if (a.contains("audio")) audio = true;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(audio ? "audio/*" : "image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(Intent.createChooser(i, audio ? "Choose a track" : "Choose a picture"), 1); }
                catch (Exception e) { picking = null; return false; }
                return true;
            }
        });
        web.loadUrl(HOME);
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        if (code != 1 || picking == null) return;
        Uri[] got = null;
        if (result == RESULT_OK && data != null) {
            if (data.getClipData() != null) {
                got = new Uri[data.getClipData().getItemCount()];
                for (int i = 0; i < got.length; i++) got[i] = data.getClipData().getItemAt(i).getUri();
            } else if (data.getData() != null) got = new Uri[]{data.getData()};
        }
        picking.onReceiveValue(got);
        picking = null;
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("!!(window.appBack&&appBack())", used -> { if (!"true".equals(used)) moveTaskToBack(true); });
    }

    @Override protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }

    /** The page hands over a finished file in pieces; it lands in the gallery or Downloads. */
    class Saver {
        class Job { Uri uri; OutputStream out; String type, where; }
        final Map<String, Job> jobs = new ConcurrentHashMap<>();

        @JavascriptInterface public String begin(String name, String type) {
            try {
                Job j = new Job();
                j.type = type.split(";")[0];
                boolean img = j.type.startsWith("image/"), vid = j.type.startsWith("video/");
                Uri base = img ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : vid ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                String dir = img ? Environment.DIRECTORY_PICTURES : vid ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_DOWNLOADS;
                j.where = img || vid ? "your gallery" : "Downloads";
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, name.replaceAll("[^A-Za-z0-9._-]", "-"));
                v.put(MediaStore.MediaColumns.MIME_TYPE, j.type);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, dir + "/Fight Promo Studio");
                v.put(MediaStore.MediaColumns.IS_PENDING, 1);
                ContentResolver c = getContentResolver();
                j.uri = c.insert(base, v);
                j.out = c.openOutputStream(j.uri);
                String id = java.util.UUID.randomUUID().toString();
                jobs.put(id, j);
                return id;
            } catch (Exception e) { return ""; }
        }

        @JavascriptInterface public boolean write(String id, String b64) {
            Job j = jobs.get(id);
            if (j == null) return false;
            try { j.out.write(Base64.decode(b64, Base64.DEFAULT)); return true; }
            catch (Exception e) { drop(id, j); return false; }
        }

        @JavascriptInterface public boolean finish(String id) {
            Job j = jobs.get(id);
            if (j == null) return false;
            try {
                j.out.close();
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.IS_PENDING, 0);
                getContentResolver().update(j.uri, v, null, null);
                jobs.remove(id);
            } catch (Exception e) { drop(id, j); return false; }
            runOnUiThread(() -> {
                Toast.makeText(MainActivity.this, "Saved to " + j.where, Toast.LENGTH_LONG).show();
                Intent i = new Intent(Intent.ACTION_SEND).setType(j.type).putExtra(Intent.EXTRA_STREAM, j.uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(android.content.ClipData.newRawUri("", j.uri));
                try { startActivity(Intent.createChooser(i, "Saved. Share it now?")); } catch (Exception ignored) { }
            });
            return true;
        }

        void drop(String id, Job j) {
            jobs.remove(id);
            try { j.out.close(); } catch (Exception ignored) { }
            try { getContentResolver().delete(j.uri, null, null); } catch (Exception ignored) { }
        }
    }
}
