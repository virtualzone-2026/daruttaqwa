/** Shared helpers for public article and video links. */
export function getYoutubeID(value?: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    const host = url.hostname.toLowerCase();
    const parts = url.pathname.split('/').filter(Boolean);
    let id: string | null = null;
    if (host === 'youtu.be') id = parts[0];
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
      id = parts[0] === 'watch' ? url.searchParams.get('v') :
        ['embed', 'shorts', 'live', 'v'].includes(parts[0]) ? parts[1] : null;
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function getYoutubeThumb(value?: string | null): string | null {
  const id = getYoutubeID(value);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export function getPostHref(post: { categorySlug?: string | null; slug: string }) {
  return `/${encodeURIComponent(post.categorySlug || 'berita')}/${encodeURIComponent(post.slug)}`;
}

export function parsePage(value: string | string[] | undefined): number {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) && page <= Math.floor(Number.MAX_SAFE_INTEGER / 5) ? page : 1;
}
