// Initialises the interactive Elementor widgets found under `root` (the page, or a
// popup when it is first opened). Replaces Elementor's frontend handlers.
import { initAccordion } from './widgets/accordion';
import { initCounter } from './widgets/counter';
import { initForm } from './widgets/form';
import { initProgressTracker } from './widgets/progress-tracker';
import { initSticky } from './widgets/sticky';
import { initToc } from './widgets/toc';
import { initVideo } from './widgets/video';

const CAROUSELS = '.elementor-widget-image-carousel, .elementor-widget-testimonial-carousel';

export function initWidgets(root: ParentNode = document) {
  const all = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelectorAll<T>(sel);
  all('[data-settings*=\'"sticky":"top"\']').forEach(initSticky);
  all('.elementor-widget-video').forEach(initVideo);
  all('.elementor-widget-counter').forEach(initCounter);
  all('.elementor-widget-accordion').forEach((w) => initAccordion(w, true));
  all('.elementor-widget-toggle').forEach((w) => initAccordion(w, false));
  all('.elementor-widget-progress-tracker').forEach(initProgressTracker);
  all('.elementor-widget-form').forEach(initForm);
  all('.elementor-widget-table-of-contents').forEach(initToc);
  const carousels = all(CAROUSELS);
  if (carousels.length) import('./widgets/carousel').then(({ initCarousel }) => carousels.forEach(initCarousel));
}
