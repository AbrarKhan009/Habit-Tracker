package com.abrarkhan.habittracker;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.net.URLEncoder;
import java.util.UUID;

/**
 * Google sign-in without any SDK: opens Google's OAuth page (id_token flow) in a Chrome Custom Tab.
 * The redirect page on GitHub Pages sends the token back as habittracker://auth?id_token=...&state=...
 */
@CapacitorPlugin(name = "GoogleLogin")
public class GoogleLoginPlugin extends Plugin {
    private PluginCall pending;
    private String state;
    private long startedAt;
    private static final long LIFETIME_MS = 10 * 60 * 1000L;

    private static String enc(String s) {
        try { return URLEncoder.encode(s, "UTF-8"); } catch (Exception e) { return s; }
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        String clientId = call.getString("clientId");
        String redirect = call.getString("redirect");
        String nonce = call.getString("nonce", UUID.randomUUID().toString());
        if (clientId == null || redirect == null) { call.reject("missing_config"); return; }
        if (pending != null) { pending.reject("cancelled"); }
        state = UUID.randomUUID().toString().replace("-", "");
        String url = "https://accounts.google.com/o/oauth2/v2/auth?client_id=" + enc(clientId)
            + "&redirect_uri=" + enc(redirect)
            + "&response_type=id_token&scope=" + enc("openid email profile")
            + "&nonce=" + enc(nonce) + "&state=" + enc(state) + "&prompt=select_account";
        pending = call;
        startedAt = System.currentTimeMillis();
        call.setKeepAlive(true);
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        Bundle extras = new Bundle();
        extras.putBinder("android.support.customtabs.extra.SESSION", null); // = open as Custom Tab
        i.putExtras(extras);
        i.putExtra("android.support.customtabs.extra.TOOLBAR_COLOR", 0xFF4A1F45);
        try {
            getContext().getPackageManager().getPackageInfo("com.android.chrome", 0);
            i.setPackage("com.android.chrome");
        } catch (PackageManager.NameNotFoundException ignored) { }
        try {
            getActivity().startActivity(i);
        } catch (Exception e) {
            i.setPackage(null);
            try { getActivity().startActivity(i); } catch (Exception e2) { pending = null; call.setKeepAlive(false); call.reject("no_browser"); }
        }
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        if (pending != null) { PluginCall c = pending; pending = null; c.setKeepAlive(false); c.reject("cancelled"); }
        call.resolve();
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        Uri d = intent == null ? null : intent.getData();
        if (d == null || !"habittracker".equals(d.getScheme()) || !"auth".equals(d.getHost())) return;
        if (pending == null) return;
        if (System.currentTimeMillis() - startedAt > LIFETIME_MS) { PluginCall old = pending; pending = null; old.setKeepAlive(false); old.reject("expired"); return; }
        // a link that does not carry our state is not ours: ignore it and keep waiting
        if (state == null || !state.equals(d.getQueryParameter("state"))) return;
        PluginCall c = pending;
        pending = null;
        c.setKeepAlive(false);
        String err = d.getQueryParameter("error");
        if (err != null) { c.reject(err); return; }
        String tok = d.getQueryParameter("id_token");
        if (tok == null) { c.reject("no_token"); return; }
        JSObject o = new JSObject();
        o.put("idToken", tok);
        c.resolve(o);
    }
}
