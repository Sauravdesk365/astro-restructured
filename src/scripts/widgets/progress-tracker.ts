// Elementor Pro progress tracker: reading-progress bar for the whole page.
export function initProgressTracker(widget: HTMLElement) {
  const bar = widget.querySelector<HTMLElement>('.current-progress');
  const pct = widget.querySelector<HTMLElement>('.current-progress-percentage');
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    bar.style.width = p + '%';
    bar.style.display = p > 0 ? 'flex' : 'none';
    if (pct) pct.textContent = Math.round(p) + '%';
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}
