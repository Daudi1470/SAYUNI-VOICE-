"use client";
import { useRef, useState } from "react";

export default function CallPage() {
  const [status, setStatus] = useState("Tayari");
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);
  const streamRef = useRef(null);
  const inputCtxRef = useRef(null);
  const outputCtxRef = useRef(null);
  const processorRef = useRef(null);
  const nextPlayRef = useRef(0);

  function floatToBase64(float32) {
    const buffer = new ArrayBuffer(float32.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < float32.length; i++) {
      let s = Math.max(-1, Math.min(1, float32[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  function playAudio(base64) {
    const ctx = outputCtxRef.current;
    if (!ctx) return;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const samples = new Int16Array(bytes.buffer);
    const audioBuffer = ctx.createBuffer(1, samples.length, 24000);
    const channel = audioBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) channel[i] = samples[i] / 32768;
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    const start = Math.max(ctx.currentTime, nextPlayRef.current);
    source.start(start);
    nextPlayRef.current = start + audioBuffer.duration;
  }

  async function start() {
    try {
      setStatus("Naomba token...");
      const tokenRes = await fetch("/api/token", { method: "POST" });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok) throw new Error(JSON.stringify(tokenData));

      setStatus("Naomba microphone...");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      outputCtxRef.current = new AudioContext({ sampleRate: 24000 });
      nextPlayRef.current = 0;

      const url = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?access_token=" + encodeURIComponent(tokenData.token);
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({
          setup: {
            model: "models/gemini-3.1-flash-live-preview",
            generationConfig: { responseModalities: ["AUDIO"] },
            systemInstruction: { parts: [{ text: "Wewe ni msaidizi wa sauti. Ongea Kiswahili kifupi na wazi." }] }
          }
        }));
        setStatus("Imeunganishwa, ongea sasa");
        setConnected(true);

        const inputCtx = new AudioContext({ sampleRate: 16000 });
        inputCtxRef.current = inputCtx;
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;
        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const data = floatToBase64(e.inputBuffer.getChannelData(0));
          ws.send(JSON.stringify({
            realtimeInput: { audio: { data, mimeType: "audio/pcm;rate=16000" } }
          }));
        };
        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = async (event) => {
        const text = typeof event.data === "string" ? event.data : await event.data.text();
        const msg = JSON.parse(text);
        const parts = msg.serverContent?.modelTurn?.parts || [];
        for (const part of parts) {
          if (part.inlineData?.data) playAudio(part.inlineData.data);
        }
      };

      ws.onerror = () => setStatus("Kuna error ya connection");
      ws.onclose = (e) => {
        setStatus("Imefungwa: " + e.code + " " + e.reason);
        setConnected(false);
      };
    } catch (err) {
      setStatus("Error: " + err.message);
    }
  }

  function stop() {
    processorRef.current?.disconnect();
    inputCtxRef.current?.close();
    outputCtxRef.current?.close();
    streamRef.current?.getTracks().forEach(t => t.stop());
    wsRef.current?.close();
    setConnected(false);
    setStatus("Imesimamishwa");
  }

  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>AI Call</h1>
      <p>{status}</p>
      {!connected ? (
        <button onClick={start} style={{ padding: "14px 22px", fontSize: 18 }}>Anza Call</button>
      ) : (
        <button onClick={stop} style={{ padding: "14px 22px", fontSize: 18 }}>Simamisha</button>
      )}
    </main>
  );
}
