export async function POST() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return Response.json({ error: "GEMINI_API_KEY haipo" }, { status: 500 });
  }

  const expireTime = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body: JSON.stringify({
      uses: 1,
      expireTime,
      newSessionExpireTime: expireTime,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    return Response.json({ error: data }, { status: res.status });
  }

  return Response.json({ token: data.name });
}
