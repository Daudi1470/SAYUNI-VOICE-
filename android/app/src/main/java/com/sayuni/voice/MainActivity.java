package com.sayuni.voice;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Path;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.ShapeDrawable;
import android.graphics.drawable.shapes.PathShape;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Base64;
import android.view.Gravity;
import android.view.inputmethod.InputMethodManager;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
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
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {

    private boolean fromShare = false;
    private ImageView previewWall;
    private TextView percentLabel;
    private TextView micKey;
    private SpeechRecognizer recognizer;
    private final List<TextView> previewKeys = new ArrayList<>();

    private SharedPreferences prefs() {
        return getSharedPreferences("sayuni", MODE_PRIVATE);
    }

    private int dp(int v) {
        return (int) (v * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(
                new String[]{Manifest.permission.RECORD_AUDIO}, 10);
        }

        ScrollView scroll = new ScrollView(this);
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(dp(20), dp(24), dp(20), dp(24));
        layout.setBackgroundColor(Color.parseColor("#0f172a"));
        scroll.addView(layout);

        TextView title = new TextView(this);
        title.setText("⌨️ Sayuni Keyboard");
        title.setTextSize(26);
        title.setTextColor(Color.WHITE);
        layout.addView(title);

        TextView desc = new TextView(this);
        desc.setText("Keyboard yenye tafsiri, inafanya kazi kwenye app yoyote.\n");
        desc.setTextSize(15);
        desc.setTextColor(Color.parseColor("#cbd5e1"));
        layout.addView(desc);

        layout.addView(menuRow("1", "Washa keyboard", v ->
            startActivity(new Intent(Settings.ACTION_INPUT_METHOD_SETTINGS))));
        layout.addView(menuRow("2", "Chagua keyboard", v -> {
            InputMethodManager imm =
                (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
            imm.showInputMethodPicker();
        }));

        LinearLayout micRow = menuRow("🎤", "Jaribu sauti: sema, iandike", v ->
            startVoiceTest());
        micKey = (TextView) micRow.getChildAt(0);
        layout.addView(micRow);

        layout.addView(section("🖼️ Wallpaper ya keyboard"));
        layout.addView(buildPreview());

        percentLabel = new TextView(this);
        percentLabel.setTextColor(Color.WHITE);
        percentLabel.setTextSize(15);
        layout.addView(percentLabel);

        SeekBar slider = new SeekBar(this);
        slider.setMax(100);
        slider.setProgress(prefs().getInt("wallPercent", 100));
        updatePercent(slider.getProgress());
        slider.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            public void onProgressChanged(SeekBar s, int p, boolean fromUser) {
                prefs().edit()
                    .putInt("wallPercent", p)
                    .putInt("wallAlpha", p * 255 / 100)
                    .apply();
                updatePercent(p);
            }
            public void onStartTrackingTouch(SeekBar s) {}
            public void onStopTrackingTouch(SeekBar s) {}
        });
        layout.addView(slider);

        layout.addView(menuRow("🖼️", "Chagua picha yako", v -> {
            Intent i = new Intent(Intent.ACTION_PICK);
            i.setType("image/*");
            startActivityForResult(i, 1);
        }));
        layout.addView(menuRow("🗑️", "Ondoa wallpaper", v -> {
            new File(getFilesDir(), "wallpaper.jpg").delete();
            refreshPreviewWall();
            Toast.makeText(this, "Wallpaper imeondolewa", Toast.LENGTH_SHORT).show();
        }));

        layout.addView(section("🔘 Mtindo wa vitufe"));
        LinearLayout shapes = new LinearLayout(this);
        shapes.setOrientation(LinearLayout.HORIZONTAL);
        String[] icons = {"●", "★", "■", "T"};
        String[] names = {"Duara", "Nyota", "Pembe 4", "Maandishi"};
        for (int i = 0; i < 4; i++) {
            final int shape = i;
            LinearLayout col = new LinearLayout(this);
            col.setOrientation(LinearLayout.VERTICAL);
            col.setGravity(Gravity.CENTER);
            col.setLayoutParams(new LinearLayout.LayoutParams(0,
                LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
            TextView k = smallKey(icons[i]);
            k.setOnClickListener(v -> {
                prefs().edit().putInt("keyShape", shape).apply();
                applyPreviewShape();
                Toast.makeText(this, names[shape], Toast.LENGTH_SHORT).show();
            });
            col.addView(k);
            TextView n = new TextView(this);
            n.setText(names[i]);
            n.setTextColor(Color.WHITE);
            n.setTextSize(12);
            n.setGravity(Gravity.CENTER);
            col.addView(n);
            shapes.addView(col);
        }
        layout.addView(shapes);

        TextView hint = new TextView(this);
        hint.setText("\n🎙️ Voice note: WhatsApp shikilia voice note, gusa Share, chagua Sayuni Voice.");
        hint.setTextSize(14);
        hint.setTextColor(Color.parseColor("#cbd5e1"));
        layout.addView(hint);

        setContentView(scroll);
        handleIntent(getIntent());
    }

    private void startVoiceTest() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(
                new String[]{Manifest.permission.RECORD_AUDIO}, 10);
            Toast.makeText(this, "Kubali microphone kwanza",
                Toast.LENGTH_SHORT).show();
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            Toast.makeText(this, "Sauti haipatikani kwenye simu hii",
                Toast.LENGTH_LONG).show();
            return;
        }
        if (recognizer != null) recognizer.destroy();
        recognizer = SpeechRecognizer.createSpeechRecognizer(this);
        micKey.setText("🔴");
        Toast.makeText(this, "Sema sasa...", Toast.LENGTH_SHORT).show();

        recognizer.setRecognitionListener(new RecognitionListener() {
            public void onReadyForSpeech(Bundle p) {}
            public void onBeginningOfSpeech() {}
            public void onRmsChanged(float v) {}
            public void onBufferReceived(byte[] b) {}
            public void onEndOfSpeech() { micKey.setText("🎤"); }
            public void onError(int e) {
                micKey.setText("🎤");
                Toast.makeText(MainActivity.this,
                    "Sikukusikia (kosa " + e + "), jaribu tena",
                    Toast.LENGTH_LONG).show();
            }
            public void onResults(Bundle results) {
                micKey.setText("🎤");
                List<String> heard = results.getStringArrayList(
                    SpeechRecognizer.RESULTS_RECOGNITION);
                if (heard != null && !heard.isEmpty()) {
                    String text = heard.get(0);
                    new AlertDialog.Builder(MainActivity.this)
                        .setTitle("🎤 Nimesikia")
                        .setMessage(text)
                        .setPositiveButton("Copy", (d, w) -> {
                            ClipboardManager cm = (ClipboardManager)
                                getSystemService(Context.CLIPBOARD_SERVICE);
                            cm.setPrimaryClip(
                                ClipData.newPlainText("sauti", text));
                            Toast.makeText(MainActivity.this,
                                "Imecopiwa 📋", Toast.LENGTH_SHORT).show();
                        })
                        .setNegativeButton("Funga", null)
                        .show();
                }
            }
            public void onPartialResults(Bundle p) {}
            public void onEvent(int t, Bundle p) {}
        });

        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,
            RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "sw-TZ");
        recognizer.startListening(intent);
    }

    @Override
    protected void onDestroy() {
        if (recognizer != null) recognizer.destroy();
        super.onDestroy();
    }

    private TextView section(String text) {
        TextView t = new TextView(this);
        t.setText("\n" + text + "\n");
        t.setTextSize(18);
        t.setTextColor(Color.WHITE);
        return t;
    }

    private TextView smallKey(String label) {
        TextView k = new TextView(this);
        k.setText(label);
        k.setTextColor(Color.WHITE);
        k.setTextSize(18);
        k.setGravity(Gravity.CENTER);
        k.setLayoutParams(new LinearLayout.LayoutParams(dp(52), dp(52)));
        k.setBackground(shapeDrawable(prefs().getInt("keyShape", 2),
            Color.parseColor("#1e293b")));
        return k;
    }

    private LinearLayout menuRow(String icon, String name,
                                 android.view.View.OnClickListener click) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(0, dp(6), 0, dp(6));
        TextView k = smallKey(icon);
        k.setOnClickListener(click);
        row.addView(k);
        TextView n = new TextView(this);
        n.setText("  " + name);
        n.setTextColor(Color.WHITE);
        n.setTextSize(17);
        n.setOnClickListener(click);
        row.addView(n);
        return row;
    }

    private FrameLayout buildPreview() {
        FrameLayout frame = new FrameLayout(this);
        frame.setLayoutParams(new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, dp(210)));
        frame.setBackgroundColor(Color.parseColor("#0f172a"));

        previewWall = new ImageView(this);
        previewWall.setScaleType(ImageView.ScaleType.CENTER_CROP);
        previewWall.setLayoutParams(new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT));
        frame.addView(previewWall);

        LinearLayout kb = new LinearLayout(this);
        kb.setOrientation(LinearLayout.VERTICAL);
        kb.setPadding(dp(4), dp(6), dp(4), dp(6));
        String[] rows = {"1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"};
        for (String r : rows) {
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER);
            for (char c : r.toCharArray()) {
                TextView k = new TextView(this);
                k.setText(String.valueOf(c));
                k.setTextColor(Color.WHITE);
                k.setTextSize(15);
                k.setGravity(Gravity.CENTER);
                LinearLayout.LayoutParams p =
                    new LinearLayout.LayoutParams(0, dp(44), 1f);
                p.setMargins(dp(2), dp(2), dp(2), dp(2));
                k.setLayoutParams(p);
                previewKeys.add(k);
                row.addView(k);
            }
            kb.addView(row);
        }
        LinearLayout bottom = new LinearLayout(this);
        bottom.setOrientation(LinearLayout.HORIZONTAL);
        TextView space = new TextView(this);
        space.setText("Sayuni");
        space.setTextColor(Color.WHITE);
        space.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams sp =
            new LinearLayout.LayoutParams(0, dp(44), 1f);
        sp.setMargins(dp(2), dp(2), dp(2), dp(2));
        space.setLayoutParams(sp);
        previewKeys.add(space);
        bottom.addView(space);
        kb.addView(bottom);

        frame.addView(kb);
        refreshPreviewWall();
        applyPreviewShape();
        return frame;
    }

    private void refreshPreviewWall() {
        File f = new File(getFilesDir(), "wallpaper.jpg");
        if (f.exists()) {
            Bitmap bmp = BitmapFactory.decodeFile(f.getAbsolutePath());
            previewWall.setImageBitmap(bmp);
        } else {
            previewWall.setImageBitmap(null);
        }
        updatePercent(prefs().getInt("wallPercent", 100));
    }

    private void updatePercent(int p) {
        if (percentLabel != null) percentLabel.setText("Ukolevu wa picha: " + p + "%");
        if (previewWall != null) previewWall.setAlpha(p / 100f);
    }

    private void applyPreviewShape() {
        int shape = prefs().getInt("keyShape", 2);
        for (TextView k : previewKeys) {
            k.setBackground(shapeDrawable(shape, Color.argb(170, 30, 41, 59)));
        }
    }

    static android.graphics.drawable.Drawable shapeDrawable(int shape, int color) {
        if (shape == 3) {
            GradientDrawable g = new GradientDrawable();
            g.setColor(Color.TRANSPARENT);
            return g;
        }
        if (shape == 1) {
            Path path = new Path();
            float cx = 50, cy = 50, outer = 50, inner = 22;
            for (int i = 0; i < 10; i++) {
                double angle = Math.PI / 2 + i * Math.PI / 5;
                float r = (i % 2 == 0) ? outer : inner;
                float x = cx + (float) (r * Math.cos(angle));
                float y = cy - (float) (r * Math.sin(angle));
                if (i == 0) path.moveTo(x, y); else path.lineTo(x, y);
            }
            path.close();
            ShapeDrawable sd = new ShapeDrawable(new PathShape(path, 100, 100));
            sd.getPaint().setColor(color);
            return sd;
        }
        GradientDrawable g = new GradientDrawable();
        g.setShape(shape == 0 ? GradientDrawable.OVAL : GradientDrawable.RECTANGLE);
        if (shape == 2) g.setCornerRadius(12);
        g.setColor(color);
        return g;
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
                (d, which) -> translateVoice(audioUri, which == 0 ? "sw" : "en"))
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
                JSONObject json = new JSONObject(readStream(is));
                String original = json.optString("original", "");
                String translated = json.optString("translated", "");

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
            while ((len = is.read(buffer)) != -1) baos.write(buffer, 0, len);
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

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == 1 && resultCode == RESULT_OK && data != null) {
            try {
                Uri uri = data.getData();
                InputStream in = getContentResolver().openInputStream(uri);
                FileOutputStream out = new FileOutputStream(
                    new File(getFilesDir(), "wallpaper.jpg"));
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                in.close();
                out.close();
                refreshPreviewWall();
                Toast.makeText(this, "Wallpaper imewekwa ✅", Toast.LENGTH_SHORT).show();
            } catch (Exception e) {
                Toast.makeText(this, "Imeshindwa: " + e.getMessage(),
                    Toast.LENGTH_LONG).show();
            }
        }
    }
}
