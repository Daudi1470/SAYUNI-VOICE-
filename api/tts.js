const MAX_TEXT = 1500;
const TIMEOUT_MS = 30000;
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 60000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 20;
}

async function fetchTimeout(url, options) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

function wavHeader(dataLen, sampleRate) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + dataLen, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(dataLen, 40);
  return h;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST only' });
  }

  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) {
    return res.status(429).json({ error: 'Subiri kidogo, umejaribu mara nyingi' });
  }

  const { text, plan, voiceId } = req.body || {};

  if (typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Hakuna maandishi' });
  }
  if (text.length > MAX_TEXT) {
    return res.status(400).json({ error: 'Maandishi ni marefu mno' });
  }
  if (plan !== 'kawaida' && plan !== 'premium') {
    return res.status(400).json({ error: 'Plan si sahihi' });
  }
  if (voiceId !== undefined && !/^[A-Za-z0-9]{10,40}$/.test(voiceId)) {
    return res.status(400).json({ error: 'Voice si sahihi' });
  }

  try {
    if (plan === 'premium') {
      if (!process.env.ELEVENLABS_API_KEY) {
        return res.status(500).json({ error: 'Huduma haipatikani' });
      }
      const voice = voiceId || '21m00Tcm4TlvDq8ikWAM';
      const r = await fetchTimeout(
        'https://api.elevenlabs.io/v1/text-to-speech/' + voice,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'xi-api-key': process.env.ELEVENLABS_API_KEY,
          },
          body: JSON.stringify({
            text: text.trim(),
            model_id: 'eleven_multilingual_v2',
          }),
        }
      );
      if (!r.ok) {
        console.error('ElevenLabs error', r.status);
        return res.status(502).json({ error: 'Premium imeshindwa, jaribu tena' });
      }
      const buf = Buffer.from(await r.arrayBuffer());
      res.setHeader('Content-Type', 'audio/mpeg');
      return res.send(buf);
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Huduma haipatikani' });
    }
    const r = await fetchTimeout(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: text.trim() }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
            },
          },
        }),
      }
    );
    const data = await r.json();
    const b64 = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!r.ok || !b64) {
      console.error('Gemini error', r.status);
      return res.status(502).json({ error: 'Kawaida imeshindwa, jaribu tena' });
    }
    const pcm = Buffer.from(b64, 'base64');
    res.setHeader('Content-Type', 'audio/wav');
    return res.send(Buffer.concat([wavHeader(pcm.length, 24000), pcm]));
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: 'Imeshindwa, jaribu tena' });
  }
}
