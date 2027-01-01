export async function POST(req) {
  const form = await req.formData();
  const audio = form.get("audio");
  const voice = form.get("voice");

  if (!audio) {
    return Response.json({ error: "Rekodi au chagua sauti kwanza" }, { status: 400 });
  }

  const voices = {
    mwanamke: "21m00Tcm4TlvDq8ikWAM",
    mwanaume: "JBFqnCBsd6RMkjVDRZzb",
    mtoto: "EXAVITQu4vr4xnSDxMaL",
    mzee: "JBFqnCBsd6RMkjVDRZzb",
  };

  const body = new FormData();
  body.append("audio", audio, "sauti.webm");
  body.append("model_id", "eleven_multilingual_sts_v2");

  const res = await fetch(
    `https://api.elevenlabs.io/v1/speech-to-speech/${voices[voice] || voices.mwanamke}`,
    {
      method: "POST",
      headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY },
      body,
    }
  );

  if (!res.ok) {
    const err = await res.text();
    return Response.json({ error: err }, { status: res.status });
  }

  const result = await res.arrayBuffer();
  return new Response(result, {
    headers: { "Content-Type": "audio/mpeg" },
  });
}
