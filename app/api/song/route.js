import { MITINDO } from "../../lib/mitindo";

export const maxDuration = 60;

export async function POST(req) {
  const { lyrics, mtindo, plan } = await req.json();

  if (!lyrics?.trim()) {
    return new Response("Andika mashairi kwanza", { status: 400 });
  }

  const m = MITINDO.find((x) => x.id === mtindo) || MITINDO[0];

  if (m.plan === "premium" && plan !== "premium") {
    return new Response("Mtindo huu ni wa Premium ⭐", { status: 403 });
  }

  const maelezoMtindo = m.prompt || m.maelezo || m.jina;

  const res = await fetch("https://api.elevenlabs.io/v1/music", {
    method: "POST",
    headers: {
      "xi-api-key": process.env.ELEVENLABS_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: `${maelezoMtindo}. Sing exactly these lyrics, do not change the words: "${lyrics}"`,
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
