// Controller for the interactive home-hero demo (src/components/HeroDemo.astro).
// Each step is an async script over one shared clock. The clock can be cancelled (jumping to
// another step), held (pause button, offscreen, hidden tab) and run instantly (fast-forwarding
// to a step, reduced motion), so one implementation covers every mode. Below ~1080px the demo
// shows only the chat widget and loops the chat step.
import { steps, chat, ticket, kpis } from '../data/hero-demo';

const CANCELLED = Symbol('cancelled');
const DURATION = [8200, 4200, 6600, 4200]; // nominal step lengths (ms) for the progress bars
const COMPACT_MAX = 1080;
const fmt = (n: number) => n.toLocaleString('en-US');

class HeroDemo {
  private readonly stage: HTMLElement;
  private readonly tabs: HTMLButtonElement[];
  private readonly playBtn: HTMLButtonElement;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private step = 0;
  private token = 0;
  private instant = false;
  private paused = false;
  private onScreen = false;
  private compact = false;
  private elapsed = 0;
  private resolved = 0;

  constructor(private readonly root: HTMLElement) {
    this.stage = root.querySelector('.hd__stage')!;
    this.tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-step-btn]')];
    this.playBtn = root.querySelector('[data-play]')!;

    this.tabs.forEach((tab, i) => tab.addEventListener('click', () => this.goTo(i)));
    root.addEventListener('keydown', (e) => {
      const i = this.tabs.indexOf(e.target as HTMLButtonElement);
      if (i < 0 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const next = (i + (e.key === 'ArrowRight' ? 1 : this.tabs.length - 1)) % this.tabs.length;
      this.tabs[next].focus();
      this.goTo(next);
    });
    if (!this.reduced) {
      this.playBtn.hidden = false;
      this.playBtn.addEventListener('click', () => this.setPaused(!this.paused));
    }
    new IntersectionObserver(([entry]) => (this.onScreen = entry.isIntersecting), { threshold: 0.2 }).observe(root);

    // Zoom ratio fallback where CSS trig functions are unsupported; compact switch.
    const trig = CSS.supports('width', 'calc(tan(atan2(1px, 1px)) * 1px)');
    new ResizeObserver(() => {
      const w = root.getBoundingClientRect().width;
      if (!trig) this.stage.style.setProperty('--r', String(w / 1440));
      const compact = w <= COMPACT_MAX;
      if (compact !== this.compact) {
        this.compact = compact;
        this.goTo(0);
      }
    }).observe(root);
    this.compact = root.getBoundingClientRect().width <= COMPACT_MAX;
    this.goTo(0);
  }

  // ---------- Clock ----------
  private get holding() {
    return this.paused || !this.onScreen || document.hidden;
  }

  private async wait(ms: number, token: number) {
    if (token !== this.token) throw CANCELLED;
    if (this.instant) return;
    let left = ms;
    while (left > 0) {
      const tick = Math.min(left, 50);
      await new Promise((r) => setTimeout(r, tick));
      if (token !== this.token) throw CANCELLED;
      if (this.holding) continue;
      left -= tick;
      this.elapsed += tick;
      this.tabs[this.step]?.style.setProperty('--p', String(Math.min(1, this.elapsed / DURATION[this.step])));
    }
  }

  private setPaused(paused: boolean) {
    this.paused = paused;
    this.playBtn.setAttribute('aria-pressed', String(paused));
    this.playBtn.setAttribute('aria-label', paused ? 'Play demo' : 'Pause demo');
  }

  /** Jump to a step: replay earlier steps instantly, then animate it (reduced motion: show it). */
  private async goTo(index: number) {
    const token = ++this.token;
    if (this.compact) index = 0;
    try {
      this.instant = true;
      this.reset();
      for (let i = 0; i < index; i++) await this.runStep(i, token);
      if (this.reduced) {
        await this.runStep(index, token);
        return;
      }
      this.instant = false;
      for (let i = index; ; i++) {
        if (i === steps.length || (this.compact && i > 0)) {
          await this.wait(this.compact ? 2200 : 600, token);
          this.reset();
          i = 0;
        }
        await this.runStep(i, token);
      }
    } catch (e) {
      if (e !== CANCELLED) throw e;
    }
  }

  private runStep(i: number, token: number) {
    this.step = i;
    this.elapsed = 0;
    this.root.dataset.step = steps[i].id;
    this.tabs.forEach((t, n) => {
      t.setAttribute('aria-selected', String(n === i));
      t.classList.toggle('is-done', n < i);
      t.style.setProperty('--p', '0');
    });
    return [this.chatStep, this.ticketStep, this.assistStep, this.dashboardStep][i].call(this, token);
  }

  // ---------- DOM helpers ----------
  private $<T extends HTMLElement = HTMLElement>(sel: string) {
    return this.root.querySelector<T>(sel)!;
  }

  private screen(id: string) {
    this.root.dataset.screen = id;
  }

  private async type(el: HTMLElement, value: string, token: number, cps = 38) {
    if (this.instant) {
      el.textContent = value;
      return;
    }
    for (let n = 1; n <= value.length; n++) {
      el.textContent = value.slice(0, n);
      el.scrollLeft = el.scrollWidth;
      await this.wait(1000 / cps, token);
    }
  }

  /** Moves the cursor to an element (stage coordinates) and clicks it. */
  private async point(target: string | HTMLElement, token: number) {
    if (this.instant || this.compact) return;
    const el = typeof target === 'string' ? this.$(target) : target;
    const cursor = this.$('[data-cursor]');
    const s = this.stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    cursor.style.setProperty('--cx', `${r.left - s.left + r.width * 0.55}px`);
    cursor.style.setProperty('--cy', `${r.top - s.top + r.height * 0.55}px`);
    cursor.classList.add('is-on');
    await this.wait(950, token);
    cursor.classList.add('is-click');
    el.classList.add('is-pressed');
    await this.wait(200, token);
    cursor.classList.remove('is-click');
    el.classList.remove('is-pressed');
  }

  private chatMessage(kind: 'ai' | 'me', build: (bubble: HTMLElement) => void) {
    const msg = document.createElement('div');
    msg.className = `hd-w__msg hd-w__msg--${kind}`;
    const bubble = document.createElement('p');
    bubble.className = 'hd-w__bubble';
    build(bubble);
    const time = document.createElement('span');
    time.className = 'hd-w__time';
    time.textContent = chat.time;
    msg.append(bubble, time);
    this.$('[data-chat-body]').append(msg);
  }

  private async typing(container: string, cls: string, token: number, ms: number) {
    if (this.instant) return;
    const t = document.createElement('div');
    t.className = cls;
    t.innerHTML = '<i></i><i></i><i></i>';
    this.$(container).append(t);
    try {
      await this.wait(ms, token);
    } finally {
      t.remove();
    }
  }

  private setKpi(id: string, delta: number) {
    const base = kpis.find((k) => k.id === id)!.value;
    const card = this.$(`[data-kpi="${id}"]`);
    card.querySelector('[data-kpi-value]')!.textContent = fmt(base + delta);
    return card;
  }

  /** Start of the walkthrough: empty chat, list without the new ticket, AI panel closed. */
  private reset() {
    this.screen('chat');
    this.root.classList.add('is-intro', 'is-ai-closed');
    this.root.classList.remove('is-charting');
    const body = this.$('[data-chat-body]');
    body.replaceChildren(body.firstElementChild!);
    const input = this.$('[data-chat-input]');
    input.textContent = 'Type your message...';
    this.$('[data-chat-input-row]').classList.remove('is-typing');
    this.$<HTMLElement>('[data-new-row]').hidden = true;
    this.$('[data-pager]').textContent = '1-30 of 84';
    this.$('[data-view-count="all"]').textContent = '84';
    this.root.querySelectorAll('[data-bell]').forEach((b) => b.classList.remove('is-on'));
    this.$('[data-ai-body]').replaceChildren();
    this.$('[data-cursor]').classList.remove('is-on');
    for (const k of kpis) this.setKpi(k.id, k.id === 'resolved' ? this.resolved : k.id === 'unresolved' ? -this.resolved : 0).classList.remove('is-bump');
  }

  // ---------- Steps ----------
  /** 1 · The customer asks the AI Agent in the chat widget (11572:5687). */
  private async chatStep(token: number) {
    this.screen('chat');
    if (!this.instant) await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    this.root.classList.remove('is-intro');
    await this.wait(900, token);
    const row = this.$('[data-chat-input-row]');
    row.classList.add('is-typing');
    await this.type(this.$('[data-chat-input]'), chat.question, token);
    await this.point('[data-chat-send]', token);
    row.classList.remove('is-typing');
    this.$('[data-chat-input]').textContent = 'Type your message...';
    this.chatMessage('me', (b) => (b.textContent = chat.question));
    await this.wait(400, token);
    await this.typing('[data-chat-body]', 'hd-w__typing', token, 1300);
    this.chatMessage('ai', (b) => {
      const link = document.createElement('span');
      link.className = 'hd-w__link';
      link.textContent = chat.answerLink;
      b.append(chat.answerBefore, link, chat.answerAfter);
    });
    await this.wait(2600, token);
  }

  /** 2 · The issue arrives as a ticket in Tickets > All Tickets (526:283). */
  private async ticketStep(token: number) {
    this.$('[data-cursor]').classList.remove('is-on');
    this.screen('ticket');
    await this.wait(600, token);
    const row = this.$<HTMLElement>('[data-new-row]');
    row.hidden = false;
    this.$('[data-pager]').textContent = '1-30 of 85';
    this.$('[data-view-count="all"]').textContent = '85';
    this.root.querySelectorAll('[data-bell]').forEach((b) => b.classList.add('is-on'));
    await this.wait(1300, token);
    await this.point(row, token);
    await this.wait(250, token);
  }

  /** 3 · The agent answers it with the in-app AI Agent (5714:4225). */
  private async assistStep(token: number) {
    this.screen('assist');
    await this.wait(700, token);
    await this.point('[data-ask]', token);
    this.root.classList.remove('is-ai-closed');
    await this.wait(700, token);
    const body = this.$('[data-ai-body]');
    const q = document.createElement('p');
    q.className = 'hd-ai__q';
    q.textContent = ticket.message;
    body.append(q);
    await this.wait(400, token);
    await this.typing('[data-ai-body]', 'hd-ai__typing', token, 1200);
    const a = document.createElement('p');
    a.className = 'hd-ai__a';
    const link = document.createElement('span');
    link.textContent = ticket.aiAnswerLink;
    a.append(ticket.aiAnswerBefore, link, ticket.aiAnswerAfter);
    body.append(a);
    await this.wait(2300, token);
  }

  /** 4 · The system dashboard reflects the resolved ticket (2078:2468). */
  private async dashboardStep(token: number) {
    this.$('[data-cursor]').classList.remove('is-on');
    this.root.classList.add('is-charting');
    this.screen('dashboard');
    if (!this.instant) await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    this.root.classList.remove('is-charting');
    await this.wait(900, token);
    this.resolved = 1;
    this.setKpi('resolved', this.resolved).classList.add('is-bump');
    this.setKpi('unresolved', -this.resolved).classList.add('is-bump');
    await this.wait(2800, token);
  }
}

export function initHeroDemo() {
  document.querySelectorAll<HTMLElement>('[data-hero-demo]').forEach((root) => new HeroDemo(root));
}
