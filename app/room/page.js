"use client";
import { useEffect, useRef, useState } from "react";

const LANGS = [
  ["sw","Kiswahili"],["en","English"],["fr","Français"],["es","Español"],
  ["pt","Português"],["ar","العربية"],["de","Deutsch"],["it","Italiano"],
  ["hi","हिन्दी"],["zh","中文"],["ja","日本語"],["ko","한국어"],
  ["ru","Русский"],["tr","Türkçe"],["nl","Nederlands"],["id","Bahasa Indonesia"],
  ["ur","اردو"],["bn","বাংলা"],["fa","فارسی"],["pl","Polski"],
  ["uk","Українська"],["vi","Tiếng Việt"],["th","ไทย"],["ms","Bahasa Melayu"],
  ["fil","Filipino"],["ha","Hausa"],["yo","Yorùbá"],["ig","Igbo"],
  ["am","አማርኛ"],["so","Soomaali"],["zu","isiZulu"],["af","Afrikaans"],
  ["sv","Svenska"],["no","Norsk"],["da","Dansk"],["fi","Suomi"],
  ["el","Ελληνικά"],["he","עברית"],["ro","Română"],["cs","Čeština"],
  ["hu","Magyar"],["bg","Български"],["hr","Hrvatski"],["sr","Српски"],
  ["sk","Slovenčina"],["sl","Slovenščina"],["lt","Lietuvių"],["lv","Latviešu"],
  ["et","Eesti"],["ta","தமிழ்"],["te","తెలుగు"],["ml","മലയാളം"],
  ["kn","ಕನ್ನಡ"],["mr","मराठी"],["gu","ગુજરાતી"],["pa","ਪੰਜਾਬੀ"],
  ["ne","नेपाली"],["si","සිංහල"],["km","ខ្មែរ"],["lo","ລາວ"],
  ["my","မြန်မာ"],["ka","ქართული"],["az","Azərbaycan"],["kk","Қазақша"],
  ["uz","Oʻzbek"],["mn","Монгол"],["ps","پښتو"],["ku","Kurdî"],
  ["ca","Català"],["eu","Euskara"],["gl","Galego"],["is","Íslenska"],
  ["ga","Gaeilge"],["cy","Cymraeg"],["mt","Malti"],["sq","Shqip"],
  ["mk","Македонски"],["bs","Bosanski"],["xh","isiXhosa"],["st","Sesotho"],
];

export default function RoomPage() {
  const [status, setStatus] = useState("Tayari");
  const [room, setRoom] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [started, setStarted] = useState(false);
  const [hearLang, setHearLang] = useState("sw");
  const hearLangRef = useRef("sw");
  const peerRef = useRef(null);
  const streamRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const geminiWsRef = useRef(null);
  const inputCtxRef = useRef(null);
  const outputCtxRef = useRef(null);
  const processorRef = useRef(null);
  const nextPlayRef = useRef(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setRoom(params.get("room") || "");
    setIsHost(params.get("host") === "1");
    const saved = localStorage.getItem("sayuni-lang");
    if (saved && LANGS.some(([c]) => c === saved)) setHearLang(saved);
  }, []);

  function createRoom() {
    const id = Math.random().toString(36).slice(2, 8);
    window.location.href = "/room?room=" + id + "&host=1";
  }

  const guestLink = room ? window.location.origin + "/room?room=" + room : "";

  async function copyLink() {
    await navigator.clipboard.writeText(guestLink);
    setStatus("Link imenakiliwa, mtumie mwenzako");
  }

  function loadPeerJS() {
    return new Promise((resolve, reject) => {
      if (window.Peer) return resolve();
      const s = document.createElement("script");
      s.src = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
      s.onload = resolve;
      s.onerror = reject;
      document.body.appendChild(s);
    });
  }

  function floatToBase64(float32) {
    const buffer = new ArrayBuffer(float32.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < float32.length; i++) {
      const s = Math.max(-1, Math.min(1, float32[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    let binary = "";
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  function playTranslated(base64) {
    const ctx = outputCtxRef.current;
    if (!ctx) return;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const samples = new Int16Array(bytes.buffer);
    const buf = ctx.createBuffer(1, samples.length, 24000);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < samples.length; i++) ch[i] = samples[i] / 32768;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    const start = Math.max(ctx.currentTime, nextPlayRef.current);
    src.start(start);
    nextPlayRef.current = start + buf.duration;
  }

  async function startTranslation(remoteStream) {
    try {
      setStatus("Mwenzako ameingia, naunganisha tafsiri...");
      const tokenRes = await fetch("/api/token", { method: "POST" });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok) throw new Error(JSON.stringify(tokenData));

      outputCtxRef.current = new AudioContext({ sampleRate: 24000 });
      nextPlayRef.current = 0;

      const url = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=" + encodeURIComponent(tokenData.token);
      const ws = new WebSocket(url);
      geminiWsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({
          setup: {
            model: "models/gemini-3.5-live-translate-preview",
            generationConfig: {
              responseModalities: ["AUDIO"],
              translationConfig: {
                targetLanguageCode: hearLangRef.current,
                echoTargetLanguage: false
              }
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {}
          }
        }));

        const inputCtx = new AudioContext({ sampleRate: 16000 });
        inputCtxRef.current = inputCtx;
        const source = inputCtx.createMediaStreamSource(remoteStream);
        const processor = inputCtx.createScriptProcessor(2048, 1, 1);
        processorRef.current = processor;
        processor.onaudioprocess = (e) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          ws.send(JSON.stringify({
            realtimeInput: {
              audio: {
                data: floatToBase64(e.inputBuffer.getChannelData(0)),
                mimeType: "audio/pcm;rate=16000"
              }
            }
          }));
        };
        source.connect(processor);
        processor.connect(inputCtx.destination);
        setStatus("Tafsiri imewashwa, ongeeni sasa");
      };

      ws.onmessage = async (event) => {
        const text = typeof event.data === "string" ? event.data : await event.data.text();
        const msg = JSON.parse(text);
        const parts = msg.serverContent?.modelTurn?.parts || [];
        for (const part of parts) {
          if (part.inlineData?.data) playTranslated(part.inlineData.data);
        }
      };

      ws.onclose = (e) => setStatus("Tafsiri imefungwa: " + e.code + " " + e.reason);
      ws.onerror = () => setStatus("Error ya tafsiri");
    } catch (e) {
      setStatus("Tafsiri imeshindwa: " + e.message);
    }
  }

  function onRemoteStream(stream) {
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = stream;
      remoteAudioRef.current.muted = true;
      remoteAudioRef.current.play().catch(() => {});
    }
    startTranslation(stream);
  }

  async function start() {
    try {
      hearLangRef.current = hearLang;
      setStarted(true);
      setStatus("Naomba microphone...");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      await loadPeerJS();
      const peer = new window.Peer(isHost ? "sayuni-" + room : undefined);
      peerRef.current = peer;

      peer.on("open", () => {
        if (isHost) {
          setStatus("Unasubiri mwenzako aingie kwa link...");
        } else {
          setStatus("Nampigia mwenzako...");
          const call = peer.call("sayuni-" + room, stream);
          call.on("stream", onRemoteStream);
          call.on("close", () => setStatus("Call imeisha"));
        }
      });

      peer.on("call", (call) => {
        call.answer(stream);
        call.on("stream", onRemoteStream);
        call.on("close", () => setStatus("Call imeisha"));
      });

      peer.on("error", (e) => setStatus("Error: " + e.type + " " + e.message));
    } catch (e) {
      setStatus("Error: " + e.message);
      setStarted(false);
    }
  }

  function stop() {
    processorRef.current?.disconnect();
    inputCtxRef.current?.close();
    outputCtxRef.current?.close();
    geminiWsRef.current?.close();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    peerRef.current?.destroy();
    setStarted(false);
    setStatus("Call imesimamishwa");
  }

  if (!room) {
    return (
      <main style={{ padding: 24, fontFamily: "sans-serif" }}>
        <h1>Sayuni Call</h1>
        <p>Tengeneza link, mtumie mtu unayetaka kuongea naye.</p>
        <button onClick={createRoom} style={{ padding: "14px 22px", fontSize: 18 }}>
          Tengeneza Link ya Call
        </button>
      </main>
    );
  }

  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>Sayuni Call</h1>
      <p>Room: {room}</p>
      <p>{status}</p>

      <label>Lugha ninayotaka kusikia: </label>
      <select
        value={hearLang}
        disabled={started}
        onChange={(e) => setHearLang(e.target.value)}
        style={{ fontSize: 18, padding: 8, marginBottom: 16 }}
      >
        {LANGS.map(([code, name]) => (
          <option key={code} value={code}>{name}</option>
        ))}
      </select>

      {isHost && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ wordBreak: "break-all" }}>{guestLink}</p>
          <button onClick={copyLink} style={{ padding: "12px 18px", fontSize: 16 }}>
            Nakili Link ya Mwenzako
          </button>
        </div>
      )}

      {!started ? (
        <button onClick={start} style={{ padding: "14px 22px", fontSize: 18 }}>
          {isHost ? "Anza Kusubiri Call" : "Jiunge na Call"}
        </button>
      ) : (
        <button onClick={stop} style={{ padding: "14px 22px", fontSize: 18 }}>
          Kata Call
        </button>
      )}

      <audio ref={remoteAudioRef} autoPlay playsInline />
    </main>
  );
}
