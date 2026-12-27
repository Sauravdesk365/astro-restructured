// Design-layer motion: scroll-triggered reveals and count-up statistics.
// Progressive enhancement only — html.d-motion is set in <head> (DesignSystem.astro) when the
// visitor allows motion; without it (no JS, reduced motion) every element renders statically.

const REVEAL_SKIP = '.swiper, .elementor-invisible, .elementor-sticky, [data-elementor-type="popup"], .elementor-hidden-desktop.elementor-hidden-tablet.elementor-hidden-mobile';

/** Blocks revealed together as one group, staggered in reading order. */
function revealGroups(): HTMLElement[][] {
  const sections = document.querySelectorAll<HTMLElement>('[data-elementor-type="wp-page"] > .elementor-top-section:not(:first-child)');
  return [...sections].map((section) => {
    const blocks: HTMLElement[] = [];
    section.querySelectorAll<HTMLElement>(':scope > .elementor-container > .elementor-column > .elementor-widget-wrap > .elementor-element').forEach((el) => {
      // Rows of cards reveal card by card rather than as one slab.
      if (el.matches('.elementor-inner-section')) blocks.push(...el.querySelectorAll<HTMLElement>(':scope > .elementor-container > .elementor-column'));
      else blocks.push(el);
    });
    return blocks.filter((el) => !el.matches(REVEAL_SKIP) && !el.querySelector(REVEAL_SKIP) && el.offsetHeight > 0);
  });
}

function initReveal() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  const fold = window.innerHeight;
  for (const group of revealGroups()) {
    let rowTop = -1;
    let index = 0;
    for (const el of group) {
      const top = el.getBoundingClientRect().top;
      // Anything already on screen stays as it is: no flash of hidden content.
      if (top < fold) continue;
      // Stagger restarts on each visual row so long grids don't accumulate delay.
      if (Math.abs(top - rowTop) > 8) index = 0;
      el.style.setProperty('--d-delay', `${Math.min(index, 4) * 0.07}s`);
      el.dataset.reveal = '';
      rowTop = top;
      index++;
      io.observe(el);
    }
  }
}

/** "7,000+" counts up from 0 when it scrolls into view; text outside the number is kept. */
function initCountUp() {
  const items = document.querySelectorAll<HTMLElement>('.stat-number');
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        animateNumber(entry.target as HTMLElement);
      }
    },
    { threshold: 0.6 },
  );
  items.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    io.observe(el);
  });
}

function animateNumber(el: HTMLElement) {
  const text = el.textContent ?? '';
  const match = text.match(/\d[\d,]*(\.\d+)?/);
  if (!match || el.children.length) return;
  const raw = match[0];
  const target = parseFloat(raw.replace(/,/g, ''));
  const decimals = match[1] ? match[1].length - 1 : 0;
  const grouped = raw.includes(',');
  const [before, after] = [text.slice(0, match.index), text.slice(match.index! + raw.length)];
  const format = (n: number) => (grouped ? n.toLocaleString('en-US', { maximumFractionDigits: decimals, minimumFractionDigits: decimals }) : n.toFixed(decimals));
  const duration = 1200;
  const start = performance.now();
  el.style.fontVariantNumeric = 'tabular-nums';
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = before + format(target * eased) + after;
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = text;
  };
  requestAnimationFrame(step);
}

export function initMotion() {
  if (!document.documentElement.classList.contains('d-motion')) return;
  initReveal();
  initCountUp();
}
