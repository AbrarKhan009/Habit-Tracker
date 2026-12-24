package com.abrarkhan.habittracker;

import android.content.Context;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Verse recitations saved for offline listening: private storage, one fixed source. */
final class Recitations {
    static final String BASE = "https://everyayah.com/data/";
    private static final long MAX = 40L * 1024 * 1024;

    /** Only a reciter folder and a six digit verse number are accepted, never a path or an address. */
    static File fileFor(Context c, String reciter, String verse) {
        if (reciter == null || verse == null || !reciter.matches("[A-Za-z0-9_-]{1,60}") || !verse.matches("[0-9]{6}")) return null;
        return new File(new File(new File(c.getFilesDir(), "recitation"), reciter), verse + ".mp3");
    }

    /** The saved file for a recitation address, or null when it has to be streamed. */
    static String local(Context c, String url) {
        if (!url.startsWith(BASE) || !url.endsWith(".mp3")) return null;
        String[] p = url.substring(BASE.length(), url.length() - 4).split("/");
        File f = p.length == 2 ? fileFor(c, p[0], p[1]) : null;
        return f != null && f.isFile() ? f.getPath() : null;
    }

    private static HttpURLConnection open(String reciter, String verse) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(BASE + reciter + "/" + verse + ".mp3").openConnection();
        c.setConnectTimeout(20000);
        c.setReadTimeout(30000);
        c.setRequestProperty("Accept-Encoding", "identity");
        return c;
    }

    private static void check(HttpURLConnection c) throws Exception {
        if (c.getResponseCode() != 200 || !"https".equals(c.getURL().getProtocol())
                || !c.getURL().getHost().endsWith("everyayah.com")) throw new Exception("bad response");
    }

    static long remoteSize(String reciter, String verse) throws Exception {
        HttpURLConnection c = open(reciter, verse);
        try {
            c.setRequestMethod("HEAD");
            check(c);
            return Math.max(0, c.getContentLengthLong());
        } finally {
            c.disconnect();
        }
    }

    /** Writes to a .part file first, so a half download is never played. */
    static void download(String reciter, String verse, File f) throws Exception {
        File part = new File(f.getPath() + ".part");
        HttpURLConnection c = open(reciter, verse);
        try {
            f.getParentFile().mkdirs();
            check(c);
            long expected = c.getContentLengthLong(), done = 0;
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(part)) {
                byte[] buf = new byte[32768];
                for (int n; (n = in.read(buf)) > 0; ) {
                    done += n;
                    if (done > MAX) throw new Exception("too long");
                    out.write(buf, 0, n);
                }
            }
            if (done == 0 || (expected > 0 && done != expected) || !part.renameTo(f)) throw new Exception("incomplete");
        } finally {
            part.delete();
            c.disconnect();
        }
    }
}
