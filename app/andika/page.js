"use client";

import Link from "next/link";
import { useState } from "react";

export default function AndikaPage() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("mwanamke");
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function soma() {
    setLoading(true);
    setError("");
    setAudioUrl("");
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice }),
      });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      setAudioUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError("Sauti bado haijaunganishwa na AI");
    }
    setLoading(false);
  }

  const box = { width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", boxSizing: "border-box" };
  const btn = { width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "16px", color: "white", border: "none", display: "block", textDecoration: "none", boxSizing: "border-box", textAlign: "center" };

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <Link href="/" style={{ color: "#d4af37", textDecoration: "none", fontWeight: "bold" }}>← Rudi Nyumbani</Link>

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>📝 Andika Isomwe</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Andika maandishi, yasomwe kwa sauti</p>

        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Andika maandishi yako hapa..." rows={6}
          style={{ ...box, marginTop: "25px" }} />
        <p style={{ textAlign: "right", color: "#94a3b8", fontSize: "13px", margin: "6px 0 0" }}>{text.length} herufi</p>

        <select value={voice} onChange={(e) => setVoice(e.target.value)} style={{ ...box, marginTop: "10px" }}>
          <option value="mwanamke">👩 Sauti ya Mwanamke</option>
          <option value="mwanaume">👨 Sauti ya Mwanaume</option>
          <option value="mtoto">🧒 Sauti ya Mtoto</option>
          <option value="mzee">👴 Sauti ya Mzee</option>
        </select>

        <button onClick={soma} disabled={loading || !text.trim()}
          style={{ ...btn, background: "#7c4dff", opacity: loading || !text.trim() ? 0.5 : 1 }}>
          {loading ? "⏳ Inatengeneza sauti..." : "🔊 Soma"}
        </button>

        {error && <p style={{ color: "#ff5252", marginTop: "15px" }}>{error}</p>}

        {audioUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Sauti yako:</p>
            <audio controls src={audioUrl} style={{ width: "100%" }} />
            <a href={audioUrl} download="sayuni-sauti.mp3" style={{ ...btn, background: "#00c853" }}>
              ⬇️ Download Sauti
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
