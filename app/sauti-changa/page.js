"use client";

import Link from "next/link";
import { useState } from "react";

const RIKA = ["7", "14", "21", "28", "35", "42", "50", "mzee"];

const MITINDO = {
  mwanaume: [
    ["kawaida", "Ya kawaida"],
    ["nzito", "Nzito"],
    ["upole", "Ya upole"],
    ["kali", "Kali"],
    ["kigugumizi", "Kigugumizi"],
    ["kufuka", "Iliyofuka"],
  ],
  mwanamke: [
    ["kawaida", "Ya kawaida"],
    ["nyororo", "Nyororo"],
    ["kulalamika", "Ya kulalamika"],
    ["ushawishi", "Yenye ushawishi"],
    ["upole", "Ya upole"],
    ["kali", "Kali"],
  ],
};

export default function SautiChangaPage() {
  const [sehemu, setSehemu] = useState("badili");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resultUrl, setResultUrl] = useState("");

  // Badili sauti yangu
  const [audio, setAudio] = useState(null);
  const [jinsia, setJinsia] = useState("mwanaume");
  const [rika, setRika] = useState("21");
  const [mtindo, setMtindo] = useState("kawaida");
  const [plan, setPlan] = useState("kawaida");

  // Buni sauti mpya
  const [maelezo, setMaelezo] = useState("");
  const [jinsiaBuni, setJinsiaBuni] = useState("mwanamke");
  const [umri, setUmri] = useState("kijana");
  const [jaribio, setJaribio] = useState("Karibu Sayuni Voice, sauti kutoka mji wa Daudi.");

  function badiliJinsia(j) {
    setJinsia(j);
    setMtindo("kawaida");
  }

  async function badiliSauti() {
    if (!audio) return setError("Pakia sauti yako kwanza");
    setLoading(true);
    setError("");
    setResultUrl("");
    try {
      const form = new FormData();
      form.append("audio", audio);
      form.append("jinsia", jinsia);
      form.append("rika", rika);
      form.append("mtindo", mtindo);
      form.append("plan", plan);
      const res = await fetch("/api/sauti-changa", { method: "POST", body: form });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Imeshindwa kubadili sauti");
      }
      setResultUrl(URL.createObjectURL(await res.blob()));
    } catch (e) {
      setError("Error: " + e.message);
    }
    setLoading(false);
  }

  async function tengeneza() {
    setLoading(true);
    setError("");
    setResultUrl("");
    try {
      const res = await fetch("/api/voice-design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maelezo, jinsia: jinsiaBuni, umri, jaribio }),
      });
      if (!res.ok) throw new Error(await res.text());
      setResultUrl(URL.createObjectURL(await res.blob()));
    } catch (e) {
      setError("Error: " + e.message);
    }
    setLoading(false);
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

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>✨ Sauti Changa</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Badili sauti yako iwe ya rika lingine, au buni sauti mpya kabisa</p>

        <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
          <button style={{ ...chip(sehemu === "badili"), flex: 1, padding: "14px" }} onClick={() => setSehemu("badili")}>
            🎙️ Badili Sauti Yangu
          </button>
          <button style={{ ...chip(sehemu === "buni"), flex: 1, padding: "14px" }} onClick={() => setSehemu("buni")}>
            ✨ Buni Sauti Mpya
          </button>
        </div>

        {sehemu === "badili" && (
          <div>
            <p style={{ marginTop: "25px", marginBottom: "6px" }}>1. Pakia sauti yako:</p>
            <input type="file" accept="audio/*" onChange={(e) => setAudio(e.target.files[0])} style={box} />

            <p style={{ marginTop: "20px", marginBottom: "6px" }}>2. Jinsia:</p>
            <div style={{ display: "flex", gap: "8px" }}>
              <button style={chip(jinsia === "mwanaume")} onClick={() => badiliJinsia("mwanaume")}>👨 Mwanaume</button>
              <button style={chip(jinsia === "mwanamke")} onClick={() => badiliJinsia("mwanamke")}>👩 Mwanamke</button>
            </div>

            <p style={{ marginTop: "20px", marginBottom: "6px" }}>3. Rika:</p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {RIKA.map((r) => (
                <button key={r} style={chip(rika === r)} onClick={() => setRika(r)}>
                  {r === "mzee" ? "Mzee zaidi" : `Miaka ${r}`}
                </button>
              ))}
            </div>

            <p style={{ marginTop: "20px", marginBottom: "6px" }}>4. Mtindo:</p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {MITINDO[jinsia].map(([thamani, jina]) => (
                <button key={thamani} style={chip(mtindo === thamani)} onClick={() => setMtindo(thamani)}>
                  {jina}
                </button>
              ))}
            </div>

            <p style={{ marginTop: "20px", marginBottom: "6px" }}>5. Kifurushi:</p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button style={chip(plan === "kawaida")} onClick={() => setPlan("kawaida")}>
                Kawaida, kunakili sauti
              </button>
              <button style={chip(plan === "premium")} onClick={() => setPlan("premium")}>
                ⭐ Premium, kubuni sauti mpya
              </button>
            </div>

            <button onClick={badiliSauti} disabled={loading}
              style={{ ...btn, background: "#7c4dff", opacity: loading ? 0.5 : 1 }}>
              {loading ? "⏳ Inabadili sauti..." : "🎙️ Badili Sauti"}
            </button>
          </div>
        )}

        {sehemu === "buni" && (
          <div>
            <p style={{ marginTop: "25px", marginBottom: "6px" }}>1. Elezea sauti:</p>
            <textarea value={maelezo} onChange={(e) => setMaelezo(e.target.value)}
              placeholder="Mfano: sauti laini ya kuimba gospel, yenye furaha..." rows={3} style={box} />

            <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
              <select value={jinsiaBuni} onChange={(e) => setJinsiaBuni(e.target.value)} style={{ ...box, flex: 1 }}>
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
          </div>
        )}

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
