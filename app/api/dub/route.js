export const maxDuration = 60;

export async function POST(req) {
  const form = await req.formData();
  const audio = form.get("audio");
  const to = form.get("to") || "en";

  if (!audio) {
    return Response.json({ error: "Rekodi au chagua sauti kwanza" }, { status: 400 });
  }

  const body = new FormData();
  body.append("file", audio, "sauti.webm");
  body.append("target_lang", to);
  body.append("source_lang", "auto");
  body.append("num_speakers", "1");
  body.append("watermark", "true");

  const headers = { "xi-api-key": process.env.ELEVENLABS_API_KEY };

  const start = await fetch("https://api.elevenlabs.io/v1/dubbing", {
    method: "POST",
    headers,
    body,
  });

  if (!start.ok) {
    return Response.json({ error: await start.text() }, { status: start.status });
  }

  const { dubbing_id } = await start.json();

  for (let i = 0; i < 25; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const check = await fetch(`https://api.elevenlabs.io/v1/dubbing/${dubbing_id}`, { headers });
    const data = await check.json();
    if (data.status === "dubbed") break;
    if (data.status === "failed") {
      return Response.json({ error: data.error || "Imeshindwa" }, { status: 500 });
    }
    if (i === 24) {
      return Response.json({ error: "Imechukua muda mrefu, jaribu sauti fupi" }, { status: 504 });
    }
  }

  const res = await fetch(
    `https://api.elevenlabs.io/v1/dubbing/${dubbing_id}/audio/${to}`,
    { headers }
  );

  if (!res.ok) {
    return Response.json({ error: await res.text() }, { status: res.status });
  }

  const result = await res.arrayBuffer();
  return new Response(result, {
    headers: { "Content-Type": "audio/mpeg" },
  });
}
