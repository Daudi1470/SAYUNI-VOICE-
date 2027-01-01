export const maxDuration = 60;

export async function POST(req) {
  const { maelezo, jinsia, umri, jaribio } = await req.json();

  if (!maelezo?.trim() || !jaribio?.trim()) {
    return Response.json({ error: "Elezea sauti na andika maneno ya kujaribu" }, { status: 400 });
  }

  const jinsiaEn = jinsia === "mwanaume" ? "male" : "female";
  const umriEn = {
    "mtoto": "child",
    "kijana": "young adult",
    "mtu-mzima": "middle aged",
    "mzee": "old",
  }[umri] || "young adult";

  let text = jaribio.trim();
  while (text.length < 120) {
    text += " " + jaribio.trim();
  }

  const res = await fetch("https://api.elevenlabs.io/v1/text-to-voice/design", {
    method: "POST",
    headers: {
      "xi-api-key": process.env.ELEVENLABS_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      voice_description: `A ${umriEn} ${jinsiaEn} voice. ${maelezo}`,
      model_id: "eleven_multilingual_ttv_v2",
      text,
      auto_generate_text: false,
    }),
  });

  if (!res.ok) {
    return Response.json({ error: await res.text() }, { status: res.status });
  }

  const data = await res.json();
  const preview = data.previews?.[0];

  if (!preview?.audio_base_64) {
    return Response.json({ error: "Sauti haikutengenezwa, jaribu tena" }, { status: 500 });
  }

  const audio = Buffer.from(preview.audio_base_64, "base64");
  return new Response(audio, {
    headers: { "Content-Type": "audio/mpeg" },
  });
}
