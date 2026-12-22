"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="container" style={{ padding: "60px 20px", textAlign: "center" }}>
    <h1 style={{ color: "#1e2f65", fontSize: 26, fontWeight: 800 }}>Halaman belum dapat dimuat</h1>
    <p style={{ margin: "14px 0 24px" }}>Coba lagi dalam beberapa saat.</p>
    <button onClick={reset} style={{ background: "#1e2f65", color: "white", padding: "12px 24px", borderRadius: 8 }}>Coba lagi</button>
  </section>;
}
