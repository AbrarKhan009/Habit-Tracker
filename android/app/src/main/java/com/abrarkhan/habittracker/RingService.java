package com.abrarkhan.habittracker;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.Vibrator;
import androidx.core.app.NotificationCompat;

/** Rings a user's own alarm until Stop or Snooze is tapped (five minutes at most). Uses the alarm volume. */
public class RingService extends Service {

    private static final String STOP = "stop", SNOOZE = "snooze";
    private static final int ID = 7101, SNOOZE_REQUEST = 49999;
    private final Handler timer = new Handler(Looper.getMainLooper());
    private MediaPlayer player;
    private Intent last;

    static void stop(Context c) {
        c.stopService(new Intent(c, RingService.class));
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? STOP : intent.getAction();
        if (STOP.equals(action)) {
            finish(false);
            return START_NOT_STICKY;
        }
        if (SNOOZE.equals(action)) {
            snooze();
            finish(false);
            return START_NOT_STICKY;
        }
        last = intent;
        release();
        startForeground(ID, note(true));
        String tune = intent.getStringExtra("tune");
        if (tune == null) tune = "alarm";
        if (!"notify".equals(tune)) {
            Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
            if (v != null) v.vibrate(new long[] { 0, 600, 600 }, 0);
        }
        if (!"vib".equals(tune)) play(tune, intent.getStringExtra("uri"), intent.getStringExtra("sound"));
        timer.postDelayed(() -> finish(true), 5 * 60_000L);
        return START_NOT_STICKY;
    }

    private void play(String tune, String uri, String athan) {
        try {
            player = new MediaPlayer();
            player.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            player.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
            if ("athan".equals(tune)) {
                try (AssetFileDescriptor f = getAssets().openFd("public/audio/" + athan + ".mp3")) {
                    player.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
                }
            } else {
                Uri u = "uri".equals(tune) && uri != null && !uri.isEmpty() ? Uri.parse(uri) : RingtoneManager.getDefaultUri(
                    "ring".equals(tune) ? RingtoneManager.TYPE_RINGTONE : "notify".equals(tune) ? RingtoneManager.TYPE_NOTIFICATION : RingtoneManager.TYPE_ALARM);
                player.setDataSource(this, u);
                player.setLooping(!"notify".equals(tune));
            }
            player.prepare();
            player.start();
        } catch (Exception e) {
            // a removed tone: the vibration and the notification still tell the user
            android.util.Log.e("Ring", "cannot play", e);
        }
    }

    private void snooze() {
        if (last == null) return;
        long at = System.currentTimeMillis() + 10 * 60_000L;
        Intent i = new Intent(this, AthanAlarms.class).setAction(AthanAlarms.FIRE).putExtras(last).putExtra("at", at);
        i.setAction(AthanAlarms.FIRE);
        PendingIntent p = PendingIntent.getBroadcast(this, SNOOZE_REQUEST, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
        if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        else am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
    }

    private Notification note(boolean ringing) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel("alarm", "Alarms", NotificationManager.IMPORTANCE_HIGH);
            ch.setSound(null, null);
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);
        }
        int flags = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
        Intent open = new Intent(this, MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra("alm", last.getStringExtra("view"));
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, "alarm")
            .setSmallIcon(R.drawable.ic_stat_notify)
            .setContentTitle(last.getStringExtra("title"))
            .setContentText(last.getStringExtra("body"))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setAutoCancel(!ringing)
            .setContentIntent(PendingIntent.getActivity(this, 2, open, flags));
        if (ringing) {
            PendingIntent stop = PendingIntent.getService(this, 3, new Intent(this, RingService.class).setAction(STOP), flags);
            PendingIntent later = PendingIntent.getService(this, 4, new Intent(this, RingService.class).setAction(SNOOZE), flags);
            String stopText = last.getStringExtra("stop"), laterText = last.getStringExtra("later");
            b.addAction(0, stopText == null ? "Stop" : stopText, stop)
                .addAction(0, laterText == null ? "Snooze 10 min" : laterText, later)
                .setDeleteIntent(stop);
        }
        return b.build();
    }

    /** Stops ringing; an alarm nobody answered leaves a quiet notification behind. */
    private void finish(boolean missed) {
        release();
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE);
        else stopForeground(true);
        if (missed && last != null) {
            try {
                ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(ID + 1, note(false));
            } catch (SecurityException e) {
                android.util.Log.w("Ring", "notifications are off", e);
            }
        }
        stopSelf();
    }

    private void release() {
        timer.removeCallbacksAndMessages(null);
        Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
        if (v != null) v.cancel();
        if (player != null) {
            player.release();
            player = null;
        }
    }

    @Override
    public void onDestroy() {
        release();
        super.onDestroy();
    }
}
