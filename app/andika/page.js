"use client";

import Link from "next/link";
import { useState } from "react";

export default function AndikaPage() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState("mwanamke");
  const [plan, setPlan] = useState("kawaida");
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const kikomo = plan === "premium" ? 5000 : 1000;
  const imezidi = text.length > kikomo;

  async function soma() {
    setLoading(true);
    setError("");
    setAudioUrl("");
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice, plan }),
      });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      setAudioUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e.message || "Imeshindikana kutengeneza sauti");
    }
    setLoading(false);
  }

  const box = { width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", boxSizing: "border-box" };
  const btn = { width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "16px", color: "white", border: "none", display: "block", textDecoration: "none", boxSizing: "border-box", textAlign: "center" };
  const planBtn = (active) => ({
    flex: 1, padding: "14px", borderRadius: "12px", fontSize: "16px",
    fontWeight: "bold", border: "none", cursor: "pointer",
    background: active ? "#d4af37" : "#1e293b",
    color: active ? "black" : "white",
  });

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <Link href="/" style={{ color: "#d4af37", textDecoration: "none", fontWeight: "bold" }}>← Rudi Nyumbani</Link>

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>📝 Andika Isomwe</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Andika maandishi, yasomwe kwa sauti</p>

        <p style={{ marginTop: "25px", marginBottom: "6px" }}>Chagua kifurushi:</p>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={() => setPlan("kawaida")} style={planBtn(plan === "kawaida")}>
            Kawaida
          </button>
          <button onClick={() => setPlan("premium")} style={planBtn(plan === "premium")}>
            Premium ⭐
          </button>
        </div>
        <p style={{ color: "#94a3b8", fontSize: "14px", marginTop: "8px" }}>
          {plan === "kawaida"
            ? "Kawaida: kazi bora kwa bei nafuu, hadi herufi 1,000."
            : "Premium: kazi bora zaidi, sauti ya binadamu kabisa, hadi herufi 5,000."}
        </p>

        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Andika maandishi yako hapa..." rows={6}
          style={{ ...box, marginTop: "15px" }} />
        <p style={{ textAlign: "right", color: imezidi ? "#ff5252" : "#94a3b8", fontSize: "13px", margin: "6px 0 0" }}>
          {text.length} / {kikomo} herufi{imezidi ? " - imezidi, chagua Premium ⭐" : ""}
        </p>

        <select value={voice} onChange={(e) => setVoice(e.target.value)} style={{ ...box, marginTop: "10px" }}>
          <option value="mwanamke">👩 Sauti ya Mwanamke</option>
          <option value="mwanaume">👨 Sauti ya Mwanaume</option>
          <option value="mtoto">🧒 Sauti ya Mtoto</option>
          <option value="mzee">👴 Sauti ya Mzee</option>
        </select>

        <button onClick={soma} disabled={loading || !text.trim() || imezidi}
          style={{ ...btn, background: "#7c4dff", opacity: loading || !text.trim() || imezidi ? 0.5 : 1 }}>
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
