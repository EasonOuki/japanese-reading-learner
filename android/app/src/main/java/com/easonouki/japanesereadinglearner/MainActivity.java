package com.easonouki.japanesereadinglearner;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.ValueCallback;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final String PROGRESS_PREFS = "japanese_reading_learner_progress";
    private static final String PROGRESS_KEY = "progress_json";
    private static final int REQUEST_EXPORT_PROGRESS = 1001;
    private static final int REQUEST_IMPORT_PROGRESS = 1002;
    private WebView webView;
    private String pendingExportJson = "{}";

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            window.setDecorFitsSystemWindows(true);
        }
        window.setStatusBarColor(0xFFF3F7F2);
        window.setNavigationBarColor(0xFFF8FBF7);
        window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setTextZoom(100);
        settings.setAllowFileAccess(true);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);

        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setWebViewClient(new WebViewClient());
        webView.addJavascriptInterface(new AndroidStorageBridge(this), "AndroidStorage");
        webView.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_EXPORT_PROGRESS && resultCode == RESULT_OK && data != null && data.getData() != null) {
            writeText(data.getData(), pendingExportJson);
            evaluateJavascript("window.onAndroidArchiveExported && window.onAndroidArchiveExported(true)");
            return;
        }
        if (requestCode == REQUEST_IMPORT_PROGRESS && resultCode == RESULT_OK && data != null && data.getData() != null) {
            String archive = readText(data.getData());
            if (archive == null) {
                evaluateJavascript("window.onAndroidArchiveImportFailed && window.onAndroidArchiveImportFailed()");
                return;
            }
            evaluateJavascript("window.onAndroidArchiveImported && window.onAndroidArchiveImported(" + jsString(archive) + ")");
            return;
        }
        if (requestCode == REQUEST_EXPORT_PROGRESS) {
            evaluateJavascript("window.onAndroidArchiveExported && window.onAndroidArchiveExported(false)");
        }
    }

    private void startExportProgress(String archiveJson) {
        pendingExportJson = archiveJson == null ? "{}" : archiveJson;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, "japanese-reading-learner-progress.json");
        startActivityForResult(intent, REQUEST_EXPORT_PROGRESS);
    }

    private void startImportProgress() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("*/*");
        intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[] {"application/json", "text/plain", "application/octet-stream"});
        startActivityForResult(intent, REQUEST_IMPORT_PROGRESS);
    }

    private void evaluateJavascript(String script) {
        if (webView != null) {
            webView.post(() -> webView.evaluateJavascript(script, (ValueCallback<String>) null));
        }
    }

    private void writeText(Uri uri, String text) {
        try (java.io.OutputStream output = getContentResolver().openOutputStream(uri, "wt")) {
            if (output != null) {
                output.write((text == null ? "{}" : text).getBytes(StandardCharsets.UTF_8));
            }
        } catch (IOException ignored) {
        }
    }

    private String readText(Uri uri) {
        try (InputStream input = getContentResolver().openInputStream(uri)) {
            return input == null ? null : readAll(input);
        } catch (IOException exception) {
            return null;
        }
    }

    private static String jsString(String value) {
        String source = value == null ? "" : value;
        return "\"" + source
            .replace("\\", "\\\\")
            .replace("\"", "\\\"")
            .replace("\n", "\\n")
            .replace("\r", "\\r")
            .replace("\u2028", "\\u2028")
            .replace("\u2029", "\\u2029") + "\"";
    }

    private static String readAll(InputStream input) throws IOException {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int length;
        while ((length = input.read(buffer)) != -1) {
            output.write(buffer, 0, length);
        }
        return output.toString(StandardCharsets.UTF_8.name());
    }

    public static class AndroidStorageBridge {
        private final MainActivity activity;
        private final Context context;
        private final SharedPreferences preferences;

        AndroidStorageBridge(MainActivity activity) {
            this.activity = activity;
            this.context = activity.getApplicationContext();
            this.preferences = this.context.getSharedPreferences(PROGRESS_PREFS, Context.MODE_PRIVATE);
        }

        @JavascriptInterface
        public String loadProgress() {
            return preferences.getString(PROGRESS_KEY, "{}");
        }

        @JavascriptInterface
        public void saveProgress(String progressJson) {
            preferences.edit().putString(PROGRESS_KEY, progressJson == null ? "{}" : progressJson).apply();
        }

        @JavascriptInterface
        public String loadAsset(String assetPath) {
            try (InputStream input = context.getAssets().open(assetPath)) {
                return readAll(input);
            } catch (IOException exception) {
                return "[]";
            }
        }

        @JavascriptInterface
        public void exportProgressArchive(String archiveJson) {
            activity.runOnUiThread(() -> activity.startExportProgress(archiveJson));
        }

        @JavascriptInterface
        public void importProgressArchive() {
            activity.runOnUiThread(activity::startImportProgress);
        }
    }
}
