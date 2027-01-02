package com.sayuni.voice;

import android.Manifest;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.graphics.drawable.BitmapDrawable;
import android.inputmethodservice.InputMethodService;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.inputmethod.InputConnection;
import android.widget.Button;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.PopupWindow;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class SayuniKeyboardService extends InputMethodService {

    private boolean shift = false;
    private boolean capsLock = false;
    private long lastShiftTap = 0;
    private boolean symbolsMode = false;
    private boolean symbolsPage2 = false;
    private boolean emojiMode = false;
    private boolean clipMode = false;
    private int emojiCat = 0;
    private boolean swToOther = true;
    private Button translateBtn;
    private Button shiftBtn;
    private View rootView;
    private SpeechRecognizer recognizer;
    private ClipboardManager clipboard;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final List<Button> allKeys = new ArrayList<>();
    private final List<Button> barBtns = new ArrayList<>();
    private final List<Button> letterBtns = new ArrayList<>();
    private final List<String> barItems = new ArrayList<>();
    private int barMode = 0;

    private final String[] rows = {"1234567890","qwertyuiop","asdfghjkl","zxcvbnm"};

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

    private final String[] emojiCats =
        {"😀","❤️","🌹","💌","🏳️","🕌","◆","🎉","🐶","🍎","⚽","🚗","🎵","👕","🧎","🏠","🏃","👨‍👩‍👧"};
    private final String[][] emojis = {
        ("😀 😁 😂 🤣 😃 😄 😅 😆 😉 😊 😋 😎 😍 😘 🥰 😗 😙 😚 🙂 🤗 🤩 🤔 🤨 😐 " +
         "😑 😶 🙄 😏 😣 😥 😮 🤐 😯 😪 😫 😴 😌 😛 😜 😝 🤤 😒 😓 😔 😕 🙃 🤑 " +
         "😲 ☹️ 🙁 😖 😞 😟 😤 😢 😭 😦 😧 😨 😩 🤯 😬 😰 😱 🥵 🥶 😳 🤪 😵 🥴 " +
         "😡 😠 🤬 😷 🤒 🤕 🤢 🤮 🤧 😇 🥳 🥺 🤠 🤡 🤥 🤫 🤭 🧐 🤓 😈 👿 👹 👺 💀 👻 👽 🤖 💩").split(" "),
        ("❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💖 💗 💓 💞 💕 💌 💘 💝 💟 ♥️ ❣️ 💔 ❤️‍🔥 ❤️‍🩹 🫶 " +
         "💋 💑 👩‍❤️‍👨 👨‍❤️‍👨 👩‍❤️‍👩 💏 👫 👬 👭 🥰 😍 😘 🌹 💐 🎁 🍫 🧸 💍 👑 ✨").split(" "),
        ("🌹 🌷 🌸 🌺 🌻 🌼 💐 🌿 🍀 🌴 🌲 🌳 🍃 🍂 🌾 🌵 🪷 🪻 💮 🏵️ 🌰 🍁 🍄 🌍 " +
         "🌱 ☘️ 🎍 🎋 🌞 🌝 🌛 🌜 🌚 🌕 🌖 🌗 🌘 🌑 🌒 🌓 🌔 🌙 🌎 🌏 ⭐ 🌟 💫 ✨ ⚡ ☄️ 💥 🔥 🌪️ 🌈 ☀️ 🌤️ ⛅ 🌥️ ☁️ 🌦️ 🌧️ ⛈️ 🌩️ 🌨️ ❄️ ☃️ ⛄ 🌬️ 💨 💧 💦 ☔ ☂️ 🌊 🌫️").split(" "),
        null,
        ("🇹🇿 🇰🇪 🇺🇬 🇷🇼 🇧🇮 🇨🇩 🇿🇲 🇲🇼 🇲🇿 🇿🇦 🇳🇬 🇬🇭 🇪🇹 🇸🇴 🇸🇩 🇪🇬 🇲🇦 🇩🇿 🇹🇳 🇱🇾 " +
         "🇦🇴 🇨🇲 🇨🇮 🇸🇳 🇲🇱 🇧🇫 🇳🇪 🇹🇩 🇿🇼 🇧🇼 🇳🇦 🇲🇬 🇸🇨 🇲🇺 🇰🇲 🇩🇯 🇪🇷 🇸🇸 🇨🇫 🇬🇦 " +
         "🇺🇸 🇬🇧 🇨🇦 🇫🇷 🇩🇪 🇮🇹 🇪🇸 🇵🇹 🇳🇱 🇧🇪 🇨🇭 🇦🇹 🇸🇪 🇳🇴 🇩🇰 🇫🇮 🇮🇪 🇵🇱 🇬🇷 🇹🇷 " +
         "🇷🇺 🇺🇦 🇸🇦 🇦🇪 🇶🇦 🇰🇼 🇴🇲 🇾🇪 🇮🇶 🇮🇷 🇮🇱 🇵🇸 🇯🇴 🇱🇧 🇸🇾 🇵🇰 🇮🇳 🇧🇩 🇱🇰 🇳🇵 " +
         "🇨🇳 🇯🇵 🇰🇷 🇮🇩 🇲🇾 🇸🇬 🇹🇭 🇻🇳 🇵🇭 🇦🇺 🇳🇿 🇧🇷 🇦🇷 🇲🇽 🇨🇱 🇨🇴 🇵🇪 🇻🇪 🇨🇺 🇯🇲 " +
         "🏳️ 🏴 🏁 🚩 🏳️‍🌈 🏴‍☠️").split(" "),
        ("☪️ ✝️ ✡️ 🕉️ ☸️ 🔯 🕎 ☦️ 🛐 ⛪ 🕌 🕍 🛕 ⛩️ 📿 🙏 🤲 🧕 👳 🧔 👼 🕊️ " +
         "☪ ✝ ☦ ☯ ☸ ✡ ☮ ♰ ♱ ⚜ 🔱 🕯️ 🪔 📖 📜 💒 🕋 🌙 ⭐ ☀️").split(" "),
        ("● ○ ■ □ ▲ △ ▼ ▽ ◆ ◇ ★ ☆ ♥ ♠ ♣ ♦ ⬟ ⬢ ⬤ ⬛ ⬜ 🟥 🟧 🟨 🟩 🟦 🟪 🟫 " +
         "🔴 🟠 🟡 🟢 🔵 🟣 🟤 ⚫ ⚪ 🔶 🔷 🔸 🔹 🔺 🔻 💠 🔘 🔳 🔲 ▪️ ▫️ ◾ ◽ ◼️ ◻️ " +
         "☮️ ♈ ♉ ♊ ♋ ♌ ♍ ♎ ♏ ♐ ♑ ♒ ♓ 🆔 ⚛️ ☢️ ☣️ 📴 📳 ✴️ 🆚 💮 🈴 🈵 🈹 🈲 🅰️ 🅱️ 🆎 🆑 🅾️ 🆘 ❌ ⭕ 🛑 ⛔ 📛 🚫 💯 💢 ♨️ 🚷 🚯 🚳 🚱 🔞 📵 🚭 ❗ ❕ ❓ ❔ ‼️ ⁉️ 🔅 🔆 〽️ ⚠️ 🚸 🔱 ⚜️ 🔰 ♻️ ✅ 💹 ❇️ ✳️ ❎ 🌐 Ⓜ️ 🌀 💤 🏧 🚾 ♿ 🅿️ 🛂 🛃 🛄 🛅 🚹 🚺 🚼 🚻 🚮 🎦 📶 🔣 ℹ️ 🔤 🔡 🔠 🆖 🆗 🆙 🆒 🆕 🆓 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ 🔟 🔢 #️⃣ *️⃣ ▶️ ⏸️ ⏯️ ⏹️ ⏺️ ⏭️ ⏮️ ⏩ ⏪ ⏫ ⏬ ◀️ 🔼 🔽 ➡️ ⬅️ ⬆️ ⬇️ ↗️ ↘️ ↙️ ↖️ ↕️ ↔️ ↪️ ↩️ ⤴️ ⤵️ 🔀 🔁 🔂 🔄 🔃 ➕ ➖ ➗ ✖️ ♾️ 💲 💱 ™️ ©️ ®️ 〰️ ➰ ➿ ✔️ ☑️").split(" "),
        ("🎉 🎊 🎂 🎁 🎈 🥳 👏 🙏 👍 👎 🔥 ✨ ⭐ 💫 🎶 🎵 💃 🕺 🏆 👑 💎 🚀 🌈 ☀️ 🌙 " +
         "🎄 🎃 🎆 🎇 🧨 🎋 🎍 🎎 🎏 🎐 🎑 🧧 🎀 🎗️ 🎟️ 🎫 🎖️ 🏅 🥇 🥈 🥉 ⚽ ⚾ 🥎 🏀 🏐 🏈 🏉 🎾 🥏 🎳 🏏 🏑 🏒 🥍 🏓 🏸 🥊 🥋 🥅 ⛳ ⛸️ 🎣 🤿 🎽 🎿 🛷 🥌 🎯 🪀 🪁 🎱 🔮 🪄 🎮 🕹️ 🎰 🎲 🧩 🧸 🪅 🪆 ♠️ ♥️ ♦️ ♣️ ♟️ 🃏 🀄 🎴 🎭 🖼️ 🎨 🧵 🪡 🧶 🪢").split(" "),
        ("🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦆 🦅 🦉 🦋 🐝 🐢 " +
         "🐺 🐗 🐴 🦄 🪱 🐛 🐌 🐞 🐜 🪰 🪲 🪳 🦟 🦗 🕷️ 🕸️ 🦂 🐍 🦎 🦖 🦕 🐙 🦑 🦐 🦞 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🦭 🐊 🐅 🐆 🦓 🦍 🦧 🦣 🐘 🦛 🦏 🐪 🐫 🦒 🦘 🦬 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🦮 🐈 🪶 🐓 🦃 🦤 🦚 🦜 🦢 🦩 🕊️ 🐇 🦝 🦨 🦡 🦫 🦦 🦥 🐁 🐀 🐿️ 🦔").split(" "),
        ("🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥥 🥑 🍅 🥕 🌽 🍞 🧀 🍗 🍕 🍔 🍟 " +
         "🍏 🍈 🥝 🫒 🍆 🥔 🌶️ 🫑 🥒 🥬 🥦 🧄 🧅 🍄 🥜 🌰 🥐 🥖 🫓 🥨 🥯 🥞 🧇 🍖 🥩 🥓 🌭 🥪 🌮 🌯 🫔 🥙 🧆 🥚 🍳 🥘 🍲 🫕 🥣 🥗 🍿 🧈 🧂 🥫 🍱 🍘 🍙 🍚 🍛 🍜 🍝 🍠 🍢 🍣 🍤 🍥 🥮 🍡 🥟 🥠 🥡 🦀 🦞 🦐 🦑 🦪 🍦 🍧 🍨 🍩 🍪 🎂 🍰 🧁 🥧 🍫 🍬 🍭 🍮 🍯 🍼 🥛 ☕ 🫖 🍵 🍶 🍾 🍷 🍸 🍹 🍺 🍻 🥂 🥃 🥤 🧋 🧃 🧉 🧊 🥢 🍽️ 🍴 🥄 🔪 🏺").split(" "),
        ("⚽ 🏀 🏈 ⚾ 🎾 🏐 🏉 🎱 🏓 🏸 🥊 🏆 🥇 🥈 🥉 🏅 🎖️ 🏵️ 🎗️ 🎫 🎟️ 🎪 🤹 🎭 🩰 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🪘 🎷 🎺 🪗 🎸 🪕 🎻 🎲 ♟️ 🎯 🎳 🎮 🎰 🧩").split(" "),
        ("🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🏍️ 🛵 🚲 🛴 🛹 🛼 🚏 🛣️ 🛤️ 🛢️ ⛽ 🚨 🚥 🚦 🛑 🚧 ⚓ ⛵ 🛶 🚤 🛳️ ⛴️ 🛥️ 🚢 ✈️ 🛩️ 🛫 🛬 🪂 💺 🚁 🚟 🚠 🚡 🛰️ 🚀 🛸 🛎️ 🧳 ⌛ ⏳ ⌚ ⏰ ⏱️ ⏲️ 🕰️ 🕛 🕧 🕐 🕜 🕑 🕝 🕒 🕞 🕓 🕟 🕔 🕠 🕕 🕡 🕖 🕢 🕗 🕣 🕘 🕤 🕙 🕥 🕚 🕦 🌑 🌒 🌓 🌔 🌕 🌖 🌗 🌘 🌙 🌚 🌛 🌜 🌡️ ☀️ 🌝 🌞 🪐 ⭐ 🌟 🌠 🌌 ☁️ ⛅ ⛈️ 🌤️ 🌥️ 🌦️ 🌧️ 🌨️ 🌩️ 🌪️ 🌫️ 🌬️ 🌀 🌈 🌂 ☂️ ☔ ⛱️ ⚡ ❄️ ☃️ ⛄ ☄️ 🔥 💧 🌊").split(" "),
        ("🎵 🎶 🎼 🎤 🎧 📻 🎷 🪗 🎸 🎹 🎺 🎻 🪕 🥁 🪘 📯 🔔 🔕 📣 📢 💬 💭 🗯️ ♠️ ♣️ ♥️ ♦️ 🃏 🀄 🎴 🕐 🕑 🕒 🕓 🕔 🕕 🕖 🕗 🕘 🕙 🕚 🕛").split(" "),
        ("👕 👖 👗 👘 🥻 🩱 🩲 🩳 👙 👚 👛 👜 👝 🛍️ 🎒 🩴 👞 👟 🥾 🥿 👠 👡 🩰 👢 👑 👒 🎩 🎓 🧢 🪖 ⛑️ 📿 💄 💍 💎 🔇 🔈 🔉 🔊 📢 📣 📯 🔔 🔕 🎼 🎵 🎶 🎙️ 🎚️ 🎛️ 🎤 🎧 📻 🎷 🪗 🎸 🎹 🎺 🎻 🪕 🥁 🪘 📱 📲 ☎️ 📞 📟 📠 🔋 🪫 🔌 💻 🖥️ 🖨️ ⌨️ 🖱️ 🖲️ 💽 💾 💿 📀 🧮 🎥 🎞️ 📽️ 🎬 📺 📷 📸 📹 📼 🔍 🔎 🕯️ 💡 🔦 🏮 🪔 📔 📕 📖 📗 📘 📙 📚 📓 📒 📃 📜 📄 📰 🗞️ 📑 🔖 🏷️ 💰 🪙 💴 💵 💶 💷 💸 💳 🧾 💹 ✉️ 📧 📨 📩 📤 📥 📦 📫 📪 📬 📭 📮 📯 📊 📈 📉 🗒️ 🗓️ 📆 📅 🗑️ 📇 🗃️ 🗳️ 🗄️ 📋 📁 📂 🗂️ 🔖 🧷 🔗 📎 🖇️ 📐 📏 📌 📍 ✂️ 🖊️ 🖋️ ✒️ 🖌️ 🖍️ 📝 ✏️ 🔏 🔐 🔒 🔓").split(" "),
        ("🧎 🧎‍♂️ 🧎‍♀️ 🙏 🤲 🧕 👳 👳‍♂️ 👳‍♀️ 🧔 👼 🕊️ 🛐 ☪️ ✝️ ✡️ 🕉️ ☸️ 📿 🕌 ⛪ 🕍 🛕 ⛩️ 🕋 " +
         "🙇 🙇‍♂️ 🙇‍♀️ 👐 🫶 👏 🙌 👱‍♀️ 👱 👱‍♂️ 👨‍🦰 👩‍🦰 👨‍🦱 👩‍🦱 👨‍🦳 👩‍🦳 👨‍🦲 👩‍🦲 🧔‍♂️ 🧔‍♀️ 👴 👵 🧓 👲 🤵 🤵‍♂️ 🤵‍♀️ 👰 👰‍♂️ 👰‍♀️ 🤰 🫃 🫄 🤱 👩‍🍼 👨‍🍼 🧑‍🍼 🎅 🤶 🧑‍🎄 🦸 🦸‍♂️ 🦸‍♀️ 🦹 🦹‍♂️ 🦹‍♀️ 🧙 🧙‍♂️ 🧙‍♀️ 🧚 🧚‍♂️ 🧚‍♀️ 🧛 🧛‍♂️ 🧛‍♀️ 🧜 🧜‍♂️ 🧜‍♀️ 🧝 🧝‍♂️ 🧝‍♀️ 🧞 🧞‍♂️ 🧞‍♀️ 🧟 🧟‍♂️ 🧟‍♀️ 🧌").split(" "),
        ("🏠 🏡 🏢 🏣 🏤 🏥 🏦 🏨 🏩 🏪 🏫 🏬 🏭 🏯 🏰 💒 🗼 🗽 ⛪ 🕌 🛕 🕍 ⛩️ 🕋 ⛲ ⛺ 🌁 🌃 🏙️ 🌄 🌅 🌆 🌇 🌉 ♨️ 🎠 🎡 🎢 💈 🎪 " +
         "🏘️ 🏚️ 🚂 🚃 🚄 🚅 🚆 🚇 🚈 🚉 🚊 🚝 🚞 🚋 🚌 🚍 🚎 🚐 🚑 🚒 🚓 🚔 🚕 🚖 🚗 🚘 🚙 🛻 🚚 🚛 🚜 🏎️ 🏍️ 🛵 🦽 🦼 🛺 🚲 🛴 🛹 🛼 🚏 🛣️ 🛤️ 🛢️ ⛽ 🚨 🚥 🚦 🛑 🚧 ⚓ 🛟 ⛵ 🛶 🚤 🛳️ ⛴️ 🛥️ 🚢 ✈️ 🛩️ 🛫 🛬 🪂 💺 🚁 🚟 🚠 🚡 🛰️ 🚀 🛸").split(" "),
        ("🏃 🏃‍♂️ 🏃‍♀️ 🚶 🚶‍♂️ 🚶‍♀️ 🧍 🧍‍♂️ 🧍‍♀️ 🧎 🏋️ 🏋️‍♂️ 🏋️‍♀️ 🤸 🤸‍♂️ 🤸‍♀️ 🤾 🤾‍♂️ 🤾‍♀️ ⛹️ ⛹️‍♂️ ⛹️‍♀️ 🤺 🏇 🧘 🧘‍♂️ 🧘‍♀️ 🏄 🏄‍♂️ 🏄‍♀️ 🏊 🏊‍♂️ 🏊‍♀️ 🚣 🚣‍♂️ 🚣‍♀️ 🧗 🧗‍♂️ 🧗‍♀️ 🚴 🚴‍♂️ 🚴‍♀️ 🚵 🚵‍♂️ 🚵‍♀️ 🤼 🤼‍♂️ 🤼‍♀️ 🤽 🤽‍♂️ 🤽‍♀️ 🏌️ 🏌️‍♂️ 🏌️‍♀️ " +
         "⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🪃 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🛷 ⛸️ 🥌 🎿 ⛷️ 🏂 🪂 🏆 🥇 🥈 🥉 🏅 🎖️ 🏵️ 🎗️ 🎫 🎟️").split(" "),
        ("👨‍👩‍👧 👨‍👩‍👦 👨‍👩‍👧‍👦 👨‍👩‍👦‍👦 👨‍👩‍👧‍👧 👨‍👨‍👧 👨‍👨‍👦 👩‍👩‍👧 👩‍👩‍👦 👨‍👧 👨‍👦 👩‍👧 👩‍👦 👶 🧒 👦 👧 🧑 👱 👨 🧔 👩 🧓 👴 👵 🙍 🙍‍♂️ 🙍‍♀️ 🙎 🙎‍♂️ 🙎‍♀️ 🙅 🙅‍♂️ 🙅‍♀️ 🙆 🙆‍♂️ 🙆‍♀️ 💁 💁‍♂️ 💁‍♀️ 🙋 🙋‍♂️ 🙋‍♀️ 🧏 🧏‍♂️ 🧏‍♀️ 🙇 🙇‍♂️ 🙇‍♀️ 🤦 🤦‍♂️ 🤦‍♀️ 🤷 🤷‍♂️ 🤷‍♀️ " +
         "👮 👮‍♂️ 👮‍♀️ 🕵️ 🕵️‍♂️ 🕵️‍♀️ 💂 💂‍♂️ 💂‍♀️ 🥷 👷 👷‍♂️ 👷‍♀️ 🫅 🤴 👸 👳 👳‍♂️ 👳‍♀️ 👲 🧕 🤵 🤵‍♂️ 🤵‍♀️ 👰 👰‍♂️ 👰‍♀️ 🤰 🫃 🫄 🤱 👩‍🍼 👨‍🍼 🧑‍🍼 👼 🎅 🤶 🧑‍🎄 🦸 🦹 🧙 🧚 🧛 🧜 🧝 🧞 🧟 🧌 💆 💆‍♂️ 💆‍♀️ 💇 💇‍♂️ 💇‍♀️ 🚶 🧍 🧎 🏃 💃 🕺 🕴️ 👯 👯‍♂️ 👯‍♀️ 🧖 🧖‍♂️ 🧖‍♀️ 🧗 🧗‍♂️ 🧗‍♀️ 🤺 🏇 ⛷️ 🏂 🏌️ 🏄 🚣 🏊 ⛹️ 🏋️ 🚴 🚵 🤸 🤼 🤽 🤾 🤹 🧘 🛀 🛌 👭 👫 👬 💏 💑 👪 🗣️ 👤 👥 🫂 👣").split(" ")
    };
    private final String[] stickers = {
        "🌹❤️🌹", "💐💖💐", "🌸🥰🌸", "(づ｡◕‿‿◕｡)づ", "♡(˃͈ દ ˂͈ ༶ )",
        "🌹 Nakupenda 🌹", "💌 Kwa ajili yako 💌", "🌷❤️🌷", "(♡˙︶˙♡)",
        "✿◕ ‿ ◕✿", "🌺💕🌺", "💖🌹💖", "(◕‿◕)♡", "🌻☀️🌻",
        "❤️🌹❤️🌹❤️", "💐 Asante sana 💐", "(˘³˘)♥", "🌸💗🌸💗🌸",
        "🫶🌹🫶", "💝🌷💝", "(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧", "🌹✨🌹✨🌹",
        "💕🌺💕", "🥰🌹🥰", "🕌🤲🕌", "✝️🙏✝️", "🇹🇿❤️🇹🇿",
        "🌙⭐ Ramadhan Kareem", "🎄✨ Merry Christmas", "🕊️ Amani 🕊️"
    };

    private final String[] langCodes = {"en","ar","fr","es","zh","pt","de","hi"};
    private final String[] langNames = {"EN","AR","FR","ES","ZH","PT","DE","HI"};

    private final int[] keyColors = {
        Color.parseColor("#1e293b"), Color.parseColor("#14532d"),
        Color.parseColor("#713f12"), Color.parseColor("#831843"),
        Color.parseColor("#312e81"), Color.parseColor("#7c2d12"),
        Color.parseColor("#134e4a"), Color.parseColor("#3b0764")
    };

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

    private static final Map<String,String> OFFLINE = new HashMap<>();
    private static final Map<String,String> PHRASES = new HashMap<>();
    static {
        String[][] phrases = {
            {"habari yako","how are you"},{"habari za asubuhi","good morning"},
            {"habari za mchana","good afternoon"},{"habari za jioni","good evening"},
            {"usiku mwema","good night"},{"asante sana","thank you very much"},
            {"karibu sana","you are very welcome"},{"samahani sana","I am very sorry"},
            {"pole sana","I am so sorry"},{"hongera sana","many congratulations"},
            {"siku njema","have a good day"},{"wiki njema","have a good week"},
            {"safari njema","have a good journey"},{"kazi njema","good work"},
            {"chakula kitamu","delicious food"},{"maji ya kunywa","drinking water"},
            {"nyumba yangu","my house"},{"nyumba yako","your house"},
            {"rafiki yangu","my friend"},{"rafiki yako","your friend"},
            {"familia yangu","my family"},{"jina langu ni","my name is"},
            {"jina lako nani","what is your name"},{"unatoka wapi","where are you from"},
            {"ninatoka tanzania","I am from Tanzania"},{"unaishi wapi","where do you live"},
            {"ninaishi dar es salaam","I live in Dar es Salaam"},
            {"unaenda wapi","where are you going"},{"ninakwenda nyumbani","I am going home"},
            {"ninakwenda kazini","I am going to work"},{"ninakwenda sokoni","I am going to the market"},
            {"ninakwenda kanisani","I am going to church"},{"ninakwenda msikitini","I am going to the mosque"},
            {"nitakuja kesho","I will come tomorrow"},{"utakuja lini","when will you come"},
            {"tutaonana kesho","see you tomorrow"},{"tutaonana baadaye","see you later"},
            {"nakupenda sana","I love you so much"},{"nakukumbuka sana","I miss you so much"},
            {"Mungu akubariki","God bless you"},{"Mungu ni mwema","God is good"},
            {"Yesu anakupenda","Jesus loves you"},{"amani ya Bwana","peace of the Lord"},
            {"bei gani","how much is it"},{"bei ni ngapi","what is the price"},
            {"ni ghali sana","it is very expensive"},{"punguza bei","reduce the price"},
            {"nataka kununua","I want to buy"},{"nataka kuuza","I want to sell"},
            {"tuma pesa","send money"},{"pokea pesa","receive money"},
            {"nipigie simu","call me"},{"nitakupigia simu","I will call you"},
            {"tuma ujumbe","send a message"},{"soma ujumbe","read the message"},
            {"sielewi","I do not understand"},{"naelewa","I understand"},
            {"sijui","I do not know"},{"najua","I know"},
            {"naomba msaada","I need help"},{"unaweza kunisaidia","can you help me"},
            {"subiri kidogo","wait a little"},{"haraka haraka","hurry up"},
            {"pole pole","slowly"},{"sawa sawa","okay okay"},
            {"hakuna shida","no problem"},{"hakuna matata","no worries"},
            {"mambo vipi","how are things"},{"poa sana","very cool"},
            {"freshi kabisa","totally fresh"},{"nipo salama","I am safe"},
            {"upo salama","are you safe"},{"nina njaa","I am hungry"},
            {"nina kiu","I am thirsty"},{"nimechoka sana","I am very tired"},
            {"nina furaha","I am happy"},{"nina huzuni","I am sad"},
            {"mwaka mpya","new year"},{"heri ya mwaka mpya","happy new year"},
            {"heri ya krismasi","merry christmas"},{"siku ya kuzaliwa","birthday"},
            {"heri ya siku ya kuzaliwa","happy birthday"}
        };
        for (String[] p : phrases) {
            PHRASES.put("sw:" + p[0].toLowerCase(), p[1]);
            PHRASES.put("en:" + p[1].toLowerCase(), p[0]);
        }
        String[][] pairs = {
            {"habari","hello"},{"asante","thank you"},{"karibu","welcome"},
            {"ndiyo","yes"},{"hapana","no"},{"tafadhali","please"},
            {"samahani","sorry"},{"pole","sorry"},{"hongera","congratulations"},
            {"nzuri","good"},{"vizuri","well"},{"sana","very"},{"kidogo","little"},
            {"nyingi","many"},{"leo","today"},{"kesho","tomorrow"},{"jana","yesterday"},
            {"sasa","now"},{"baadaye","later"},{"asubuhi","morning"},
            {"mchana","afternoon"},{"jioni","evening"},{"usiku","night"},
            {"rafiki","friend"},{"ndugu","brother"},{"dada","sister"},
            {"kaka","brother"},{"mama","mother"},{"baba","father"},
            {"mtoto","child"},{"familia","family"},{"nyumbani","home"},
            {"kazini","work"},{"shuleni","school"},{"sokoni","market"},
            {"kanisani","church"},{"msikitini","mosque"},{"maji","water"},
            {"chakula","food"},{"pesa","money"},{"simu","phone"},{"gari","car"},
            {"safari","journey"},{"kazi","work"},{"biashara","business"},
            {"bei","price"},{"tuma","send"},{"pokea","receive"},{"angalia","look"},
            {"sikiliza","listen"},{"sema","say"},{"andika","write"},{"soma","read"},
            {"nenda","go"},{"njoo","come"},{"kaa","sit"},{"lala","sleep"},
            {"amka","wake up"},{"kula","eat"},{"kunywa","drink"},{"penda","love"},
            {"furaha","happiness"},{"amani","peace"},{"baraka","blessing"},
            {"Mungu","God"},{"maombi","prayers"},{"neno","word"},{"kweli","truth"},
            {"upendo","love"},{"imani","faith"},{"tumaini","hope"},{"neema","grace"},
            {"mimi","I"},{"wewe","you"},{"yeye","he"},{"sisi","we"},{"wao","they"},
            {"hapa","here"},{"pale","there"},{"wapi","where"},{"lini","when"},
            {"nani","who"},{"nini","what"},{"lakini","but"},{"pia","also"},
            {"nakupenda","I love you"},{"kwaheri","goodbye"},
            {"nyumba","house"},{"chumba","room"},{"mlango","door"},{"dirisha","window"},
            {"meza","table"},{"kiti","chair"},{"kitanda","bed"},{"jiko","kitchen"},
            {"choo","toilet"},{"bafu","bathroom"},{"ukuta","wall"},{"paa","roof"},
            {"shule","school"},{"mwalimu","teacher"},{"mwanafunzi","student"},
            {"kitabu","book"},{"kalenda","calendar"},{"saa","clock"},{"dakika","minute"},
            {"wiki","week"},{"mwezi","month"},{"mwaka","year"},{"siku","day"},
            {"jumatatu","monday"},{"jumanne","tuesday"},{"jumatano","wednesday"},
            {"alhamisi","thursday"},{"ijumaa","friday"},{"jumamosi","saturday"},
            {"jumapili","sunday"},{"januari","january"},{"februari","february"},
            {"machi","march"},{"aprili","april"},{"mei","may"},{"juni","june"},
            {"julai","july"},{"agosti","august"},{"septemba","september"},
            {"oktoba","october"},{"novemba","november"},{"desemba","december"},
            {"moja","one"},{"mbili","two"},{"tatu","three"},{"nne","four"},
            {"tano","five"},{"sita","six"},{"saba","seven"},{"nane","eight"},
            {"tisa","nine"},{"kumi","ten"},{"ishirini","twenty"},{"thelathini","thirty"},
            {"arobaini","forty"},{"hamsini","fifty"},{"sitini","sixty"},
            {"sabini","seventy"},{"themanini","eighty"},{"tisini","ninety"},
            {"mia","hundred"},{"elfu","thousand"},{"milioni","million"},
            {"mkate","bread"},{"wali","rice"},{"ugali","ugali"},{"nyama","meat"},
            {"samaki","fish"},{"kuku","chicken"},{"mayai","eggs"},{"maziwa","milk"},
            {"chai","tea"},{"kahawa","coffee"},{"sukari","sugar"},{"chumvi","salt"},
            {"mafuta","oil"},{"matunda","fruits"},{"mboga","vegetables"},
            {"ndizi","banana"},{"embe","mango"},{"machungwa","oranges"},
            {"tufaha","apple"},{"zabibu","grapes"},{"tikiti","watermelon"},
            {"nyanya","tomato"},{"kitunguu","onion"},{"viazi","potatoes"},
            {"maharage","beans"},{"mchele","rice"},{"unga","flour"},
            {"nguo","clothes"},{"shati","shirt"},{"suruali","trousers"},
            {"gauni","dress"},{"viatu","shoes"},{"kofia","hat"},{"mkoba","bag"},
            {"pete","ring"},{"mkufu","necklace"},
            {"kichwa","head"},{"macho","eyes"},{"masikio","ears"},{"pua","nose"},
            {"mdomo","mouth"},{"meno","teeth"},{"ulimi","tongue"},{"shingo","neck"},
            {"mabega","shoulders"},{"mikono","hands"},{"miguu","legs"},
            {"moyo","heart"},{"damu","blood"},{"ngozi","skin"},{"nywele","hair"},
            {"tumbo","stomach"},{"mgongo","back"},{"kifua","chest"},
            {"hospitali","hospital"},{"daktari","doctor"},{"muuguzi","nurse"},
            {"dawa","medicine"},{"mgonjwa","patient"},{"ugonjwa","disease"},
            {"homa","fever"},{"maumivu","pain"},{"jeraha","wound"},
            {"barabara","road"},{"mji","town"},{"jiji","city"},{"kijiji","village"},
            {"nchi","country"},{"dunia","world"},{"bahari","sea"},{"mto","river"},
            {"ziwa","lake"},{"mlima","mountain"},{"msitu","forest"},{"shamba","farm"},
            {"mti","tree"},{"ua","flower"},{"jua","sun"},{"nyota","star"},
            {"anga","sky"},{"mvua","rain"},{"upepo","wind"},
            {"moto","fire"},{"ardhi","land"},{"mchanga","sand"},{"jiwe","stone"},
            {"mbwa","dog"},{"paka","cat"},{"ngombe","cow"},{"mbuzi","goat"},
            {"kondoo","sheep"},{"farasi","horse"},{"punda","donkey"},
            {"nguruwe","pig"},{"bata","duck"},{"ndege","bird"},
            {"nyoka","snake"},{"simba","lion"},{"tembo","elephant"},
            {"twiga","giraffe"},{"pundamilia","zebra"},{"kiboko","hippopotamus"},
            {"mamba","crocodile"},{"tumbili","monkey"},{"sokwe","chimpanzee"},
            {"treni","train"},{"basi","bus"},{"baiskeli","bicycle"},
            {"pikipiki","motorcycle"},{"mashua","boat"},{"meli","ship"},
            {"uwanja","field"},{"soko","market"},{"duka","shop"},{"benki","bank"},
            {"ofisi","office"},{"hoteli","hotel"},{"mgahawa","restaurant"},
            {"kununua","buy"},{"kuuza","sell"},{"kulipa","pay"},{"kukopa","borrow"},
            {"kufanya","do"},{"kutengeneza","make"},{"kujenga","build"},
            {"kufungua","open"},{"kufunga","close"},{"kuanza","start"},
            {"kumaliza","finish"},{"kuendelea","continue"},{"kusimama","stop"},
            {"kutembea","walk"},{"kukimbia","run"},{"kuruka","jump"},
            {"kucheza","play"},{"kuimba","sing"},{"kucheka","laugh"},
            {"kulia","cry"},{"kutabasamu","smile"},{"kufikiria","think"},
            {"kujua","know"},{"kuelewa","understand"},{"kukumbuka","remember"},
            {"kusahau","forget"},{"kutaka","want"},{"kuhitaji","need"},
            {"kupenda","like"},{"kuchukia","hate"},{"kuogopa","fear"},
            {"kutumaini","hope"},{"kuamini","believe"},{"kuomba","pray"},
            {"kushukuru","thank"},{"kusamehe","forgive"},{"kusaidia","help"},
            {"kufundisha","teach"},{"kujifunza","learn"},
            {"kupumzika","rest"},{"kusafiri","travel"},{"kurudi","return"},
            {"kuondoka","leave"},{"kufika","arrive"},{"kuingia","enter"},
            {"kutoka","exit"},{"kupanda","climb"},{"kushuka","descend"},
            {"kubwa","big"},{"ndogo","small"},{"ndefu","long"},{"fupi","short"},
            {"mpya","new"},{"kuukuu","old"},{"nzito","heavy"},{"nyepesi","light"},
            {"haraka","fast"},{"polepole","slow"},{"ngumu","hard"},{"rahisi","easy"},
            {"muhimu","important"},{"hatari","dangerous"},{"salama","safe"},
            {"safi","clean"},{"chafu","dirty"},{"tamu","sweet"},{"chungu","bitter"},
            {"kali","hot"},{"baridi","cold"},{"joto","warm"},{"giza","dark"},
            {"mwanga","light"},{"nyekundu","red"},{"bluu","blue"},{"kijani","green"},
            {"njano","yellow"},{"nyeusi","black"},{"nyeupe","white"},
            {"kahawia","brown"},{"zambarau","purple"},{"waridi","pink"},
            {"dhahabu","gold"},{"fedha","silver"},{"shaba","copper"},
            {"kwa sababu","because"},{"kabla","before"},{"baada","after"},
            {"wakati","when"},{"mpaka","until"},{"tangu","since"},
            {"ingawa","although"},{"ikiwa","if"},{"au","or"},{"na","and"},
            {"bila","without"},{"pamoja","together"},{"pekee","alone"},
            {"juu","up"},{"chini","down"},{"ndani","inside"},{"nje","outside"},
            {"mbele","front"},{"nyuma","back"},{"kushoto","left"},{"kulia","right"},
            {"karibu","near"},{"mbali","far"},{"kati","middle"},
            {"yangu","my"},{"yako","your"},{"yake","his"},{"yetu","our"},
            {"yenu","your"},{"yao","their"},{"hii","this"},{"hiyo","that"},
            {"hizi","these"},{"hizo","those"},{"yote","all"},{"kila","every"},
            {"baadhi","some"},{"hakuna","none"},{"mtu","person"},{"watu","people"},
            {"mwanaume","man"},{"mwanamke","woman"},{"mvulana","boy"},
            {"msichana","girl"},{"mzee","elder"},
            {"kijana","youth"},{"mgeni","guest"},{"jirani","neighbour"},
            {"mchungaji","pastor"},{"padri","priest"},{"imamu","imam"},
            {"sheikh","sheikh"},{"askofu","bishop"},{"nabii","prophet"},
            {"malaika","angel"},{"shetani","devil"},{"roho","spirit"},
            {"mbinguni","heaven"},{"duniani","earth"},{"msalaba","cross"},
            {"biblia","bible"},{"qurani","quran"},{"kanisa","church"},
            {"msikiti","mosque"},{"ibada","worship"},{"sadaka","offering"},
            {"zaka","tithe"},{"funga","fast"},{"krismasi","christmas"},
            {"pasaka","easter"},{"ramadhani","ramadan"},{"eid","eid"}
        };
        for (String[] p : pairs) {
            OFFLINE.put("sw:" + p[0].toLowerCase(), p[1]);
            OFFLINE.put("en:" + p[1].toLowerCase(), p[0]);
        }
    }

    private final ClipboardManager.OnPrimaryClipChangedListener clipListener = () -> {
        String text = readClipboard();
        if (text == null || text.trim().isEmpty()) return;
        saveClip(text);
        if (rootView != null && !clipMode) {
            String firstLine = text.split("\n")[0];
            if (firstLine.length() > 30) firstLine = firstLine.substring(0, 30) + "…";
            barMode = 3;
            barItems.clear();
            barItems.add("📋 Umekopi: " + firstLine);
            refreshBar();
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        if (clipboard != null) clipboard.addPrimaryClipChangedListener(clipListener);
    }

    @Override
    public void onDestroy() {
        if (clipboard != null) clipboard.removePrimaryClipChangedListener(clipListener);
        if (recognizer != null) recognizer.destroy();
        super.onDestroy();
    }

    private SharedPreferences prefs() {
        return getSharedPreferences("sayuni", MODE_PRIVATE);
    }

    private int dp(int v) {
        return (int) (v * getResources().getDisplayMetrics().density);
    }

    private String otherLang() {
        return langCodes[prefs().getInt("langIdx", 0) % langCodes.length];
    }

    private String otherName() {
        return langNames[prefs().getInt("langIdx", 0) % langNames.length];
    }

    private void resetTranslateBtn() {
        translateBtn.setText(swToOther
            ? "🌍 SW → " + otherName()
            : "🌍 " + otherName() + " → SW");
    }

    @Override
    public View onCreateInputView() {
        allKeys.clear(); barBtns.clear(); letterBtns.clear();
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(3), dp(3), dp(3), dp(3));
        rootView = root;
        applyWallpaper(root);

        LinearLayout top = new LinearLayout(this);
        top.setOrientation(LinearLayout.HORIZONTAL);

        translateBtn = key("", 1.7f, 32);
        resetTranslateBtn();
        translateBtn.setOnClickListener(v -> translate());
        translateBtn.setOnLongClickListener(v -> { showLangMenu(); return true; });
        top.addView(translateBtn);

        Button dirBtn = key("⇄", 0.55f, 32);
        dirBtn.setOnClickListener(v -> { swToOther = !swToOther; resetTranslateBtn(); });
        dirBtn.setOnLongClickListener(v -> { showLangMenu(); return true; });
        top.addView(dirBtn);

        Button micBtn = key("🎤", 0.55f, 32);
        micBtn.setOnClickListener(v -> startVoice(micBtn));
        top.addView(micBtn);

        Button styleBtn = key("🎨", 0.55f, 32);
        styleBtn.setOnClickListener(v -> {
            int s = (prefs().getInt("keyShape", 2) + 1) % 4;
            prefs().edit().putInt("keyShape", s).apply();
            applyStyle();
        });
        top.addView(styleBtn);

        Button colorBtn = key("🌈", 0.55f, 32);
        colorBtn.setOnClickListener(v -> {
            int c = (prefs().getInt("keyColor", 0) + 1) % keyColors.length;
            prefs().edit().putInt("keyColor", c).apply();
            applyStyle();
        });
        top.addView(colorBtn);

        Button fontBtn = key("✍️", 0.55f, 32);
        fontBtn.setOnClickListener(v -> {
            int f = (prefs().getInt("font", 0) + 1) % 4;
            prefs().edit().putInt("font", f).apply();
            applyStyle();
        });
        top.addView(fontBtn);

        Button fxBtn = key("✨", 0.55f, 32);
        fxBtn.setOnClickListener(v -> {
            int e = (prefs().getInt("effect", 0) + 1) % 7;
            prefs().edit().putInt("effect", e).apply();
            showEffect(fxBtn);
        });
        top.addView(fxBtn);

        root.addView(top);

        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        for (int i = 0; i < 3; i++) {
            final int idx = i;
            Button s = key("", 1f, 30);
            s.setOnClickListener(v -> onBarTap(idx));
            barBtns.add(s);
            bar.addView(s);
        }
        root.addView(bar);

        if (clipMode) buildClipboard(root);
        else if (emojiMode) buildEmoji(root);
        else if (symbolsMode) buildSymbols(root);
        else buildLetters(root);

        LinearLayout bottom = new LinearLayout(this);
        bottom.setOrientation(LinearLayout.HORIZONTAL);

        Button symBtn = key(symbolsMode ? "ABC" : "?123", 1.2f, 42);
        symBtn.setOnClickListener(v -> {
            symbolsMode = !symbolsMode; emojiMode = false; clipMode = false;
            setInputView(onCreateInputView());
        });
        bottom.addView(symBtn);

        Button emojiBtn = key(emojiMode ? "ABC" : "😀", 0.9f, 42);
        emojiBtn.setOnClickListener(v -> {
            emojiMode = !emojiMode; symbolsMode = false; clipMode = false;
            setInputView(onCreateInputView());
        });
        bottom.addView(emojiBtn);

        Button clipBtn = key("📋", 0.9f, 42);
        clipBtn.setOnClickListener(v -> {
            clipMode = !clipMode; emojiMode = false; symbolsMode = false;
            setInputView(onCreateInputView());
        });
        bottom.addView(clipBtn);

        Button comma = key(",", 0.7f, 42);
        comma.setOnClickListener(v -> type(","));
        bottom.addView(comma);

        Button space = key("Sayuni", 3.6f, 42);
        space.setOnClickListener(v -> { autocorrectAndLearn(); type(" "); });
        bottom.addView(space);

        Button dot = key(".", 0.7f, 42);
        dot.setOnClickListener(v -> type("."));
        bottom.addView(dot);

        Button enter = key("⏎", 1.2f, 42);
        enter.setOnClickListener(v -> {
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) ic.sendKeyEvent(
                new KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER));
        });
        bottom.addView(enter);

        root.addView(bottom);
        applyStyle();
        updateShiftVisual();
        if (barMode == 3) refreshBar();
        else handler.post(this::updateSuggestions);
        return root;
    }

    private void buildLetters(LinearLayout root) {
        for (int r = 0; r < rows.length; r++) {
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER);
            if (r == 3) {
                shiftBtn = key("⬆", 1.5f, 42);
                shiftBtn.setOnClickListener(v -> onShift());
                row.addView(shiftBtn);
            }
            for (char c : rows[r].toCharArray()) {
                String letter = String.valueOf(c);
                Button b = key(letter, 1f, 42);
                letterBtns.add(b);
                b.setOnClickListener(v -> {
                    InputConnection ic = getCurrentInputConnection();
                    if (ic != null) {
                        ic.commitText((shift || capsLock)
                            ? letter.toUpperCase() : letter, 1);
                        if (shift && !capsLock) { shift = false; updateShiftVisual(); }
                        barMode = 0;
                        updateSuggestions();
                    }
                });
                b.setOnLongClickListener(v -> { showAccents(letter); return true; });
                row.addView(b);
            }
            if (r == 3) row.addView(deleteKey());
            root.addView(row);
        }
    }

    private void buildSymbols(LinearLayout root) {
        String[][] page = symbolsPage2 ? symbolRows2 : symbolRows;
        for (int r = 0; r < page.length; r++) {
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER);
            if (r == 3) {
                Button pageBtn = key(symbolsPage2 ? "1/2" : "2/2", 1.5f, 42);
                pageBtn.setOnClickListener(v -> {
                    symbolsPage2 = !symbolsPage2;
                    setInputView(onCreateInputView());
                });
                row.addView(pageBtn);
            }
            for (String sym : page[r]) {
                Button b = key(sym, 1f, 42);
                b.setOnClickListener(v -> type(sym));
                row.addView(b);
            }
            if (r == 3) row.addView(deleteKey());
            root.addView(row);
        }
    }

    private void buildEmoji(LinearLayout root) {
        HorizontalScrollView catScroll = new HorizontalScrollView(this);
        catScroll.setHorizontalScrollBarEnabled(false);
        LinearLayout cats = new LinearLayout(this);
        cats.setOrientation(LinearLayout.HORIZONTAL);
        for (int i = 0; i < emojiCats.length; i++) {
            final int cat = i;
            Button b = key(emojiCats[i], 1f, 34);
            b.setLayoutParams(new LinearLayout.LayoutParams(dp(46), dp(34)));
            if (cat == emojiCat) b.setTextColor(Color.parseColor("#00e676"));
            b.setOnClickListener(v -> {
                emojiCat = cat;
                setInputView(onCreateInputView());
            });
            cats.addView(b);
        }
        Button del = key("⌫", 1f, 34);
        del.setLayoutParams(new LinearLayout.LayoutParams(dp(46), dp(34)));
        del.setOnClickListener(v -> {
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) ic.deleteSurroundingText(2, 0);
        });
        cats.addView(del);
        catScroll.addView(cats);
        root.addView(catScroll);

        ScrollView scroll = new ScrollView(this);
        scroll.setLayoutParams(new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, dp(168)));
        LinearLayout grid = new LinearLayout(this);
        grid.setOrientation(LinearLayout.VERTICAL);

        String[] items = emojiCat == 3 ? stickers : emojis[emojiCat];
        int perRow = emojiCat == 3 ? 4 : 8;
        for (int i = 0; i < items.length; i += perRow) {
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            for (int j = i; j < Math.min(i + perRow, items.length); j++) {
                String item = items[j];
                Button b = key(item, 1f, 42);
                b.setTextSize(emojiCat == 3 ? 12 : 20);
                b.setOnClickListener(v -> type(item));
                row.addView(b);
            }
            for (int j = items.length; j < i + perRow; j++) {
                TextView empty = new TextView(this);
                empty.setLayoutParams(new LinearLayout.LayoutParams(0, dp(42), 1f));
                row.addView(empty);
            }
            grid.addView(row);
        }
        scroll.addView(grid);
        root.addView(scroll);
    }

    private List<String> clipHistory() {
        List<String> list = new ArrayList<>();
        String now = readClipboard();
        if (now != null && !now.trim().isEmpty()) list.add(now);
        for (String s : prefs().getString("clipHistory", "").split("\u0001")) {
            if (!s.isEmpty() && !list.contains(s)) list.add(s);
        }
        return list;
    }

    private void buildClipboard(LinearLayout root) {
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);

        Button title = key("📋 Clipboard: gusa kupaste", 3f, 34);
        title.setTextSize(13);
        header.addView(title);

        Button clear = key("🗑️", 0.8f, 34);
        clear.setOnClickListener(v -> {
            prefs().edit().remove("clipHistory").apply();
            setInputView(onCreateInputView());
        });
        header.addView(clear);

        Button close = key("ABC", 1f, 34);
        close.setOnClickListener(v -> {
            clipMode = false;
            setInputView(onCreateInputView());
        });
        header.addView(close);
        root.addView(header);

        ScrollView scroll = new ScrollView(this);
        scroll.setLayoutParams(new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, dp(168)));
        LinearLayout list = new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);

        List<String> items = clipHistory();
        if (items.isEmpty()) {
            TextView empty = new TextView(this);
            empty.setText("\nHakuna ulichokopi bado.\nKopi kitu chochote, kitaonekana hapa.");
            empty.setTextColor(Color.WHITE);
            empty.setGravity(Gravity.CENTER);
            list.addView(empty);
        }
        for (String item : items) {
            Button b = key(item, 1f, 48);
            b.setSingleLine(false);
            b.setMaxLines(2);
            b.setTextSize(14);
            b.setGravity(Gravity.CENTER_VERTICAL | Gravity.START);
            b.setPadding(dp(10), dp(4), dp(10), dp(4));
            b.setLayoutParams(new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(52)));
            b.setOnClickListener(v -> {
                InputConnection ic = getCurrentInputConnection();
                if (ic != null) ic.commitText(item, 1);
                clipMode = false;
                barMode = 0;
                setInputView(onCreateInputView());
            });
            b.setOnLongClickListener(v -> {
                List<String> kept = new ArrayList<>();
                for (String s : prefs().getString("clipHistory", "").split("\u0001")) {
                    if (!s.isEmpty() && !s.equals(item)) kept.add(s);
                }
                prefs().edit().putString("clipHistory",
                    String.join("\u0001", kept)).apply();
                Toast.makeText(this, "Imefutwa", Toast.LENGTH_SHORT).show();
                setInputView(onCreateInputView());
                return true;
            });
            list.addView(b);
        }
        scroll.addView(list);
        root.addView(scroll);
    }

    private Button deleteKey() {
        Button del = key("⌫", 1.5f, 42);
        final boolean[] repeating = {false};
        final Runnable[] repeat = new Runnable[1];
        repeat[0] = () -> {
            repeating[0] = true;
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) {
                CharSequence before = ic.getTextBeforeCursor(10000, 0);
                if (before != null && before.length() > 0) {
                    String text = before.toString();
                    int end = text.length();
                    while (end > 0 && Character.isWhitespace(text.charAt(end - 1))) end--;
                    int start = end;
                    while (start > 0 && !Character.isWhitespace(text.charAt(start - 1))) start--;
                    int count = text.length() - start;
                    if (count == 0) count = Math.min(20, text.length());
                    ic.deleteSurroundingText(count, 0);
                } else {
                    CharSequence after = ic.getTextAfterCursor(10000, 0);
                    if (after != null && after.length() > 0) {
                        ic.deleteSurroundingText(0, Math.min(20, after.length()));
                    }
                }
                updateSuggestions();
            }
            handler.postDelayed(repeat[0], 70);
        };
        del.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_DOWN) {
                showEffect(del);
                repeating[0] = false;
                handler.postDelayed(repeat[0], 400);
                return true;
            }
            if (event.getAction() == MotionEvent.ACTION_UP
                    || event.getAction() == MotionEvent.ACTION_CANCEL) {
                handler.removeCallbacks(repeat[0]);
                if (!repeating[0]) {
                    InputConnection ic = getCurrentInputConnection();
                    if (ic != null) {
                        ic.deleteSurroundingText(1, 0);
                        updateSuggestions();
                    }
                }
                return true;
            }
            return false;
        });
        return del;
    }

    private void onShift() {
        long now = System.currentTimeMillis();
        if (now - lastShiftTap < 400) { capsLock = !capsLock; shift = false; }
        else if (capsLock) { capsLock = false; shift = false; }
        else shift = !shift;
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

    private void showAccents(String letter) {
        Map<String,String> map = new HashMap<>();
        map.put("a","à á â ä ã å"); map.put("e","è é ê ë");
        map.put("i","ì í î ï"); map.put("o","ò ó ô ö õ");
        map.put("u","ù ú û ü"); map.put("n","ñ ń ň");
        map.put("c","ç ć č"); map.put("y","ý ÿ");
        map.put("s","ß ś š"); map.put("z","ź ż ž");
        String variants = map.get(letter);
        if (variants == null) return;
        barMode = 2;
        barItems.clear();
        for (String v : variants.split(" ")) barItems.add(v);
        refreshBar();
    }

    private void refreshBar() {
        for (int i = 0; i < barBtns.size(); i++) {
            String t = i < barItems.size() ? barItems.get(i) : "";
            barBtns.get(i).setText(t);
            if (barMode == 3 && i == 0) {
                LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(
                    0, dp(30), 3f);
                p.setMargins(dp(2), dp(1), dp(2), dp(1));
                barBtns.get(i).setLayoutParams(p);
                barBtns.get(i).setTextSize(13);
            } else {
                LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(
                    0, dp(30), 1f);
                p.setMargins(dp(2), dp(1), dp(2), dp(1));
                barBtns.get(i).setLayoutParams(p);
                barBtns.get(i).setTextSize(15);
            }
        }
    }

    private void onBarTap(int idx) {
        if (barMode == 3) {
            barMode = 0;
            clipMode = true; emojiMode = false; symbolsMode = false;
            setInputView(onCreateInputView());
            return;
        }
        if (idx >= barItems.size()) return;
        String item = barItems.get(idx);
        InputConnection ic = getCurrentInputConnection();
        if (ic == null) return;
        if (barMode == 0) {
            ic.deleteSurroundingText(currentWord().length(), 0);
            ic.commitText(item + " ", 1);
            learnWord(item.toLowerCase());
        } else {
            ic.commitText(item, 1);
        }
        barMode = 0;
        updateSuggestions();
    }

    private void showLangMenu() {
        String[] names = {"🇬🇧 English", "🇸🇦 العربية Arabic", "🇫🇷 Français French",
            "🇪🇸 Español Spanish", "🇨🇳 中文 Chinese", "🇵🇹 Português Portuguese",
            "🇩🇪 Deutsch German", "🇮🇳 हिन्दी Hindi"};
        LinearLayout list = new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        list.setBackgroundColor(Color.parseColor("#111827"));
        list.setPadding(dp(8), dp(8), dp(8), dp(8));

        TextView title = new TextView(this);
        title.setText("🌍 Chagua lugha");
        title.setTextColor(Color.WHITE);
        title.setTextSize(16);
        title.setPadding(dp(8), dp(6), dp(8), dp(10));
        list.addView(title);

        PopupWindow pw = new PopupWindow(list, dp(240),
            LinearLayout.LayoutParams.WRAP_CONTENT, true);
        pw.setBackgroundDrawable(
            new android.graphics.drawable.ColorDrawable(Color.TRANSPARENT));
        pw.setElevation(dp(8));

        int current = prefs().getInt("langIdx", 0);
        for (int i = 0; i < names.length; i++) {
            final int idx = i;
            Button b = new Button(this);
            b.setText((i == current ? "✅ " : "     ") + names[i]);
            b.setTextColor(Color.WHITE);
            b.setTextSize(15);
            b.setAllCaps(false);
            b.setGravity(Gravity.CENTER_VERTICAL | Gravity.START);
            b.setPadding(dp(12), 0, dp(12), 0);
            b.setBackground(MainActivity.shapeDrawable(2,
                i == current ? Color.parseColor("#00c853")
                             : Color.parseColor("#1e293b")));
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(46));
            p.setMargins(0, dp(2), 0, dp(2));
            b.setLayoutParams(p);
            b.setOnClickListener(v -> {
                prefs().edit().putInt("langIdx", idx).apply();
                resetTranslateBtn();
                pw.dismiss();
                Toast.makeText(this, "Lugha: " + names[idx],
                    Toast.LENGTH_SHORT).show();
            });
            list.addView(b);
        }
        pw.showAtLocation(rootView, Gravity.BOTTOM | Gravity.START,
            dp(8), dp(120));
    }

    private void startVoice(Button micBtn) {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            Toast.makeText(this,
                "Fungua app ya Sayuni kwanza ukubali microphone",
                Toast.LENGTH_LONG).show();
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            Toast.makeText(this, "Sauti haipatikani kwenye simu hii",
                Toast.LENGTH_SHORT).show();
            return;
        }
        if (recognizer != null) recognizer.destroy();
        recognizer = SpeechRecognizer.createSpeechRecognizer(this);
        micBtn.setText("🔴");
        recognizer.setRecognitionListener(new RecognitionListener() {
            public void onReadyForSpeech(Bundle p) {}
            public void onBeginningOfSpeech() {}
            public void onRmsChanged(float v) {}
            public void onBufferReceived(byte[] b) {}
            public void onEndOfSpeech() { micBtn.setText("🎤"); }
            public void onError(int e) {
                micBtn.setText("🎤");
                Toast.makeText(SayuniKeyboardService.this,
                    "Sikukusikia, jaribu tena", Toast.LENGTH_SHORT).show();
            }
            public void onResults(Bundle results) {
                micBtn.setText("🎤");
                List<String> heard = results.getStringArrayList(
                    SpeechRecognizer.RESULTS_RECOGNITION);
                if (heard != null && !heard.isEmpty()) {
                    InputConnection ic = getCurrentInputConnection();
                    if (ic != null) {
                        ic.commitText(heard.get(0) + " ", 1);
                        updateSuggestions();
                    }
                }
            }
            public void onPartialResults(Bundle p) {}
            public void onEvent(int t, Bundle p) {}
        });
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,
            RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE,
            swToOther ? "sw-TZ" : otherLang());
        recognizer.startListening(intent);
    }

    private String readClipboard() {
        if (clipboard == null) {
            clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        }
        if (clipboard != null && clipboard.hasPrimaryClip()
                && clipboard.getPrimaryClip().getItemCount() > 0) {
            CharSequence text = clipboard.getPrimaryClip().getItemAt(0).coerceToText(this);
            if (text != null) return text.toString();
        }
        return null;
    }

    private void saveClip(String text) {
        if (text == null || text.trim().isEmpty()) return;
        List<String> list = new ArrayList<>();
        list.add(text);
        for (String s : prefs().getString("clipHistory", "").split("\u0001")) {
            if (!s.isEmpty() && !list.contains(s) && list.size() < 20) list.add(s);
        }
        prefs().edit().putString("clipHistory",
            String.join("\u0001", list)).apply();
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
        if (barMode != 0) return;
        String cur = currentWord();
        barItems.clear();
        if (!cur.isEmpty()) {
            String lower = cur.toLowerCase();
            for (String w : prefs().getString("learned", "").split(",")) {
                if (w.startsWith(lower) && !w.equals(lower)
                        && !barItems.contains(w)) barItems.add(w);
                if (barItems.size() == 3) break;
            }
            if (barItems.size() < 3) {
                for (String w : DICT) {
                    if (w.toLowerCase().startsWith(lower)
                            && !w.equalsIgnoreCase(cur)
                            && !barItems.contains(w)) barItems.add(w);
                    if (barItems.size() == 3) break;
                }
            }
        }
        refreshBar();
    }

    private void autocorrectAndLearn() {
        String cur = currentWord();
        if (cur.length() < 3) return;
        String lower = cur.toLowerCase();
        for (String w : DICT) if (w.equalsIgnoreCase(cur)) { learnWord(lower); return; }
        for (String w : prefs().getString("learned", "").split(","))
            if (w.equals(lower)) return;
        String best = null;
        for (String w : DICT) {
            if (Math.abs(w.length() - lower.length()) <= 1
                    && editDistance(lower, w.toLowerCase()) == 1) {
                best = w;
                break;
            }
        }
        if (best != null) {
            InputConnection ic = getCurrentInputConnection();
            if (ic != null) {
                ic.deleteSurroundingText(cur.length(), 0);
                ic.commitText(best, 1);
            }
        } else {
            learnWord(lower);
        }
    }

    private int editDistance(String a, String b) {
        int[][] d = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) d[i][0] = i;
        for (int j = 0; j <= b.length(); j++) d[0][j] = j;
        for (int i = 1; i <= a.length(); i++)
            for (int j = 1; j <= b.length(); j++) {
                int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                d[i][j] = Math.min(Math.min(d[i-1][j] + 1, d[i][j-1] + 1),
                    d[i-1][j-1] + cost);
            }
        return d[a.length()][b.length()];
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
        if (b.getText().length() == 0 || emojiMode || clipMode) return;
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
        tv.setScaleX(0.4f); tv.setScaleY(0.4f);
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
                @Override public void run() {
                    radius += dp(4);
                    invalidate();
                    if (radius < dp(44)) handler.postDelayed(this, 30);
                }
            });
        }
        @Override protected void onDraw(Canvas canvas) {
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
        int h = dp(300);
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
        int base = keyColors[prefs().getInt("keyColor", 0) % keyColors.length];
        boolean hasWall = new File(getFilesDir(), "wallpaper.jpg").exists();
        Typeface tf;
        if (font == 1) tf = Typeface.create(Typeface.SERIF, Typeface.ITALIC);
        else if (font == 2) tf = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD);
        else if (font == 3) tf = Typeface.create(Typeface.MONOSPACE, Typeface.NORMAL);
        else tf = Typeface.DEFAULT;
        int keyColor = hasWall
            ? Color.argb(150, Color.red(base), Color.green(base), Color.blue(base))
            : base;
        for (Button b : allKeys) {
            b.setTypeface(tf);
            b.setElevation(0);
            b.setStateListAnimator(null);
            b.setBackground(MainActivity.shapeDrawable(shape,
                b == translateBtn ? Color.parseColor("#00c853") : keyColor));
        }
    }

    private Button key(String label, float weight, int heightDp) {
        Button b = new Button(this);
        b.setText(label);
        b.setTextColor(Color.WHITE);
        b.setTextSize(label.length() > 3 ? 13 : 15);
        b.setSingleLine(true);
        b.setAllCaps(false);
        b.setMinWidth(0); b.setMinimumWidth(0);
        b.setMinHeight(0); b.setMinimumHeight(0);
        b.setPadding(0, 0, 0, 0);
        b.setElevation(0);
        b.setStateListAnimator(null);
        LinearLayout.LayoutParams p =
            new LinearLayout.LayoutParams(0, dp(heightDp), weight);
        p.setMargins(dp(2), dp(1), dp(2), dp(1));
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
        if (ic != null) { ic.commitText(s, 1); updateSuggestions(); }
    }

    private String offlineTranslate(String text, String from) {
        List<String> tokens = new ArrayList<>();
        Matcher m = Pattern.compile("\\p{L}+|[^\\p{L}]+").matcher(text);
        while (m.find()) tokens.add(m.group());
        StringBuilder out = new StringBuilder();
        int i = 0;
        while (i < tokens.size()) {
            String token = tokens.get(i);
            if (!token.matches("\\p{L}+")) {
                out.append(token);
                i++;
                continue;
            }
            boolean matched = false;
            for (int len = 5; len >= 2 && !matched; len--) {
                List<String> words = new ArrayList<>();
                int j = i;
                while (words.size() < len && j < tokens.size()) {
                    String t = tokens.get(j);
                    if (t.matches("\\p{L}+")) words.add(t.toLowerCase());
                    else if (!t.trim().isEmpty()) break;
                    j++;
                }
                if (words.size() == len) {
                    String phrase = String.join(" ", words);
                    String hit = PHRASES.get(from + ":" + phrase);
                    if (hit == null) hit = OFFLINE.get(from + ":" + phrase);
                    if (hit != null) {
                        out.append(hit);
                        i = j;
                        matched = true;
                    }
                }
            }
            if (matched) continue;
            String hit = OFFLINE.get(from + ":" + token.toLowerCase());
            out.append(hit != null ? hit : token);
            i++;
        }
        return out.toString();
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
        String from = swToOther ? "sw" : otherLang();
        String to = swToOther ? otherLang() : "sw";
        translateBtn.setText("⏳ Inatafsiri...");

        new Thread(() -> {
            String translated = null;
            try {
                URL url = new URL("https://sayuni-voice.vercel.app/api/translate");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setRequestProperty("Content-Type", "application/json");
                conn.setDoOutput(true);
                conn.setConnectTimeout(8000);
                conn.setReadTimeout(15000);
                JSONObject body = new JSONObject();
                body.put("text", text);
                body.put("from", from);
                body.put("to", to);
                OutputStream os = conn.getOutputStream();
                os.write(body.toString().getBytes(StandardCharsets.UTF_8));
                os.close();
                if (conn.getResponseCode() == 200) {
                    BufferedReader reader = new BufferedReader(new InputStreamReader(
                        conn.getInputStream(), StandardCharsets.UTF_8));
                    StringBuilder sb = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) sb.append(line);
                    translated = new JSONObject(sb.toString())
                        .optString("translated", "");
                    if (translated.isEmpty()) translated = null;
                }
            } catch (Exception ignored) {}

            boolean offline = false;
            if (translated == null && (from.equals("sw") || from.equals("en"))) {
                translated = offlineTranslate(text, from);
                offline = true;
            }
            final String result = translated;
            final boolean wasOffline = offline;
            handler.post(() -> {
                if (result == null) {
                    translateBtn.setText("❌ Hakuna internet");
                    handler.postDelayed(this::resetTranslateBtn, 4000);
                    return;
                }
                InputConnection ic2 = getCurrentInputConnection();
                if (ic2 != null) {
                    ic2.deleteSurroundingText(text.length(), 0);
                    ic2.commitText(result, 1);
                }
                if (wasOffline) Toast.makeText(this,
                    "Imetafsiri offline 📴", Toast.LENGTH_SHORT).show();
                resetTranslateBtn();
                updateSuggestions();
            });
        }).start();
    }
}
