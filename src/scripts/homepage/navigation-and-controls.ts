// Header menus, mobile drawer, switches, accordion, blog carousel and scroll reveal.
import { $, $$, reduced } from './animation-engine';

function header() {
  const root = $('[data-header]');
  if (!root) return;
  const items = $$('[data-nav-item]', root).filter((i) => $('[data-nav-toggle]', i));
  const set = (item: HTMLElement, open: boolean) => { item.classList.toggle('is-open', open); $('[data-nav-toggle]', item)!.setAttribute('aria-expanded', String(open)); if (open) fit($('[data-nav-panel]', item)!); };
  const closeAll = (except?: HTMLElement) => items.forEach((i) => i !== except && set(i, false));
  // keep wide panels inside the viewport
  const fit = (panel: HTMLElement) => { panel.style.marginLeft = ''; const r = panel.getBoundingClientRect(), over = Math.max(0, r.right - innerWidth + 16) || Math.min(0, r.left - 16); if (over) panel.style.marginLeft = `${-over}px`; };
  for (const item of items) {
    const btn = $('[data-nav-toggle]', item)!, panel = $('[data-nav-panel]', item)!;
    let timer = 0, hovered = false;
    item.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); hovered = !item.classList.contains('is-open'); closeAll(item); set(item, true); });
    item.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; timer = window.setTimeout(() => set(item, false), 160); });
    btn.addEventListener('click', () => { if (hovered) { hovered = false; return; } const open = !item.classList.contains('is-open'); closeAll(); set(item, open); });
    item.addEventListener('focusout', (e) => { if (e.relatedTarget && !item.contains(e.relatedTarget as Node)) set(item, false); });
    item.addEventListener('keydown', (e) => {
      const links = $$<HTMLAnchorElement>('a', panel), at = links.indexOf(document.activeElement as HTMLAnchorElement);
      if (e.key === 'Escape' && item.classList.contains('is-open')) { set(item, false); btn.focus(); }
      else if (e.key === 'ArrowDown' || (e.key === 'ArrowUp' && at >= 0)) { e.preventDefault(); if (!item.classList.contains('is-open')) { closeAll(); set(item, true); } e.key === 'ArrowUp' && at === 0 ? btn.focus() : links[Math.min(links.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1))]?.focus(); }
    });
  }
  document.addEventListener('pointerdown', (e) => { if (!root.contains(e.target as Node)) closeAll(); });

  const toggle = $('[data-drawer-toggle]', root)!, drawer = $('[data-drawer]', root)!, wide = matchMedia('(min-width: 1180px)');
  const others = $$('main, footer, .homepage-banner, .homepage-skip-link');
  const open = (o: boolean) => {
    drawer.hidden = !o;
    toggle.setAttribute('aria-expanded', String(o)); toggle.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    document.documentElement.classList.toggle('homepage-scroll-lock', o);
    others.forEach((x) => (x.inert = o));
  };
  toggle.addEventListener('click', () => open(!!drawer.hidden));
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) { open(false); toggle.focus(); } });
  wide.addEventListener('change', () => wide.matches && open(false));

  const stuck = () => root.classList.toggle('is-stuck', scrollY > (root.previousElementSibling as HTMLElement).offsetHeight + 8);
  addEventListener('scroll', stuck, { passive: true }); stuck();
}

function switches() {
  for (const root of $$('[data-switch]')) {
    const btns = $$('[data-switch-btn]', root), panes = $$('[data-switch-pane]', root);
    btns.forEach((b, i) => b.addEventListener('click', () => { btns.forEach((x, k) => { x.classList.toggle('is-active', k === i); x.setAttribute('aria-pressed', String(k === i)); }); panes.forEach((p, k) => p.classList.toggle('is-on', k === i)); }));
  }
  const cmp = $('[data-comparison]');
  if (cmp) { const btns = $$('[data-comparison-button]', cmp); btns.forEach((b, i) => b.addEventListener('click', () => { cmp.dataset.vs = String(i); btns.forEach((x, k) => { x.classList.toggle('is-active', k === i); x.setAttribute('aria-pressed', String(k === i)); }); })); }
  const acc = $('[data-accordion]');
  if (acc) { const btns = $$('[data-accordion-button]', acc); btns.forEach((b, i) => b.addEventListener('click', () => { const was = b.getAttribute('aria-expanded') === 'true'; btns.forEach((x, k) => { const on = k === i && !was; x.setAttribute('aria-expanded', String(on)); x.closest('.integration-accordion__item')!.classList.toggle('is-open', on); }); })); }
}

function blog() {
  const root = $('[data-blog]');
  if (!root) return;
  const view = $('[data-blog-view]', root)!, posts = $$('[data-blog-post]', root), dotsBox = $('[data-blog-dots]', root)!, prev = $<HTMLButtonElement>('[data-blog-prev]', root)!, next = $<HTMLButtonElement>('[data-blog-next]', root)!;
  const base = () => posts[0].offsetLeft;
  const step = () => posts[1].offsetLeft - posts[0].offsetLeft;
  const max = () => view.scrollWidth - view.clientWidth;
  let count = 0, at = 0;
  const go = (i: number) => view.scrollTo({ left: Math.min(max(), posts[i].offsetLeft - base()), behavior: reduced.matches ? 'auto' : 'smooth' });
  const paint = () => {
    at = view.scrollLeft >= max() - 4 && max() > 0 ? count - 1 : Math.min(count - 1, Math.round(view.scrollLeft / step()));
    [...dotsBox.children].forEach((d, k) => { d.classList.toggle('is-active', k === at); k === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'); });
    prev.disabled = at === 0; next.disabled = at === count - 1;
  };
  const build = () => {
    const visible = Math.max(1, Math.floor((view.clientWidth + 1 + step() - posts[0].offsetWidth) / step()));
    const n = posts.length - visible + 1;
    if (n !== count) {
      count = n;
      dotsBox.replaceChildren(...Array.from({ length: n }, (_, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'carousel-dots__button'; b.setAttribute('aria-label', `Show posts from ${i + 1} of ${posts.length}`); b.append(document.createElement('i')); b.addEventListener('click', () => go(i)); return b; }));
    }
    paint();
  };
  prev.addEventListener('click', () => go(Math.max(0, at - 1)));
  next.addEventListener('click', () => go(Math.min(count - 1, at + 1)));
  view.addEventListener('scroll', paint, { passive: true });
  new ResizeObserver(build).observe(view);
}

function reveal() {
  const els = $$('[data-reveal]');
  if (!document.documentElement.classList.contains('d-motion')) return;
  const io = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting || e.boundingClientRect.bottom < 0) { e.target.classList.add('is-in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  els.forEach((e) => io.observe(e));
}

/** Opens `[data-video]` links in the lightbox. The player only loads on click. */
function video() {
  const box = $<HTMLDialogElement>('[data-video-lightbox]');
  if (!box) return;
  const frame = $('[data-video-frame]', box)!;
  let opener: HTMLElement | undefined;
  for (const link of $$('[data-video]')) {
    link.addEventListener('click', (e) => {
      if ((e as MouseEvent).metaKey || (e as MouseEvent).ctrlKey || (e as MouseEvent).shiftKey) return;
      e.preventDefault();
      opener = link;
      const player = document.createElement('iframe');
      player.src = `https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1&rel=0`;
      player.title = link.dataset.videoTitle!;
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      box.setAttribute('aria-label', player.title);
      frame.replaceChildren(player);
      box.showModal();
    });
  }
  $('[data-video-close]', box)!.addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => {
    frame.replaceChildren();
    // the menu that held the link has closed by now, so focus goes to its button
    if (opener?.checkVisibility({ visibilityProperty: true })) opener.focus(); else $('[data-nav-toggle]', opener?.closest<HTMLElement>('[data-nav-item]') ?? document)?.focus();
  });
}

export function initUi() { header(); switches(); blog(); reveal(); video(); }
