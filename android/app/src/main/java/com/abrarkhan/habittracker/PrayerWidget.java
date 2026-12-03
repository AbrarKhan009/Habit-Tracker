package com.abrarkhan.habittracker;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/** Home-screen widget: current/next prayer with its qaza time, plus today's numbers. */
public class PrayerWidget extends AppWidgetProvider {
    static final String ACTION_TICK = "com.abrarkhan.habittracker.WIDGET_TICK";

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { updateAll(c); }

    @Override
    public void onReceive(Context c, Intent i) {
        super.onReceive(c, i);
        if (ACTION_TICK.equals(i.getAction())) updateAll(c);
    }

    public static void updateAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, PrayerWidget.class));
        if (ids == null || ids.length == 0) return;
        String l1 = "Open Habit Tracker", l2 = "to load today’s prayer times", l3 = "";
        long next = 0, now = System.currentTimeMillis();
        boolean urgent = false;
        try {
            String js = c.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE).getString("widget", null);
            if (js != null) {
                JSONObject o = new JSONObject(js);
                JSONArray w = o.getJSONArray("win");
                boolean found = false;
                for (int i = 0; i < w.length(); i++) {
                    JSONObject p = w.getJSONObject(i);
                    long s = p.getLong("s"), e = p.getLong("e");
                    if (now >= s && now < e) {
                        found = true;
                        l1 = p.getString("n") + " time now";
                        if (p.optBoolean("d")) { l2 = "Prayed ✓  ·  ends " + p.getString("eh"); }
                        else { l2 = "Becomes qaza at " + p.getString("eh"); urgent = e - now < 30 * 60000L; }
                        next = e;
                        break;
                    }
                }
                if (!found) {
                    for (int i = 0; i < w.length(); i++) {
                        JSONObject p = w.getJSONObject(i);
                        long s = p.getLong("s");
                        if (s > now) { l1 = "Next: " + p.getString("n") + " at " + p.getString("sh"); l2 = "No prayer time right now"; next = s; found = true; break; }
                    }
                }
                if (!found) { l1 = "Open Habit Tracker"; l2 = "to refresh prayer times"; }
                l3 = "Qaza " + o.optInt("q") + "   ·   Goals " + o.optString("g") + "   ·   Exercise " + o.optString("x");
            }
        } catch (Exception ignored) { }

        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.prayer_widget);
        v.setTextViewText(R.id.w_l1, l1);
        v.setTextViewText(R.id.w_l2, l2);
        v.setTextViewText(R.id.w_l3, l3);
        v.setTextColor(R.id.w_l2, urgent ? 0xFFFFB199 : 0xFFE8DDC8);
        Intent open = new Intent(c, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        m.updateAppWidget(ids, v);

        // refresh again exactly when the current window ends / next one starts, and 30 min before qaza
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        Intent tick = new Intent(c, PrayerWidget.class).setAction(ACTION_TICK);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, tick, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        if (am != null && next > now) {
            long at = next + 1000;
            if (!urgent && next - now > 30 * 60000L && l1.endsWith("time now")) at = next - 30 * 60000L + 1000;
            try {
                if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) am.setAndAllowWhileIdle(AlarmManager.RTC, at, pi);
                else am.setExactAndAllowWhileIdle(AlarmManager.RTC, at, pi);
            } catch (SecurityException se) { am.set(AlarmManager.RTC, at, pi); }
        }
    }
}
