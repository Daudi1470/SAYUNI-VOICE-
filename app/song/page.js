"use client";
import { useRef, useState } from "react";

export default function Home() {
  const [lyrics, setLyrics] = useState("");
  const [genre, setGenre] = useState("Bongo Flava");
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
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

  return (
    <main style={{ padding: "40px 20px", maxWidth: "600px", margin: "0 auto", textAlign: "center" }}>
      <h1 style={{ fontSize: "42px" }}>SAYUNI VOICE</h1>
      <p style={{ color: "#cccccc" }}>Tengeneza wimbo kwa sauti yako mwenyewe</p>

      <textarea
        value={lyrics}
        onChange={(e) => setLyrics(e.target.value)}
        placeholder="Andika mashairi yako hapa..."
        rows={6}
        style={{ width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", marginTop: "25px" }}
      />

      <select
        value={genre}
        onChange={(e) => setGenre(e.target.value)}
        style={{ width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", marginTop: "15px" }}
      >
        <option>Bongo Flava</option>
        <option>Singeli</option>
        <option>Gospel</option>
        <option>Taarab</option>
        <option>Hip Hop</option>
      </select>

      <button
        onClick={recording ? stop : start}
        style={{ width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "20px", background: recording ? "#e53935" : "#00c853", color: "white", border: "none" }}
      >
        {recording ? "⏹ Simamisha Kurekodi" : "🎤 Rekodi Sauti Yako"}
      </button>

      {audioUrl && (
        <div style={{ marginTop: "25px" }}>
          <p>Sikiliza sauti yako:</p>
          <audio controls src={audioUrl} style={{ width: "100%" }} />
          <p style={{ color: "#888888" }}>Mtindo: {genre}</p>
        </div>
      )}
    </main>
  );
}
