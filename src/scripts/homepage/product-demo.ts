// Hero product demo. Keyframes are the Figma component states of the "Stage v2" demo (12430:3619) and
// "Mobile hero demo (readable)" (12576:30677).
import { $, $$, animate, INOUT, OUT, reduced, whileVisible, type Track } from './animation-engine';

/** `filterAt`: when the dashboard's ticket filter is applied, in ms. */
interface Scene { d: number; tracks: Track[]; filterAt?: number }
const show = (ms: number, y = 10, dur = 450): Track[1] => [[ms, { opacity: 0, transform: `translateY(${y}px)`, easing: OUT }], [ms + dur, { opacity: 1, transform: 'none' }]];
const dots = (from: number, to: number): Track => ['[data-layer="Typing dots"]', [[0, { opacity: 0 }], [from, { opacity: 0 }], [from + 200, { opacity: 1 }], [to - 100, { opacity: 1 }], [to, { opacity: 0 }]]];
/** Typing dots that show twice: before the answer and, `shift` px lower, before the ticket question. */
const dotsTwice = (a: number, b: number, c: number, d: number, shift: number): Track => { const at = `translateY(${shift}px)`; return ['[data-layer="Typing dots"]', [[0, { opacity: 0, transform: 'none' }], [a, { opacity: 0, transform: 'none' }], [a + 200, { opacity: 1, transform: 'none' }], [b - 100, { opacity: 1, transform: 'none' }], [b, { opacity: 0, transform: 'none' }], [b + 10, { opacity: 0, transform: at }], [c, { opacity: 0, transform: at }], [c + 200, { opacity: 1, transform: at }], [d - 100, { opacity: 1, transform: at }], [d, { opacity: 0, transform: at }]]]; };
const bar = (name: string, ms: number, dur: number): Track => [`[data-layer="Bar / ${name}"]`, [[ms, { transform: 'scaleY(0.01)', easing: OUT }], [ms + dur, { transform: 'none' }]]];
/** The dashboard's Tickets dropdown: opens, highlights a group, then applies it to the KPI cards. */
const filter = (open: number, hover: number, apply: number): Track[] => [
  ['[data-layer="Agent menu"]', [[open, { opacity: 0, transform: 'translateY(-10px)', easing: OUT }], [open + 250, { opacity: 1, transform: 'none' }], [apply, { opacity: 1, transform: 'none' }], [apply + 200, { opacity: 0, transform: 'none' }]]],
  ['[data-layer="Agent option"]', [[hover, { backgroundColor: '#ebedf800', color: '#333d55' }], [hover + 120, { backgroundColor: '#ebedf8', color: '#3f51b5' }]]],
  ['[data-layer="Tickets filter"]', [[open, { borderColor: '#c9cee0' }], [open + 150, { borderColor: '#3f51b5' }], [apply, { borderColor: '#3f51b5' }], [apply + 250, { borderColor: '#c9cee0' }]]],
  ['[data-layer="Filter all"]', [[apply, { opacity: 1 }], [apply + 120, { opacity: 0 }]]],
  ['[data-layer="Filter group"]', [[apply + 80, { opacity: 0 }], [apply + 250, { opacity: 1 }]]],
  ['[data-layer^="KPI /"]', [[apply, { borderColor: '#e3e6ef', boxShadow: '0 6px 16px #3f51b500' }], [apply + 350, { borderColor: '#3f51b5', boxShadow: '0 6px 16px #3f51b529' }], [apply + 1250, { borderColor: '#3f51b5', boxShadow: '0 6px 16px #3f51b529' }], [apply + 1700, { borderColor: '#e3e6ef', boxShadow: '0 6px 16px #3f51b500' }]]],
];

const DESKTOP: Scene[] = [
  // the customer opens the chat and asks a question; the AI Agent finds the answer in the knowledge base,
  // asks whether to create a ticket, and the customer says yes: the ticket of the next scene
  { d: 13000, tracks: [
    ['[data-layer="Cursor"]', [
      [100, { opacity: 0, transform: 'translate(-177px, -107px)', easing: INOUT }], [900, { opacity: 1, transform: 'translate(19px, 125px)' }], [1000, { opacity: 1, transform: 'translate(19px, 125px) scale(0.87)' }], [1150, { opacity: 1, transform: 'translate(19px, 125px)' }], [1450, { opacity: 0, transform: 'translate(19px, 125px)' }],
      [1500, { opacity: 0, transform: 'translate(27px, 32px)' }], [3400, { opacity: 0, transform: 'translate(27px, 32px)', easing: INOUT }], [4100, { opacity: 1, transform: 'translate(0, 0)' }], [4250, { opacity: 1, transform: 'translate(0, 0) scale(1)' }], [4350, { opacity: 1, transform: 'translate(0, 0) scale(0.87)' }], [4500, { opacity: 1, transform: 'translate(0, 0) scale(1)' }], [4800, { opacity: 0, transform: 'translate(0, 10px) scale(1)' }],
      [4850, { opacity: 0, transform: 'translate(27px, 42px)' }], [10500, { opacity: 0, transform: 'translate(27px, 42px)', easing: INOUT }], [11050, { opacity: 1, transform: 'translate(0, 10px)' }], [11150, { opacity: 1, transform: 'translate(0, 10px) scale(1)' }], [11250, { opacity: 1, transform: 'translate(0, 10px) scale(0.87)' }], [11400, { opacity: 1, transform: 'translate(0, 10px) scale(1)' }], [11700, { opacity: 0, transform: 'translate(0, 20px) scale(1)' }],
    ]],
    ['[data-layer="Chat widget"]', show(1050, 60, 500)],
    ['[data-layer="Composer"]', [[1700, { top: '587.97px', height: '49.6px' }], [1850, { top: '568px', height: '69.4px' }], [4500, { top: '568px', height: '69.4px' }], [4700, { top: '587.97px', height: '49.6px' }]]],
    ['[data-layer="Placeholder"]', [[1700, { opacity: 1 }], [1800, { opacity: 0 }], [4500, { opacity: 0 }], [4700, { opacity: 1 }], [10100, { opacity: 1 }], [10200, { opacity: 0 }], [11350, { opacity: 0 }], [11550, { opacity: 1 }]]],
    ['[data-layer="Typed reply"]', [[0, { opacity: 1, width: '0px' }], [10200, { opacity: 1, width: '0px', easing: 'linear' }], [10900, { opacity: 1, width: '150px' }], [11350, { opacity: 1, width: '150px' }], [11370, { opacity: 0, width: '150px' }]]],
    ['[data-layer="Composer divider"]', [[1700, { top: '570.3px' }], [1850, { top: '551px' }], [4500, { top: '551px' }], [4700, { top: '570.3px' }]]],
    ['[data-layer="Typed line 1"]', [[0, { opacity: 1, width: '0px', easing: 'linear' }], [1850, { opacity: 1, width: '0px', easing: 'linear' }], [2850, { opacity: 1, width: '333px' }], [4500, { opacity: 1, width: '333px' }], [4520, { opacity: 0, width: '333px' }]]],
    ['[data-layer="Typed line 2"]', [[0, { opacity: 1, width: '0px', easing: 'linear' }], [2850, { opacity: 1, width: '0px', easing: 'linear' }], [3800, { opacity: 1, width: '322px' }], [4500, { opacity: 1, width: '322px' }], [4520, { opacity: 0, width: '322px' }]]],
    ['[data-layer="Send button"]', [[1700, { top: '596.8px', backgroundColor: '#9ca6d9' }], [1850, { top: '587px', backgroundColor: '#3f51b5' }], [4250, { top: '587px', backgroundColor: '#3f51b5' }], [4350, { top: '587px', backgroundColor: '#282c81' }], [4500, { top: '587px', backgroundColor: '#3f51b5' }], [4700, { top: '596.8px', backgroundColor: '#9ca6d9' }], [10200, { top: '596.8px', backgroundColor: '#9ca6d9' }], [10350, { top: '596.8px', backgroundColor: '#3f51b5' }], [11150, { top: '596.8px', backgroundColor: '#3f51b5' }], [11250, { top: '596.8px', backgroundColor: '#282c81' }], [11400, { top: '596.8px', backgroundColor: '#3f51b5' }], [11550, { top: '596.8px', backgroundColor: '#9ca6d9' }]]],
    ['[data-layer="Customer bubble"]', show(4550)],
    dotsTwice(5100, 7600, 8600, 9350, 135),
    ['[data-layer="Messages"]', [[0, { transform: 'none' }], [8500, { transform: 'none', easing: OUT }], [8950, { transform: 'translateY(-36px)' }], [11400, { transform: 'translateY(-36px)', easing: OUT }], [11900, { transform: 'translateY(-112px)' }]]],
    ['[data-layer="Ticket question"]', show(9350)],
    ['[data-layer="Ticket reply"]', show(11400)],
    ['[data-layer="Knowledge match"]', [[5100, { opacity: 0, transform: 'translateX(-455px)' }], [5450, { opacity: 1, transform: 'translateX(-455px)', easing: INOUT }], [6050, { opacity: 1, transform: 'none' }]]],
    ['[data-layer="Match label"]', show(6050, 8, 300)],
    ['[data-layer="Article token"]', [[6200, { opacity: 0, transform: 'translate(-116px, -160px) scale(0.6)', easing: OUT }], [6550, { opacity: 1, transform: 'translate(-116px, -160px)' }], [6750, { opacity: 1, transform: 'translate(-116px, -160px)', easing: INOUT }], [7400, { opacity: 1, transform: 'none' }], [7650, { opacity: 0, transform: 'scale(0.6)' }]]],
    ['[data-layer="Answer bubble"]', show(7600)],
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
  // the agent filters the counts by group, inspects the status chart and completes a task
  { d: 9500, filterAt: 3600, tracks: [
    ['[data-layer^="KPI /"]', show(0, 8, 350)],
    bar('First Assigned', 300, 900), bar('First Replied', 380, 900), bar('Resolved', 460, 900), bar('Closed', 540, 900),
    ['[data-layer="Donut"]', [[200, { opacity: 0, transform: 'rotate(-40deg) scale(0.92)', easing: OUT }], [1100, { opacity: 1, transform: 'none' }]]],
    ['[data-layer="Cursor"]', [
      [1800, { opacity: 0, transform: 'translate(900px, 420px)', easing: INOUT }], [2500, { opacity: 1, transform: 'translate(384px, 102px)' }], [2600, { opacity: 1, transform: 'translate(384px, 102px) scale(0.87)' }], [2750, { opacity: 1, transform: 'translate(384px, 102px)' }], [2950, { opacity: 1, transform: 'translate(384px, 102px)', easing: INOUT }],
      [3450, { opacity: 1, transform: 'translate(330px, 254px)' }], [3600, { opacity: 1, transform: 'translate(330px, 254px) scale(0.87)' }], [3750, { opacity: 1, transform: 'translate(330px, 254px)' }], [4850, { opacity: 1, transform: 'translate(330px, 254px)', easing: INOUT }],
      [5650, { opacity: 1, transform: 'translate(776px, 520px)' }], [6550, { opacity: 1, transform: 'translate(776px, 520px)', easing: INOUT }], [7250, { opacity: 1, transform: 'translate(1018px, 338px)' }], [7350, { opacity: 1, transform: 'translate(1018px, 338px) scale(0.87)' }], [7500, { opacity: 1, transform: 'translate(1018px, 338px)' }], [8100, { opacity: 1, transform: 'translate(1018px, 338px)' }], [8500, { opacity: 0, transform: 'translate(1018px, 360px)' }],
    ]],
    ...filter(2550, 3300, 3600),
    ['[data-layer="Chart tooltip"]', [[5500, { opacity: 0, transform: 'translateY(8px)', easing: OUT }], [5800, { opacity: 1, transform: 'none' }], [6550, { opacity: 1, transform: 'none' }], [6750, { opacity: 0, transform: 'none' }]]],
    ['[data-layer="Donut other"]', [[5500, { opacity: 1 }], [5800, { opacity: 0.35 }], [6550, { opacity: 0.35 }], [6850, { opacity: 1 }]]],
    ['[data-layer="Donut open"]', [[5500, { filter: 'none' }], [5800, { filter: 'brightness(0.92) saturate(2.3)' }], [6550, { filter: 'brightness(0.92) saturate(2.3)' }], [6850, { filter: 'none' }]]],
    ['[data-layer="Task check"]', [[7350, { opacity: 0 }], [7500, { opacity: 1 }]]],
    ['[data-layer="Task text"]', [[7350, { textDecorationColor: 'transparent' }], [7600, { textDecorationColor: '#333d55' }]]],
  ] },
];

const MOBILE: Scene[] = [
  { d: 9900, tracks: [
    ['[data-layer="Composer"] > p', [[850, { opacity: 1 }], [900, { opacity: 0 }], [2550, { opacity: 0 }], [2750, { opacity: 1 }], [7350, { opacity: 1 }], [7400, { opacity: 0 }], [8300, { opacity: 0 }], [8500, { opacity: 1 }]]],
    ['[data-layer="Typed reply"]', [[0, { opacity: 1, width: '0px' }], [7400, { opacity: 1, width: '0px', easing: 'linear' }], [8050, { opacity: 1, width: '150px' }], [8250, { opacity: 1, width: '150px' }], [8300, { opacity: 0, width: '150px' }]]],
    ['[data-layer="Typed text"]', [[900, { width: '0px', opacity: 1, easing: 'linear' }], [2400, { width: '222px', opacity: 1 }], [2700, { width: '222px', opacity: 1 }], [2750, { width: '222px', opacity: 0 }]]],
    ['[data-layer="Send"]', [[850, { backgroundColor: '#a9b0d8' }], [950, { backgroundColor: '#3f51b5' }], [2550, { backgroundColor: '#3f51b5', transform: 'none' }], [2650, { backgroundColor: '#282c81', transform: 'scale(0.9)' }], [2750, { backgroundColor: '#a9b0d8', transform: 'none' }], [7350, { backgroundColor: '#a9b0d8', transform: 'none' }], [7450, { backgroundColor: '#3f51b5', transform: 'none' }], [8100, { backgroundColor: '#3f51b5', transform: 'none' }], [8200, { backgroundColor: '#282c81', transform: 'scale(0.9)' }], [8300, { backgroundColor: '#a9b0d8', transform: 'none' }]]],
    ['[data-layer="Customer bubble"]', [[2750, { opacity: 0, transform: 'none', easing: OUT }], [3150, { opacity: 1, transform: 'translateY(-18px)' }]]],
    dotsTwice(3150, 4900, 5800, 6500, 74),
    ['[data-layer="Messages"]', [[0, { transform: 'none' }], [8300, { transform: 'none', easing: OUT }], [8750, { transform: 'translateY(-62px)' }]]],
    ['[data-layer="Ticket question"]', show(6500, 14)],
    ['[data-layer="Ticket reply"]', show(8300, 14)],
    ['[data-layer="Knowledge cue"]', [[3500, { opacity: 0, transform: 'translateX(-10px)', easing: OUT }], [3850, { opacity: 1, transform: 'none' }], [4800, { opacity: 1, transform: 'none' }], [4950, { opacity: 0, transform: 'none' }]]],
    ['[data-layer="Answer bubble"]', [[4900, { opacity: 0, transform: 'none', easing: OUT }], [5350, { opacity: 1, transform: 'translateY(-14px)' }]]],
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
  { d: 6700, filterAt: 3800, tracks: [
    ...filter(2500, 3600, 3800),
    ['[data-layer="Tap"]', [[2100, { opacity: 0, transform: 'translate(246px, 56px) scale(1.3)' }], [2350, { opacity: 1, transform: 'translate(246px, 56px)' }], [2500, { opacity: 1, transform: 'translate(246px, 56px) scale(0.85)' }], [2700, { opacity: 0, transform: 'translate(246px, 56px)' }], [3390, { opacity: 0, transform: 'translate(246px, 56px)' }], [3400, { opacity: 0, transform: 'translate(130px, 209px) scale(1.3)' }], [3650, { opacity: 1, transform: 'translate(130px, 209px)' }], [3800, { opacity: 1, transform: 'translate(130px, 209px) scale(0.85)' }], [4000, { opacity: 0, transform: 'translate(130px, 209px)' }]]],
    bar('First Assigned', 400, 900), bar('First Replied', 440, 900), bar('Resolved', 480, 900), bar('Closed', 520, 900),
  ] },
];

/** Counts the KPI numbers up, then moves them to the filtered values. Follows the scene clock, so it
    pauses with the scene. */
function countTickets(root: HTMLElement, filterAt: number, clock: Animation) {
  const items = $$('[data-filtered]', root).map((el) => {
    const all = (el.dataset.all ??= el.textContent!.trim()), last = (v: string) => Number(v.match(/\d+$/)![0]);
    return { el, prefix: all.replace(/\d+$/, ''), all: last(all), filtered: last(el.dataset.filtered!) };
  });
  const ease = (from: number, ms: number) => 1 - (1 - Math.min(1, Math.max(0, (Number(clock.currentTime) - from) / ms))) ** 3;
  const tick = () => {
    const up = ease(150, 900), down = ease(filterAt, 350);
    for (const i of items) i.el.textContent = i.prefix + Math.round(i.all * up + (i.filtered - i.all) * down);
    if (down < 1 && clock.playState !== 'idle') requestAnimationFrame(tick);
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
    if (finish) anims.forEach((a) => a.finish());
    if (scene.filterAt) countTickets(screens[step], scene.filterAt, clock);
    if (finish) return;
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
