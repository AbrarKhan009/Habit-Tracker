package com.abrarkhan.habittracker;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.Scope;
import java.util.Collections;

/** Gets a Google Drive access token (drive.file scope) with Google's Authorization API. */
@CapacitorPlugin(name = "DriveAuth")
public class DriveAuthPlugin extends Plugin {
    private static final String DRIVE_FILE = "https://www.googleapis.com/auth/drive.file";
    private ActivityResultLauncher<IntentSenderRequest> launcher;
    private PluginCall pending;

    @Override
    public void load() {
        launcher = getActivity().registerForActivityResult(
            new ActivityResultContracts.StartIntentSenderForResult(),
            res -> {
                PluginCall call = pending;
                pending = null;
                if (call == null) return;
                try {
                    AuthorizationResult r = Identity.getAuthorizationClient(getActivity())
                        .getAuthorizationResultFromIntent(res.getData());
                    resolveToken(call, r);
                } catch (ApiException e) {
                    call.reject("auth_failed: " + e.getStatusCode());
                } catch (Exception e) {
                    call.reject("auth_failed: cancelled");
                }
            });
    }

    @PluginMethod
    public void getToken(PluginCall call) {
        final boolean interactive = Boolean.TRUE.equals(call.getBoolean("interactive", false));
        AuthorizationRequest req = AuthorizationRequest.builder()
            .setRequestedScopes(Collections.singletonList(new Scope(DRIVE_FILE)))
            .build();
        Identity.getAuthorizationClient(getActivity()).authorize(req)
            .addOnSuccessListener(r -> {
                if (r.hasResolution()) {
                    if (!interactive || r.getPendingIntent() == null) { call.reject("needs_consent"); return; }
                    pending = call;
                    launcher.launch(new IntentSenderRequest.Builder(r.getPendingIntent().getIntentSender()).build());
                } else {
                    resolveToken(call, r);
                }
            })
            .addOnFailureListener(e -> {
                int code = (e instanceof ApiException) ? ((ApiException) e).getStatusCode() : -1;
                call.reject("auth_error_" + code + ": " + e.getMessage());
            });
    }

    private void resolveToken(PluginCall call, AuthorizationResult r) {
        String tok = r.getAccessToken();
        if (tok == null) { call.reject("no_token"); return; }
        JSObject o = new JSObject();
        o.put("token", tok);
        call.resolve(o);
    }
}
