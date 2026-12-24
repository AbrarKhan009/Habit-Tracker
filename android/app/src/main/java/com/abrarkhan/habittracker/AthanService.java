package com.abrarkhan.habittracker;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.VolumeProvider;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.SystemClock;
import androidx.core.app.NotificationCompat;

/** Plays the full athan. The Stop button, the volume buttons and the power button all stop it. */
public class AthanService extends Service {

    private static final String STOP = "stop";
    private static final int ID = 7001;
    private MediaPlayer player;
    private MediaSession session;
    private BroadcastReceiver screen;
    private PowerManager.WakeLock screenLock;
    private long startedAt;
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
            watchButtons();
        } catch (Exception e) {
            android.util.Log.e("Athan", "cannot play", e);
            finish();
        }
        return START_NOT_STICKY;
    }

    /** Lets the phone's own buttons stop the athan. */
    private void watchButtons() {
        // volume buttons: Android sends them to the playing media session, also on the lock screen
        session = new MediaSession(this, "athan");
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPause() { finish(); }
            @Override public void onStop() { finish(); }
        });
        session.setPlaybackToRemote(new VolumeProvider(VolumeProvider.VOLUME_CONTROL_RELATIVE, 100, 50) {
            @Override public void onAdjustVolume(int direction) {
                if (direction != 0) finish(); // 0 is the button being let go
            }
        });
        session.setPlaybackState(new PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_STOP)
            .setState(PlaybackState.STATE_PLAYING, 0, 1f).build());
        session.setActive(true);

        // power button: apps only hear that the screen went on or off
        startedAt = SystemClock.elapsedRealtime();
        screen = new BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent i) {
                // the athan notification itself may light up the screen in the first moments
                if (Intent.ACTION_SCREEN_ON.equals(i.getAction()) && SystemClock.elapsedRealtime() - startedAt < 3000) return;
                finish();
            }
        };
        IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_OFF);
        f.addAction(Intent.ACTION_SCREEN_ON);
        registerReceiver(screen, f);
        // stops the screen timing out during the athan, so "screen off" means the button was pressed.
        // It does not switch on a screen that is off.
        screenLock = ((PowerManager) getSystemService(POWER_SERVICE))
            .newWakeLock(PowerManager.SCREEN_DIM_WAKE_LOCK, "azan:screen");
        screenLock.acquire(10 * 60 * 1000L);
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
        if (session != null) {
            session.release();
            session = null;
        }
        if (screen != null) {
            unregisterReceiver(screen);
            screen = null;
        }
        if (screenLock != null) {
            if (screenLock.isHeld()) screenLock.release();
            screenLock = null;
        }
    }

    @Override
    public void onDestroy() {
        release();
        super.onDestroy();
    }
}
