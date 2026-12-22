import Link from "next/link";
import { programs } from "@/lib/programs";
import { searchPosts } from "@/lib/sanity.query";
import { getPostHref, getYoutubeThumb } from "@/lib/content";

export const metadata = { title: "Pencarian - Darut Taqwa Banyumas", robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const matchingPrograms = query ? programs.filter(program => program.title.toLowerCase().includes(query.toLowerCase())) : [];
  let posts = [];
  let failed = false;
  if (query) {
    try { posts = await searchPosts(query); } catch (error) {
      console.error("Pencarian gagal:", error);
      failed = true;
    }
  }
  return <section className="container" style={{ maxWidth: 960, margin: "40px auto", padding: "0 16px" }}>
    <h1 style={{ fontSize: 28, fontWeight: 900, color: "#1e2f65", marginBottom: 24 }}>Pencarian</h1>
    <form action="/search" method="get" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 30 }}>
      <input name="q" defaultValue={query} placeholder="Cari berita, artikel atau program" aria-label="Kata kunci" maxLength={100} required style={{ flex: "1 1 180px", border: "1px solid #cbd5e1", borderRadius: 8, padding: 12 }} />
      <button type="submit" style={{ background: "#1e2f65", color: "white", padding: "10px 20px", borderRadius: 8 }}>Cari</button>
    </form>
    {failed && <p role="alert" style={{ marginBottom: 20 }}>Pencarian berita belum tersedia. Silakan coba lagi nanti.</p>}
    {!query ? <p>Masukkan kata kunci untuk mencari konten.</p> : <>
      <h2 style={{ fontSize: 20, marginBottom: 20 }}>Hasil untuk “{query}”</h2>
      {posts.length === 0 && matchingPrograms.length === 0 ? <p>{failed ? "Tidak ada program yang cocok." : "Tidak ada hasil ditemukan."}</p> : <div style={{ display: "grid", gap: 14 }}>
        {matchingPrograms.map(program => <Link key={program.href} href={program.href} style={{ display: "block", background: "white", padding: 16, borderRadius: 12 }}><small style={{ color: "#147a52" }}>Program</small><h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e2f65" }}>{program.title}</h3></Link>)}
        {posts.map(post => <Link key={post._id} href={getPostHref(post)} style={{ display: "flex", gap: 16, alignItems: "center", background: "white", padding: 12, borderRadius: 12 }}>
          <img src={post.image || getYoutubeThumb(post.youtubeUrl) || "/images/placeholder.jpg"} alt="" width={120} height={80} style={{ objectFit: "cover", borderRadius: 8, flexShrink: 0 }} loading="lazy" />
          <div><small style={{ color: "#147a52" }}>{post.category || "Berita"}</small><h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e2f65" }}>{post.title}</h3></div>
        </Link>)}
      </div>}
    </>}
  </section>;
}
