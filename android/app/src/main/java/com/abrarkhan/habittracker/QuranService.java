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
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.content.ContextCompat;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Plays a surah verse by verse with the screen off or another app open, with
 * play/pause, previous, next and stop on the lock screen and in the notification.
 */
public class QuranService extends Service {

    static final String PLAY = "play", PAUSE = "pause", RESUME = "resume", TOGGLE = "toggle",
        NEXT = "next", PREV = "prev", STOP = "stop", SPEED = "speed";
    private static final int ID = 7100;
    private static final String CHANNEL = "quran";

    /* read by the plugin, also when the app comes back to the screen */
    static int index = -1;
    static boolean playing = false;
    static Listener listener;

    interface Listener {
        void changed(boolean error);
    }

    private JSONArray items = new JSONArray();
    private String surah = "", reciter = "";
    private float speed = 1f;
    private MediaPlayer player, ahead;
    private boolean ready, aheadReady, wantPlay, resumeOnFocus;
    private MediaSession session;
    private AudioManager audio;
    private AudioFocusRequest focusRequest;
    private PowerManager.WakeLock wake;
    private WifiManager.WifiLock wifi;

    private final AudioManager.OnAudioFocusChangeListener focus = change -> {
        if (change == AudioManager.AUDIOFOCUS_GAIN) {
            if (resumeOnFocus) resume();
        } else {
            boolean was = wantPlay;
            pause();
            // a call or a short alert: carry on afterwards
            resumeOnFocus = was && change != AudioManager.AUDIOFOCUS_LOSS;
        }
    };

    private final BroadcastReceiver noisy = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            pause(); // headphones unplugged
        }
    };

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "habit:quran");
        wake.setReferenceCounted(false);
        wifi = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE))
            .createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "habit:quran");
        wifi.setReferenceCounted(false);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Quran recitation", NotificationManager.IMPORTANCE_LOW);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);
        }
        session = new MediaSession(this, "quran");
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { resume(); }
            @Override public void onPause() { pause(); }
            @Override public void onSkipToNext() { skip(1); }
            @Override public void onSkipToPrevious() { skip(-1); }
            @Override public void onStop() { finish(); }
            @Override public void onCustomAction(String action, android.os.Bundle extras) {
                if (STOP.equals(action)) finish();
            }
        });
        session.setActive(true);
        ContextCompat.registerReceiver(this, noisy, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY),
            ContextCompat.RECEIVER_NOT_EXPORTED);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? STOP : intent.getAction();
        if (PLAY.equals(action)) {
            try {
                items = new JSONArray(intent.getStringExtra("items"));
            } catch (Exception e) {
                items = new JSONArray();
            }
            surah = intent.getStringExtra("surah");
            reciter = intent.getStringExtra("reciter");
            speed = intent.getFloatExtra("speed", 1f);
            releaseAhead(); // buffered for the previous list
            index = 0;
            wantPlay = true;
            // must be in the foreground straight away
            show();
            if (items.length() == 0 || !requestFocus()) finish();
            else load();
        } else if (index < 0) {
            stopSelf(); // nothing is playing
        } else if (PAUSE.equals(action)) {
            pause();
        } else if (RESUME.equals(action)) {
            resume();
        } else if (TOGGLE.equals(action)) {
            if (wantPlay) pause();
            else resume();
        } else if (NEXT.equals(action)) {
            skip(1);
        } else if (PREV.equals(action)) {
            skip(-1);
        } else if (SPEED.equals(action)) {
            speed = intent.getFloatExtra("speed", 1f);
            if (ready && wantPlay) applySpeed();
        } else {
            finish();
        }
        return START_NOT_STICKY;
    }

    private JSONObject item(int i) {
        JSONObject o = items.optJSONObject(i);
        return o == null ? new JSONObject() : o;
    }

    private MediaPlayer newPlayer(int i) throws Exception {
        MediaPlayer p = new MediaPlayer();
        p.setAudioAttributes(new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        p.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
        String url = item(i).getString("url"), saved = Recitations.local(this, url);
        p.setDataSource(saved != null ? saved : url);
        return p;
    }

    private void load() {
        releasePlayer();
        hold(true);
        // the next verse may already be buffered
        if (ahead != null && aheadReady) {
            player = ahead;
            ahead = null;
            attach(player);
            ready = true;
            if (wantPlay) start();
        } else {
            releaseAhead();
            try {
                player = newPlayer(index);
                attach(player);
                player.setOnPreparedListener(p -> {
                    ready = true;
                    if (wantPlay) start();
                });
                player.prepareAsync();
            } catch (Exception e) {
                failed();
                return;
            }
        }
        update(false);
    }

    private void attach(MediaPlayer p) {
        p.setOnCompletionListener(x -> {
            if (index + 1 < items.length()) {
                index++;
                load();
            } else {
                finish();
            }
        });
        p.setOnErrorListener((x, what, extra) -> {
            failed();
            return true;
        });
    }

    private void buffer() {
        if (ahead != null || index + 1 >= items.length()) return;
        try {
            ahead = newPlayer(index + 1);
            aheadReady = false;
            ahead.setOnPreparedListener(p -> aheadReady = true);
            ahead.setOnErrorListener((p, what, extra) -> {
                releaseAhead();
                return true;
            });
            ahead.prepareAsync();
        } catch (Exception e) {
            releaseAhead();
        }
    }

    private void applySpeed() {
        try {
            player.setPlaybackParams(new PlaybackParams().setSpeed(speed));
        } catch (Exception e) {
            android.util.Log.w("Quran", "speed not supported", e);
        }
    }

    private void start() {
        applySpeed();
        player.start();
        update(false);
        buffer();
    }

    private void pause() {
        resumeOnFocus = false;
        if (index < 0) return;
        wantPlay = false;
        if (ready && player.isPlaying()) player.pause();
        hold(false);
        update(false);
    }

    private void resume() {
        if (index < 0 || !requestFocus()) return;
        resumeOnFocus = false;
        wantPlay = true;
        hold(true);
        if (player == null) load(); // after an error
        else if (ready) start();
        else update(false);
    }

    private void skip(int by) {
        if (index < 0) return;
        int next = Math.max(0, Math.min(items.length() - 1, index + by));
        if (next != index + 1) releaseAhead();
        index = next;
        wantPlay = true;
        if (requestFocus()) load();
    }

    /** Usually no internet: stay paused so play can retry. */
    private void failed() {
        releasePlayer();
        releaseAhead();
        wantPlay = false;
        hold(false);
        update(true);
    }

    private void hold(boolean on) {
        if (on) {
            wake.acquire(60 * 60 * 1000L);
            wifi.acquire();
        } else {
            if (wake.isHeld()) wake.release();
            if (wifi.isHeld()) wifi.release();
        }
    }

    private boolean requestFocus() {
        int r;
        if (Build.VERSION.SDK_INT >= 26) {
            if (focusRequest == null) {
                focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                    .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                    .setWillPauseWhenDucked(true)
                    .setOnAudioFocusChangeListener(focus).build();
            }
            r = audio.requestAudioFocus(focusRequest);
        } else {
            r = audio.requestAudioFocus(focus, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
        }
        return r == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
    }

    private String title() {
        int a = item(index).optInt("a");
        return surah + (a > 0 ? " · Verse " + a : " · Bismillah");
    }

    private PendingIntent action(String a, int code) {
        return PendingIntent.getService(this, code, new Intent(this, QuranService.class).setAction(a),
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private Notification.Action button(int icon, String label, String a, int code) {
        return new Notification.Action.Builder(Icon.createWithResource(this, icon), label, action(a, code)).build();
    }

    /** Publishes the lock screen player and the notification. */
    private void show() {
        session.setMetadata(new MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE, title())
            .putString(MediaMetadata.METADATA_KEY_ARTIST, reciter).build());
        session.setPlaybackState(new PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE
                | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_STOP)
            .addCustomAction(STOP, "Stop", android.R.drawable.ic_menu_close_clear_cancel)
            .setState(wantPlay ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED,
                PlaybackState.PLAYBACK_POSITION_UNKNOWN, wantPlay ? speed : 0f)
            .build());
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_stat_notify)
            .setContentTitle(title())
            .setContentText(reciter)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOnlyAlertOnce(true)
            .setOngoing(wantPlay)
            .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT))
            .setDeleteIntent(action(STOP, 5))
            .addAction(button(android.R.drawable.ic_media_previous, "Previous verse", PREV, 1))
            .addAction(button(wantPlay ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                wantPlay ? "Pause" : "Play", TOGGLE, 2))
            .addAction(button(android.R.drawable.ic_media_next, "Next verse", NEXT, 3))
            .addAction(button(android.R.drawable.ic_menu_close_clear_cancel, "Stop", STOP, 4))
            .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0, 1, 2));
        startForeground(ID, b.build());
    }

    private void update(boolean error) {
        playing = wantPlay;
        show();
        if (listener != null) listener.changed(error);
    }

    private void releasePlayer() {
        ready = false;
        if (player != null) {
            player.release();
            player = null;
        }
    }

    private void releaseAhead() {
        aheadReady = false;
        if (ahead != null) {
            ahead.release();
            ahead = null;
        }
    }

    private void finish() {
        releasePlayer();
        releaseAhead();
        hold(false);
        if (focusRequest != null && Build.VERSION.SDK_INT >= 26) audio.abandonAudioFocusRequest(focusRequest);
        else audio.abandonAudioFocus(focus);
        index = -1;
        playing = wantPlay = false;
        if (listener != null) listener.changed(false);
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        releasePlayer();
        releaseAhead();
        hold(false);
        index = -1;
        playing = false;
        unregisterReceiver(noisy);
        session.release();
        super.onDestroy();
    }
}
