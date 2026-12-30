"use client";
import { useRef, useState } from "react";

export default function CallPage() {
  const [key, setKey] = useState("");
  const [target, setTarget] = useState("zh");
  const [status, setStatus] = useState("Tayari");
  const [running, setRunning] = useState(false);
  const wsRef = useRef(null);
  const streamRef = useRef(null);
  const ctxRef = useRef(null);
  const playCtxRef = useRef(null);
  const nextTimeRef = useRef(0);

  function playAudio(base64) {
    const ctx = playCtxRef.current;
    const raw = atob(base64);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const pcm = new Int16Array(bytes.buffer);
    const buffer = ctx.createBuffer(1, pcm.length, 24000);
    const ch = buffer.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 32768;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    const start = Math.max(ctx.currentTime, nextTimeRef.current);
    src.start(start);
    nextTimeRef.current = start + buffer.duration;
  }

  async function start() {
    if (!key.trim()) { setStatus("Weka API key kwanza"); return; }
    setStatus("Inaunganisha...");
    playCtxRef.current = new AudioContext({ sampleRate: 24000 });
    nextTimeRef.current = 0;
    const ws = new WebSocket(
      "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=" + key.trim()
    );
    wsRef.current = ws;
    ws.onopen = () => {
      ws.send(JSON.stringify({
        setup: {
          model: "models/gemini-4-live-translate",
          generationConfig: {
            responseModalities: ["AUDIO"],
            translationConfig: { targetLanguageCode: target, echoTargetLanguage: false }
          }
        }
      }));
    };
    ws.onmessage = async (event) => {
      const text = event.data instanceof Blob ? await event.data.text() : event.data;
      const msg = JSON.parse(text);
      if (msg.setupComplete) { setStatus("Ongea sasa"); beginMic(); }
      const parts = msg.serverContent?.modelTurn?.parts || [];
      for (const p of parts) {
        if (p.inlineData?.data) playAudio(p.inlineData.data);
      }
    };
    ws.onerror = () => setStatus("Imeshindikana, angalia API key");
    ws.onclose = () => { setRunning(false); setStatus("Imesimama"); };
    setRunning(true);
  }

  async function beginMic() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    const ctx = new AudioContext({ sampleRate: 16000 });
    ctxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(4096, 1, 1);
    source.connect(proc);
    proc.connect(ctx.destination);
    proc.onaudioprocess = (e) => {
      if (wsRef.current?.readyState !== 1) return;
      const input = e.inputBuffer.getChannelData(0);
      const pcm = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        pcm[i] = Math.max(-1, Math.min(1, input[i])) * 32767;
      }
      let binary = "";
      const bytes = new Uint8Array(pcm.buffer);
      for (let i = 0; i < bytes.length; i += 8192) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
      }
      wsRef.current.send(JSON.stringify({
        realtimeInput: { audio: { data: btoa(binary), mimeType: "audio/pcm;rate=16000" } }
      }));
    };
  }

  function stop() {
    wsRef.current?.close();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    ctxRef.current?.close();
    playCtxRef.current?.close();
    setRunning(false);
    setStatus("Imesimama");
  }

  return (
    <main style={{ padding: 24, fontFamily: "sans-serif", maxWidth: 480, margin: "0 auto" }}>
      <h1>Sayuni Call</h1>
      <p>Ongea Kiswahili, sikia sauti yako ikiongea lugha nyingine.</p>
      <input
        type="password"
        placeholder="Weka Gemini API key"
        value={key}
        onChange={(e) => setKey(e.target.value)}
        style={{ width: "100%", padding: 12, marginBottom: 12 }}
      />
      <select value={target} onChange={(e) => setTarget(e.target.value)} style={{ width: "100%", padding: 12, marginBottom: 12 }}>
        <option value="zh">Kichina</option>
        <option value="sw">Kiswahili</option>
        <option value="en">Kiingereza</option>
      </select>
      {!running
        ? <button onClick={start} style={{ width: "100%", padding: 16, fontSize: 18 }}>Anza kuongea</button>
        : <button onClick={stop} style={{ width: "100%", padding: 16, fontSize: 18 }}>Simamisha</button>}
      <p>{status}</p>
    </main>
  );
}
