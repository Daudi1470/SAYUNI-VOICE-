export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const { audio, to } = req.body;
  if (!audio) return res.status(400).json({ error: 'No audio' });

  const target = to === 'en' ? 'English' : 'Swahili';
  const prompt = `Transcribe this voice note exactly as spoken, then translate it to ${target}. Reply only with JSON: {"original":"...","translated":"..."}`;

  const r = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inlineData: { mimeType: 'audio/ogg', data: audio } },
          ],
        }],
      }),
    }
  );

  const data = await r.json();
  if (!r.ok) return res.status(500).json(data);

  const text = data.candidates[0].content.parts[0].text;
  const clean = text.replace(/```json|```/g, '').trim();
  res.json(JSON.parse(clean));
}
