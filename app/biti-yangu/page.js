"use client";

import Link from "next/link";
import { useState } from "react";

export default function BitiYanguPage() {
  const [biti, setBiti] = useState(null);
  const [script, setScript] = useState("");
  const [picha, setPicha] = useState(null);
  const [sauti, setSauti] = useState(null);
  const [plan, setPlan] = useState("kawaida");
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [resultUrl, setResultUrl] = useState("");

  async function skani(faili) {
    if (!faili) return;
    setPicha(faili);
    setLoading("skani");
    setError("");
    try {
      const form = new FormData();
      form.append("picha", faili);
      form.append("plan", plan);
      const res = await fetch("/api/biti-yangu/skani", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Imeshindwa kusoma picha");
      setScript(data.script);
    } catch (e) {
      setError("Error: " + e.message);
    }
    setLoading("");
  }

  async function pangilia() {
    if (!script.trim()) return setError("Andika au skani script kwanza");
    setLoading("pangilia");
    setError("");
    try {
      const form = new FormData();
      if (biti) form.append("biti", biti);
      form.append("script", script);
      form.append("plan", plan);
      const res = await fetch("/api/biti-yangu/pangilia", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Imeshindwa kupangilia script");
      setScript(data.script);
    } catch (e) {
      setError("Error: " + e.message);
    }
    setLoading("");
  }

  async function imba() {
    if (!biti) return setError("Pakia biti kwanza");
    if (!script.trim()) return setError("Andika au skani script ya wimbo");
    if (!sauti) return setError("Pakia sauti yako");
    setLoading("imba");
    setError("");
    setResultUrl("");
    try {
      const form = new FormData();
      form.append("biti", biti);
      form.append("script", script);
      form.append("sauti", sauti);
      form.append("plan", plan);
      const res = await fetch("/api/biti-yangu", { method: "POST", body: form });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Imeshindwa kutengeneza wimbo");
      }
      setResultUrl(URL.createObjectURL(await res.blob()));
    } catch (e) {
      setError("Error: " + e.message);
    }
    setLoading("");
  }

  const box = { width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", boxSizing: "border-box" };
  const btn = { width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "16px", color: "white", border: "none", display: "block", textDecoration: "none", boxSizing: "border-box", textAlign: "center", cursor: "pointer" };
  const chip = (imechaguliwa) => ({
    padding: "10px 14px", borderRadius: "999px", cursor: "pointer",
    border: "1px solid #475569",
    background: imechaguliwa ? "#d4af37" : "transparent",
    color: imechaguliwa ? "#000" : "white",
    fontWeight: imechaguliwa ? "bold" : "normal",
  });

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <Link href="/" style={{ color: "#d4af37", textDecoration: "none", fontWeight: "bold" }}>← Rudi Nyumbani</Link>

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>🎧 Biti Yangu</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>
          Pakia biti, andika au skani script ya wimbo, pakia sauti yako. AI itapangilia mizani na kuimba kwa sauti yako.
        </p>

        <p style={{ marginTop: "25px", marginBottom: "6px" }}>1. Pakia biti:</p>
        <input type="file" accept="audio/*" onChange={(e) => setBiti(e.target.files[0])} style={box} />

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>2. Script ya wimbo, andika au skani:</p>
        <label style={{ ...btn, background: "#334155", marginTop: "0" }}>
          {loading === "skani" ? "⏳ AI inasoma picha..." : "📷 Skani Wimbo kwa Kamera"}
          <input type="file" accept="image/*" capture="environment"
            onChange={(e) => skani(e.target.files[0])} style={{ display: "none" }} />
        </label>
        <textarea value={script} onChange={(e) => setScript(e.target.value)} rows={10}
          placeholder={"Andika wimbo wako hapa, hata kama haujafuata mizani AI itaupanga...\n\nMfano:\nBeti 1\n...\n\nKiitikio\n..."}
          style={{ ...box, marginTop: "12px" }} />

        <button onClick={pangilia} disabled={loading !== ""}
          style={{ ...btn, background: "#d4af37", color: "#000", fontWeight: "bold", opacity: loading !== "" ? 0.5 : 1 }}>
          {loading === "pangilia" ? "⏳ AI inapangilia mizani..." : "✨ Pangilia Script Kiotomatiki"}
        </button>

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>3. Pakia sauti yako:</p>
        <input type="file" accept="audio/*" onChange={(e) => setSauti(e.target.files[0])} style={box} />
        <p style={{ color: "#94a3b8", fontSize: "14px" }}>
          Sauti safi ya dakika 1 hadi 3 inatoa matokeo bora zaidi.
        </p>

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>4. Kifurushi:</p>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button style={chip(plan === "kawaida")} onClick={() => setPlan("kawaida")}>
            Kawaida, GPU
          </button>
          <button style={chip(plan === "premium")} onClick={() => setPlan("premium")}>
            ⭐ Premium, ubora wa studio
          </button>
        </div>

        <button onClick={imba} disabled={loading !== ""}
          style={{ ...btn, background: "#7c4dff", opacity: loading !== "" ? 0.5 : 1 }}>
          {loading === "imba" ? "⏳ AI inaimba, subiri..." : "🎤 Imba Wimbo Wangu"}
        </button>

        {error && <p style={{ color: "#ff5252", marginTop: "15px", wordBreak: "break-word" }}>{error}</p>}

        {resultUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Wimbo wako mzima:</p>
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
