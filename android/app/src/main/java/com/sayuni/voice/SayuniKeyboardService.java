package com.sayuni.voice;

import android.graphics.Color;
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
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

public class SayuniKeyboardService extends InputMethodService {

    private boolean shift = false;
    private boolean swToEn = true;
    private Button translateBtn;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private final String[] rows = {
        "1234567890",
        "qwertyuiop",
        "asdfghjkl",
        "zxcvbnm"
    };

    @Override
    public View onCreateInputView() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.parseColor("#0f172a"));
        root.setPadding(8, 12, 8, 12);

        LinearLayout top = new LinearLayout(this);
        top.setOrientation(LinearLayout.HORIZONTAL);

        translateBtn = key("🌍 SW → EN", 2f);
        translateBtn.setBackgroundColor(Color.parseColor("#00c853"));
        translateBtn.setOnClickListener(v -> translate());
        top.addView(translateBtn);

        Button dirBtn = key("⇄ Badili", 1f);
        dirBtn.setOnClickListener(v -> {
            swToEn = !swToEn;
            translateBtn.setText(swToEn ? "🌍 SW → EN" : "🌍 EN → SW");
        });
        top.addView(dirBtn);

        root.addView(top);

        for (int r = 0; r < rows.length; r++) {
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER);

            if (r == 3) {
                Button shiftBtn = key("⬆", 1.5f);
                shiftBtn.setOnClickListener(v -> shift = !shift);
                row.addView(shiftBtn);
            }

            for (char c : rows[r].toCharArray()) {
                String letter = String.valueOf(c);
                Button b = key(letter, 1f);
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
                Button del = key("⌫", 1.5f);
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

        Button comma = key(",", 1f);
        comma.setOnClickListener(v -> type(","));
        bottom.addView(comma);

        Button space = key("Sayuni", 5f);
        space.setOnClickListener(v -> type(" "));
        bottom.addView(space);

        Button dot = key(".", 1f);
        dot.setOnClickListener(v -> type("."));
        bottom.addView(dot);

        Button enter = key("⏎", 1.5f);
        enter.setOnClickListener(v -> {
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) ic.sendKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER));
        });
        bottom.addView(enter);

        root.addView(bottom);
        return root;
    }

    private Button key(String label, float weight) {
        Button b = new Button(this);
        b.setText(label);
        b.setTextColor(Color.WHITE);
        b.setTextSize(17);
        b.setAllCaps(false);
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        b.setMinHeight(0);
        b.setMinimumHeight(0);
        b.setPadding(0, 0, 0, 0);
        b.setBackgroundColor(Color.parseColor("#1e293b"));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, 130, weight);
        p.setMargins(4, 4, 4, 4);
        b.setLayoutParams(p);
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
