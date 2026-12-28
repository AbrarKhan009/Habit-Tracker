package com.abrarkhan.habittracker;

import android.content.Intent;
import android.view.WindowManager;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/** Lets the Quran screen drive the background recitation player. */
@CapacitorPlugin(name = "Quran")
public class QuranPlugin extends Plugin {
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private volatile boolean cancelled;

    /** The verses asked for, or null if anything about the request is wrong. */
    private List<String> verses(PluginCall call) {
        JSArray a = call.getArray("files", new JSArray());
        List<String> out = new ArrayList<>();
        for (int i = 0; i < a.length() && i < 300; i++) {
            String v = a.optString(i);
            if (Recitations.fileFor(getContext(), call.getString("reciter"), v) == null) return null;
            out.add(v);
        }
        return out.isEmpty() ? null : out;
    }

    private File saved(PluginCall call, String v) {
        return Recitations.fileFor(getContext(), call.getString("reciter"), v);
    }

    @PluginMethod
    public void offline(PluginCall call) {
        List<String> list = verses(call);
        if (list == null) { call.reject("bad request"); return; }
        int have = 0;
        long bytes = 0;
        for (String v : list) {
            File f = saved(call, v);
            if (f.isFile()) { have++; bytes += f.length(); }
        }
        JSObject r = new JSObject();
        r.put("saved", have);
        r.put("bytes", bytes);
        call.resolve(r);
    }

    /** Size of what is still missing, asked before the user agrees to download. */
    @PluginMethod
    public void size(PluginCall call) {
        List<String> list = verses(call);
        if (list == null) { call.reject("bad request"); return; }
        String reciter = call.getString("reciter");
        io.execute(() -> {
            ExecutorService pool = Executors.newFixedThreadPool(8);
            try {
                List<Future<Long>> sizes = new ArrayList<>();
                for (String v : list)
                    if (!saved(call, v).isFile()) sizes.add(pool.submit(() -> Recitations.remoteSize(reciter, v)));
                long total = 0;
                for (Future<Long> f : sizes) total += f.get();
                JSObject r = new JSObject();
                r.put("bytes", total);
                call.resolve(r);
            } catch (Exception e) {
                call.reject("no size");
            } finally {
                pool.shutdownNow();
            }
        });
    }

    @PluginMethod
    public void download(PluginCall call) {
        List<String> list = verses(call);
        if (list == null) { call.reject("bad request"); return; }
        String reciter = call.getString("reciter"), key = call.getString("key", "");
        cancelled = false;
        io.execute(() -> {
            try {
                int done = 0;
                for (String v : list) {
                    if (cancelled) { call.reject("cancelled"); return; }
                    File f = saved(call, v);
                    if (!f.isFile()) Recitations.download(reciter, v, f);
                    JSObject e = new JSObject();
                    e.put("key", key);
                    e.put("done", ++done);
                    e.put("total", list.size());
                    notifyListeners("download", e);
                }
                call.resolve();
            } catch (Exception e) {
                call.reject("download failed");
            }
        });
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        cancelled = true;
        call.resolve();
    }

    @PluginMethod
    public void removeOffline(PluginCall call) {
        List<String> list = verses(call);
        if (list == null) { call.reject("bad request"); return; }
        for (String v : list) saved(call, v).delete();
        call.resolve();
    }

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

    /* keeps the screen on while the app is showing a recitation that is playing */
    @PluginMethod
    public void keepScreen(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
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
