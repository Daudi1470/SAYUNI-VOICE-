export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const { text, plan, voiceId } = req.body;
  if (!text) return res.status(400).json({ error: 'No text' });

  try {
    if (plan === 'premium') {
      // PREMIUM: ElevenLabs
      const voice = voiceId || '21m00Tcm4TlvDq8ikWAM';
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': process.env.ELEVENLABS_API_KEY,
        },
        body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2' }),
      });
      if (!r.ok) return res.status(500).json(await r.json());
      const buf = Buffer.from(await r.arrayBuffer());
      res.setHeader('Content-Type', 'audio/mpeg');
      return res.send(buf);
    }

    // KAWAIDA: Gemini TTS
    const r = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
            },
          },
        }),
      }
    );
    const data = await r.json();
    if (!r.ok) return res.status(500).json(data);

    const pcm = Buffer.from(
      data.candidates[0].content.parts[0].inlineData.data, 'base64'
    );
    res.setHeader('Content-Type', 'audio/wav');
    return res.send(wavHeader(pcm.length, 24000).concat
      ? Buffer.concat([wavHeader(pcm.length, 24000), pcm])
      : pcm);
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}

function wavHeader(dataLen, sampleRate) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + dataLen, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22); h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * 2, 28); h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(dataLen, 40);
  return h;
}
