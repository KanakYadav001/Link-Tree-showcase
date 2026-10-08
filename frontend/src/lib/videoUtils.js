/**
 * Video & YouTube Utility Helpers
 * Supports YouTube Watch, Live, Shorts, youtu.be, Vimeo, and YouTube Channel links.
 */

/**
 * Detects if a URL is a YouTube channel or user page
 * e.g. https://www.youtube.com/@handle, https://www.youtube.com/channel/UCxxx, https://www.youtube.com/c/xxx
 */
export function isYouTubeChannel(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (!parsed.hostname.includes('youtube.com') && !parsed.hostname.includes('youtu.be')) {
      return false;
    }
    const path = parsed.pathname;
    return path.startsWith('/@') || path.startsWith('/channel/') || path.startsWith('/c/') || path.startsWith('/user/');
  } catch {
    return /youtube\.com\/(?:@|channel\/|c\/|user\/)/i.test(trimmed);
  }
}

/**
 * Extracts YouTube video ID from any format
 */
export function getYouTubeVideoId(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  const match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|live\/|shorts\/))([\w-]{11})/);
  return match ? match[1] : null;
}

/**
 * Extracts YouTube channel handle or display identifier
 */
export function getYouTubeChannelHandle(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (parsed.pathname.startsWith('/@')) {
      return parsed.pathname.replace(/^\//, '');
    }
    const parts = parsed.pathname.split('/').filter(Boolean);
    return parts[parts.length - 1] || 'YouTube Channel';
  } catch {
    return 'YouTube Channel';
  }
}

/**
 * Gets high-res thumbnail for a YouTube video
 */
export function getYouTubeThumbnail(url) {
  const id = getYouTubeVideoId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

/**
 * Converts standard video URLs (YouTube Watch, Live, Shorts, youtu.be, Vimeo)
 * into iframe-embeddable URLs so they render reliably in browsers.
 */
export function toEmbedUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();

  // Channel URLs cannot be iframed directly
  if (isYouTubeChannel(trimmed)) {
    return '';
  }

  // If already an embed URL
  if (trimmed.includes('youtube.com/embed/') || trimmed.includes('player.vimeo.com/video/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);

    // YouTube Live: https://www.youtube.com/live/<ID>
    if (parsed.hostname.includes('youtube.com') && parsed.pathname.startsWith('/live/')) {
      const id = parsed.pathname.split('/live/')[1]?.split('/')[0]?.split('?')[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }

    // YouTube Shorts: https://www.youtube.com/shorts/<ID>
    if (parsed.hostname.includes('youtube.com') && parsed.pathname.startsWith('/shorts/')) {
      const id = parsed.pathname.split('/shorts/')[1]?.split('/')[0]?.split('?')[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }

    // Standard YouTube watch: https://www.youtube.com/watch?v=<ID>
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
    }

    // youtu.be short URL: https://youtu.be/<ID>
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0]?.split('?')[0];
      if (id) return `https://www.youtube.com/embed/${id}`;
    }

    // Vimeo: https://vimeo.com/<ID>
    if (parsed.hostname.includes('vimeo.com')) {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0]?.split('?')[0];
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    // URL parsing failed, fall back to regex
  }

  // Regex fallback for any YouTube URL structure
  const ytMatch = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|live\/|shorts\/))([\w-]{11})/);
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }

  return trimmed;
}
