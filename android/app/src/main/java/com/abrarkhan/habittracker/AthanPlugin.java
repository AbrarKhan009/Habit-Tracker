package com.abrarkhan.habittracker;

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
