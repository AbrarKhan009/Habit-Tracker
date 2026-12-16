package com.abrarkhan.habittracker;

import android.content.Intent;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lets the Quran screen drive the background recitation player. */
@CapacitorPlugin(name = "Quran")
public class QuranPlugin extends Plugin {

    @Override
    public void load() {
        QuranService.listener = error -> {
            JSObject o = now();
            o.put("error", error);
            notifyListeners("state", o);
        };
    }

    private static JSObject now() {
        JSObject o = new JSObject();
        o.put("index", QuranService.index);
        o.put("playing", QuranService.playing);
        return o;
    }

    private Intent intent(String action) {
        return new Intent(getContext(), QuranService.class).setAction(action);
    }

    @PluginMethod
    public void play(PluginCall call) {
        JSArray items = call.getArray("items", new JSArray());
        Intent i = intent(QuranService.PLAY)
            .putExtra("items", items.toString())
            .putExtra("surah", call.getString("surah", "Quran"))
            .putExtra("reciter", call.getString("reciter", ""))
            .putExtra("speed", call.getFloat("speed", 1f));
        try {
            ContextCompat.startForegroundService(getContext(), i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not start the player", e);
        }
    }

    /** pause, resume, stop or speed; ignored when nothing is playing. */
    @PluginMethod
    public void control(PluginCall call) {
        String action = call.getString("action", "");
        if (QuranService.index >= 0) {
            try {
                getContext().startService(intent(action).putExtra("speed", call.getFloat("speed", 1f)));
            } catch (Exception e) {
                call.reject("Could not reach the player", e);
                return;
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void state(PluginCall call) {
        call.resolve(now());
    }
}
