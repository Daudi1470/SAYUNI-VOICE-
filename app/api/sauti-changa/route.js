// Sauti Changa
// Kawaida = GPU yetu, kunakili sauti (sauti inabaki ya mhusika)
// Premium = ElevenLabs, kubuni sauti mpya ya rika na mtindo uliochagua

const MITINDO_EN = {
  kawaida: "natural, clear, conversational tone",
  nzito: "very deep, heavy, bass-rich, powerful voice",
  upole: "soft, gentle, calm, warm tone",
  kali: "sharp, firm, commanding, intense tone",
  nyororo: "smooth, silky, soft and tender voice",
  kulalamika: "complaining, whiny, pleading tone with rising intonation",
  ushawishi: "persuasive, confident, convincing, charismatic tone",
  kufuka: "hoarse, raspy, rough, strained voice",
  kigugumizi: "stuttering speech, repeating the first syllables of words",
};

function maelezoYaSauti(jinsia, rika, mtindo) {
  const mtu = jinsia === "mwanamke" ? "female" : "male";
  const umri = rika === "mzee" ? "elderly, over 70 years old, frail trembling voice" : `${rika} years old`;
  return `A ${umri} East African ${mtu} speaking Swahili, ${MITINDO_EN[mtindo] || MITINDO_EN.kawaida}, clear studio quality recording, natural human voice.`;
}

async function pataSautiYaPremium(jinsia, rika, mtindo) {
  const jina = `Sayuni-${jinsia}-${rika}-${mtindo}`;
  const vichwa = { "xi-api-key": process.env.ELEVENLABS_API_KEY };

  // Sauti hii imeshabuniwa kabla? Itumie tena, usibuni upya (kuokoa gharama)
  const orodha = await fetch("https://api.elevenlabs.io/v1/voices", { headers: vichwa });
  if (orodha.ok) {
    const data = await orodha.json();
    const iliyopo = (data.voices || []).find((v) => v.name === jina);
    if (iliyopo) return iliyopo.voice_id;
  }

  // Hatua 1: buni sauti mpya
  const maelezo = maelezoYaSauti(jinsia, rika, mtindo);
  const buni = await fetch("https://api.elevenlabs.io/v1/text-to-voice/design", {
    method: "POST",
    headers: { ...vichwa, "Content-Type": "application/json" },
    body: JSON.stringify({
      voice_description: maelezo,
      text: "Habari yako, karibu sana Sayuni. Leo tunabadili sauti yako iwe ya rika unalotaka, na mtindo unaoupenda. Sikiliza vizuri, hii ndiyo sauti yako mpya kabisa.",
    }),
  });
  if (!buni.ok) throw new Error("Imeshindwa kubuni sauti");
  const previews = (await buni.json()).previews || [];
  if (!previews.length) throw new Error("Hakuna sauti iliyobuniwa");

  // Hatua 2: ihifadhi
  const hifadhi = await fetch("https://api.elevenlabs.io/v1/text-to-voice", {
    method: "POST",
    headers: { ...vichwa, "Content-Type": "application/json" },
    body: JSON.stringify({
      voice_name: jina,
      voice_description: maelezo,
      generated_voice_id: previews[0].generated_voice_id,
    }),
  });
  if (!hifadhi.ok) throw new Error("Imeshindwa kuhifadhi sauti");
  return (await hifadhi.json()).voice_id;
}

export async function POST(req) {
  try {
    const form = await req.formData();
    const audio = form.get("audio");
    const plan = form.get("plan") || "kawaida";
    const rika = form.get("rika") || "21";
    const mtindo = form.get("mtindo") || "kawaida";
    const jinsia = form.get("jinsia") || "mwanaume";

    if (!audio) return Response.json({ error: "Pakia sauti kwanza" }, { status: 400 });

    // ===== KAWAIDA: GPU yetu =====
    if (plan === "kawaida") {
      const gpuForm = new FormData();
      gpuForm.append("audio", audio);
      gpuForm.append("rika", rika);
      gpuForm.append("mtindo", mtindo);

      const res = await fetch(process.env.GPU_SAUTI_CHANGA_URL, {
        method: "POST",
        body: gpuForm,
      });
      if (!res.ok) {
        const ujumbe = await res.json().catch(() => ({}));
        return Response.json({ error: ujumbe.detail || "GPU imeshindwa" }, { status: res.status });
      }
      return new Response(await res.arrayBuffer(), {
        headers: { "Content-Type": "audio/mpeg" },
      });
    }

    // ===== PREMIUM: ElevenLabs, kubuni sauti mpya =====
    const voiceId = await pataSautiYaPremium(jinsia, rika, mtindo);

    const stsForm = new FormData();
    stsForm.append("audio", audio);
    stsForm.append("model_id", "eleven_multilingual_sts_v2");

    const res = await fetch(`https://api.elevenlabs.io/v1/speech-to-speech/${voiceId}`, {
      method: "POST",
      headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY },
      body: stsForm,
    });
    if (!res.ok) return Response.json({ error: "ElevenLabs imeshindwa" }, { status: 500 });

    return new Response(await res.arrayBuffer(), {
      headers: { "Content-Type": "audio/mpeg" },
    });
  } catch (e) {
    return Response.json({ error: e.message || "Hitilafu imetokea" }, { status: 500 });
  }
}
