"use client";

import Link from "next/link";
import { useState } from "react";

export default function SautiChangaPage() {
  const [maelezo, setMaelezo] = useState("");
  const [jinsia, setJinsia] = useState("mwanamke");
  const [umri, setUmri] = useState("kijana");
  const [jaribio, setJaribio] = useState("Karibu Sayuni Voice, sauti kutoka mji wa Daudi.");
  const [resultUrl, setResultUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function tengeneza() {
    setLoading(true);
    setError("");
    setResultUrl("");
    try {
      const res = await fetch("/api/voice-design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maelezo, jinsia, umri, jaribio }),
      });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      setResultUrl(URL.createObjectURL(blob));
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

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>✨ Sauti Changa</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Elezea sauti unayotaka, AI iitengeneze</p>

        <p style={{ marginTop: "25px", marginBottom: "6px" }}>1. Elezea sauti:</p>
        <textarea value={maelezo} onChange={(e) => setMaelezo(e.target.value)}
          placeholder="Mfano: sauti laini ya kuimba gospel, yenye furaha..." rows={3} style={box} />

        <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
          <select value={jinsia} onChange={(e) => setJinsia(e.target.value)} style={{ ...box, flex: 1 }}>
            <option value="mwanamke">👩 Mwanamke</option>
            <option value="mwanaume">👨 Mwanaume</option>
          </select>
          <select value={umri} onChange={(e) => setUmri(e.target.value)} style={{ ...box, flex: 1 }}>
            <option value="mtoto">🧒 Mtoto</option>
            <option value="kijana">🧑 Kijana</option>
            <option value="mtu-mzima">🧔 Mtu Mzima</option>
            <option value="mzee">👴 Mzee</option>
          </select>
        </div>

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>2. Maneno ya kujaribu sauti:</p>
        <textarea value={jaribio} onChange={(e) => setJaribio(e.target.value)} rows={3} style={box} />

        <button onClick={tengeneza} disabled={loading || !maelezo.trim() || !jaribio.trim()}
          style={{ ...btn, background: "#7c4dff", opacity: loading || !maelezo.trim() || !jaribio.trim() ? 0.5 : 1 }}>
          {loading ? "⏳ Inatengeneza sauti..." : "✨ Tengeneza Sauti"}
        </button>

        {error && <p style={{ color: "#ff5252", marginTop: "15px", wordBreak: "break-word" }}>{error}</p>}

        {resultUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Sauti yako mpya:</p>
            <audio controls src={resultUrl} style={{ width: "100%" }} />
            <a href={resultUrl} download="sayuni-sauti-changa.mp3" style={{ ...btn, background: "#00c853" }}>
              ⬇️ Download Sauti
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
