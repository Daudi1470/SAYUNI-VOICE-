"use client";

import Link from "next/link";
import { useState } from "react";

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
      const form = new FormData();
      form.append("beat", beat);
      form.append("lyrics", lyrics);
      form.append("voice", voice);
      const res = await fetch("/api/beat-sing", { method: "POST", body: form });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      setResultUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError("Biti Yangu bado haijaunganishwa na AI");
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
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Weka biti yako, AI iimbe juu yake</p>

        <p style={{ marginTop: "25px", marginBottom: "6px" }}>1. Chagua biti yako:</p>
        <input type="file" accept="audio/*" onChange={chaguaBiti}
          style={{ ...box, background: "#1e293b", color: "white" }} />

        {beatUrl && (
          <div style={{ marginTop: "15px" }}>
            <audio controls src={beatUrl} style={{ width: "100%" }} />
          </div>
        )}

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>2. Andika mashairi:</p>
        <textarea value={lyrics} onChange={(e) => setLyrics(e.target.value)} placeholder="Andika mashairi yako hapa..." rows={6} style={box} />

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>3. Chagua sauti ya kuimba:</p>
        <select value={voice} onChange={(e) => setVoice(e.target.value)} style={box}>
          <option value="mwanamke">👩 Sauti ya Mwanamke</option>
          <option value="mwanaume">👨 Sauti ya Mwanaume</option>
          <option value="mtoto">🧒 Sauti ya Mtoto</option>
          <option value="mzee">👴 Sauti ya Mzee</option>
        </select>

        <button onClick={imba} disabled={loading || !beat || !lyrics.trim()}
          style={{ ...btn, background: "#7c4dff", opacity: loading || !beat || !lyrics.trim() ? 0.5 : 1 }}>
          {loading ? "⏳ AI inaimba..." : "🎤 Imba Juu ya Biti"}
        </button>

        {error && <p style={{ color: "#ff5252", marginTop: "15px" }}>{error}</p>}

        {resultUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Wimbo wako:</p>
            <audio controls src={resultUrl} style={{ width: "100%" }} />
            <a href={resultUrl} download="sayuni-biti-yangu.mp3" style={{ ...btn, background: "#00c853" }}>
              ⬇️ Download Wimbo
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
