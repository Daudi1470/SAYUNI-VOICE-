"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);

const packages = [
  { tokens: 20, price: 2000 },
  { tokens: 55, price: 5000, popular: true },
  { tokens: 120, price: 10000 },
  { tokens: 260, price: 20000 },
];

export default function TokenPage() {
  const [selected, setSelected] = useState(1);
  const [balance, setBalance] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setMsg("Ingia kwanza kwenye akaunti yako"); return; }
      let { data } = await supabase.from("profiles").select("tokens").eq("id", user.id).single();
      if (!data) {
        await supabase.from("profiles").insert({ id: user.id, tokens: 5 });
        data = { tokens: 5 };
      }
      setBalance(data.tokens);
    }
    load();
  }, []);

  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: 20, fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>
        <h1>Token Zangu</h1>
        <p style={{ fontSize: 20 }}>Salio: <b>{balance === null ? "..." : balance + " token"}</b></p>
        {msg && <p><a href="/login" style={{ color: "#7c4dff" }}>{msg}</a></p>}
        <h2>Nunua Token</h2>
        {packages.map((p, i) => (
          <button key={p.tokens} onClick={() => setSelected(i)}
            style={{ display: "block", width: "100%", padding: 16, marginBottom: 12, borderRadius: 12, textAlign: "left", cursor: "pointer", background: "#1e293b", color: "white", border: selected === i ? "2px solid #00c853" : "1px solid #334155" }}>
            <b>{p.tokens} Token</b> {p.popular ? "⭐ Maarufu" : ""}
            <br />TZS {p.price.toLocaleString()}
          </button>
        ))}
        <button style={{ width: "100%", padding: 16, borderRadius: 12, background: "#7c4dff", color: "white", border: "none", fontSize: 18 }}>
          Lipa TZS {packages[selected].price.toLocaleString()}
        </button>
        <p style={{ textAlign: "center" }}><a href="/" style={{ color: "#94a3b8" }}>← Rudi Home</a></p>
      </div>
    </main>
  );
}
