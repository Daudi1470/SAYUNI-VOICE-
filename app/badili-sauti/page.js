"use client";

import Link from "next/link";
import { useRef, useState } from "react";

export default function BadiliSautiPage() {
  const [voice, setVoice] = useState("mwanamke");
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
      form.append("voice", voice);
      const res = await fetch("/api/voice-convert", { method: "POST", body: form });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      setResultUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError("Badili Sauti bado haijaunganishwa na AI");
    }
    setLoading(false);
  }

  const box = { width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", boxSizing: "border-box" };
  const btn = { width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "16px", color: "white", border: "none", display: "block", textDecoration: "none", boxSizing: "border-box", textAlign: "center" };

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <Link href="/" style={{ color: "#d4af37", textDecoration: "none", fontWeight: "bold" }}>← Rudi Nyumbani</Link>

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>🎙️ Badili Sauti</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Imba au ongea, ibadilike kuwa sauti nyingine</p>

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

        <p style={{ marginTop: "20px", marginBottom: "6px" }}>Badilisha kuwa:</p>
        <select value={voice} onChange={(e) => setVoice(e.target.value)} style={box}>
          <option value="mwanamke">👩 Sauti ya Mwanamke</option>
          <option value="mwanaume">👨 Sauti ya Mwanaume</option>
          <option value="mtoto">🧒 Sauti ya Mtoto</option>
          <option value="mzee">👴 Sauti ya Mzee</option>
        </select>

        <button onClick={badili} disabled={loading || !audioBlob}
          style={{ ...btn, background: "#7c4dff", opacity: loading || !audioBlob ? 0.5 : 1 }}>
          {loading ? "⏳ Inabadili sauti..." : "✨ Badili Sauti"}
        </button>

        {error && <p style={{ color: "#ff5252", marginTop: "15px" }}>{error}</p>}

        {resultUrl && (
          <div style={{ marginTop: "25px" }}>
            <p>Sauti iliyobadilishwa:</p>
            <audio controls src={resultUrl} style={{ width: "100%" }} />
            <a href={resultUrl} download="sayuni-badili-sauti.mp3" style={{ ...btn, background: "#00c853" }}>
              ⬇️ Download Sauti
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
