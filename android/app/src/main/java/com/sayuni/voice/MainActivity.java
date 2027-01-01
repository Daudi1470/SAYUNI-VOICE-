package com.sayuni.voice;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.view.inputmethod.InputMethodManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;

public class MainActivity extends Activity {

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
        hint.setText("\nKwenye keyboard: 🎨 hubadili mtindo wa batani, ✍️ hubadili mwandiko.");
        hint.setTextSize(15);
        layout.addView(hint);

        setContentView(scroll);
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
