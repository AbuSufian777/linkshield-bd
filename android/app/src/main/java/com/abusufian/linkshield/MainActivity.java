package com.abusufian.linkshield;
import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.net.*;
import java.util.regex.*;
public class MainActivity extends Activity {
    private WebView web;
    private PermissionRequest pendingCameraRequest;
    private ValueCallback<Uri[]> fileCallback;
    private static final int REQ_CAMERA = 2101;
    private static final int REQ_FILE = 2102;
    private static final int REQ_CAMERA_BRIDGE = 2103;
    private static final int REQ_NOTIFICATIONS = 2104;
    private boolean bridgeCameraWaiting = false;
    private static final String LIVE = "https://abusufian777.github.io/linkshield-bd/";
    private static final String MANIFEST = LIVE + "manifest.webmanifest";
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT); s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " LinkShieldBD-Android/2.4.0");
        android.webkit.CookieManager.getInstance().setAcceptCookie(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (u.startsWith(LIVE) || u.startsWith("file:///android_asset/")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception e) {}
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadUrl("file:///android_asset/index.html");
            }
        });
        // Camera QR scan: getUserMedia in the page reaches here. Grant
        // VIDEO_CAPTURE only for our own pages, and only after the
        // Android runtime CAMERA permission is allowed by the user.
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(final PermissionRequest request) {
                String origin = request.getOrigin() == null ? "" : request.getOrigin().toString();
                boolean ours = origin.startsWith("https://abusufian777.github.io") ||
                               origin.startsWith("file://");
                boolean video = false;
                for (String r : request.getResources())
                    if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) video = true;
                if (!ours || !video) { request.deny(); return; }
                if (checkSelfPermission(Manifest.permission.CAMERA) ==
                        PackageManager.PERMISSION_GRANTED) {
                    request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                } else {
                    pendingCameraRequest = request;
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMERA);
                }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request) {
                if (pendingCameraRequest == request) pendingCameraRequest = null;
            }
            // QR image "Choose file" inside the APK WebView.
            @Override public boolean onShowFileChooser(WebView v,
                    ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
                    pick.setType("image/*");
                    pick.addCategory(Intent.CATEGORY_OPENABLE);
                    pick.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
                        "image/png", "image/jpeg", "image/webp",
                        "image/gif", "image/bmp"});
                    startActivityForResult(
                        Intent.createChooser(pick, "Choose QR photo"), REQ_FILE);
                    return true;
                } catch (Exception e) {
                    try {
                        Intent doc = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                        doc.setType("image/*");
                        doc.addCategory(Intent.CATEGORY_OPENABLE);
                        startActivityForResult(doc, REQ_FILE);
                        return true;
                    } catch (Exception e2) {
                        fileCallback = null;
                        return false;
                    }
                }
            }
        });
        web.setDownloadListener((url, ua, cd, mime, len) -> {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) {}
        });

        // Native bridge used by the QR button: if CAMERA is not granted,
        // Android's own permission sheet comes up from the bottom of the
        // screen right away. The page never has to send the user hunting
        // through Settings first. If Android says "don't ask again", the
        // page shows an in-app button that opens this app's settings page.
        web.addJavascriptInterface(new Object() {
            @android.webkit.JavascriptInterface public boolean hasCameraPermission() {
                return checkSelfPermission(Manifest.permission.CAMERA) ==
                        PackageManager.PERMISSION_GRANTED;
            }
            @android.webkit.JavascriptInterface public void requestCameraPermission() {
                runOnUiThread(() -> {
                    if (hasCameraPermission()) { notifyCameraPermission(true); return; }
                    bridgeCameraWaiting = true;
                    getSharedPreferences("linkshield", MODE_PRIVATE).edit()
                        .putBoolean("cameraAsked", true).apply();
                    requestPermissions(new String[]{Manifest.permission.CAMERA},
                                       REQ_CAMERA_BRIDGE);
                });
            }
            @android.webkit.JavascriptInterface public boolean hasNotificationPermission() {
                return android.os.Build.VERSION.SDK_INT < 33 ||
                    checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) ==
                        PackageManager.PERMISSION_GRANTED;
            }
            @android.webkit.JavascriptInterface public void requestNotificationPermission() {
                runOnUiThread(() -> askNotificationPermission(true));
            }
            @android.webkit.JavascriptInterface public void openAppSettings() {
                runOnUiThread(() -> {
                    try {
                        Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                            Uri.parse("package:" + getPackageName()));
                        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(i);
                    } catch (Exception ignored) {}
                });
            }
        }, "LinkShieldAndroid");
        setContentView(web);
        if (b == null) web.loadUrl(LIVE); else web.restoreState(b);
        UpdateChecker.schedule(this);
        UpdateChecker.checkAsync(this, null);
        askNotificationPermission(false);
        checkForUpdateInBackground();
    }
    // Background auto-update: compares live manifest version with the last seen
    // version; on a newer release it clears the WebView cache and reloads so
    // parents always get the newest LinkShield without reinstalling the APK.
    private void checkForUpdateInBackground() {
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(MANIFEST + "?t=" + System.currentTimeMillis()).openConnection();
                c.setConnectTimeout(8000); c.setReadTimeout(8000);
                BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream()));
                StringBuilder sb = new StringBuilder(); String line;
                while ((line = r.readLine()) != null) sb.append(line);
                Matcher m = Pattern.compile("\"version\"\\s*:\\s*\"([^\"]+)\"").matcher(sb.toString());
                if (!m.find()) return;
                String live = m.group(1);
                SharedPreferences p = getSharedPreferences("linkshield", MODE_PRIVATE);
                String seen = p.getString("version", "");
                p.edit().putString("version", live).apply();
                if (!seen.isEmpty() && !seen.equals(live)) {
                    runOnUiThread(() -> {
                        Toast.makeText(this, "CatLink Guard নতুন version " + live + " — update হচ্ছে", Toast.LENGTH_LONG).show();
                        web.clearCache(true); web.loadUrl(LIVE);
                    });
                }
            } catch (Exception ignored) { /* offline: bundled copy still works */ }
        }).start();
    }


    // Notification permission sheet (Android 13+), asked once on first
    // launch and again only if the user taps the in-app button.
    private void askNotificationPermission(boolean fromButton) {
        if (android.os.Build.VERSION.SDK_INT < 33 ||
                checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) ==
                    PackageManager.PERMISSION_GRANTED) {
            if (fromButton) {
                UpdateChecker.notifyEnabled(this);
                notifyNotificationPermission(true, true);
            }
            return;
        }
        SharedPreferences prefs = getSharedPreferences("linkshield", MODE_PRIVATE);
        boolean asked = prefs.getBoolean("notificationAsked", false);
        if (!fromButton && asked) return;
        if (fromButton && asked &&
                !shouldShowRequestPermissionRationale(
                    Manifest.permission.POST_NOTIFICATIONS)) {
            // Permanently blocked: Android will not show the sheet again,
            // so the button opens this app's exact settings page instead.
            notifyNotificationPermission(false, false);
            try {
                Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:" + getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (Exception ignored) {}
            return;
        }
        prefs.edit().putBoolean("notificationAsked", true).apply();
        requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},
                           REQ_NOTIFICATIONS);
    }
    private void notifyNotificationPermission(boolean granted, boolean canAskAgain) {
        if (web != null) web.evaluateJavascript(
            "window.__linkshieldNotificationPermission && " +
            "window.__linkshieldNotificationPermission(" + granted + "," + canAskAgain + ");",
            null);
    }
    private void notifyCameraPermission(boolean granted) {
        boolean asked = getSharedPreferences("linkshield", MODE_PRIVATE)
            .getBoolean("cameraAsked", false);
        boolean canAskAgain = granted || !asked ||
            shouldShowRequestPermissionRationale(Manifest.permission.CAMERA);
        if (web != null) web.evaluateJavascript(
            "window.__linkshieldCameraPermission && " +
            "window.__linkshieldCameraPermission(" + granted + "," + canAskAgain + ");",
            null);
    }
    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        super.onRequestPermissionsResult(code, perms, results);
        if (code == REQ_CAMERA && pendingCameraRequest != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED)
                pendingCameraRequest.grant(
                    new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else pendingCameraRequest.deny();
            pendingCameraRequest = null;
        }
        if (code == REQ_NOTIFICATIONS) {
            boolean granted = results.length > 0 &&
                results[0] == PackageManager.PERMISSION_GRANTED;
            if (granted) {
                UpdateChecker.notifyEnabled(this);
                UpdateChecker.checkAsync(this, null);
            }
            notifyNotificationPermission(granted,
                granted || shouldShowRequestPermissionRationale(
                    Manifest.permission.POST_NOTIFICATIONS));
        }
        if (code == REQ_CAMERA_BRIDGE && bridgeCameraWaiting) {
            bridgeCameraWaiting = false;
            notifyCameraPermission(results.length > 0 &&
                results[0] == PackageManager.PERMISSION_GRANTED);
        }
    }
    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code == REQ_FILE && fileCallback != null) {
            fileCallback.onReceiveValue(
                WebChromeClient.FileChooserParams.parseResult(result, data));
            fileCallback = null;
        }
    }
    @Override protected void onResume() {
        super.onResume();
        UpdateChecker.schedule(this);
        UpdateChecker.checkAsync(this, null);
        checkForUpdateInBackground();
    }
    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
}
