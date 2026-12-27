// Everything on the page that advances by itself: banner, headline words, logo pages, service loop,
// AI slides, reviews and the Microsoft hub. All of it runs only while on screen, stops for reduced
// motion, and holds while the visitor hovers or has keyboard focus inside.
import { $, $$, OUT, INOUT, reduced, Timer, whileVisible } from './animation-engine';

interface Cycle { root: HTMLElement; count: number; hold: number; show: (i: number, prev: number) => void; dots?: HTMLElement[]; hover?: boolean }

/** Index cycle with autoplay, dots and pause rules. Returns `go`. */
export function cycle({ root, count, hold, show, dots = [], hover = true }: Cycle) {
  let i = 0, visible = false, held = false;
  const timer = new Timer();
  const arm = () => timer.start(hold, () => go(i + 1));
  const sync = () => (visible && !held && !reduced.matches ? timer.resume() : timer.pause());
  const go = (n: number) => {
    const prev = i;
    i = (n + count) % count;
    dots.forEach((d, k) => { d.classList.toggle('is-active', k === i); k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'); });
    if (i !== prev) show(i, prev);
    arm(); sync();
  };
  dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
  if (hover) {
    root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { held = true; sync(); } });
    root.addEventListener('pointerleave', () => { held = false; sync(); });
    root.addEventListener('focusin', (e) => { if ((e.target as Element).matches(':focus-visible')) { held = true; sync(); } });
    root.addEventListener('focusout', () => { held = false; sync(); });
  }
  reduced.addEventListener('change', sync);
  arm(); timer.pause();
  whileVisible(root, (v) => { visible = v; sync(); });
  return go;
}
const pick = (els: HTMLElement[], i: number, cls = 'is-on') => els.forEach((e, k) => e.classList.toggle(cls, k === i));

function banner() {
  const root = $('[data-banner]');
  if (!root) return;
  const KEY = 'homepage-banner-closed';
  try { if (sessionStorage.getItem(KEY)) { root.hidden = true; return; } } catch {}
  const msgs = $$('[data-banner-msg]', root), dots = $$('[data-banner-dot]', root), beam = $('[data-banner-beam]', root)!;
  let i = 0, visible = false, held = false, run: Animation | null = null;
  const sync = () => { if (run?.playState !== 'finished') visible && !held ? run?.play() : run?.pause(); };
  const go = (n: number) => {
    i = (n + msgs.length) % msgs.length;
    msgs.forEach((m, k) => { const on = k === i; m.classList.toggle('is-active', on); on ? m.removeAttribute('aria-hidden') : m.setAttribute('aria-hidden', 'true'); on ? m.removeAttribute('tabindex') : m.setAttribute('tabindex', '-1'); });
    dots.forEach((d, k) => (k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    if (run) run.onfinish = null;
    run?.cancel(); run = null;
    if (reduced.matches) return;
    run = beam.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 6000 });
    run.onfinish = () => go(i + 1);
    sync();
  };
  dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
  $('[data-banner-close]', root)!.addEventListener('click', () => {
    run?.cancel(); run = null;
    root.classList.add('is-closed');
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    setTimeout(() => (root.hidden = true), reduced.matches ? 0 : 300);
  });
  const hold = (h: boolean) => { held = h; sync(); };
  root.addEventListener('pointerenter', () => hold(true)); root.addEventListener('pointerleave', () => hold(false));
  root.addEventListener('focusin', () => hold(true)); root.addEventListener('focusout', () => hold(false));
  go(0);
  whileVisible(root, (v) => { visible = v; sync(); });
}

function headline() {
  const root = $('[data-rotator]');
  if (!root) return;
  const words: string[] = JSON.parse(root.dataset.words!);
  let cur = $('.hero__word', root)!;
  cycle({ root, count: words.length, hold: 2600, hover: false, show: (i) => {
    const next = document.createElement('span');
    next.className = 'hero__word is-in';
    next.textContent = words[i];
    const old = cur;
    old.className = 'hero__word is-out';
    root.append(next); cur = next;
    old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-30px)' }], { duration: 500, easing: INOUT, fill: 'both' }).onfinish = () => old.remove();
    next.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: OUT });
  } });
}

function logos() {
  for (const root of $$('[data-logos]')) {
    const track = $('[data-layer="Track"]', root)!, dots = $$('[data-dot]', root), page = root.classList.contains('customer-logos--mobile') ? 342 : 1520;
    track.style.transition = 'transform 0.8s cubic-bezier(0.45, 0, 0.2, 1)';
    const links = $$<HTMLAnchorElement>('a', track);
    const reach = (i: number) => links.forEach((a) => (a.tabIndex = Math.floor(a.offsetLeft / page) === i ? 0 : -1));
    cycle({ root, dots, count: dots.length, hold: Number(root.dataset.hold), show: (i) => { track.style.transform = `translateX(${-page * i}px)`; reach(i); } });
    reach(0);
  }
}

function loop() {
  const root = $('[data-loop]');
  if (!root) return;
  const order = ['Customer Support', 'Employee Support', 'Workflows', 'Ticketing'], angle = [30.4, -53, -128, -226];
  const comets = $$('[data-layer="Comet"]', root).map((c) => c.parentElement!);
  comets.forEach((c) => c.setAttribute('data-loop-comet', ''));
  const rays = $$('[data-layer="Rays"]', root), aura = $$('[data-layer="Aura"]', root), pills = $$('[data-layer^="Pill /"]', root), cards = $$('[data-layer^="Card /"]', root);
  const sides = $$('[data-layer^="Rule /"], [data-layer^="Text /"]', root);
  sides.forEach((s) => s.setAttribute('data-loop-side', ''));
  let n = 0;
  const paint = () => {
    const i = n % 4, turn = Math.floor(n / 4), external = i === 0 || i === 3;
    comets.forEach((c) => (c.style.rotate = `${angle[i] - 360 * turn}deg`));
    rays.forEach((r) => (r.style.rotate = `${n * 15}deg`));
    aura.forEach((a) => (a.style.scale = n % 2 ? '1.06' : '1'));
    pills.forEach((p) => p.classList.toggle('is-active', p.dataset.layer === `Pill / ${order[i]}`));
    sides.forEach((s) => (s.style.opacity = s.dataset.layer!.includes('External') === external ? '1' : '0.75'));
    cards.forEach((c) => c.classList.toggle('is-active', c.dataset.layer!.includes('External') === external));
  };
  paint();
  cycle({ root, count: 4, hold: matchMedia('(max-width: 899px)').matches ? 2700 : 2300, hover: false, show: () => { n++; paint(); } });
}

function ai() {
  const root = $('[data-ai-carousel]');
  if (!root) return;
  const slides = $$('[data-ai-slide]', root), mobile = $$('[data-ai-mobile-slide]', root), caps = $$('[data-ai-caption]', root);
  const go = cycle({ root, dots: $$('[data-dot]', root), count: slides.length, hold: 5800, show: (i) => {
    slides.forEach((s, k) => { const d = (k - i + slides.length) % slides.length; s.dataset.pos = d === slides.length - 1 ? '-1' : String(d); });
    pick(mobile, i); pick(caps, i);
  } });
  slides.forEach((s, k) => s.addEventListener('click', () => go(k)));
}

/** Customer reviews: pages of two (one on phones) that advance by themselves and can be swiped. */
function reviews() {
  const root = $('[data-reviews]');
  if (!root) return;
  const view = $('[data-reviews-view]', root)!, cards = $$('[data-review]', root), bar = $('[data-reviews-progress]', root)!;
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft, per = () => Math.max(1, Math.round(view.clientWidth / step()));
  const at = () => Math.round(view.scrollLeft / step());
  const paint = () => { bar.style.transform = `scaleX(${Math.min(1, (at() + per()) / cards.length)})`; };
  const timer = new Timer();
  let visible = false, held = false, touched = false;
  const sync = () => (visible && !held && !touched && !reduced.matches ? timer.resume() : timer.pause());
  const arm = () => { timer.start(7000, () => go(1)); sync(); };
  const go = (dir: number) => {
    const last = cards.length - per(), i = at();
    const to = dir > 0 ? (i >= last ? 0 : Math.min(last, i + per())) : (i <= 0 ? last : Math.max(0, i - per()));
    view.scrollTo({ left: to * step(), behavior: reduced.matches ? 'auto' : 'smooth' });
    arm();
  };
  $('[data-reviews-prev]', root)!.addEventListener('click', () => go(-1));
  $('[data-reviews-next]', root)!.addEventListener('click', () => go(1));
  view.addEventListener('scroll', paint, { passive: true });
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { held = true; sync(); } });
  root.addEventListener('pointerleave', () => { held = false; sync(); });
  root.addEventListener('focusin', (e) => { if ((e.target as Element).matches(':focus-visible')) { held = true; sync(); } });
  root.addEventListener('focusout', () => { held = false; sync(); });
  view.addEventListener('touchstart', () => { touched = true; sync(); }, { passive: true }); // someone reading at their own pace
  reduced.addEventListener('change', sync);
  new ResizeObserver(paint).observe(view);
  arm(); timer.pause();
  whileVisible(root, (v) => { visible = v; sync(); });
}

function hub() {
  const root = $('[data-hub]');
  if (!root) return;
  const apps = $$('[data-hub-app]', root), lines = $$('[data-hub-line]', root), tips = $$('[data-hub-tip]', root), copy = $$('[data-hub-copy]', root), card = $('[data-hub-card]', root)!, pulse = $('[data-hub-pulse]', root)!;
  const beat = (i: number) => {
    if (reduced.matches) return;
    pulse.style.offsetPath = `path("${lines[i].getAttribute('d')}")`;
    pulse.style.offsetRotate = '0deg';
    pulse.animate([{ offsetDistance: '0%', opacity: 0 }, { offsetDistance: '15%', opacity: 1, offset: 0.15 }, { offsetDistance: '80%', opacity: 1, offset: 0.8 }, { offsetDistance: '100%', opacity: 0 }], { duration: 1400, delay: 300, easing: INOUT });
  };
  const go = cycle({ root, count: apps.length, hold: 3950, show: (i) => {
    apps.forEach((a, k) => { a.classList.toggle('is-active', k === i); a.setAttribute('aria-pressed', String(k === i)); });
    pick(lines, i, 'is-active'); pick(tips, i, 'is-active'); pick(copy, i);
    card.style.setProperty('--i', String(i));
    beat(i);
  } });
  apps.forEach((a, k) => a.addEventListener('click', () => go(k)));
}

export function initRotators() { banner(); headline(); logos(); loop(); ai(); reviews(); hub(); }
