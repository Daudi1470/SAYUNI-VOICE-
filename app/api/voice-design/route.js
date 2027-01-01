export const maxDuration = 60;

export async function POST(req) {
  const { maelezo, jinsia, umri, jaribio } = await req.json();

  if (!maelezo?.trim() || !jaribio?.trim()) {
    return Response.json({ error: "Elezea sauti na andika maneno ya kujaribu" }, { status: 400 });
  }

  const m = maelezo.toLowerCase();
  const nzito = m.includes("bezi") || m.includes("nzito") || m.includes("bass") || m.includes("deep");
  const laini = m.includes("laini") || m.includes("soft") || m.includes("gospel");

  let voiceId;
  if (jinsia === "mwanaume") {
    if (nzito) voiceId = "nPczCjzI2devNBz1zQrb";       // Brian, bezi nzito
    else if (umri === "mzee") voiceId = "pqHfZKP75CvOlQylNhV4"; // Bill
    else if (umri === "mtoto") voiceId = "TX3LPaxmHKxFdv7VOQHJ"; // Liam
    else voiceId = "JBFqnCBsd6RMkjVDRZzb";              // George
  } else {
    if (laini) voiceId = "pFZP5JQG7iQjIQuC4Bku";        // Lily, laini
    else if (umri === "mzee") voiceId = "XrExE9yKIg1WjnnlVkGX"; // Matilda
    else if (umri === "mtoto") voiceId = "FGY2WhTYpPnrIDTdsKH5"; // Laura
    else voiceId = "EXAVITQu4vr4xnSDxMaL";              // Sarah
  }

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: jaribio,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: nzito ? 0.8 : 0.5,
          similarity_boost: 0.8,
          style: laini ? 0.6 : 0.3,
        },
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
