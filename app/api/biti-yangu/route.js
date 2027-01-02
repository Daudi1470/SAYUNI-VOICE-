export const maxDuration = 300;

export async function POST(req) {
  try {
    const form = await req.formData();
    const biti = form.get("biti");
    const wimbo = form.get("wimbo");
    const sauti = form.get("sauti");
    const plan = form.get("plan") || "kawaida";

    if (!biti || !wimbo || !sauti) {
      return Response.json(
        { error: "Pakia biti, wimbo na sauti yako" },
        { status: 400 }
      );
    }

    const gpuUrl = process.env.GPU_BITI_URL;
    if (!gpuUrl) {
      return Response.json(
        { error: "GPU bado haijaunganishwa, GPU_BITI_URL haipo Vercel" },
        { status: 500 }
      );
    }

    const gpuForm = new FormData();
    gpuForm.append("biti", biti);
    gpuForm.append("wimbo", wimbo);
    gpuForm.append("sauti", sauti);
    gpuForm.append("plan", plan);

    const res = await fetch(gpuUrl, {
      method: "POST",
      body: gpuForm,
    });

    if (!res.ok) {
      const text = await res.text();
      return Response.json(
        { error: "GPU imeshindwa: " + text.slice(0, 300) },
        { status: 502 }
      );
    }

    const audio = await res.arrayBuffer();
    return new Response(audio, {
      headers: { "Content-Type": "audio/mpeg" },
    });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
