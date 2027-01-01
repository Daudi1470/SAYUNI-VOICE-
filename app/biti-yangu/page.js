"use client";

import Link from "next/link";
import { useState } from "react";

function toWav(buffer) {
  const ch = Math.min(2, buffer.numberOfChannels);
  const len = buffer.length * ch * 2 + 44;
  const out = new ArrayBuffer(len);
  const v = new DataView(out);
  const wstr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  wstr(0, "RIFF"); v.setUint32(4, len - 8, true); wstr(8, "WAVEfmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, buffer.sampleRate, true);
  v.setUint32(28, buffer.sampleRate * ch * 2, true);
  v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true);
  wstr(36, "data"); v.setUint32(40, len - 44, true);
  const chans = [];
  for (let c = 0; c < ch; c++) chans.push(buffer.getChannelData(c));
  let o = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, chans[c][i]));
      v.setInt16(o, s * 32767, true); o += 2;
    }
  }
  return new Blob([out], { type: "audio/wav" });
}

export default function BitiYanguPage() {
  const [lyrics, setLyrics] = useState("");
  const [voice, setVoice] = useState("mwanamke");
  const [beat, setBeat] = useState(null);
  const [beatUrl, setBeatUrl] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function chaguaBiti(e) {
    const file = e.target.files[0];
    if (!file) return;
    setBeat(file);
    setBeatUrl(URL.createObjectURL(file));
  }

  async function imba() {
    setLoading(true);
    setError("");
    setResultUrl("");
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: lyrics, voice }),
      });
      if (!res.ok) throw new Error(await res.text());
      const vocalData = await res.arrayBuffer();
      const beatData = await beat.arrayBuffer();

      const ctx = new AudioContext();
      const vocalBuf = await ctx.decodeAudioData(vocalData);
      const beatBuf = await ctx.decodeAudioData(beatData);

      const duration = Math.max(vocalBuf.duration + 1, 5);
      const offline = new OfflineAudioContext(2, ctx.sampleRate * duration, ctx.sampleRate);

      const beatSrc = offline.createBufferSource();
      beatSrc.buffer = beatBuf;
      beatSrc.loop = true;
      const beatGain = offline.createGain();
      beatGain.gain.value = 0.35;
      beatSrc.connect(beatGain).connect(offline.destination);
      beatSrc.start(0);

      const vocalSrc = offline.createBufferSource();
      vocalSrc.buffer = vocalBuf;
      const vocalGain = offline.createGain();
      vocalGain.gain.value = 1.0;
      vocalSrc.connect(vocalGain).connect(offline.destination);
      vocalSrc.start(0.5);

      const mixed = await offline.startRendering();
      setResultUrl(URL.createObjectURL(toWav(mixed)));
    } catch (e) {
      setError("Error: " + e.message);
    }
    setLoading(false);
  }

  const box = { width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", boxSizing: "border-box" };
  const btn = { width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "16px", color: "white", border: "none", display: "block", textDecoration: "none", boxSizing: "border-box", textAlign: "center" };

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <Link href="/" style={{ color: "#d4af37", textDecoration: "none", fontWeight: "bold" }}>← Rudi Nyumbani</Link>

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>🎧 Biti Yangu</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Weka biti yako, sauti iimbe juu yake</p>

        <p style={{ marginTop: "25px", marginBottom: "6px" }}>1. Chagua biti yako:</p>
        <input type="file" accept="audio/*" onChange={chaguaBiti}
          style={{ ...box, background: "#1e293b", color: "white" }} />

        {beatUrl && <audio controls src={beatUrl} style={{ width: "100%", marginTop: "15px" }} />}

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>2. Andika mashairi:</p>
        <textarea value={lyrics} onChange={(e) => setLyrics(e.target.value)} placeholder="Andika mashairi yako hapa..." rows={6} style={box} />

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>3. Chagua sauti:</p>
        <select value={voice} onChange={(e) => setVoice(e.target.value)} style={box}>
          <option value="mwanamke">👩 Sauti ya Mwanamke</option>
          <option value="mwanaume">👨 Sauti ya Mwanaume</option>
          <option value="mtoto">🧒 Sauti ya Mtoto</option>
          <option value="mzee">👴 Sauti ya Mzee</option>
        </select>

        <button onClick={imba} disabled={loading || !beat || !lyrics.trim()}
          style={{ ...btn, background: "#7c4dff", opacity: loading || !beat || !lyrics.trim() ? 0.5 : 1 }}>
          {loading ? "⏳ Inachanganya..." : "🎤 Imba Juu ya Biti"}
        </button>

        {error && <p style={{ color: "#ff5252", marginTop: "15px", wordBreak: "break-word" }}>{error}</p>}

        {resultUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Wimbo wako:</p>
            <audio controls src={resultUrl} style={{ width: "100%" }} />
            <a href={resultUrl} download="sayuni-biti-yangu.wav" style={{ ...btn, background: "#00c853" }}>
              ⬇️ Download Wimbo
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
