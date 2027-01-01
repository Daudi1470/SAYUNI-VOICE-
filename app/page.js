"use client";

import Link from "next/link";
import { useState } from "react";

const CARDS = [
  ["🎙️", "Badili Sauti", "Imba au ongea, ibadilike kuwa sauti nyingine", "/badili-sauti"],
  ["📝", "Andika Isomwe", "Andika maandishi, yasomwe kwa sauti", "/andika"],
  ["🎵", "Tengeneza Wimbo", "Mashairi + biti + kuimba", "/studio"],
  ["🎧", "Biti Yangu", "Weka biti yako, AI iimbe juu yake", "/biti-yangu"],
  ["🌍", "Badili Lugha", "Sauti yako, lugha nyingine", "/badili-lugha"],
  ["✨", "Sauti Changa", "Tengeneza sauti mpya kabisa", "/sauti-changa"],
];

export default function Home() {
  const [lugha, setLugha] = useState("sw");

  return (
    <main style={{ minHeight: "100vh", background: "#0b1120", color: "white", padding: "20px 16px 40px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "700px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
          <select value={lugha} onChange={(e) => setLugha(e.target.value)}
            style={{ flex: 1, padding: "14px", borderRadius: "12px", background: "#1e293b", color: "white", border: "1px solid #334155", fontSize: "16px" }}>
            <option value="sw">🌍 Kiswahili</option>
            <option value="en">🌍 English</option>
            <option value="fr">🌍 Français</option>
            <option value="es">🌍 Español</option>
            <option value="ar">🌍 العربية</option>
          </select>
          <Link href="/login" style={{ padding: "14px 28px", borderRadius: "12px", background: "#7c4dff", color: "white", textDecoration: "none", fontWeight: "bold", fontSize: "16px" }}>
            👤 Ingia
          </Link>
        </div>

        <h1 style={{ textAlign: "center", fontSize: "42px", margin: "35px 0 5px", letterSpacing: "1px" }}>SAYUNI VOICE</h1>
        <p style={{ textAlign: "center", color: "#d4af37", fontWeight: "bold", fontSize: "19px", margin: 0 }}>
          SAUTI KUTOKA MJI WA DAUDI
        </p>
        <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "17px", marginTop: "14px" }}>
          Tengeneza wimbo wa Sayuni kwa AI
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginTop: "30px" }}>
          {CARDS.map(([icon, title, desc, href]) => (
            <Link key={href} href={href} style={{ border: "1px solid #d4af37", borderRadius: "16px", padding: "22px 10px", textAlign: "center", color: "white", textDecoration: "none", background: "#0f172a" }}>
              <div style={{ fontSize: "38px" }}>{icon}</div>
              <div style={{ fontWeight: "bold", fontSize: "17px", marginTop: "10px" }}>{title}</div>
              <div style={{ color: "#94a3b8", fontSize: "13px", marginTop: "8px", lineHeight: "1.5" }}>{desc}</div>
            </Link>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginTop: "14px" }}>
          <Link href="/room" style={{ background: "#1e293b", borderRadius: "12px", padding: "16px 8px", textAlign: "center", color: "white", textDecoration: "none", fontSize: "15px" }}>📞 Sayuni Call</Link>
          <Link href="/keyboard" style={{ background: "#1e293b", borderRadius: "12px", padding: "16px 8px", textAlign: "center", color: "white", textDecoration: "none", fontSize: "15px" }}>⌨️ Keyboard</Link>
          <Link href="/token" style={{ background: "#1e293b", borderRadius: "12px", padding: "16px 8px", textAlign: "center", color: "white", textDecoration: "none", fontSize: "15px" }}>🪙 Token</Link>
        </div>

        <Link href="/download" style={{ display: "block", background: "#00c853", borderRadius: "14px", padding: "20px", textAlign: "center", color: "white", textDecoration: "none", fontSize: "19px", fontWeight: "bold", marginTop: "16px" }}>
          ⬇️ DOWNLOAD Sayuni Keyboard
        </Link>
        <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "13px", marginTop: "10px" }}>
          Keyboard yenye tafsiri, inafanya kazi WhatsApp na app yoyote
        </p>
      </div>
    </main>
  );
}
