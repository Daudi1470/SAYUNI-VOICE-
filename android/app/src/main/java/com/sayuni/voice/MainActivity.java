package com.sayuni.voice;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Base64;
import android.view.inputmethod.InputMethodManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {

    private boolean fromShare = false;

    private SharedPreferences prefs() {
        return getSharedPreferences("sayuni", MODE_PRIVATE);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        ScrollView scroll = new ScrollView(this);
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(60, 80, 60, 60);
        scroll.addView(layout);

        TextView title = new TextView(this);
        title.setText("⌨️ Sayuni Keyboard");
        title.setTextSize(28);
        layout.addView(title);

        TextView desc = new TextView(this);
        desc.setText("\nKeyboard yenye tafsiri, inafanya kazi kwenye app yoyote.\n");
        desc.setTextSize(17);
        layout.addView(desc);

        Button washa = new Button(this);
        washa.setText("1. WASHA KEYBOARD");
        washa.setOnClickListener(v ->
            startActivity(new Intent(Settings.ACTION_INPUT_METHOD_SETTINGS)));
        layout.addView(washa);

        Button chagua = new Button(this);
        chagua.setText("2. CHAGUA KEYBOARD");
        chagua.setOnClickListener(v -> {
            InputMethodManager imm = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
            imm.showInputMethodPicker();
        });
        layout.addView(chagua);

        TextView wallTitle = new TextView(this);
        wallTitle.setText("\n🖼️ Wallpaper ya Keyboard\n");
        wallTitle.setTextSize(20);
        layout.addView(wallTitle);

        Button pick = new Button(this);
        pick.setText("CHAGUA PICHA YAKO");
        pick.setOnClickListener(v -> {
            Intent i = new Intent(Intent.ACTION_PICK);
            i.setType("image/*");
            startActivityForResult(i, 1);
        });
        layout.addView(pick);

        Button mode = new Button(this);
        mode.setText(modeLabel());
        mode.setOnClickListener(v -> {
            int m = (prefs().getInt("wallMode", 0) + 1) % 3;
            prefs().edit().putInt("wallMode", m).apply();
            mode.setText(modeLabel());
        });
        layout.addView(mode);

        Button alpha = new Button(this);
        alpha.setText(alphaLabel());
        alpha.setOnClickListener(v -> {
            int a = prefs().getInt("wallAlpha", 255);
            a = a == 255 ? 180 : a == 180 ? 110 : 255;
            prefs().edit().putInt("wallAlpha", a).apply();
            alpha.setText(alphaLabel());
        });
        layout.addView(alpha);

        Button remove = new Button(this);
        remove.setText("ONDOA WALLPAPER");
        remove.setOnClickListener(v -> {
            new File(getFilesDir(), "wallpaper.jpg").delete();
            Toast.makeText(this, "Wallpaper imeondolewa", Toast.LENGTH_SHORT).show();
        });
        layout.addView(remove);

        TextView hint = new TextView(this);
        hint.setText("\nKwenye keyboard: 🎨 hubadili mtindo wa batani, ✍️ hubadili mwandiko.\n\n🎙️ Voice note: WhatsApp shikilia voice note, gusa Share, chagua Sayuni Voice.");
        hint.setTextSize(15);
        layout.addView(hint);

        setContentView(scroll);

        handleIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIntent(intent);
    }

    private void handleIntent(Intent intent) {
        if (intent != null
                && Intent.ACTION_SEND.equals(intent.getAction())
                && intent.getType() != null
                && intent.getType().startsWith("audio/")) {

            Uri audioUri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (audioUri != null) {
                fromShare = true;
                showLanguageDialog(audioUri);
            }
        }
    }

    private void showLanguageDialog(Uri audioUri) {
        new AlertDialog.Builder(this)
            .setTitle("🎙️ Tafsiri voice note")
            .setItems(new String[]{"Kwenda Kiswahili", "Kwenda English"},
                (dialog, which) -> translateVoice(audioUri, which == 0 ? "sw" : "en"))
            .setNegativeButton("Ghairi", (d, w) -> { if (fromShare) finish(); })
            .setCancelable(false)
            .show();
    }

    private void translateVoice(Uri audioUri, String to) {
        AlertDialog progress = new AlertDialog.Builder(this)
            .setMessage("Inasikiliza na kutafsiri...")
            .setCancelable(false)
            .show();

        new Thread(() -> {
            try {
                String base64 = readAudioAsBase64(audioUri);

                JSONObject body = new JSONObject();
                body.put("audio", base64);
                body.put("to", to);

                URL url = new URL("https://sayuni-voice.vercel.app/api/voice");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setRequestProperty("Content-Type", "application/json");
                conn.setDoOutput(true);
                conn.setConnectTimeout(30000);
                conn.setReadTimeout(60000);

                try (OutputStream os = conn.getOutputStream()) {
                    os.write(body.toString().getBytes(StandardCharsets.UTF_8));
                }

                InputStream is = (conn.getResponseCode() == 200)
                        ? conn.getInputStream() : conn.getErrorStream();
                String response = readStream(is);

                JSONObject json = new JSONObject(response);
                String original = json.optString("original", "");
                String translated = json.optString("translated", response);

                runOnUiThread(() -> {
                    progress.dismiss();
                    showResult(original, translated);
                });

            } catch (Exception e) {
                runOnUiThread(() -> {
                    progress.dismiss();
                    new AlertDialog.Builder(this)
                        .setTitle("Imeshindikana")
                        .setMessage(String.valueOf(e.getMessage()))
                        .setPositiveButton("Sawa", (d, w) -> { if (fromShare) finish(); })
                        .show();
                });
            }
        }).start();
    }

    private void showResult(String original, String translated) {
        new AlertDialog.Builder(this)
            .setTitle("Tafsiri")
            .setMessage("Asili:\n" + original + "\n\nTafsiri:\n" + translated)
            .setPositiveButton("Copy tafsiri", (d, w) -> {
                ClipboardManager cm =
                    (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                cm.setPrimaryClip(ClipData.newPlainText("tafsiri", translated));
                Toast.makeText(this, "Imecopiwa", Toast.LENGTH_SHORT).show();
                if (fromShare) finish();
            })
            .setNegativeButton("Funga", (d, w) -> { if (fromShare) finish(); })
            .show();
    }

    private String readAudioAsBase64(Uri uri) throws Exception {
        try (InputStream is = getContentResolver().openInputStream(uri);
             ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            int len;
            while ((len = is.read(buffer)) != -1) {
                baos.write(buffer, 0, len);
            }
            return Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
        }
    }

    private String readStream(InputStream is) throws Exception {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader br = new BufferedReader(
                new InputStreamReader(is, StandardCharsets.UTF_8))) {
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
        }
        return sb.toString();
    }

    private String modeLabel() {
        int m = prefs().getInt("wallMode", 0);
        return m == 0 ? "MUONEKANO: IMEJAA YOTE" : m == 1 ? "MUONEKANO: KATI" : "MUONEKANO: KWA MBALI";
    }

    private String alphaLabel() {
        int a = prefs().getInt("wallAlpha", 255);
        return a == 255 ? "UWAZI: PICHA IONEKANE VIZURI" : a == 180 ? "UWAZI: KATI" : "UWAZI: PICHA KWA MBALI";
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == 1 && resultCode == RESULT_OK && data != null) {
            try {
                Uri uri = data.getData();
                InputStream in = getContentResolver().openInputStream(uri);
                FileOutputStream out = new FileOutputStream(new File(getFilesDir(), "wallpaper.jpg"));
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                in.close();
                out.close();
                Toast.makeText(this, "Wallpaper imewekwa ✅", Toast.LENGTH_SHORT).show();
            } catch (Exception e) {
                Toast.makeText(this, "Imeshindwa: " + e.getMessage(), Toast.LENGTH_LONG).show();
            }
        }
    }
}
