package com.abrarkhan.habittracker;

import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.Handler;
import android.os.Looper;
import android.os.Vibrator;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.annotation.ActivityCallback;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.hardware.GeomagneticField;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Prayer-time athan alarms, the vibrate-only channel and the compass declination. */
@CapacitorPlugin(name = "Athan")
public class AthanPlugin extends Plugin {

    @Override
    public void load() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
            NotificationChannel vib = new NotificationChannel("vib", "Vibrate-only prayer alerts", NotificationManager.IMPORTANCE_HIGH);
            vib.setSound(null, null);
            vib.enableVibration(true);
            vib.setVibrationPattern(new long[] { 0, 400, 200, 400 });
            nm.createNotificationChannel(vib);
        }
    }

    /** Replaces every scheduled athan with the given list. */
    @PluginMethod
    public void schedule(PluginCall call) {
        JSArray items = call.getArray("items", new JSArray());
        AthanAlarms.replace(getContext(), items.toString());
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        AthanService.stop(getContext());
        call.resolve();
    }

    /** Opens the phone's own list of tones. */
    @PluginMethod
    public void pickTone(PluginCall call) {
        Intent i = new Intent(RingtoneManager.ACTION_RINGTONE_PICKER)
            .putExtra(RingtoneManager.EXTRA_RINGTONE_TYPE, RingtoneManager.TYPE_ALL)
            .putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_SILENT, false);
        String now = call.getString("uri", "");
        if (now != null && !now.isEmpty()) i.putExtra(RingtoneManager.EXTRA_RINGTONE_EXISTING_URI, Uri.parse(now));
        startActivityForResult(call, i, "toneResult");
    }

    @ActivityCallback
    private void toneResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSObject r = new JSObject();
        Intent d = result.getData();
        Uri u = d == null ? null : (Uri) d.getParcelableExtra(RingtoneManager.EXTRA_RINGTONE_PICKED_URI);
        if (u != null) {
            r.put("uri", u.toString());
            Ringtone t = RingtoneManager.getRingtone(getContext(), u);
            r.put("name", t == null ? "" : t.getTitle(getContext()));
        }
        call.resolve(r);
    }

    private MediaPlayer sample;
    private final Handler sampleTimer = new Handler(Looper.getMainLooper());

    /** Plays a tune once so the user can hear it before choosing: at the alarm volume, 15 seconds at most. */
    @PluginMethod
    public void preview(PluginCall call) {
        stopSample();
        String tune = call.getString("tune", "alarm");
        Vibrator v = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
        if (v != null && !"notify".equals(tune)) v.vibrate(new long[] { 0, 600, 600, 600 }, -1);
        if (!"vib".equals(tune)) {
            try {
                sample = new MediaPlayer();
                sample.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
                if ("athan".equals(tune)) {
                    try (AssetFileDescriptor f = getContext().getAssets().openFd("public/audio/" + call.getString("sound") + ".mp3")) {
                        sample.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
                    }
                } else {
                    String uri = call.getString("uri", "");
                    Uri u = "uri".equals(tune) && uri != null && !uri.isEmpty() ? Uri.parse(uri) : RingtoneManager.getDefaultUri(
                        "ring".equals(tune) ? RingtoneManager.TYPE_RINGTONE : "notify".equals(tune) ? RingtoneManager.TYPE_NOTIFICATION : RingtoneManager.TYPE_ALARM);
                    sample.setDataSource(getContext(), u);
                }
                sample.prepare();
                sample.start();
            } catch (Exception e) {
                stopSample();
                call.reject("cannot play this tone");
                return;
            }
        }
        sampleTimer.postDelayed(this::stopSample, 15_000);
        call.resolve();
    }

    @PluginMethod
    public void previewStop(PluginCall call) {
        stopSample();
        call.resolve();
    }

    private void stopSample() {
        sampleTimer.removeCallbacksAndMessages(null);
        Vibrator v = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
        if (v != null) v.cancel();
        if (sample != null) {
            sample.release();
            sample = null;
        }
    }

    @Override
    protected void handleOnPause() {
        super.handleOnPause();
        stopSample();
    }

    /** Which alarm's notification was tapped to open the app, once. */
    @PluginMethod
    public void opened(PluginCall call) {
        Intent i = getActivity().getIntent();
        String view = i == null ? null : i.getStringExtra("alm");
        JSObject r = new JSObject();
        if (view != null) {
            i.removeExtra("alm");
            RingService.stop(getContext());
            r.put("view", view);
        }
        call.resolve(r);
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        if (intent.hasExtra("alm")) getActivity().setIntent(intent);
    }

    @PluginMethod
    public void declination(PluginCall call) {
        Double lat = call.getDouble("lat");
        Double lng = call.getDouble("lng");
        if (lat == null || lng == null) {
            call.reject("lat and lng are needed");
            return;
        }
        GeomagneticField f = new GeomagneticField(lat.floatValue(), lng.floatValue(), 0f, System.currentTimeMillis());
        JSObject r = new JSObject();
        r.put("deg", f.getDeclination());
        call.resolve(r);
    }
}
