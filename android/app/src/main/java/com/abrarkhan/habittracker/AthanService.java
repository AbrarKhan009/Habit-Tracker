package com.abrarkhan.habittracker;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;

/** Plays the full athan with a notification that has a Stop button. */
public class AthanService extends Service {

    private static final String STOP = "stop";
    private static final int ID = 7001;
    private MediaPlayer player;
    private String title = "", body = "";
    private final AudioManager.OnAudioFocusChangeListener focus = change -> { };

    static void stop(Context c) {
        c.stopService(new Intent(c, AthanService.class));
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null || STOP.equals(intent.getAction())) {
            finish();
            return START_NOT_STICKY;
        }
        title = intent.getStringExtra("title");
        body = intent.getStringExtra("body");
        startForeground(ID, note(true));
        release();
        AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
        // a phone on silent or vibrate only gets the notification
        if (am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL) {
            finish();
            return START_NOT_STICKY;
        }
        try (AssetFileDescriptor f = getAssets().openFd("public/audio/" + intent.getStringExtra("sound") + ".mp3")) {
            am.requestAudioFocus(focus, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
            player = new MediaPlayer();
            player.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
            player.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
            player.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength());
            player.setOnCompletionListener(p -> finish());
            player.prepare();
            player.start();
        } catch (Exception e) {
            android.util.Log.e("Athan", "cannot play", e);
            finish();
        }
        return START_NOT_STICKY;
    }

    private Notification note(boolean playing) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel("athan", "Athan", NotificationManager.IMPORTANCE_HIGH);
            ch.setSound(null, null);
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);
        }
        int immutable = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, "athan")
            .setSmallIcon(R.drawable.ic_stat_notify)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(!playing)
            .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), immutable));
        if (playing) {
            PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, AthanService.class).setAction(STOP), immutable);
            b.addAction(0, "Stop athan", stop).setDeleteIntent(stop);
        }
        return b.build();
    }

    /** Stops the sound and leaves a normal notification behind. */
    private void finish() {
        release();
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE);
        else stopForeground(true);
        if (title != null && !title.isEmpty()) {
            try {
                ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(ID + 1, note(false));
            } catch (SecurityException e) {
                android.util.Log.w("Athan", "notifications are off", e);
            }
        }
        stopSelf();
    }

    private void release() {
        ((AudioManager) getSystemService(AUDIO_SERVICE)).abandonAudioFocus(focus);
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
