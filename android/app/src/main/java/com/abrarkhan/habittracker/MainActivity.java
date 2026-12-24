package com.abrarkhan.habittracker;

import android.os.Bundle;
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
    }

    @Override
    public void onPause() {
        super.onPause();
        PrayerWidget.updateAll(this);
    }
}
