import Link from "next/link";

const pages = [
  {
    title: "Tengeneza Wimbo",
    desc: "Tengeneza wimbo wa Sayuni kwa AI",
    href: "/song",
    icon: "🎵",
  },
  {
    title: "Sayuni Call",
    desc: "Ongea, itafsiriwe kwa sauti yako",
    href: "/call",
    icon: "📞",
  },
];

export default function HomePage() {
  return (
    <main style={{ minHeight: "100vh", background: "#0f172a", color: "white", padding: "24px", fontFamily: "sans-serif" }}>
      <h1 style={{ textAlign: "center", fontSize: "32px", marginBottom: "8px" }}>Sauti ya Sayuni</h1>
      <p style={{ textAlign: "center", color: "#94a3b8", marginBottom: "32px" }}>Chagua unachotaka kufanya</p>

      <div style={{ display: "grid", gap: "16px", maxWidth: "500px", margin: "0 auto" }}>
        {pages.map((p) => (
          <Link key={p.href} href={p.href} style={{ textDecoration: "none", color: "white", background: "#1e293b", border: "1px solid #334155", borderRadius: "16px", padding: "20px", display: "flex", alignItems: "center", gap: "16px" }}>
            <span style={{ fontSize: "36px" }}>{p.icon}</span>
            <span>
              <strong style={{ display: "block", fontSize: "20px" }}>{p.title}</strong>
              <small style={{ color: "#94a3b8" }}>{p.desc}</small>
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
