// Mitindo rasmi ya Sayuni
// kawaida = kazi bora kwa bei nafuu
// premium = kazi bora zaidi, mitindo yote
export const MITINDO = [
  // ✝️ GOSPEL AFRIKA
  { id: "gospel-tanzania", jina: "Gospel Tanzania", kundi: "Gospel Afrika", plan: "kawaida",
    prompt: "Tanzanian gospel choir, sebene guitar, keyboard, joyful dance rhythm, Swahili choir harmonies" },
  { id: "gospel-afrika-magharibi", jina: "Gospel Afrika Magharibi", kundi: "Gospel Afrika", plan: "premium",
    prompt: "West African gospel, highlife guitar, bright horns, celebratory choir" },
  { id: "gospel-afrika-kusini", jina: "Gospel Afrika Kusini", kundi: "Gospel Afrika", plan: "premium",
    prompt: "South African isicathamiya gospel, rich a cappella harmonies, soft stepping rhythm" },
  { id: "gospel-ethiopia", jina: "Gospel Ethiopia", kundi: "Gospel Afrika", plan: "premium",
    prompt: "Ethiopian gospel, tizita scale, masenqo, kebero drum, soulful female vocal" },

  // ✝️ GOSPEL AMERIKA
  { id: "gospel-magharibi", jina: "Gospel Magharibi (Worship)", kundi: "Gospel Amerika", plan: "kawaida",
    prompt: "modern western worship, acoustic guitar, piano, building chorus, congregational singing" },
  { id: "gospel-marekani-weusi", jina: "Gospel Marekani Weusi", kundi: "Gospel Amerika", plan: "premium",
    prompt: "Black American gospel, Hammond organ, powerful choir, call and response, hand claps" },
  { id: "gospel-southern", jina: "Southern Gospel", kundi: "Gospel Amerika", plan: "premium",
    prompt: "southern gospel quartet, piano, four part harmony, warm country feel" },
  { id: "gospel-country", jina: "Country Gospel", kundi: "Gospel Amerika", plan: "premium",
    prompt: "country gospel, acoustic guitar, banjo, fiddle, family harmonies" },
  { id: "gospel-bluegrass", jina: "Bluegrass Gospel", kundi: "Gospel Amerika", plan: "premium",
    prompt: "bluegrass gospel, fast banjo, mandolin, upright bass, high harmonies" },
  { id: "gospel-brazil", jina: "Gospel Brazil", kundi: "Gospel Amerika", plan: "premium",
    prompt: "Brazilian gospel, sertanejo guitar, Portuguese worship ballad, emotional vocal" },
  { id: "gospel-mexico", jina: "Mariachi ya Kikristo", kundi: "Gospel Amerika", plan: "premium",
    prompt: "Mexican mariachi cristiano, trumpets, violins, guitarrón, ranchera gospel" },
  { id: "gospel-salsa", jina: "Salsa ya Kikristo", kundi: "Gospel Amerika", plan: "premium",
    prompt: "salsa cristiana, piano montuno, congas, trumpets, joyful Latin gospel" },
  { id: "gospel-reggae", jina: "Reggae Gospel", kundi: "Gospel Amerika", plan: "premium",
    prompt: "Caribbean reggae gospel, offbeat guitar, deep bass, relaxed joyful vocal" },
  { id: "gospel-andes", jina: "Gospel Andes", kundi: "Gospel Amerika", plan: "premium",
    prompt: "Andean gospel, pan flute, charango, mountain folk melody" },

  // ✝️ GOSPEL ASIA
  { id: "gospel-china", jina: "Gospel China", kundi: "Gospel Asia", plan: "premium",
    prompt: "Chinese gospel worship, pentatonic melody, erhu, guzheng, gentle piano" },
  { id: "gospel-korea", jina: "Gospel Korea", kundi: "Gospel Asia", plan: "premium",
    prompt: "Korean gospel CCM, emotional piano ballad, choir, powerful vocal" },
  { id: "gospel-japan", jina: "Gospel Japan", kundi: "Gospel Asia", plan: "premium",
    prompt: "Japanese gospel, soft piano, koto touches, gentle choir" },
  { id: "gospel-india", jina: "Gospel India (Bhajan)", kundi: "Gospel Asia", plan: "kawaida",
    prompt: "Indian Christian bhajan, harmonium, tabla, raga melody, call and response" },
  { id: "gospel-pakistan", jina: "Masih Geet Pakistan", kundi: "Gospel Asia", plan: "premium",
    prompt: "Pakistani Masih geet, harmonium, dholak, Urdu Christian devotional" },
  { id: "gospel-indonesia", jina: "Rohani Indonesia", kundi: "Gospel Asia", plan: "premium",
    prompt: "Indonesian lagu rohani, soft pop worship, piano, gentle vocal" },
  { id: "gospel-philippines", jina: "Gospel Philippines", kundi: "Gospel Asia", plan: "premium",
    prompt: "Filipino gospel ballad, piano, strings, emotional Tagalog worship" },
  { id: "gospel-thailand", jina: "Gospel Thailand", kundi: "Gospel Asia", plan: "premium",
    prompt: "Thai gospel, khim dulcimer, soft pop worship, gentle melody" },
  { id: "gospel-vietnam", jina: "Gospel Vietnam", kundi: "Gospel Asia", plan: "premium",
    prompt: "Vietnamese gospel, dan tranh zither, soft ballad worship" },
  { id: "gospel-myanmar", jina: "Gospel Myanmar", kundi: "Gospel Asia", plan: "premium",
    prompt: "Myanmar gospel choir, piano, Burmese hymn harmonies" },
  { id: "gospel-nepal", jina: "Gospel Nepal", kundi: "Gospel Asia", plan: "premium",
    prompt: "Nepali Christian bhajan, harmonium, madal drum, Himalayan folk melody" },
  { id: "gospel-kiarabu", jina: "Gospel Kiarabu (Taranim)", kundi: "Gospel Asia", plan: "premium",
    prompt: "Arabic Christian taranim, oud, qanun, maqam scale, reverent vocal" },

  // ☪️ KIISLAMU
  { id: "qaswida", jina: "Qaswida Tanzania", kundi: "Kiislamu", plan: "kawaida",
    prompt: "Tanzanian qaswida, coastal Swahili devotional choir, hand drums, call and response" },
  { id: "nasheed", jina: "Nasheed Kiarabu", kundi: "Kiislamu", plan: "kawaida",
    prompt: "Arabic nasheed, solo vocal with choir, daf frame drum, no instruments feel" },
  { id: "qawwali", jina: "Qawwali", kundi: "Kiislamu", plan: "premium",
    prompt: "Sufi qawwali, harmonium, tabla, hand claps, rising ecstatic vocals" },
  { id: "ilahi", jina: "Ilahi Uturuki", kundi: "Kiislamu", plan: "premium",
    prompt: "Turkish ilahi, ney flute, daf, calm Sufi devotional" },
  { id: "nasyid", jina: "Nasyid Malaysia", kundi: "Kiislamu", plan: "premium",
    prompt: "Malaysian nasyid, soft pop arrangement, gentle harmonies" },

  // 🕉️ KIHINDU NA DINI NYINGINE
  { id: "bhajan", jina: "Bhajan", kundi: "Kihindu", plan: "kawaida",
    prompt: "Hindu bhajan, harmonium, tabla, manjira, devotional call and response" },
  { id: "kirtan", jina: "Kirtan", kundi: "Kihindu", plan: "premium",
    prompt: "Hindu kirtan, harmonium, mridanga, kartals, tempo rising chant" },
  { id: "aarti", jina: "Aarti", kundi: "Kihindu", plan: "premium",
    prompt: "Hindu aarti, bells, manjira, evening temple devotional" },
  { id: "carnatic", jina: "Kriti Carnatic", kundi: "Kihindu", plan: "premium",
    prompt: "Carnatic kriti, violin, mridangam, veena, South Indian classical devotional" },
  { id: "shabad", jina: "Shabad Kirtan (Kisikh)", kundi: "Dini Nyingine", plan: "premium",
    prompt: "Sikh shabad kirtan, harmonium, tabla, rabab, peaceful devotional" },
  { id: "chant-buddha", jina: "Chant Kibuddha", kundi: "Dini Nyingine", plan: "premium",
    prompt: "Buddhist chant, low male voices, singing bowls, temple bells, meditative" },
  { id: "piyyut", jina: "Piyyut Kiyahudi", kundi: "Dini Nyingine", plan: "premium",
    prompt: "Jewish piyyut, ancient Sephardic melody, oud, hand drum" },
  { id: "chant-orthodox", jina: "Chant Orthodox", kundi: "Dini Nyingine", plan: "premium",
    prompt: "Orthodox chant, deep a cappella choir, cathedral reverb, Byzantine melody" },
];

export function mitindoYaPlan(plan) {
  if (plan === "premium") return MITINDO;
  return MITINDO.filter((m) => m.plan === "kawaida");
}

export function pataMtindo(id, plan) {
  const m = MITINDO.find((x) => x.id === id);
  if (!m) return null;
  if (m.plan === "premium" && plan !== "premium") return null;
  return m;
}
