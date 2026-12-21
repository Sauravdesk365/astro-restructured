// Elementor counter widget: counts up to data-to-value once scrolled into view.
export function initCounter(widget: HTMLElement) {
  const num = widget.querySelector<HTMLElement>('.elementor-counter-number');
  if (!num) return;
  const from = parseFloat(num.dataset.fromValue || '0');
  const to = parseFloat(num.dataset.toValue || '0');
  const duration = parseInt(num.dataset.duration || '2000', 10);
  const delimiter = num.dataset.delimiter || '';
  const decimals = (num.dataset.toValue?.split('.')[1] || '').length;
  const format = (v: number) => {
    const [int, dec] = v.toFixed(decimals).split('.');
    const withDelim = delimiter ? int.replace(/\B(?=(\d{3})+(?!\d))/g, delimiter) : int;
    return dec ? `${withDelim}.${dec}` : withDelim;
  };
  const run = () => {
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 0.5 - Math.cos(p * Math.PI) / 2; // jQuery "swing"
      num.textContent = format(from + (to - from) * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        run();
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  io.observe(num);
}
