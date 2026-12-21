// Elementor Pro form widget without WordPress: same markup and states, submitted as
// FormData to a serverless endpoint (PUBLIC_FORM_ENDPOINT; see serverless/form-handler).
// The endpoint answers like Elementor's AJAX handler: { success, data: { message } }.
declare global {
  interface Window {
    grecaptcha?: { render: (el: Element, opts: Record<string, string>) => number; getResponse: (id?: number) => string; reset: (id?: number) => void };
    d365RecaptchaReady?: () => void;
  }
}

const ENDPOINT = import.meta.env.PUBLIC_FORM_ENDPOINT || 'https://www.desk365.io/wp-admin/admin-ajax.php';
// Elementor Pro's default form messages.
const MESSAGES = {
  success: 'Your submission was successful.',
  error: 'Your submission failed because of an error.',
  invalid: "There's something wrong. The form is invalid.",
};

let recaptchaLoading: Promise<void> | null = null;
function loadRecaptcha() {
  recaptchaLoading ??= new Promise((resolve) => {
    window.d365RecaptchaReady = () => resolve();
    const s = document.createElement('script');
    s.src = 'https://www.google.com/recaptcha/api.js?onload=d365RecaptchaReady&render=explicit';
    s.async = true;
    document.head.appendChild(s);
  });
  return recaptchaLoading;
}

function message(form: HTMLFormElement, type: 'success' | 'danger', text: string) {
  form.querySelectorAll('.elementor-message').forEach((m) => m.remove());
  const div = document.createElement('div');
  div.className = `elementor-message elementor-message-${type}`;
  div.setAttribute('role', 'alert');
  div.textContent = text;
  form.appendChild(div);
}

export function initForm(widget: HTMLElement) {
  const form = widget.querySelector<HTMLFormElement>('form.elementor-form');
  if (!form) return;
  const captchas = [...form.querySelectorAll<HTMLElement>('.elementor-g-recaptcha')];
  const widgetIds: number[] = [];
  if (captchas.length) {
    // Render reCAPTCHA once the form is near the viewport.
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      loadRecaptcha().then(() =>
        captchas.forEach((el) => widgetIds.push(window.grecaptcha!.render(el, { sitekey: el.dataset.sitekey!, theme: el.dataset.theme || 'light', size: el.dataset.size || 'normal' }))),
      );
    }, { rootMargin: '200px' });
    io.observe(form);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    form.querySelectorAll('.elementor-message, .elementor-error .elementor-message').forEach((m) => m.remove());
    form.querySelectorAll('.elementor-error').forEach((g) => g.classList.remove('elementor-error'));
    const data = new FormData(form);
    data.set('action', 'elementor_pro_forms_send_form');
    data.set('referrer', window.location.href);
    if (widgetIds.length) data.set('g-recaptcha-response', window.grecaptcha?.getResponse(widgetIds[0]) ?? '');
    form.classList.add('elementor-form-waiting');
    if (button) button.disabled = true;
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', body: data });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        form.reset();
        message(form, 'success', json.data?.message || MESSAGES.success);
      } else {
        // Field errors: { data: { errors: { fieldId: message } } }
        for (const [id, msg] of Object.entries<string>(json.data?.errors ?? {})) {
          const group = form.querySelector(`.elementor-field-group-${CSS.escape(id)}`);
          if (!group) continue;
          group.classList.add('elementor-error');
          const span = document.createElement('span');
          span.className = 'elementor-message elementor-message-danger elementor-help-inline elementor-form-help-inline';
          span.setAttribute('role', 'alert');
          span.textContent = msg;
          group.appendChild(span);
        }
        message(form, 'danger', json.data?.message || (json.data?.errors ? MESSAGES.invalid : MESSAGES.error));
      }
    } catch {
      message(form, 'danger', MESSAGES.error);
    } finally {
      form.classList.remove('elementor-form-waiting');
      if (button) button.disabled = false;
      widgetIds.forEach((id) => window.grecaptcha?.reset(id));
    }
  });
}
