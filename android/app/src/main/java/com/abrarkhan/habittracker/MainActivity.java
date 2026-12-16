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
