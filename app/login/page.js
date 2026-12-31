"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    setError("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.session) {
          window.location.href = "/";
        } else {
          setMsg("Akaunti imetengenezwa. Angalia email yako uthibitishe, kisha ingia.");
          setMode("login");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = "/";
      }
    } catch (err) {
      setError(err.message || "Imeshindikana, jaribu tena");
    }
    setLoading(false);
  }

  const input = { width: "100%", padding: "15px", borderRadius: "12px", fontSize: "16px", marginTop: "15px", boxSizing: "border-box", border: "1px solid #334155", background: "#1e293b", color: "white" };

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "450px", margin: "40px auto" }}>
        <h1 style={{ textAlign: "center", fontSize: "32px" }}>Sauti ya Sayuni</h1>
        <p style={{ textAlign: "center", color: "#94a3b8" }}>
          {mode === "login" ? "Ingia kwenye akaunti yako" : "Tengeneza akaunti mpya"}
        </p>

        <form onSubmit={submit}>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email yako" style={input} />
          <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (herufi 6 au zaidi)" style={input} />

          {error && <p style={{ color: "#ff5252", marginTop: "15px" }}>{error}</p>}
          {msg && <p style={{ color: "#00c853", marginTop: "15px" }}>{msg}</p>}

          <button type="submit" disabled={loading}
            style={{ width: "100%", padding: "18px", borderRadius: "12px", fontSize: "18px", marginTop: "20px", color: "white", border: "none", background: "#7c4dff", opacity: loading ? 0.5 : 1 }}>
            {loading ? "⏳ Subiri..." : mode === "login" ? "👤 Ingia" : "✅ Jisajili"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "24px", color: "#94a3b8" }}>
          {mode === "login" ? "Huna akaunti? " : "Una akaunti tayari? "}
          <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setMsg(""); }}
            style={{ background: "none", border: "none", color: "#7c4dff", fontSize: "16px", fontWeight: "bold", cursor: "pointer" }}>
            {mode === "login" ? "Jisajili" : "Ingia"}
          </button>
        </p>

        <p style={{ textAlign: "center", marginTop: "16px" }}>
          <a href="/" style={{ color: "#94a3b8" }}>← Rudi Home</a>
        </p>
      </div>
    </main>
  );
}
