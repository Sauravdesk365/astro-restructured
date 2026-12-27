// The site's own site-wide snippets (previously added through WordPress code-snippet
// slots and the header/footer/popup templates), ported from jQuery/Elementor to
// vanilla JS. Behaviour is kept as on the original site.
import { closePopup, showPopup } from './popups';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    openPopup?: () => void;
  }
}

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

/** Expanding search fields (.expandable-search-bar / .custom-search-bar). */
function searchBars() {
  for (const wrap of ['.expandable-search-bar', '.custom-search-bar']) {
    $$(`${wrap} .elementor-search-form input[type="search"]`).forEach((input) =>
      input.addEventListener('focus', () => input.closest(wrap)?.querySelector('.elementor-search-form')?.classList.add('expand')),
    );
    document.addEventListener('click', (e) => {
      if (!(e.target as Element).closest(wrap)) $$(`${wrap} .elementor-search-form`).forEach((f) => f.classList.remove('expand'));
    });
  }
}

/** Smooth in-page anchor scrolling (stops 50px above the target) and .header-23 sticky flag. */
function anchors() {
  let anim = 0;
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href')!;
    if (!id || id === '#') return;
    let target: Element | null = null;
    try {
      target = document.querySelector(id);
    } catch {
      return;
    }
    if (!target) return;
    e.preventDefault();
    const header = $('.header-23');
    const to = target.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight || 0) - 50;
    const from = window.scrollY;
    const start = performance.now();
    cancelAnimationFrame(anim);
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 500);
      window.scrollTo(0, from + (to - from) * (0.5 - Math.cos(p * Math.PI) / 2));
      if (p < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  });
  const sticky = () => $$('.header-23').forEach((h) => h.classList.toggle('is-sticky', window.scrollY > 0));
  window.addEventListener('scroll', sticky, { passive: true });
  sticky();
}

/** While a menu trigger is hovered/touched, page scrolling is locked in place. */
function menuScrollLock() {
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const lock = () => {
    const x = window.scrollX;
    const y = window.scrollY;
    window.onscroll = () => window.scrollTo(x, y);
  };
  const unlock = () => (window.onscroll = null);
  $$('.showpopup, .triggerModal, .customTriggerPopup, .toggle-icon-button').forEach((btn) => {
    btn.addEventListener(isTouch ? 'touchstart' : 'mouseenter', lock);
    btn.addEventListener(isTouch ? 'touchend' : 'mouseleave', unlock);
    const target = btn.getAttribute('data-popup-target');
    const related = target ? document.getElementById(target) : null;
    related?.addEventListener('mouseleave', unlock);
    if (isTouch) related?.addEventListener('touchend', unlock);
  });
}

/** UTM parameters are kept in sessionStorage for the sign-up flow. */
function captureUtm() {
  const params = new URLSearchParams(window.location.search);
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const v = params.get(key);
    if (v) sessionStorage.setItem(key, v);
  }
}

/** Header mega-menus open on hover and stay open while the pointer is over them. */
function headerMenus() {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let activeId: string | null = null;
  const modal = (id: string) => document.getElementById(`elementor-popup-modal-${id}`);
  const style = (btn: HTMLElement, open: boolean) => {
    const icon = btn.querySelector<HTMLElement>('.elementor-button-icon');
    if (icon) icon.style.transform = open ? 'rotate(-180deg)' : 'rotate(0deg)';
    btn.style.backgroundColor = open ? '#E8EAFA' : '';
    btn.style.borderRadius = open ? '5px' : '';
    btn.querySelector('[role="button"]')?.setAttribute('aria-expanded', String(open));
  };
  const closeActive = () => {
    if (!activeId) return;
    closePopup(activeId);
    const btn = $(`[data-popup-id="${activeId}"]`);
    if (btn) style(btn, false);
    activeId = null;
  };
  const show = (btn: HTMLElement, id: string) => {
    clearTimeout(timeout);
    if (activeId) closeActive();
    activeId = id;
    showPopup(id);
    style(btn, true);
  };
  const setup = (selector: string, ids: string[]) => {
    $$(selector).forEach((el, i) => {
      const id = ids[i];
      el.setAttribute('data-popup-id', String(id));
      el.addEventListener('mouseenter', () => show(el, id));
      // Keyboard: the triggers are <a role="button"> without href, so make them focusable and
      // open the menu with Enter/Space/ArrowDown, moving focus into it.
      const trigger = el.querySelector<HTMLElement>('[role="button"]');
      if (trigger) {
        trigger.tabIndex = 0;
        trigger.setAttribute('aria-haspopup', 'true');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.addEventListener('keydown', (e) => {
          if (!['Enter', ' ', 'ArrowDown'].includes(e.key)) return;
          e.preventDefault();
          if (activeId === id && e.key !== 'ArrowDown') return closeActive();
          show(el, id);
          requestAnimationFrame(() => modal(id)?.querySelector<HTMLElement>('.dialog-message a[href]')?.focus());
        });
      }
      el.addEventListener('mouseleave', () => {
        timeout = setTimeout(() => {
          if (!modal(id)?.matches(':hover')) closeActive();
        }, 100);
      });
    });
    ids.forEach((id) => {
      document.addEventListener(
        'mouseover',
        (e) => {
          if ((e.target as Element).closest(`#elementor-popup-modal-${id}`)) clearTimeout(timeout);
        },
        true,
      );
      document.addEventListener(
        'mouseout',
        (e) => {
          const m = modal(id);
          if (!m || !m.contains(e.target as Node) || m.contains(e.relatedTarget as Node)) return;
          timeout = setTimeout(() => {
            if (!m.matches(':hover')) closeActive();
          }, 100);
        },
        true,
      );
    });
  };
  // Escape returns focus to the trigger; tabbing out of an open menu closes it.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !activeId) return;
    const trigger = $(`[data-popup-id="${activeId}"] [role="button"]`);
    closeActive();
    trigger?.focus();
  });
  document.addEventListener('focusin', (e) => {
    if (!activeId) return;
    const t = e.target as Element;
    if (!t.closest(`#elementor-popup-modal-${activeId}, [data-popup-id="${activeId}"]`)) closeActive();
  });
  setup('.showpopup', ['42123', '43016']);
  setup('.triggerModal', ['42132', '43020']);
  setup('.customTriggerPopup', ['42136']);
  setup('.displaypopup', ['46792']);
  setup('.multilingual_switcher', ['66787']);
  setup('.displayteams', ['42132']);
}

/** Adds the `scrolled` class to the main (and tablet/mobile) header after 50px of scrolling. */
function headerScrolled() {
  const headers = $$('.main-header, .main-header-tab');
  if (!headers.length) return;
  const update = () => headers.forEach((h) => h.classList.toggle('scrolled', window.scrollY > 50));
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/** Ad click data captured by ad-tracking is forwarded to the trial sign-up link. */
function trialLink() {
  const data = localStorage.getItem('ad_click_data');
  const link = $<HTMLAnchorElement>('#startTrialLink1');
  if (!data || !link) return;
  const url = new URL(link.href);
  url.searchParams.set('ad_click_data', data);
  link.href = url.toString();
}

/** Mobile menu (.mo-pop popup): hamburger/close icon state and outside-click close. */
function mobileMenu() {
  const visible = () => $$('.mo-pop').some((m) => m.offsetParent !== null || getComputedStyle(m).display !== 'none');
  const syncIcon = () => {
    const icon = $('.toggle-icon-button i');
    if (!icon) return;
    const open = visible();
    icon.classList.toggle('fa-times', open);
    icon.classList.toggle('fa-bars', !open);
  };
  $$('.toggle-icon-button').forEach((btn) =>
    btn.addEventListener('click', () => {
      const icon = btn.querySelector('i');
      if (icon) {
        const bars = icon.classList.contains('fa-bars');
        icon.classList.toggle('fa-bars', !bars);
        icon.classList.toggle('fa-times', bars);
      }
      syncIcon();
    }),
  );
  document.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (!t.closest('.mo-pop, .toggle-icon-button') && visible()) {
      $$('.mo-pop').forEach((m) => (m.style.display = 'none'));
      syncIcon();
    }
    if (t.closest('.mo-pop .close-popup-button')) {
      $$('.mo-pop').forEach((m) => (m.style.display = 'none'));
      syncIcon();
    }
  });
  document.addEventListener('d365:popup-show', syncIcon);
  document.addEventListener('d365:popup-hide', syncIcon);
  // The "Pricing" entry of the mobile menu accordion is a plain link.
  document.addEventListener('click', (e) => {
    if ((e.target as Element).closest('#elementor-tab-title-2014')) {
      e.preventDefault();
      window.location.href = '/pricing/';
    }
  });
}

/** Language switcher grid: marks the current language and disables its link. */
function languageGrid() {
  const clean = (p: string) => (p || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  const run = () => {
    $$('[data-lang-grid]').forEach((grid) => {
      const links = $$<HTMLAnchorElement>('a.lang-link', grid);
      const cur = clean(window.location.pathname);
      let best: HTMLAnchorElement | null = null;
      let bestLen = -1;
      links.forEach((a) => {
        a.classList.remove('is-active');
        a.removeAttribute('aria-current');
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
        const path = clean(new URL(a.getAttribute('href') || '/', window.location.origin).pathname);
        if (cur === path) {
          best = a;
          bestLen = Infinity;
        } else if (path !== '/' && cur.startsWith(path) && cur.charAt(path.length) === '/' && path.length > bestLen) {
          best = a;
          bestLen = path.length;
        } else if (path === '/' && !best) {
          best = a;
          bestLen = 0;
        }
      });
      const active = best as HTMLAnchorElement | null;
      if (!active) return;
      active.classList.add('is-active');
      active.setAttribute('aria-current', 'page');
      active.removeAttribute('target');
      active.removeAttribute('rel');
    });
  };
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element).closest('[data-lang-grid] a.lang-link.is-active');
      if (a) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  run();
  document.addEventListener('d365:popup-show', run);
}

/** Black Friday banner toggle. */
function blackFriday() {
  document.addEventListener('click', (e) => {
    if ((e.target as Element).closest('.hide-friday .elementor-icon')) $$('.blackfriday').forEach((b) => b.classList.add('show'));
  });
}

/** Two-tab switcher (#button1/#button2 showing #section1/#section2). */
function sectionSwitcher() {
  const b1 = document.getElementById('button1');
  const b2 = document.getElementById('button2');
  const s1 = document.getElementById('section1');
  const s2 = document.getElementById('section2');
  if (!b1 || !b2 || !s1 || !s2) return;
  const select = (first: boolean) => {
    s1.style.display = first ? 'block' : 'none';
    s2.style.display = first ? 'none' : 'block';
    b1.classList.toggle('onbutton', first);
    b1.classList.toggle('offbutton', !first);
    b2.classList.toggle('onbutton', !first);
    b2.classList.toggle('offbutton', first);
  };
  select(true);
  b1.addEventListener('click', (e) => (e.preventDefault(), select(true)));
  b2.addEventListener('click', (e) => (e.preventDefault(), select(false)));
}

/** Google Ads conversion for "Buy now" buttons. */
function buyNowConversion() {
  document.addEventListener('click', (e) => {
    if ((e.target as Element).closest('.buy__now')) window.gtag?.('event', 'conversion', { send_to: 'AW-10786136538/oy_QCO662oQYENrDnZco' });
  });
}

/** Column "tabs": clicking a [data-showme] element shows the section with that id. */
function showmeTabs() {
  const tabs = $$('[data-showme]');
  if (!tabs.length) return;
  const show = (tab: HTMLElement) => {
    const target = document.getElementById(tab.getAttribute('data-showme')!);
    if (target) target.style.display = 'block';
  };
  tabs[0].classList.add('active');
  show(tabs[0]);
  tabs.forEach((tab) =>
    tab.addEventListener('click', () => {
      $$('.all-content').forEach((c) => (c.style.display = 'none'));
      show(tab);
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
    }),
  );
}

/** Features page nav: #buttona…#buttonz highlight (.glowbutton) the section #a…#z in view
 *  and scroll to it when clicked. */
function sectionNavSpy() {
  if (!document.getElementById('buttona') || !document.getElementById('a')) return;
  const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const sections = letters.map((l) => document.getElementById(l)).filter(Boolean) as HTMLElement[];
  const buttons = $$('[id^="button"]');
  const highlight = (id: string) => {
    buttons.forEach((b) => b.classList.remove('glowbutton'));
    document.getElementById(`button${id}`)?.classList.add('glowbutton');
  };
  highlight('a');
  const io = new IntersectionObserver(
    (entries) => {
      const hit = entries.find((e) => e.isIntersecting && e.intersectionRatio >= 0.22);
      if (hit) highlight(hit.target.id);
    },
    { threshold: 0.22 },
  );
  sections.forEach((s) => io.observe(s));
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      buttons.forEach((x) => x.classList.remove('glowbutton'));
      b.classList.add('glowbutton');
      const target = document.getElementById(b.id.replace('button', ''));
      if (!target) return;
      const from = window.scrollY;
      const to = target.getBoundingClientRect().top + from;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 500);
        window.scrollTo(0, from + (to - from) * (0.5 - Math.cos(t * Math.PI) / 2));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }),
  );
}

/** Sections/columns/containers with a `link` attribute are clickable (optional `newtab`). */
function linkedSections() {
  document.addEventListener('click', (e) => {
    const target = e.target as Element;
    const el =
      target.closest('.elementor-section[link], .e-con[link], .e-container[link]') ??
      target.closest('.elementor-column[link] > .elementor-widget-wrap')?.parentElement;
    if (!el) return;
    const url = new URL(el.getAttribute('link')!, window.location.href);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return;
    if (el.hasAttribute('newtab')) window.open(url, '_blank', 'noopener');
    else window.location.assign(url);
  });
}

/** Accordions whose items swap the image beside them (data emitted by the importer). */
function accordionImageMaps() {
  $$('script[data-accordion-image-map]').forEach((script) => {
    const groups: Record<string, { image: string; map: Record<string, string> }> = JSON.parse(script.textContent || '{}');
    for (const [accSel, { image, map }] of Object.entries(groups)) {
      const acc = $(accSel);
      acc?.addEventListener('click', (e) => {
        for (let el = e.target as Element | null; el && el !== acc; el = el.parentElement) {
          const src = el.tagName === 'DIV' && el.id ? map['#' + el.id] : undefined;
          if (!src) continue;
          $$<HTMLImageElement>(`${image} img`).forEach((img) => {
            img.src = src;
            img.srcset = src;
          });
        }
      });
    }
  });
}

export function initSnippets() {
  // Called from inline onclick handlers in the content.
  window.openPopup = () => showPopup(43016);
  captureUtm();
  trialLink();
  searchBars();
  anchors();
  menuScrollLock();
  headerMenus();
  headerScrolled();
  mobileMenu();
  languageGrid();
  blackFriday();
  sectionSwitcher();
  buyNowConversion();
  showmeTabs();
  linkedSections();
  accordionImageMaps();
  sectionNavSpy();
}
