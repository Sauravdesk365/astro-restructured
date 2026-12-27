// Tiny timeline engine for the Figma prototype animations. Every track covers the whole scene, so a
// scene can be paused, resumed, seeked or finished as one unit.
export type Point = [ms: number, frame: Keyframe];
export type Track = [selector: string, points: Point[]];

export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
export const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const INOUT = 'cubic-bezier(0.45, 0, 0.2, 1)';

export function animate(root: ParentNode, total: number, tracks: Track[], iterations = 1): Animation[] {
  const list: Animation[] = [];
  for (const [selector, points] of tracks) {
    for (const el of $$(selector, root)) {
      const frames = points.map(([ms, f]) => ({ easing: 'ease-out', ...f, offset: Math.min(1, ms / total) }));
      const last = frames[frames.length - 1];
      if (frames[0].offset > 0) frames.unshift({ ...frames[0], offset: 0 });
      if (last.offset < 1) frames.push({ ...last, offset: 1 });
      list.push(el.animate(frames, { duration: total, iterations, fill: 'both' }));
    }
  }
  return list;
}

/** Calls back with true only while the element is on screen and the tab is visible. */
export function whileVisible(el: Element, cb: (visible: boolean) => void, threshold = 0.15) {
  let inView = false, state = false;
  const update = () => { const v = inView && !document.hidden; if (v !== state) { state = v; cb(v); } };
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); }, { threshold }).observe(el);
  document.addEventListener('visibilitychange', update);
}

/** Timer that can be paused and keeps the remaining time. */
export class Timer {
  private id = 0; private started = 0; private left = 0; private fn: (() => void) | null = null; running = false;
  start(ms: number, fn: () => void) { this.stop(); this.left = ms; this.fn = fn; this.resume(); }
  resume() { if (this.running || !this.fn) return; this.running = true; this.started = performance.now(); this.id = window.setTimeout(() => { this.running = false; const f = this.fn; this.fn = null; f?.(); }, this.left); }
  pause() { if (!this.running) return; clearTimeout(this.id); this.running = false; this.left -= performance.now() - this.started; }
  stop() { clearTimeout(this.id); this.running = false; this.fn = null; }
}
