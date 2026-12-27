package com.abrarkhan.habittracker;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WidgetBridgePlugin.class);
        registerPlugin(GoogleLoginPlugin.class);
        registerPlugin(AthanPlugin.class);
        registerPlugin(QuranPlugin.class);
        super.onCreate(savedInstanceState);
        // test builds 1.13.0/1.13.1 downloaded tafsir parts here; that feature was removed, so free the space
        java.io.File[] books = new java.io.File(getFilesDir(), "books").listFiles();
        if (books != null) for (java.io.File f : books) f.delete();
        // follow the phone font size, up to 130% (the layout is tested to there)
        android.webkit.WebSettings web = getBridge().getWebView().getSettings();
        web.setTextZoom(Math.min(web.getTextZoom(), 130));
        getWindow().getDecorView().getViewTreeObserver().addOnGlobalLayoutListener(this::fitBottomLater);
    }

    // The phone's navigation buttons must never cover the bottom menu. Capacitor reports their height to the page,
    // but that value can be left at zero; so measure how much of the page really lies under them and set it again.
    private final Runnable fitBottom = () -> {
        WebView web = getBridge() == null ? null : getBridge().getWebView();
        View root = getWindow().getDecorView();
        WindowInsetsCompat insets = ViewCompat.getRootWindowInsets(root);
        if (web == null || insets == null || web.getHeight() == 0) return;
        int nav = insets.getInsets(WindowInsetsCompat.Type.navigationBars()).bottom;
        int[] at = new int[2];
        web.getLocationInWindow(at);
        int under = Math.max(0, at[1] + web.getHeight() - (root.getHeight() - nav));
        int dp = (int) Math.ceil(under / getResources().getDisplayMetrics().density);
        web.evaluateJavascript("document.documentElement.style.setProperty('--safe-area-inset-bottom','" + dp + "px')", null);
    };

    // a short wait, so this runs after Capacitor's own value and after the screen has settled
    private void fitBottomLater() {
        View root = getWindow().getDecorView();
        root.removeCallbacks(fitBottom);
        root.postDelayed(fitBottom, 300);
    }

    @Override
    public void onResume() {
        super.onResume();
        fitBottomLater();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) fitBottomLater();
    }

    @Override
    public void onPause() {
        super.onPause();
        PrayerWidget.updateAll(this);
    }
}
