// Elementor Pro table of contents. The list and heading anchors are generated at build
// time (scripts/migration/import-pages.mjs); this handles minimising and the active item.
import { currentDevice, settings } from '../utils';

export function initToc(widget: HTMLElement) {
  const s = settings<{ minimize_box?: string; minimized_on?: 'tablet' | 'mobile' }>(widget);
  const set = (collapsed: boolean) => {
    widget.classList.toggle('elementor-toc--collapsed', collapsed);
    widget.querySelectorAll('.elementor-toc__toggle-button').forEach((b) => b.setAttribute('aria-expanded', String(!collapsed)));
  };
  if (s.minimize_box === 'yes') {
    const minimized = () => {
      const d = currentDevice();
      return s.minimized_on === 'mobile' ? d === 'mobile' : d !== 'desktop';
    };
    set(minimized());
    widget.querySelector('.elementor-toc__toggle-button--expand')?.addEventListener('click', () => set(false));
    widget.querySelector('.elementor-toc__toggle-button--collapse')?.addEventListener('click', () => set(true));
  }
  const links = [...widget.querySelectorAll<HTMLAnchorElement>('.elementor-toc__list-item-text')];
  const anchors = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean) as HTMLElement[];
  if (!anchors.length) return;
  const activate = (i: number) => links.forEach((a, j) => a.classList.toggle('elementor-item-active', i === j));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) activate(anchors.indexOf(e.target as HTMLElement));
    },
    { rootMargin: '0px 0px -80% 0px' },
  );
  anchors.forEach((a) => io.observe(a));
}
