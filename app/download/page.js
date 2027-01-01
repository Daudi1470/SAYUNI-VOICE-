"use client";

import Link from "next/link";

export default function DownloadPage() {
  const btn = { width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "16px", color: "white", border: "none", display: "block", textDecoration: "none", boxSizing: "border-box", textAlign: "center", fontWeight: "bold" };

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <Link href="/" style={{ color: "#d4af37", textDecoration: "none", fontWeight: "bold" }}>← Rudi Nyumbani</Link>

        <h1 style={{ textAlign: "center", fontSize: "32px", margin: "24px 0 4px" }}>⌨️ Sayuni Keyboard</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>
          Keyboard yenye tafsiri na sauti, inafanya kazi kwenye app yoyote
        </p>

        <a href="/sayuni-keyboard.apk" download style={{ ...btn, background: "#00c853", marginTop: "30px" }}>
          ⬇️ DOWNLOAD Keyboard (Android)
        </a>

        <div style={{ background: "#1e293b", borderRadius: "12px", padding: "20px", marginTop: "30px", lineHeight: "1.9" }}>
          <p style={{ margin: 0, fontWeight: "bold" }}>Baada ya kuidownload:</p>
          <p style={{ margin: 0 }}>1. Ifungue na uiinstall</p>
          <p style={{ margin: 0 }}>2. Fungua app ya Sayuni Keyboard</p>
          <p style={{ margin: 0 }}>3. Bonyeza "Washa Keyboard", washa Sayuni</p>
          <p style={{ margin: 0 }}>4. Bonyeza "Chagua Keyboard", chagua Sayuni</p>
          <p style={{ margin: 0 }}>5. Fungua WhatsApp, andika, bonyeza 🌍 kutafsiri</p>
        </div>

        <p style={{ textAlign: "center", color: "#94a3b8", marginTop: "25px", fontSize: "14px" }}>
          iPhone inakuja baadaye. Tafsiri inatumia injini ya Sayuni Voice.
        </p>
      </div>
    </main>
  );
}
