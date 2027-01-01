export async function POST(req) {
  const { text, voice } = await req.json();

  if (!text?.trim()) {
    return Response.json({ error: "Andika maneno kwanza" }, { status: 400 });
  }

  const voices = {
    mwanamke: "EXAVITQu4vr4xnSDxMaL",
    mwanaume: "JBFqnCBsd6RMkjVDRZzb",
    mtoto: "FGY2WhTYpPnrIDTdsKH5",
    mzee: "pqHfZKP75CvOlQylNhV4",
  };

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voices[voice] || voices.mwanamke}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
      }),
    }
  );

  if (!res.ok) {
    return Response.json({ error: await res.text() }, { status: res.status });
  }

  const audio = await res.arrayBuffer();
  return new Response(audio, {
    headers: { "Content-Type": "audio/mpeg" },
  });
}
