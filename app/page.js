"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const T = {
  sw: ["Kiswahili","Tengeneza wimbo wa Sayuni kwa AI","Sayuni Call","Ongea, itafsiriwe kwa sauti yako","Ingia"],
  en: ["English","Create a Sayuni song with AI","Sayuni Call","Speak, and be translated in your voice","Login"],
  fr: ["Français","Créez une chanson Sayuni avec l'IA","Appel Sayuni","Parlez, traduit avec votre voix","Se connecter"],
  es: ["Español","Crea una canción Sayuni con IA","Llamada Sayuni","Habla y se traducirá con tu voz","Iniciar sesión"],
  pt: ["Português","Crie uma música Sayuni com IA","Chamada Sayuni","Fale e seja traduzido com a sua voz","Entrar"],
  ar: ["العربية","أنشئ أغنية صهيون بالذكاء الاصطناعي","مكالمة صهيون","تحدث وستتم الترجمة بصوتك","تسجيل الدخول"],
  de: ["Deutsch","Erstelle einen Sayuni-Song mit KI","Sayuni-Anruf","Sprich, übersetzt mit deiner Stimme","Anmelden"],
  it: ["Italiano","Crea una canzone Sayuni con l'IA","Chiamata Sayuni","Parla, tradotto con la tua voce","Accedi"],
  hi: ["हिन्दी","AI से सयुनी गीत बनाएं","सयुनी कॉल","बोलें, आपकी आवाज़ में अनुवाद होगा","लॉगिन"],
  zh: ["中文","用 AI 创作 Sayuni 歌曲","Sayuni 通话","说话，用你的声音翻译","登录"],
  ja: ["日本語","AIでSayuniの曲を作る","Sayuniコール","話すとあなたの声で翻訳されます","ログイン"],
  ko: ["한국어","AI로 Sayuni 노래 만들기","Sayuni 통화","말하면 당신의 목소리로 번역됩니다","로그인"],
  ru: ["Русский","Создайте песню Sayuni с ИИ","Звонок Sayuni","Говорите, перевод вашим голосом","Войти"],
  tr: ["Türkçe","Yapay zekâ ile Sayuni şarkısı oluştur","Sayuni Arama","Konuş, sesinle çevrilsin","Giriş yap"],
  nl: ["Nederlands","Maak een Sayuni-nummer met AI","Sayuni-gesprek","Spreek, vertaald met jouw stem","Inloggen"],
  id: ["Bahasa Indonesia","Buat lagu Sayuni dengan AI","Panggilan Sayuni","Bicara, diterjemahkan dengan suaramu","Masuk"],
  ur: ["اردو","AI سے سایونی گانا بنائیں","سایونی کال","بولیں، آپ کی آواز میں ترجمہ ہوگا","لاگ ان"],
  bn: ["বাংলা","AI দিয়ে সায়ুনি গান তৈরি করুন","সায়ুনি কল","বলুন, আপনার কণ্ঠে অনুবাদ হবে","লগইন"],
  fa: ["فارسی","با هوش مصنوعی آهنگ Sayuni بسازید","تماس Sayuni","صحبت کنید، با صدای شما ترجمه می‌شود","ورود"],
  pl: ["Polski","Utwórz piosenkę Sayuni z AI","Rozmowa Sayuni","Mów, tłumaczone twoim głosem","Zaloguj się"],
  uk: ["Українська","Створіть пісню Sayuni зі ШІ","Дзвінок Sayuni","Говоріть, переклад вашим голосом","Увійти"],
  vi: ["Tiếng Việt","Tạo bài hát Sayuni bằng AI","Cuộc gọi Sayuni","Nói, dịch bằng giọng của bạn","Đăng nhập"],
  th: ["ไทย","สร้างเพลง Sayuni ด้วย AI","โทร Sayuni","พูด แล้วแปลด้วยเสียงของคุณ","เข้าสู่ระบบ"],
  ms: ["Bahasa Melayu","Cipta lagu Sayuni dengan AI","Panggilan Sayuni","Bercakap, diterjemah dengan suara anda","Log masuk"],
  fil: ["Filipino","Gumawa ng kantang Sayuni gamit ang AI","Tawag Sayuni","Magsalita, isasalin sa boses mo","Mag-login"],
  ha: ["Hausa","Ƙirƙiri waƙar Sayuni da AI","Kiran Sayuni","Yi magana, a fassara da muryarka","Shiga"],
  yo: ["Yorùbá","Ṣẹ̀dá orin Sayuni pẹ̀lú AI","Ìpè Sayuni","Sọ̀rọ̀, a ó túmọ̀ pẹ̀lú ohùn rẹ","Wọlé"],
  ig: ["Igbo","Mepụta abụ Sayuni na AI","Oku Sayuni","Kwuo okwu, a ga-atụgharị ya n'olu gị","Banye"],
  am: ["አማርኛ","በAI የሳዩኒ ዘፈን ፍጠር","የሳዩኒ ጥሪ","ተናገር፣ በድምፅህ ይተረጎማል","ግባ"],
  so: ["Soomaali","Ku abuur hees Sayuni AI","Wicitaan Sayuni","Hadal, codkaaga ayaa lagu turjumayaa","Gal"],
  zu: ["isiZulu","Dala ingoma yeSayuni nge-AI","Ucingo lweSayuni","Khuluma, kuhunyushwe ngezwi lakho","Ngena"],
  af: ["Afrikaans","Skep 'n Sayuni-liedjie met KI","Sayuni-oproep","Praat, vertaal met jou stem","Teken in"],
  sv: ["Svenska","Skapa en Sayuni-låt med AI","Sayuni-samtal","Prata, översatt med din röst","Logga in"],
  el: ["Ελληνικά","Δημιούργησε τραγούδι Sayuni με AI","Κλήση Sayuni","Μίλα, μεταφρασμένο με τη φωνή σου","Σύνδεση"],
  he: ["עברית","צור שיר Sayuni עם AI","שיחת Sayuni","דבר, יתורגם בקול שלך","התחבר"],
  ro: ["Română","Creează o melodie Sayuni cu AI","Apel Sayuni","Vorbește, tradus cu vocea ta","Autentificare"],
  cs: ["Čeština","Vytvoř píseň Sayuni pomocí AI","Hovor Sayuni","Mluv, přeloženo tvým hlasem","Přihlásit se"],
};

export default function HomePage() {
  const [lang, setLang] = useState("sw");

  useEffect(() => {
    const saved = localStorage.getItem("sayuni-lang");
    if (saved && T[saved]) setLang(saved);
  }, []);

  function changeLang(code) {
    setLang(code);
    localStorage.setItem("sayuni-lang", code);
  }

  const t = T[lang];

  const kazi = [
    ["🎙️", "Badili Sauti", "Imba au ongea, ibadilike kuwa sauti nyingine", "/badili-sauti"],
    ["📝", "Andika Isomwe", "Andika maandishi, yasomwe kwa sauti", "/andika"],
    ["🎵", "Tengeneza Wimbo", "Mashairi + biti + kuimba", "/studio"],
    ["🎧", "Biti Yangu", "Weka biti yako, AI iimbe juu yake", "/biti-yangu"],
    ["🌍", "Badili Lugha", "Sauti yako, lugha nyingine", "/badili-lugha"],
    ["✨", "Sauti Changa", "Tengeneza sauti mpya kabisa", "/sauti-changa"],
  ];

  const ndogo = [
    ["📞", t[2], "/room"],
    ["⌨️", "Keyboard", "/keyboard"],
    ["🪙", "Token", "/token"],
  ];

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
          <select value={lang} onChange={(e) => changeLang(e.target.value)}
            style={{ padding: "10px", borderRadius: "10px", background: "#1e293b", color: "white", border: "1px solid #334155", maxWidth: "55%" }}>
            {Object.entries(T).map(([code, v]) => (
              <option key={code} value={code}>🌍 {v[0]}</option>
            ))}
          </select>
          <Link href="/login" style={{ background: "#7c4dff", color: "white", padding: "10px 18px", borderRadius: "10px", textDecoration: "none", fontWeight: "bold" }}>
            👤 {t[4]}
          </Link>
        </div>

        <h1 style={{ textAlign: "center", fontSize: "36px", margin: "28px 0 4px", letterSpacing: "2px" }}>SAYUNI VOICE</h1>
        <p style={{ textAlign: "center", color: "#d4af37", fontSize: "clamp(19px, 5.8vw, 28px)", fontWeight: "900", letterSpacing: "1px", margin: "0 0 8px", whiteSpace: "nowrap" }}>
          SAUTI KUTOKA MJI WA DAUDI
        </p>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>{t[1]}</p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginTop: "20px" }}>
          {kazi.map(([icon, jina, maelezo, link]) => (
            <Link key={link} href={link} style={{ textAlign: "center", textDecoration: "none", color: "white", background: "#1e293b", border: "1px solid #d4af37", borderRadius: "14px", padding: "16px 4px" }}>
              <span style={{ display: "block", fontSize: "30px" }}>{icon}</span>
              <strong style={{ display: "block", fontSize: "15px", marginTop: "6px" }}>{jina}</strong>
              <small style={{ color: "#94a3b8", fontSize: "11px" }}>{maelezo}</small>
            </Link>
          ))}
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
          {ndogo.map(([icon, jina, link]) => (
            <Link key={link} href={link} style={{ flex: 1, textAlign: "center", textDecoration: "none", color: "white", background: "#1e293b", border: "1px solid #334155", borderRadius: "10px", padding: "10px 4px", fontSize: "14px" }}>
              {icon} {jina}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
