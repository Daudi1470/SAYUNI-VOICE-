"use client";
import { useState } from "react";

const packages = [
  { tokens: 20, price: 2000 },
  { tokens: 55, price: 5000, popular: true },
  { tokens: 120, price: 10000 },
  { tokens: 260, price: 20000 },
];

export default function TokenPage() {
  const [selected, setSelected] = useState(1);

  return (
    <main style={{ padding: 20, maxWidth: 500, margin: "0 auto" }}>
      <h1>Token Zangu</h1>
      <p>Salio: <b>0 token</b></p>
      <h2>Nunua Token</h2>

      {packages.map((p, i) => (
        <button
          key={p.tokens}
          onClick={() => setSelected(i)}
          style={{
            display: "block", width: "100%", padding: 16, marginBottom: 12,
            borderRadius: 12, textAlign: "left", cursor: "pointer",
            border: selected === i ? "2px solid green" : "1px solid #ccc",
          }}
        >
          <b>{p.tokens} Token</b> {p.popular ? "⭐ Maarufu" : ""}
          <br />TZS {p.price.toLocaleString()}
        </button>
      ))}

      <button style={{ width: "100%", padding: 16, borderRadius: 12 }}>
        Lipa TZS {packages[selected].price.toLocaleString()}
      </button>
    </main>
  );
}
