"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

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
  const [lyrics, setLyrics] = useState("");
  const [genre, setGenre] = useState("Bongo Flava");
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [songUrl, setSongUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    const saved = localStorage.getItem("sayuni-lang");
    if (saved && T[saved]) setLang(saved);
  }, []);

  function changeLang(code) {
    setLang(code);
    localStorage.setItem("sayuni-lang", code);
  }

  async function start() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream);
    chunksRef.current = [];
    rec.ondataavailable = (e) => chunksRef.current.push(e.data);
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      setAudioUrl(URL.createObjectURL(blob));
      stream.getTracks().forEach((t) => t.stop());
    };
    recorderRef.current = rec;
    rec.start();
    setRecording(true);
  }

  function stop() {
    recorderRef.current.stop();
    setRecording(false);
  }

  async function generate() {
    setLoading(true);
    setError("");
    setSongUrl("");
    try {
      const res = await fetch("/api/song", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lyrics, genre }),
      });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      setSongUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e.message || "Imeshindikana kutengeneza wimbo");
    }
    setLoading(false);
  }

  const t = T[lang];
  const btn = { width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "20px", color: "white", border: "none", display: "block", textDecoration: "none", boxSizing: "border-box", textAlign: "center" };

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

        <h1 style={{ textAlign: "center", fontSize: "36px", margin: "28px 0 8px" }}>Sauti ya Sayuni</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>{t[1]}</p>

        <textarea value={lyrics} onChange={(e) => setLyrics(e.target.value)} placeholder="Andika mashairi yako hapa..." rows={6}
          style={{ width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", marginTop: "25px", boxSizing: "border-box" }} />

        <select value={genre} onChange={(e) => setGenre(e.target.value)}
          style={{ width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", marginTop: "15px" }}>
          <option>Bongo Flava</option>
          <option>Singeli</option>
          <option>Gospel</option>
          <option>Taarab</option>
          <option>Hip Hop</option>
        </select>

        <button onClick={recording ? stop : start} style={{ ...btn, background: recording ? "#e53935" : "#00c853" }}>
          {recording ? "⏹ Simamisha Kurekodi" : "🎤 Rekodi Sauti Yako"}
        </button>

        {audioUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Sikiliza sauti yako:</p>
            <audio controls src={audioUrl} style={{ width: "100%" }} />
          </div>
        )}

        <button onClick={generate} disabled={loading || !lyrics.trim()}
          style={{ ...btn, background: "#7c4dff", opacity: loading || !lyrics.trim() ? 0.5 : 1 }}>
          {loading ? "⏳ Inatengeneza wimbo..." : "🎵 Tengeneza Wimbo"}
        </button>

        {error && <p style={{ color: "#ff5252", marginTop: "15px" }}>{error}</p>}

        {songUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Wimbo wako:</p>
            <audio controls src={songUrl} style={{ width: "100%" }} />
            <a href={songUrl} download="sayuni-voice.mp3" style={{ ...btn, background: "#00c853" }}>
              ⬇️ Download Wimbo
            </a>
          </div>
        )}

        <Link href="/room" style={{ textDecoration: "none", color: "white", background: "#1e293b", border: "1px solid #334155", borderRadius: "16px", padding: "20px", display: "flex", alignItems: "center", gap: "16px", marginTop: "32px" }}>
          <span style={{ fontSize: "36px" }}>📞</span>
          <span>
            <strong style={{ display: "block", fontSize: "20px" }}>{t[2]}</strong>
            <small style={{ color: "#94a3b8" }}>{t[3]}</small>
          </span>
        </Link>
      </div>
    </main>
  );
}
