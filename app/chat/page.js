"use client";
import { useEffect, useRef, useState } from "react";

export default function ChatPage() {
  const [room, setRoom] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [status, setStatus] = useState("Tayari");
  const [lang, setLang] = useState("sw");
  const langRef = useRef("sw");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [recording, setRecording] = useState(false);
  const connRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setRoom(p.get("room") || "");
    setIsHost(p.get("host") === "1");
  }, []);

  useEffect(() => { langRef.current = lang; }, [lang]);

  function createRoom() {
    const id = Math.random().toString(36).slice(2, 8);
    window.location.href = "/chat?room=" + id + "&host=1";
  }

  const guestLink = room ? window.location.origin + "/chat?room=" + room : "";

  function loadPeerJS() {
    return new Promise((resolve, reject) => {
      if (window.Peer) return resolve();
      const s = document.createElement("script");
      s.src = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
      s.onload = resolve; s.onerror = reject;
      document.body.appendChild(s);
    });
  }

  async function translate(payload) {
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, targetLang: langRef.current })
    });
    const data = await res.json();
    return data.translated || "(tafsiri imeshindwa)";
  }

  function blobToBase64(blob) {
    return new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result.split(",")[1]);
      r.readAsDataURL(blob);
    });
  }

  async function onData(data) {
    if (data.type === "text") {
      const translated = await translate({ text: data.text });
      setMessages(m => [...m, { mine: false, text: translated, original: data.text }]);
    }
    if (data.type === "voice") {
      const blob = new Blob([data.audio], { type: data.mimeType });
      const url = URL.createObjectURL(blob);
      const base64 = await blobToBase64(blob);
      const translated = await translate({ audioBase64: base64, mimeType: data.mimeType });
      setMessages(m => [...m, { mine: false, text: translated, audioUrl: url }]);
    }
  }

  async function connect() {
    setStatus("Naunganisha...");
    await loadPeerJS();
    const peer = new window.Peer(isHost ? "sayuni-chat-" + room : undefined);
    peer.on("open", () => {
      if (isHost) {
        setStatus("Unasubiri mwenzako aingie kwa link...");
      } else {
        const conn = peer.connect("sayuni-chat-" + room, { reliable: true });
        setupConn(conn);
      }
    });
    peer.on("connection", setupConn);
    peer.on("error", e => setStatus("Error: " + e.type));
  }

  function setupConn(conn) {
    connRef.current = conn;
    conn.on("open", () => setStatus("Mmeunganishwa, andikeni sasa"));
    conn.on("data", onData);
    conn.on("close", () => setStatus("Mwenzako ametoka"));
  }

  function sendText() {
    if (!input.trim() || !connRef.current) return;
    connRef.current.send({ type: "text", text: input });
    setMessages(m => [...m, { mine: true, text: input }]);
    setInput("");
  }

  async function toggleRecord() {
    if (recording) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    recorderRef.current = recorder;
    chunksRef.current = [];
    recorder.ondataavailable = e => chunksRef.current.push(e.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
      const buffer = await blob.arrayBuffer();
      connRef.current?.send({ type: "voice", audio: buffer, mimeType: recorder.mimeType });
      setMessages(m => [...m, { mine: true, text: "🎤 Voice note", audioUrl: URL.createObjectURL(blob) }]);
    };
    recorder.start();
    setRecording(true);
  }

  if (!room) {
    return (
      <main style={{ padding: 24, fontFamily: "sans-serif" }}>
        <h1>Sayuni Chat</h1>
        <p>Tengeneza link ya chat, mtumie mwenzako.</p>
        <button onClick={createRoom} style={{ padding: "14px 22px", fontSize: 18 }}>
          Tengeneza Link ya Chat
        </button>
      </main>
    );
  }

  return (
    <main style={{ padding: 16, fontFamily: "sans-serif", maxWidth: 600, margin: "0 auto" }}>
      <h1>Sayuni Chat</h1>
      <p>{status}</p>

      <label>Lugha ninayotaka kusoma: </label>
      <select value={lang} onChange={e => setLang(e.target.value)} style={{ fontSize: 18, padding: 8 }}>
        <option value="sw">Kiswahili</option>
        <option value="zh">Kichina</option>
        <option value="en">Kiingereza</option>
      </select>

      {isHost && (
        <div style={{ margin: "12px 0" }}>
          <p style={{ wordBreak: "break-all" }}>{guestLink}</p>
          <button onClick={() => navigator.clipboard.writeText(guestLink)} style={{ padding: "10px 16px" }}>
            Nakili Link
          </button>
        </div>
      )}

      <button onClick={connect} style={{ padding: "12px 20px", fontSize: 16, margin: "12px 0" }}>
        Unganisha
      </button>

      <div style={{ minHeight: 300, border: "1px solid #ccc", borderRadius: 12, padding: 12, marginBottom: 12 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ textAlign: m.mine ? "right" : "left", marginBottom: 10 }}>
            <div style={{
              display: "inline-block", padding: "8px 12px", borderRadius: 14,
              background: m.mine ? "#d9fdd3" : "#f0f0f0", maxWidth: "80%", textAlign: "left"
            }}>
              {m.text}
              {m.original && m.original !== m.text && (
                <div style={{ fontSize: 12, color: "#777", marginTop: 4 }}>{m.original}</div>
              )}
              {m.audioUrl && <div><audio controls src={m.audioUrl} style={{ maxWidth: 220 }} /></div>}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendText()}
          placeholder="Andika ujumbe..."
          style={{ flex: 1, padding: 12, fontSize: 16, borderRadius: 24, border: "1px solid #ccc" }}
        />
        <button onClick={toggleRecord} style={{ padding: "12px 16px", borderRadius: 24, fontSize: 18 }}>
          {recording ? "⏹️" : "🎤"}
        </button>
        <button onClick={sendText} style={{ padding: "12px 18px", borderRadius: 24, fontSize: 16 }}>
          Tuma
        </button>
      </div>
    </main>
  );
}
