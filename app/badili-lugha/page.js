"use client";

import Link from "next/link";
import { useRef, useState } from "react";

const LUGHA = [
  ["sw", "Kiswahili"], ["en", "English"], ["fr", "Français"],
  ["es", "Español"], ["pt", "Português"], ["ar", "العربية"],
  ["de", "Deutsch"], ["it", "Italiano"], ["hi", "हिन्दी"],
  ["zh", "中文"], ["ja", "日本語"], ["ko", "한국어"],
  ["ru", "Русский"], ["tr", "Türkçe"], ["so", "Soomaali"],
  ["am", "አማርኛ"], ["ha", "Hausa"], ["yo", "Yorùbá"],
  ["ig", "Igbo"], ["zu", "isiZulu"],
];

export default function BadiliLughaPage() {
  const [to, setTo] = useState("en");
  const [plan, setPlan] = useState("kawaida");
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [resultUrl, setResultUrl] = useState("");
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
      setAudioBlob(blob);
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

  function chaguaFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setAudioBlob(file);
    setAudioUrl(URL.createObjectURL(file));
  }

  async function badili() {
    setLoading(true);
    setError("");
    setResultUrl("");
    try {
      const form = new FormData();
      form.append("audio", audioBlob);
      form.append("to", to);
      form.append("plan", plan);
      const res = await fetch("/api/dub", { method: "POST", body: form });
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

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>🌍 Badili Lugha</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Sauti yako, lugha nyingine</p>

        <button onClick={recording ? stop : start} style={{ ...btn, background: recording ? "#e53935" : "#00c853" }}>
          {recording ? "⏹ Simamisha Kurekodi" : "🎤 Rekodi Sauti Yako"}
        </button>

        <p style={{ textAlign: "center", color: "#94a3b8", margin: "16px 0 0" }}>au</p>

        <input type="file" accept="audio/*" onChange={chaguaFile}
          style={{ ...box, marginTop: "10px", background: "#1e293b", color: "white" }} />

        {audioUrl && (
          <div style={{ marginTop: "20px" }}>
            <p>Sauti yako ya asili:</p>
            <audio controls src={audioUrl} style={{ width: "100%" }} />
          </div>
        )}

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>Badilisha kwenda lugha:</p>
        <select value={to} onChange={(e) => setTo(e.target.value)} style={box}>
          {LUGHA.map(([code, jina]) => <option key={code} value={code}>{jina}</option>)}
        </select>

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>Chagua kifurushi:</p>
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
            ? "Kawaida: bei nafuu, sauti nzuri ya Gemini."
            : "Premium: ubora mkubwa, sauti yako mwenyewe kwa ElevenLabs."}
        </p>

        <button onClick={badili} disabled={loading || !audioBlob}
          style={{ ...btn, background: "#7c4dff", opacity: loading || !audioBlob ? 0.5 : 1 }}>
          {loading ? "⏳ Inabadili lugha..." : "🌍 Badili Lugha"}
        </button>

        {error && <p style={{ color: "#ff5252", marginTop: "15px", wordBreak: "break-word" }}>{error}</p>}

        {resultUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Sauti kwa lugha mpya:</p>
            <audio controls src={resultUrl} style={{ width: "100%" }} />
            <a href={resultUrl} download="sayuni-badili-lugha.mp3" style={{ ...btn, background: "#00c853" }}>
              ⬇️ Download Sauti
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
