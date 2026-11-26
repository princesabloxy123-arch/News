/**
 * Helper to process video URLs (YouTube, MP4, embed iframes)
 */

export function getYouTubeId(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;
  
  // Handles formats:
  // - https://www.youtube.com/watch?v=VIDEO_ID
  // - https://youtu.be/VIDEO_ID
  // - https://www.youtube.com/embed/VIDEO_ID
  // - https://www.youtube.com/shorts/VIDEO_ID
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);

  return match && match[2].length === 11 ? match[2] : null;
}

export function getEmbedUrl(url?: string | null, autoplay: boolean = true, enablePortugueseSubtitles: boolean = true): string {
  if (!url || typeof url !== 'string') return '';

  const ytId = getYouTubeId(url);
  if (ytId) {
    const autoParam = autoplay ? '1' : '0';
    const subParams = enablePortugueseSubtitles
      ? '&cc_load_policy=1&cc_lang_pref=pt&hl=pt-BR'
      : '';
    return `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=${autoParam}&rel=0&modestbranding=1&enablejsapi=1&playsinline=1${subParams}`;
  }
  
  // Vimeo support
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=${autoplay ? '1' : '0'}&texttrack=pt`;
  }

  return url;
}

export function isDirectVideoUrl(url: string): boolean {
  if (!url) return false;
  const clean = url.split('?')[0].toLowerCase();
  return (
    clean.startsWith('/uploads/') ||
    clean.includes('/uploads/') ||
    clean.startsWith('data:') ||
    clean.startsWith('blob:') ||
    clean.includes('/video/') ||
    clean.endsWith('.mp4') ||
    clean.endsWith('.webm') ||
    clean.endsWith('.ogg') ||
    clean.endsWith('.mov') ||
    clean.endsWith('.m3u8')
  );
}
