package com.abrarkhan.habittracker;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Keeps the athan alarm list, fires it, and restores it after a restart or app update. */
public class AthanAlarms extends BroadcastReceiver {

    static final String FIRE = "com.abrarkhan.habittracker.ATHAN";
    private static final String PREFS = "athan";

    static void replace(Context c, String json) {
        SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        each(p.getString("list", "[]"), o -> alarms(c).cancel(pending(c, o)));
        p.edit().putString("list", json).apply();
        each(json, o -> set(c, o));
    }

    private interface Item {
        void run(JSONObject o) throws JSONException;
    }

    private static void each(String json, Item f) {
        try {
            JSONArray a = new JSONArray(json);
            for (int i = 0; i < a.length(); i++) f.run(a.getJSONObject(i));
        } catch (JSONException e) {
            android.util.Log.e("Athan", "bad alarm list", e);
        }
    }

    private static AlarmManager alarms(Context c) {
        return (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    }

    private static PendingIntent pending(Context c, JSONObject o) {
        Intent i = new Intent(c, AthanAlarms.class).setAction(FIRE)
            .putExtra("sound", o.optString("sound"))
            .putExtra("title", o.optString("title"))
            .putExtra("body", o.optString("body"))
            .putExtra("at", o.optLong("at"))
            .putExtra("alarm", o.optBoolean("alarm"))
            .putExtra("tune", o.optString("tune"))
            .putExtra("uri", o.optString("uri"))
            .putExtra("view", o.optString("view"))
            .putExtra("stop", o.has("stop") ? o.optString("stop") : null)
            .putExtra("later", o.has("later") ? o.optString("later") : null);
        return PendingIntent.getBroadcast(c, o.optInt("id"), i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private static void set(Context c, JSONObject o) {
        long at = o.optLong("at");
        if (at <= System.currentTimeMillis()) return;
        AlarmManager am = alarms(c);
        if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending(c, o));
        } else {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending(c, o));
        }
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        if (!FIRE.equals(intent.getAction())) {
            each(c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("list", "[]"), o -> set(c, o));
            return;
        }
        // an alarm delivered very late (phone was off) stays quiet
        if (System.currentTimeMillis() - intent.getLongExtra("at", 0) > 10 * 60_000) return;
        // the user's own alarms ring; prayer times play the athan
        Intent s = new Intent(c, intent.getBooleanExtra("alarm", false) ? RingService.class : AthanService.class).putExtras(intent);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s);
        else c.startService(s);
    }
}
