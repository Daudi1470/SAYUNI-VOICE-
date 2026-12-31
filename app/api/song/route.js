export const maxDuration = 60;

export async function POST(req) {
  const { lyrics, genre } = await req.json();

  if (!lyrics?.trim()) {
    return new Response("Andika mashairi kwanza", { status: 400 });
  }

  const res = await fetch("https://api.elevenlabs.io/v1/music", {
    method: "POST",
    headers: {
      "xi-api-key": process.env.ELEVENLABS_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: `A ${genre} song from Tanzania, sung in Swahili. Sing exactly these lyrics: "${lyrics}"`,
      music_length_ms: 60000,
    }),
  });

  if (!res.ok) {
    return new Response(await res.text(), { status: res.status });
  }

  return new Response(res.body, {
    headers: { "Content-Type": "audio/mpeg" },
  });
}
