// Elementor Pro popups: templates are detached on load and shown inside the same
// dialog wrapper markup Elementor builds, so the per-popup CSS applies unchanged.
import { settings } from './utils';
import { initWidgets } from './widgets';

interface PopupSettings {
  classes?: string;
  prevent_close_on_background_click?: string;
  prevent_close_on_esc_key?: string;
  prevent_scroll?: string;
  entrance_animation?: string;
  exit_animation?: string;
}

const templates = new Map<string, HTMLElement>();
const modals = new Map<string, HTMLElement>();
const initialised = new Set<string>();

export function initPopups() {
  document.querySelectorAll<HTMLElement>('[data-elementor-type="popup"]').forEach((tpl) => {
    const id = tpl.dataset.elementorId!;
    if (!templates.has(id)) templates.set(id, tpl);
    tpl.remove();
  });

  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href*="elementor-action"]');
    if (!link) return;
    const action = parseAction(link.getAttribute('href') || '');
    if (!action) return;
    e.preventDefault();
    const id = action.settings.id ? String(action.settings.id) : link.closest<HTMLElement>('.elementor-popup-modal')?.id.replace('elementor-popup-modal-', '');
    if (!id) return;
    if (action.name === 'popup:open') {
      if (action.settings.toggle && isPopupOpen(id)) closePopup(id);
      else showPopup(id);
    } else if (action.name === 'popup:close') closePopup(id);
  });

  document.addEventListener('keyup', (e) => {
    if (e.key !== 'Escape') return;
    for (const [id, modal] of modals) {
      const s = settings<PopupSettings>(templates.get(id)!, 'data-elementor-settings');
      if (modal.style.display !== 'none' && s.prevent_close_on_esc_key !== 'yes') closePopup(id);
    }
  });
}

function parseAction(href: string) {
  const decoded = decodeURIComponent(href.slice(href.indexOf('#') + 1));
  const m = decoded.match(/^elementor-action:action=([^&]+)(?:&settings=(.+))?$/);
  if (!m) return null;
  let s: Record<string, any> = {};
  try {
    if (m[2]) s = JSON.parse(atob(m[2]));
  } catch {}
  return { name: m[1], settings: s };
}

function buildModal(id: string, s: PopupSettings) {
  const modal = document.createElement('div');
  modal.className = `dialog-widget dialog-lightbox-widget dialog-type-buttons dialog-type-lightbox elementor-popup-modal${s.classes ? ' ' + s.classes : ''}`;
  modal.id = `elementor-popup-modal-${id}`;
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('role', 'document');
  modal.tabIndex = 0;
  modal.innerHTML =
    '<div class="dialog-widget-content dialog-lightbox-widget-content animated">' +
    '<a role="button" tabindex="0" aria-label="Close" href="#" class="dialog-close-button dialog-lightbox-close-button"><i class="eicon-close"></i></a>' +
    '<div class="dialog-header dialog-lightbox-header"></div>' +
    '<div class="dialog-message dialog-lightbox-message"></div>' +
    '<div class="dialog-buttons-wrapper dialog-lightbox-buttons-wrapper"></div></div>';
  modal.querySelector('.dialog-close-button')!.addEventListener('click', (e) => {
    e.preventDefault();
    closePopup(id);
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal && s.prevent_close_on_background_click !== 'yes') closePopup(id);
  });
  modal.style.display = 'none';
  document.body.appendChild(modal);
  return modal;
}

export function isPopupOpen(id: string | number) {
  const modal = modals.get(String(id));
  return !!modal && modal.style.display !== 'none';
}

export function showPopup(id: string | number) {
  id = String(id);
  const tpl = templates.get(id);
  if (!tpl) return;
  const s = settings<PopupSettings>(tpl, 'data-elementor-settings');
  document.body.classList.add('dialog-body', 'dialog-buttons-body', 'dialog-container', 'dialog-buttons-container', 'dialog-lightbox-body', 'dialog-lightbox-container');
  let modal = modals.get(id);
  if (!modal) modals.set(id, (modal = buildModal(id, s)));
  const message = modal.querySelector('.dialog-message')!;
  if (!message.contains(tpl)) message.appendChild(tpl);
  tpl.style.display = 'block';
  modal.style.display = 'flex';
  const content = modal.querySelector<HTMLElement>('.dialog-widget-content')!;
  if (s.entrance_animation) {
    if (s.exit_animation) content.classList.remove(s.exit_animation);
    content.classList.add(s.entrance_animation);
  }
  if (s.prevent_scroll === 'yes') document.body.classList.add('dialog-prevent-scroll');
  if (!initialised.has(id)) {
    initialised.add(id);
    initWidgets(tpl);
  }
  document.dispatchEvent(new CustomEvent('d365:popup-show', { detail: { id } }));
}

export function closePopup(id: string | number) {
  id = String(id);
  const modal = modals.get(id);
  if (!modal || modal.style.display === 'none') return;
  const s = settings<PopupSettings>(templates.get(id)!, 'data-elementor-settings');
  modal.style.display = 'none';
  modal.querySelector('.dialog-message')!.replaceChildren();
  if (s.prevent_scroll === 'yes') document.body.classList.remove('dialog-prevent-scroll');
  document.dispatchEvent(new CustomEvent('d365:popup-hide', { detail: { id } }));
}
