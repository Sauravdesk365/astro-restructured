// Elementor image carousel and Elementor Pro testimonial carousel, on Swiper 8
// (the version Elementor's markup and CSS target). Option mapping follows
// Elementor's own handlers.
// Swiper 8's package "exports" omit its type declarations, so types come by path.
// @ts-expect-error untyped entry point (see above)
import SwiperModule, { Autoplay, EffectFade, Navigation, Pagination } from 'swiper';
import type SwiperClass from '../../../node_modules/swiper/types/swiper-class';
import type { SwiperOptions } from '../../../node_modules/swiper/types/swiper-options';

const Swiper = SwiperModule as typeof SwiperClass;
type Swiper = SwiperClass;
import { settings, type Device } from '../utils';

Swiper.use([Autoplay, EffectFade, Navigation, Pagination]);

type S = Record<string, any>;
const devices: Device[] = ['mobile', 'tablet', 'desktop'];
const deviceKey = (key: string, d: Device) => (d === 'desktop' ? key : `${key}_${d}`);
// Elementor's responsive-control inheritance (used for spacing): a device without its own
// value uses the next larger device.
const inherit = (s: S, key: string, d: Device) => {
  for (const dev of devices.slice(devices.indexOf(d))) {
    const v = s[deviceKey(key, dev)];
    if (v !== undefined && v !== '' && !(v && typeof v === 'object' && v.size === '')) return v;
  }
  return undefined;
};

// Elementor hands Swiper its breakpoint values (767 / 1024) as min-widths, so carousels
// switch to the tablet layout at 767px and to desktop at 1024px — one pixel below the CSS
// breakpoints. Kept as-is for fidelity.
function withBreakpoints(base: SwiperOptions, perDevice: (d: Device) => SwiperOptions): SwiperOptions {
  return { ...base, ...perDevice('mobile'), breakpoints: { 767: perDevice('tablet'), 1024: perDevice('desktop') } };
}

function autoplay(s: S, swiperEl: HTMLElement, opts: SwiperOptions) {
  if (s.autoplay !== 'yes') return;
  opts.autoplay = { delay: s.autoplay_speed ?? 5000, disableOnInteraction: s.pause_on_interaction === 'yes' };
}

function pauseOnHover(s: S, el: HTMLElement, swiper: Swiper) {
  if (s.autoplay !== 'yes' || s.pause_on_hover !== 'yes') return;
  el.addEventListener('mouseenter', () => swiper.autoplay?.stop());
  el.addEventListener('mouseleave', () => swiper.autoplay?.start());
}

function imageCarousel(widget: HTMLElement) {
  const s = settings(widget);
  const el = widget.querySelector<HTMLElement>('.elementor-image-carousel-wrapper, .swiper');
  if (!el) return;
  const slides = el.querySelectorAll('.swiper-slide').length;
  const desktop = +s.slides_to_show || 3;
  const single = desktop === 1;
  const defaults: Record<Device, number> = { desktop, tablet: single ? 1 : 2, mobile: 1 };
  const show = (d: Device) => (d === 'desktop' ? desktop : +s[deviceKey('slides_to_show', d)] || defaults[d]);
  const scroll = (d: Device) => +s[deviceKey('slides_to_scroll', d)] || 1; // not inherited, like slides_to_show
  const nav = s.navigation ?? 'both';
  const opts: SwiperOptions = withBreakpoints(
    { loop: s.infinite === 'yes', speed: s.speed ?? 500, observer: true, observeParents: true },
    (d) => ({ slidesPerView: show(d), ...(single ? {} : { slidesPerGroup: scroll(d) }) }),
  );
  if (single) {
    opts.effect = s.effect ?? 'slide';
    if (opts.effect === 'fade') opts.fadeEffect = { crossFade: true };
  }
  if (s.image_spacing_custom?.size !== undefined && s.image_spacing_custom.size !== '') opts.spaceBetween = +s.image_spacing_custom.size;
  if (opts.loop) opts.loopedSlides = slides;
  autoplay(s, el, opts);
  if (nav === 'arrows' || nav === 'both') opts.navigation = { prevEl: widget.querySelector<HTMLElement>('.elementor-swiper-button-prev'), nextEl: widget.querySelector<HTMLElement>('.elementor-swiper-button-next') };
  if (nav === 'dots' || nav === 'both') opts.pagination = { el: widget.querySelector<HTMLElement>('.swiper-pagination'), type: 'bullets', clickable: true };
  pauseOnHover(s, el, new Swiper(el, opts));
}

function testimonialCarousel(widget: HTMLElement) {
  const s = settings(widget);
  const el = widget.querySelector<HTMLElement>('.elementor-main-swiper, .swiper');
  if (!el) return;
  const slides = el.querySelectorAll('.swiper-slide').length;
  // Elementor Pro doesn't inherit slides per view / to scroll across devices: a device
  // without its own value uses the widget default (1 on every device for testimonials).
  const perView = (d: Device) => Math.min(slides, +s[deviceKey('slides_per_view', d)] || 1);
  const space = (d: Device) => {
    const v = inherit(s, 'space_between', d); // spacing does inherit, like Elementor's responsive controls
    return v && v.size !== '' ? +v.size : 10;
  };
  const opts: SwiperOptions = withBreakpoints(
    { loop: s.loop === 'yes', speed: s.speed ?? 500, observer: true, observeParents: true },
    (d) => ({ slidesPerView: perView(d), slidesPerGroup: Math.min(slides, +s[deviceKey('slides_to_scroll', d)] || 1), spaceBetween: space(d) }),
  );
  if (opts.loop) opts.loopedSlides = slides;
  autoplay(s, el, opts);
  if (s.show_arrows === 'yes') opts.navigation = { prevEl: widget.querySelector<HTMLElement>('.elementor-swiper-button-prev'), nextEl: widget.querySelector<HTMLElement>('.elementor-swiper-button-next') };
  if (s.pagination) opts.pagination = { el: widget.querySelector<HTMLElement>('.swiper-pagination'), type: s.pagination, clickable: true };
  pauseOnHover(s, el, new Swiper(el, opts));
}

export function initCarousel(widget: HTMLElement) {
  // Elementor marks the carousel's column wrapper; e-swiper.min.css then subtracts the
  // column margins from its width.
  widget.closest('.elementor-widget-wrap')?.classList.add('e-swiper-container');
  if (widget.matches('.elementor-widget-image-carousel')) imageCarousel(widget);
  else testimonialCarousel(widget);
}
