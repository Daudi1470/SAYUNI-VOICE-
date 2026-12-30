"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const T = {
  sw: ["Kiswahili","Chagua unachotaka kufanya","Tengeneza Wimbo","Tengeneza wimbo wa Sayuni kwa AI","Sayuni Call","Ongea, itafsiriwe kwa sauti yako"],
  en: ["English","Choose what you want to do","Create a Song","Create a Sayuni song with AI","Sayuni Call","Speak, and be translated in your voice"],
  fr: ["Français","Choisissez ce que vous voulez faire","Créer une chanson","Créez une chanson Sayuni avec l'IA","Appel Sayuni","Parlez, traduit avec votre voix"],
  es: ["Español","Elige lo que quieres hacer","Crear una canción","Crea una canción Sayuni con IA","Llamada Sayuni","Habla y se traducirá con tu voz"],
  pt: ["Português","Escolha o que quer fazer","Criar uma música","Crie uma música Sayuni com IA","Chamada Sayuni","Fale e seja traduzido com a sua voz"],
  ar: ["العربية","اختر ما تريد فعله","إنشاء أغنية","أنشئ أغنية صهيون بالذكاء الاصطناعي","مكالمة صهيون","تحدث وستتم الترجمة بصوتك"],
  de: ["Deutsch","Wähle, was du tun möchtest","Song erstellen","Erstelle einen Sayuni-Song mit KI","Sayuni-Anruf","Sprich, übersetzt mit deiner Stimme"],
  it: ["Italiano","Scegli cosa vuoi fare","Crea una canzone","Crea una canzone Sayuni con l'IA","Chiamata Sayuni","Parla, tradotto con la tua voce"],
  hi: ["हिन्दी","चुनें कि आप क्या करना चाहते हैं","गीत बनाएं","AI से सयुनी गीत बनाएं","सयुनी कॉल","बोलें, आपकी आवाज़ में अनुवाद होगा"],
  zh: ["中文","选择你想做的事","创作歌曲","用 AI 创作 Sayuni 歌曲","Sayuni 通话","说话，用你的声音翻译"],
  ja: ["日本語","やりたいことを選んでください","曲を作る","AIでSayuniの曲を作る","Sayuniコール","話すとあなたの声で翻訳されます"],
  ko: ["한국어","하고 싶은 것을 선택하세요","노래 만들기","AI로 Sayuni 노래 만들기","Sayuni 통화","말하면 당신의 목소리로 번역됩니다"],
  ru: ["Русский","Выберите, что хотите сделать","Создать песню","Создайте песню Sayuni с ИИ","Звонок Sayuni","Говорите, перевод вашим голосом"],
  tr: ["Türkçe","Ne yapmak istediğini seç","Şarkı Oluştur","Yapay zekâ ile Sayuni şarkısı oluştur","Sayuni Arama","Konuş, sesinle çevrilsin"],
  nl: ["Nederlands","Kies wat je wilt doen","Nummer maken","Maak een Sayuni-nummer met AI","Sayuni-gesprek","Spreek, vertaald met jouw stem"],
  id: ["Bahasa Indonesia","Pilih yang ingin kamu lakukan","Buat Lagu","Buat lagu Sayuni dengan AI","Panggilan Sayuni","Bicara, diterjemahkan dengan suaramu"],
  ur: ["اردو","منتخب کریں آپ کیا کرنا چاہتے ہیں","گانا بنائیں","AI سے سایونی گانا بنائیں","سایونی کال","بولیں، آپ کی آواز میں ترجمہ ہوگا"],
  bn: ["বাংলা","আপনি কী করতে চান বেছে নিন","গান তৈরি করুন","AI দিয়ে সায়ুনি গান তৈরি করুন","সায়ুনি কল","বলুন, আপনার কণ্ঠে অনুবাদ হবে"],
  fa: ["فارسی","انتخاب کنید چه کاری می‌خواهید انجام دهید","ساخت آهنگ","با هوش مصنوعی آهنگ Sayuni بسازید","تماس Sayuni","صحبت کنید، با صدای شما ترجمه می‌شود"],
  pl: ["Polski","Wybierz, co chcesz zrobić","Utwórz piosenkę","Utwórz piosenkę Sayuni z AI","Rozmowa Sayuni","Mów, tłumaczone twoim głosem"],
  uk: ["Українська","Оберіть, що хочете зробити","Створити пісню","Створіть пісню Sayuni зі ШІ","Дзвінок Sayuni","Говоріть, переклад вашим голосом"],
  vi: ["Tiếng Việt","Chọn điều bạn muốn làm","Tạo bài hát","Tạo bài hát Sayuni bằng AI","Cuộc gọi Sayuni","Nói, dịch bằng giọng của bạn"],
  th: ["ไทย","เลือกสิ่งที่คุณต้องการทำ","สร้างเพลง","สร้างเพลง Sayuni ด้วย AI","โทร Sayuni","พูด แล้วแปลด้วยเสียงของคุณ"],
  ms: ["Bahasa Melayu","Pilih apa yang anda mahu buat","Cipta Lagu","Cipta lagu Sayuni dengan AI","Panggilan Sayuni","Bercakap, diterjemah dengan suara anda"],
  fil: ["Filipino","Piliin ang gusto mong gawin","Gumawa ng Kanta","Gumawa ng kantang Sayuni gamit ang AI","Tawag Sayuni","Magsalita, isasalin sa boses mo"],
  ha: ["Hausa","Zaɓi abin da kake son yi","Ƙirƙiri Waƙa","Ƙirƙiri waƙar Sayuni da AI","Kiran Sayuni","Yi magana, a fassara da muryarka"],
  yo: ["Yorùbá","Yan ohun tí o fẹ́ ṣe","Ṣẹ̀dá Orin","Ṣẹ̀dá orin Sayuni pẹ̀lú AI","Ìpè Sayuni","Sọ̀rọ̀, a ó túmọ̀ pẹ̀lú ohùn rẹ"],
  ig: ["Igbo","Họrọ ihe ị chọrọ ime","Mepụta Abụ","Mepụta abụ Sayuni na AI","Oku Sayuni","Kwuo okwu, a ga-atụgharị ya n'olu gị"],
  am: ["አማርኛ","ምን ማድረግ እንደሚፈልጉ ይምረጡ","ዘፈን ፍጠር","በAI የሳዩኒ ዘፈን ፍጠር","የሳዩኒ ጥሪ","ተናገር፣ በድምፅህ ይተረጎማል"],
  so: ["Soomaali","Dooro waxaad rabto inaad samayso","Abuur Hees","Ku abuur hees Sayuni AI","Wicitaan Sayuni","Hadal, codkaaga ayaa lagu turjumayaa"],
  zu: ["isiZulu","Khetha ofuna ukukwenza","Dala Ingoma","Dala ingoma yeSayuni nge-AI","Ucingo lweSayuni","Khuluma, kuhunyushwe ngezwi lakho"],
  af: ["Afrikaans","Kies wat jy wil doen","Skep 'n Liedjie","Skep 'n Sayuni-liedjie met KI","Sayuni-oproep","Praat, vertaal met jou stem"],
  sv: ["Svenska","Välj vad du vill göra","Skapa en låt","Skapa en Sayuni-låt med AI","Sayuni-samtal","Prata, översatt med din röst"],
  el: ["Ελληνικά","Επίλεξε τι θέλεις να κάνεις","Δημιουργία τραγουδιού","Δημιούργησε τραγούδι Sayuni με AI","Κλήση Sayuni","Μίλα, μεταφρασμένο με τη φωνή σου"],
  he: ["עברית","בחר מה אתה רוצה לעשות","צור שיר","צור שיר Sayuni עם AI","שיחת Sayuni","דבר, יתורגם בקול שלך"],
  ro: ["Română","Alege ce vrei să faci","Creează o melodie","Creează o melodie Sayuni cu AI","Apel Sayuni","Vorbește, tradus cu vocea ta"],
  cs: ["Čeština","Vyber, co chceš dělat","Vytvořit píseň","Vytvoř píseň Sayuni pomocí AI","Hovor Sayuni","Mluv, přeloženo tvým hlasem"],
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
  const pages = [
    { title: t[2], desc: t[3], href: "/song", icon: "🎵" },
    { title: t[4], desc: t[5], href: "/room", icon: "📞" },
  ];

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "500px", margin: "0 auto 16px", textAlign: "right" }}>
        <select value={lang} onChange={(e) => changeLang(e.target.value)}
          style={{ padding: "10px", borderRadius: "10px", background: "#1e293b", color: "white", border: "1px solid #334155" }}>
          {Object.entries(T).map(([code, v]) => (
            <option key={code} value={code}>🌍 {v[0]}</option>
          ))}
        </select>
      </div>

      <h1 style={{ textAlign: "center", fontSize: "32px", marginBottom: "8px" }}>Sauti ya Sayuni</h1>
      <p style={{ textAlign: "center", color: "#94a3b8", marginBottom: "32px" }}>{t[1]}</p>

      <div style={{ display: "grid", gap: "16px", maxWidth: "500px", margin: "0 auto" }}>
        {pages.map((p) => (
          <Link key={p.href} href={p.href} style={{ textDecoration: "none", color: "white", background: "#1e293b", border: "1px solid #334155", borderRadius: "16px", padding: "20px", display: "flex", alignItems: "center", gap: "16px" }}>
            <span style={{ fontSize: "36px" }}>{p.icon}</span>
            <span>
              <strong style={{ display: "block", fontSize: "20px" }}>{p.title}</strong>
              <small style={{ color: "#94a3b8" }}>{p.desc}</small>
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
