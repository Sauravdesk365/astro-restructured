// Elementor Pro "Sticky" (jquery.sticky): pins the element with position:fixed once
// the page scrolls past it, leaving a hidden clone behind as a spacer.
import { currentDevice, settings } from '../utils';

interface StickySettings {
  sticky?: 'top' | 'bottom';
  sticky_on?: string[];
  sticky_offset?: number;
  sticky_offset_tablet?: number;
  sticky_offset_mobile?: number;
  sticky_effects_offset?: number;
  sticky_parent?: string;
}

export function initSticky(el: HTMLElement) {
  const s = settings<StickySettings>(el);
  if (s.sticky !== 'top') return;
  let spacer: HTMLElement | null = null;
  let active = false;
  let originTop = 0;
  const parent = s.sticky_parent === 'yes' ? (el.parentElement?.closest<HTMLElement>('.elementor-widget-wrap, .e-con, .elementor-container') ?? el.parentElement) : null;

  const offset = () => {
    const d = currentDevice();
    return (d === 'mobile' ? s.sticky_offset_mobile : d === 'tablet' ? s.sticky_offset_tablet : undefined) ?? s.sticky_offset ?? 0;
  };
  const enabled = () => (s.sticky_on ?? ['desktop', 'tablet', 'mobile']).includes(currentDevice());
  const measure = () => {
    const ref = active && spacer ? spacer : el;
    originTop = ref.getBoundingClientRect().top + window.scrollY;
  };

  const activate = () => {
    spacer = el.cloneNode(true) as HTMLElement;
    spacer.removeAttribute('id');
    spacer.classList.add('elementor-sticky__spacer');
    spacer.classList.remove('elementor-sticky--active', 'elementor-sticky--effects', 'elementor-section--handles-inside', 'scrolled');
    spacer.style.cssText = 'visibility: hidden; transition: none; animation: none;';
    spacer.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    const width = el.getBoundingClientRect().width;
    el.after(spacer);
    el.style.position = 'fixed';
    el.style.width = width + 'px';
    el.style.marginTop = '0px';
    el.style.marginBottom = '0px';
    el.style.top = offset() + 'px';
    el.classList.add('elementor-sticky--active', 'elementor-section--handles-inside');
    active = true;
  };
  const deactivate = () => {
    spacer?.remove();
    spacer = null;
    for (const p of ['position', 'width', 'margin-top', 'margin-bottom', 'top']) el.style.removeProperty(p);
    el.classList.remove('elementor-sticky--active', 'elementor-section--handles-inside', 'elementor-sticky--effects');
    active = false;
  };

  const update = () => {
    if (!enabled()) {
      if (active) deactivate();
      el.classList.remove('elementor-sticky');
      return;
    }
    el.classList.add('elementor-sticky');
    const y = window.scrollY;
    const shouldStick = y + offset() >= originTop;
    if (shouldStick && !active) activate();
    else if (!shouldStick && active) deactivate();
    if (active && parent) {
      // Stop at the bottom of the parent container.
      const limit = parent.getBoundingClientRect().bottom - el.offsetHeight - offset();
      el.style.top = Math.min(offset(), offset() + limit) + 'px';
    }
    el.classList.toggle('elementor-sticky--effects', active && y >= (s.sticky_effects_offset ?? 0));
  };

  measure();
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', () => {
    if (active) {
      deactivate();
    }
    measure();
    update();
  });
}
