import Link from "next/link";
import { getVideoPosts } from "@/lib/sanity.query";
import { getPostHref, getYoutubeID, getYoutubeThumb } from "@/lib/content";
import VideoSection from "@/components/VideoSection";

export const metadata = { title: "Video - Darut Taqwa Banyumas", alternates: { canonical: "/video" } };
export const dynamic = "force-dynamic";

export default async function VideoPage() {
  let posts = [];
  let failed = false;
  try {
    posts = (await getVideoPosts(50)).filter(post => getYoutubeID(post.youtubeUrl));
  } catch (error) {
    console.error("Gagal mengambil video:", error);
    failed = true;
  }
  return <section className="container" style={{ maxWidth: 1200, margin: "40px auto", padding: "0 16px" }}>
    <h1 style={{ fontSize: 28, fontWeight: 900, color: "#1e2f65", marginBottom: 24 }}>Galeri Video</h1>
    {failed ? <p role="alert">Galeri video belum dapat dimuat. Silakan coba lagi nanti.</p> : posts.length === 0 ? <p>Belum ada video tersedia.</p> : <>
      <VideoSection videos={posts.slice(0, 6)} showMore={false} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: 24, marginTop: 30 }}>
        {posts.slice(6).map(post => <Link href={getPostHref(post)} key={post._id}>
          <img src={post.image || getYoutubeThumb(post.youtubeUrl) || "/images/placeholder.jpg"} alt={post.title} loading="lazy" style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 12 }} />
          <h2 style={{ fontSize: 17, fontWeight: 700, color: "#1e2f65", marginTop: 12 }}>{post.title}</h2>
        </Link>)}
      </div>
    </>}
  </section>;
}
