export async function POST(request) {
  try {
    const { text, from, to } = await request.json();

    if (!text || !to) {
      return Response.json({ error: "text na to zinahitajika" }, { status: 400 });
    }

    const source = from || "auto";
    const url =
      "https://translate.googleapis.com/translate_a/single?client=gtx" +
      "&sl=" + encodeURIComponent(source) +
      "&tl=" + encodeURIComponent(to) +
      "&dt=t&q=" + encodeURIComponent(text);

    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
    });

    if (!res.ok) {
      return Response.json(
        { error: "Tafsiri imeshindikana: " + res.status },
        { status: 502 }
      );
    }

    const data = await res.json();
    let translated = "";
    if (Array.isArray(data) && Array.isArray(data[0])) {
      for (const part of data[0]) {
        if (part && part[0]) translated += part[0];
      }
    }

    if (!translated) {
      return Response.json({ error: "Hakuna tafsiri iliyopatikana" }, { status: 502 });
    }

    return Response.json({ translated });
  } catch (e) {
    return Response.json({ error: String(e.message || e) }, { status: 500 });
  }
}

export async function GET() {
  return Response.json({ ok: true, huduma: "Sayuni translate inafanya kazi" });
}
