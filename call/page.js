"use client";
import { useRef, useState } from "react";
import Peer from "peerjs";

export default function CallPage() {
  const [key, setKey] = useState("");
  const [target, setTarget] = useState("zh");
  const [status, setStatus] = useState("Tayari");
  const [running, setRunning] = useState(false);
  const [myCode, setMyCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [camOn, setCamOn] = useState(true);
  const wsRef = useRef(null);
  const streamRef = useRef(null);
  const ctxRef = useRef(null);
  const playCtxRef = useRef(null);
  const nextTimeRef = useRef(0);
  const peerRef = useRef(null);
  const connRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  function playAudio(base64) {
    const ctx = playCtxRef.current;
    if (!ctx) return;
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

  function setupConn(conn) {
    connRef.current = conn;
    conn.on("open", () => setStatus("Mmeunganishwa, ongeeni sasa"));
    conn.on("data", (d) => { if (d.type === "audio") playAudio(d.data); });
    conn.on("close", () => setStatus("Mwenzako ametoka"));
  }

  function showRemote(stream) {
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = stream;
  }

  async function prepare() {
    if (!key.trim()) { setStatus("Weka API key kwanza"); return null; }
    playCtxRef.current = new AudioContext({ sampleRate: 24000 });
    nextTimeRef.current = 0;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" }, audio: true
    });
    streamRef.current = stream;
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    startGemini(stream);
    setRunning(true);
    return new MediaStream(stream.getVideoTracks());
  }

  async function createRoom() {
    const videoOnly = await prepare();
    if (!videoOnly) return;
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    const peer = new Peer("sayuni-" + code);
    peerRef.current = peer;
    peer.on("open", () => { setMyCode(code); setStatus("Mpe mwenzako code hii, subiri aingie"); });
    peer.on("connection", setupConn);
    peer.on("call", (call) => { call.answer(videoOnly); call.on("stream", showRemote); });
    peer.on("error", (e) => setStatus("Peer error: " + e.type));
  }

  async function joinRoom() {
    if (!joinCode.trim()) { setStatus("Weka code ya mwenzako"); return; }
    const videoOnly = await prepare();
    if (!videoOnly) return;
    const peer = new Peer();
    peerRef.current = peer;
    peer.on("open", () => {
      const hostId = "sayuni-" + joinCode.trim().toUpperCase();
      setupConn(peer.connect(hostId));
      const call = peer.call(hostId, videoOnly);
      call.on("stream", showRemote);
      setStatus("Inaunganisha...");
    });
    peer.on("error", (e) => setStatus("Peer error: " + e.type));
  }

  function startGemini(stream) {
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
      if (msg.setupComplete) beginMic(stream);
      const parts = msg.serverContent?.modelTurn?.parts || [];
      for (const p of parts) {
        if (p.inlineData?.data && connRef.current?.open) {
          connRef.current.send({ type: "audio", data: p.inlineData.data });
        }
      }
    };
    ws.onerror = () => setStatus("Gemini imeshindikana, angalia API key");
  }

  function beginMic(stream) {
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

  function toggleCam() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (track) { track.enabled = !track.enabled; setCamOn(track.enabled); }
  }

  function stop() {
    wsRef.current?.close();
    connRef.current?.close();
    peerRef.current?.destroy();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    ctxRef.current?.close();
    playCtxRef.current?.close();
    setRunning(false);
    setMyCode("");
    setStatus("Imesimama");
  }

  const input = { width: "100%", padding: 12, marginBottom: 12, boxSizing: "border-box" };
  const btn = { width: "100%", padding: 16, fontSize: 18, marginBottom: 12 };

  return (
    <main style={{ padding: 16, fontFamily: "sans-serif", maxWidth: 480, margin: "0 auto" }}>
      <h1>Sayuni Video Call</h1>
      <div style={{ position: "relative", background: "#000", borderRadius: 12, overflow: "hidden", aspectRatio: "3/4" }}>
        <video ref={remoteVideoRef} autoPlay playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <video ref={localVideoRef} autoPlay playsInline muted style={{ position: "absolute", right: 10, bottom: 10, width: 110, borderRadius: 10, border: "2px solid #fff" }} />
      </div>
      <p>{status}</p>
      {myCode && <h2>Code yako: {myCode}</h2>}
      {!running ? (
        <>
          <input type="password" placeholder="Weka Gemini API key" value={key} onChange={(e) => setKey(e.target.value)} style={input} />
          <label>Sauti yangu itafsiriwe kwenda:</label>
          <select value={target} onChange={(e) => setTarget(e.target.value)} style={input}>
            <option value="zh">Kichina</option>
            <option value="sw">Kiswahili</option>
            <option value="en">Kiingereza</option>
          </select>
          <button onClick={createRoom} style={btn}>Tengeneza room</button>
          <input placeholder="Weka code ya mwenzako" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} style={input} />
          <button onClick={joinRoom} style={btn}>Ingia kwenye room</button>
        </>
      ) : (
        <>
          <button onClick={toggleCam} style={btn}>{camOn ? "Zima kamera" : "Washa kamera"}</button>
          <button onClick={stop} style={btn}>Kata simu</button>
        </>
      )}
    </main>
  );
}
