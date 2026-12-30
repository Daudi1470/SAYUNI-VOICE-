package com.sayuni.voice;
import android.inputmethodservice.InputMethodService;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.inputmethod.ExtractedText;
import android.view.inputmethod.ExtractedTextRequest;
import android.view.inputmethod.InputConnection;
import android.widget.*;
import org.json.JSONObject;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

public class SayuniKeyboard extends InputMethodService {
    String[] langs = {"zh", "en", "sw"};
    String[] langNames = {"Kichina", "Kiingereza", "Kiswahili"};
    int langIndex = 0;
    boolean shift = false;
    Button langBtn, translateBtn;
    LinearLayout root;

    public View onCreateInputView() {
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(0xFFF0F0F0);
        buildKeyboard();
        return root;
    }

    Button key(String label, float weight, View.OnClickListener click) {
        Button b = new Button(this);
        b.setText(label);
        b.setTextSize(16);
        b.setLayoutParams(new LinearLayout.LayoutParams(0, 130, weight));
        b.setOnClickListener(click);
        return b;
    }

    void buildKeyboard() {
        root.removeAllViews();
        LinearLayout top = new LinearLayout(this);
        langBtn = key("🌐 " + langNames[langIndex], 1.4f, v -> {
            langIndex = (langIndex + 1) % langs.length;
            langBtn.setText("🌐 " + langNames[langIndex]);
        });
        top.addView(langBtn);
        translateBtn = key("Tafsiri", 1.4f, v -> translate());
        top.addView(translateBtn);
        top.addView(key("⌫", 1f, v -> {
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) ic.deleteSurroundingText(1, 0);
        }));
        root.addView(top);

        String[] rows = {"qwertyuiop", "asdfghjkl", "zxcvbnm"};
        for (String row : rows) {
            LinearLayout r = new LinearLayout(this);
            if (row.startsWith("z")) {
                r.addView(key("⇧", 1.4f, v -> { shift = !shift; buildKeyboard(); }));
            }
            for (char c : row.toCharArray()) {
                String letter = shift ? String.valueOf(Character.toUpperCase(c)) : String.valueOf(c);
                r.addView(key(letter, 1f, v -> {
                    InputConnection ic = getCurrentInputConnection();
                    if (ic != null) ic.commitText(letter, 1);
                    if (shift) { shift = false; buildKeyboard(); }
                }));
            }
            root.addView(r);
        }

        LinearLayout bottom = new LinearLayout(this);
        bottom.addView(key(",", 1f, v -> commit(",")));
        bottom.addView(key(" ", 4f, v -> commit(" ")));
        bottom.addView(key(".", 1f, v -> commit(".")));
        bottom.addView(key("⏎", 1.4f, v -> commit("\n")));
        root.addView(bottom);
    }

    void commit(String s) {
        InputConnection ic = getCurrentInputConnection();
        if (ic != null) ic.commitText(s, 1);
    }

    void translate() {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        ExtractedText et = ic.getExtractedText(new ExtractedTextRequest(), 0);
        if (et == null || et.text == null || et.text.toString().trim().isEmpty()) {
            Toast.makeText(this, "Andika kwanza", Toast.LENGTH_SHORT).show();
            return;
        }
        String original = et.text.toString();
        translateBtn.setText("Inatafsiri...");
        new Thread(() -> {
            String result = null;
            try {
                URL url = new URL("https://sayuni-voice.netlify.app/api/translate");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setRequestProperty("Content-Type", "application/json");
                conn.setDoOutput(true);
                JSONObject body = new JSONObject();
                body.put("text", original);
                body.put("targetLang", langs[langIndex]);
                conn.getOutputStream().write(body.toString().getBytes(StandardCharsets.UTF_8));
                BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = br.readLine()) != null) sb.append(line);
                result = new JSONObject(sb.toString()).optString("translated", "");
            } catch (Exception e) {
                result = null;
            }
            String finalResult = result;
            new Handler(Looper.getMainLooper()).post(() -> {
                translateBtn.setText("Tafsiri");
                InputConnection c = getCurrentInputConnection();
                if (c == null) return;
                if (finalResult == null || finalResult.isEmpty()) {
                    Toast.makeText(this, "Tafsiri imeshindwa, angalia internet", Toast.LENGTH_SHORT).show();
                    return;
                }
                c.deleteSurroundingText(original.length(), 0);
                c.commitText(finalResult, 1);
            });
        }).start();
    }
}
