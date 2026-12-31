"use client";
import { useState } from "react";

export default function Sauti() {
  const [text, setText] = useState("");
  const [audio, setAudio] = useState("");
  const [msg, setMsg] = useState("");

  async function tengeneza() {
    setMsg("Inatengeneza...");
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      const data = await res.json();
      setMsg(data.error || "Imeshindikana");
      return;
    }
    const blob = await res.blob();
    setAudio(URL.createObjectURL(blob));
    setMsg("");
  }

  return (
    <main style={{ padding: 20 }}>
      <h1>Script to Voice</h1>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Andika maneno hapa..."
        rows={6}
        style={{ width: "100%" }}
      />
      <button onClick={tengeneza}>Tengeneza Sauti</button>
      <p>{msg}</p>
      {audio && <audio controls src={audio} />}
    </main>
  );
}
