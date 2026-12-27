// Image prefetches a page declares in <template data-idle-prefetch> (images further down the
// page or in tabs) are added to <head> once the page has loaded and the browser is idle, so
// tab switches stay instant without competing with the first render for bandwidth.
export function initIdlePrefetch() {
  const template = document.querySelector<HTMLTemplateElement>('template[data-idle-prefetch]');
  if (!template) return;
  const prefetch = () => document.head.append(template.content.cloneNode(true));
  const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(prefetch) : setTimeout(prefetch, 200));
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
}
