export const maxDuration = 60;

export async function POST(req) {
  const form = await req.formData();
  const audio = form.get("audio");
  const to = form.get("to") || "en";

  if (!audio) {
    return Response.json({ error: "Rekodi au chagua sauti kwanza" }, { status: 400 });
  }

  const key = process.env.ELEVENLABS_API_KEY;

  // 1. Sauti kuwa maandishi
  const sttBody = new FormData();
  sttBody.append("file", audio, "sauti.webm");
  sttBody.append("model_id", "scribe_v1");

  const stt = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
    method: "POST",
    headers: { "xi-api-key": key },
    body: sttBody,
  });

  if (!stt.ok) {
    return Response.json({ error: await stt.text() }, { status: stt.status });
  }

  const { text, language_code } = await stt.json();
  const from = (language_code || "sw").slice(0, 2);

  if (!text?.trim()) {
    return Response.json({ error: "Sauti haikusikika, rekodi tena karibu na simu" }, { status: 400 });
  }

  // 2. Tafsiri maandishi
  let translated = text;
  if (from !== to) {
    const tr = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`
    );
    const trData = await tr.json();
    translated = trData?.responseData?.translatedText || text;
  }

  // 3. Maandishi kuwa sauti (Sarah, sauti ya bure)
  const tts = await fetch(
    "https://api.elevenlabs.io/v1/text-to-speech/EXAVITQu4vr4xnSDxMaL",
    {
      method: "POST",
      headers: {
        "xi-api-key": key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: translated,
        model_id: "eleven_multilingual_v2",
      }),
    }
  );

  if (!tts.ok) {
    return Response.json({ error: await tts.text() }, { status: tts.status });
  }

  const result = await tts.arrayBuffer();
  return new Response(result, {
    headers: { "Content-Type": "audio/mpeg" },
  });
}
