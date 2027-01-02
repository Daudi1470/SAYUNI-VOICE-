export const maxDuration = 60;

export async function POST(req) {
  try {
    const form = await req.formData();
    const script = (form.get("script") || "").toString().trim();
    const plan = form.get("plan") || "kawaida";

    if (!script) {
      return Response.json({ error: "Andika script kwanza" }, { status: 400 });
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

    const maagizo = `Wewe ni mpangaji wa nyimbo za Kiswahili.
Pangilia script hii ya wimbo kiotomatiki:
- Kama haijafuata mizani, irekebishe mistari iwe na mizani inayolingana, inayoweza kuimbwa kwa biti moja
- Panga kwa muundo: Beti 1, Kiitikio, Beti 2, Kiitikio, Daraja kama inafaa
- Hifadhi maana na maneno ya mwandishi, usibadilishe ujumbe
- Kama kiitikio kimeandikwa mara moja, kirudie mahali pake
- Toa script iliyopangiliwa tu, bila maelezo yako

Script:
${script}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: maagizo }],
            },
          ],
        }),
      }
    );

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || "Imeshindwa kupangilia");
    }

    const iliyopangiliwa =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text)
        .join("") || "";

    if (!iliyopangiliwa.trim()) {
      throw new Error("AI haikurudisha script");
    }

    return Response.json({ script: iliyopangiliwa.trim() });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
