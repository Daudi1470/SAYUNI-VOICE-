"use client";
import { useEffect, useRef, useState } from "react";

export default function RoomPage() {
  const [status, setStatus] = useState("Tayari");
  const [room, setRoom] = useState("");
  const [isHost, setIsHost] = useState(false);
  const [started, setStarted] = useState(false);
  const peerRef = useRef(null);
  const streamRef = useRef(null);
  const remoteAudioRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setRoom(params.get("room") || "");
    setIsHost(params.get("host") === "1");
  }, []);

  function createRoom() {
    const id = Math.random().toString(36).slice(2, 8);
    window.location.href = "/room?room=" + id + "&host=1";
  }

  const guestLink = room
    ? window.location.origin + "/room?room=" + room
    : "";

  async function copyLink() {
    await navigator.clipboard.writeText(guestLink);
    setStatus("Link imenakiliwa, mtumie mwenzako");
  }

  function loadPeerJS() {
    return new Promise((resolve, reject) => {
      if (window.Peer) return resolve();
      const script = document.createElement("script");
      script.src = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
      script.onload = resolve;
      script.onerror = reject;
      document.body.appendChild(script);
    });
  }

  function playRemote(stream) {
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = stream;
      remoteAudioRef.current.play().catch(() => {});
    }
    setStatus("Mmeunganishwa, ongeeni sasa");
  }

  async function start() {
    try {
      setStarted(true);
      setStatus("Naomba microphone...");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      await loadPeerJS();
      const myId = isHost ? "sayuni-" + room : undefined;
      const peer = new window.Peer(myId);
      peerRef.current = peer;

      peer.on("open", () => {
        if (isHost) {
          setStatus("Unasubiri mwenzako aingie kwa link...");
        } else {
          setStatus("Nampigia mwenzako...");
          const call = peer.call("sayuni-" + room, stream);
          call.on("stream", playRemote);
          call.on("close", () => setStatus("Call imeisha"));
          call.on("error", (e) => setStatus("Error: " + e.message));
        }
      });

      peer.on("call", (call) => {
        setStatus("Mwenzako ameingia, naunganisha...");
        call.answer(stream);
        call.on("stream", playRemote);
        call.on("close", () => setStatus("Call imeisha"));
      });

      peer.on("error", (e) => setStatus("Error: " + e.type + " " + e.message));
    } catch (e) {
      setStatus("Error: " + e.message);
      setStarted(false);
    }
  }

  function stop() {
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
