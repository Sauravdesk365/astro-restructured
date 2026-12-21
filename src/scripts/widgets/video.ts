// Elementor video widget (YouTube): the iframe is created when the overlay is clicked,
// or straight away when there is no image overlay.
import { settings } from '../utils';

interface VideoSettings {
  youtube_url?: string;
  video_type?: string;
  show_image_overlay?: string;
  autoplay?: string;
  mute?: string;
  loop?: string;
  controls?: string;
  lazy_load?: string;
  rel?: string;
  modestbranding?: string;
  yt_privacy?: string;
}

function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function embed(container: Element, s: VideoSettings, autoplay: boolean) {
  const id = youtubeId(s.youtube_url || '');
  const target = container.querySelector('.elementor-video');
  if (!id || !target) return;
  const params = new URLSearchParams({
    controls: s.controls === 'yes' ? '1' : '0',
    rel: s.rel === 'yes' ? '1' : '0',
    playsinline: '1',
    modestbranding: s.modestbranding === 'yes' ? '1' : '0',
    autoplay: autoplay ? '1' : '0',
    enablejsapi: '1',
  });
  if (s.mute === 'yes') params.set('mute', '1');
  if (s.loop === 'yes') params.set('loop', '1'), params.set('playlist', id);
  const host = s.yt_privacy === 'yes' ? 'https://www.youtube-nocookie.com' : 'https://www.youtube.com';
  const iframe = document.createElement('iframe');
  iframe.className = 'elementor-video';
  iframe.src = `${host}/embed/${id}?${params}`;
  iframe.title = 'YouTube video player';
  iframe.setAttribute('frameborder', '0');
  iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
  iframe.setAttribute('allowfullscreen', '');
  if (!autoplay && s.lazy_load === 'yes') iframe.loading = 'lazy';
  target.replaceWith(iframe);
}

export function initVideo(widget: HTMLElement) {
  const s = settings<VideoSettings>(widget);
  if (s.video_type && s.video_type !== 'youtube') return;
  const overlay = widget.querySelector<HTMLElement>('.elementor-custom-embed-image-overlay');
  if (!overlay) return embed(widget, s, s.autoplay === 'yes');
  const play = () => {
    embed(widget, s, true);
    overlay.remove();
  };
  overlay.addEventListener('click', play);
  overlay.addEventListener('keyup', (e) => {
    if (e.key === 'Enter' || e.key === ' ') play();
  });
}
