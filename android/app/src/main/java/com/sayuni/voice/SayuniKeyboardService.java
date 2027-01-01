package com.sayuni.voice;

import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.BitmapDrawable;
import android.inputmethodservice.InputMethodService;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.InputConnection;
import android.widget.Button;
import android.widget.LinearLayout;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

public class SayuniKeyboardService extends InputMethodService {

    private boolean shift = false;
    private boolean swToEn = true;
    private Button translateBtn;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final List<Button> allKeys = new ArrayList<>();

    private final String[] rows = {
        "1234567890",
        "qwertyuiop",
        "asdfghjkl",
        "zxcvbnm"
    };

    private SharedPreferences prefs() {
        return getSharedPreferences("sayuni", MODE_PRIVATE);
    }

    private int dp(int value) {
        return (int) (value * getResources().getDisplayMetrics().density);
    }

    @Override
    public View onCreateInputView() {
        allKeys.clear();
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(4), dp(6), dp(4), dp(6));
        applyWallpaper(root);

        LinearLayout top = new LinearLayout(this);
        top.setOrientation(LinearLayout.HORIZONTAL);

        translateBtn = key("🌍 SW → EN", 2f, 40);
        translateBtn.setBackgroundColor(Color.parseColor("#00c853"));
        translateBtn.setOnClickListener(v -> translate());
        top.addView(translateBtn);

        Button dirBtn = key("⇄", 0.7f, 40);
        dirBtn.setOnClickListener(v -> {
            swToEn = !swToEn;
            translateBtn.setText(swToEn ? "🌍 SW → EN" : "🌍 EN → SW");
        });
        top.addView(dirBtn);

        Button styleBtn = key("🎨", 0.7f, 40);
        styleBtn.setOnClickListener(v -> {
            int s = (prefs().getInt("style", 0) + 1) % 2;
            prefs().edit().putInt("style", s).apply();
            applyStyle();
        });
        top.addView(styleBtn);

        Button fontBtn = key("✍️", 0.7f, 40);
        fontBtn.setOnClickListener(v -> {
            int f = (prefs().getInt("font", 0) + 1) % 4;
            prefs().edit().putInt("font", f).apply();
            applyStyle();
        });
        top.addView(fontBtn);

        root.addView(top);

        for (int r = 0; r < rows.length; r++) {
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER);

            if (r == 3) {
                Button shiftBtn = key("⬆", 1.5f, 48);
                shiftBtn.setOnClickListener(v -> shift = !shift);
                row.addView(shiftBtn);
            }

            for (char c : rows[r].toCharArray()) {
                String letter = String.valueOf(c);
                Button b = key(letter, 1f, 48);
                b.setOnClickListener(v -> {
                    InputConnection ic = getCurrentInputConnection();
                    if (ic != null) {
                        ic.commitText(shift ? letter.toUpperCase() : letter, 1);
                        shift = false;
                    }
                });
                row.addView(b);
            }

            if (r == 3) {
                Button del = key("⌫", 1.5f, 48);
                del.setOnClickListener(v -> {
                    InputConnection ic = getCurrentInputConnection();
                    if (ic != null) ic.deleteSurroundingText(1, 0);
                });
                row.addView(del);
            }

            root.addView(row);
        }

        LinearLayout bottom = new LinearLayout(this);
        bottom.setOrientation(LinearLayout.HORIZONTAL);

        Button comma = key(",", 1f, 48);
        comma.setOnClickListener(v -> type(","));
        bottom.addView(comma);

        Button space = key("Sayuni", 5f, 48);
        space.setOnClickListener(v -> type(" "));
        bottom.addView(space);

        Button dot = key(".", 1f, 48);
        dot.setOnClickListener(v -> type("."));
        bottom.addView(dot);

        Button enter = key("⏎", 1.5f, 48);
        enter.setOnClickListener(v -> {
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) ic.sendKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER));
        });
        bottom.addView(enter);

        root.addView(bottom);
        applyStyle();
        return root;
    }

    private void applyWallpaper(LinearLayout root) {
        File file = new File(getFilesDir(), "wallpaper.jpg");
        if (!file.exists()) {
            root.setBackgroundColor(Color.parseColor("#0f172a"));
            return;
        }
        Bitmap bmp = BitmapFactory.decodeFile(file.getAbsolutePath());
        if (bmp == null) {
            root.setBackgroundColor(Color.parseColor("#0f172a"));
            return;
        }
        int mode = prefs().getInt("wallMode", 0);
        int alpha = prefs().getInt("wallAlpha", 255);
        BitmapDrawable d = new BitmapDrawable(getResources(), bmp);
        d.setAlpha(alpha);
        if (mode == 0) {
            d.setGravity(Gravity.FILL);
        } else if (mode == 1) {
            d.setGravity(Gravity.CENTER);
        } else {
            d.setGravity(Gravity.CENTER);
            d.setTileModeXY(null, null);
        }
        root.setBackground(d);
    }

    private void applyStyle() {
        int style = prefs().getInt("style", 0);
        int font = prefs().getInt("font", 0);
        boolean hasWall = new File(getFilesDir(), "wallpaper.jpg").exists();

        Typeface tf;
        if (font == 1) tf = Typeface.create(Typeface.SERIF, Typeface.ITALIC);
        else if (font == 2) tf = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD);
        else if (font == 3) tf = Typeface.create(Typeface.MONOSPACE, Typeface.NORMAL);
        else tf = Typeface.DEFAULT;

        for (Button b : allKeys) {
            b.setTypeface(tf);
            if (b == translateBtn) continue;
            if (style == 1) {
                b.setBackgroundColor(Color.TRANSPARENT);
            } else if (hasWall) {
                b.setBackgroundColor(Color.argb(140, 30, 41, 59));
            } else {
                b.setBackgroundColor(Color.parseColor("#1e293b"));
            }
        }
    }

    private Button key(String label, float weight, int heightDp) {
        Button b = new Button(this);
        b.setText(label);
        b.setTextColor(Color.WHITE);
        b.setTextSize(16);
        b.setAllCaps(false);
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        b.setMinHeight(0);
        b.setMinimumHeight(0);
        b.setPadding(0, 0, 0, 0);
        b.setBackgroundColor(Color.parseColor("#1e293b"));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, dp(heightDp), weight);
        p.setMargins(dp(2), dp(2), dp(2), dp(2));
        b.setLayoutParams(p);
        allKeys.add(b);
        return b;
    }

    private void type(String s) {
        InputConnection ic = getCurrentInputConnection();
        if (ic != null) ic.commitText(s, 1);
    }

    private void translate() {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        CharSequence before = ic.getTextBeforeCursor(500, 0);
        if (before == null || before.toString().trim().isEmpty()) return;
        String text = before.toString();

        translateBtn.setText("⏳ Inatafsiri...");

        new Thread(() -> {
            try {
                URL url = new URL("https://sayuni-voice.vercel.app/api/translate");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setRequestProperty("Content-Type", "application/json");
                conn.setDoOutput(true);

                JSONObject body = new JSONObject();
                body.put("text", text);
                body.put("from", swToEn ? "sw" : "en");
                body.put("to", swToEn ? "en" : "sw");

                OutputStream os = conn.getOutputStream();
                os.write(body.toString().getBytes(StandardCharsets.UTF_8));
                os.close();

                BufferedReader reader = new BufferedReader(
                    new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8));
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) sb.append(line);

                String translated = new JSONObject(sb.toString()).getString("translated");

                handler.post(() -> {
                    InputConnection ic2 = getCurrentInputConnection();
                    if (ic2 != null) {
                        ic2.deleteSurroundingText(text.length(), 0);
                        ic2.commitText(translated, 1);
                    }
                    translateBtn.setText(swToEn ? "🌍 SW → EN" : "🌍 EN → SW");
                });
            } catch (Exception e) {
                handler.post(() ->
                    translateBtn.setText(swToEn ? "🌍 SW → EN" : "🌍 EN → SW"));
            }
        }).start();
    }
}
