"use client";

import Link from "next/link";
import { useState } from "react";

const LUGHA = [
  ["sw", "Kiswahili"], ["en", "English"], ["fr", "Français"],
  ["es", "Español"], ["pt", "Português"], ["ar", "العربية"],
  ["de", "Deutsch"], ["hi", "हिन्दी"], ["zh", "中文"],
  ["so", "Soomaali"], ["am", "አማርኛ"], ["ha", "Hausa"],
];

export default function KeyboardPage() {
  const [text, setText] = useState("");
  const [from, setFrom] = useState("sw");
  const [to, setTo] = useState("en");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function tafsiri() {
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, from, to }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setResult(data.translation);
    } catch (e) {
      setError("Tafsiri bado haijaunganishwa na AI");
    }
    setLoading(false);
  }

  function soma() {
    const u = new SpeechSynthesisUtterance(result || text);
    u.lang = result ? to : from;
    speechSynthesis.speak(u);
  }

  const box = { width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", boxSizing: "border-box" };
  const btn = { width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "16px", color: "white", border: "none" };

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <Link href="/" style={{ color: "#d4af37", textDecoration: "none", fontWeight: "bold" }}>← Rudi Nyumbani</Link>

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>⌨️ Keyboard</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Andika, itafsiriwe, isomwe kwa sauti</p>

        <div style={{ display: "flex", gap: "10px", marginTop: "25px", alignItems: "center" }}>
          <select value={from} onChange={(e) => setFrom(e.target.value)} style={{ ...box, flex: 1 }}>
            {LUGHA.map(([code, jina]) => <option key={code} value={code}>{jina}</option>)}
          </select>
          <span style={{ fontSize: "22px" }}>➡️</span>
          <select value={to} onChange={(e) => setTo(e.target.value)} style={{ ...box, flex: 1 }}>
            {LUGHA.map(([code, jina]) => <option key={code} value={code}>{jina}</option>)}
          </select>
        </div>

        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Andika hapa..." rows={5}
          style={{ ...box, marginTop: "15px" }} />

        <button onClick={tafsiri} disabled={loading || !text.trim()}
          style={{ ...btn, background: "#7c4dff", opacity: loading || !text.trim() ? 0.5 : 1 }}>
          {loading ? "⏳ Inatafsiri..." : "🌍 Tafsiri"}
        </button>

        {error && <p style={{ color: "#ff5252", marginTop: "15px" }}>{error}</p>}

        {result && (
          <div style={{ background: "#1e293b", border: "1px solid #d4af37", borderRadius: "12px", padding: "16px", marginTop: "20px", fontSize: "18px" }}>
            {result}
          </div>
        )}

        <button onClick={soma} disabled={!text.trim() && !result}
          style={{ ...btn, background: "#00c853", opacity: !text.trim() && !result ? 0.5 : 1 }}>
          🔊 Soma kwa Sauti
        </button>
      </div>
    </main>
  );
}
