"use client";

import Link from "next/link";
import { useRef, useState } from "react";

export default function StudioPage() {
  const [lyrics, setLyrics] = useState("");
  const [genre, setGenre] = useState("Bongo Flava");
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

  async function generate() {
    setLoading(true);
    setError("");
    setSongUrl("");
    try {
      const res = await fetch("/api/song", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lyrics, genre }),
      });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      setSongUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e.message || "Imeshindikana kutengeneza wimbo");
    }
    setLoading(false);
  }

  const btn = { width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "20px", color: "white", border: "none", display: "block", textDecoration: "none", boxSizing: "border-box", textAlign: "center" };

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <Link href="/" style={{ color: "#d4af37", textDecoration: "none", fontWeight: "bold" }}>← Rudi Nyumbani</Link>

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>🎵 Tengeneza Wimbo</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>Andika mashairi, chagua aina ya muziki</p>

        <textarea value={lyrics} onChange={(e) => setLyrics(e.target.value)} placeholder="Andika mashairi yako hapa..." rows={6}
          style={{ width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", marginTop: "25px", boxSizing: "border-box" }} />

        <select value={genre} onChange={(e) => setGenre(e.target.value)}
          style={{ width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", marginTop: "15px" }}>
          <option>Bongo Flava</option>
          <option>Singeli</option>
          <option>Gospel</option>
          <option>Taarab</option>
          <option>Hip Hop</option>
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
