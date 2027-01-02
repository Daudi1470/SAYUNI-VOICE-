"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { MITINDO } from "../lib/mitindo";

export default function StudioPage() {
  const [lyrics, setLyrics] = useState("");
  const [mtindo, setMtindo] = useState("gospel-tanzania");
  const [plan, setPlan] = useState("kawaida");
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [songUrl, setSongUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  async function start() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream);
    chunksRef.current = [];
    rec.ondataavailable = (e) => chunksRef.current.push(e.data);
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      setAudioUrl(URL.createObjectURL(blob));
      stream.getTracks().forEach((t) => t.stop());
    };
    recorderRef.current = rec;
    rec.start();
    setRecording(true);
  }

  function stop() {
    recorderRef.current.stop();
    setRecording(false);
  }

  function badiliPlan(p) {
    setPlan(p);
    const m = MITINDO.find((x) => x.id === mtindo);
    if (p === "kawaida" && m && m.plan === "premium") {
      setMtindo("gospel-tanzania");
    }
  }

  async function generate() {
    setLoading(true);
    setError("");
    setSongUrl("");
    try {
      const res = await fetch("/api/song", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lyrics, mtindo, plan }),
      });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      setSongUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e.message || "Imeshindikana kutengeneza wimbo");
    }
    setLoading(false);
  }

  const makundi = [...new Set(MITINDO.map((m) => m.kundi))];

  const btn = { width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "20px", color: "white", border: "none", display: "block", textDecoration: "none", boxSizing: "border-box", textAlign: "center" };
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

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>🎵 Tengeneza Wimbo</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Andika mashairi, chagua mtindo wa nchi yako</p>

        <textarea value={lyrics} onChange={(e) => setLyrics(e.target.value)} placeholder="Andika mashairi yako hapa..." rows={6}
          style={{ width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", marginTop: "25px", boxSizing: "border-box" }} />

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>Chagua kifurushi:</p>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={() => badiliPlan("kawaida")} style={planBtn(plan === "kawaida")}>
            Kawaida
          </button>
          <button onClick={() => badiliPlan("premium")} style={planBtn(plan === "premium")}>
            Premium ⭐
          </button>
        </div>
        <p style={{ color: "#94a3b8", fontSize: "14px", marginTop: "8px" }}>
          {plan === "kawaida"
            ? "Kawaida: kazi bora kwa bei nafuu, mitindo 6 ya msingi."
            : "Premium: kazi bora zaidi, mitindo yote ya dunia."}
        </p>

        <p style={{ marginTop: "16px", marginBottom: "6px" }}>Chagua mtindo:</p>
        <select value={mtindo} onChange={(e) => setMtindo(e.target.value)}
          style={{ width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px" }}>
          {makundi.map((kundi) => (
            <optgroup key={kundi} label={kundi}>
              {MITINDO.filter((m) => m.kundi === kundi).map((m) => {
                const imefungwa = m.plan === "premium" && plan !== "premium";
                return (
                  <option key={m.id} value={m.id} disabled={imefungwa}>
                    {m.jina}{imefungwa ? " ⭐ Premium" : ""}
                  </option>
                );
              })}
            </optgroup>
          ))}
        </select>

        <button onClick={recording ? stop : start} style={{ ...btn, background: recording ? "#e53935" : "#00c853" }}>
          {recording ? "⏹ Simamisha Kurekodi" : "🎤 Rekodi Sauti Yako"}
        </button>

        {audioUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Sikiliza sauti yako:</p>
            <audio controls src={audioUrl} style={{ width: "100%" }} />
          </div>
        )}

        <button onClick={generate} disabled={loading || !lyrics.trim()}
          style={{ ...btn, background: "#7c4dff", opacity: loading || !lyrics.trim() ? 0.5 : 1 }}>
          {loading ? "⏳ Inatengeneza wimbo..." : "🎵 Tengeneza Wimbo"}
        </button>

        {error && <p style={{ color: "#ff5252", marginTop: "15px" }}>{error}</p>}

        {songUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Wimbo wako:</p>
            <audio controls src={songUrl} style={{ width: "100%" }} />
            <a href={songUrl} download="sayuni-voice.mp3" style={{ ...btn, background: "#00c853" }}>
              ⬇️ Download Wimbo
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
