// Helpers shared by the widget runtime that replaces Elementor's frontend scripts.

export type Device = 'mobile' | 'tablet' | 'desktop';

// Elementor's default breakpoints, as used by the site's CSS (max-width 767px / 1024px).
export function currentDevice(): Device {
  const w = window.innerWidth;
  if (w <= 767) return 'mobile';
  if (w <= 1024) return 'tablet';
  return 'desktop';
}

export function settings<T = Record<string, any>>(el: Element, attr = 'data-settings'): T {
  try {
    return JSON.parse(el.getAttribute(attr) || '{}');
  } catch {
    return {} as T;
  }
}

/** Device-specific setting with Elementor's inheritance (mobile -> tablet -> desktop). */
export function responsive<T>(s: Record<string, any>, key: string, device: Device = currentDevice()): T | undefined {
  const order = device === 'mobile' ? ['_mobile', '_tablet', ''] : device === 'tablet' ? ['_tablet', ''] : [''];
  for (const suffix of order) {
    const v = s[key + suffix];
    if (v !== undefined && v !== '' && !(typeof v === 'object' && v && 'size' in v && v.size === '')) return v;
  }
  return undefined;
}

export function onReady(fn: () => void) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
  else fn();
}

/** jQuery-style slideDown/slideUp used by accordions and toggles. */
export function slide(el: HTMLElement, open: boolean, duration = 400) {
  el.getAnimations().forEach((a) => a.cancel());
  el.style.display = 'block';
  const full = el.scrollHeight;
  const keyframes = open
    ? [{ height: '0px', paddingTop: '0px', paddingBottom: '0px', overflow: 'hidden' }, { height: full + 'px', overflow: 'hidden' }]
    : [{ height: full + 'px', overflow: 'hidden' }, { height: '0px', paddingTop: '0px', paddingBottom: '0px', overflow: 'hidden' }];
  const anim = el.animate(keyframes, { duration, easing: 'ease-in-out' });
  anim.onfinish = () => {
    el.style.display = open ? 'block' : 'none';
  };
}
