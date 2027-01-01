package com.sayuni.voice;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.provider.Settings;
import android.view.inputmethod.InputMethodManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class MainActivity extends Activity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(60, 80, 60, 60);

        TextView title = new TextView(this);
        title.setText("⌨️ Sayuni Keyboard");
        title.setTextSize(28);
        layout.addView(title);

        TextView desc = new TextView(this);
        desc.setText("\nKeyboard yenye tafsiri, inafanya kazi kwenye app yoyote.\n\nHatua 1: Washa keyboard\nHatua 2: Ichague iwe keyboard yako\nHatua 3: Fungua WhatsApp, andika, bonyeza 🌍\n");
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

        setContentView(layout);
    }
}
