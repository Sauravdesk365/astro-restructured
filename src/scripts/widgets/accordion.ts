// Elementor accordion and toggle widgets. Accordion closes the other items when one
// opens and starts with its first item open; toggle items open independently.
import { slide } from '../utils';

export function initAccordion(widget: HTMLElement, hidePrevious: boolean) {
  const titles = widget.querySelectorAll<HTMLElement>('.elementor-tab-title');
  const setState = (title: HTMLElement, open: boolean, animate = true) => {
    const content = widget.querySelector<HTMLElement>(`#${CSS.escape(title.getAttribute('aria-controls') || '')}`) ?? (title.nextElementSibling as HTMLElement | null);
    title.classList.toggle('elementor-active', open);
    title.setAttribute('aria-expanded', String(open));
    if (title.hasAttribute('aria-selected')) title.setAttribute('aria-selected', String(open));
    if (!content) return;
    content.classList.toggle('elementor-active', open);
    if (animate) slide(content, open);
    else content.style.display = open ? 'block' : 'none';
  };
  // Elementor opens the first accordion item on load (without animation); toggles start closed.
  if (hidePrevious && titles.length) setState(titles[0], true, false);
  titles.forEach((title) => {
    const activate = () => {
      const open = !title.classList.contains('elementor-active');
      if (open && hidePrevious) titles.forEach((t) => t !== title && t.classList.contains('elementor-active') && setState(t, false));
      setState(title, open);
    };
    title.addEventListener('click', (e) => {
      e.preventDefault();
      activate();
    });
    title.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });
}
