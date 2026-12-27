// Hero product demo. Keyframes are the Figma component states of the "Stage v2" demo (12430:3619) and
// "Mobile hero demo (readable)" (12576:30677).
import { $, $$, animate, INOUT, OUT, reduced, whileVisible, type Track } from './animation-engine';

interface Scene { d: number; tracks: Track[]; count?: string }
const show = (ms: number, y = 10, dur = 450): Track[1] => [[ms, { opacity: 0, transform: `translateY(${y}px)`, easing: OUT }], [ms + dur, { opacity: 1, transform: 'none' }]];
const dots = (from: number, to: number): Track => ['[data-layer="Typing dots"]', [[0, { opacity: 0 }], [from, { opacity: 0 }], [from + 200, { opacity: 1 }], [to - 100, { opacity: 1 }], [to, { opacity: 0 }]]];
const bar = (name: string, ms: number, dur: number): Track => [`[data-layer="Bar / ${name}"]`, [[ms, { transform: 'scaleY(0.01)', easing: OUT }], [ms + dur, { transform: 'none' }]]];

const DESKTOP: Scene[] = [
  { d: 8200, tracks: [
    ...['Microsoft Teams', 'Support Portal', 'Chat Widget'].map((n, i): Track => [`[data-layer="Channel / ${n}"]`, [[100 + i * 120, { opacity: 0, transform: 'translateX(-16px)', easing: OUT }], [500 + i * 120, { opacity: 1, transform: 'none' }]]]),
    ['[data-layer="Composer"]', [[600, { top: '587.97px', height: '49.6px' }], [750, { top: '568px', height: '69.4px' }], [3400, { top: '568px', height: '69.4px' }], [3600, { top: '587.97px', height: '49.6px' }]]],
    ['[data-layer="Placeholder"]', [[600, { opacity: 1 }], [700, { opacity: 0 }], [3400, { opacity: 0 }], [3600, { opacity: 1 }]]],
    ['[data-layer="Composer divider"]', [[600, { top: '570.3px' }], [750, { top: '551px' }], [3400, { top: '551px' }], [3600, { top: '570.3px' }]]],
    ['[data-layer="Typed line 1"]', [[0, { opacity: 1, width: '0px', easing: 'linear' }], [750, { opacity: 1, width: '0px', easing: 'linear' }], [1750, { opacity: 1, width: '298px' }], [3400, { opacity: 1, width: '298px' }], [3420, { opacity: 0, width: '298px' }]]],
    ['[data-layer="Typed line 2"]', [[0, { opacity: 1, width: '0px', easing: 'linear' }], [1750, { opacity: 1, width: '0px', easing: 'linear' }], [2700, { opacity: 1, width: '288px' }], [3400, { opacity: 1, width: '288px' }], [3420, { opacity: 0, width: '288px' }]]],
    ['[data-layer="Send button"]', [[600, { top: '596.8px', backgroundColor: '#9ca6d9' }], [750, { top: '587px', backgroundColor: '#3f51b5' }], [3150, { top: '587px', backgroundColor: '#3f51b5' }], [3250, { top: '587px', backgroundColor: '#282c81' }], [3400, { top: '587px', backgroundColor: '#3f51b5' }], [3600, { top: '596.8px', backgroundColor: '#9ca6d9' }]]],
    ['[data-layer="Cursor"]', [[2300, { opacity: 0, transform: 'translate(27px, 32px)', easing: INOUT }], [3000, { opacity: 1, transform: 'translate(0, 0)' }], [3150, { opacity: 1, transform: 'translate(0, 0) scale(1)' }], [3250, { opacity: 1, transform: 'translate(0, 0) scale(0.87)' }], [3400, { opacity: 1, transform: 'translate(0, 0) scale(1)' }], [3700, { opacity: 0, transform: 'translate(0, 0) scale(1)' }]]],
    ['[data-layer="Customer bubble"]', show(3450)],
    dots(4000, 5600),
    ['[data-layer="Answer bubble"]', show(5600)],
  ] },
  { d: 4200, tracks: [
    ['[data-layer="Ticket rows"]', [[700, { transform: 'translateY(-77.5px)', easing: OUT }], [1400, { transform: 'none' }]]],
    ['[data-layer="New ticket"]', [[700, { transform: 'translateY(-77.5px)', easing: OUT }], [1400, { transform: 'none' }]]],
    ['[data-layer="Notification badge"]', [[1200, { opacity: 0, transform: 'scale(0.22)', easing: OUT }], [1600, { opacity: 1, transform: 'none' }]]],
    ['[data-layer="Cursor"]', [[1700, { opacity: 0, transform: 'none', easing: INOUT }], [2000, { opacity: 1, transform: 'none', easing: INOUT }], [3000, { opacity: 1, transform: 'translate(-809px, -475px)' }], [3300, { opacity: 1, transform: 'translate(-809px, -475px) scale(0.87)' }], [3500, { opacity: 1, transform: 'translate(-809px, -475px)' }]]],
  ] },
  { d: 6600, tracks: [
    ['[data-layer="Cursor"]', [[300, { opacity: 0, transform: 'translate(298px, -38px)', easing: INOUT }], [1000, { opacity: 1, transform: 'none' }], [1150, { opacity: 1, transform: 'scale(0.87)' }], [1350, { opacity: 1, transform: 'none' }], [1700, { opacity: 0, transform: 'none' }]]],
    ['[data-layer="Button press"]', [[1050, { opacity: 0 }], [1150, { opacity: 1 }], [1500, { opacity: 0 }]]],
    ['[data-layer="AI panel"]', [[1300, { opacity: 0, transform: 'translateX(29px)', easing: OUT }], [1750, { opacity: 1, transform: 'none' }]]],
    ['[data-layer="Question bubble"]', show(2050)],
    dots(2700, 4000),
    ['[data-layer="Answer bubble"]', show(4000)],
  ] },
  { d: 4200, count: '[data-layer^="KPI /"]', tracks: [
    ['[data-layer^="KPI /"]', show(0, 8, 350)],
    bar('First Assigned', 300, 900), bar('First Replied', 380, 900), bar('Resolved', 460, 900), bar('Closed', 540, 900),
    ['[data-layer="Donut"]', [[200, { opacity: 0, transform: 'rotate(-40deg) scale(0.92)', easing: OUT }], [1100, { opacity: 1, transform: 'none' }]]],
  ] },
];

const MOBILE: Scene[] = [
  { d: 7550, tracks: [
    ['[data-layer="Composer"] > p', [[850, { opacity: 1 }], [900, { opacity: 0 }], [2550, { opacity: 0 }], [2750, { opacity: 1 }]]],
    ['[data-layer="Typed text"]', [[900, { width: '0px', opacity: 1, easing: 'linear' }], [2400, { width: '222px', opacity: 1 }], [2700, { width: '222px', opacity: 1 }], [2750, { width: '222px', opacity: 0 }]]],
    ['[data-layer="Send"]', [[850, { backgroundColor: '#a9b0d8' }], [950, { backgroundColor: '#3f51b5' }], [2550, { backgroundColor: '#3f51b5', transform: 'none' }], [2650, { backgroundColor: '#282c81', transform: 'scale(0.9)' }], [2750, { backgroundColor: '#a9b0d8', transform: 'none' }]]],
    ['[data-layer="Customer bubble"]', [[2750, { opacity: 0, transform: 'none', easing: OUT }], [3150, { opacity: 1, transform: 'translateY(-18px)' }]]],
    dots(3150, 4200),
    ['[data-layer="Answer bubble"]', [[4200, { opacity: 0, transform: 'none', easing: OUT }], [4650, { opacity: 1, transform: 'translateY(-14px)' }]]],
  ] },
  { d: 3900, tracks: [
    ['[data-layer="Ticket rows"]', [[1000, { transform: 'translateY(-66px)', easing: OUT }], [1700, { transform: 'none' }]]],
    ['[data-layer="New ticket"]', [[1000, { opacity: 0, transform: 'translateY(-66px)', easing: OUT }], [1700, { opacity: 1, transform: 'none' }]]],
  ] },
  { d: 5550, tracks: [
    ['[data-layer="AI Agent panel"]', [[300, { transform: 'translateY(28px)', opacity: 0, easing: OUT }], [750, { transform: 'none', opacity: 1 }]]],
    ['[data-layer="Question bubble"]', show(1050, 14)],
    dots(1700, 2700),
    ['[data-layer="Answer bubble"]', show(2700, 14)],
  ] },
  { d: 4300, count: '[data-layer^="KPI /"]', tracks: [
    bar('First Assigned', 400, 900), bar('First Replied', 440, 900), bar('Resolved', 480, 900), bar('Closed', 520, 900),
  ] },
];

/** Counts the KPI numbers up, following the scene clock so it pauses with the scene. */
function countUp(root: HTMLElement, selector: string, clock: Animation) {
  const items = $$(selector, root).flatMap((k) => $$('p', k).filter((p) => p.children.length === 0 && /^\d+$/.test((p.dataset.v ??= p.textContent!.trim()))));
  const tick = () => {
    const t = Math.min(1, Math.max(0, (Number(clock.currentTime) - 150) / 900)), e = 1 - (1 - t) ** 3;
    for (const p of items) p.textContent = String(Math.round(Number(p.dataset.v) * e));
    if (t < 1 && clock.playState !== 'idle') requestAnimationFrame(tick);
  };
  tick();
}

export function initDemo() {
  const root = $('[data-demo]');
  if (!root) return;
  const tabs = $$('[data-demo-tab]', root), fills = $$('[data-demo-fill]', root), pauseBtn = $('[data-demo-pause]', root)!;
  const stages = { desktop: $('[data-demo-stage="desktop"]', root)!, mobile: $('[data-demo-stage="mobile"]', root)! };
  const mq = matchMedia('(max-width: 899px)');
  // the composer's placeholder has no layer name of its own in Figma
  $$('p', stages.desktop).filter((p) => p.textContent === 'Type your message...').forEach((p) => (p.dataset.layer = 'Placeholder'));
  let step = 0, anims: Animation[] = [], clock: Animation | null = null, visible = false, paused = reduced.matches;

  const sync = () => {
    const run = visible && !paused;
    for (const a of anims) if (a.playState !== 'finished') run ? a.play() : a.pause();
  };
  const go = (i: number, finish = false) => {
    const scenes = mq.matches ? MOBILE : DESKTOP, stage = mq.matches ? stages.mobile : stages.desktop;
    step = (i + scenes.length) % scenes.length;
    const old = anims; clock && (clock.onfinish = null);
    const screens = $$('[data-screen]', stage), scene = scenes[step];
    screens.forEach((s, k) => s.classList.toggle('is-on', k === step));
    tabs.forEach((t, k) => { t.classList.toggle('is-active', k === step); t.setAttribute('aria-pressed', String(k === step)); });
    // keep the outgoing screen on its last frame while it cross-fades
    setTimeout(() => old.forEach((a) => a.cancel()), finish ? 0 : 320);
    anims = animate(screens[step], scene.d, scene.tracks);
    clock = fills[step].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: scene.d, fill: 'both' });
    anims.push(clock);
    if (finish) { anims.forEach((a) => a.finish()); return; }
    if (scene.count) countUp(screens[step], scene.count, clock);
    clock.onfinish = () => go(step + 1);
    sync();
  };

  const setPaused = (p: boolean) => {
    paused = p;
    root.classList.toggle('is-paused', p);
    pauseBtn.setAttribute('aria-label', p ? 'Play the demo' : 'Pause the demo');
    if (!p && clock?.playState === 'finished') go(step); else sync();
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => { go(i, reduced.matches && paused); }));
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  mq.addEventListener('change', () => go(step, reduced.matches && paused));
  go(0, reduced.matches);
  setPaused(paused);
  whileVisible(root, (v) => { visible = v; sync(); }, 0.2);
}
