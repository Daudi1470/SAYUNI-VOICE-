export const maxDuration = 60;

const LUGHA = {
  sw: "Swahili", en: "English", fr: "French", es: "Spanish",
  pt: "Portuguese", ar: "Arabic", de: "German", it: "Italian",
  hi: "Hindi", zh: "Chinese", ja: "Japanese", ko: "Korean",
  ru: "Russian", tr: "Turkish", so: "Somali", am: "Amharic",
  ha: "Hausa", yo: "Yoruba", ig: "Igbo", zu: "Zulu",
};

function wavHeader(dataLen, sampleRate) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + dataLen, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(dataLen, 40);
  return h;
}

async function geminiSikilizaNaTafsiri(audio, targetName) {
  const buf = Buffer.from(await audio.arrayBuffer());
  const prompt =
    "Transcribe this voice note exactly as spoken, then translate it to " +
    targetName +
    '. Reply only with JSON: {"original":"...","translated":"..."}';

  const r = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: audio.type || "audio/webm",
                data: buf.toString("base64"),
              },
            },
          ],
        }],
      }),
    }
  );
  const data = await r.json();
  if (!r.ok) throw new Error("Gemini imeshindwa kusikiliza");
  const text = data.candidates[0].content.parts[0].text;
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}

async function geminiSoma(text) {
  const r = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } },
          },
        },
      }),
    }
  );
  const data = await r.json();
  const b64 = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!r.ok || !b64) throw new Error("Gemini imeshindwa kusoma");
  const pcm = Buffer.from(b64, "base64");
  return Buffer.concat([wavHeader(pcm.length, 24000), pcm]);
}

async function elevenSoma(text) {
  const r = await fetch(
    "https://api.elevenlabs.io/v1/text-to-speech/EXAVITQu4vr4xnSDxMaL",
    {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
    }
  );
  if (!r.ok) throw new Error("ElevenLabs imeshindwa kusoma");
  return Buffer.from(await r.arrayBuffer());
}

export async function POST(req) {
  try {
    const form = await req.formData();
    const audio = form.get("audio");
    const to = form.get("to") || "en";
    const plan = form.get("plan") || "kawaida";

    if (!audio || typeof audio === "string") {
      return Response.json({ error: "Rekodi au chagua sauti kwanza" }, { status: 400 });
    }
    if (!LUGHA[to]) {
      return Response.json({ error: "Lugha si sahihi" }, { status: 400 });
    }
    if (plan !== "kawaida" && plan !== "premium") {
      return Response.json({ error: "Kifurushi si sahihi" }, { status: 400 });
    }
    if (audio.size > 10 * 1024 * 1024) {
      return Response.json({ error: "Sauti ni kubwa mno, rekodi fupi zaidi" }, { status: 400 });
    }

    // Hatua 1 na 2: Gemini inasikiliza na kutafsiri, vifurushi vyote
    const { translated } = await geminiSikilizaNaTafsiri(audio, LUGHA[to]);
    if (!translated?.trim()) {
      return Response.json(
        { error: "Sauti haikusikika, rekodi tena karibu na simu" },
        { status: 400 }
      );
    }

    // Hatua 3: kusoma, hapa ndipo vifurushi vinatengana
    if (plan === "premium") {
      const result = await elevenSoma(translated.slice(0, 1500));
      return new Response(result, { headers: { "Content-Type": "audio/mpeg" } });
    }

    const result = await geminiSoma(translated.slice(0, 1500));
    return new Response(result, { headers: { "Content-Type": "audio/wav" } });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Imeshindwa, jaribu tena" }, { status: 500 });
  }
}
