package com.sayuni.voice;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.graphics.drawable.BitmapDrawable;
import android.inputmethodservice.InputMethodService;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.inputmethod.InputConnection;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.PopupWindow;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

public class SayuniKeyboardService extends InputMethodService {

    private boolean shift = false;
    private boolean capsLock = false;
    private long lastShiftTap = 0;
    private boolean symbolsMode = false;
    private boolean swToEn = true;
    private Button translateBtn;
    private Button shiftBtn;
    private View rootView;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final List<Button> allKeys = new ArrayList<>();
    private final List<Button> suggestionBtns = new ArrayList<>();
    private final List<Button> letterBtns = new ArrayList<>();

    private final String[] rows = {
        "1234567890",
        "qwertyuiop",
        "asdfghjkl",
        "zxcvbnm"
    };

    private final String[][] symbolRows = {
        {"1","2","3","4","5","6","7","8","9","0"},
        {"!","@","#","$","%","^","&","*","(",")"},
        {"-","_","=","+","[","]","{","}",";",":"},
        {"'", "\"", ",", ".", "?", "/", "\\", "|", "<", ">"}
    };

    private final String[][] symbolRows2 = {
        {"TSh","$","€","£","¥","₹","¢","₩","₽","₦"},
        {"+","−","×","÷","=","≠","<",">","≤","≥"},
        {"%","‰","√","π","∞","°","±","½","¼","¾"},
        {"«","»","“","”","‘","’","…","—","•","©"}
    };

    private boolean symbolsPage2 = false;

    private static final String[] DICT = (
        "habari asante karibu ndiyo hapana tafadhali samahani pole hongera " +
        "nzuri vizuri sana kidogo nyingi leo kesho jana sasa baadaye asubuhi " +
        "mchana jioni usiku rafiki ndugu dada kaka mama baba mtoto familia " +
        "nyumbani kazini shuleni sokoni kanisani msikitini hospitali barabara " +
        "maji chakula pesa simu gari pikipiki safari kazi biashara bei " +
        "nunua uza lipa tuma pokea angalia sikiliza sema andika soma " +
        "nenda njoo kaa simama lala amka kula kunywa cheza imba omba " +
        "penda furaha huzuni amani baraka Mungu Yesu Kristo roho " +
        "takatifu maombi ibada neno kweli upendo imani tumaini neema " +
        "mimi wewe yeye sisi ninyi wao yangu yako yake yetu yenu yao " +
        "hapa pale kule wapi lini nani nini kwa sababu lakini pia tena " +
        "hello hi thanks thank please sorry welcome yes no good morning " +
        "afternoon evening night today tomorrow yesterday now later friend " +
        "family home work school market church money phone car food water " +
        "love peace blessing God Jesus Christ holy spirit prayer word " +
        "truth faith hope grace happy birthday congratulations beautiful " +
        "please send call me back later see you soon take care"
    ).split(" ");

    private SharedPreferences prefs() {
        return getSharedPreferences("sayuni", MODE_PRIVATE);
    }

    private int dp(int value) {
        return (int) (value * getResources().getDisplayMetrics().density);
    }

    @Override
    public View onCreateInputView() {
        allKeys.clear();
        suggestionBtns.clear();
        letterBtns.clear();
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(4), dp(6), dp(4), dp(6));
        rootView = root;
        applyWallpaper(root);

        LinearLayout top = new LinearLayout(this);
        top.setOrientation(LinearLayout.HORIZONTAL);

        translateBtn = key("🌍 SW → EN", 2f, 40);
        translateBtn.setOnClickListener(v -> translate());
        top.addView(translateBtn);

        Button dirBtn = key("⇄", 0.6f, 40);
        dirBtn.setOnClickListener(v -> {
            swToEn = !swToEn;
            translateBtn.setText(swToEn ? "🌍 SW → EN" : "🌍 EN → SW");
        });
        top.addView(dirBtn);

        Button styleBtn = key("🎨", 0.6f, 40);
        styleBtn.setOnClickListener(v -> {
            int s = (prefs().getInt("keyShape", 2) + 1) % 4;
            prefs().edit().putInt("keyShape", s).apply();
            applyStyle();
        });
        top.addView(styleBtn);

        Button fontBtn = key("✍️", 0.6f, 40);
        fontBtn.setOnClickListener(v -> {
            int f = (prefs().getInt("font", 0) + 1) % 4;
            prefs().edit().putInt("font", f).apply();
            applyStyle();
        });
        top.addView(fontBtn);

        Button fxBtn = key("✨", 0.6f, 40);
        fxBtn.setOnClickListener(v -> {
            int e = (prefs().getInt("effect", 0) + 1) % 7;
            prefs().edit().putInt("effect", e).apply();
            showEffect(fxBtn);
        });
        top.addView(fxBtn);

        root.addView(top);

        LinearLayout suggestBar = new LinearLayout(this);
        suggestBar.setOrientation(LinearLayout.HORIZONTAL);
        for (int i = 0; i < 3; i++) {
            Button s = key("", 1f, 38);
            s.setTextSize(15);
            s.setOnClickListener(v -> {
                String word = s.getText().toString();
                if (!word.isEmpty()) pickSuggestion(word);
            });
            suggestionBtns.add(s);
            suggestBar.addView(s);
        }
        root.addView(suggestBar);

        if (symbolsMode) {
            String[][] page = symbolsPage2 ? symbolRows2 : symbolRows;
            for (int r = 0; r < page.length; r++) {
                LinearLayout row = new LinearLayout(this);
                row.setOrientation(LinearLayout.HORIZONTAL);
                row.setGravity(Gravity.CENTER);
                if (r == 3) {
                    Button pageBtn = key(symbolsPage2 ? "1/2" : "2/2", 1.5f, 48);
                    pageBtn.setOnClickListener(v -> {
                        symbolsPage2 = !symbolsPage2;
                        setInputView(onCreateInputView());
                    });
                    row.addView(pageBtn);
                }
                for (String sym : page[r]) {
                    Button b = key(sym, 1f, 48);
                    if (sym.length() > 1) b.setTextSize(13);
                    b.setOnClickListener(v -> type(sym));
                    row.addView(b);
                }
                if (r == 3) row.addView(deleteKey());
                root.addView(row);
            }
        } else {
            for (int r = 0; r < rows.length; r++) {
                LinearLayout row = new LinearLayout(this);
                row.setOrientation(LinearLayout.HORIZONTAL);
                row.setGravity(Gravity.CENTER);

                if (r == 3) {
                    shiftBtn = key("⬆", 1.5f, 48);
                    shiftBtn.setOnClickListener(v -> onShift());
                    row.addView(shiftBtn);
                }

                for (char c : rows[r].toCharArray()) {
                    String letter = String.valueOf(c);
                    Button b = key(letter, 1f, 48);
                    letterBtns.add(b);
                    b.setOnClickListener(v -> {
                        InputConnection ic = getCurrentInputConnection();
                        if (ic != null) {
                            boolean upper = shift || capsLock;
                            ic.commitText(upper ? letter.toUpperCase() : letter, 1);
                            if (shift && !capsLock) {
                                shift = false;
                                updateShiftVisual();
                            }
                            updateSuggestions();
                        }
                    });
                    row.addView(b);
                }

                if (r == 3) row.addView(deleteKey());
                root.addView(row);
            }
        }

        LinearLayout bottom = new LinearLayout(this);
        bottom.setOrientation(LinearLayout.HORIZONTAL);

        Button symBtn = key(symbolsMode ? "ABC" : "?123", 1.3f, 48);
        symBtn.setOnClickListener(v -> {
            symbolsMode = !symbolsMode;
            setInputView(onCreateInputView());
        });
        bottom.addView(symBtn);

        Button clipBtn = key("📋", 1f, 48);
        clipBtn.setOnClickListener(v -> pasteClipboard());
        clipBtn.setOnLongClickListener(v -> {
            copyAll();
            return true;
        });
        bottom.addView(clipBtn);

        Button comma = key(",", 0.8f, 48);
        comma.setOnClickListener(v -> type(","));
        bottom.addView(comma);

        Button space = key("Sayuni", 4f, 48);
        space.setOnClickListener(v -> {
            learnCurrentWord();
            type(" ");
        });
        bottom.addView(space);

        Button dot = key(".", 0.8f, 48);
        dot.setOnClickListener(v -> type("."));
        bottom.addView(dot);

        Button enter = key("⏎", 1.3f, 48);
        enter.setOnClickListener(v -> {
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) ic.sendKeyEvent(
                new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER));
        });
        bottom.addView(enter);

        root.addView(bottom);
        applyStyle();
        updateShiftVisual();
        handler.post(this::updateSuggestions);
        return root;
    }

    private Button deleteKey() {
        Button del = key("⌫", 1.5f, 48);
        del.setOnClickListener(v -> {
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) {
                ic.deleteSurroundingText(1, 0);
                updateSuggestions();
            }
        });
        del.setOnLongClickListener(v -> {
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) {
                CharSequence before = ic.getTextBeforeCursor(500, 0);
                if (before != null) ic.deleteSurroundingText(before.length(), 0);
                updateSuggestions();
            }
            return true;
        });
        return del;
    }

    private void onShift() {
        long now = System.currentTimeMillis();
        if (now - lastShiftTap < 400) {
            capsLock = !capsLock;
            shift = false;
        } else if (capsLock) {
            capsLock = false;
            shift = false;
        } else {
            shift = !shift;
        }
        lastShiftTap = now;
        updateShiftVisual();
    }

    private void updateShiftVisual() {
        boolean upper = shift || capsLock;
        for (Button b : letterBtns) {
            String t = b.getText().toString();
            b.setText(upper ? t.toUpperCase() : t.toLowerCase());
        }
        if (shiftBtn != null) {
            shiftBtn.setText(capsLock ? "⬆⬆" : "⬆");
            shiftBtn.setTextColor(upper ? Color.parseColor("#00e676") : Color.WHITE);
        }
    }

    private void pasteClipboard() {
        ClipboardManager cm =
            (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm != null && cm.hasPrimaryClip()
                && cm.getPrimaryClip().getItemCount() > 0) {
            CharSequence text = cm.getPrimaryClip().getItemAt(0).coerceToText(this);
            InputConnection ic = getCurrentInputConnection();
            if (ic != null && text != null) {
                ic.commitText(text, 1);
                updateSuggestions();
                return;
            }
        }
        Toast.makeText(this, "Clipboard haina kitu", Toast.LENGTH_SHORT).show();
    }

    private void copyAll() {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        CharSequence before = ic.getTextBeforeCursor(2000, 0);
        CharSequence after = ic.getTextAfterCursor(2000, 0);
        String all = (before == null ? "" : before.toString())
                   + (after == null ? "" : after.toString());
        if (all.isEmpty()) return;
        ClipboardManager cm =
            (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        cm.setPrimaryClip(ClipData.newPlainText("sayuni", all));
        Toast.makeText(this, "Imecopiwa 📋", Toast.LENGTH_SHORT).show();
    }

    private String currentWord() {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return "";
        CharSequence before = ic.getTextBeforeCursor(100, 0);
        if (before == null) return "";
        String text = before.toString();
        int i = text.length();
        while (i > 0 && Character.isLetter(text.charAt(i - 1))) i--;
        return text.substring(i);
    }

    private void updateSuggestions() {
        String cur = currentWord();
        List<String> found = new ArrayList<>();
        if (!cur.isEmpty()) {
            String lower = cur.toLowerCase();
            for (String w : prefs().getString("learned", "").split(",")) {
                if (w.startsWith(lower) && !w.equals(lower) && !found.contains(w)) {
                    found.add(w);
                }
                if (found.size() == 3) break;
            }
            if (found.size() < 3) {
                for (String w : DICT) {
                    if (w.toLowerCase().startsWith(lower)
                            && !w.equalsIgnoreCase(cur)
                            && !found.contains(w)) {
                        found.add(w);
                    }
                    if (found.size() == 3) break;
                }
            }
        }
        for (int i = 0; i < suggestionBtns.size(); i++) {
            suggestionBtns.get(i).setText(i < found.size() ? found.get(i) : "");
        }
    }

    private void pickSuggestion(String word) {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        ic.deleteSurroundingText(currentWord().length(), 0);
        ic.commitText(word + " ", 1);
        learnWord(word.toLowerCase());
        updateSuggestions();
    }

    private void learnCurrentWord() {
        String cur = currentWord().toLowerCase();
        if (cur.length() > 2) learnWord(cur);
    }

    private void learnWord(String word) {
        List<String> list = new ArrayList<>();
        list.add(word);
        for (String w : prefs().getString("learned", "").split(",")) {
            if (!w.isEmpty() && !w.equals(word) && list.size() < 200) list.add(w);
        }
        prefs().edit().putString("learned", String.join(",", list)).apply();
    }

    private void showEffect(Button b) {
        if (b.getText().length() == 0) return;
        int effect = prefs().getInt("effect", 0);
        int[] loc = new int[2];
        b.getLocationOnScreen(loc);

        if (effect == 3) {
            RippleView rv = new RippleView();
            PopupWindow pw = new PopupWindow(rv, dp(90), dp(90), false);
            pw.setBackgroundDrawable(
                new android.graphics.drawable.ColorDrawable(Color.TRANSPARENT));
            pw.showAtLocation(rootView, Gravity.NO_GRAVITY,
                loc[0] + b.getWidth() / 2 - dp(45), loc[1] - dp(70));
            handler.postDelayed(pw::dismiss, 500);
            return;
        }

        String label;
        if (effect == 0) label = b.getText().toString();
        else if (effect == 1) label = "⭐✨💫";
        else if (effect == 2) label = "🫧✨🫧";
        else if (effect == 4) label = "🎉🎊";
        else if (effect == 5) label = "❤️💖";
        else label = "⚡⚡";

        TextView tv = new TextView(this);
        tv.setText(label);
        tv.setTextSize(effect == 0 ? 34 : 24);
        tv.setTextColor(Color.WHITE);
        tv.setGravity(Gravity.CENTER);
        if (effect == 0) tv.setBackgroundColor(Color.parseColor("#00c853"));

        PopupWindow pw = new PopupWindow(tv, dp(80), dp(64), false);
        pw.setBackgroundDrawable(
            new android.graphics.drawable.ColorDrawable(Color.TRANSPARENT));
        pw.showAtLocation(rootView, Gravity.NO_GRAVITY,
            loc[0] + b.getWidth() / 2 - dp(40), loc[1] - dp(66));

        tv.setScaleX(0.4f);
        tv.setScaleY(0.4f);
        tv.animate().scaleX(1.3f).scaleY(1.3f).translationY(-dp(24)).alpha(0f)
            .setDuration(450).start();
        handler.postDelayed(pw::dismiss, 470);
    }

    private class RippleView extends View {
        private float radius = 4;
        private final Paint paint = new Paint();

        RippleView() {
            super(SayuniKeyboardService.this);
            paint.setStyle(Paint.Style.STROKE);
            paint.setStrokeWidth(dp(3));
            paint.setColor(Color.parseColor("#00e5ff"));
            handler.post(new Runnable() {
                @Override
                public void run() {
                    radius += dp(4);
                    invalidate();
                    if (radius < dp(44)) handler.postDelayed(this, 30);
                }
            });
        }

        @Override
        protected void onDraw(Canvas canvas) {
            super.onDraw(canvas);
            canvas.drawCircle(getWidth() / 2f, getHeight() / 2f, radius, paint);
            paint.setAlpha(120);
            canvas.drawCircle(getWidth() / 2f, getHeight() / 2f, radius * 0.65f, paint);
            paint.setAlpha(255);
        }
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
        int alpha = prefs().getInt("wallPercent", 100) * 255 / 100;
        int w = getResources().getDisplayMetrics().widthPixels;
        int h = dp(360);

        Bitmap canvasBmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(canvasBmp);
        c.drawColor(Color.parseColor("#0f172a"));
        Paint paint = new Paint();
        paint.setAlpha(alpha);
        paint.setFilterBitmap(true);

        float scale = Math.max((float) w / bmp.getWidth(),
                               (float) h / bmp.getHeight());
        int dw = (int) (bmp.getWidth() * scale);
        int dh = (int) (bmp.getHeight() * scale);
        Bitmap scaled = Bitmap.createScaledBitmap(bmp, dw, dh, true);
        c.drawBitmap(scaled, (w - dw) / 2f, (h - dh) / 2f, paint);

        root.setBackground(new BitmapDrawable(getResources(), canvasBmp));
    }

    private void applyStyle() {
        int shape = prefs().getInt("keyShape", 2);
        int font = prefs().getInt("font", 0);
        boolean hasWall = new File(getFilesDir(), "wallpaper.jpg").exists();

        Typeface tf;
        if (font == 1) tf = Typeface.create(Typeface.SERIF, Typeface.ITALIC);
        else if (font == 2) tf = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD);
        else if (font == 3) tf = Typeface.create(Typeface.MONOSPACE, Typeface.NORMAL);
        else tf = Typeface.DEFAULT;

        for (Button b : allKeys) {
            b.setTypeface(tf);
            b.setElevation(0);
            b.setStateListAnimator(null);
            if (b == translateBtn) {
                b.setBackground(MainActivity.shapeDrawable(
                    shape, Color.parseColor("#00c853")));
            } else if (hasWall) {
                b.setBackground(MainActivity.shapeDrawable(
                    shape, Color.argb(140, 30, 41, 59)));
            } else {
                b.setBackground(MainActivity.shapeDrawable(
                    shape, Color.parseColor("#1e293b")));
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
        b.setElevation(0);
        b.setStateListAnimator(null);
        LinearLayout.LayoutParams p =
            new LinearLayout.LayoutParams(0, dp(heightDp), weight);
        p.setMargins(dp(2), dp(2), dp(2), dp(2));
        b.setLayoutParams(p);
        b.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_DOWN) showEffect(b);
            return false;
        });
        allKeys.add(b);
        return b;
    }

    private void type(String s) {
        InputConnection ic = getCurrentInputConnection();
        if (ic != null) {
            ic.commitText(s, 1);
            updateSuggestions();
        }
    }

    private void resetTranslateBtn() {
        translateBtn.setText(swToEn ? "🌍 SW → EN" : "🌍 EN → SW");
    }

    private void translate() {
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        CharSequence before = ic.getTextBeforeCursor(500, 0);
        if (before == null || before.toString().trim().isEmpty()) {
            Toast.makeText(this, "Andika kwanza, kisha gusa 🌍",
                Toast.LENGTH_SHORT).show();
            return;
        }
        String text = before.toString();
        translateBtn.setText("⏳ Inatafsiri...");

        new Thread(() -> {
            try {
                URL url = new URL("https://sayuni-voice.vercel.app/api/translate");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setRequestProperty("Content-Type", "application/json");
                conn.setDoOutput(true);
                conn.setConnectTimeout(20000);
                conn.setReadTimeout(30000);

                JSONObject body = new JSONObject();
                body.put("text", text);
                body.put("from", swToEn ? "sw" : "en");
                body.put("to", swToEn ? "en" : "sw");

                OutputStream os = conn.getOutputStream();
                os.write(body.toString().getBytes(StandardCharsets.UTF_8));
                os.close();

                int code = conn.getResponseCode();
                InputStream is = code == 200
                    ? conn.getInputStream() : conn.getErrorStream();
                BufferedReader reader = new BufferedReader(
                    new InputStreamReader(is, StandardCharsets.UTF_8));
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) sb.append(line);

                if (code != 200) {
                    handler.post(() -> {
                        translateBtn.setText("❌ " + code);
                        handler.postDelayed(this::resetTranslateBtn, 4000);
                    });
                    return;
                }

                String translated =
                    new JSONObject(sb.toString()).optString("translated", "");
                if (translated.isEmpty()) {
                    handler.post(() -> {
                        translateBtn.setText("❌ Hakuna tafsiri");
                        handler.postDelayed(this::resetTranslateBtn, 4000);
                    });
                    return;
                }

                handler.post(() -> {
                    InputConnection ic2 = getCurrentInputConnection();
                    if (ic2 != null) {
                        ic2.deleteSurroundingText(text.length(), 0);
                        ic2.commitText(translated, 1);
                    }
                    resetTranslateBtn();
                    updateSuggestions();
                });
            } catch (Exception e) {
                handler.post(() -> {
                    translateBtn.setText("❌ Mtandao");
                    handler.postDelayed(this::resetTranslateBtn, 4000);
                });
            }
        }).start();
    }
}
