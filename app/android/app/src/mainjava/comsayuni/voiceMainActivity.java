package com.sayuni.voice;
import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.provider.Settings;
import android.view.inputmethod.InputMethodManager;
import android.widget.*;

public class MainActivity extends Activity {
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setPadding(48, 48, 48, 48);
        TextView t = new TextView(this);
        t.setText("Sayuni Keyboard\n\n1. Washa Sayuni Keyboard kwenye Settings\n2. Ichague kama keyboard yako\n3. Andika Kiswahili WhatsApp, bonyeza Tafsiri");
        t.setTextSize(18);
        l.addView(t);
        Button b1 = new Button(this);
        b1.setText("Washa Keyboard (Settings)");
        b1.setOnClickListener(v -> startActivity(new Intent(Settings.ACTION_INPUT_METHOD_SETTINGS)));
        l.addView(b1);
        Button b2 = new Button(this);
        b2.setText("Chagua Keyboard");
        b2.setOnClickListener(v -> ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).showInputMethodPicker());
        l.addView(b2);
        setContentView(l);
    }
}
