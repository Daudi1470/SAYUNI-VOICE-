export const maxDuration = 60;

export async function POST(req) {
  try {
    const form = await req.formData();
    const picha = form.get("picha");
    const plan = form.get("plan") || "kawaida";

    if (!picha) {
      return Response.json({ error: "Pakia picha kwanza" }, { status: 400 });
    }
    if (!process.env.GEMINI_API_KEY) {
      return Response.json({ error: "GEMINI_API_KEY haipo Vercel" }, { status: 500 });
    }

    const model = plan === "premium"
      ? process.env.GEMINI_MODEL_PREMIUM
      : process.env.GEMINI_MODEL_KAWAIDA;

    if (!model) {
      return Response.json(
        { error: "Model ya Gemini haijaseviwa Vercel" },
        { status: 500 }
      );
    }

    const base64 = Buffer.from(await picha.arrayBuffer()).toString("base64");

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: "Soma wimbo ulioandikwa kwenye picha hii. Andika maneno yote kama yalivyo, mstari kwa mstari. Kama kuna vichwa kama Beti, Kiitikio, Daraja, viache. Usiongeze maelezo yako, toa script tu.",
                },
                {
                  inline_data: {
                    mime_type: picha.type || "image/jpeg",
                    data: base64,
                  },
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || "Imeshindwa kusoma picha");
    }

    const script =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text)
        .join("") || "";

    if (!script.trim()) {
      throw new Error("Hakuna maneno yaliyosomwa, jaribu picha iliyo wazi zaidi");
    }

    return Response.json({ script: script.trim() });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
